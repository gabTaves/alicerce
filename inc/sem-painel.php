<?php

declare(strict_types=1);

// As funções da ponte com o painel (cms/alicerce.php), para um site sem ele: vale só o que está em inc/site.php e
// nas páginas. As duas listas de funções são iguais, e o npm test confere.
//
// Um site com a pasta cms/ e sem a ponte tem um Green Panel de antes da 0.21.0: o aviso pede para atualizar.

if (is_file(dirname(__DIR__) . '/cms/site.php')) {
    trigger_error('O Green Panel deste site é anterior à 0.21.0, sem a ponte cms/alicerce.php: rode o npm run '
        . 'painel do Alicerce. Até lá, o site não mostra o conteúdo do painel.', E_USER_WARNING);
}

function enderecoDoEnv(): string
{
    return '';
}

/** @return list<array<string, mixed>> */
function doPainel(string $modulo): array
{
    return [];
}

/**
 * @param array<string, mixed> $site
 * @return array<string, mixed>
 */
function comPainel(array $site): array
{
    return $site;
}

function naPrevia(): bool
{
    return false;
}

function marca(string $modulo, string $campos, int|string|null $item = null): string
{
    return '';
}

/** @param array<string, mixed> $dados */
function comMarca(string $bloco, array $dados, string $html): string
{
    return $html;
}

/** @return array{icones: list<array<string, string>>, imagem: string|null, nome: string} */
function identidadeDoPainel(): array
{
    return ['icones' => [], 'imagem' => null, 'nome' => ''];
}
