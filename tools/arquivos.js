// Funções de arquivo que as outras ferramentas usam.
import { access, cp, mkdir, open, readFile } from 'node:fs/promises';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export const existe = (caminho) =>
    access(caminho).then(
        () => true,
        () => false,
    );

// O que não vai para o site novo
const FORA = [
    '.git',
    '_backup',
    'AGENTS.md',
    'node_modules',
    'vendor',
    'dist',
    'ftpsync.settings',
    'cms',
    'dados',
    'uploads',
    'mail/.env',
    'blocos.php',
    'img/exemplo.jpg',
    'img/exemplo.jpg.webp',
    'tools/novo.js',
    'tools/painel.js',
    'tools/painel-site.js',
    'tools/painel-ponte.js',
    'tools/painel-versao.js',
    'tools/sites.js',
    'tools/testar-painel.js',
    'tools/testar-ferramentas.js',
    'tools/testar-atualizacao.js',
    'tools/testar-ponte.js',
    'tools/testar-envio.js',
    'tools/testar-editor.js',
    'tools/encher.php',
    'tools/comparar.php',
    'tools/CHANGELOG.md',
    'CONTRIBUTING.md',
    'SECURITY.md',
    'tools/guia-de-estudo.md',
    'tools/phpcs/vendor',
    'docs',
];

/** Copia o Alicerce para uma pasta que ainda não existe, sem senhas, backups nem pacotes. */
export async function copiarAlicerce(destino) {
    await mkdir(dirname(destino), { recursive: true });
    await cp(raiz, destino, {
        recursive: true,
        errorOnExist: true,
        force: false,
        filter: (origem) => !FORA.includes(caminhoEm(raiz, origem)),
    });
}

/** O texto de um arquivo, ou vazio se ele não existir. */
export const lerSeExistir = (caminho) => readFile(caminho, 'utf8').catch(() => '');

/** Muda o texto de um arquivo, se ele existir. Ex.: mudar('index.php', (texto) => texto.replace('a', 'b')) */
export async function mudar(caminho, comoFica) {
    if (!(await existe(caminho))) return;
    const antes = await readFile(caminho, 'utf8');
    const depois = comoFica(antes);
    if (depois === antes) return;

    // r+ porque o Windows não deixa recriar um arquivo oculto, como o .gitignore às vezes é
    const arquivo = await open(caminho, 'r+');
    await arquivo.truncate();
    await arquivo.write(depois, 0);
    await arquivo.close();
}

/** Deixa o texto pronto para ficar entre aspas simples no PHP. */
export const paraPhp = (texto) => texto.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

/** Caminho a partir de uma pasta, com / em qualquer sistema. */
export function caminhoEm(pasta, caminho) {
    const semPrefixo = caminho.replace(/^\\\\\?\\/, ''); // no Windows, o Node pode pôr \\?\ na frente
    return relative(pasta, semPrefixo).replaceAll('\\', '/');
}
