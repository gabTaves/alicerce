// Instala ou atualiza o Green Panel num site feito com este Alicerce. O "npm run novo" também usa.
//   npm run painel -- --site C:/Projetos/M/minhapousada
// Ao atualizar, mantém o conteúdo, os módulos próprios do site e o cms/config.php, e só atualiza os módulos padrão
// que o site já tem: um módulo tirado não volta.
// O painel vem da pasta 0greenpanel, ao lado do Alicerce. Para usar outra: GREEN_PANEL=C:/caminho npm run painel ...
// Só instala uma versão fechada: a pasta do painel com o git limpo e na tag da versão (v0.18.0, por exemplo).
import { spawnSync } from 'node:child_process';
import { copyFile, cp, readFile, readdir, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { caminhoEm, existe, lerSeExistir, mudar, paraPhp, raiz } from './arquivos.js';

// Os blocos que a página inicial já mostra, para a prévia do painel ter onde aparecer
const INICIO_COM_PAINEL = `
    <?php bloco('banner'); ?>

    <div class="container py-5">
        <?php bloco('galeria'); ?>
        <?php bloco('agenda'); ?>
    </div>

    <?php bloco('popup'); ?>
</main>`;

/**
 * versaoFechada: false aceita a pasta de trabalho do painel como está. Só para os testes do Alicerce
 * (npm run testar:painel), que precisam do painel em desenvolvimento; nunca para um site de verdade.
 *
 * @returns {Promise<{novo: boolean, ftpProtegido: boolean, versao: string}>}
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
    await conferirQueNaoVoltaDeVersao(site, versao);

    const novo = !(await existe(join(site, 'cms/config.php')));
    await copiarPainel(origem, site, novo);
    if (novo) await preencherConfig(site, nome);
    await acrescentarNoEnv(origem, site, url);
    await ignorarNoGit(site);
    const ftpProtegido = await ignorarNoFtp(site);
    return { novo, ftpProtegido, versao };
}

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
async function conferirQueNaoVoltaDeVersao(site, versaoNova) {
    const doSite = await versaoDoPainel(site);
    if (doSite && compararVersoes(doSite, versaoNova) > 0) {
        throw new Error(
            `O site já tem o painel ${doSite}, mais novo que o ${versaoNova} da pasta do painel. ` +
                'Não dá para voltar de versão. Nada foi alterado no site.',
        );
    }
}

/** A saída do git, sem espaços nas pontas, ou null quando ele falha (como fora de um repositório). */
function git(pasta, argumentos) {
    const { status, stdout } = spawnSync('git', ['-C', pasta, ...argumentos], { encoding: 'utf8' });
    return status === 0 ? stdout.trim() : null;
}

/** Os módulos que o site tem em cms/modulos/, em ordem de nome, que é a ordem padrão do menu. */
export async function modulosDoSite(site) {
    const pastas = await readdir(join(site, 'cms/modulos'), { withFileTypes: true }).catch(() => []);
    return pastas
        .filter((pasta) => pasta.isDirectory())
        .map((pasta) => pasta.name)
        .sort();
}

/**
 * Grava no cms/config.php a lista dos módulos que o site tem. Sem ela, valem todos os de cms/modulos/, e um módulo
 * tirado que voltasse à pasta apareceria sozinho no menu. Devolve false quando não achou a linha do modelo.
 */
export async function gravarModulos(site) {
    const modulos = await modulosDoSite(site);
    const itens = modulos.map((modulo) => `        '${modulo}',\n`).join('');
    let gravou = false;
    await mudar(join(site, 'cms/config.php'), (texto) =>
        texto.replace(/^ *\/\/ 'modulos' => \[.*\],$/m, () => {
            gravou = true;
            return `    'modulos' => [\n${itens}    ],`;
        }),
    );
    return gravou;
}

/** Põe na página inicial os blocos do painel. */
export async function mostrarNaInicial(site) {
    await mudar(join(site, 'index.php'), (texto) =>
        texto.replace('// $usa =', '$usa =').replace(/\n<\/main>/, INICIO_COM_PAINEL),
    );
}

/**
 * Na instalação, copia tudo: o npm run novo tira depois os módulos que o site não usa. Ao atualizar, ficam o
 * cms/config.php do site e os módulos que ele tirou, que não voltam.
 */
async function copiarPainel(origem, site, novo) {
    const destino = join(site, 'cms');
    const modulosQueOSiteTem = new Set(await modulosDoSite(site));
    // Tira as telas antigas, para não sobrar arquivo de outra versão. O logo e os textos do site ficam.
    // O painel.css saiu na 0.18.1, dividido em admin/css/
    for (const antigo of ['admin/telas', 'admin/js', 'admin/css', 'admin/painel.js', 'admin/painel.css']) {
        await rm(join(destino, antigo), { recursive: true, force: true });
    }
    const vaiParaOSite = (arquivo) => {
        const caminho = caminhoEm(join(origem, 'cms'), arquivo);
        if (novo) return true;
        if (caminho === 'config.php') return false;
        const [pasta, modulo] = caminho.split('/');
        return pasta !== 'modulos' || !modulo || modulosQueOSiteTem.has(modulo);
    };
    await cp(join(origem, 'cms'), destino, { recursive: true, filter: vaiParaOSite });
    await copyFile(join(origem, 'LICENSE'), join(destino, 'LICENSE'));
}

async function preencherConfig(site, nome) {
    await mudar(join(site, 'cms/config.php'), (texto) =>
        texto
            .replace("'site' => 'Nome do site'", () => `'site' => '${paraPhp(nome || 'Nome do site')}'`)
            .replace("'paginas' => []", "'paginas' => ['contato' => 'contato', 'mapa' => 'contato']"),
    );
}

/** As linhas CMS_ do modelo entram no fim do .env. O SMTP é o mesmo do formulário. */
async function acrescentarNoEnv(origem, site, url) {
    const modelo = (await readFile(join(origem, 'mail/.env.example'), 'utf8')).replace(/\r\n/g, '\n');
    const linhas = modelo
        .slice(modelo.indexOf('# Endereço do site'), modelo.indexOf('SMTP_HOST='))
        .replace(/^CMS_URL=$/m, () => `CMS_URL=${url}`);

    for (const env of ['mail/.env', 'mail/.env.example']) {
        await mudar(join(site, env), (texto) => {
            const jaTem = /^CMS_DB=/m.test(texto);
            return jaTem ? texto : `${texto.trimEnd()}\n\n# ---------- Green Panel ----------\n${linhas}`;
        });
    }
}

/** O conteúdo do cliente fica no servidor: não vai para o git. */
async function ignorarNoGit(site) {
    await mudar(join(site, '.gitignore'), (texto) => {
        const jaTem = /^dados\/$/m.test(texto);
        return jaTem ? texto : `${texto.trimEnd()}\n# conteúdo do painel\ndados/\nuploads/\n`;
    });
}

/**
 * Nem sobe por FTP: o conteúdo do painel e o dist/, do npm run pacote, que já é uma cópia do site. Devolve false
 * quando não achou onde pôr a regra. Um site com a regra antiga, sem o dist, ganha ele.
 */
export async function ignorarNoFtp(site) {
    const regra = '[\\\\\\\\/](dados|uploads|dist)([\\\\\\\\/]|$)';
    let protegido = true;
    await mudar(join(site, 'ftpsync.settings'), (texto) => {
        if (texto.includes('(dados|uploads|dist)')) return texto;
        if (texto.includes('(dados|uploads)')) return texto.replace('(dados|uploads)', '(dados|uploads|dist)');
        // O "ignore" é uma expressão regular só, com as partes separadas por |
        const comRegra = texto.replace(/^(\s*"ignore"\s*:\s*")([^"\n]*)/m, (_, inicio, outras) =>
            [inicio + regra, outras].filter(Boolean).join('|'),
        );
        protegido = comRegra !== texto;
        return comRegra;
    });
    return protegido;
}

async function rodarSozinho() {
    const posicao = process.argv.indexOf('--site');
    const site = posicao > 0 ? process.argv[posicao + 1] : '';
    if (!site || resolve(site) === raiz) {
        throw new Error('Diga em qual site: npm run painel -- --site C:/Projetos/M/minhapousada');
    }
    const { novo, ftpProtegido, versao } = await instalarPainel(resolve(site));
    console.log(
        `Painel ${versao} ${novo ? 'instalado' : 'atualizado'} em ${resolve(site)}. Abra cms/admin/ para entrar.`,
    );
    if (novo) console.log('Confira o nome do site em cms/config.php.');
    if (!ftpProtegido) console.log('Atenção: acrescente dados/, uploads/ e dist/ no "ignore" do ftpsync.settings.');
}

const chamadoDireto = resolve(process.argv[1] || '') === fileURLToPath(import.meta.url); // e não pelo novo.js
if (chamadoDireto) {
    rodarSozinho().catch((erro) => {
        console.error(erro.message);
        process.exit(1);
    });
}
