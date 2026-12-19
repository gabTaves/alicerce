// Cria um site novo a partir do Alicerce.
//   npm run novo
//   npm run novo -- --pasta minhapousada --nome "Minha Pousada" --url https://www.minhapousada.com.br
// Com o painel para o cliente editar o conteúdo: --painel s
// Só alguns blocos: --blocos banner,contato,mapa (sem isso, todos)
// Opcional: --destino C:/Projetos/M (sem isso, usa a letra inicial da pasta em C:/Projetos)
import { copyFile, readFile, rm, writeFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { spawnSync } from 'node:child_process';
import { basename, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { copiarAlicerce, existe, lerSeExistir, mudar, paraPhp, raiz } from './arquivos.js';
import { gravarModulos, ignorarNoFtp, instalarPainel, modulosDoSite, mostrarNaInicial } from './painel.js';

// Os blocos que o site pode levar. O campo do formulário (inc/blocos/campo.php) vai sempre
const BLOCOS = ['banner', 'galeria', 'agenda', 'contato', 'redes', 'whatsapp', 'mapa', 'popup'];
// O módulo do painel que cada bloco lê, quando não é o de mesmo nome (o mesmo de inc/painel.php)
const MODULO_DO_BLOCO = { redes: 'contato', whatsapp: 'contato' };
// As páginas que já chamam blocos: a linha do bloco que ficar de fora sai delas
const PAGINAS_COM_BLOCOS = ['index.php', 'contato.php', 'footer.php'];

const INSTALACAO = [
    'npm install --no-fund --no-audit',
    'composer install --no-interaction',
    'composer install --no-interaction --working-dir=tools/phpcs',
    'npm run build',
];

const chamadoDireto = resolve(process.argv[1] || '') === fileURLToPath(import.meta.url); // e não pelos testes
if (chamadoDireto) await criarSite();

async function criarSite() {
    const site = await perguntarTudo();
    await conferir(site);
    await copiarAlicerce(site.destino);
    await preencher(site);
    const temFtp = await criarFtpSemSenha(site.destino);
    if (site.painel) await porPainel(site, temFtp);
    const modulos = await tirarBlocos(site);
    if (site.painel && !(await gravarModulos(site.destino, modulos))) {
        console.log("Atenção: escreva a lista 'modulos' no inc/painel/config.php, com os módulos que o site usa.");
    }
    const falhas = INSTALACAO.filter((comando) => !rodar(comando, site.destino));
    mostrarProximosPassos(site, falhas);
}

function sair(mensagem) {
    console.error(`\n${mensagem}`);
    process.exit(1);
}

/** Os valores de --nome valor viram { nome: valor }. */
function lerArgumentos() {
    const argumentos = {};
    for (let i = 2; i < process.argv.length; i += 2) {
        const nome = process.argv[i].replace(/^--/, '');
        argumentos[nome] = process.argv[i + 1];
    }
    return argumentos;
}

async function perguntarTudo() {
    const argumentos = lerArgumentos();
    const semPerguntas = 'pasta' in argumentos;
    const terminal = createInterface({ input: process.stdin, output: process.stdout });

    const perguntar = async (nome, texto, padrao = '') => {
        let resposta = argumentos[nome] ?? '';
        if (!semPerguntas && !(nome in argumentos)) {
            const sugestao = padrao ? ` [${padrao}]` : '';
            resposta = await new Promise((ok) => terminal.question(`${texto}${sugestao}: `, ok));
        }
        return resposta.trim() || padrao;
    };

    const pasta = await perguntar('pasta', 'Nome da pasta (só letras minúsculas, números e hífen)');
    if (!/^[a-z0-9][a-z0-9-]*$/.test(pasta)) sair('Nome de pasta inválido. Exemplo: minhapousada');

    const pastaDaLetra = join(resolve(raiz, '../..'), pasta[0].toUpperCase());
    const onde = await perguntar('destino', 'Criar em', pastaDaLetra);
    const nome = await perguntar('nome', 'Nome do site', pasta);
    const url = await perguntar('url', 'Endereço final (pode deixar vazio)');
    const painel = await perguntar('painel', 'Incluir o Green Panel, para o cliente editar o conteúdo? (s/n)', 'n');
    const blocos = await perguntar('blocos', `Blocos, separados por vírgula (${BLOCOS.join(', ')})`, 'todos');
    terminal.close();

    return {
        pasta,
        destino: join(resolve(onde), pasta),
        nome,
        url: url.replace(/\/+$/, ''),
        painel: /^s/i.test(painel),
        blocos: blocos === 'todos' ? BLOCOS : blocos.split(/[\s,]+/).filter(Boolean),
    };
}

async function conferir({ url, destino, blocos }) {
    const desconhecidos = blocos.filter((bloco) => !BLOCOS.includes(bloco));
    if (desconhecidos.length) sair(`Bloco que não existe: ${desconhecidos.join(', ')}. Use: ${BLOCOS.join(', ')}`);

    const urlCerta = /^https?:\/\/[^\s/'"\\]+$/.test(url);
    if (url && !urlCerta) sair('Endereço inválido. Exemplo: https://www.site.com.br');

    const dentroDoAlicerce = !relative(raiz, destino).startsWith('..');
    if (dentroDoAlicerce) sair('O destino não pode ficar dentro do Alicerce.');

    if (await existe(destino)) sair(`A pasta ${destino} já existe. Nada foi alterado.`);
}

/**
 * Põe o nome e o endereço do site nos arquivos copiados. O site começa na versão 1.0.0, e o campo "alicerce" do
 * package.json guarda de qual versão do Alicerce ele nasceu, para saber depois quais melhorias faltam nele.
 */
export async function preencher({ destino, pasta, nome, url }) {
    await mudar(join(destino, 'inc/site.php'), (texto) =>
        texto
            .replace("'nome' => 'Projeto'", () => `'nome' => '${paraPhp(nome)}'`)
            .replace("'url' => ''", () => `'url' => '${paraPhp(url)}'`),
    );
    const { version: versaoDoAlicerce } = JSON.parse(await readFile(join(raiz, 'package.json'), 'utf8'));
    await mudarJson(join(destino, 'package.json'), (pacote) => {
        for (const soDoAlicerce of ['novo', 'painel', 'sites', 'testar:painel', 'testar:ferramentas']) {
            delete pacote.scripts[soDoAlicerce];
        }
        delete pacote.name;
        delete pacote.version;
        return { name: pasta, version: '1.0.0', alicerce: versaoDoAlicerce, ...pacote }; // o "alicerce" logo depois
    });
    await mudarJson(join(destino, 'package-lock.json'), (trava) => {
        Object.assign(trava, { name: pasta, version: '1.0.0' });
        Object.assign(trava.packages[''], { name: pasta, version: '1.0.0' });
    });
    await mudar(join(destino, 'README.md'), (texto) => readmeDoSite(texto, nome));
    await copyFile(join(raiz, 'mail/.env.example'), join(destino, 'mail/.env'));
}

/**
 * O README do site, a partir do README do Alicerce. O que vale só aqui fica entre <!-- só no Alicerce --> e
 * <!-- fim: só no Alicerce -->, e sai, com uma linha em branco depois. O que vale só no site fica escondido num
 * <!-- no site: ... -->, e aparece. O título vira o nome do site.
 */
export function readmeDoSite(texto, nome) {
    const soNoAlicerce = /^<!-- só no Alicerce -->\r?\n[\s\S]*?^<!-- fim: só no Alicerce -->\r?\n(?:\r?\n)?/gm;
    const soNoSite = /^<!-- no site:\r?\n([\s\S]*?)^-->\r?\n/gm;
    return texto
        .replace(soNoAlicerce, '')
        .replace(soNoSite, (_, doSite) => doSite)
        .replace(/^# Alicerce$/m, () => `# ${nome}`);
}

/** comoFica muda os dados ou devolve outros no lugar. */
async function mudarJson(caminho, comoFica) {
    await mudar(caminho, (texto) => {
        const dados = JSON.parse(texto);
        const novos = comoFica(dados) ?? dados;
        return `${JSON.stringify(novos, null, 2)}\n`;
    });
}

/** Copia a configuração de FTP sem os dados de acesso do Alicerce. Devolve false quando não há uma. */
async function criarFtpSemSenha(destino) {
    const ftp = await lerSeExistir(join(raiz, 'ftpsync.settings'));
    if (!ftp) return false;
    const semSenha = ftp.replace(/^(\s*"(?:host|username|password|path)"\s*:\s*).*$/gm, '$1"",');
    await writeFile(join(destino, 'ftpsync.settings'), semSenha);
    if (!(await ignorarNoFtp(destino))) console.log('Atenção: acrescente dist/ no "ignore" do ftpsync.settings.');
    return true;
}

async function porPainel({ destino, nome, url }, temFtp) {
    const { ftpProtegido } = await instalarPainel(destino, { nome, url });
    if (temFtp && !ftpProtegido) {
        console.log('Atenção: acrescente dados/, uploads/ e dist/ no "ignore" do ftpsync.settings.');
    }
    await mostrarNaInicial(destino);
}

/**
 * Tira os blocos que o site não vai usar: o PHP, o estilo e a linha deles nas páginas. Com o painel, devolve os
 * módulos que ficam, para a lista 'modulos' do config.php: um módulo só sai quando nenhum bloco escolhido lê dele,
 * como o contato, que também serve às redes. A pasta dele fica em cms/, que é do painel e vai inteira.
 */
export async function tirarBlocos({ destino, blocos, painel }) {
    const fora = BLOCOS.filter((bloco) => !blocos.includes(bloco));
    for (const bloco of fora) {
        await rm(join(destino, `inc/blocos/${bloco}.php`), { force: true });
        await rm(join(destino, `css/blocos/_${bloco}.scss`), { force: true });
        await mudar(join(destino, 'css/_blocos.scss'), (texto) => texto.replace(`@import 'blocos/${bloco}';\n`, ''));
        const chamada = new RegExp(`^.*bloco\\('${bloco}'.*\\r?\\n`, 'gm');
        for (const pagina of PAGINAS_COM_BLOCOS) {
            await mudar(join(destino, pagina), (texto) => texto.replace(chamada, ''));
        }
    }
    if (!painel) return [];
    const modulosUsados = new Set(blocos.map((bloco) => MODULO_DO_BLOCO[bloco] ?? bloco));
    const modulosFora = new Set(fora.map((bloco) => MODULO_DO_BLOCO[bloco] ?? bloco));
    return (await modulosDoSite(destino)).filter((modulo) => modulosUsados.has(modulo) || !modulosFora.has(modulo));
}

/** Roda um comando na pasta do site. Devolve false se ele falhar. */
function rodar(comando, pasta) {
    console.log(`\n> ${comando}`);
    const { status } = spawnSync(comando, { cwd: pasta, stdio: 'inherit', shell: true });
    return status === 0;
}

function mostrarProximosPassos({ destino, painel }, falhas) {
    console.log(`\nSite criado em ${destino}`);
    if (falhas.length) {
        console.log(`Estes comandos falharam, rode de novo na pasta do site:\n  ${falhas.join('\n  ')}`);
    }
    const passos = [
        'inc/site.php: contato, logo, imagem de compartilhamento e menu',
        'css/_variables.scss: cores e fonte',
        'mail/.env: dados de SMTP',
        'ftpsync.settings: servidor, usuário, senha e pasta',
        'img/placeholder.svg, img/favicon.svg e favicon.ico: troque pelos do site',
        'privacidade.php: revise o texto com o cliente',
        `npm run dev, na pasta ${basename(destino)}, com o Node 26 ligado (nvm use 26.15.0)`,
    ];
    if (painel) passos.push('cms/admin/, no navegador: crie o primeiro usuário do painel');
    console.log('\nPróximos passos:');
    passos.forEach((passo, i) => console.log(`  ${i + 1}. ${passo}`));
}
