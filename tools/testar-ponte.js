// A parte do npm run testar:ferramentas que confere a ponte com o painel e o contrato: as funções sem o painel
// iguais às da ponte, a lista dos blocos, a recusa de um painel de outro contrato e a troca num site do Alicerce 4.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { existe, raiz } from './arquivos.js';
import { moduloDoBloco } from './painel-site.js';
import { conferirContrato, contratoEsperado, planejarPonte, trocarPonte } from './painel-ponte.js';
import { git } from './painel-versao.js';

/** @param {{pasta: string, site: string, conferir: Function, recusa: Function}} teste o site já tem o painel */
export async function testarPonte(teste) {
    await testarFuncoesIguais(teste);
    await testarContrato(teste);
    await testarPonteDoAlicerce4(teste);
}

/** Sem o painel, o site precisa das mesmas funções que a ponte dá, com as mesmas assinaturas. */
async function testarFuncoesIguais({ site, conferir }) {
    const assinaturas = async (arquivo) =>
        [...(await readFile(join(site, arquivo), 'utf8')).matchAll(/^function (.+)$/gm)]
            .map(([, assinatura]) => assinatura)
            .filter((assinatura) => !assinatura.startsWith('conferirContrato'))
            .sort();
    const daPonte = await assinaturas('cms/alicerce.php');
    const semPainel = await assinaturas('inc/sem-painel.php');
    conferir(`as funções sem o painel são as da ponte (${daPonte.length})`, daPonte.join() === semPainel.join());
    const modulo = await moduloDoBloco(site);
    conferir(
        'o npm run novo lê da ponte o módulo de cada bloco',
        modulo('redes') === 'contato' && modulo('banner') === 'banner',
    );
}

async function testarContrato({ pasta, site, conferir, recusa }) {
    conferir('o site novo espera o contrato 2', (await contratoEsperado(site)) === 2);
    const painelDe = async (contrato, contratoMinimo) => {
        const outro = join(pasta, `painel-contrato-${contrato}`);
        await mkdir(join(outro, 'cms'), { recursive: true });
        const versao = { versao: '9.0.0', contrato, contrato_minimo: contratoMinimo, arquivos: {} };
        await writeFile(join(outro, 'cms/versao.json'), JSON.stringify(versao));
        return outro;
    };
    const antigo = await painelDe(1, 1);
    await recusa('recusa um painel sem a ponte', () => conferirContrato(antigo, 2), 'cumpre do 1 ao 1');
    const futuro = await painelDe(3, 3);
    await recusa('e um que não cumpre mais o contrato do site', () => conferirContrato(futuro, 2), 'cumpre do 3 ao 3');
    let aceitou = true;
    await conferirContrato(await painelDe(2, 1), 1).catch(() => (aceitou = false));
    conferir('um painel de contrato 2 ainda serve a um site do Alicerce 4', aceitou);
}

/** Um site com a ponte de uma versão 4.x: sem mudanças, ela é trocada; com uma mudança, fica como está. */
async function testarPonteDoAlicerce4({ pasta, conferir }) {
    const antigo = join(pasta, 'site-4');
    for (const caminho of ['inc/painel.php', 'inc/identidade.php', 'tools/unidade.php']) {
        await mkdir(dirname(join(antigo, caminho)), { recursive: true });
        await writeFile(join(antigo, caminho), `${git(raiz, ['show', `v4.3.1:${caminho}`])}\n`);
    }
    conferir('um site do Alicerce 4 espera o contrato 1', (await contratoEsperado(antigo)) === 1);
    const comMudanca = join(antigo, 'tools/unidade.php');
    const original = await readFile(comMudanca, 'utf8');
    await writeFile(comMudanca, `${original}// mudado no site\n`);
    const mudado = await planejarPonte(antigo);
    conferir(
        'com um arquivo mudado, a ponte fica',
        !mudado.trocar.length && mudado.mudados.join() === 'tools/unidade.php',
    );
    await writeFile(comMudanca, original);
    const { trocar } = await planejarPonte(antigo);
    conferir('sem mudanças, os três arquivos da ponte são trocados', trocar.length === 3);
    const trocados = await trocarPonte(antigo, trocar);
    conferir(
        'e entra o inc/sem-painel.php',
        trocados.includes('inc/sem-painel.php') && (await existe(join(antigo, 'inc/sem-painel.php'))),
    );
    conferir('o site passa a esperar o contrato 2', (await contratoEsperado(antigo)) === 2);

    // Um site anterior à 4.2 não tem inc/identidade.php: o tools/unidade.php dele fica como está.
    const semIdentidade = join(pasta, 'site-4-antes-da-4.2');
    for (const caminho of ['inc/painel.php', 'tools/unidade.php']) {
        await mkdir(dirname(join(semIdentidade, caminho)), { recursive: true });
        await writeFile(join(semIdentidade, caminho), `${git(raiz, ['show', `v4.1.0:${caminho}`])}\n`);
    }
    const unidadeAntigo = `${git(raiz, ['show', 'v4.1.0:tools/unidade.php'])}\n`;
    const antesDa42 = await planejarPonte(semIdentidade);
    conferir(
        'num site anterior à 4.2, só o inc/painel.php entra na troca',
        antesDa42.trocar.join() === 'inc/painel.php' && !antesDa42.mudados.length,
    );
    await trocarPonte(semIdentidade, antesDa42.trocar);
    conferir(
        'e o tools/unidade.php antigo fica como estava',
        (await readFile(join(semIdentidade, 'tools/unidade.php'), 'utf8')) === unidadeAntigo,
    );
}
