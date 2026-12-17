<?php

declare(strict_types=1);

// Datas por extenso. As datas vêm no formato AAAA-MM-DD, que também é o do painel.

/** Quando é um evento: "12 a 15 de julho de 2027, 20h30". Com 'quando' preenchido, vale esse texto. */
function quandoAcontece(array $evento): string
{
    if (!empty($evento['quando'])) {
        return $evento['quando'];
    }
    $partes = [
        periodo($evento['data'] ?? '', $evento['data_fim'] ?? ''),
        horaPorExtenso($evento['hora'] ?? ''),
    ];

    return implode(', ', array_filter($partes));
}

/** "12 de julho de 2027", "12 a 15 de julho de 2027" ou "30 de julho a 2 de agosto de 2027". */
function periodo(?string $inicio, ?string $fim = ''): string
{
    if (!$inicio) {
        return '';
    }
    $fim = $fim ?: $inicio;
    [$ano, $mes, $dia] = partesDaData($inicio);
    [$anoFim, $mesFim, $diaFim] = partesDaData($fim);
    $ultimoDia = "$diaFim de $mesFim de $anoFim";

    if ($inicio === $fim) {
        return $ultimoDia;
    }
    if ($ano !== $anoFim) {
        return "$dia de $mes de $ano a $ultimoDia";
    }
    if ($mes !== $mesFim) {
        return "$dia de $mes a $ultimoDia";
    }

    return "$dia a $ultimoDia";
}

/** "20:30" vira "20h30", e "20:00", "20h". */
function horaPorExtenso(?string $hora): string
{
    if (!$hora) {
        return '';
    }
    [$horas, $minutos] = explode(':', $hora);

    return (int) $horas . 'h' . ($minutos === '00' ? '' : $minutos);
}

/** @return array{string, string, string} ano, nome do mês e dia, com 1º no primeiro */
function partesDaData(string $data): array
{
    $meses = [
        'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
        'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
    ];
    [$ano, $mes, $dia] = explode('-', $data);

    return [$ano, $meses[(int) $mes - 1], (int) $dia === 1 ? '1º' : (string) (int) $dia];
}
