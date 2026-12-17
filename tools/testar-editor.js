// Usado pelo testar-painel.js: testa o JavaScript do painel como uma pessoa usaria.
// Entra com o usuário que o encher.php criou no site de teste.
import { join } from 'node:path';
import { raiz } from './arquivos.js';

const FOTO = join(raiz, 'img/exemplo.jpg');
const NAO_E_FOTO = join(raiz, 'package.json');

export async function testarEditor(navegador, base, senha, conferir) {
    const pagina = await navegador.newPage({ viewport: { width: 1280, height: 900 } });
    const erros = [];
    pagina.on('pageerror', (erro) => erros.push(erro.message));
    const abrir = (tela) => pagina.goto(`${base}cms/admin/?p=${tela}`);

    await abrir('login');
    await pagina.locator('[name=email]').fill('teste@exemplo.com');
    await pagina.locator('[name=senha]').fill(senha);
    await pagina.locator('main button').click();
    conferir('entra no painel', (await pagina.locator('nav').count()) === 1);

    await abrir('item&m=banner&id=1');
    await testarPrevia(pagina, base, conferir);
    await testarFoto(pagina, conferir);
    await testarSaida(pagina, abrir, conferir);

    await abrir('item&m=galeria&id=1');
    await testarFotos(pagina, abrir, conferir);

    await abrir('modulo&m=depoimentos');
    await testarOrdem(pagina, conferir);

    conferir(`nenhum erro de JavaScript ${erros.join(' | ')}`.trim(), erros.length === 0);
    await pagina.close();
}

async function testarPrevia(pagina, base, conferir) {
    const titulo = pagina.locator('.campo').filter({ hasText: 'Título' }).first().locator('input').first();
    const naPrevia = pagina.frameLocator('iframe').locator('[data-cms=banner]');
    await titulo.fill('Digitado agora');
    conferir('a prévia muda enquanto a pessoa digita', await aparece(naPrevia.getByText('Digitado agora')));
    const site = await (await fetch(base)).text();
    conferir('e o site continua como estava', !site.includes('Digitado agora'));

    await pagina.locator('[data-largura="390"]').click();
    const largura = await pagina.locator('iframe').evaluate((iframe) => iframe.style.width);
    conferir('a prévia muda para o tamanho de celular', largura === '390px');
}

async function testarFoto(pagina, conferir) {
    const campo = pagina.locator('.campo.imagem').first();
    const numero = campo.locator('input[type=hidden]');
    const antes = await numero.inputValue();

    await campo.locator('input[type=file]').setInputFiles(NAO_E_FOTO);
    conferir('arquivo que não é foto mostra o motivo', await aparece(campo.getByText('Envie uma imagem')));
    conferir('e a foto de antes continua', (await numero.inputValue()) === antes);

    await campo.locator('input[type=file]').setInputFiles(FOTO);
    const trocou = await espera(async () => (await numero.inputValue()) !== antes);
    conferir('foto nova entra assim que é escolhida', trocou);
    conferir('e libera os botões de salvar', await pagina.locator('.acoes button').first().isEnabled());
}

/** Sair com mudanças faz o navegador perguntar. O teste escolhe sair. */
async function testarSaida(pagina, abrir, conferir) {
    let perguntou = false;
    pagina.once('dialog', async (pergunta) => {
        perguntou = pergunta.type() === 'beforeunload';
        await pergunta.accept();
    });
    await abrir('inicio');
    conferir('avisa antes de sair sem salvar', perguntou);
}

async function testarFotos(pagina, abrir, conferir) {
    const fotos = pagina.locator('.fotos > li');
    const numeros = () => fotos.locator('input[type=hidden]').evaluateAll((itens) => itens.map((item) => item.value));
    await pagina.locator('.mais-fotos input').setInputFiles([FOTO, FOTO]);
    conferir('envia várias fotos de uma vez', await espera(async () => (await fotos.count()) === 3));

    const [primeira, segunda, terceira] = await numeros();
    await fotos.nth(1).locator('[data-mover="1"]').click();
    conferir('troca a ordem', (await numeros()).join() === [primeira, terceira, segunda].join());
    await fotos.nth(0).locator('[data-fora]').click();
    await pagina.locator('button[value=publicar-item]').click();
    await abrir('item&m=galeria&id=1');
    conferir('e publica as que ficaram, na ordem', (await numeros()).join() === [terceira, segunda].join());
}

async function testarOrdem(pagina, conferir) {
    const itens = pagina.locator('ol.lista > li');
    const ordem = () => itens.evaluateAll((linhas) => linhas.map((linha) => linha.dataset.id).join());
    const antes = await ordem();
    await itens.nth(1).dragTo(itens.nth(0), { targetPosition: { x: 20, y: 5 } });
    const mudou = await espera(async () => (await ordem()) !== antes);
    await pagina.reload();
    conferir('arrastar muda a ordem e salva', mudou && (await ordem()) === antes.split(',').reverse().join());
}

function aparece(elemento) {
    return elemento
        .first()
        .waitFor({ timeout: 5000 })
        .then(
            () => true,
            () => false,
        );
}

/** Pergunta de novo até dar certo ou passar do tempo. */
async function espera(deuCerto) {
    for (let tentativa = 0; tentativa < 50; tentativa++) {
        if (await deuCerto().catch(() => false)) return true; // a página pode estar recarregando
        await new Promise((pronto) => setTimeout(pronto, 200));
    }
    return false;
}
