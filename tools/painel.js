// Instala ou atualiza o Green Panel num site feito com este Alicerce. O "npm run novo" também usa.
//   npm run painel -- --site C:/Projetos/M/minhapousada
// Ao atualizar, mantém o conteúdo, os módulos próprios do site e o cms/config.php.
// O painel vem da pasta 0greenpanel, ao lado do Alicerce. Para usar outra: GREEN_PANEL=C:/caminho npm run painel ...
import { copyFile, cp, readFile, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { caminhoEm, existe, mudar, paraPhp, raiz } from './arquivos.js';

// Os blocos que a página inicial já mostra, para a prévia do painel ter onde aparecer
const INICIO_COM_PAINEL = `
    <?php bloco('banner'); ?>

    <div class="container py-5">
        <?php bloco('galeria'); ?>
        <?php bloco('agenda'); ?>
    </div>

    <?php bloco('popup'); ?>
</main>`;

/** @returns {Promise<{novo: boolean, ftpProtegido: boolean}>} */
export async function instalarPainel(site, { nome = '', url = '' } = {}) {
    const origem = resolve(process.env.GREEN_PANEL || join(raiz, '../0greenpanel'));
    if (!(await existe(join(origem, 'cms/site.php')))) {
        throw new Error(`Não achei o Green Panel em ${origem}`);
    }
    if (!(await existe(join(site, 'inc/painel.php')))) {
        throw new Error(`${site} não é um site deste Alicerce, a partir da versão 2.5`);
    }

    const novo = !(await existe(join(site, 'cms/config.php')));
    await copiarPainel(origem, site, novo);
    if (novo) await preencherConfig(site, nome);
    await acrescentarNoEnv(origem, site, url);
    await ignorarNoGit(site);
    const ftpProtegido = await ignorarNoFtp(site);
    return { novo, ftpProtegido };
}

/** Põe na página inicial os blocos do painel. */
export async function mostrarNaInicial(site) {
    await mudar(join(site, 'index.php'), (texto) =>
        texto.replace('// $usa =', '$usa =').replace(/\n<\/main>/, INICIO_COM_PAINEL),
    );
}

async function copiarPainel(origem, site, novo) {
    const destino = join(site, 'cms');
    // Tira as telas antigas, para não sobrar arquivo de outra versão. O logo e os textos do site ficam
    for (const antigo of ['admin/telas', 'admin/js', 'admin/painel.js']) {
        await rm(join(destino, antigo), { recursive: true, force: true });
    }
    await cp(join(origem, 'cms'), destino, {
        recursive: true,
        filter: (arquivo) => novo || caminhoEm(join(origem, 'cms'), arquivo) !== 'config.php',
    });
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
    const { novo, ftpProtegido } = await instalarPainel(resolve(site));
    const config = await readFile(join(resolve(site), 'cms/nucleo/Config.php'), 'utf8');
    const versao = config.match(/VERSAO = '([^']+)'/)?.[1] ?? '';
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
