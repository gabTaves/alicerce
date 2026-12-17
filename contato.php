<?php
require_once __DIR__ . '/inc/sessao.php';

// A sessão guarda o token, a hora em que o formulário foi aberto e, se der erro, o que foi digitado
abrirSessao();
$_SESSION['form_token'] = $_SESSION['form_token'] ?? bin2hex(random_bytes(16));
$_SESSION['form_hora'] = time();
$valores = $_SESSION['form_valores'] ?? [];
$erros = $_SESSION['form_erros'] ?? [];
unset($_SESSION['form_valores'], $_SESSION['form_erros']);

// O mail/mail-contato.php volta para cá com ?retorno= e uma destas respostas
$mensagens = [
    'ok' => ['success', 'Mensagem enviada. Obrigado pelo contato!'],
    'campos' => ['warning', 'Confira os campos e tente de novo.'],
    'rapido' => ['warning', 'A mensagem ainda não foi enviada. Confira os dados e clique em Enviar de novo.'],
    'sessao' => ['warning', 'O formulário expirou. Confira os dados e envie de novo.'],
    'limite' => ['warning', 'Você já enviou várias mensagens. Tente de novo mais tarde.'],
    'envio' => ['danger', 'Não foi possível enviar agora. Tente de novo mais tarde.'],
];
$retorno = $_GET['retorno'] ?? '';
[$corDoAviso, $aviso] = is_string($retorno) ? ($mensagens[$retorno] ?? ['', '']) : ['', ''];

$titulo = 'Contato';
$descricao = '';
include 'header.php';
?>

<main class="contato" id="conteudo">
    <div class="container py-5">
        <h1>Contato</h1>
        <div class="mb-4">
            <?php bloco('contato'); ?>
            <?php bloco('redes'); ?>
            <?php bloco('mapa'); ?>
        </div>

    <?php if ($aviso): ?>
        <div class="alert alert-<?= e($corDoAviso) ?>" role="alert"><?= e($aviso) ?></div>
    <?php endif; ?>
        <form action="<?= e(url('mail/mail-contato.php')) ?>" method="post">
            <input type="hidden" name="token" value="<?= e($_SESSION['form_token']) ?>">
            <!-- Armadilha para robôs: pessoas não veem este campo -->
            <div class="visually-hidden" aria-hidden="true">
                <label for="assunto_extra">Não preencha</label>
                <input type="text" id="assunto_extra" name="assunto_extra" tabindex="-1" autocomplete="off">
            </div>
            <?php
            bloco('campo', [
                'nome' => 'nome',
                'rotulo' => 'Nome',
                'valor' => $valores['nome'] ?? '',
                'erro' => $erros['nome'] ?? '',
                'atributos' => ['maxlength' => 100, 'autocomplete' => 'name', 'required' => true],
            ]);
            bloco('campo', [
                'nome' => 'email',
                'rotulo' => 'E-mail',
                'valor' => $valores['email'] ?? '',
                'erro' => $erros['email'] ?? '',
                'atributos' => ['type' => 'email', 'maxlength' => 150, 'autocomplete' => 'email', 'required' => true],
            ]);
            bloco('campo', [
                'nome' => 'telefone',
                'rotulo' => 'Telefone (opcional)',
                'valor' => $valores['telefone'] ?? '',
                'atributos' => ['type' => 'tel', 'maxlength' => 30, 'autocomplete' => 'tel'],
            ]);
            bloco('campo', [
                'nome' => 'mensagem',
                'rotulo' => 'Mensagem',
                'valor' => $valores['mensagem'] ?? '',
                'erro' => $erros['mensagem'] ?? '',
                'linhas' => 5,
                'atributos' => ['maxlength' => 5000, 'required' => true],
            ]);
            ?>
            <p class="small">
                Usamos seus dados só para responder a este contato.
                Veja a <a class="text-decoration-underline" href="<?= e(url('privacidade')) ?>">política de privacidade</a>.
            </p>
            <button class="btn btn-primary" type="submit">Enviar</button>
        </form>
    </div>
</main>

<?php include 'footer.php'; ?>
