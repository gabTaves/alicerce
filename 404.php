<?php
http_response_code(404);
$titulo = 'Página não encontrada';
$descricao = '';
$paginaDeErro = true; // sem canonical e fora dos buscadores
include 'header.php';
?>

<main class="erro-404" id="conteudo">
    <div class="container py-5 text-center">
        <h1>Página não encontrada</h1>
        <p>O endereço pode ter mudado ou não existe mais.</p>
        <a class="btn btn-primary" href="<?= e(url()) ?>">Voltar para o início</a>
    </div>
</main>

<?php include 'footer.php'; ?>
