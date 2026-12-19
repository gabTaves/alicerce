<?php

declare(strict_types=1);

// Prepara cada página: erros, endereço do site, funções e painel. Os dados do site ficam em inc/site.php.

date_default_timezone_set('America/Sao_Paulo');

// Erros aparecem na tela só no computador de desenvolvimento. Antes dos require: o aviso do contrato do painel,
// em inc/painel.php, também é um erro
$local = in_array($_SERVER['SERVER_NAME'] ?? '', ['localhost', '127.0.0.1'], true)
    && in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true);
ini_set('display_errors', $local ? '1' : '0');
error_reporting(E_ALL);

require_once __DIR__ . '/html.php';
require_once __DIR__ . '/pagina.php';
require_once __DIR__ . '/identidade.php';
require_once __DIR__ . '/datas.php';
require_once __DIR__ . '/foto.php';
require_once __DIR__ . '/mapa.php';
require_once __DIR__ . '/blocos.php';
require_once __DIR__ . '/painel.php';

// Página atual a partir da raiz do site, sem .php. Ex.: contato ou servicos/index
$raizDoSite = str_replace('\\', '/', dirname(__DIR__));
$arquivoAberto = str_replace('\\', '/', (string) realpath($_SERVER['SCRIPT_FILENAME'] ?? ''));
$caminhoAberto = ltrim(substr($arquivoAberto, strlen($raizDoSite)), '/');
$paginaAtual = (string) preg_replace('~\.php$~', '', $caminhoAberto);

// Pasta do site no endereço: / no servidor, /pasta/projeto/ no computador de desenvolvimento
if ($site['base'] === '') {
    $enderecoAberto = $_SERVER['SCRIPT_NAME'] ?? '/';
    $site['base'] = substr($enderecoAberto, 0, -strlen($caminhoAberto) ?: null) ?: '/';
}
define('SITE_BASE', $site['base']);

// O endereço completo muda em cada servidor, então pode ficar no CMS_URL do mail/.env
if ($site['url'] === '') {
    $site['url'] = enderecoDoEnv();
}

// Em homologação, o site fica fora dos buscadores. Sem dizer em inc/site.php, é quando ele está numa subpasta
$emHomologacao = $site['homologacao'] ?? SITE_BASE !== '/';

$site = comPainel($site);
