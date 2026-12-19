// Testa o Alicerce e o Green Panel juntos: npm run testar:painel
// Precisa do Apache ligado. Monta um site temporário ao lado do Alicerce, com um módulo novo, e apaga no fim.
// O painel vem da pasta 0greenpanel, ao lado do Alicerce. Para usar outra: GREEN_PANEL=C:/caminho npm run testar:painel
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { copyFile, cp, rm } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { copiarAlicerce, mudar, raiz } from './arquivos.js';
import { abrirNavegador, descobrirEndereco } from './navegador.js';
import { instalarPainel, mostrarNaInicial } from './painel.js';
import { testarEditor } from './testar-editor.js';
import { testarEnvio } from './testar-envio.js';

const painel = resolve(process.env.GREEN_PANEL || join(raiz, '../0greenpanel'));
const site = join(dirname(raiz), `_teste-painel-${process.pid}`);
const senha = randomBytes(8).toString('hex'); // do usuário que só existe no site de teste

const falhas = []; // o nome de cada parte que falhou, para dizer qual no fim
try {
    console.log('Funções repetidas');
    rodar('Funções repetidas', 'php', ['tools/comparar.php', painel], raiz);

    await montarSite();
    console.log('\nSite com o painel ainda vazio');
    rodar('Site com o painel ainda vazio', 'node', [join(raiz, 'tools/testar.js')], site);

    console.log('\nSite com conteúdo publicado no painel');
    const previa = encher();
    rodar('Site com conteúdo publicado', 'node', [join(raiz, 'tools/testar.js')], site);
    const base = await descobrirEndereco(site);
    await conferirConteudo(base, previa);
    await testarNoNavegador(base);
} catch (erro) {
    falhas.push(erro.message);
    console.error(erro.message);
} finally {
    await rm(site, { recursive: true, force: true });
}
if (falhas.length) {
    console.log(`\n${falhas.length} parte(s) com falha:`);
    for (const falha of falhas) console.log(`  - ${falha}`);
} else {
    console.log('\nAlicerce e painel funcionam juntos.');
}
process.exitCode = falhas.length ? 1 : 0;

/** Mostra a saída do comando e anota a parte como falha se ele não terminar bem. */
function rodar(parte, programa, argumentos, pasta) {
    const { status, error } = spawnSync(programa, argumentos, { cwd: pasta, stdio: 'inherit' });
    if (status !== 0) falhas.push(`${parte} (${error?.message ?? `o comando terminou com ${status}`})`);
}

async function montarSite() {
    await copiarAlicerce(site);
    await cp(join(raiz, 'vendor'), join(site, 'vendor'), { recursive: true });
    await copyFile(join(raiz, 'img/exemplo.jpg'), join(site, 'img/exemplo-do-teste.jpg'));
    // O teste usa o painel como está na pasta de trabalho, que pode ainda não ter commit nem tag
    await instalarPainel(site, { nome: 'Site de teste', versaoFechada: false });
    await mostrarNaInicial(site);
    rodar('Criar o módulo depoimentos', 'node', ['tools/modulo.js', 'depoimentos', '--singular', 'depoimento'], site);
    await mudar(join(site, 'index.php'), (texto) =>
        texto.replace("<?php bloco('agenda'); ?>", "<?php bloco('agenda'); ?>\n        <?php bloco('depoimentos'); ?>"),
    );
}

/** Publica um item em cada módulo e devolve o código da prévia. */
function encher() {
    const { status, stdout, stderr } = spawnSync('php', [join(raiz, 'tools/encher.php'), site, senha], {
        encoding: 'utf8',
    });
    if (status !== 0) throw new Error(`Não consegui publicar o conteúdo de teste: ${stderr || stdout}`);
    return stdout.trim();
}

async function testarNoNavegador(base) {
    const navegador = await abrirNavegador();
    try {
        console.log('\nEnvio do formulário');
        await testarEnvio(navegador, site, base, conferir);
        console.log('\nJavaScript do painel');
        await testarEditor(navegador, base, senha, conferir);
    } finally {
        await navegador.close();
    }
}

async function conferirConteudo(base, previa) {
    const abrir = async (caminho) => (await fetch(base + caminho)).text();

    const inicial = await abrir('');
    for (const modulo of ['Banner', 'Álbum', 'Legenda', 'Evento', 'Pop-up', 'Depoimento']) {
        conferir(`${modulo} do painel aparece na página inicial`, inicial.includes(`${modulo} do painel`));
    }
    conferir('com a foto enviada pelo painel', inicial.includes('/uploads/'));
    conferir('rascunho não aparece para o visitante', !inicial.includes('Depoimento em rascunho'));

    conferir('o ícone publicado no painel vira o favicon', /uploads\/identidade\/favicon-\d+\.ico/.test(inicial));
    conferir('e o do iPhone', /rel="apple-touch-icon" href="[^"]+icone-\d+-180\.png"/.test(inicial));
    conferir('com o nome curto', inicial.includes('name="apple-mobile-web-app-title" content="Teste"'));
    const favicon = inicial.match(/href="([^"]+favicon-\d+\.ico)"/)?.[1] ?? '';
    const resposta = favicon ? await fetch(new URL(favicon, base)) : null;
    conferir('e o .ico abre pelo Apache, apesar da proteção de uploads/', resposta?.status === 200);
    conferir(
        'a imagem de compartilhar vem do painel',
        /property="og:image" content="[^"]+\/uploads\/\d{4}\//.test(inicial),
    );

    const contato = await abrir('contato');
    conferir('telefone do painel vira link com o código do país', contato.includes('tel:+5524999990000'));
    conferir('mapa do painel aparece', contato.includes('Copacabana'));

    const comPrevia = await abrir(`?previa=${previa}`);
    conferir('a prévia mostra o rascunho', comPrevia.includes('Depoimento em rascunho'));
    for (const modulo of ['banner', 'galeria', 'agenda', 'depoimentos']) {
        conferir(`a prévia sabe onde está o bloco ${modulo}`, comPrevia.includes(`data-cms="${modulo}"`));
    }
}

function conferir(nome, certo) {
    console.log(`  ${certo ? 'ok    ' : 'FALHA '} ${nome}`);
    if (!certo) falhas.push(nome);
}
