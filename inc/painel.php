<?php

declare(strict_types=1);

// Liga o site ao Green Panel, quando a pasta cms/ existe. Sem ela, vale só o que está em inc/site.php e nas páginas.

if (is_file(dirname(__DIR__) . '/cms/site.php')) {
    require_once dirname(__DIR__) . '/cms/site.php';
}

/** O endereço do site, do CMS_URL do mail/.env, sem barra no fim. Sem painel ou sem preencher, vem vazio. */
function enderecoDoEnv(): string
{
    return class_exists('Cms\Config') ? rtrim(Cms\Config::ler('CMS_URL'), '/') : '';
}

/** Um bloco lê o módulo de mesmo nome. Estes leem outro: bloco => módulo. */
const MODULO_DO_BLOCO = [
    'redes' => 'contato',
    'whatsapp' => 'contato',
];

/** Dados que, passados pela página, valem no lugar dos do painel. Num bloco novo, use 'itens'. */
const DADOS_DA_PAGINA = ['itens', 'lugar', 'id', 'imagem'];

/** O que está publicado num módulo do painel. Sem painel, vem vazio. */
function doPainel(string $modulo): array
{
    return function_exists('cmsDados') ? cmsDados($modulo) : [];
}

/** Troca os contatos de inc/site.php pelos do painel, depois que alguém preencher lá. */
function comPainel(array $site): array
{
    $contato = doPainel('contato')[0] ?? null;
    if (!$contato) {
        return $site;
    }
    $texto = static fn (string $campo): string => (string) ($contato[$campo] ?? '');
    $redes = array_map($texto, ['instagram', 'facebook', 'youtube', 'tiktok', 'linkedin', 'vimeo']);
    $endereco = (string) preg_replace('/\s*\n\s*/', ', ', $texto('endereco'));

    return array_merge($site, [
        'email' => $texto('email'),
        'telefone' => $texto('telefone'),
        'telefone2' => $texto('telefone2'),
        'whatsapp' => $texto('whatsapp'),
        'whatsapp_mensagem' => $texto('mensagem'),
        'horario' => $texto('horario'),
        'endereco' => ['rua' => $endereco, 'cidade' => '', 'uf' => '', 'cep' => ''], // no painel, é um texto só
        'redes' => array_values(array_filter($redes)),
    ]);
}

/** Diz se a página está aberta na prévia do painel. */
function naPrevia(): bool
{
    return class_exists('Cms\Previa', false) && Cms\Previa::ativa();
}

/**
 * Na prévia, diz ao painel quais campos aparecem neste elemento, para ele destacar o que a pessoa está editando:
 *
 *   <h2<?= marca('agenda', 'titulo', $evento['id']) ?>>
 *
 * Aceita mais de um campo, separados por espaço. O número só existe nos módulos com vários itens.
 */
function marca(string $modulo, string $campos, int|string|null $item = null): string
{
    return naPrevia() ? Cms\Previa::marca($modulo, $campos, $item) : '';
}

/** Na prévia do painel, marca o bloco para ele mudar enquanto a pessoa digita. */
function comMarca(string $bloco, array $dados, string $html): string
{
    $modulo = MODULO_DO_BLOCO[$bloco] ?? $bloco;
    $usaDadosDaPagina = array_intersect(array_keys($dados), DADOS_DA_PAGINA) !== [];
    if (!naPrevia() || $usaDadosDaPagina || !Cms\Modulos::um($modulo)) {
        return $html;
    }

    return '<div data-cms="' . $modulo . '">' . $html . '</div>';
}
