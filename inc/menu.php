<ul class="header-menu">
<?php foreach ($menu as $pagina => [$link, $texto]): ?>
    <?php
    $atual = $pagina === $paginaAtual;
    $classeDaPagina = 'nav-' . str_replace(['/', '#'], '-', $pagina);
    ?>
    <li class="<?= e(classes(['header-menu-item', $classeDaPagina, 'pag-ativa' => $atual])) ?>">
        <a <?= atributos([
            'class' => 'header-menu-link',
            'href' => url($link),
            'aria-current' => $atual ? 'page' : null,
        ]) ?>><?= e($texto) ?></a>
    </li>
<?php endforeach; ?>
</ul>
