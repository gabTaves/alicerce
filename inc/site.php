<?php

declare(strict_types=1);

// Dados do site: preencha ao começar um projeto novo.
// Com o Green Panel instalado, os contatos e as redes que o cliente publicar lá valem no lugar destes.

$site = [
    'nome' => 'Projeto',
    'url' => '', // endereço final, sem barra no fim. Ex.: https://www.site.com.br
    'google' => '', // código do Analytics (G-...) ou do Tag Manager (GTM-...). Só vale no servidor
    'base' => '', // pasta do site no servidor, com barras. Ex.: /novo/. Vazio: descobre sozinho
    // Fora dos buscadores, para conferir antes de publicar: true ou false. Vazio (null), só quando o site está numa
    // subpasta, como /site2026/. Um site que fica de vez numa subpasta precisa de false para aparecer no Google
    'homologacao' => null,
    // Dados estruturados para o Google. O que ficar vazio não aparece.
    'tipo' => 'LocalBusiness', // ou Organization, Hotel, Restaurant... (schema.org)
    'logo' => 'img/placeholder.svg',
    'imagem' => '', // imagem padrão de compartilhamento, 1200x630. Ex.: img/compartilhar.jpg
    'email' => '', // aparece na página de privacidade
    'telefone' => '',
    'telefone2' => '',
    'horario' => '', // de atendimento
    'whatsapp' => '', // com DDD. Preenchido, o botão fixo aparece em todas as páginas
    'whatsapp_mensagem' => '', // texto que já vai escrito na conversa
    'endereco' => ['rua' => '', 'cidade' => '', 'uf' => '', 'cep' => ''],
    'mapa' => '', // vazio, usa o endereço. Ou o código de "Incorporar um mapa" do Google Maps
    'redes' => [], // links completos do Instagram, Facebook...
];

$menu = [
    // arquivo da página => [endereço, texto]. Página em subpasta: 'servicos/index' => ['servicos/', 'SERVIÇOS']
    'index' => ['./', 'HOME'],
    'contato' => ['contato', 'CONTATO'],
];

require_once __DIR__ . '/inicio.php';
