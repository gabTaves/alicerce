// O contrato entre o site e o painel, e a troca da ponte num site do Alicerce 4. O painel.js usa.
//
// O site diz em inc/painel.php o contrato que espera (CONTRATO_DO_PAINEL; um site do Alicerce 4 não diz, e espera
// o 1). O painel diz no cms/versao.json os que cumpre, de contrato_minimo a contrato. Fora disso, não instala.
import { copyFile, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { existe, lerSeExistir, raiz } from './arquivos.js';
import { lerVersaoJson } from './painel-arquivos.js';
import { git } from './painel-versao.js';

/**
 * Os arquivos da ponte num site do Alicerce 4: só são trocados juntos, e só quando nenhum foi mudado no site.
 * O inc/identidade.php existe desde a 4.2.0. O tools/unidade.php do Alicerce 5 testa o inc/identidade.php: num site
 * de antes da 4.2.0, sem ele, o tools/unidade.php fica o do site.
 */
const DA_PONTE = ['inc/painel.php', 'inc/identidade.php', 'tools/unidade.php'];
const NOVO_NA_PONTE = 'inc/sem-painel.php';

/** O contrato que o site espera. */
export async function contratoEsperado(site) {
    const painel = await lerSeExistir(join(site, 'inc/painel.php'));
    return Number(painel.match(/const CONTRATO_DO_PAINEL = (\d+)/)?.[1] ?? 1);
}

/** Os contratos que o painel numa pasta cumpre. Sem o cms/versao.json (antes da 0.20.0), só o 1. */
export async function contratosDoPainel(origem) {
    const versao = await lerVersaoJson(origem);
    const contrato = versao?.contrato ?? 1;
    return { contrato, minimo: versao?.contrato_minimo ?? contrato };
}

/** Recusa um painel que não cumpre o contrato do site, antes de mudar qualquer coisa. */
export async function conferirContrato(origem, esperado) {
    const { contrato, minimo } = await contratosDoPainel(origem);
    if (esperado < minimo || esperado > contrato) {
        throw new Error(
            `O site espera o contrato ${esperado} do painel, e este Green Panel cumpre do ${minimo} ao ${contrato}. ` +
                'Veja a tabela de compatibilidade no README do Alicerce. Nada foi alterado no site.',
        );
    }
}

/**
 * Num site do Alicerce 4, o que dá para fazer sozinho para passar à ponte do Alicerce 5: se os arquivos dela estão
 * como vieram de uma versão 4.x, eles são trocados. Se algum foi mudado no site, fica tudo como está (o painel ainda
 * cumpre o contrato 1), e a lista diz quais conferir no guia docs/atualizar-do-4-para-o-5.md.
 *
 * @returns {Promise<{trocar: string[], mudados: string[]}>} vazios num site que já tem a ponte
 */
export async function planejarPonte(site) {
    if ((await contratoEsperado(site)) >= 2) return { trocar: [], mudados: [] };
    let doSite = [];
    for (const caminho of DA_PONTE) {
        if (await existe(join(site, caminho))) doSite.push(caminho);
    }
    if (!doSite.includes('inc/identidade.php')) doSite = doSite.filter((caminho) => caminho !== 'tools/unidade.php');
    const mudados = [];
    for (const caminho of doSite) {
        if (!(await comoNoAlicerce4(site, caminho))) mudados.push(caminho);
    }
    return { trocar: mudados.length ? [] : doSite, mudados };
}

/** Troca os arquivos que planejarPonte() achou e acrescenta o inc/sem-painel.php. */
export async function trocarPonte(site, trocar) {
    if (!trocar.length) return [];
    for (const caminho of [...trocar, NOVO_NA_PONTE]) {
        await copyFile(join(raiz, caminho), join(site, caminho));
    }
    return [...trocar, NOVO_NA_PONTE];
}

/** Se o arquivo do site é igual ao de alguma versão 4.x do Alicerce, pelas tags do git dele. */
async function comoNoAlicerce4(site, caminho) {
    const semQuebras = (texto) => texto.replace(/\r\n/g, '\n');
    const doSite = semQuebras(await readFile(join(site, caminho), 'utf8'));
    const tags = (git(raiz, ['tag', '--list', 'v4.*']) ?? '').split(/\r?\n/).filter(Boolean);
    return tags.some((tag) => semQuebras(git(raiz, ['show', `${tag}:${caminho}`]) ?? '') === doSite.trim());
}
