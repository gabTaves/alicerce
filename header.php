<?php
// Começo de todas as páginas. Cada uma define antes do include: $titulo e $descricao.
// Opcionais:
//   $paginaDoPainel: o módulo de Páginas, no Green Panel, com o SEO da página. Sem ele, vale o de inc/paginas.php
//   $seoProprio: um item do painel com campos seo_ que valem no lugar dos da página, como um produto
//   $usa: bibliotecas da página. Ex.: $usa = ['swiper', 'glightbox', 'fontawesome'];
//   $imagem: a que aparece ao compartilhar nas redes sociais
//   $enderecoPrincipal: se esta página for cópia de outra, o endereço da original
//   $foraDosBuscadores: true tira a página dos buscadores
require_once __DIR__ . '/inc/site.php';

$usa = $usa ?? [];
if (empty($paginaDeErro)) { // a 404 aberta por outra página não leva o SEO dela
    $arquivoDaPagina = basename((string) $_SERVER['SCRIPT_NAME'], '.php');
    $paginaDoPainel ??= (require __DIR__ . '/inc/paginas.php')[$arquivoDaPagina]['modulo'] ?? '';
}
$seo = seoDaPagina($paginaDoPainel ?? '', $seoProprio ?? []); // o que a página escolheu no painel
$robots = array_keys(array_filter([
    'noindex' => $emHomologacao || !empty($paginaDeErro) || !empty($foraDosBuscadores) || $seo['seo_esconder'],
    'nofollow' => $seo['seo_nao_seguir'],
]));

$metaTitulo = match (true) {
    $seo['seo_titulo'] !== '' => $seo['seo_titulo'],
    empty($titulo) => $site['nome'],
    default => $titulo . ' | ' . $site['nome'],
};
$metaDescricao = $seo['seo_descricao'] ?: $descricao ?? '';
$tituloSocial = $seo['seo_social_titulo'] ?: $metaTitulo;
$descricaoSocial = $seo['seo_social_descricao'] ?: $metaDescricao;
$imagem = $seo['seo_imagem']['src'] ?? $imagem ?? null;
// O endereço principal (canonical): o do painel, o que a página definiu ou o dela mesma
$metaEndereco = match (true) {
    $seo['seo_canonico'] !== '' => $seo['seo_canonico'],
    !empty($enderecoPrincipal) => $enderecoPrincipal,
    default => enderecoDaPagina($site['url']),
};
$metaImagem = enderecoCompleto($imagem ?? $site['imagem'], $site['url']);

$dadosParaBuscadores = dadosEstruturados($site);
// Os códigos de Integrações, no painel. No computador de desenvolvimento e na prévia, as visitas não contam
$semPainel = array_fill_keys(['google', 'pixel', 'verificacao', 'trecho_head', 'trecho_fim'], '');
$integracoes = function_exists('cmsIntegracoes') ? cmsIntegracoes() : $semPainel;
$contaVisitas = !$local && !naPrevia();
$codigoDoGoogle = $contaVisitas ? ($integracoes['google'] ?: $site['google']) : '';
$codigoDoPixel = $contaVisitas ? $integracoes['pixel'] : '';
// Os trechos de código de Integrações. Com eles, cada <script> da página leva o nonce: veja trechosDaPagina()
$trechos = $contaVisitas
    ? trechosDaPagina($integracoes['trecho_head'], $integracoes['trecho_fim'])
    : trechosDeCodigo('', '', '');
?>
<!DOCTYPE html>
<html lang="pt-br">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
<?php if ($trechos['head'] !== ''): ?>
    <?= $trechos['head'] ?>

<?php endif; ?>
<?php if ($robots): ?>
    <meta name="robots" content="<?= e(implode(', ', $robots)) ?>">
<?php endif; ?>

    <script <?= atributos([
        'src' => arquivo('js/inicio.min.js'),
        'nonce' => $trechos['nonce'] ?: null,
        'data-google' => $codigoDoGoogle ?: null,
        'data-pixel' => $codigoDoPixel ?: null,
    ]) ?>></script>

    <title><?= e($metaTitulo) ?></title>
    <meta name="description" content="<?= e($metaDescricao) ?>">
<?php if ($integracoes['verificacao']): ?>
    <meta name="google-site-verification" content="<?= e($integracoes['verificacao']) ?>">
<?php endif; ?>
<?php if ($metaEndereco && empty($paginaDeErro)): ?>
    <link rel="canonical" href="<?= e($metaEndereco) ?>">
    <meta property="og:url" content="<?= e($metaEndereco) ?>">
<?php endif; ?>
    <meta property="og:type" content="website">
    <meta property="og:locale" content="pt_BR">
    <meta property="og:site_name" content="<?= e($site['nome']) ?>">
    <meta property="og:title" content="<?= e($tituloSocial) ?>">
    <meta property="og:description" content="<?= e($descricaoSocial) ?>">
<?php if ($metaImagem): ?>
    <meta property="og:image" content="<?= e($metaImagem) ?>">
    <meta name="twitter:card" content="summary_large_image">
<?php else: ?>
    <meta name="twitter:card" content="summary">
<?php endif; ?>

    <link rel="icon" href="<?= e(url('favicon.ico')) ?>" sizes="32x32">
    <link rel="icon" href="<?= e(url('img/favicon.svg')) ?>" type="image/svg+xml">

    <link <?= atributos([
        'rel' => 'preload',
        'href' => url('webfonts/montserrat-latin-400-normal.woff2'),
        'as' => 'font',
        'type' => 'font/woff2',
        'crossorigin' => true,
    ]) ?>>
<?php foreach (arquivosDasBibliotecas($usa, 'css') as $biblioteca): ?>
    <link href="<?= e(arquivo($biblioteca)) ?>" rel="stylesheet">
<?php endforeach; ?>
    <link href="<?= e(arquivo('css/main.min.css')) ?>" rel="stylesheet">
<?php if ($dadosParaBuscadores): ?>
    <script type="application/ld+json"><?= $dadosParaBuscadores ?></script>
<?php endif; ?>
</head>
<body>
    <a class="pular-conteudo" href="#conteudo">Pular para o conteúdo</a>
    <header class="header">
        <nav class="container" aria-label="Principal">
            <div class="row align-items-center">
                <div class="col-6 col-md-3">
                    <a href="<?= e(url()) ?>">
                        <img
                            class="header-logo"
                            src="<?= e(arquivo($site['logo'])) ?>"
                            width="160"
                            height="80"
                            alt="<?= e($site['nome']) ?>"
                        >
                    </a>
                </div>
                <div class="col-6 d-md-none">
                    <div class="header-nav-box text-end">
                        <div class="header-mobile">
                            <button
                                type="button"
                                class="header-mobile-toggle"
                                data-bs-toggle="collapse"
                                data-bs-target="#collapse-menu"
                                aria-controls="collapse-menu"
                                aria-expanded="false"
                            >
                                <span class="visually-hidden">Menu</span>
                                <?= icone('menu') ?>
                            </button>
                        </div>
                    </div>
                </div>
                <div class="col-12 col-md-9">
                    <div class="row align-items-center navbar-expand-md">
                        <div id="collapse-menu" class="header-collapse collapse navbar-collapse">
                            <?php include __DIR__ . '/inc/menu.php'; ?>
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    </header>
