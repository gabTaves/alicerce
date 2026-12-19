// Lista os sites com o Green Panel: a versão do painel, a do Alicerce de onde nasceram e se estão atrás.
//   npm run sites                 -> procura em C:/Projetos (a pasta acima da do Alicerce)
//   npm run sites -- --em C:/outra/pasta
// Só lê: não muda nada nos sites.
import { readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { caminhoEm, lerSeExistir, raiz } from './arquivos.js';
import { compararVersoes, pastaDoPainel, versaoDoPainel } from './painel-versao.js';

// Pastas que nunca são um site, nem levam a um
const PULAR = new Set(['node_modules', 'vendor', '_backup', 'dist', '.git', 'cms', 'dados', 'uploads', 'docs']);
// C:/Projetos/<letra>/<site> e C:/Projetos/0_gab/<letra>/<site>: três níveis bastam
const PROFUNDIDADE = 3;

/** Os sites com o painel numa pasta, cada um com o que se sabe dele. */
export async function procurarSites(pasta, { painelAtual, alicerceAtual }) {
    const sites = [];
    for (const site of await pastasComPainel(pasta, PROFUNDIDADE)) {
        const painel = await versaoDoPainel(site);
        const pacote = JSON.parse((await lerSeExistir(join(site, 'package.json'))) || '{}');
        const alicerce = pacote.alicerce ?? 'desconhecida';
        const atras = [];
        if (compararVersoes(painel, painelAtual) < 0) atras.push(`painel ${painel} → ${painelAtual}`);
        if (alicerce !== 'desconhecida' && compararVersoes(alicerce, alicerceAtual) < 0) {
            atras.push(`Alicerce ${alicerce} → ${alicerceAtual}`);
        }
        sites.push({ site: caminhoEm(pasta, site), painel, alicerce, situacao: atras.join('; ') || 'em dia' });
    }
    return sites;
}

/** As pastas que têm cms/nucleo/Config.php, sem descer nelas nem nas que nunca são um site. */
async function pastasComPainel(pasta, niveis) {
    if (await lerSeExistir(join(pasta, 'cms/nucleo/Config.php'))) return [pasta];
    if (niveis === 0) return [];
    const entradas = await readdir(pasta, { withFileTypes: true }).catch(() => []);
    const achadas = [];
    for (const entrada of entradas.filter((entrada) => entrada.isDirectory() && !PULAR.has(entrada.name))) {
        achadas.push(...(await pastasComPainel(join(pasta, entrada.name), niveis - 1)));
    }
    return achadas;
}

async function mostrar() {
    const posicao = process.argv.indexOf('--em');
    const pasta = posicao > 0 ? resolve(process.argv[posicao + 1] ?? '') : resolve(raiz, '../..');
    const origem = pastaDoPainel();
    const painelAtual = await versaoDoPainel(origem);
    const { version: alicerceAtual } = JSON.parse(await lerSeExistir(join(raiz, 'package.json')));
    const sites = (await procurarSites(pasta, { painelAtual, alicerceAtual })).filter(
        (site) => resolve(pasta, site.site) !== origem, // a pasta do próprio Green Panel não é um site
    );
    console.log(`Green Panel ${painelAtual} e Alicerce ${alicerceAtual}, em ${pasta}:\n`);
    console.table(
        sites.map(({ site, painel, alicerce, situacao }) => ({
            Site: site,
            Painel: painel,
            'Alicerce de origem': alicerce,
            Situação: situacao,
        })),
    );
    const atras = sites.filter((site) => site.situacao !== 'em dia').length;
    console.log(
        `${sites.length} site(s) com o painel; ${atras} atrás. Para atualizar: npm run painel -- --site <pasta>`,
    );
}

const chamadoDireto = resolve(process.argv[1] || '') === fileURLToPath(import.meta.url); // e não pelos testes
if (chamadoDireto) await mostrar();
