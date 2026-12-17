// Gera as versões .webp das imagens de img/. Para cada .jpg e .png:
//   foto.jpg.webp ao lado, do mesmo tamanho. O .htaccess entrega no lugar da original a quem aceita.
//   img/_gerados/foto.jpg-480.webp, -960 e -1600, usadas pela função foto() em inc/foto.php.
import { mkdir, readFile, readdir, rm, stat, utimes, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import sharp from 'sharp';

const LARGURAS = [480, 960, 1600];
const GERADOS = 'img/_gerados';

/** Gera as que faltam e as que mudaram. Chama aoGerar(caminho) para cada uma. */
export async function gerarImagens(aoGerar = () => {}) {
    for (const caminho of await arquivosDe('img')) {
        const ehFoto = /\.(jpe?g|png)$/i.test(caminho) && !caminho.startsWith(`${GERADOS}/`);
        if (!ehFoto || (await jaGerada(caminho))) continue;
        await gerarVersoes(caminho);
        aoGerar(caminho);
    }
}

/** Apaga os tamanhos de fotos que não existem mais. */
export async function limparImagens() {
    for (const caminho of await arquivosDe(GERADOS)) {
        const original = caminho.replace(GERADOS, 'img').replace(/-\d+\.webp$/, '');
        if (!(await datas(original))) await rm(caminho);
    }
}

/** Todos os arquivos de uma pasta e das pastas dentro dela. */
async function arquivosDe(pasta) {
    const arquivos = [];
    for (const item of await readdir(pasta, { withFileTypes: true }).catch(() => [])) {
        const caminho = `${pasta}/${item.name}`;
        if (item.isDirectory()) arquivos.push(...(await arquivosDe(caminho)));
        else arquivos.push(caminho);
    }
    return arquivos;
}

const datas = (caminho) => stat(caminho).catch(() => null);

/** A .webp recebe a data da original. Datas diferentes: a imagem foi trocada, mesmo que por uma mais antiga. */
async function jaGerada(caminho) {
    const original = await datas(caminho);
    const webp = await datas(`${caminho}.webp`);
    return webp !== null && Math.abs(webp.mtimeMs - original.mtimeMs) < 10;
}

async function gerarVersoes(caminho) {
    // rotate() sem valor acerta as fotos de celular, que guardam a rotação à parte
    const foto = await sharp(await readFile(caminho))
        .rotate()
        .toBuffer({ resolveWithObject: true });

    const menores = `${GERADOS}/${caminho.slice('img/'.length)}`;
    await mkdir(dirname(menores), { recursive: true });
    for (const largura of LARGURAS) {
        const menor = `${menores}-${largura}.webp`;
        await rm(menor, { force: true });
        if (largura < foto.info.width) {
            await sharp(foto.data).resize({ width: largura }).webp({ quality: 78 }).toFile(menor);
        }
    }

    // Por último: se algo falhar antes, a próxima execução tenta de novo
    const original = await stat(caminho);
    await writeFile(`${caminho}.webp`, await sharp(foto.data).webp({ quality: 80 }).toBuffer());
    await utimes(`${caminho}.webp`, original.atime, original.mtime);
}
