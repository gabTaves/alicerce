<?php

declare(strict_types=1);

// O ícone do site e a imagem de compartilhamento: os publicados na Identidade do site, no painel, ou os arquivos
// do site (favicon.ico, img/favicon.svg e o 'imagem' de inc/site.php).

/**
 * Para o header.php. 'icones' são os <link> do ícone, prontos para atributos(); 'imagem' é a de compartilhar,
 * quando o painel tem uma; 'nome' é o nome curto embaixo do ícone, na tela do celular.
 *
 * @param array<string, mixed>|null $doPainel o que cmsIdentidade() devolve. Sem o painel, null
 * @return array{icones: list<array<string, string>>, imagem: string|null, nome: string}
 */
function identidadeDoSite(?array $doPainel): array
{
    $favicon = $doPainel['favicon'] ?? '';
    $icones = $favicon === '' ? iconesDoSite() : iconesDoPainel($favicon, $doPainel['icones']);

    return [
        'icones' => $icones,
        'imagem' => $doPainel['imagem']['src'] ?? null,
        'nome' => $doPainel['nome'] ?? '',
    ];
}

/** @return list<array<string, string>> os arquivos que vêm com o site */
function iconesDoSite(): array
{
    return [
        ['rel' => 'icon', 'href' => url('favicon.ico'), 'sizes' => '32x32'],
        ['rel' => 'icon', 'href' => url('img/favicon.svg'), 'type' => 'image/svg+xml'],
    ];
}

/**
 * O .ico para a aba, o de 192 para o Android e o de 180 para o iPhone. O de 512 fica pronto em uploads/identidade/
 * para quem quiser um manifest.
 *
 * @param array<int, string> $tamanhos tamanho => endereço
 * @return list<array<string, string>>
 */
function iconesDoPainel(string $favicon, array $tamanhos): array
{
    return [
        ['rel' => 'icon', 'href' => $favicon, 'sizes' => '32x32'],
        ['rel' => 'icon', 'href' => $tamanhos[192], 'sizes' => '192x192', 'type' => 'image/png'],
        ['rel' => 'apple-touch-icon', 'href' => $tamanhos[180]],
    ];
}

/** O que cmsIdentidade() devolve, ou null sem o painel. */
function identidadeDoPainel(): ?array
{
    return function_exists('cmsIdentidade') ? cmsIdentidade() : null;
}
