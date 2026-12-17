<?php

declare(strict_types=1);

// Limite de envios por IP. A contagem fica numa pasta temporária, fora do site.

/** Conta um envio. Devolve false quando o IP já passou do limite no período. */
function dentroDoLimite(string $ip, int $maximo = 5, int $segundos = 3600): bool
{
    apagarEnviosVencidos($segundos);
    $pode = true;
    mudarEnvios($ip, static function (array $envios) use ($maximo, $segundos, &$pode): array {
        $recentes = array_filter($envios, static fn (int $hora): bool => $hora > time() - $segundos);
        $pode = count($recentes) < $maximo;

        return $pode ? array_merge($recentes, [time()]) : $recentes;
    });

    return $pode; // sem onde gravar, não bloqueia quem quer falar com o site
}

/** Desconta o último envio do IP, quando a falha foi do servidor e não da pessoa. */
function devolverEnvio(string $ip): void
{
    mudarEnvios($ip, static fn (array $envios): array => array_slice($envios, 0, -1));
}

/**
 * Abre o arquivo do IP, muda a lista de horários e grava. Dois envios ao mesmo tempo esperam um pelo outro.
 *
 * @param callable(list<int>): array<int> $mudar
 */
function mudarEnvios(string $ip, callable $mudar): void
{
    $pasta = pastaDosEnvios();
    if (!is_dir($pasta)) {
        @mkdir($pasta, 0700, true);
    }
    $arquivo = @fopen($pasta . '/' . hash('sha256', $ip), 'c+');
    if (!$arquivo) {
        return;
    }
    flock($arquivo, LOCK_EX);
    $envios = array_filter(array_map('intval', explode(',', (string) stream_get_contents($arquivo))));
    ftruncate($arquivo, 0);
    rewind($arquivo);
    fwrite($arquivo, implode(',', $mudar(array_values($envios))));
    fclose($arquivo);
}

function apagarEnviosVencidos(int $segundos): void
{
    foreach (glob(pastaDosEnvios() . '/*') ?: [] as $arquivo) {
        if (filemtime($arquivo) < time() - $segundos) {
            @unlink($arquivo);
        }
    }
}

function pastaDosEnvios(): string
{
    return sys_get_temp_dir() . '/form-' . md5(__DIR__); // uma por site
}
