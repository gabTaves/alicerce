<?php
// Telefones, e-mail, endereço e horário de inc/site.php ou do painel: bloco('contato');
// O que estiver vazio não aparece. O WhatsApp e as redes têm blocos próprios.
$telefones = array_filter([$site['telefone'], $site['telefone2']]);
$email = $site['email'];
$endereco = implode(', ', array_filter($site['endereco']));
$horario = $site['horario'];
if (!$telefones && !$email && !$endereco && !$horario) {
    return;
}
?>
<ul class="dados-contato">
<?php foreach ($telefones as $telefone): ?>
    <li><a href="<?= e(linkDeTelefone($telefone)) ?>"><?= e($telefone) ?></a></li>
<?php endforeach; ?>
<?php if ($email): ?>
    <li><a href="mailto:<?= e($email) ?>"><?= e($email) ?></a></li>
<?php endif; ?>
<?php if ($endereco): ?>
    <li><?= e($endereco) ?></li>
<?php endif; ?>
<?php if ($horario): ?>
    <li><?= linhas($horario) ?></li>
<?php endif; ?>
</ul>
