<?php
// Banner de topo. Um item fica parado; dois ou mais viram carrossel e a página precisa de $usa = ['swiper'].
//
// Com o painel instalado, basta bloco('banner'). Sem ele, ou para um banner fixo:
// bloco('banner', ['itens' => [
//     ['imagem' => 'img/fachada.jpg', 'titulo' => 'Título', 'texto' => '', 'botao' => 'Reservar', 'link' => 'contato'],
// ]]);
// Sem título, texto nem botão, a imagem aparece inteira e, se houver link, toda clicável.
//
// Opcionais no item:
//   'imagem_celular': foto em pé, para telas de até 767 pixels
//   'alt': descrição da imagem
//   'video': .mp4 sem som, com 'imagem' de capa
//   'de' e 'ate': AAAA-MM-DD, para entrar e sair do ar
// Opcional no bloco: 'principal' => true, quando o título do primeiro item for o título da página (h1).

if (isset($dados['itens'])) {
    $itens = array_values(array_filter($dados['itens'], 'noPeriodo'));
} else {
    $itens = doPainel('banner'); // já vem sem os que estão fora do período
}
if (!$itens) {
    return;
}
$carrossel = count($itens) > 1;
if ($carrossel) {
    precisaDe('swiper', 'banner');
}
$seMexe = $carrossel || !empty($itens[0]['video']); // quem se distrai com movimento precisa poder parar
$vazio = ['imagem' => null, 'imagem_celular' => null, 'video' => '', 'alt' => ''];
$vazio += ['titulo' => '', 'texto' => '', 'botao' => '', 'link' => ''];
?>
<section class="<?= classes(['banner', 'swiper' => $carrossel]) ?>" aria-label="Destaques">
    <div class="<?= $carrossel ? 'swiper-wrapper' : 'banner-unico' ?>">
    <?php foreach ($itens as $posicao => $item): ?>
        <?php
        $item += $vazio;
        $primeiro = $posicao === 0;
        $soImagem = !$item['video'] && !$item['titulo'] && !$item['texto'] && !$item['botao'];
        $temTexto = !$soImagem && ($item['titulo'] || $item['texto'] || $item['link']);
        $tag = $primeiro && !empty($dados['principal']) ? 'h1' : 'h2';
        $atributosDaFoto = ['class' => 'banner-midia', 'loading' => $primeiro ? 'eager' : 'lazy'];
        $foto = foto($item['imagem'], $item['alt'], '100vw', $item['imagem_celular'], $atributosDaFoto);
        ?>
        <div class="<?= classes([
            'banner-item',
            'banner-item-imagem' => $soImagem,
            'swiper-slide' => $carrossel,
        ]) ?>">
        <?php if ($item['video']): ?>
            <video <?= atributos([
                'class' => 'banner-midia',
                'src' => arquivo($item['video']),
                'poster' => $item['imagem'] ? arquivo($item['imagem']) : null,
                'autoplay' => true,
                'muted' => true,
                'loop' => true,
                'playsinline' => true,
                'aria-hidden' => 'true',
            ]) ?>></video>
        <?php elseif ($soImagem && $foto && $item['link']): ?>
            <a <?= linkPara($item['link']) ?> <?= atributos([
                'aria-label' => $item['alt'] === '' ? 'Saiba mais' : null,
            ]) ?>><?= $foto ?></a>
        <?php else: ?>
            <?= $foto ?>
        <?php endif; ?>

        <?php if ($temTexto): ?>
            <div class="banner-texto container">
            <?php if ($item['titulo']): ?>
                <<?= $tag ?> class="banner-titulo"><?= e($item['titulo']) ?></<?= $tag ?>>
            <?php endif; ?>
            <?php if ($item['texto']): ?>
                <p><?= linhas($item['texto']) ?></p>
            <?php endif; ?>
            <?php if ($item['link']): ?>
                <a class="btn btn-light" <?= linkPara($item['link']) ?>><?= e($item['botao'] ?: 'Saiba mais') ?></a>
            <?php endif; ?>
            </div>
        <?php endif; ?>
        </div>
    <?php endforeach; ?>
    </div>
<?php if ($seMexe): ?>
    <button type="button" class="banner-pausa" aria-label="Pausar o movimento" aria-pressed="false" hidden>
        <?= icone('pausar') ?>
        <?= icone('continuar') ?>
    </button>
<?php endif; ?>
<?php if ($carrossel): ?>
    <div class="swiper-pagination"></div>
    <div class="swiper-button-prev"></div>
    <div class="swiper-button-next"></div>
<?php endif; ?>
</section>
