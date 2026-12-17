<?php
// Mapa do Google, sempre visível. Só carrega quando a pessoa rola a página até perto dele.
//
// bloco('mapa') mostra o lugar do painel, se preenchido, ou o 'mapa' ou 'endereco' de inc/site.php.
// Outro lugar: bloco('mapa', ['lugar' => 'Praça da Liberdade, Petrópolis - RJ']);
// O 'lugar' também pode ser o código de "Incorporar um mapa" do Google Maps.
// Opcional: 'texto', com as dicas de como chegar.

if (isset($dados['lugar'])) {
    $lugar = lugarDoMapa($dados['lugar']);
    $comoChegar = $dados['texto'] ?? '';
} else {
    $lugar = mapaDoSite($site);
    $comoChegar = $dados['texto'] ?? doPainel('mapa')[0]['texto'] ?? '';
}
if (!$lugar) {
    return;
}
?>
<div class="mapa">
    <iframe <?= atributos([
        'src' => $lugar['incorporar'],
        'title' => implode(': ', array_filter(['Mapa', $lugar['nome']])),
        'loading' => 'lazy',
        'referrerpolicy' => 'strict-origin-when-cross-origin',
        'allowfullscreen' => true,
    ]) ?>></iframe>
<?php if ($lugar['nome'] !== ''): ?>
    <p class="mapa-endereco"><?= e($lugar['nome']) ?></p>
<?php endif; ?>
<?php if ($comoChegar !== ''): ?>
    <p><?= linhas($comoChegar) ?></p>
<?php endif; ?>
    <a class="btn btn-outline-primary" <?= linkPara($lugar['abrir']) ?>>Abrir no Google Maps</a>
</div>
