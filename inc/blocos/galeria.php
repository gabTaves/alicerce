<?php
// Álbuns de fotos, que abrem ampliadas. A página precisa de $usa = ['glightbox'].
//
// Com o painel instalado, basta bloco('galeria'). Sem ele, ou para fotos fixas:
// bloco('galeria', ['itens' => [
//     [
//         'titulo' => 'Praia',
//         'texto' => '',
//         'fotos' => [['imagem' => 'img/praia.jpg', 'legenda' => 'Fim de tarde']],
//     ],
// ]]);

$albuns = $dados['itens'] ?? doPainel('galeria');
if (!$albuns) {
    return;
}
precisaDe('glightbox', 'galeria');
$tamanhoDaFoto = '(min-width: 992px) 300px, (min-width: 576px) 33vw, 50vw';
?>
<?php foreach ($albuns as $numeroDoAlbum => $album): ?>
<section class="galeria">
    <?php if (!empty($album['titulo'])): ?>
    <h2><?= e($album['titulo']) ?></h2>
    <?php endif; ?>
    <?php if (!empty($album['texto'])): ?>
    <p><?= linhas($album['texto']) ?></p>
    <?php endif; ?>
    <ul class="galeria-fotos">
    <?php foreach ($album['fotos'] as $posicao => $foto): ?>
        <?php
        $imagem = $foto['imagem'] ?? $foto; // a do painel já vem com endereço e tamanhos
        $legenda = $foto['legenda'] ?? '';
        $temLegenda = $legenda !== '';
        ?>
        <li>
            <a <?= atributos([
                'class' => 'glightbox',
                'href' => medidasDaFoto($imagem)['src'],
                'data-type' => 'image',
                'data-gallery' => "album-$numeroDoAlbum",
                // A GLightbox mostra data-title como HTML: escapar antes mantém a legenda como texto
                'data-title' => $temLegenda ? e($legenda) : null,
                'aria-label' => $temLegenda ? null : 'Ampliar a foto ' . ($posicao + 1),
            ]) ?>><?= foto($imagem, $legenda, $tamanhoDaFoto) ?></a>
        </li>
    <?php endforeach; ?>
    </ul>
</section>
<?php endforeach; ?>
