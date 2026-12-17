    <footer class="footer">
    </footer>

<?php bloco('whatsapp'); ?>

<?php
// Com trechos de código em Integrações, cada script precisa do nonce da página (veja trechosDaPagina())
$scripts = ['assets/vendor.min.js', ...arquivosDasBibliotecas($usa, 'js'), 'js/main.min.js'];
?>
<?php foreach ($scripts as $script): ?>
    <script <?= atributos(['src' => arquivo($script), 'nonce' => $trechos['nonce'] ?: null]) ?>></script>
<?php endforeach; ?>
<?php if ($trechos['fim'] !== ''): ?>
    <?= $trechos['fim'] ?>

<?php endif; ?>
</body>
</html>
