<?php

declare(strict_types=1);

// O lugar mostrado pelo bloco 'mapa'.
// No painel, o cliente pode colar qualquer link do Google Maps. Sem ele, vale um endereço ou o código de
// "Incorporar um mapa".

/**
 * O lugar do painel ou, sem ele, o de inc/site.php. Null quando nenhum está preenchido.
 *
 * @return array{nome: string, abrir: string, incorporar: string}|null
 */
function mapaDoSite(array $site): ?array
{
    $doPainel = doPainel('mapa')[0]['busca'] ?? null;
    if ($doPainel) {
        return $doPainel;
    }

    return lugarDoMapa($site['mapa'] ?: implode(', ', array_filter($site['endereco'])));
}

/**
 * Lê um endereço ou o código de "Incorporar um mapa".
 *
 * @return array{nome: string, abrir: string, incorporar: string}|null
 */
function lugarDoMapa(string $texto): ?array
{
    $texto = html_entity_decode(trim($texto));
    if ($texto === '') {
        return null;
    }
    if (preg_match('~https://www\.google\.com/maps/embed\?[^\s"\'<>]+~', $texto, $achado)) {
        return lugarDoCodigo($achado[0]);
    }
    if (str_contains($texto, '://')) {
        trigger_error('Mapa: este link não serve. Use o código de "Incorporar um mapa" do Google Maps', E_USER_WARNING);

        return null;
    }

    return [
        'nome' => $texto,
        'abrir' => buscaNoMapa($texto),
        'incorporar' => 'https://www.google.com/maps?' . http_build_query(['q' => $texto, 'output' => 'embed']),
    ];
}

/**
 * O código do Google guarda cada informação depois de um sinal: !2s é o nome, !2d a longitude e !3d a latitude.
 *
 * @return array{nome: string, abrir: string, incorporar: string}
 */
function lugarDoCodigo(string $link): array
{
    $nome = preg_match('/!2s([^!]+)!5e/', $link, $achado) ? urldecode($achado[1]) : '';
    $ponto = preg_match('/!2d(-?[\d.]+)!3d(-?[\d.]+)/', $link, $achado) ? "$achado[2],$achado[1]" : '';
    $abrir = buscaNoMapa($nome ?: $ponto);
    if ($nome && $ponto) {
        // Procura o nome só naquela região: pode haver outro lugar igual em outra cidade
        $abrir = 'https://www.google.com/maps/search/' . rawurlencode($nome) . "/@$ponto,17z";
    }

    return ['nome' => $nome, 'abrir' => $abrir, 'incorporar' => $link];
}

/** O link que abre o Google Maps. */
function buscaNoMapa(string $busca): string
{
    return 'https://www.google.com/maps/search/?api=1&query=' . rawurlencode($busca);
}
