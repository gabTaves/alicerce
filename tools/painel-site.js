// O que o npm run painel muda no site, fora de cms/: o config.php e a lista de módulos, o .env, o .gitignore, o
// ftpsync e a página inicial. O painel.js e o novo.js usam.
import { copyFile, mkdir, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { existe, lerSeExistir, mudar, paraPhp } from './arquivos.js';
import { DO_SITE } from './painel-arquivos.js';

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
 * O módulo do painel que cada bloco lê: o de mesmo nome ou, nos de MODULO_DO_BLOCO da ponte cms/alicerce.php,
 * outro. A lista fica só lá; aqui ela é lida do arquivo, sem rodar o PHP.
 */
export async function moduloDoBloco(site) {
    const ponte = await lerSeExistir(join(site, 'cms/alicerce.php'));
    const lista = ponte.match(/const MODULO_DO_BLOCO = \[([^\]]*)\]/)?.[1] ?? '';
    const pares = Object.fromEntries(
        [...lista.matchAll(/'(\w+)' => '(\w+)'/g)].map(([, bloco, modulo]) => [bloco, modulo]),
    );
    return (bloco) => pares[bloco] ?? bloco;
}

/** O config.php do site: inc/painel/config.php ou, num site de antes do Green Panel 0.20.0, cms/config.php. */
export async function configDoSite(site) {
    const novo = join(site, DO_SITE, 'config.php');
    return (await existe(novo)) || !(await existe(join(site, 'cms/config.php'))) ? novo : join(site, 'cms/config.php');
}

/**
 * Os módulos do site: os da lista 'modulos' do config.php ou, sem ela, todos os de cms/modulos/ e
 * inc/painel/modulos/, em ordem de nome, que é a ordem padrão do menu.
 */
export async function modulosDoSite(site) {
    const lista = await listaDoConfig(site);
    if (lista) return lista;
    const nomes = [];
    for (const pasta of ['cms/modulos', `${DO_SITE}/modulos`]) {
        const entradas = await readdir(join(site, pasta), { withFileTypes: true }).catch(() => []);
        nomes.push(...entradas.filter((entrada) => entrada.isDirectory()).map((entrada) => entrada.name));
    }
    return [...new Set(nomes)].sort();
}

/** A lista 'modulos' do config.php, ou null quando o site não tem uma. */
export async function listaDoConfig(site) {
    const texto = await lerSeExistir(await configDoSite(site));
    const lista = texto.match(/^ *'modulos' => \[([\s\S]*?)\],/m)?.[1];
    return lista === undefined ? null : [...lista.matchAll(/'([^']+)'/g)].map((achado) => achado[1]);
}

/**
 * Grava no config.php a lista dos módulos do site. Sem ela, valem todos os de cms/modulos/, e como a atualização
 * traz a pasta cms/ inteira, um módulo que o site não usa apareceria no menu. Devolve false quando não achou a
 * linha do modelo.
 */
export async function gravarModulos(site, modulos) {
    const itens = modulos.map((modulo) => `        '${modulo}',\n`).join('');
    let gravou = false;
    await mudar(await configDoSite(site), (texto) =>
        texto.replace(/^ *\/\/ 'modulos' => \[.*\],$/m, () => {
            gravou = true;
            return `    'modulos' => [\n${itens}    ],`;
        }),
    );
    return gravou;
}

/** Na instalação, o config.php do site nasce do modelo do painel, com o nome do site e as páginas da prévia. */
export async function criarConfig(origem, site, nome) {
    const destino = join(site, DO_SITE, 'config.php');
    await mkdir(join(site, DO_SITE), { recursive: true });
    await copyFile(join(origem, 'cms/config.exemplo.php'), destino);
    await mudar(destino, (texto) =>
        texto
            .replace("'site' => 'Nome do site'", () => `'site' => '${paraPhp(nome || 'Nome do site')}'`)
            .replace("'paginas' => []", "'paginas' => ['contato' => 'contato', 'mapa' => 'contato']"),
    );
}

/** Põe na página inicial os blocos do painel. */
export async function mostrarNaInicial(site) {
    await mudar(join(site, 'index.php'), (texto) =>
        texto.replace('// $usa =', '$usa =').replace(/\n<\/main>/, INICIO_COM_PAINEL),
    );
}

/** As linhas CMS_ do modelo entram no fim do .env. O SMTP é o mesmo do formulário. */
export async function acrescentarNoEnv(origem, site, url) {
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
export async function ignorarNoGit(site) {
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
