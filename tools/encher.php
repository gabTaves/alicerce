<?php

declare(strict_types=1);

// Usado pelo testar-painel.js: publica um item em cada módulo de um site de teste, cria o usuário
// teste@exemplo.com com a senha recebida e escreve o código da prévia.
//   php tools/encher.php C:/caminho/do/site senha

use Cms\Banco;
use Cms\Config;
use Cms\Imagens;
use Cms\Itens;
use Cms\Migracoes;
use Cms\Pastas;
use Cms\Previa;
use Cms\Usuarios;

require "$argv[1]/cms/autoload.php";
Config::iniciar($argv[1]);
Pastas::preparar();
Banco::conectar();
Migracoes::aplicar();

copy("$argv[1]/img/exemplo-do-teste.jpg", "$argv[1]/dados/foto.jpg");
$foto = Imagens::guardar("$argv[1]/dados/foto.jpg", 'foto.jpg');
$amanha = date('Y-m-d', strtotime('+1 day'));

publicar('mod_banner', ['titulo' => texto('Banner do painel'), 'imagem' => $foto, 'ativo' => 1]);
publicar('mod_galeria', [
    'titulo' => texto('Álbum do painel'),
    'fotos' => json_encode([['id' => $foto, 'legenda' => texto('Legenda do painel')]]),
    'ativo' => 1,
]);
publicar('mod_agenda', ['titulo' => texto('Evento do painel'), 'data' => $amanha, 'ativo' => 1]);
publicar('mod_popup', ['titulo' => texto('Pop-up do painel'), 'dias' => '7', 'ativo' => 1]);
publicar('mod_contato', ['telefone' => '5524999990000', 'email' => 'contato@exemplo.com']);
publicar('mod_mapa', ['busca' => 'Praia de Copacabana']);
publicar('mod_depoimentos', ['titulo' => texto('Depoimento do painel'), 'imagem' => $foto, 'ativo' => 1]);
publicar('mod_identidade', ['icone' => iconeQuadrado($argv[1]), 'nome' => 'Teste', 'imagem' => $foto]);
Itens::criar('mod_depoimentos', ['titulo' => texto('Depoimento em rascunho'), 'ativo' => 1, 'ordem' => 2]);
Usuarios::criar('Teste', 'teste@exemplo.com', $argv[2], 'administrador');

echo Previa::codigo();

function publicar(string $tabela, array $dados): void
{
    $id = Itens::criar($tabela, $dados + ['ordem' => 1]);
    Itens::publicar($tabela, $id, (int) Itens::um($tabela, $id)['versao']);
}

/** Um texto que o painel traduz fica guardado com o idioma. */
function texto(string $texto): string
{
    return Cms\Idiomas::juntar(['pt-br' => $texto]);
}

/** Um PNG verde de 600 x 600, para o ícone da Identidade do site. Devolve o número da imagem. */
function iconeQuadrado(string $site): int
{
    $icone = imagecreatetruecolor(600, 600);
    imagefilledrectangle($icone, 0, 0, 599, 599, (int) imagecolorallocate($icone, 0, 160, 0));
    imagepng($icone, "$site/dados/icone.png");

    return Imagens::guardar("$site/dados/icone.png", 'icone.png');
}
