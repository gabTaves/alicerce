// Usado pelo testar-painel.js: envia o formulário de contato de verdade, para um servidor de e-mail falso.
// Nenhuma mensagem sai do computador.
import { writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { join } from 'node:path';

const ESPERA = 3500; // o formulário recusa envios em menos de 3 segundos

export async function testarEnvio(navegador, site, base, conferir) {
    const correio = await ligarCorreio();
    await writeFile(join(site, 'mail/.env'), configuracao(correio.porta));
    const pagina = await navegador.newPage();

    await enviarContato(pagina, base);
    conferir('o formulário enviado mostra a confirmação', await pagina.locator('.alert-success').isVisible());
    const [email] = correio.recebidos;
    conferir('o e-mail chega a quem deve receber', email?.para === 'dono@exemplo.com');
    conferir('responder vai para o visitante', /^Reply-To: .*visitante@exemplo\.com/m.test(email?.texto));
    conferir('com o que foi escrito, sem virar HTML', email?.texto.includes('Quero &lt;b&gt;reservar&lt;/b&gt;'));

    correio.desligar();
    await enviarContato(pagina, base);
    conferir('sem e-mail no servidor, avisa que não enviou', await pagina.locator('.alert-danger').isVisible());
    const mensagem = await pagina.locator('[name=mensagem]').inputValue();
    conferir('e a pessoa não perde o que escreveu', mensagem === 'Quero <b>reservar</b>');
    await pagina.close();
}

async function enviarContato(pagina, base) {
    await pagina.goto(`${base}contato`);
    await pagina.locator('[name=nome]').fill('Visitante do teste');
    await pagina.locator('[name=email]').fill('visitante@exemplo.com');
    await pagina.locator('[name=mensagem]').fill('Quero <b>reservar</b>');
    await pagina.waitForTimeout(ESPERA);
    await pagina.locator('main button[type=submit]').click();
    await pagina.waitForURL(/retorno=/);
}

function configuracao(porta) {
    return [
        'SMTP_HOST=127.0.0.1',
        `SMTP_PORT=${porta}`,
        'SMTP_SECURE=',
        'SMTP_USER=teste',
        'SMTP_PASS=teste',
        'MAIL_FROM=site@exemplo.com',
        'MAIL_TO=dono@exemplo.com',
    ].join('\n');
}

/** Um servidor de e-mail que aceita tudo e guarda o que recebeu. */
async function ligarCorreio() {
    const recebidos = [];
    const servidor = createServer((conexao) => atender(conexao, recebidos));
    await new Promise((pronto) => servidor.listen(0, '127.0.0.1', pronto)); // porta 0: o sistema escolhe uma livre
    return { porta: servidor.address().port, recebidos, desligar: () => servidor.close() };
}

function atender(conexao, recebidos) {
    const email = { para: '', texto: '' };
    let recebendoTexto = false;
    let pendente = '';

    const responder = (linha) => conexao.write(`${linha}\r\n`);
    const aoReceber = (linha) => {
        if (recebendoTexto) {
            if (linha !== '.') {
                email.texto += `${linha}\n`;
                return;
            }
            recebendoTexto = false;
            recebidos.push(email);
        }
        if (linha.startsWith('RCPT TO:')) email.para = linha.match(/<(.+)>/)[1];
        if (linha === 'DATA') recebendoTexto = true;
        responder(respostaPara(linha));
    };

    conexao.on('error', () => {}); // o PHP fecha a conexão sem esperar
    conexao.on('data', (dados) => {
        const linhas = (pendente + dados).split('\r\n');
        pendente = linhas.pop(); // a última pode ter chegado pela metade
        linhas.forEach(aoReceber);
    });
    responder('220 teste');
}

/** Cada comando do SMTP tem um número de resposta esperado. */
function respostaPara(linha) {
    if (linha.startsWith('EHLO')) return '250-teste\r\n250 AUTH PLAIN';
    if (linha === 'AUTH PLAIN') return '334 ';
    if (linha === 'DATA') return '354 pode mandar';
    if (linha === 'QUIT') return '221 tchau';
    const ehSenha = /^[\w+/]+=*$/.test(linha);
    return ehSenha ? '235 entrou' : '250 ok';
}
