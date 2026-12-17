<?php

declare(strict_types=1);

// Algumas funções existem no Alicerce e no Green Panel, para um funcionar sem o outro.
// Este teste garante que as duas versões devolvem a mesma coisa. Roda com "npm run testar:painel".
// Mudou uma delas? Mude a outra também.

$painel = $argv[1] ?? dirname(__DIR__, 2) . '/0greenpanel';
require "$painel/cms/autoload.php";
Cms\Config::iniciar($painel);

require dirname(__DIR__) . '/inc/html.php';
require dirname(__DIR__) . '/inc/foto.php';
require dirname(__DIR__) . '/inc/datas.php';
require dirname(__DIR__) . '/inc/blocos.php';
require dirname(__DIR__) . '/inc/mapa.php';

$foto = ['src' => '/a.jpg', 'srcset' => '/a-480.webp 480w', 'largura' => 900, 'altura' => 600];
$semVersoes = ['src' => '/b.png', 'srcset' => '', 'largura' => 0, 'altura' => 0];
$ontem = date('Y-m-d', strtotime('-1 day'));
$hoje = date('Y-m-d');
$amanha = date('Y-m-d', strtotime('+1 day'));
// No painel, esta função é privada: o bind permite chamar daqui
$noArNoPainel = Closure::bind(
    static fn (array $item): bool => Cms\Site::noAr(['datas' => []], $item),
    null,
    Cms\Site::class
);
$evento = ['data' => '2027-07-01', 'data_fim' => '', 'hora' => null];

// nome da função => [a do Alicerce, a do painel, listas de argumentos para testar]
$pares = [
    'e' => ['e', 'Cms\e', [['<b> "a" & \'b\''], [null], [12], ["quebrado \xC3"]]],
    'linhas' => ['linhas', 'Cms\linhas', [["uma\n<duas>"], [null]]],
    'atributos' => ['atributos', 'Cms\atributos', [
        [['href' => '/?a=1&b=2', 'hidden' => true, 'id' => null, 'class' => false, 'width' => 0]],
        [[]],
    ]],
    'numeroCompleto' => ['numeroCompleto', 'Cms\numeroCompleto', [
        ['(24) 99999-0000'], ['024 3333-0000'], ['5524999990000'], ['+351 21 123 4567'], [''],
    ]],
    'linkDeTelefone' => ['linkDeTelefone', 'Cms\linkDeTelefone', [
        ['(24) 99999-0000'], ['0800 123 4567'], ['4004-1234'], ['190'], ['+351 21 123 4567'],
    ]],
    'foto' => ['foto', 'Cms\foto', [
        [null],
        [$foto, 'Um "quarto"'],
        [$foto, '', '50vw', $semVersoes, ['loading' => 'eager', 'class' => 'grande']],
        [$semVersoes, 'b', '100vw', $foto],
    ]],
    'fonteParaCelular' => ['fonteParaCelular', 'Cms\fonteParaCelular', [
        [$foto],
        [['src' => '/a b.jpg', 'srcset' => '', 'largura' => 0, 'altura' => 0]],
        [['src' => '/a.jpg', 'srcset' => '/a-480.webp 480w', 'largura' => 900, 'altura' => 600]],
    ]],
    'noPeriodo' => ['noPeriodo', $noArNoPainel, [
        [[]],
        [['de' => $hoje, 'ate' => $hoje]],
        [['de' => $amanha, 'ate' => '']],
        [['de' => null, 'ate' => $ontem]],
        [['de' => $ontem, 'ate' => $amanha]],
    ]],
    'lugarDoMapa' => ['lugarDoMapa', static fn (string $texto): ?array => Cms\Mapa::ler(Cms\Mapa::guardar($texto)), [
        ['Praça da Liberdade, Petrópolis - RJ'],
        ['Bar & Café'],
        [''],
    ]],
    'quandoAcontece' => [
        'quandoAcontece',
        static fn (array $evento): string => Cms\Datas::doEvento($evento)['texto'],
        [
            [$evento],
            [['data_fim' => '2027-07-15', 'hora' => '20:30'] + $evento],
            [['data_fim' => '2027-08-01', 'hora' => '09:00'] + $evento],
            [['data_fim' => '2028-01-02'] + $evento],
        ],
    ],
];

$diferentes = 0;
foreach ($pares as $nome => [$daqui, $doPainel, $casos]) {
    foreach ($casos as $argumentos) {
        $um = $daqui(...$argumentos);
        $outro = $doPainel(...$argumentos);
        if ($um !== $outro) {
            $diferentes++;
            [$um, $outro] = [json_encode($um), json_encode($outro)]; // pode ser lista ou sim e não
            echo "  FALHA  $nome()\n         Alicerce: $um\n         painel:    $outro\n";
        }
    }
}
echo $diferentes ? '' : '  ok     funções repetidas dão o mesmo resultado' . PHP_EOL;
exit($diferentes ? 1 : 0);
