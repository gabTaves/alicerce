// Testa o npm run novo e o npm run painel sem o Apache: npm run testar:ferramentas
// Monta, ao lado do Alicerce, uma cópia do Green Panel com git próprio e um site, e apaga os dois no fim.
// O painel vem da pasta 0greenpanel, ao lado do Alicerce. Para usar outra: GREEN_PANEL=C:/caminho npm run ...
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { copiarAlicerce, existe, mudar, raiz } from './arquivos.js';
import { preencher, readmeDoSite, tirarBlocos } from './novo.js';
import {
    compararVersoes,
    conferirVersaoFechada,
    gravarModulos,
    instalarPainel,
    modulosDoSite,
    pastaDoPainel,
    versaoDoPainel,
} from './painel.js';

const pasta = join(dirname(raiz), `_teste-ferramentas-${process.pid}`);
const painel = join(pasta, 'painel');
const site = join(pasta, 'site');
const versao = await versaoDoPainel(pastaDoPainel());

let falhas = 0;
try {
    console.log('Versões');
    testarVersoes();
    await montarPainel();
    console.log('\nSó instala uma versão fechada');
    await testarVersaoFechada();
    console.log('\nSite novo, com só alguns blocos');
    await testarSiteNovo();
    console.log('\nAtualizar o painel');
    await testarAtualizacao();
    console.log('\nREADME do site');
    await testarReadme();
    console.log('\nTamanho dos arquivos');
    testarTamanhos();
    console.log('\nMódulo novo e pacote');
    await testarModuloNovo();
    await testarPacote();
} catch (erro) {
    falhas++;
    console.error(erro.stack);
} finally {
    await rm(pasta, { recursive: true, force: true });
}
console.log(falhas ? `\n${falhas} com falha.` : '\nTudo certo.');
process.exitCode = falhas ? 1 : 0;

function conferir(nome, certo) {
    console.log(`  ${certo ? 'ok    ' : 'FALHA '} ${nome}`);
    if (!certo) falhas++;
}

/** Confere que a tarefa para com um erro que diz o motivo. */
async function recusa(nome, tarefa, motivo) {
    try {
        await tarefa();
        conferir(`${nome} (não recusou)`, false);
    } catch (erro) {
        conferir(nome, erro.message.includes(motivo));
        if (!erro.message.includes(motivo)) console.log(`         ${erro.message}`);
    }
}

function testarVersoes() {
    conferir('0.9.0 é mais antiga que 0.18.0', compararVersoes('0.9.0', '0.18.0') < 0);
    conferir('1.0.0 é mais nova que 0.99.9', compararVersoes('1.0.0', '0.99.9') > 0);
    conferir('iguais dão zero', compararVersoes('0.18.0', '0.18.0') === 0);
}

/** Uma cópia do Green Panel com git próprio: o teste muda o git dela sem tocar no de verdade. */
async function montarPainel() {
    for (const parte of ['cms', 'LICENSE', 'mail/.env.example']) {
        await cp(join(pastaDoPainel(), parte), join(painel, parte), { recursive: true });
    }
    process.env.GREEN_PANEL = painel;
}

function git(...argumentos) {
    const identidade = ['-c', 'user.name=Teste', '-c', 'user.email=teste@exemplo.com'];
    const { status, stderr } = spawnSync('git', [...identidade, '-C', painel, ...argumentos], { encoding: 'utf8' });
    if (status !== 0) throw new Error(`git ${argumentos.join(' ')}: ${stderr}`);
}

async function testarVersaoFechada() {
    const conferirPainel = () => conferirVersaoFechada(painel, versao);
    await recusa('fora de um repositório git', conferirPainel, 'não é um repositório git');
    git('init', '--quiet');
    git('add', '.');
    git('commit', '--quiet', '-m', 'Versão de teste');
    await recusa('sem a tag da versão', conferirPainel, `não está na tag v${versao}`);
    git('tag', 'v0.1.0');
    await recusa('com a tag de outra versão', conferirPainel, `não está na tag v${versao}`);
    git('tag', `v${versao}`);
    await writeFile(join(painel, 'cms/rascunho.txt'), 'pela metade');
    await recusa('com um arquivo sem commit', conferirPainel, 'mudanças sem commit');
    await rm(join(painel, 'cms/rascunho.txt'));
    let aceitou = true;
    try {
        conferirPainel();
    } catch {
        aceitou = false;
    }
    conferir(`aceita o git limpo na tag v${versao}`, aceitou);
}

async function testarSiteNovo() {
    await copiarAlicerce(site);
    await preencher({ destino: site, pasta: 'site-de-teste', nome: 'Site de teste', url: '' });
    const pacote = JSON.parse(await readFile(join(site, 'package.json'), 'utf8'));
    const { version: doAlicerce } = JSON.parse(await readFile(join(raiz, 'package.json'), 'utf8'));
    conferir('o site começa na versão 1.0.0', pacote.version === '1.0.0');
    conferir(`e guarda de qual Alicerce nasceu (${doAlicerce})`, pacote.alicerce === doAlicerce);
    const primeiros = Object.keys(pacote).slice(0, 3).join();
    conferir('o "alicerce" vem logo depois da versão', primeiros === 'name,version,alicerce');
    const soDoAlicerce = pacote.scripts.painel || pacote.scripts['testar:ferramentas'];
    conferir('sem os comandos que são só do Alicerce', !soDoAlicerce);

    const { novo } = await instalarPainel(site, { nome: 'Site de teste' });
    conferir('instala o painel', novo && (await versaoDoPainel(site)) === versao);
    await tirarBlocos({ destino: site, blocos: ['banner', 'whatsapp'], painel: true });
    // A Identidade do site não é de um bloco: fica sempre
    const ficam = 'banner,contato,identidade';
    conferir('tira os módulos que nenhum bloco usa', (await modulosDoSite(site)).join() === ficam);
    conferir('grava a lista no cms/config.php', await gravarModulos(site));
    const config = await readFile(join(site, 'cms/config.php'), 'utf8');
    const lista = "'modulos' => [\n        'banner',\n        'contato',\n        'identidade',\n    ],";
    conferir('com os que ficaram, na ordem padrão', config.includes(lista));
}

async function testarAtualizacao() {
    const blocoDoBanner = join(site, 'cms/modulos/banner/site.php');
    const configDoSite = join(site, 'cms/config.php');
    await writeFile(blocoDoBanner, 'mudado no site');
    await mudar(configDoSite, (texto) => `${texto}// do site\n`);
    const cssAntigo = join(site, 'cms/admin/painel.css'); // de antes da 0.18.1, quando o CSS era um arquivo só
    await writeFile(cssAntigo, '.velho {}');

    const { novo } = await instalarPainel(site);
    conferir('atualiza, sem instalar de novo', !novo);
    conferir('os módulos tirados não voltam', (await modulosDoSite(site)).join() === 'banner,contato,identidade');
    conferir('os que o site tem são atualizados', (await readFile(blocoDoBanner, 'utf8')) !== 'mudado no site');
    conferir('o cms/config.php do site fica', (await readFile(configDoSite, 'utf8')).endsWith('// do site\n'));
    conferir('o painel.css antigo sai', !(await existe(cssAntigo)));

    const maisNova = (texto) => texto.replace(/VERSAO = '[^']+'/, "VERSAO = '99.0.0'");
    await mudar(join(site, 'cms/nucleo/Config.php'), maisNova);
    await rm(join(site, 'cms/modulos/banner'), { recursive: true });
    await recusa('não volta para uma versão mais antiga', () => instalarPainel(site), 'Não dá para voltar de versão');
    conferir('e não muda nada no site', !(await existe(join(site, 'cms/modulos/banner'))));
}

async function testarModuloNovo() {
    const { status } = spawnSync('node', ['tools/modulo.js', 'depoimentos'], { cwd: site, encoding: 'utf8' });
    const config = await readFile(join(site, 'cms/config.php'), 'utf8');
    const noFim = config.includes("'identidade',\n        'depoimentos',\n    ],");
    conferir('o npm run modulo põe o módulo novo no fim da lista', status === 0 && noFim);
}

async function testarPacote() {
    await mkdir(join(site, 'vendor'), { recursive: true });
    await writeFile(join(site, 'vendor/autoload.php'), ''); // o pacote só confere que o composer install rodou
    const { stdout } = spawnSync('node', [join(raiz, 'tools/pacote.js')], { cwd: site, encoding: 'utf8' });
    const lembra = stdout.includes('Depois de subir, abra /cms/admin/ para o painel atualizar o banco.');
    conferir('o pacote lembra de abrir o painel depois de subir', lembra);
}

async function testarReadme() {
    const doSite = readmeDoSite(await readFile(join(raiz, 'README.md'), 'utf8'), 'Site de teste');
    conferir('o título é o nome do site', doSite.startsWith('# Site de teste\n'));
    conferir('sai sem as marcas', !doSite.includes('<!--') && !doSite.includes('-->'));
    conferir('e sem o que é só do Alicerce', !doSite.includes('npm run novo') && !doSite.includes('## Contribuir'));
    const valemNoSite =
        doSite.includes('O jeito mais simples: `npm run pacote`') && doSite.includes('## Trocar a versão do Node');
    conferir('com o npm run pacote e a troca do Node, que valem no site', valemNoSite);
    conferir('o painel aparece do jeito do site', doSite.includes('### Painel para o cliente\n'));
    conferir('os comandos do site ficam', doSite.includes('`npm run modulo -- depoimentos`'));
}

/** O guia pede um assunto por arquivo, em até umas 250 linhas. Acima de 300, é hora de dividir. */
function testarTamanhos() {
    const limite = 300;
    const { stdout } = spawnSync('git', ['-C', raiz, 'ls-files'], { encoding: 'utf8' });
    const codigo = stdout
        .split(/\r?\n/)
        .filter((arquivo) => /\.(php|js|cjs|scss|css)$/.test(arquivo) && !arquivo.includes('.min.'));
    const grandes = [];
    for (const arquivo of codigo) {
        const linhas = readFileSync(join(raiz, arquivo), 'utf8').split('\n').length - 1;
        if (linhas > limite) grandes.push(`${arquivo}: ${linhas} linhas`);
    }
    conferir(`arquivos de código com até ${limite} linhas`, grandes.length === 0);
    grandes.forEach((grande) => console.log(`         ${grande}`));
}
