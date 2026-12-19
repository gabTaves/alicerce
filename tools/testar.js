// Confere se o site continua funcionando: npm test
// Precisa do Apache ligado. Abre o site no Edge ou no Chrome já instalado, sem mostrar a janela.
// O endereço é descoberto sozinho. Para informar outro: SITE_URL=http://localhost:8080/ npm test
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { abrirNavegador, cookieDaManutencao, descobrirEndereco } from './navegador.js';

const TRECHOS = ['header.php', 'footer.php', '404.php']; // não são páginas
const paginas = readdirSync('.').filter((nome) => nome.endsWith('.php') && !TRECHOS.includes(nome));

let falhas = 0;
let contexto;
let base;

const navegador = await abrirNavegador();
try {
    base = process.env.SITE_URL || (await descobrirEndereco(process.cwd()));
    contexto = await navegador.newContext();
    await liberarManutencao();
    console.log(`Testando ${base}\n`);

    await teste('PHP sem erro de escrita', conferirEscrita);
    for (const arquivo of paginas) {
        const endereco = arquivo === 'index.php' ? '' : arquivo.replace('.php', '');
        await teste(`página /${endereco}`, () => conferirPagina(endereco));
    }
    await teste('links do menu abrem', conferirMenu);
    await teste('menu abre no celular', conferirMenuNoCelular);
    await teste('endereço que não existe dá 404', conferir404);
    await teste('arquivos internos bloqueados', conferirBloqueios);
    if (paginas.includes('contato.php')) {
        await teste('formulário vazio mostra o erro', conferirFormularioVazio);
    }
} finally {
    await navegador.close();
}
console.log(falhas ? `\n${falhas} teste(s) com falha.` : '\nTudo certo.');
process.exitCode = falhas ? 1 : 0;

/** Com o site em manutenção, entra como quem abriu o painel: sem isso, todas as páginas seriam o site antigo. */
async function liberarManutencao() {
    const cookie = cookieDaManutencao(process.cwd());
    if (!cookie) return;
    const [name, value] = cookie.split('=');
    await contexto.addCookies([{ name, value, url: base }]);
    console.log('O site está em manutenção: os testes entram como quem abriu o painel.\n');
}

async function teste(nome, rodar) {
    try {
        await rodar();
        console.log(`  ok     ${nome}`);
    } catch (erro) {
        falhas++;
        console.log(`  FALHA  ${nome}\n         ${erro.message.split('\n')[0]}`);
    }
}

function conferir(certo, mensagem) {
    if (!certo) throw new Error(mensagem);
}

/** O código da resposta, sem seguir redirecionamentos. */
async function status(caminho) {
    const resposta = await contexto.request.get(base + caminho, { maxRedirects: 0 });
    return resposta.status();
}

function conferirEscrita() {
    for (const pasta of ['.', 'inc', 'inc/blocos', 'mail', 'seo']) {
        const arquivos = readdirSync(pasta).filter((nome) => nome.endsWith('.php'));
        for (const nome of arquivos) execFileSync('php', ['-l', `${pasta}/${nome}`], { stdio: 'pipe' });
    }
}

async function conferirPagina(endereco) {
    const pagina = await contexto.newPage();
    const erros = anotarErros(pagina);
    const resposta = await pagina.goto(base + endereco, { waitUntil: 'load' });
    conferir(resposta.status() === 200, `respondeu ${resposta.status()}`);
    conferir(await pagina.title(), 'está sem título');
    conferir((await pagina.locator('#conteudo').count()) === 1, 'falta o <main id="conteudo">');

    conferir((await pagina.locator('h1').count()) === 1, 'precisa ter um título principal (h1), e só um');

    await carregarImagens(pagina);
    const texto = await pagina.locator('body').innerText();
    conferir(!/(Warning|Notice|Deprecated|Fatal error|Parse error): /.test(texto), 'mostra erro do PHP');
    conferir(!erros.length, erros.join(' | '));
    await pagina.close();
}

/** Devolve uma lista que vai recebendo os erros da página. Os de outros sites, como um vídeo, não contam. */
function anotarErros(pagina) {
    const erros = [];
    const daqui = (url) => !url || url.startsWith(new URL(base).origin);
    pagina.on('pageerror', (erro) => erros.push(erro.message));
    pagina.on('console', (mensagem) => {
        if (mensagem.type() === 'error' && daqui(mensagem.location().url)) erros.push(mensagem.text());
    });
    pagina.on('response', (resposta) => {
        if (resposta.status() >= 400 && daqui(resposta.url())) erros.push(`${resposta.status()} em ${resposta.url()}`);
    });
    return erros;
}

/** Carrega também as imagens que esperam a rolagem. */
async function carregarImagens(pagina) {
    await pagina.locator('img').evaluateAll((imagens) => {
        const carregar = (img) => {
            img.loading = 'eager';
            return img.complete || new Promise((pronto) => (img.onload = img.onerror = pronto));
        };
        return Promise.all(imagens.map(carregar));
    });
}

async function conferirMenu() {
    const pagina = await contexto.newPage();
    await pagina.goto(base);
    const links = await pagina.locator('.header-menu a').evaluateAll((itens) => itens.map((item) => item.href));
    conferir(links.length, 'o menu está vazio');
    for (const link of links.filter((url) => url.startsWith(base) && !url.includes('#'))) {
        const resposta = await pagina.goto(link);
        conferir(resposta.status() === 200, `${link} respondeu ${resposta.status()}`);
    }
    await pagina.close();
}

async function conferirMenuNoCelular() {
    const pagina = await contexto.newPage();
    await pagina.setViewportSize({ width: 375, height: 700 });
    await pagina.goto(base);
    const item = pagina.locator('.header-menu a').first();
    conferir(!(await item.isVisible()), 'o menu já começa aberto');
    await pagina.locator('.header-mobile-toggle').click();
    await item.waitFor({ state: 'visible', timeout: 3000 });
    await pagina.close();
}

async function conferir404() {
    conferir((await status('nao-existe-mesmo')) === 404, 'não respondeu 404');
}

async function conferirBloqueios() {
    const internos = [
        'mail/.env',
        'inc/site.php',
        'vendor/autoload.php',
        'tools/build.js',
        'tools/phpcs/composer.json',
        'package.json',
        'header.php',
    ];
    if (existsSync('cms'))
        internos.push('dados/cms.sqlite', 'inc/painel/config.php', 'cms/nucleo/Banco.php', 'cms/admin/telas/item.php');
    for (const arquivo of internos) {
        conferir([403, 404].includes(await status(arquivo)), `${arquivo} abre no navegador`);
    }
}

async function conferirFormularioVazio() {
    const pagina = await contexto.newPage();
    await pagina.goto(`${base}contato`);
    const enviar = pagina.locator('form button[type=submit]');
    await enviar.scrollIntoViewIfNeeded(); // antes da espera: rolar e clicar em seguida acertaria o mapa
    await pagina.waitForTimeout(3500); // o formulário recusa envios em menos de 3 segundos
    await pagina.locator('form').evaluate((formulario) => (formulario.noValidate = true));
    await enviar.click();
    await pagina.locator('.is-invalid').first().waitFor({ timeout: 5000 });
    await pagina.close();
}
