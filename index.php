<?php
$titulo = '';
$descricao = '';
// $usa = ['swiper', 'glightbox'];
include 'header.php';
?>

<main class="home" id="conteudo">
    <!-- O título da página, para buscadores e leitores de tela. Se o layout tiver um h1 visível, apague este -->
    <h1 class="visually-hidden"><?= e($site['nome']) ?></h1>
</main>

<?php include 'footer.php'; ?>
