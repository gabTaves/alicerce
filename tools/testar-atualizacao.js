// A parte do npm run testar:ferramentas que atualiza o painel num site: mudança à mão, site antigo, troca de cms/,
// commit, pacote de atualização e a lista dos sites. Quem chama é o testar-ferramentas.js, com o site já criado.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { cp, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { existe, mudar, raiz } from './arquivos.js';
import { apagadosNaAtualizacao, VERSAO_ANTERIOR } from './painel-arquivos.js';
import { mudancasEntre } from './painel-versao.js';
import { fecharAtualizacao, instalarPainel, modulosDoSite } from './painel.js';
import { procurarSites } from './sites.js';

/** @param {{painel: string, site: string, versao: string, conferir: Function, recusa: Function}} teste */
export async function testarAtualizacao(teste) {
    await testarMudancaAMao(teste);
    await testarSiteAntigo(teste);
    await testarCommit(teste);
    testarPacoteDeAtualizacao(teste);
    await testarMudancasDoChangelog(teste);
    await testarListaDosSites(teste);
    await testarVersaoMaisNova(teste);
}

/** Um arquivo de cms/ mudado ou a mais no site para a atualização, dizendo qual. */
async function testarMudancaAMao({ painel, site, conferir, recusa }) {
    const bloco = join(site, 'cms/modulos/banner/site.php');
    await writeFile(bloco, 'mudado no site');
    await recusa(
        'para se um arquivo de cms/ foi mudado à mão',
        () => instalarPainel(site),
        'cms/modulos/banner/site.php',
    );
    conferir('e não muda nada', (await readFile(bloco, 'utf8')) === 'mudado no site');
    await cp(join(painel, 'cms/modulos/banner/site.php'), bloco);
    await writeFile(join(site, 'cms/meu.php'), '<?php');
    await recusa('e se tem um arquivo a mais', () => instalarPainel(site), 'cms/meu.php (a mais)');
    await rm(join(site, 'cms/meu.php'));
}

/**
 * Um site de antes da 0.20.0: sem o cms/versao.json, com o config.php e um módulo próprio em cms/ e um arquivo
 * de uma versão velha. A atualização leva o que é do site para inc/painel/ e não deixa sobra em cms/.
 */
async function comoSiteAntigo(site) {
    await rm(join(site, 'cms/versao.json'));
    await rename(join(site, 'inc/painel/config.php'), join(site, 'cms/config.php'));
    await mudar(join(site, 'cms/config.php'), (texto) =>
        texto.replace("'iniciais' => ''", "'iniciais' => dirname(__DIR__) . '/inc/iniciais.php'"),
    );
    await mkdir(join(site, 'cms/modulos/vagas'), { recursive: true });
    await writeFile(join(site, 'cms/modulos/vagas/modulo.php'), "<?php\nreturn require __DIR__ . '/campos.php';\n");
    await mkdir(join(site, 'cms/modulos/vagas/migracoes'));
    const migracao = "<?php\nrequire dirname(__DIR__, 4) . '/inc/a.php';\nrequire dirname(__DIR__) . '/b.php';\n";
    await writeFile(join(site, 'cms/modulos/vagas/migracoes/001_criar.php'), migracao);
    await writeFile(join(site, 'cms/admin/painel.css'), '.velho {}'); // de antes da 0.18.1
}

async function testarSiteAntigo({ site, conferir }) {
    await comoSiteAntigo(site);
    const resultado = await instalarPainel(site);
    conferir('atualiza um site antigo, sem conferir o que ele não tem', !resultado.novo && !resultado.conferiu);
    conferir(
        'a pasta cms/ é trocada inteira: o arquivo velho sai',
        !(await existe(join(site, 'cms/admin/painel.css'))),
    );
    conferir('com o cms/versao.json e a licença', await existe(join(site, 'cms/versao.json')));
    const config = await readFile(join(site, 'inc/painel/config.php'), 'utf8');
    conferir('o config.php vai para inc/painel/', !(await existe(join(site, 'cms/config.php'))));
    conferir('com a raiz do site certa no caminho', config.includes("dirname(__DIR__, 2) . '/inc/iniciais.php'"));
    conferir('o módulo próprio também', await existe(join(site, 'inc/painel/modulos/vagas/modulo.php')));
    const migracao = await readFile(join(site, 'inc/painel/modulos/vagas/migracoes/001_criar.php'), 'utf8');
    conferir('o caminho até a raiz, na migração, sobe um nível a mais', migracao.includes('dirname(__DIR__, 5)'));
    const aviso = resultado.movidos.find((movido) => movido.includes('confira os caminhos com __DIR__'));
    const soOOutro = aviso?.includes('migracoes/001_criar.php') && !aviso.includes('modulo.php');
    conferir('e só avisa do que sobe até outro lugar', soOOutro && resultado.movidos.length === 2);
    const modulos = (await modulosDoSite(site)).join();
    conferir('os módulos do site continuam os mesmos', modulos === 'banner,contato,identidade');
    const apagados = await apagadosNaAtualizacao(site);
    const saem = [
        'cms/admin/painel.css',
        'cms/config.php',
        'cms/modulos/vagas/modulo.php',
        'cms/modulos/vagas/migracoes/001_criar.php',
    ];
    conferir(
        'o que sai do servidor fica anotado',
        saem.every((caminho) => apagados.apagar.includes(caminho)),
    );
    conferir('e só isso', apagados.apagar.length === saem.length);
    conferir('o painel.js leva o pacote de atualização', await existe(join(site, 'tools/painel-arquivos.js')));
}

/** Com o git limpo antes, a atualização ganha um commit. Os testes do site precisam do Apache: ficam de fora. */
async function testarCommit({ site, versao, conferir }) {
    const git = (...argumentos) =>
        spawnSync('git', ['-c', 'user.name=Teste', '-c', 'user.email=t@exemplo.com', '-C', site, ...argumentos], {
            encoding: 'utf8',
        });
    git('init', '--quiet');
    git('add', '-A');
    git('commit', '--quiet', '-m', 'Site');
    process.env.GIT_AUTHOR_NAME = process.env.GIT_COMMITTER_NAME = 'Teste';
    process.env.GIT_AUTHOR_EMAIL = process.env.GIT_COMMITTER_EMAIL = 't@exemplo.com';
    await mudar(join(site, 'cms/nucleo/Config.php'), (texto) => texto.replace(/VERSAO = '[^']+'/, "VERSAO = '0.1.0'"));
    git('commit', '--quiet', '-am', 'Painel antigo');
    await writeFile(join(site, 'cms/versao.json'), ''); // a conferência pede um versao.json da 0.1.0: sem ele, passa
    git('commit', '--quiet', '-am', 'Sem versao.json');
    const resultado = await instalarPainel(site);
    conferir('sabe que o git do site estava limpo', resultado.gitLimpo);
    const { commit } = fecharAtualizacao(site, resultado, { rodarTestes: false });
    const mensagem = git('log', '-1', '--format=%s').stdout.trim();
    conferir(`faz o commit "Green Panel 0.1.0 → ${versao}"`, commit && mensagem === `Green Panel 0.1.0 → ${versao}`);
    conferir('e deixa o git limpo', git('status', '--porcelain').stdout.trim() === '');
}

function testarPacoteDeAtualizacao({ site, conferir }) {
    spawnSync('node', [join(raiz, 'tools/pacote.js'), '--atualizacao'], { cwd: site, encoding: 'utf8' });
    const lista = join(site, 'dist/apagar-no-servidor.txt');
    conferir(
        'o pacote de atualização leva cms/ e inc/painel/',
        [
            existsSync(join(site, 'dist/cms/versao.json')),
            existsSync(join(site, 'dist/inc/painel/config.php')),
            !existsSync(join(site, 'dist/index.php')),
        ].every(Boolean),
    );
    conferir('e a lista do que apagar no servidor', existsSync(lista));
}

async function testarMudancasDoChangelog({ painel, versao, conferir }) {
    const anteriores = await mudancasEntre(painel, '0.18.0', versao);
    conferir('mostra o CHANGELOG das versões depois da do site', anteriores.startsWith(`## ${versao}`));
    conferir('sem a do site', !anteriores.includes('## 0.18.0 '));
    conferir('na instalação, só a versão nova', !(await mudancasEntre(painel, '', versao)).includes('## 0.18.1'));
}

async function testarListaDosSites({ site, versao, conferir }) {
    const sites = await procurarSites(join(site, '..'), { painelAtual: versao, alicerceAtual: '99.0.0' });
    const doTeste = sites.find((achado) => achado.site === 'site');
    conferir('o npm run sites acha o site com a versão do painel', doTeste?.painel === versao);
    conferir('e diz quando o Alicerce de origem está atrás', doTeste?.situacao.includes('→ 99.0.0'));
}

async function testarVersaoMaisNova({ site, conferir, recusa }) {
    await mudar(join(site, 'cms/nucleo/Config.php'), (texto) => texto.replace(/VERSAO = '[^']+'/, "VERSAO = '99.0.0'"));
    await rm(join(site, 'cms/modulos/banner'), { recursive: true });
    await recusa('não volta para uma versão mais antiga', () => instalarPainel(site), 'Não dá para voltar de versão');
    conferir('e não muda nada no site', !(await existe(join(site, 'cms/modulos/banner'))));
    conferir('a lista anterior fica no site', await existe(join(site, VERSAO_ANTERIOR)));
}
