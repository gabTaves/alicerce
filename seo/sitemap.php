<?php

declare(strict_types=1);

// Atende /sitemap.xml com as páginas .php da raiz e das subpastas

require_once __DIR__ . '/../inc/site.php';

// Inclua aqui páginas que não devem aparecer. Ex.: 'obrigado' ou 'servicos/obrigado'
$fora = ['header', 'footer', '404', 'blocos'];

// As páginas de inc/paginas.php saem do mapa quando escondidas do Google no painel
foreach (require __DIR__ . '/../inc/paginas.php' as $pagina => $dados) {
    if (($dados['no_mapa'] ?? true) === false || seoDaPagina($dados['modulo'])['seo_esconder']) {
        $fora[] = $pagina;
    }
}

$pastasFora = [
    '_backup',
    'assets',
    'cms',
    'css',
    'dados',
    'img',
    'inc',
    'js',
    'mail',
    'manutencao',
    'node_modules',
    'seo',
    'tools',
    'uploads',
    'vendor',
    'webfonts',
];

$raiz = dirname(__DIR__) . '/';
$arquivos = [];
if ($site['url'] !== '') {
    $arquivos = array_merge(glob($raiz . '*.php') ?: [], glob($raiz . '*/*.php') ?: []);
}

header('Content-Type: application/xml; charset=utf-8');
echo '<?xml version="1.0" encoding="UTF-8"?>', "\n";
echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', "\n";
foreach ($arquivos as $arquivo) {
    $pagina = substr($arquivo, strlen($raiz), -strlen('.php'));
    $pasta = strtok($pagina, '/');
    if (in_array($pagina, $fora, true) || in_array($pasta, $pastasFora, true)) {
        continue;
    }
    $caminho = preg_replace('~(^|/)index$~', '$1', $pagina); // servicos/index vira servicos/
    $mudouEm = date('Y-m-d', (int) filemtime($arquivo));
    echo '  <url><loc>', e("{$site['url']}/$caminho"), "</loc><lastmod>$mudouEm</lastmod></url>\n";
}
echo "</urlset>\n";
