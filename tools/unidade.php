<?php

/**
 * Testes de unidade: as funções do site que só transformam um valor em outro, sem banco nem navegador.
 *
 *   npm run test:unidade
 *
 * Cada confere() compara o que a função devolveu com o esperado. Para testar uma função nova, acrescente uma linha
 * no grupo dela, ou um grupo novo com titulo(). O painel não é carregado: as funções de inc/ que dependem dele
 * seguem o caminho de quando ele não existe. O mesmo arquivo existe no site da NOVA studio, com mais grupos.
 */

declare(strict_types=1);

define('SITE_BASE', '/');
require __DIR__ . '/../inc/html.php';
require __DIR__ . '/../inc/pagina.php';
require __DIR__ . '/../inc/identidade.php';

/** Quantos confere() deram errado até agora. Com $mais, soma um. */
function erros(bool $mais = false): int
{
    static $erros = 0;

    return $mais ? ++$erros : $erros;
}

function titulo(string $nome): void
{
    echo PHP_EOL, $nome, PHP_EOL;
}

function confere(string $oQue, mixed $esperado, mixed $obtido): void
{
    if ($esperado === $obtido) {
        echo "  ok    $oQue", PHP_EOL;

        return;
    }
    erros(true);
    echo "  ERRO  $oQue", PHP_EOL;
    echo '          esperado: ', var_export($esperado, true), PHP_EOL;
    echo '          obtido:   ', var_export($obtido, true), PHP_EOL;
}

titulo('Trechos de código de Integrações (inc/pagina.php)');
$vazio = ['head' => '', 'fim' => '', 'nonce' => ''];
confere('sem trechos, nada de nonce', $vazio, trechosDeCodigo('', "  \n", 'abc'));
$trechos = trechosDeCodigo('<script src="https://chat.com/a.js"></script>', '<SCRIPT>iniciar()</SCRIPT>', 'abc');
$esperado = '<script nonce="abc" src="https://chat.com/a.js"></script>';
confere('o script do head ganha o nonce', $esperado, $trechos['head']);
confere('em maiúsculas também', '<script nonce="abc">iniciar()</SCRIPT>', $trechos['fim']);
confere('o nonce vem junto, para os scripts do site', 'abc', $trechos['nonce']);
$comNonce = trechosDeCodigo('<script nonce="outro">x()</script>', '', 'abc')['head'];
confere('script que já tem nonce fica como está', '<script nonce="outro">x()</script>', $comNonce);
confere('o que não é script fica igual', '<noscript><img src="x.gif"></noscript>', trechosDeCodigo(
    '<noscript><img src="x.gif"></noscript>',
    '',
    'abc',
)['head']);

$regra = regraDeSeguranca('abc');
confere('scripts só com o nonce ou carregados por ele', true, str_contains(
    $regra,
    "script-src 'nonce-abc' 'strict-dynamic'",
));
confere('sem unsafe-inline nos scripts', false, str_contains(explode(';', $regra)[1], 'unsafe-inline'));
confere('nada de plugins', true, str_contains($regra, "object-src 'none'"));

titulo('Endereços (inc/pagina.php)');
$site = 'https://exemplo.com';
confere('endereço relativo fica completo', "$site/img/logo.svg", enderecoCompleto('img/logo.svg', $site));
confere('imagem do painel, com a pasta do site', "$site/uploads/a.jpg", enderecoCompleto('/uploads/a.jpg', $site));
$cdn = 'https://cdn.com/a.jpg';
confere('endereço completo fica como está', $cdn, enderecoCompleto($cdn, $site));
confere('sem o endereço do site, fica relativo', 'img/logo.svg', enderecoCompleto('img/logo.svg', ''));

titulo('SEO sem o painel (inc/pagina.php)');
$seo = seoDaPagina('pagina_contato');
confere('sem o painel, nada fica escondido', false, $seo['seo_esconder']);
confere('o item traz o próprio', 'Só deste item', seoDaPagina('', ['seo_titulo' => 'Só deste item'])['seo_titulo']);

titulo('SEO da página aberta (inc/pagina.php)');
$loja = ['nome' => 'Loja', 'url' => 'https://loja.com', 'imagem' => 'img/compartilhar.jpg', 'google' => 'G-SITE'];
$contato = [
    'titulo' => 'Contato',
    'descricao' => 'Fale com a loja',
    'paginaDoPainel' => '',
    'seoProprio' => [],
    'imagem' => null,
    'enderecoPrincipal' => '',
    'foraDosBuscadores' => false,
    'paginaDeErro' => false,
];
$seo = seoDaPaginaAtual($contato, $loja, false);
confere('o título leva o nome do site', 'Contato | Loja', $seo['titulo']);
confere('o das redes repete o título', 'Contato | Loja', $seo['tituloSocial']);
confere('a descrição é a da página', 'Fale com a loja', $seo['descricao']);
confere('sem imagem, vale a do site, completa', 'https://loja.com/img/compartilhar.jpg', $seo['imagem']);
confere('no ar, entra nos buscadores', [], $seo['robots']);
confere('na inicial, só o nome do site', 'Loja', seoDaPaginaAtual(['titulo' => ''] + $contato, $loja, false)['titulo']);
confere('em homologação, fora dos buscadores', ['noindex'], seoDaPaginaAtual($contato, $loja, true)['robots']);
$copia = seoDaPaginaAtual(['enderecoPrincipal' => 'https://loja.com/fale'] + $contato, $loja, false);
confere('a cópia de outra página aponta para a original', 'https://loja.com/fale', $copia['endereco']);
$erro = seoDaPaginaAtual(['paginaDeErro' => true] + $contato, $loja, false);
confere(
    'a 404 fica fora dos buscadores e sem endereço principal',
    [['noindex'], ''],
    [$erro['robots'], $erro['endereco']]
);

titulo('Integrações sem o painel (inc/pagina.php)');
$semContar = integracoesDaPagina($loja, false);
confere('no computador e na prévia, o Google não conta visitas', '', $semContar['google']);
confere('e nada de trechos', ['head' => '', 'fim' => '', 'nonce' => ''], $semContar['trechos']);
confere('no ar, vale o Google de inc/site.php', 'G-SITE', integracoesDaPagina($loja, true)['google']);

titulo('Identidade do site (inc/identidade.php)');
$semPainel = identidadeDoSite(null);
$doSite = array_column($semPainel['icones'], 'href');
confere('sem o painel, os ícones do site', ['/favicon.ico', '/img/favicon.svg'], $doSite);
confere('e nenhuma imagem a mais', null, $semPainel['imagem']);
$vazia = identidadeDoSite(['nome' => '', 'icones' => [], 'favicon' => '', 'imagem' => null]);
confere('com o painel, sem ícone publicado, também', $semPainel, $vazia);
$publicada = identidadeDoSite([
    'nome' => 'Loja',
    'icones' => [32 => '/u/i-32.png', 180 => '/u/i-180.png', 192 => '/u/i-192.png', 512 => '/u/i-512.png'],
    'favicon' => '/u/favicon.ico',
    'imagem' => ['src' => '/u/compartilhar.jpg'],
]);
confere('com o ícone publicado, o .ico, o de 192 e o do iPhone', [
    ['rel' => 'icon', 'href' => '/u/favicon.ico', 'sizes' => '32x32'],
    ['rel' => 'icon', 'href' => '/u/i-192.png', 'sizes' => '192x192', 'type' => 'image/png'],
    ['rel' => 'apple-touch-icon', 'href' => '/u/i-180.png'],
], $publicada['icones']);
confere('o nome curto vai junto', 'Loja', $publicada['nome']);
$comImagemDoSite = ['imagemDoSite' => $publicada['imagem']] + $contato;
$imagemDoPainel = seoDaPaginaAtual($comImagemDoSite, $loja, false)['imagem'];
confere('a imagem do painel vale no lugar da de inc/site.php', 'https://loja.com/u/compartilhar.jpg', $imagemDoPainel);
$daPagina = seoDaPaginaAtual(['imagem' => '/img/pagina.jpg'] + $comImagemDoSite, $loja, false)['imagem'];
confere('mas a da página vem antes', 'https://loja.com/img/pagina.jpg', $daPagina);

echo PHP_EOL, erros() ? erros() . ' com erro.' : 'Tudo certo.', PHP_EOL;
exit(erros() ? 1 : 0);
