// Instala ou atualiza o Green Panel num site feito com este Alicerce. O "npm run novo" também usa.
//   npm run painel -- --site C:/Projetos/M/minhapousada
// O painel vem da pasta 0greenpanel, ao lado do Alicerce. Para usar outra: GREEN_PANEL=C:/caminho npm run painel ...
//
// Desde o Green Panel 0.20.0, cms/ é só do painel, e a atualização troca a pasta inteira. O que é do site fica em
// inc/painel/: o config.php e os módulos próprios. A atualização, em ordem:
//   1. só de uma versão fechada (git limpo e na tag v + versão), nunca voltando de versão
//   2. só um painel que cumpre o contrato que o site espera (painel-ponte.js)
//   3. para se algum arquivo de cms/ foi mudado à mão no site (pelo cms/versao.json dele)
//   4. num site antigo, leva o cms/config.php e os módulos próprios para inc/painel/
//   5. num site do Alicerce 4 sem mudanças na ponte, troca a ponte pela do Alicerce 5
//   6. troca cms/, mostra o que mudou no CHANGELOG, roda o npm test do site e, com o git limpo antes, faz o commit
import { spawnSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { copyFile } from 'node:fs/promises';
import { existe, lerSeExistir, raiz } from './arquivos.js';
import {
    arquivosDeCms,
    conferirMudancasAMao,
    guardarVersaoAnterior,
    lerVersaoJson,
    modulosDoVersaoJson,
    moverDoLugarAntigo,
    trocarCms,
} from './painel-arquivos.js';
import { conferirContrato, contratoEsperado, planejarPonte, trocarPonte } from './painel-ponte.js';
import {
    acrescentarNoEnv,
    criarConfig,
    gravarModulos,
    ignorarNoFtp,
    ignorarNoGit,
    listaDoConfig,
    modulosDoSite,
} from './painel-site.js';
import {
    conferirQueNaoVoltaDeVersao,
    conferirVersaoFechada,
    git,
    mudancasEntre,
    pastaDoPainel,
    versaoDoPainel,
} from './painel-versao.js';

// Quem usava estas funções daqui continua usando
export { gravarModulos, ignorarNoFtp, mostrarNaInicial, modulosDoSite } from './painel-site.js';
export { compararVersoes, conferirVersaoFechada, pastaDoPainel, versaoDoPainel } from './painel-versao.js';

/**
 * versaoFechada: false aceita a pasta de trabalho do painel como está. Só para os testes do Alicerce
 * (npm run testar:painel), que precisam do painel em desenvolvimento; nunca para um site de verdade.
 *
 * @returns {Promise<{novo: boolean, ftpProtegido: boolean, versao: string, anterior: string, mudancas: string,
 *   movidos: string[], conferiu: boolean, gitLimpo: boolean, ponte: {trocados: string[], mudados: string[]},
 *   contrato: number}>}
 */
export async function instalarPainel(site, { nome = '', url = '', versaoFechada = true } = {}) {
    const origem = pastaDoPainel();
    if (!(await existe(join(origem, 'cms/site.php')))) {
        throw new Error(`Não achei o Green Panel em ${origem}`);
    }
    if (!(await existe(join(site, 'inc/painel.php')))) {
        throw new Error(`${site} não é um site deste Alicerce, a partir da versão 2.5`);
    }
    const versao = await versaoDoPainel(origem);
    if (versaoFechada) conferirVersaoFechada(origem, versao);
    const anterior = await versaoDoPainel(site);
    conferirQueNaoVoltaDeVersao(anterior, versao);
    const novo = anterior === '';
    const ponte = await planejarPonte(site);
    const contrato = ponte.trocar.length ? 2 : await contratoEsperado(site);
    await conferirContrato(origem, contrato);
    const conferiu = novo || (await conferirMudancasAMao(site));
    const gitLimpo = await gitDoSiteLimpo(site);

    const movidos = novo ? [] : await prepararAtualizacao(origem, site, anterior);
    await trocarCms(origem, site);
    const trocados = await trocarPonte(site, ponte.trocar);
    await levarPacoteDeAtualizacao(site);
    if (novo) await criarConfig(origem, site, nome);
    await acrescentarNoEnv(origem, site, url);
    await ignorarNoGit(site);
    const ftpProtegido = await ignorarNoFtp(site);
    const mudancas = await mudancasEntre(origem, anterior, versao);
    const resultado = { novo, ftpProtegido, versao, anterior, mudancas, movidos, conferiu, gitLimpo, contrato };
    return { ...resultado, ponte: { trocados, mudados: ponte.mudados } };
}

/**
 * Antes de trocar cms/: a lista de módulos (sem ela, a pasta inteira traria de volta os que o site tirou), a lista
 * dos arquivos de agora (para o pacote de atualização) e o que é do site para inc/painel/.
 */
async function prepararAtualizacao(origem, site, anterior) {
    if (!(await listaDoConfig(site))) await gravarModulos(site, await modulosDoSite(site));
    await guardarVersaoAnterior(site, anterior, await arquivosDeCms(site));
    return moverDoLugarAntigo(site, modulosDoVersaoJson(await lerVersaoJson(origem)));
}

/**
 * O npm run pacote -- --atualizacao precisa do tools/painel-arquivos.js, que vai sempre, e de um tools/pacote.js
 * do Alicerce 4.3.0 ou mais novo, que só vai quando o do site não conhece a opção: ele pode ter sido mudado.
 */
async function levarPacoteDeAtualizacao(site) {
    await copyFile(join(raiz, 'tools/painel-arquivos.js'), join(site, 'tools/painel-arquivos.js'));
    const pacote = await lerSeExistir(join(site, 'tools/pacote.js'));
    if (!pacote.includes('--atualizacao')) await copyFile(join(raiz, 'tools/pacote.js'), join(site, 'tools/pacote.js'));
}

/** Se o site é um repositório git sem mudanças: só aí a atualização ganha um commit próprio. */
async function gitDoSiteLimpo(site) {
    return (await existe(join(site, '.git'))) && git(site, ['status', '--porcelain']) === '';
}

/**
 * Depois de atualizar: roda o npm test do site e, se passar e o git estava limpo antes, faz o commit
 * "Green Panel X → Y". Devolve o que fez, para mostrar.
 */
export function fecharAtualizacao(site, { anterior, versao, gitLimpo }, { rodarTestes = true } = {}) {
    const passou = !rodarTestes || spawnSync('npm test', { cwd: site, stdio: 'inherit', shell: true }).status === 0;
    if (!passou) return { passou, commit: false };
    if (!gitLimpo) return { passou, commit: false };
    git(site, ['add', '-A']);
    const commit = git(site, ['commit', '-q', '-m', `Green Panel ${anterior} → ${versao}`]) !== null;
    return { passou, commit };
}

async function rodarSozinho() {
    const posicao = process.argv.indexOf('--site');
    const site = posicao > 0 ? resolve(process.argv[posicao + 1] ?? '') : '';
    if (!site || site === raiz) {
        throw new Error('Diga em qual site: npm run painel -- --site C:/Projetos/M/minhapousada');
    }
    const resultado = await instalarPainel(site);
    const { novo, ftpProtegido, versao, anterior, mudancas, movidos, conferiu } = resultado;
    console.log(novo ? `Painel ${versao} instalado em ${site}.` : `Painel ${anterior} → ${versao} em ${site}.`);
    if (mudancas) console.log(`\nO que mudou (CHANGELOG do Green Panel):\n\n${mudancas}\n`);
    if (!conferiu) console.log('O site não tinha o cms/versao.json: não deu para conferir mudanças à mão em cms/.');
    for (const movido of movidos) console.log(`Mudou de lugar: ${movido}`);
    mostrarPonte(resultado.ponte);
    if (novo) console.log('Confira o nome do site em inc/painel/config.php.');
    if (!ftpProtegido) console.log('Atenção: acrescente dados/, uploads/ e dist/ no "ignore" do ftpsync.settings.');
    if (novo) return;

    const { passou, commit } = fecharAtualizacao(site, resultado);
    if (!passou) console.log('\nO npm test do site falhou: confira antes de subir. Não fiz o commit.');
    else if (commit) console.log(`\nCommit no site: "Green Panel ${anterior} → ${versao}".`);
    else console.log('\nO site não usa git, ou tinha mudanças antes: o commit fica com você.');
    console.log('Para subir só o painel: npm run pacote -- --atualizacao. Depois, abra /cms/admin/ no servidor.');
}

/** O que aconteceu com a ponte num site do Alicerce 4. */
function mostrarPonte({ trocados, mudados }) {
    if (trocados.length) console.log(`Ponte do Alicerce 5 (contrato 2): troquei ${trocados.join(', ')}.`);
    if (mudados.length) {
        console.log(
            `A ponte ficou a do Alicerce 4 (contrato 1, que este painel ainda cumpre): ${mudados.join(', ')} ` +
                'foram mudados no site. Para passar ao Alicerce 5, siga o docs/atualizar-do-4-para-o-5.md do Alicerce.',
        );
    }
}

const chamadoDireto = resolve(process.argv[1] || '') === fileURLToPath(import.meta.url); // e não pelo novo.js
if (chamadoDireto) {
    rodarSozinho().catch((erro) => {
        console.error(erro.message);
        process.exit(1);
    });
}
