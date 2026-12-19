// As versões do Green Panel: qual a pasta tem, se é uma versão fechada e o que mudou entre duas. O painel.js usa.
import { spawnSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { lerSeExistir, raiz } from './arquivos.js';

/** A pasta do Green Panel: a 0greenpanel, ao lado do Alicerce, ou a da variável GREEN_PANEL. */
export const pastaDoPainel = () => resolve(process.env.GREEN_PANEL || join(raiz, '../0greenpanel'));

/** A versão do painel numa pasta, lida de cms/nucleo/Config.php. Vazia quando a pasta ainda não tem o painel. */
export async function versaoDoPainel(pasta) {
    const config = await lerSeExistir(join(pasta, 'cms/nucleo/Config.php'));
    return config.match(/VERSAO = '([^']+)'/)?.[1] ?? '';
}

/** Negativo quando a primeira versão é mais antiga; zero, iguais. compararVersoes('0.9.0', '0.18.0') < 0 */
export function compararVersoes(uma, outra) {
    const numeros = (versao) => versao.split('.').map(Number);
    const [deUma, deOutra] = [numeros(uma), numeros(outra)];
    for (let i = 0; i < Math.max(deUma.length, deOutra.length); i++) {
        const diferenca = (deUma[i] ?? 0) - (deOutra[i] ?? 0);
        if (diferenca !== 0) return diferenca;
    }
    return 0;
}

/**
 * A pasta do painel precisa estar numa versão publicada: git sem mudanças e o commit atual na tag da versão. Assim,
 * uma mudança pela metade na pasta de trabalho não chega a um cliente.
 */
export function conferirVersaoFechada(origem, versao) {
    const tag = `v${versao}`;
    const mudancas = git(origem, ['status', '--porcelain']);
    if (mudancas === null) {
        throw new Error(`${origem} não é um repositório git: não dá para saber se a versão ${versao} está fechada.`);
    }
    if (mudancas !== '') {
        throw new Error(
            `O Green Panel em ${origem} tem mudanças sem commit. Faça o commit e a tag ${tag}, ` +
                'ou desfaça as mudanças, antes de instalar. Nada foi alterado no site.',
        );
    }
    const tagsDoCommit = (git(origem, ['tag', '--points-at', 'HEAD']) ?? '').split(/\r?\n/);
    if (!tagsDoCommit.includes(tag)) {
        throw new Error(
            `O Green Panel em ${origem} não está na tag ${tag}, a da versão em cms/nucleo/Config.php. ` +
                `Crie a tag (git tag ${tag}) ou volte para ela (git checkout ${tag}). Nada foi alterado no site.`,
        );
    }
}

/** Voltar de versão deixaria o código mais velho com as tabelas que uma versão nova já mudou. */
export function conferirQueNaoVoltaDeVersao(doSite, versaoNova) {
    if (doSite && compararVersoes(doSite, versaoNova) > 0) {
        throw new Error(
            `O site já tem o painel ${doSite}, mais novo que o ${versaoNova} da pasta do painel. ` +
                'Não dá para voltar de versão. Nada foi alterado no site.',
        );
    }
}

/**
 * O que o CHANGELOG.md do painel diz das versões depois de "de" até "para", inclusive. Sem "de" (instalação),
 * só a de "para". Cada versão começa com "## 0.20.0 - data".
 */
export async function mudancasEntre(origem, de, para) {
    const texto = (await lerSeExistir(join(origem, 'CHANGELOG.md'))).replace(/\r\n/g, '\n');
    const partes = texto.split(/^(?=## \d)/m).slice(1);
    const entra = (parte) => {
        const versao = parte.match(/^## (\S+)/)[1];
        const depoisDaAnterior = de ? compararVersoes(versao, de) > 0 : compararVersoes(versao, para) === 0;
        return depoisDaAnterior && compararVersoes(versao, para) <= 0;
    };
    return partes.filter(entra).join('').trim();
}

/** A saída do git, sem espaços nas pontas, ou null quando ele falha (como fora de um repositório). */
export function git(pasta, argumentos) {
    const { status, stdout } = spawnSync('git', ['-C', pasta, ...argumentos], { encoding: 'utf8' });
    return status === 0 ? stdout.trim() : null;
}
