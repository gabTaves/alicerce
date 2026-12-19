<!-- só no Alicerce -->
<p align="center">
  <img src="docs/marca/simbolo.svg" width="96" height="96" alt="Símbolo do Alicerce">
</p>
<!-- fim: só no Alicerce -->

# Alicerce

<!-- só no Alicerce -->
O alicerce de cada site em PHP.

Versão atual: 5.0.0. Foi testada com o Green Panel 0.21.0.
<!-- fim: só no Alicerce -->

Base para sites em PHP com Bootstrap 5, jQuery, Swiper (carrossel), GLightbox (galeria) e Font Awesome.

<!-- só no Alicerce -->
## O que vem pronto

- Páginas em PHP que viram endereços sem `.php`, com 404, sitemap, dados estruturados e SEO por página.
- Blocos prontos: banner, galeria, agenda, contato, WhatsApp, redes, mapa, pop-up e campo de formulário.
- Um estilo por bloco em Sass, JavaScript em módulos com esbuild, imagens em WebP e fontes locais.
- Formulário de contato por SMTP, com limitador de envios e outras proteções contra spam.
- Ferramentas: `npm run modulo -- nome` cria um bloco; `npm run pacote` monta em `dist/` só o que vai para o servidor.
- O Green Panel, opcional, para o cliente editar o conteúdo.

## Sumário

- [Requisitos](#requisitos) e [Começar um site novo](#começar-um-site-novo)
- [Comandos](#comandos) e [Onde fica cada coisa](#onde-fica-cada-coisa)
- [Blocos prontos](#blocos-prontos) e [Green Panel (opcional)](#green-panel-opcional)
- [Escrever código](#escrever-código) e [Publicar por FTP](#publicar-por-ftp)
- [Licença](#licença) e [Contribuir](#contribuir)
<!-- fim: só no Alicerce -->

## Requisitos

- PHP 8.0 ou mais novo (testado em 8.0, 8.3 e 8.5), com Apache 2.4, `mod_rewrite` e a extensão `mbstring`
- Node 26 (a versão do `.nvmrc` é 26.15.0; rode `nvm use 26.15.0` antes de trabalhar)
- Composer

<!-- só no Alicerce -->
Para entender como tudo funciona por dentro, comece pelo [guia de estudo](tools/guia-de-estudo.md).
<!-- fim: só no Alicerce -->

Para desenvolver (`npm run build`, `npm run lint`, `npm test`), instale as dependências:

```
npm install
composer install
composer install --working-dir=tools/phpcs
```

<!-- só no Alicerce -->
Para só criar um site, não precisa: o `npm run novo` instala no site novo o que ele usa.

## Começar um site novo

Depois de clonar o repositório:

```
git clone https://github.com/gabTaves/alicerce.git
cd alicerce
npm run novo
```

O comando pergunta o nome da pasta, onde criar, o nome do site, o endereço, se leva o painel e quais blocos o site usa (banner, galeria, agenda, contato, redes, WhatsApp, mapa e pop-up). Os blocos que ficarem de fora saem com o estilo, a linha deles nas páginas e o módulo do painel. Ele copia o Alicerce sem senhas nem backups, instala os pacotes, faz o primeiro build e mostra o que falta preencher. Se a pasta já existir, ele para sem mexer em nada.

O `package.json` do site novo começa na versão `1.0.0`, que é a do site, e ganha o campo `"alicerce": "5.0.0"`, com a versão do Alicerce de onde ele nasceu. O site não se atualiza sozinho: o campo diz quais mudanças do [tools/CHANGELOG.md](tools/CHANGELOG.md) ele ainda não tem, para trazer à mão as que valerem a pena. Com o painel, a lista `'modulos'` do `inc/painel/config.php` já sai com os módulos que ficaram.
<!-- fim: só no Alicerce -->

## Trocar a versão do Node

Os sites antigos, com Grunt, precisam do Node 16, e este projeto, do 26. Só uma versão fica ligada por vez, e a troca vale para o computador todo:

```
nvm use 26.15.0
nvm use 16.20.2
```

Para saber qual está ligada, `node -v`. Se esquecer, `npm run dev` e `npm run build` avisam. A versão certa está no arquivo `.nvmrc`.

## Comandos

| Comando | O que faz |
|---|---|
| `npm run modulo -- depoimentos` | Cria um bloco novo e, com o painel, o módulo para o cliente editar |
| `npm run dev` | Observa `css/`, `js/` e `img/` e recompila, com source maps. Ao sair com Ctrl+C, faz o build final |
| `npm run build` | Gera os arquivos para publicar, copia as fontes e cria as imagens `.webp` |
| `npm test` | Roda os testes de unidade (`tools/unidade.php`), abre o site no Edge ou no Chrome e confere páginas, menu, formulário, 404 e bloqueios. Precisa do Apache ligado |
| `npm run pacote` | Faz o build e monta em `dist/` só o que vai para o servidor. `-- --primeira` leva também o conteúdo do painel e já sobe em manutenção. `-- --atualizacao` monta só o painel (`cms/` e `inc/painel/`) e um `apagar-no-servidor.txt`, depois do `npm run painel`. Com o painel, lembra de abrir `/cms/admin/` depois de subir |
| `npm run lint` | Verifica JS, SCSS, formatação e PHP, sem mudar nada |
| `npm run format` | Corrige a formatação |

<!-- só no Alicerce -->
Só no Alicerce, para criar e testar os sites:

| Comando | O que faz |
|---|---|
| `npm run novo` | Cria um site novo a partir do Alicerce |
| `npm run painel -- --site C:/Projetos/M/site` | Instala ou atualiza o Green Panel (à parte, veja abaixo) num site feito com o Alicerce |
| `npm run sites` | Lista os sites de `C:/Projetos` com o painel: a versão dele, a do Alicerce de origem e se estão atrás |
| `npm run testar:painel` | Só no Alicerce, com o Green Panel ao lado: monta um site temporário com o painel e testa os dois juntos, com o envio do formulário e o JavaScript do painel |
| `npm run testar:ferramentas` | Só no Alicerce: testa o `npm run novo`, o `npm run painel`, o `npm run modulo` e o `npm run pacote` numa cópia temporária, sem o Apache |

<!-- fim: só no Alicerce -->

## Onde fica cada coisa

| Pasta ou arquivo | Conteúdo |
|---|---|
| `*.php` na raiz | Páginas. Cada uma vira um endereço: `contato.php` é `/contato` |
| `header.php`, `footer.php` | Começo e fim de todas as páginas |
| `inc/site.php` | Dados do site: nome, contatos, menu. É o primeiro a preencher |
| `inc/blocos/` | Blocos prontos, um por arquivo |
| `inc/html.php`, `inc/foto.php` | Funções para montar o HTML, como `e()`, `atributos()` e `foto()` |
| `inc/` | O resto: menu, mapa, painel, sessão e limite de envios. A pasta é bloqueada no navegador |
| `css/*.scss`, `js/*.js` | O que você edita. O `js/main.js` liga as funções de `js/functions.js` e dos blocos |
| `css/blocos/` | O estilo de cada bloco, com o mesmo nome do arquivo de `inc/blocos/`: `banner.php` e `_banner.scss` |
| `css/bibliotecas/`, `js/bibliotecas/` | O que entra de cada biblioteca do npm |
| `assets/`, `webfonts/`, `*.min.*`, `*.webp` | Gerados pelo build, não edite |
| `mail/` | Envio do formulário e `.env` |
| `seo/` | Geram o `/robots.txt` e o `/sitemap.xml` |
| `.github/` | No GitHub: roda `lint`, `build` e `npm test` a cada envio e avisa de atualizações das bibliotecas |
| `tools/` | Só desenvolvimento: build, testes, verificação do PHP e histórico de mudanças |

<!-- só no Alicerce -->
A marca do Alicerce (símbolo, cores, favicon, logo e capa do repositório) fica em `docs/marca/`.
<!-- fim: só no Alicerce -->

As regras do JavaScript ficam em `tools/eslint.config.js`, as do PHP, em `tools/phpcs/regras.xml`, e as do Prettier e do Stylelint, no `package.json`. O site funciona no Chrome e no Edge 100, no Firefox 100 e no Safari 15, ou mais novos. Para mudar, veja `target` em `tools/build.js`.

### Páginas

Antes do `include 'header.php'`, defina `$titulo` e `$descricao`. Opcionais: `$imagem` (compartilhamento), `$enderecoPrincipal`, `$foraDosBuscadores` e `$usa`, com as bibliotecas da página:

```php
$usa = ['swiper', 'glightbox', 'fontawesome'];
```

Os exemplos de carrossel e galeria estão no fim do `js/main.js`. O `<main>` precisa de `id="conteudo"`, por causa do link "Pular para o conteúdo", e cada página, de um `<h1>`.

### Endereços e subpastas

Use `url()` nos links e `arquivo()` nas imagens. Assim a página funciona na raiz e em subpastas:

```php
<a href="<?= e(url('contato')) ?>">Contato</a>
<img src="<?= e(arquivo('img/foto.jpg')) ?>" alt="Descrição" width="600" height="400">
```

Para criar `/servicos/`, faça `servicos/index.php` e troque os includes por `include __DIR__ . '/../header.php';` e `include __DIR__ . '/../footer.php';`. A pasta do site no servidor é descoberta sozinha. Se precisar fixar, preencha `base` em `inc/site.php`.

### Testar pelo celular

Na mesma rede Wi-Fi, abra o IP do computador (veja com `ipconfig`), por exemplo `http://192.168.0.10/pasta/projeto/`. O firewall do Windows precisa permitir o Apache.

### Animações

Coloque a classe `a-el` e um efeito: `<div class="a-el appear in-bottom delay-200">`. Sem JavaScript, o conteúdo aparece normalmente.

### Componentes do Bootstrap

O CSS está completo, mas o JavaScript só traz o `Collapse`, usado no menu. Para usar modal, dropdown ou outro, acrescente em `js/bibliotecas/vendor.js` e rode o build.

### Plugins de jQuery

O Alicerce usa o jQuery 4, que tirou funções antigas. Um plugin sem atualização pode parar com um erro como `$.isArray is not a function` no console. O Slick 1.8, o Owl Carousel 2 e o Fancybox 3 param: no lugar deles, use o Swiper e o GLightbox, que já vêm aqui. Para o resto, abra a página com o console ligado e teste o plugin antes de publicar.

No seu código, troque `$.trim(texto)` por `texto.trim()`, `$.isArray(lista)` por `Array.isArray(lista)` e `$.parseJSON(texto)` por `JSON.parse(texto)`. A lista completa está no [guia do jQuery 4](https://jquery.com/upgrade-guide/4.0/).

### Imagens

Para fotos, use `foto()`. O celular baixa uma versão menor, de 480, 960 ou 1600 pixels:

```php
<?= foto('img/quarto.jpg', 'Quarto com varanda') ?>
<?= foto('img/quarto.jpg', 'Quarto com varanda', '(min-width: 768px) 50vw, 100vw') ?>
```

O terceiro valor diz quanto da tela a foto ocupa: no exemplo, metade no computador e tela cheia no celular. `width`, `height` e `loading="lazy"` entram sozinhos. Na foto do topo, acrescente `atributos: ['loading' => 'eager']`. O `npm run build` e o `npm run dev` geram os tamanhos em `img/_gerados/`.

Fora da função, use `foto.jpg` ou `foto.png` normalmente. O build cria `foto.jpg.webp` ao lado, e o `.htaccess` entrega a versão WebP a quem aceita. Coloque `loading="lazy"` nas imagens fora da primeira tela, e sempre `alt`, `width` e `height`.

### Blocos prontos

Ficam em `inc/blocos/`. Abra `/blocos` no Alicerce para ver todos. As opções de cada um estão no começo do arquivo dele.

| Bloco | Como usar | De onde vêm os dados |
|---|---|---|
| Banner | `bloco('banner', ['itens' => [...]])` | Da página ou do painel. Use `$usa = ['swiper']`, para o carrossel |
| Galeria | `bloco('galeria', ['itens' => [...]])` | Da página ou do painel. Use `$usa = ['glightbox']` |
| Agenda | `bloco('agenda', ['itens' => [...]])` | Da página ou do painel. O evento sai sozinho quando passa |
| Contato | `bloco('contato')` | Telefones, e-mail, endereço e horário de `inc/site.php` ou do painel |
| WhatsApp | Já está no `footer.php` | `whatsapp` em `inc/site.php` ou do painel. Vazio, não aparece |
| Redes sociais | `bloco('redes')` | `redes` em `inc/site.php` ou do painel |
| Mapa | `bloco('mapa')` | O painel ou, em `inc/site.php`, `mapa` ou `endereco`. Outro lugar: `['lugar' => '...']` |
| Campo | `bloco('campo', ['nome' => 'email', ...])` | Da página. É o campo de formulário com rótulo e aviso de erro do `contato.php` |
| Pop-up | `bloco('popup', ['id' => 'natal', ...])` | Da página ou do painel. `dias` diz quando volta a aparecer |

Banner e pop-up aceitam `de` e `ate` (`AAAA-MM-DD`) para entrar e sair do ar sozinhos. Para criar um bloco, rode `npm run modulo -- depoimentos`: ele escreve um modelo em `inc/blocos/`, o estilo em `css/blocos/_depoimentos.scss` e, se o site tem o painel, o módulo em `inc/painel/modulos/`. O comportamento, se precisar, vai em `js/blocos.js`, dentro de `ligarBlocos()`.

A foto do banner pode ter outra versão para o celular, em pé: `'imagem_celular' => 'img/banner-celular.jpg'`. Sem título, texto nem botão, a imagem aparece inteira e o link vale nela toda.

O mapa aparece sempre e só carrega quando a pessoa rola até perto. No painel, o cliente cola o link do botão Compartilhar do Google Maps. Em `inc/site.php`, escreva o endereço ou cole o código de "Incorporar um mapa": o link curto só funciona no painel.

Os ícones de `inc/icones/` são do Font Awesome Free (licença CC BY 4.0).

<!-- só no Alicerce -->
### Green Panel (opcional)

O Green Panel é um projeto à parte, também em licença MIT. Ele deixa o cliente editar o conteúdo pelo
navegador. **Não vem dentro do Alicerce**: o repositório não tem a pasta `cms/`, e o site funciona sem
o painel — nesse caso valem `inc/site.php` e os dados passados nas páginas.

Para usar, tenha o Green Panel numa pasta ao lado desta, chamada `0greenpanel`, ou aponte a variável de
ambiente `GREEN_PANEL` para ela. No PowerShell:

```powershell
$env:GREEN_PANEL = 'C:/caminho/do/green-panel'
npm run painel -- --site C:/Projetos/M/site
```

**Instalar e atualizar**

- **Site novo:** `npm run novo` pergunta se leva o painel. Respondendo `s`, ele copia `cms/` e já põe
  os blocos na página inicial.
- **Site que já existe:** `npm run painel -- --site C:/Projetos/M/site`.
- **Atualizar:** é o mesmo comando. A pasta `cms/` é do painel e é trocada inteira. O conteúdo e o `inc/painel/`,
  com o `config.php` e os módulos do site, ficam como estão. Um módulo padrão que o site não usa fica fora da lista
  `'modulos'` e não aparece. O comando:
  - para se algum arquivo de `cms/` foi mudado à mão no site, dizendo qual. Leve a mudança para `inc/painel/`: um
    módulo lá com o nome de um padrão vale no lugar dele;
  - num site de antes do Green Panel 0.20.0, leva o `cms/config.php` e os módulos próprios para `inc/painel/` e
    avisa do que mudou de lugar (um caminho com `dirname(__DIR__, N)` que subia até a raiz do site ganha um
    nível sozinho; um que subia até outro lugar, ele pede para conferir);
  - mostra o que mudou no CHANGELOG do painel, roda o `npm test` do site e, se o site usa git e estava sem
    mudanças, faz o commit "Green Panel 0.19.0 → 0.20.0".
- **Subir a atualização:** `npm run pacote -- --atualizacao` monta no `dist/` só `cms/`, `inc/painel/` e um
  `apagar-no-servidor.txt` com o que saiu desde a versão anterior. Depois de subir, abra `/cms/admin/` no servidor:
  é nessa hora que o painel copia o banco e atualiza as tabelas. Se a subida ficar pela metade, a tela Módulos
  avisa.
- **Quais sites estão atrás:** `npm run sites`.
- **Identidade do site num site que já existe:** o módulo já vem em `cms/`. Ponha `'identidade'` na lista
  `'modulos'` do `inc/painel/config.php`. O site precisa do `inc/identidade.php` e do `header.php` do Alicerce 4.2.0
  (e da linha dele no `inc/inicio.php`). O `npm run novo` já leva tudo.

**Só uma versão fechada.** O comando instala o painel só quando a pasta dele está com o git limpo e numa tag igual
à versão de `cms/nucleo/Config.php` (`v0.18.0`, por exemplo). Assim, uma mudança pela metade no Green Panel não
chega a um cliente. Ele também recusa voltar para uma versão mais antiga que a do site. Se parar, faça o commit e a
tag no Green Panel, ou `git checkout v0.18.0` lá, e rode de novo.

O que o comando faz: copia `cms/` e o `LICENSE` do Green Panel; na primeira vez, cria o
`inc/painel/config.php` com o nome do site (o `npm run novo` grava também a lista `'modulos'`) e acrescenta as linhas `CMS_*` no `mail/.env` e no
`mail/.env.example`; põe `dados/` e `uploads/` no `.gitignore` e no `ignore` do `ftpsync.settings`.
No site novo, `npm run novo` também põe `bloco('banner')`, `bloco('galeria')`, `bloco('agenda')` e
`bloco('popup')` na página inicial.

**A ponte com o painel.** Tudo o que o site sabe do painel passa pelas funções `doPainel()`, `comPainel()`,
`naPrevia()`, `marca()`, `comMarca()`, `enderecoDoEnv()` e `identidadeDoPainel()`. Com o painel, elas vêm da
ponte `cms/alicerce.php`, que ele traz; sem ele, de `inc/sem-painel.php`, que devolve tudo vazio. O
`inc/painel.php` só escolhe uma das duas e diz o contrato que o site espera do painel (`CONTRATO_DO_PAINEL`).
Se o painel não cumpre esse contrato, o `npm run painel` recusa instalar, e o site mostra um aviso no
computador de desenvolvimento (no servidor, ele vai para o registro de erros).

| Alicerce | Green Panel | Contrato | Como o site fala com o painel |
| --- | --- | --- | --- |
| 5.0 ou mais novo | 0.21 ou mais novo | 2 | pela ponte `cms/alicerce.php`, que o `inc/painel.php` carrega |
| 4.0 a 4.3 | 0.17 a 0.20 | 1 | o `inc/painel.php` do site usa as classes do painel direto |
| 4.0 a 4.3 | 0.21 ou mais novo | 1 | também funciona: o painel ainda cumpre o contrato 1 |
| 5.0 ou mais novo | 0.20 ou mais antigo | — | não funciona: o `npm run painel` recusa, e o site avisa |

Para trazer um site do Alicerce 4 para o 5, veja [docs/atualizar-do-4-para-o-5.md](docs/atualizar-do-4-para-o-5.md):
o `npm run painel` já faz a troca sozinho quando o site não mudou os arquivos da ponte.

Com a pasta `cms/` no lugar, `inc/painel.php` passa a carregar o painel: `bloco('banner')` sem dados lê
o que foi publicado, e `cmsPagina()` e `cmsSeo()` leem os textos e o SEO de **Páginas**. O painel abre
em `/cms/admin/`, e o banco fica em `dados/cms.sqlite` (ou no MySQL, com `CMS_DB` no `mail/.env`). O
`npm run pacote` leva `cms/` quando o site tem o painel; `dados/` e `uploads/` nunca sobem. Para criar
o módulo de um bloco novo, `npm run modulo -- nome` cuida das duas pontas.

**O que o cliente edita**

<!-- fim: só no Alicerce -->
<!-- no site:
### Painel para o cliente

O Green Panel deixa o cliente editar o conteúdo pelo navegador. O painel fica na pasta `cms/` e o endereço é `/cms/admin/`.

-->
- Nas páginas, chame os blocos sem dados: `bloco('banner')`, `bloco('galeria')`, `bloco('agenda')` e
  `bloco('popup')`. Com dados, vale o que está na página.
- Contatos e redes: enquanto ninguém publicar no painel, vale `inc/site.php`. Depois, vale só o painel.
- O ícone do site e a imagem de compartilhamento ficam em **Identidade do site**, que só o administrador vê. Ao
  publicar, o painel gera os tamanhos do ícone em `uploads/identidade/`. Enquanto ninguém publicar, valem o
  `favicon.ico`, o `img/favicon.svg` e o `'imagem'` de `inc/site.php`.
- O pop-up aparece só nas páginas que têm `bloco('popup')`. Para todas, ponha no `footer.php`.
- A prévia abre a página inicial e, para os contatos e o mapa, `/contato`. Se um bloco ficar em outra
  página, mude `paginas` em `inc/painel/config.php`.
- `dados/` e `uploads/` guardam o conteúdo do cliente. **Não suba nem apague essas pastas no
  servidor**: o painel cria as duas no primeiro acesso.
- No servidor, preencha `CMS_URL` no `mail/.env`, usado para recuperar a senha.
- Para o site subir em manutenção, crie a pasta `manutencao/` com o que os visitantes veem. A regra do
  `.htaccess` já está pronta, e em Site no ar o painel liga e desliga. Qualquer endereço mostra a
  manutenção, e os arquivos dela (CSS, imagens) abrem normalmente.
  - **Uma página só:** faça `manutencao/index.php` começando com
    `<?php http_response_code(503); header('Retry-After: 86400'); ?>`. O 503 diz ao Google que é
    passageiro, e ele não troca o site pela página de manutenção.
  - **O site antigo inteiro:** copie para `manutencao/`. Os endereços dele continuam abrindo, e um
    endereço que ele não tem abre `manutencao/404.php`.

### Escrever código

O objetivo é qualquer pessoa entender o arquivo na primeira leitura.

- **PHP em cima, HTML embaixo.** Prepare os dados em variáveis com nomes claros, no topo do arquivo ou do `foreach`. O HTML só mostra.
- **No HTML, `if: endif;` e `foreach: endforeach;`**, sem chaves.
- **Nada de ternário montando tag.** Para um atributo que às vezes não existe, use `atributos()`, que tira os de valor `null`. Para classes, `classes()`:

```php
<a <?= atributos(['href' => url('contato'), 'aria-current' => $atual ? 'page' : null]) ?>>Contato</a>
<div class="<?= classes(['banner', 'swiper' => $carrossel]) ?>">
```

- **Todo texto passa por `e()`** ou, para manter as quebras de linha, por `linhas()`.
- **Um atributo ou item por linha** quando a linha ficar longa (120 letras).
- **Nomes em português e sem abreviar**: `$temMapa`, `enderecoCompleto()`. As chaves dos dados usam `_`, como `imagem_celular`.
- **Funções pequenas**, com um nome que diga o que fazem. O que se repete vira função ou bloco.
- **No SCSS, o nome inteiro da classe**: `.banner-texto { }`, e não `&-texto` dentro de `.banner`. Assim a busca do editor encontra.
- **Comentários explicam o porquê**, não o que já se lê no código.

### Scripts e segurança

Coloque o JavaScript em arquivos, em `js/`. Cada arquivo recebe o que usa com `import` e entrega com `export`, e o `js/main.js` liga tudo; só as bibliotecas ficam em `window`. Scripts soltos na página e `onclick=""` são bloqueados pelo `Content-Security-Policy` do `.htaccess`. Para o Analytics ou o Tag Manager, basta o código em `google`, no `inc/site.php`, ou em Integrações, no painel, que aceita também o Pixel da Meta e trechos de código (os `<script>` deles ganham uma permissão própria, o nonce). Com um trecho preenchido, a página aceita só os scripts com o nonce e o que eles carregarem: os do `header.php` e do `footer.php` já levam. Um `<script>` posto direto numa página precisa de `'nonce' => $trechos['nonce'] ?: null` nos atributos. No Tag Manager, tags do tipo "HTML personalizado" não funcionam com essa regra.

### SEO

Com a `url` preenchida em `inc/site.php`, aparecem o canonical, os dados estruturados e o `/sitemap.xml`, que lista sozinho as páginas da raiz e das subpastas. Para tirar uma página, edite `$fora` em `seo/sitemap.php`. A `url` pode ficar vazia e vir do `CMS_URL` do `mail/.env`, para valer um endereço em cada servidor. Em homologação, o site fica fora dos buscadores. Sem preencher `homologacao` em `inc/site.php`, isso vale quando ele está numa subpasta, como `/site2026/`. Um site que fica de vez numa subpasta precisa de `'homologacao' => false`.

Com o painel, cada página pode ter o seu SEO em Páginas (título, descrição, compartilhamento, canonical, noindex e nofollow). A página entra em `inc/paginas.php`, e o `header.php` e o `/sitemap.xml` leem de lá. Veja "Páginas do site" no README do Green Panel.

## Formulário

`contato.php` envia para `mail/mail-contato.php`, por SMTP, com os dados do `mail/.env`. Contra spam há campo invisível, tempo mínimo de 3 segundos, token de sessão e limite de 5 envios por hora por IP. Quando algo está errado, o aviso aparece no campo. O texto de `privacidade.php` é um modelo: revise com o cliente. A parte do mapa do Google só aparece se o site tiver um lugar preenchido. Se o site ficar atrás de um serviço como o Cloudflare, revise esse limite, porque os visitantes podem aparecer com o mesmo IP. Os erros de envio vão para o log do PHP.

## Publicar por FTP

O `ignore` do `ftpsync.settings` já impede o envio do que não deve subir, inclusive do `mail/.env`. No servidor, crie esse arquivo pelo painel da hospedagem ou por outro programa de FTP.

O jeito mais simples: `npm run pacote` faz o build e monta em `dist/` só o que sobe. Envie o conteúdo dessa pasta para a raiz do servidor. Na primeira vez, `npm run pacote -- --primeira` leva também o conteúdo do painel e sobe em manutenção. O `dist/` fica no ignore do git e do ftpsync.

Para enviar pasta por pasta, encerre o `npm run dev` com Ctrl+C, que gera a versão final, ou rode `npm run build`. Se o Windows perguntar "Deseja finalizar o arquivo em lotes (S/N)?", espere aparecer "Build pronto" e responda `S`. Não feche a janela antes disso.

**Subir:** arquivos `.php` da raiz, `.htaccess`, `favicon.ico`, `assets/`, `css/`, `js/`, `img/`, `inc/`, `seo/`, `webfonts/`, `mail/`, `vendor/` e, com o painel, `cms/` e `manutencao/`.

**Não subir:** `dados/`, `uploads/`, `node_modules/`, `tools/`, `_backup/`, `.git/`, `.github/`, `dist/`, `ftpsync.settings` e o `mail/.env` de desenvolvimento. No servidor, crie um `mail/.env` próprio.

Depois de publicar, confira:

- `/mail/.env`, `/vendor/autoload.php` e `/inc/site.php` não abrem.
- O site abre em `https`. O `.htaccess` redireciona para lá, então o servidor precisa de certificado SSL. Mantenha o certificado sempre válido: quem já visitou não consegue abrir o site sem ele, por causa do `Strict-Transport-Security`.
- O console do navegador não mostra bloqueios de `Content-Security-Policy`. Se um serviço externo não carregar, acrescente o endereço dele no `.htaccess`.

## Licença

O Alicerce é publicado sob a licença MIT. Veja [LICENSE](LICENSE).

As bibliotecas usadas têm licenças próprias: Bootstrap, jQuery, Popper, Swiper e GLightbox são MIT; o
código do Font Awesome é MIT, os ícones são CC BY 4.0 e as fontes (Font Awesome e Montserrat) são SIL
OFL 1.1. Os textos de cada licença estão nos pacotes em `node_modules/` depois do `npm install`.

<!-- só no Alicerce -->
## Contribuir

O [CONTRIBUTING.md](CONTRIBUTING.md) diz como preparar o computador, as regras, os testes e como numerar as versões, que têm tags no git, como `v4.1.0`. Para uma falha de segurança, veja o [SECURITY.md](SECURITY.md).
<!-- fim: só no Alicerce -->

## Trocas em relação à versão 1

| Antes | Agora |
|---|---|
| `ml-`, `mr-`, `pl-`, `pr-` | `ms-`, `me-`, `ps-`, `pe-` |
| `text-left`, `text-right` | `text-start`, `text-end` |
| `data-toggle`, `data-target` | `data-bs-toggle`, `data-bs-target` |
| `sr-only` | `visually-hidden` |
| `.owl-carousel` | `.swiper` |
| `data-fancybox` | `class="glightbox"` |
