<?php

declare(strict_types=1);

/**
 * Foto que se adapta à tela: o navegador escolhe o menor arquivo que serve. Os tamanhos são gerados pelo build.
 *
 *   foto('img/quarto.jpg', 'Quarto com varanda')
 *   foto('img/quarto.jpg', 'Quarto com varanda', '(min-width: 768px) 50vw, 100vw')
 *   foto('img/banner.jpg', 'Fachada', celular: 'img/banner-celular.jpg', atributos: ['loading' => 'eager'])
 *
 * A imagem é um caminho em img/ ou o que veio do painel. O Green Panel tem uma função igual, em cms/nucleo/html.php.
 *
 * @param string $tamanho quanto da tela a foto ocupa. O segundo exemplo é metade no computador e tudo no celular
 * @param string|array|null $celular outra foto, para telas de até 767 pixels
 * @param array $atributos outros do <img>. Use 'loading' => 'eager' na foto do topo, que não deve esperar a rolagem
 */
function foto(
    string|array|null $imagem,
    string $alt = '',
    string $tamanho = '100vw',
    string|array|null $celular = null,
    array $atributos = []
): string {
    if (!$imagem) {
        return ''; // no painel, o item pode ainda estar sem foto
    }
    $foto = medidasDaFoto($imagem);
    $img = '<img ' . atributos(array_merge([
        'src' => $foto['src'],
        'srcset' => $foto['srcset'] ?: null,
        'sizes' => $foto['srcset'] ? $tamanho : null,
        'width' => $foto['largura'] ?: null,
        'height' => $foto['altura'] ?: null,
        'alt' => $alt,
        'loading' => 'lazy',
    ], $atributos)) . '>';

    return $celular ? '<picture>' . fonteParaCelular(medidasDaFoto($celular)) . $img . '</picture>' : $img;
}

function fonteParaCelular(array $foto): string
{
    return '<source ' . atributos([
        'media' => '(max-width: 767px)',
        'srcset' => $foto['srcset'] ?: semEspacos($foto['src']),
        'sizes' => $foto['srcset'] ? '100vw' : null,
        'width' => $foto['largura'] ?: null,
        'height' => $foto['altura'] ?: null,
    ]) . '>';
}

/** No srcset, o espaço separa o endereço da largura. */
function semEspacos(string $endereco): string
{
    return str_replace(' ', '%20', $endereco);
}

/**
 * Endereço, versões menores em WebP e tamanho de uma foto de img/ ou do painel, que já vem assim.
 *
 * @return array{src: string, srcset: string, largura: int, altura: int}
 */
function medidasDaFoto(string|array $imagem): array
{
    if (is_array($imagem)) {
        return $imagem;
    }
    $raiz = dirname(__DIR__) . '/';
    $webp = $imagem . '.webp';
    $temWebp = is_file($raiz . $webp);
    // A .webp já vem com a rotação certa; a original pode ter sido feita com o celular deitado
    [$largura, $altura] = @getimagesize($raiz . ($temWebp ? $webp : $imagem)) ?: [0, 0];

    $opcoes = versoesMenores($imagem);
    $cabeNaLista = $largura > 0 && $largura <= 2000; // maior que isso, nenhuma tela precisa
    if ($temWebp && $cabeNaLista) {
        $opcoes[] = semEspacos(arquivo($webp)) . " {$largura}w";
    }

    return [
        'src' => arquivo($imagem),
        'srcset' => implode(', ', $opcoes),
        'largura' => $largura,
        'altura' => $altura,
    ];
}

/**
 * As versões que o build gerou para uma foto de img/, no formato do srcset.
 *
 * @return list<string>
 */
function versoesMenores(string $imagem): array
{
    $nome = substr($imagem, strlen('img/'));
    $versoes = [];
    foreach ([480, 960, 1600] as $largura) {
        $caminho = "img/_gerados/$nome-$largura.webp";
        if (is_file(dirname(__DIR__) . '/' . $caminho)) {
            $versoes[] = semEspacos(arquivo($caminho)) . " {$largura}w";
        }
    }

    return $versoes;
}
