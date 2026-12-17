// Compila SCSS e JS do site e gera as imagens .webp.
//   npm run dev   -> observa css/, js/ e img/ e recompila, com source maps. Ao sair (Ctrl+C), faz o build final
//   npm run build -> gera os arquivos minificados para publicar
import { copyFile, mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { watch } from 'node:fs';
import { spawnSync } from 'node:child_process';
import * as sass from 'sass';
import * as esbuild from 'esbuild';
import { gerarImagens, limparImagens } from './imagens.js';

const dev = process.argv.includes('--dev');
const target = ['chrome100', 'edge100', 'firefox100', 'safari15']; // navegadores de 2021 e 2022 em diante
const comum = { minify: true, target, legalComments: 'none', logLevel: 'warning' };

// Fontes copiadas das bibliotecas para webfonts/
const FONTES = {
    'node_modules/@fortawesome/fontawesome-free/webfonts': [
        'fa-solid-900.woff2',
        'fa-regular-400.woff2',
        'fa-brands-400.woff2',
    ],
    'node_modules/@fontsource/montserrat/files': [
        'montserrat-latin-400-normal.woff2',
        'montserrat-latin-700-normal.woff2',
    ],
};

await mkdir('assets', { recursive: true });
await bibliotecas();
await gerarImagens();
await limparImagens();
if (dev) await observar();
else await final();

async function final() {
    await css();
    await esbuild.build(jsSite());
    console.log('Build pronto: css/main.min.css, js/main.min.js, assets/, webfonts/ e imagens .webp');
}

// Bootstrap + estilos do site -> css/main.min.css
async function css() {
    const resultado = await sass.compileAsync('css/main.scss', {
        loadPaths: ['node_modules'],
        quietDeps: true,
        silenceDeprecations: ['import'], // o Bootstrap 5 ainda precisa do @import para trocar as variáveis
        sourceMap: dev,
        sourceMapIncludeSources: dev,
    });
    let codigo = resultado.css;
    if (dev) {
        const mapa = Buffer.from(JSON.stringify(resultado.sourceMap)).toString('base64');
        codigo += `\n/*# sourceMappingURL=data:application/json;base64,${mapa} */`;
    }
    const menor = await esbuild.transform(codigo, { ...comum, loader: 'css', sourcemap: dev ? 'inline' : false });
    await writeFile('css/main.min.css', menor.code);
}

// js/main.js -> js/main.min.js e js/inicio.js -> js/inicio.min.js
function jsSite() {
    return {
        ...comum,
        entryPoints: ['js/main.js', 'js/inicio.js'],
        outdir: 'js',
        outExtension: { '.js': '.min.js' },
        bundle: true,
        format: 'iife',
        sourcemap: dev ? 'inline' : false,
    };
}

// js/bibliotecas e css/bibliotecas -> assets/*.min.js e assets/*.min.css
async function bibliotecas() {
    const js = (await readdir('js/bibliotecas')).map((nome) => `js/bibliotecas/${nome}`);
    const css = (await readdir('css/bibliotecas')).map((nome) => `css/bibliotecas/${nome}`);
    const saida = {
        ...comum,
        outdir: 'assets',
        outExtension: { '.js': '.min.js', '.css': '.min.css' },
        bundle: true,
    };
    await esbuild.build({ ...saida, entryPoints: js, format: 'iife' });
    await esbuild.build({ ...saida, entryPoints: css, external: ['*.woff2', '*.ttf'] });

    await rm('webfonts', { recursive: true, force: true });
    await mkdir('webfonts', { recursive: true });
    for (const [pasta, arquivos] of Object.entries(FONTES)) {
        for (const nome of arquivos) await copyFile(`${pasta}/${nome}`, `webfonts/${nome}`);
    }
}

// Recompila a cada mudança, até o Ctrl+C
async function observar() {
    const recompilarCss = () => avisar('CSS ok', css);
    const refazerImagens = () => gerarImagens((caminho) => avisar(`${caminho} ok`)).catch(mostrarErro);
    const cssComEspera = comEspera(recompilarCss, 100);
    const imagensComEspera = comEspera(refazerImagens, 300);

    finalAoSair();
    await recompilarCss();
    await observarJs();
    watch('css', (_, arquivo) => {
        if (arquivo?.endsWith('.scss')) cssComEspera();
    });
    watch('img', { recursive: true }, (_, arquivo) => {
        const outroArquivo = arquivo && !/\.(jpe?g|png)$/i.test(arquivo);
        if (!outroArquivo) imagensComEspera();
    });
    console.log('Observando css/, js/ e img/ (Ctrl+C para sair e gerar a versão final).');
}

async function observarJs() {
    const aviso = {
        name: 'aviso',
        setup: (build) =>
            build.onEnd(({ errors }) => {
                if (!errors.length) avisar('JS ok');
            }),
    };
    const contexto = await esbuild.context({ ...jsSite(), plugins: [aviso] });
    await contexto.watch();
}

// Ao sair, troca os arquivos de desenvolvimento pelos finais.
// Roda em outro processo porque, no Windows, o Ctrl+C também encerra o esbuild deste.
function finalAoSair() {
    let saindo = false;
    const encerrar = () => {
        if (saindo) return;
        saindo = true;
        console.log('\nGerando a versão final, aguarde...');
        const { status } = spawnSync(process.execPath, ['tools/build.js'], { stdio: 'inherit' });
        if (status !== 0) console.error('O build final falhou. Corrija e rode "npm run build" antes de publicar.');
        process.exit(status ?? 1);
    };
    for (const sinal of ['SIGINT', 'SIGTERM', 'SIGBREAK', 'SIGHUP']) process.on(sinal, encerrar);
}

// Um salvamento dispara vários avisos seguidos: espera o último para agir uma vez só
function comEspera(tarefa, milissegundos) {
    let espera;
    return () => {
        clearTimeout(espera);
        espera = setTimeout(tarefa, milissegundos);
    };
}

// Roda a tarefa, se houver, e mostra a mensagem com a hora. Um erro aparece sem parar de observar.
async function avisar(mensagem, tarefa = () => {}) {
    try {
        await tarefa();
        console.log(`[${new Date().toLocaleTimeString('pt-BR')}] ${mensagem}`);
    } catch (erro) {
        mostrarErro(erro);
    }
}

function mostrarErro(erro) {
    console.error(erro.message);
}
