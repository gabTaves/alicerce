<?php

declare(strict_types=1);

// As páginas do site que têm módulo em Páginas, no Green Panel (veja "Páginas do site" no README do painel).
// Uma página nova entra aqui, e o resto segue sozinho:
//   - header.php acha o SEO da página pelo nome do arquivo
//   - seo/sitemap.php tira do mapa a página escondida do Google
//   - no inc/painel/config.php, 'paginas' => [...] + array_column(require dirname(__DIR__) . '/paginas.php',
//     'endereco', 'modulo') faz a prévia de cada módulo abrir a página dele
//
// arquivo da página, sem .php => [
//     'modulo' => o módulo de Páginas,
//     'endereco' => o que a prévia abre, a partir da raiz do site,
//     'no_mapa' => false, se o endereço não é uma página só (como um produto, que entra no mapa um por um),
// ]
//
// Exemplo:
//   'index' => ['modulo' => 'pagina_inicio', 'endereco' => ''],
//   'contato' => ['modulo' => 'pagina_contato', 'endereco' => 'contato'],

return [];
