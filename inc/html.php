<?php

declare(strict_types=1);

// Funções para montar o HTML das páginas e dos blocos.
// e(), linhas(), atributos(), numeroCompleto() e linkDeTelefone() existem iguais no Green Panel.
// No Alicerce, o "npm run testar:painel" confere.

/** Escapa um texto para mostrar no HTML. */
function e(string|int|float|null $texto): string
{
    return htmlspecialchars((string) $texto, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/** Escapa e mantém as quebras de linha. */
function linhas(?string $texto): string
{
    return nl2br(e($texto));
}

/**
 * Atributos de uma tag, já escapados. Com null ou false, o atributo não aparece. Com true, aparece só o nome.
 *
 * <a <?= atributos(['href' => $link, 'aria-current' => $atual ? 'page' : null]) ?>>
 *
 * @param array<string, string|int|bool|null> $lista
 */
function atributos(array $lista): string
{
    $partes = [];
    foreach ($lista as $nome => $valor) {
        if ($valor === null || $valor === false) {
            continue;
        }
        $partes[] = $valor === true ? $nome : $nome . '="' . e($valor) . '"';
    }

    return implode(' ', $partes);
}

/** Junta as classes que valem. Ex.: classes(['banner', 'swiper' => $carrossel]) */
function classes(array $lista): string
{
    $valem = [];
    foreach ($lista as $classe => $vale) {
        if (is_int($classe)) {
            $valem[] = $vale; // sem condição: aparece sempre
        } elseif ($vale) {
            $valem[] = $classe;
        }
    }

    return implode(' ', $valem);
}

/**
 * Endereço que funciona em qualquer página, inclusive em subpastas.
 * Ex.: url('contato'), ou url('') para a página inicial.
 */
function url(string $caminho = ''): string
{
    $jaCompleto = preg_match('~^([a-z][a-z0-9+.-]*:|/|#)~i', $caminho) === 1; // outro site, tel:, mailto:, âncora
    if ($jaCompleto) {
        return $caminho;
    }

    return SITE_BASE . preg_replace('~^\./~', '', $caminho);
}

/** Endereço de um arquivo (imagem, CSS, JS) com a data dele, para o navegador baixar de novo quando mudar. */
function arquivo(string $caminho): string
{
    $data = @filemtime(dirname(__DIR__) . '/' . $caminho);

    return url($caminho) . ($data ? '?v=' . $data : '');
}

/** Atributos de um link: os de outros sites abrem em outra aba. Ex.: <a <?= linkPara('contato') ?>> */
function linkPara(string $destino): string
{
    $destino = trim($destino);
    // Só site, e-mail e telefone: um endereço como "javascript:" vira a página inicial
    if (preg_match('~^(?!https?:|mailto:|tel:)[a-z][a-z0-9+.-]*:~i', $destino)) {
        $destino = '';
    }
    $outroSite = preg_match('~^(https?:)?//~i', $destino) === 1;

    return atributos([
        'href' => url($destino),
        'target' => $outroSite ? '_blank' : null,
        'rel' => $outroSite ? 'noopener' : null,
    ]);
}

/** Ícone de inc/icones/ direto no HTML, na cor do texto. */
function icone(string $nome): string
{
    $svg = (string) @file_get_contents(__DIR__ . '/icones/' . basename($nome) . '.svg');

    return str_replace('<svg ', '<svg class="icone" aria-hidden="true" ', $svg);
}

/** Telefone só com números e o código do país, como o WhatsApp pede. Sem o código, é do Brasil. */
function numeroCompleto(string $telefone): string
{
    $numeros = (string) preg_replace('/\D/', '', $telefone);
    // Com DDD, um número do Brasil tem até 11: mais que isso, o país já veio junto, mesmo sem o +
    $temPais = str_starts_with(ltrim($telefone), '+') || strlen($numeros) > 11;
    if ($numeros === '' || $temPais) {
        return $numeros;
    }

    return '55' . ltrim($numeros, '0');
}


/** O href de um número para ligar. 0800, 4004, 190 e números sem DDD só funcionam discados como são. */
function linkDeTelefone(string $telefone): string
{
    $numeros = (string) preg_replace('/\D/', '', $telefone);
    $temMais = str_starts_with(ltrim($telefone), '+');
    $semDdd = strlen($numeros) < 10 || preg_match('/^0[3589]00/', $numeros) === 1;
    if ($semDdd && !$temMais) {
        return "tel:$numeros";
    }

    return 'tel:+' . numeroCompleto($telefone);
}
