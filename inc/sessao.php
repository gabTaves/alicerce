<?php

declare(strict_types=1);

/** Abre a sessão com o cookie protegido. */
function abrirSessao(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    $httpsDireto = ($_SERVER['HTTPS'] ?? 'off') !== 'off';
    $httpsAntes = ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https'; // atrás de um serviço como o Cloudflare

    ini_set('session.use_strict_mode', '1');
    session_set_cookie_params([
        'path' => '/',
        'secure' => $httpsDireto || $httpsAntes,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}
