// Monta em dist/ o que vai para o servidor: é só enviar o conteúdo dessa pasta. Não envia nada.
//   npm run pacote                -> só o código, para atualizar um site que já está no ar
//   npm run pacote -- --primeira  -> a primeira subida: leva também o conteúdo do painel e um mail/.env sem senhas,
//                                    e o site já sobe em manutenção
//   npm run pacote -- --atualizacao -> só o painel, depois do npm run painel: cms/ e um apagar-no-servidor.txt com
//                                    os arquivos que saíram da versão anterior
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { apagadosNaAtualizacao, DO_SITE } from './painel-arquivos.js';

// cms/ e manutencao/ só existem com o Green Panel e com a página de manutenção
const PASTAS = ['assets', 'cms', 'css', 'img', 'inc', 'js', 'mail', 'manutencao', 'seo', 'vendor', 'webfonts'].filter(
    (pasta) => existsSync(pasta),
);
const ARQUIVOS = ['.htaccess', 'favicon.ico', ...readdirSync('.').filter((nome) => nome.endsWith('.php'))];

const primeira = process.argv.includes('--primeira');
const atualizacao = process.argv.includes('--atualizacao');
const destino = `${process.cwd()}/dist`;

if (!atualizacao && !existsSync('vendor/autoload.php')) parar('Falta a pasta vendor/. Rode: composer install --no-dev');
if (primeira && !existsSync('dados/cms.sqlite'))
    parar('O --primeira leva o conteúdo do Green Panel, e este site não tem.');
if (primeira && existsSync('dados/cms.sqlite-wal')) parar('O painel está em uso. Feche-o e tente de novo.');

rmSync(destino, { recursive: true, force: true });
mkdirSync(destino, { recursive: true });
if (atualizacao) {
    await montarAtualizacao();
    process.exit(0);
}

// O mail/.env fica de fora: o do servidor tem as senhas de lá e não pode ser trocado pelo deste computador
for (const nome of [...PASTAS, ...ARQUIVOS]) {
    cpSync(nome, `${destino}/${nome}`, { recursive: true, filter: (origem) => basename(origem) !== '.env' });
}
if (primeira) levarConteudo();

console.log(`Pronto para enviar: ${destino}${primeira ? ' (primeira subida, com o conteúdo do painel)' : ''}`);
// As tabelas de uma versão nova do painel só mudam quando alguém abre o painel no servidor
if (PASTAS.includes('cms')) console.log('Depois de subir, abra /cms/admin/ para o painel atualizar o banco.');

/** Só na primeira vez. Depois, o conteúdo é o do servidor, e enviar este apagaria o que foi editado lá. */
function levarConteudo() {
    mkdirSync(`${destino}/dados/manutencao`, { recursive: true });
    writeFileSync(`${destino}/dados/manutencao/ligada.txt`, '');
    for (const nome of ['.htaccess', 'cms.sqlite']) cpSync(`dados/${nome}`, `${destino}/dados/${nome}`);
    cpSync('uploads', `${destino}/uploads`, { recursive: true });
    cpSync('mail/.env.example', `${destino}/mail/.env`);
}

/**
 * Só o que a atualização do painel muda: cms/ inteira e o inc/painel/, que o npm run painel também pode ter mudado
 * (a lista de módulos, ou o config.php e os módulos que saíram de cms/). O apagar-no-servidor.txt lista o que
 * estava na versão anterior e não está mais.
 */
async function montarAtualizacao() {
    if (!existsSync('cms/versao.json'))
        parar('Este site não tem o Green Panel 0.20.0 ou mais novo: rode o npm run painel.');
    const apagados = await apagadosNaAtualizacao(process.cwd());
    if (!apagados) parar(`Falta o ${DO_SITE}/versao-anterior.json, que o npm run painel grava ao atualizar.`);
    cpSync('cms', `${destino}/cms`, { recursive: true });
    if (existsSync(DO_SITE)) cpSync(DO_SITE, `${destino}/${DO_SITE}`, { recursive: true });
    const linhas = [
        `Atualização do Green Panel ${apagados.de || '(sem versão)'} → ${apagados.para}.`,
        `Envie o conteúdo desta pasta (cms/ e ${DO_SITE}/) para a raiz do servidor. Depois, apague no servidor`,
        'os arquivos abaixo, que não existem mais nesta versão. A tela Módulos do painel avisa se sobrou ou faltou',
        'algum.',
        '',
        ...(apagados.apagar.length ? apagados.apagar : ['(nenhum)']),
    ];
    writeFileSync(`${destino}/apagar-no-servidor.txt`, `${linhas.join('\n')}\n`);
    console.log(
        `Pronto para enviar: ${destino} (só o painel, ${apagados.apagar.length} arquivo(s) para apagar no servidor)`,
    );
    console.log('Depois de subir, abra /cms/admin/ para o painel atualizar o banco.');
}

function parar(mensagem) {
    console.error(mensagem);
    process.exit(1);
}
