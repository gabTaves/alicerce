// O navegador e o endereço do site, para os testes.
import { existsSync, readdirSync } from 'node:fs';
import { chromium } from 'playwright-core';

/** Abre o Edge ou o Chrome já instalado, sem mostrar a janela. */
export async function abrirNavegador() {
    for (const channel of ['msedge', 'chrome']) {
        const aberto = await chromium.launch({ channel }).catch(() => null);
        if (aberto) return aberto;
    }
    throw new Error('Instale o Edge ou o Chrome para rodar os testes.');
}

/**
 * Em C:/Projetos/M/site, tenta http://localhost/Projetos/M/site/, depois /M/site/ e assim por diante.
 * Para testar em outro Apache, com outra versão do PHP: SERVIDOR=http://localhost:8185 npm test
 */
export async function descobrirEndereco(pasta) {
    const servidor = process.env.SERVIDOR || 'http://localhost';
    const pastas = pasta.split(/[\\/]/);
    for (let i = 1; i <= pastas.length; i++) {
        const caminho = pastas.slice(i).map(encodeURIComponent).join('/');
        const url = `${servidor}/${caminho}/`.replace(/\/+$/, '/');
        const resposta = await fetch(url, { headers: { cookie: cookieDaManutencao(pasta) } }).catch(() => null);
        if (resposta?.ok && (await resposta.text()).includes('id="conteudo"')) return url;
    }
    throw new Error(`Não achei o site em ${servidor}/. O Apache está ligado?`);
}

/**
 * Com o site em manutenção (painel > Site no ar), só quem entrou no painel vê o site. Os testes usam o mesmo cookie
 * que o painel dá a essa pessoa, com o código que está em dados/manutencao/. Fora da manutenção, vem vazio.
 */
export function cookieDaManutencao(pasta) {
    const manutencao = `${pasta}/dados/manutencao`;
    if (!existsSync(`${manutencao}/ligada.txt`)) return '';
    const codigo = readdirSync(manutencao).find((nome) => /^[a-f0-9]{32}\.txt$/.test(nome));
    return codigo ? `cms_ver=${codigo.replace('.txt', '')}` : '';
}
