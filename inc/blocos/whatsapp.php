<?php
// Botão fixo no canto da tela. Já está no footer.php.
// Só aparece com 'whatsapp' preenchido em inc/site.php ou no painel.
// Para um link comum no meio da página: bloco('whatsapp', ['fixo' => false, 'texto' => 'Fale conosco']);
// Opcional: 'mensagem', o texto que já vai escrito na conversa.

$numero = numeroCompleto((string) ($dados['numero'] ?? $site['whatsapp']));
if ($numero === '') {
    return;
}
$fixo = $dados['fixo'] ?? true;
$texto = $dados['texto'] ?? 'Conversar pelo WhatsApp';
$mensagem = $dados['mensagem'] ?? $site['whatsapp_mensagem'];

$conversa = "https://wa.me/$numero";
if ($mensagem !== '') {
    $conversa .= '?text=' . rawurlencode($mensagem);
}
?>
<a class="<?= $fixo ? 'whatsapp-fixo' : 'whatsapp-link' ?>" <?= linkPara($conversa) ?>>
    <?= icone('whatsapp') ?>
    <span <?= atributos(['class' => $fixo ? 'visually-hidden' : null]) ?>><?= e($texto) ?></span>
</a>
