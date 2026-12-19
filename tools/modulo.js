// Cria um bloco novo neste site e, com o Green Panel instalado, o módulo para o cliente editar.
//   npm run modulo -- depoimentos
//   npm run modulo -- depoimentos --nome Depoimentos --singular depoimento
// O modelo tem título, texto e foto. Ajuste os arquivos criados para o que o site precisa.
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { existe, lerSeExistir, mudar, paraPhp, raiz } from './arquivos.js';

try {
    const modulo = lerArgumentos();
    await criar(modulo, await existe(join(raiz, 'cms/nucleo')));
} catch (erro) {
    console.error(erro.message);
    process.exitCode = 1;
}

function lerArgumentos() {
    const [slug = '', ...opcoes] = process.argv.slice(2);
    if (!/^[a-z][a-z0-9-]{1,40}$/.test(slug)) {
        throw new Error(
            'Diga o nome, só com letras minúsculas sem acento, números e hífen: npm run modulo -- depoimentos',
        );
    }
    const valor = (nome) => {
        const posicao = opcoes.indexOf(`--${nome}`);
        return posicao < 0 ? '' : (opcoes[posicao + 1] ?? '');
    };
    const nome = valor('nome') || slug[0].toUpperCase() + slug.slice(1).replaceAll('-', ' ');
    return { slug, nome, singular: valor('singular') || 'item', tabela: `mod_${slug.replaceAll('-', '_')}` };
}

async function criar(modulo, temPainel) {
    // Os módulos do site ficam em inc/painel/modulos/: cms/ é do painel e é trocada inteira ao atualizar
    const pasta = `inc/painel/modulos/${modulo.slug}`;
    // O bloco e o estilo dele têm o mesmo nome: inc/blocos/depoimentos.php e css/blocos/_depoimentos.scss
    const arquivos = {
        [`inc/blocos/${modulo.slug}.php`]: bloco(modulo),
        [`css/blocos/_${modulo.slug}.scss`]: estilo(modulo),
    };
    if (temPainel) {
        arquivos[`${pasta}/modulo.php`] = descricao(modulo);
        arquivos[`${pasta}/migracoes/001_criar.php`] = migracao(modulo);
    }
    for (const caminho of Object.keys(arquivos)) {
        if (await existe(join(raiz, caminho))) throw new Error(`${caminho} já existe. Nada foi alterado.`);
    }
    for (const [caminho, texto] of Object.entries(arquivos)) {
        await mkdir(dirname(join(raiz, caminho)), { recursive: true });
        await writeFile(join(raiz, caminho), texto);
    }
    await mudar(join(raiz, 'css/_blocos.scss'), (texto) => `${texto}@import 'blocos/${modulo.slug}';\n`);
    const naLista = temPainel && (await acrescentarNaLista(modulo.slug));
    mostrarProximosPassos(modulo, Object.keys(arquivos), { temPainel, naLista });
}

/**
 * Com a lista 'modulos' no config.php do site, só os módulos dela aparecem: o novo entra no fim, que é o fim do
 * menu. Devolve false quando o site não tem a lista, e aí valem todos os módulos.
 */
async function acrescentarNaLista(slug) {
    const caminho = await caminhoDoConfig();
    const config = await lerSeExistir(join(raiz, caminho));
    const lista = config.match(/^( *)'modulos' => \[([^\]]*)\]/m);
    if (!lista) return false;
    const [inteira, recuo, itens] = lista;
    const anteriores = itens.trim().replace(/,$/, '');
    let comONovo;
    if (itens.includes('\n')) {
        // um por linha, cada um com vírgula, como no modelo do npm run novo
        const linhas = anteriores ? `\n${recuo}    ${anteriores},` : '';
        comONovo = `${recuo}'modulos' => [${linhas}\n${recuo}    '${slug}',\n${recuo}]`;
    } else {
        comONovo = `${recuo}'modulos' => [${[anteriores, `'${slug}'`].filter(Boolean).join(', ')}]`;
    }
    await mudar(join(raiz, caminho), (texto) => texto.replace(inteira, () => comONovo));
    return true;
}

/** inc/painel/config.php ou, num site com o painel de antes da 0.20.0, cms/config.php. */
async function caminhoDoConfig() {
    return (await existe(join(raiz, 'cms/config.php'))) ? 'cms/config.php' : 'inc/painel/config.php';
}

function bloco({ slug, nome }) {
    const comentario = `// ${nome.replaceAll('?>', '')}: título, texto e foto.`;
    return `<?php
${comentario}
//
// Com o painel instalado, basta bloco('${slug}'). Sem ele, ou para itens fixos:
// bloco('${slug}', ['itens' => [
//     ['titulo' => 'Título', 'texto' => 'Texto', 'imagem' => 'img/foto.jpg'],
// ]]);
// Opcionais no item: 'texto' e 'imagem'.

$itens = $dados['itens'] ?? doPainel('${slug}');
if (!$itens) {
    return;
}
?>
<section class="${slug}">
    <h2>${escapar(nome)}</h2>
    <ul class="${slug}-lista">
    <?php foreach ($itens as $item): ?>
        <li>
            <?= foto($item['imagem'] ?? null, '', '(min-width: 768px) 33vw, 100vw') ?>
            <h3 class="h4"><?= e($item['titulo']) ?></h3>
        <?php if (!empty($item['texto'])): ?>
            <p><?= linhas($item['texto']) ?></p>
        <?php endif; ?>
        </li>
    <?php endforeach; ?>
    </ul>
</section>
`;
}

function descricao({ nome, singular, tabela }) {
    return `<?php

/**
 * O que o cliente edita neste módulo.
 * As opções estão em Cms\\Modulos, e os tipos de campo, em Cms\\Campos.
 * Um campo novo precisa também de uma coluna: crie migracoes/002_....php, sem mudar a 001.
 */
return [
    'nome' => '${paraPhp(nome)}',
    'singular' => '${paraPhp(singular)}',
    'icone' => 'texto', // um desenho de cms/admin/telas/_icones.php
    'tabela' => '${tabela}',
    'titulo' => 'titulo',
    'foto' => 'imagem',
    'campos' => [
        'titulo' => [
            'rotulo' => 'Título',
            'tipo' => 'texto',
            'max' => 120,
            'obrigatorio' => true,
            'traduzir' => true,
        ],
        'texto' => [
            'rotulo' => 'Texto',
            'tipo' => 'texto_longo',
            'max' => 1000,
            'traduzir' => true,
        ],
        'imagem' => [
            'rotulo' => 'Foto',
            'tipo' => 'imagem',
            'ajuda' => 'Opcional.',
        ],
        'ativo' => [
            'rotulo' => 'Mostrar no site',
            'tipo' => 'sim_nao',
            'padrao' => 1,
        ],
    ],
];
`;
}

function migracao({ tabela }) {
    return `<?php

use Cms\\Itens;

return static function (): void {
    Itens::criarTabela('${tabela}', [
        'titulo' => 'traduzivel?',
        'texto' => 'traduzivel?',
        'imagem' => 'inteiro?',
        'ativo' => 'inteiro',
        'ordem' => 'inteiro',
    ]);
};
`;
}

function estilo({ slug, nome }) {
    return `// ${nome.replaceAll('\n', ' ')} (inc/blocos/${slug}.php)
.${slug}-lista {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 18rem), 1fr));
    gap: 2rem;
    margin: 0;
    padding: 0;
    list-style: none;
    img {
        width: 100%;
        height: auto;
    }
}
`;
}

function escapar(texto) {
    return texto.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
}

function mostrarProximosPassos({ slug }, arquivos, { temPainel, naLista }) {
    console.log(`Criado:\n  ${[...arquivos, 'css/_blocos.scss (o @import do estilo, no fim)'].join('\n  ')}`);
    const passos = [
        `Na página, escreva <?php bloco('${slug}'); ?>`,
        'Rode npm run build, ou deixe o npm run dev ligado',
    ];
    if (temPainel) {
        passos.push('Abra cms/admin/: a tabela é criada nessa hora, e o módulo aparece no menu');
        if (naLista)
            passos.push(`O '${slug}' entrou no fim da lista 'modulos' do inc/painel/config.php: mude a ordem lá`);
        passos.push(`Se o bloco não ficar na página inicial, indique a página em 'paginas', no inc/painel/config.php`);
    }
    console.log(`\nPróximos passos:\n${passos.map((passo, i) => `  ${i + 1}. ${passo}`).join('\n')}`);
}
