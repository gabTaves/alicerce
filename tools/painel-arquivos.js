// Os arquivos de cms/ num site: conferir com o cms/versao.json, trocar a pasta inteira e tirar de lá o que é do site.
// A conta do resumo (hash) é a mesma de Cms\Versao, no Green Panel: mudou lá, muda aqui.
import { createHash } from 'node:crypto';
import { copyFile, cp, mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, extname, join } from 'node:path';
import { caminhoEm, existe, lerSeExistir } from './arquivos.js';

// O que fica de fora da conferência, como no Green Panel
const IGNORADOS = ['cms/versao.json', 'cms/LICENSE', 'cms/config.php'];
// Nos outros, a quebra de linha conta como \n: o FTP no modo texto pode trocar por \r\n
const BINARIOS = ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.ico', '.woff', '.woff2', '.ttf', '.eot', '.zip'];
// Onde fica o que é do site, desde o Green Panel 0.20.0
export const DO_SITE = 'inc/painel';
export const VERSAO_ANTERIOR = `${DO_SITE}/versao-anterior.json`;

/** O sha256 do arquivo, com a quebra de linha dos textos sempre \n. */
export async function resumo(arquivo) {
    const conteudo = await readFile(arquivo);
    const binario = BINARIOS.includes(extname(arquivo).toLowerCase());
    const comparado = binario ? conteudo : Buffer.from(conteudo.toString('latin1').replace(/\r\n/g, '\n'), 'latin1');
    return createHash('sha256').update(comparado).digest('hex');
}

/** O cms/versao.json de uma pasta, ou null quando ela não tem (painel de antes da 0.20.0). */
export async function lerVersaoJson(pasta) {
    const texto = await lerSeExistir(join(pasta, 'cms/versao.json'));
    return texto ? JSON.parse(texto) : null;
}

/** Todos os arquivos de cms/, a partir da raiz do site, com / e em ordem. */
export async function arquivosDeCms(site) {
    const entradas = await readdir(join(site, 'cms'), { recursive: true, withFileTypes: true }).catch(() => []);
    return entradas
        .filter((entrada) => entrada.isFile())
        .map((entrada) => `cms/${join(entrada.parentPath, entrada.name).slice(join(site, 'cms').length + 1)}`)
        .map((caminho) => caminho.replaceAll('\\', '/'))
        .sort();
}

/** Os módulos que vieram com o painel, pelos caminhos do versao.json. */
export function modulosDoVersaoJson(versao) {
    const nomes = Object.keys(versao.arquivos)
        .map((caminho) => caminho.match(/^cms\/modulos\/([^/]+)\//)?.[1])
        .filter(Boolean);
    return [...new Set(nomes)].sort();
}

/**
 * Para antes de trocar cms/ quando alguém mudou um arquivo do painel à mão no site: ele se perderia. Confere pelo
 * cms/versao.json do site; um site de antes da 0.20.0 não tem, e passa. O que é do site e ainda está em cms/
 * (config.php e módulos próprios) não conta: vai para inc/painel/.
 */
export async function conferirMudancasAMao(site) {
    const versao = await lerVersaoJson(site);
    if (!versao) return false;
    const doPainel = modulosDoVersaoJson(versao);
    const ehDoSite = (caminho) => {
        const modulo = caminho.match(/^cms\/modulos\/([^/]+)\//)?.[1];
        return IGNORADOS.includes(caminho) || (modulo && !doPainel.includes(modulo));
    };
    const mudados = [];
    for (const caminho of (await arquivosDeCms(site)).filter((caminho) => !ehDoSite(caminho))) {
        const esperado = versao.arquivos[caminho];
        if (!esperado) mudados.push(`${caminho} (a mais)`);
        else if ((await resumo(join(site, caminho))) !== esperado) mudados.push(caminho);
    }
    if (mudados.length) {
        throw new Error(
            `Estes arquivos de cms/ foram mudados no site e se perderiam na atualização:\n  ${mudados.join('\n  ')}\n` +
                'Desfaça a mudança ou leve para inc/painel/ (um módulo com o mesmo nome vale no lugar do padrão) ' +
                'e rode de novo. Nada foi alterado no site.',
        );
    }
    return true;
}

/**
 * Um site de antes da 0.20.0 guarda em cms/ o cms/config.php e os módulos próprios: vão para inc/painel/. Se um
 * deles já existe nos dois lugares, para antes de mexer, porque a troca de cms/ apagaria o de lá. Devolve o que
 * mudou de lugar.
 */
export async function moverDoLugarAntigo(site, modulosDoPainel) {
    const levar = (await existe(join(site, 'cms/config.php'))) ? [['cms/config.php', `${DO_SITE}/config.php`]] : [];
    const pastas = await readdir(join(site, 'cms/modulos'), { withFileTypes: true }).catch(() => []);
    for (const pasta of pastas.filter((pasta) => pasta.isDirectory() && !modulosDoPainel.includes(pasta.name))) {
        levar.push([`cms/modulos/${pasta.name}`, `${DO_SITE}/modulos/${pasta.name}`]);
    }
    for (const [de, para] of levar) {
        if (await existe(join(site, para))) {
            throw new Error(`O site tem ${de} e ${para}. Junte os dois em ${para} e rode de novo. Nada foi alterado.`);
        }
    }
    const movidos = [];
    for (const [de, para] of levar) {
        await mkdir(dirname(join(site, para)), { recursive: true });
        await rename(join(site, de), join(site, para));
        movidos.push(`${de} → ${para}${await ajustarCaminhos(site, para)}`);
    }
    return movidos;
}

/**
 * Um caminho escrito a partir da pasta do arquivo (__DIR__) muda de sentido com a pasta nova, que fica um nível
 * mais funda (cms/ → inc/painel/). O que subia até a raiz do site (dirname(__DIR__) no config.php,
 * dirname(__DIR__, 4) numa migração) sobe um nível a mais: esse muda sozinho. Um caminho dentro do próprio módulo
 * (__DIR__ . '/campos.php') continua certo. Um que subia até outro lugar vai no aviso, para a pessoa conferir.
 */
async function ajustarCaminhos(site, para) {
    const arquivos = para.endsWith('.php')
        ? [para]
        : (await arquivosDaPasta(site, para)).filter((caminho) => caminho.endsWith('.php'));
    const paraConferir = [];
    for (const caminho of arquivos) {
        const niveis = caminho.split('/').length - 1; // até a raiz, na pasta nova
        const antes = await readFile(join(site, caminho), 'utf8');
        const depois = antes.replace(/dirname\(__DIR__(?:, (\d+))?\)/g, (trecho, subia = '1') =>
            Number(subia) === niveis - 1 ? `dirname(__DIR__, ${niveis})` : trecho,
        );
        if (depois !== antes) await writeFile(join(site, caminho), depois);
        const subidas = [...depois.matchAll(/dirname\(__DIR__(?:, (\d+))?\)/g)];
        if (subidas.some(([, subia = '1']) => Number(subia) !== niveis)) paraConferir.push(caminho);
    }
    return paraConferir.length ? ` (confira os caminhos com __DIR__ em ${paraConferir.join(', ')})` : '';
}

/** Os arquivos de uma pasta do site, a partir da raiz, com /. */
async function arquivosDaPasta(site, pasta) {
    const entradas = await readdir(join(site, pasta), { recursive: true, withFileTypes: true });
    return entradas
        .filter((entrada) => entrada.isFile())
        .map((entrada) => caminhoEm(site, join(entrada.parentPath, entrada.name)));
}

/** Troca cms/ inteira pela do painel: nada de uma versão antiga sobra. A licença vai junto. */
export async function trocarCms(origem, site) {
    await rm(join(site, 'cms'), { recursive: true, force: true });
    await cp(join(origem, 'cms'), join(site, 'cms'), { recursive: true });
    await copyFile(join(origem, 'LICENSE'), join(site, 'cms/LICENSE'));
}

/** Guarda a lista de cms/ antes de trocar, para o npm run pacote -- --atualizacao dizer o que apagar no servidor. */
export async function guardarVersaoAnterior(site, versao, arquivos) {
    await mkdir(join(site, DO_SITE), { recursive: true });
    const conteudo = { versao, arquivos };
    await writeFile(join(site, VERSAO_ANTERIOR), `${JSON.stringify(conteudo, null, 2)}\n`);
}

/** Os arquivos que estavam em cms/ na versão anterior e não estão na atual: saem do servidor. */
export async function apagadosNaAtualizacao(site) {
    const anterior = JSON.parse((await lerSeExistir(join(site, VERSAO_ANTERIOR))) || 'null');
    const atual = await lerVersaoJson(site);
    if (!anterior || !atual) return null;
    const ficam = new Set([...Object.keys(atual.arquivos), 'cms/versao.json', 'cms/LICENSE']);
    return {
        de: anterior.versao,
        para: atual.versao,
        apagar: anterior.arquivos.filter((caminho) => !ficam.has(caminho)),
    };
}
