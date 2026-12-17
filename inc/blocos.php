<?php

declare(strict_types=1);

/**
 * Mostra um bloco de inc/blocos/. Ex.: bloco('mapa') ou bloco('banner', ['itens' => [...]]).
 *
 * Dentro do bloco, $dados é o que a página passou e $site vem de inc/site.php.
 * Sem dados, o bloco mostra o que está no módulo de mesmo nome do painel, se ele estiver instalado.
 */
function bloco(string $nome, array $dados = []): void
{
    $arquivo = __DIR__ . '/blocos/' . basename($nome) . '.php';
    if (!is_file($arquivo)) {
        trigger_error("O bloco '$nome' não existe em inc/blocos/", E_USER_WARNING);

        return;
    }
    echo comMarca($nome, $dados, htmlDoBloco($arquivo, $dados));
}

/** Uma função à parte para as variáveis do bloco não se misturarem com as de bloco(). */
function htmlDoBloco(string $arquivo, array $dados): string
{
    global $site;
    ob_start();
    include $arquivo;

    return (string) ob_get_clean();
}

/** Avisa quem está criando a página que o bloco precisa de uma biblioteca. */
function precisaDe(string $biblioteca, string $bloco): void
{
    global $usa;
    if (!in_array($biblioteca, $usa ?? [], true)) {
        trigger_error("Bloco $bloco: acrescente '$biblioteca' em \$usa, antes do header", E_USER_WARNING);
    }
}

/** Diz se hoje está entre 'de' e 'ate' (AAAA-MM-DD, os dois opcionais e incluídos). */
function noPeriodo(array $item): bool
{
    $hoje = date('Y-m-d');
    $comecou = empty($item['de']) || $item['de'] <= $hoje;
    $terminou = !empty($item['ate']) && $item['ate'] < $hoje;

    return $comecou && !$terminou;
}
