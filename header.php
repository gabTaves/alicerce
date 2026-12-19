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
$identidade = identidadeDoSite(identidadeDoPainel());
$seo = seoDaPaginaAtual([
    'titulo' => $titulo ?? '',
    'descricao' => $descricao ?? '',
    'paginaDoPainel' => $paginaDoPainel ?? null,
    'seoProprio' => $seoProprio ?? [],
    'imagem' => $imagem ?? null,
    'imagemDoSite' => $identidade['imagem'],
    'enderecoPrincipal' => $enderecoPrincipal ?? '',
    'foraDosBuscadores' => !empty($foraDosBuscadores),
    'paginaDeErro' => !empty($paginaDeErro),
], $site, $emHomologacao);
// No computador de desenvolvimento e na prévia, as visitas não contam
$integracoes = integracoesDaPagina($site, !$local && !naPrevia());
$trechos = $integracoes['trechos']; // o footer.php também usa
$dadosParaBuscadores = dadosEstruturados($site);
?>
<!DOCTYPE html>
<html lang="pt-br">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
<?php if ($trechos['head'] !== ''): ?>
    <?= $trechos['head'] ?>

<?php endif; ?>
<?php if ($seo['robots']): ?>
    <meta name="robots" content="<?= e(implode(', ', $seo['robots'])) ?>">
<?php endif; ?>

    <script <?= atributos([
        'src' => arquivo('js/inicio.min.js'),
        'nonce' => $trechos['nonce'] ?: null,
        'data-google' => $integracoes['google'] ?: null,
        'data-pixel' => $integracoes['pixel'] ?: null,
    ]) ?>></script>

    <title><?= e($seo['titulo']) ?></title>
    <meta name="description" content="<?= e($seo['descricao']) ?>">
<?php if ($integracoes['verificacao']): ?>
    <meta name="google-site-verification" content="<?= e($integracoes['verificacao']) ?>">
<?php endif; ?>
<?php if ($seo['endereco']): ?>
    <link rel="canonical" href="<?= e($seo['endereco']) ?>">
    <meta property="og:url" content="<?= e($seo['endereco']) ?>">
<?php endif; ?>
    <meta property="og:type" content="website">
    <meta property="og:locale" content="pt_BR">
    <meta property="og:site_name" content="<?= e($site['nome']) ?>">
    <meta property="og:title" content="<?= e($seo['tituloSocial']) ?>">
    <meta property="og:description" content="<?= e($seo['descricaoSocial']) ?>">
<?php if ($seo['imagem']): ?>
    <meta property="og:image" content="<?= e($seo['imagem']) ?>">
    <meta name="twitter:card" content="summary_large_image">
<?php else: ?>
    <meta name="twitter:card" content="summary">
<?php endif; ?>

<?php foreach ($identidade['icones'] as $icone): ?>
    <link <?= atributos($icone) ?>>
<?php endforeach; ?>
<?php if ($identidade['nome'] !== ''): ?>
    <meta name="apple-mobile-web-app-title" content="<?= e($identidade['nome']) ?>">
<?php endif; ?>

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
