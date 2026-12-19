<?php

declare(strict_types=1);

// O ícone do site e a imagem de compartilhamento: os publicados na Identidade do site, no painel, ou os arquivos
// do site (favicon.ico, img/favicon.svg e o 'imagem' de inc/site.php).

/**
 * Para o header.php. 'icones' são os <link> do ícone, prontos para atributos(); 'imagem' é a de compartilhar,
 * quando o painel tem uma; 'nome' é o nome curto embaixo do ícone, na tela do celular.
 *
 * @param array{icones: list<array<string, string>>, imagem: string|null, nome: string} $doPainel o que
 *        identidadeDoPainel() devolve, da ponte com o painel ou de inc/sem-painel.php
 * @return array{icones: list<array<string, string>>, imagem: string|null, nome: string}
 */
function identidadeDoSite(array $doPainel): array
{
    return [
        'icones' => $doPainel['icones'] ?: iconesDoSite(),
        'imagem' => $doPainel['imagem'],
        'nome' => $doPainel['nome'],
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
