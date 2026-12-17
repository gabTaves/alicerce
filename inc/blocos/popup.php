<?php
// Janela que abre sozinha ao entrar na página. Sem título, texto nem botão, o link vale na imagem toda.
//
// Com o painel instalado, basta bloco('popup'). Sem ele, ou para um pop-up fixo:
// bloco('popup', [
//     'id' => 'natal-2026', // troque quando mudar o conteúdo, para quem já fechou ver de novo
//     'imagem' => 'img/natal.jpg',
//     'alt' => 'Ceia de Natal',
//     'link' => 'contato',
//     'dias' => 7, // depois de fechar, só volta passados esses dias. Com 0, uma vez por visita
// ]);
// Opcionais: 'titulo', 'texto', 'botao', 'atraso' (segundos, padrão 1), 'de' e 'ate' (AAAA-MM-DD).
// Para abrir só por clique: 'automatico' => false e, na página, <button type="button" data-popup-abrir="natal-2026">.

if (!$dados) {
    $dados = doPainel('popup')[0] ?? [];
    if ($dados) {
        $dados['id'] = 'painel-' . md5((string) json_encode($dados)); // mudou, aparece de novo
    }
}
if (!$dados || !noPeriodo($dados)) {
    return;
}
$dados += ['id' => 'popup', 'automatico' => true, 'atraso' => 1, 'dias' => 7, 'imagem' => null];
$dados += ['titulo' => '', 'texto' => '', 'botao' => '', 'link' => ''];

$id = preg_replace('/[^a-z0-9-]+/', '-', strtolower($dados['id']));
$alt = $dados['alt'] ?? $dados['titulo'];
$foto = foto($dados['imagem'], $alt, '(min-width: 576px) 500px, 90vw');
$soImagem = $foto && !$dados['titulo'] && !$dados['texto'] && !$dados['botao'];
$naPrevia = naPrevia(); // no painel, já aparece aberto
$abreSozinho = $dados['automatico'] && !$naPrevia;
?>
<dialog <?= atributos([
    'class' => classes(['popup', 'popup-previa' => $naPrevia]),
    'open' => $naPrevia,
    'id' => "popup-$id",
    'aria-label' => $dados['titulo'] ?: ($alt ?: 'Aviso'),
    'data-popup' => $abreSozinho ? 'automatico' : 'clique',
    'data-dias' => (int) $dados['dias'],
    'data-atraso' => (int) $dados['atraso'],
]) ?>>
    <form method="dialog"><button class="btn-close popup-fechar" aria-label="Fechar"></button></form>

<?php if ($soImagem && $dados['link']): ?>
    <a <?= linkPara($dados['link']) ?> <?= atributos([
        'aria-label' => $alt === '' ? 'Saiba mais' : null,
    ]) ?>><?= $foto ?></a>
<?php else: ?>
    <?= $foto ?>
<?php endif; ?>

<?php if (!$soImagem): ?>
    <div class="popup-texto">
    <?php if ($dados['titulo']): ?>
        <h2 class="h4"><?= e($dados['titulo']) ?></h2>
    <?php endif; ?>
    <?php if ($dados['texto']): ?>
        <p><?= linhas($dados['texto']) ?></p>
    <?php endif; ?>
    <?php if ($dados['link']): ?>
        <a class="btn btn-primary" <?= linkPara($dados['link']) ?>><?= e($dados['botao'] ?: 'Saiba mais') ?></a>
    <?php endif; ?>
    </div>
<?php endif; ?>
</dialog>
