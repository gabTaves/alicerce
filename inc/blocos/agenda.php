<?php
// Próximos eventos, em ordem de data. Cada um sai sozinho no dia seguinte ao fim.
//
// Com o painel instalado, basta bloco('agenda'). Sem ele, ou para eventos fixos:
// bloco('agenda', ['itens' => [
//     [
//         'titulo' => 'Festival de inverno',
//         'data' => '2027-07-12', // AAAA-MM-DD
//         'data_fim' => '2027-07-15', // só se durar mais de um dia
//         'hora' => '20:30',
//     ],
// ]]);
// A data e a hora aparecem por extenso. Para outro texto, use 'quando' => 'Todo sábado de julho'.
// Opcionais no evento: 'data_fim', 'hora', 'local', 'texto', 'imagem', 'link' e 'botao'.
// Opcional no bloco: 'titulo' (padrão Agenda; vazio, sem título).

if (isset($dados['itens'])) {
    $aindaNaoPassou = static function (array $evento): bool {
        return noPeriodo(['ate' => ($evento['data_fim'] ?? '') ?: ($evento['data'] ?? '')]);
    };
    $eventos = array_filter($dados['itens'], $aindaNaoPassou);
    usort($eventos, static fn (array $a, array $b): int => strcmp($a['data'] ?? '', $b['data'] ?? ''));
} else {
    $eventos = doPainel('agenda');
}
if (!$eventos) {
    return;
}
$titulo = $dados['titulo'] ?? 'Agenda';
$tag = $titulo === '' ? 'h2' : 'h3'; // o título do evento vem um nível abaixo do título do bloco
$tamanhoDaFoto = '(min-width: 992px) 400px, (min-width: 576px) 50vw, 100vw';
?>
<section class="agenda">
<?php if ($titulo !== ''): ?>
    <h2><?= e($titulo) ?></h2>
<?php endif; ?>
    <ul class="agenda-eventos">
    <?php foreach ($eventos as $evento): ?>
        <?php
        $data = $evento['data'] ?? '';
        $hora = $evento['hora'] ?? '';
        $quando = quandoAcontece($evento);
        $botao = ($evento['botao'] ?? '') ?: 'Saiba mais';
        ?>
        <li>
            <?= foto($evento['imagem'] ?? null, '', $tamanhoDaFoto, atributos: ['class' => 'agenda-foto']) ?>
            <p class="agenda-quando">
            <?php if ($data): ?>
                <time datetime="<?= e($hora ? "{$data}T$hora" : $data) ?>"><?= e($quando) ?></time>
            <?php else: ?>
                <?= e($quando) ?>
            <?php endif; ?>
            </p>
            <<?= $tag ?> class="h4"><?= e($evento['titulo']) ?></<?= $tag ?>>
        <?php if (!empty($evento['local'])): ?>
            <p class="agenda-local"><?= e($evento['local']) ?></p>
        <?php endif; ?>
        <?php if (!empty($evento['texto'])): ?>
            <p><?= linhas($evento['texto']) ?></p>
        <?php endif; ?>
        <?php if (!empty($evento['link'])): ?>
            <a class="btn btn-outline-primary" <?= linkPara($evento['link']) ?>>
                <?= e($botao) ?><span class="visually-hidden">: <?= e($evento['titulo']) ?></span>
            </a>
        <?php endif; ?>
        </li>
    <?php endforeach; ?>
    </ul>
</section>
