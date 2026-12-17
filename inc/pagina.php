<?php

declare(strict_types=1);

// Funções que o header.php e o footer.php usam para montar a página.

/**
 * Os arquivos de assets/ das bibliotecas que a página usa. Nem toda biblioteca tem CSS e JS.
 *
 * @param list<string> $usa
 * @param string $tipo css ou js
 * @return list<string>
 */
function arquivosDasBibliotecas(array $usa, string $tipo): array
{
    $arquivos = [];
    foreach ($usa as $nome) {
        $caminho = "assets/$nome.min.$tipo";
        if (is_file(dirname(__DIR__) . '/' . $caminho)) {
            $arquivos[] = $caminho;
        }
    }

    return $arquivos;
}

/** O endereço final da página aberta, sem .php nem parâmetros. Vazio, se o site ainda não tem endereço. */
function enderecoDaPagina(string $siteUrl): string
{
    if ($siteUrl === '') {
        return '';
    }
    $caminho = (string) strtok($_SERVER['REQUEST_URI'] ?? '/', '?');
    $caminho = (string) preg_replace('~/index(\.php)?$~', '/', $caminho);
    $caminho = (string) preg_replace('~\.php$~', '', $caminho);

    return $siteUrl . '/' . substr($caminho, strlen(SITE_BASE));
}

/** Dados do site para o Google, em JSON. Vazio enquanto o endereço não estiver preenchido em inc/site.php. */
function dadosEstruturados(array $site): string
{
    if ($site['url'] === '') {
        return '';
    }
    $endereco = array_filter([
        'streetAddress' => $site['endereco']['rua'],
        'addressLocality' => $site['endereco']['cidade'],
        'addressRegion' => $site['endereco']['uf'],
        'postalCode' => $site['endereco']['cep'],
    ]);
    if ($endereco) {
        $endereco = ['@type' => 'PostalAddress', 'addressCountry' => 'BR'] + $endereco;
    }
    $dados = array_filter([
        '@context' => 'https://schema.org',
        '@type' => $site['tipo'],
        'name' => $site['nome'],
        'url' => $site['url'] . '/',
        'logo' => enderecoCompleto($site['logo'], $site['url']),
        'telephone' => $site['telefone'],
        'address' => $endereco,
        'sameAs' => $site['redes'],
    ]);

    return (string) json_encode($dados, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG);
}

/** Endereço completo de um arquivo do site, como as redes sociais pedem. */
function enderecoCompleto(string $caminho, string $siteUrl): string
{
    $jaCompleto = preg_match('~^https?://~', $caminho) === 1;
    if ($caminho === '' || $siteUrl === '' || $jaCompleto) {
        return $caminho;
    }

    // As imagens do painel já trazem a pasta do site, que também está no endereço
    $semPasta = str_starts_with($caminho, SITE_BASE) ? substr($caminho, strlen(SITE_BASE)) : $caminho;

    return $siteUrl . '/' . ltrim($semPasta, '/');
}

/**
 * O SEO de uma página de Páginas, no painel, com o de um item por cima, como um projeto. Esconder vale se um
 * dos dois pedir. Quem junta é cms/nucleo/Paginas.php.
 *
 * @param array<string, mixed> $proprio
 * @return array<string, mixed> os campos seo_, sempre presentes
 */
function seoDaPagina(string $modulo, array $proprio = []): array
{
    if (function_exists('cmsSeo')) {
        return cmsSeo($modulo, $proprio);
    }

    // Sem o painel, só o que o item trouxer
    $vazio = ['seo_titulo' => '', 'seo_descricao' => '', 'seo_social_titulo' => '', 'seo_social_descricao' => '',
        'seo_canonico' => '', 'seo_imagem' => null, 'seo_esconder' => false, 'seo_nao_seguir' => false];
    $preenchidos = static fn (array $campos): array => array_filter(
        array_intersect_key($campos, $vazio),
        static fn (mixed $valor): bool => is_string($valor) && $valor !== '',
    );

    return array_merge($vazio, $preenchidos($proprio));
}

/**
 * Os trechos de código de Integrações, já com o nonce, e a regra de segurança (CSP) que aceita os scripts deles.
 * Sem trechos, vem tudo vazio, e vale a regra do .htaccess. O header.php chama uma vez por página.
 *
 * @return array{head: string, fim: string, nonce: string}
 */
function trechosDaPagina(string $doHead, string $doFim): array
{
    if (headers_sent()) { // tarde demais para mandar a regra: sem ela, os scripts dos trechos seriam bloqueados
        return trechosDeCodigo('', '', '');
    }
    $trechos = trechosDeCodigo($doHead, $doFim, base64_encode(random_bytes(18)));
    if ($trechos['nonce'] !== '') {
        header('Content-Security-Policy: ' . regraDeSeguranca($trechos['nonce']));
    }

    return $trechos;
}

/**
 * Põe o nonce em cada <script> dos trechos. O nonce vem junto, para os <script> do próprio site:
 * no header.php e no footer.php, cada um leva 'nonce' => $trechos['nonce'] ?: null.
 *
 * @return array{head: string, fim: string, nonce: string}
 */
function trechosDeCodigo(string $doHead, string $doFim, string $nonce): array
{
    if (trim($doHead . $doFim) === '') {
        return ['head' => '', 'fim' => '', 'nonce' => ''];
    }
    $comNonce = static fn (string $html): string => (string) preg_replace(
        '/<script\b(?![^>]*\bnonce=)/i',
        '<script nonce="' . $nonce . '"',
        $html,
    );

    return ['head' => $comNonce($doHead), 'fim' => $comNonce($doFim), 'nonce' => $nonce];
}

/**
 * A regra de segurança das páginas com trechos de código. Scripts só com o nonce ou carregados por um script com
 * ele ('strict-dynamic'): um <script> enfiado na página por um ataque continua bloqueado. O 'self' e o https:
 * só valem em navegadores antigos, que não conhecem o 'strict-dynamic'. O resto fica aberto para os serviços
 * dos trechos, como um chat, carregarem imagens, estilos e conexões.
 */
function regraDeSeguranca(string $nonce): string
{
    return implode('; ', [
        "default-src 'self'",
        "script-src 'nonce-$nonce' 'strict-dynamic' 'self' https:",
        "style-src 'self' 'unsafe-inline' https:",
        "img-src 'self' data: https:",
        "font-src 'self' data: https:",
        "connect-src 'self' https: wss:",
        "frame-src 'self' https:",
        "media-src 'self' https:",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'self'",
    ]);
}
