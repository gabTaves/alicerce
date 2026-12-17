<?php
// Demonstração dos blocos. Fica só no Alicerce: o "npm run novo" não copia.
$titulo = 'Blocos';
$descricao = 'Demonstração dos blocos do Alicerce';
$usa = ['swiper', 'glightbox'];
$foraDosBuscadores = true;
include 'header.php';

// Dados de exemplo. Num site, vêm de inc/site.php ou do painel.
$site['telefone'] = '(24) 3333-0000';
$site['email'] = 'contato@exemplo.com';
$site['horario'] = 'Todos os dias, das 8h às 20h';
$site['whatsapp'] = '24 99999-0000';
$site['redes'] = [
    'https://www.instagram.com/exemplo',
    'https://www.facebook.com/exemplo',
    'https://www.youtube.com/@exemplo',
];
$site['endereco'] = ['rua' => 'Rua da Imperatriz, 220', 'cidade' => 'Petrópolis', 'uf' => 'RJ', 'cep' => ''];

$banners = [
    [
        'imagem' => 'img/exemplo.jpg',
        'titulo' => 'Banner de topo',
        'texto' => 'Com dois itens ou mais, vira carrossel.',
        'botao' => 'Contato',
        'link' => 'contato',
    ],
    ['imagem' => 'img/exemplo.jpg', 'titulo' => 'Segundo item'],
    ['imagem' => 'img/exemplo.jpg', 'alt' => 'Banner só de imagem', 'link' => 'contato'],
    ['imagem' => 'img/exemplo.jpg', 'titulo' => 'Item vencido, não aparece', 'ate' => '2020-01-01'],
];

$album = [
    'titulo' => 'Galeria',
    'texto' => 'Clique para ampliar.',
    'fotos' => [
        ['imagem' => 'img/exemplo.jpg', 'legenda' => 'Com legenda'],
        ['imagem' => 'img/exemplo.jpg'],
        ['imagem' => 'img/exemplo.jpg'],
    ],
];

$eventos = [
    [
        'titulo' => 'Festival de inverno',
        'data' => '2030-07-12',
        'data_fim' => '2030-07-15',
        'hora' => '20:30',
        'local' => 'Praça central',
        'texto' => 'Sai do ar sozinho no dia seguinte ao fim.',
        'imagem' => 'img/exemplo.jpg',
        'link' => 'contato',
    ],
    ['titulo' => 'Evento vencido, não aparece', 'data' => '2020-01-01'],
];

$popup = [
    'id' => 'exemplo',
    'automatico' => false,
    'imagem' => 'img/exemplo.jpg',
    'titulo' => 'Pop-up',
    'texto' => 'Fecha no X, clicando fora ou com a tecla Esc.',
    'botao' => 'Contato',
    'link' => 'contato',
];
?>

<main class="blocos" id="conteudo">
    <?php bloco('banner', ['principal' => true, 'itens' => $banners]); ?>

    <div class="container py-5">
        <?php bloco('galeria', ['itens' => [$album]]); ?>

        <?php bloco('agenda', ['itens' => $eventos]); ?>

        <h2>Contato</h2>
        <?php bloco('contato'); ?>

        <h2 class="mt-5">Redes sociais</h2>
        <?php bloco('redes'); ?>

        <h2 class="mt-5">WhatsApp</h2>
        <p>O botão fixo está no canto da tela. Este é o link comum:</p>
        <?php bloco('whatsapp', ['fixo' => false, 'texto' => 'Fale conosco', 'mensagem' => 'Olá! Vim pelo site.']); ?>

        <h2 class="mt-5">Mapa</h2>
        <?php bloco('mapa'); ?>

        <h2 class="mt-5">Pop-up</h2>
        <button class="btn btn-primary" type="button" data-popup-abrir="exemplo">Abrir o pop-up</button>
    </div>

    <?php bloco('popup', $popup); ?>
</main>

<?php include 'footer.php'; ?>
