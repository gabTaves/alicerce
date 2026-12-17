<?php

declare(strict_types=1);

// Recebe o formulário de contato.php e envia por SMTP. Os dados de acesso ficam no mail/.env.
// O caminho de um envio está em receberFormulario(), no começo; as outras funções são os passos dele.

use PHPMailer\PHPMailer\PHPMailer;

require_once __DIR__ . '/../inc/site.php';
require_once __DIR__ . '/../inc/sessao.php';
require_once __DIR__ . '/../inc/limite.php';

const TEMPO_MINIMO = 3; // segundos entre abrir a página e enviar

receberFormulario();

function receberFormulario(): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        irPara('../contato');
    }
    abrirSessao();
    $valores = valoresEnviados();

    $caiuNaArmadilha = enviado('assunto_extra', 200) !== '';
    if ($caiuNaArmadilha) {
        voltar('ok'); // é robô: finge que deu certo
    }
    if (!tokenConfere()) {
        voltar('sessao', $valores);
    }
    if (time() - $_SESSION['form_hora'] < TEMPO_MINIMO) {
        voltar('rapido', $valores);
    }
    $erros = errosDosCampos($valores);
    if ($erros) {
        voltar('campos', $valores, $erros);
    }
    $ip = $_SERVER['REMOTE_ADDR'] ?? '';
    if (!dentroDoLimite($ip)) {
        voltar('limite', $valores);
    }

    try {
        enviarEmail($valores);
    } catch (Throwable $erro) {
        error_log('mail-contato: ' . $erro->getMessage());
        devolverEnvio($ip);
        voltar('envio', $valores);
    }
    unset($_SESSION['form_hora']); // cada abertura da página vale um envio
    voltar('ok');
}

/** @return array<string, string> */
function valoresEnviados(): array
{
    return [
        'nome' => (string) preg_replace('/[\r\n]+/', ' ', enviado('nome', 100)),
        'email' => enviado('email', 150),
        'telefone' => enviado('telefone', 30),
        'mensagem' => enviado('mensagem', 5000),
    ];
}

/** Um campo do formulário, cortado no limite. Vazio quando não veio. */
function enviado(string $campo, int $limite): string
{
    $valor = $_POST[$campo] ?? '';

    return is_string($valor) ? mb_substr(trim($valor), 0, $limite) : '';
}

/** Confirma que o envio veio do nosso formulário, e não de outro site. */
function tokenConfere(): bool
{
    $token = $_SESSION['form_token'] ?? '';
    $abertoEm = $_SESSION['form_hora'] ?? 0;

    return $token && $abertoEm && hash_equals($token, enviado('token', 64));
}

/**
 * @param array<string, string> $valores
 * @return array<string, string> campo => aviso, só dos que têm erro
 */
function errosDosCampos(array $valores): array
{
    $erros = [];
    if ($valores['nome'] === '') {
        $erros['nome'] = 'Informe o seu nome.';
    }
    if (!filter_var($valores['email'], FILTER_VALIDATE_EMAIL)) {
        $erros['email'] = 'Informe um e-mail válido, como nome@exemplo.com.';
    }
    if ($valores['mensagem'] === '') {
        $erros['mensagem'] = 'Escreva a sua mensagem.';
    }

    return $erros;
}

/** @param array<string, string> $valores */
function enviarEmail(array $valores): void
{
    require __DIR__ . '/../vendor/autoload.php';
    $env = Dotenv\Dotenv::createImmutable(__DIR__);
    $env->load();
    $env->required(['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS', 'MAIL_FROM', 'MAIL_TO'])->notEmpty();

    $mail = new PHPMailer(true);
    $mail->isSMTP();
    $mail->CharSet = PHPMailer::CHARSET_UTF8;
    $mail->Host = doEnv('SMTP_HOST');
    $mail->Port = (int) doEnv('SMTP_PORT', '587');
    $mail->SMTPSecure = doEnv('SMTP_SECURE', PHPMailer::ENCRYPTION_STARTTLS);
    $mail->SMTPAuth = true;
    $mail->Username = doEnv('SMTP_USER');
    $mail->Password = doEnv('SMTP_PASS');
    $mail->Timeout = 15;

    $mail->setFrom(doEnv('MAIL_FROM'), doEnv('MAIL_FROM_NAME'));
    foreach (explode(',', doEnv('MAIL_TO')) as $destinatario) {
        $mail->addAddress(trim($destinatario));
    }
    $mail->addReplyTo($valores['email'], $valores['nome']);

    $mail->isHTML(true);
    $mail->Subject = 'Contato pelo site: ' . $valores['nome'];
    $mail->Body = '';
    $mail->AltBody = ''; // para quem lê e-mail só com texto
    $rotulos = ['nome' => 'Nome', 'email' => 'E-mail', 'telefone' => 'Telefone', 'mensagem' => 'Mensagem'];
    foreach ($rotulos as $campo => $rotulo) {
        $mail->Body .= "<p><b>$rotulo:</b> " . linhas($valores[$campo]) . '</p>';
        $mail->AltBody .= "$rotulo: {$valores[$campo]}\n";
    }
    $mail->send();
}

/** Vale o mail/.env ou, se o servidor já definir a variável, a do servidor. */
function doEnv(string $nome, string $padrao = ''): string
{
    return (string) ($_ENV[$nome] ?? $_SERVER[$nome] ?? $padrao);
}

/**
 * Volta para o formulário com uma das respostas de contato.php. Com erro, o que a pessoa digitou volta junto.
 *
 * @param array<string, string> $valores
 * @param array<string, string> $erros
 */
function voltar(string $resposta, array $valores = [], array $erros = []): void
{
    $_SESSION['form_erros'] = $erros;
    if ($valores) {
        $_SESSION['form_valores'] = $valores;
    }
    irPara("../contato?retorno=$resposta");
}

function irPara(string $endereco): void
{
    header("Location: $endereco", true, 303);
    exit;
}
