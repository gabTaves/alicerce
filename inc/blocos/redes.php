<?php
// Links das redes sociais, com os endereços de 'redes' em inc/site.php ou do painel: bloco('redes');
// O ícone é escolhido pelo endereço. Para outra rede, ponha o .svg em inc/icones/ e acrescente na lista.
$conhecidas = [
    'instagram.com' => ['instagram', 'Instagram'],
    'facebook.com' => ['facebook-f', 'Facebook'],
    'youtube.com' => ['youtube', 'YouTube'],
    'linkedin.com' => ['linkedin-in', 'LinkedIn'],
    'tiktok.com' => ['tiktok', 'TikTok'],
    'twitter.com' => ['x-twitter', 'X'],
    'x.com' => ['x-twitter', 'X'],
    'pinterest.com' => ['pinterest-p', 'Pinterest'],
    'threads.net' => ['threads', 'Threads'],
    'threads.com' => ['threads', 'Threads'],
];
$links = $dados['links'] ?? $site['redes'];
if (!$links) {
    return;
}
?>
<ul class="redes">
<?php foreach ($links as $link): ?>
    <?php
    $dominio = strtolower((string) parse_url($link, PHP_URL_HOST));
    $dominio = (string) preg_replace('~^(www|m|br)\.~', '', $dominio);
    [$icone, $nome] = $conhecidas[$dominio] ?? ['', $dominio];
    ?>
    <li>
        <a <?= linkPara($link) ?>>
        <?php if ($icone): ?>
            <?= icone($icone) ?>
            <span class="visually-hidden"><?= e($nome) ?></span>
        <?php else: ?>
            <?= e($nome) ?>
        <?php endif; ?>
        </a>
    </li>
<?php endforeach; ?>
</ul>
