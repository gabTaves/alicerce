<?php
// Modelo simples para um site só com formulário de contato e mapa. Revise com o cliente antes de publicar,
// principalmente se o site usar Google Analytics, pixels de anúncio ou sistema de reservas.
$titulo = 'Política de privacidade';
$descricao = '';
include 'header.php';

$email = $site['email'];
$temMapa = mapaDoSite($site) !== null;
?>

<main class="privacidade" id="conteudo">
    <div class="container py-5">
        <h1>Política de privacidade</h1>

        <h2 class="h4 mt-4">Que dados recebemos</h2>
        <p>
            Quando você usa o formulário de contato, recebemos seu nome, e-mail, telefone (se informado) e a mensagem.
        </p>

        <h2 class="h4 mt-4">Para que usamos</h2>
        <p>Só para responder ao seu contato. A mensagem chega ao nosso e-mail e não é usada para outros fins.</p>

        <h2 class="h4 mt-4">Proteção contra abuso</h2>
        <p>
            Para evitar spam, o site guarda por tempo limitado um código gerado a partir do seu endereço IP e usa um
            cookie de sessão no formulário, que some ao fechar o navegador.
        </p>

    <?php if ($temMapa): ?>
        <h2 class="h4 mt-4">Mapa do Google</h2>
        <p>
            O mapa do site é do Google. Quando ele aparece na sua tela, o Google recebe dados como o seu endereço IP e
            pode usar cookies. Veja a
            <a class="text-decoration-underline" <?= linkPara('https://policies.google.com/privacy?hl=pt-BR') ?>>
                política de privacidade do Google</a>.
        </p>
    <?php endif; ?>

        <h2 class="h4 mt-4">Seus direitos</h2>
        <p>
            Pela Lei Geral de Proteção de Dados (Lei 13.709/2018), você pode pedir acesso, correção ou exclusão dos
            seus dados
        <?php if ($email): ?>
            pelo e-mail <a class="text-decoration-underline" href="mailto:<?= e($email) ?>"><?= e($email) ?></a>.
        <?php else: ?>
            pelo <a class="text-decoration-underline" href="<?= e(url('contato')) ?>">formulário de contato</a>.
        <?php endif; ?>
        </p>
    </div>
</main>

<?php include 'footer.php'; ?>
