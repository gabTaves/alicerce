# Mudanças

## 5.0.0 - 2026-12-19

O site passa a falar com o Green Panel por uma ponte. O resto do site não muda.

- **Contrato 2:** `inc/painel.php` ficou só escolhendo a ponte e dizendo que este site espera o contrato 2 do
  painel. Com o painel 0.21.0, ele carrega `cms/alicerce.php`, que traz `doPainel()`, `comPainel()`,
  `naPrevia()`, `marca()`, `comMarca()`, `enderecoDoEnv()` e `identidadeDoPainel()`. Sem o painel, as mesmas
  funções vêm de `inc/sem-painel.php` e devolvem vazio.
- **Identidade do site:** `inc/identidade.php` ficou sem `iconesDoPainel()` e `identidadeDoPainel()`; os
  `<link>` prontos vêm da ponte, e `identidadeDoSite()` usa os ícones do site quando não há ícone publicado.
- **Blocos dos módulos:** o `site.php` dos módulos padrão saiu do painel; o HTML de exemplo agora fica em
  `cms/exemplos/` (veja o README do painel). No Alicerce, `bloco()` continua igual.
- **`npm run painel`:** confere o contrato antes de mudar qualquer coisa. Num site do Alicerce 4, se
  `inc/painel.php`, `inc/identidade.php` e `tools/unidade.php` (quando existem) forem iguais aos de alguma tag
  4.x, troca os três e acrescenta `inc/sem-painel.php`; se algum foi mudado no site, não troca nenhum e diz
  quais foram, com o caminho para o guia. O `npm run novo` também lê a lista de módulos da ponte.
- **Guia:** `docs/atualizar-do-4-para-o-5.md` e a tabela de compatibilidade no README.
- **Testes:** `npm run testar:ferramentas` confere a ponte, os contratos, a troca de um site 4.x e as funções
  sem o painel. `npm run test:unidade` usa `inc/sem-painel.php`.

## 4.3.1 - 2026-12-19

Correção achada ao converter a demo e a NOVA para o Green Panel 0.20.0.

- **`npm run painel`, site antigo:** um módulo que sai de `cms/modulos/` fica um nível mais fundo em
  `inc/painel/modulos/`, e o caminho que subia até a raiz do site numa migração (`dirname(__DIR__, 4)`) passa a
  subir um nível a mais (`dirname(__DIR__, 5)`), como já acontecia com o `dirname(__DIR__)` do config.php. Antes,
  ele só avisava, e uma instalação nova do site quebraria nessa migração. Um caminho dentro do próprio módulo
  (`__DIR__ . '/campos.php'`) não gera mais aviso; só o que sobe até outro lugar.
- O `npm test` do site roda sem o aviso DEP0190 do Node.

## 4.3.0 - 2026-12-18

Atualização segura do Green Panel 0.20.0, que deixa `cms/` só para o painel.

- **`npm run painel`:** confere a tag e a versão, como antes; para se algum arquivo de `cms/` foi mudado à mão no
  site, dizendo qual (pelo `cms/versao.json` do site); troca `cms/` inteira, sem sobras; mostra o trecho do
  CHANGELOG do painel entre as duas versões; roda o `npm test` do site e, se o site usa git e estava sem mudanças,
  faz o commit "Green Panel X → Y". Num site antigo, leva o `cms/config.php` e os módulos próprios para
  `inc/painel/`, avisando o que moveu (o `dirname(__DIR__)` do config é ajustado; outros `__DIR__`, ele pede para
  conferir). Se o mesmo arquivo existe nos dois lugares, para antes de mexer.
- **`npm run pacote -- --atualizacao`:** monta só `cms/`, `inc/painel/` e um `apagar-no-servidor.txt` com o que
  saiu desde a versão anterior, anotada pelo `npm run painel` em `inc/painel/versao-anterior.json`. O `npm run
  painel` leva ao site o `tools/painel-arquivos.js` e, se o `tools/pacote.js` dele não conhece a opção, o novo.
- **`npm run sites`:** lista os sites de `C:/Projetos` com o painel, a versão dele, a do Alicerce de origem (ou
  "desconhecida") e se estão atrás. Só lê.
- **Sites novos:** o config fica em `inc/painel/config.php`, e o `npm run modulo` cria o módulo em
  `inc/painel/modulos/`. O `npm run novo` não apaga mais a pasta dos módulos que o site não usa: eles só ficam fora
  da lista `'modulos'`.
- O `tools/painel.js` foi dividido em `painel-versao.js`, `painel-arquivos.js` e `painel-site.js`, e os testes da
  atualização foram para `tools/testar-atualizacao.js`.
- Par compatível: Green Panel 0.20.0.

## 4.2.0 - 2026-12-18

- **Ícone e imagem do painel:** com o Green Panel 0.19.0, o `header.php` usa o ícone publicado em Identidade do site
  (o `.ico`, o PNG de 192 e o `apple-touch-icon` de 180) e o nome curto no celular (`apple-mobile-web-app-title`).
  A imagem de compartilhamento do painel vale quando a página não tem a dela, antes do `'imagem'` de
  `inc/site.php`. Sem o painel, ou sem nada publicado, ficam o `favicon.ico` e o `img/favicon.svg`, com o HTML de
  antes. As funções ficam em `inc/identidade.php` (`identidadeDoSite()`), lido pelo `inc/inicio.php`.
- O `npm run novo` leva o módulo Identidade do site quando o site tem o painel. O `npm run painel` não acrescenta
  módulo num site que já existe: o README diz como trazer.
- **README do site:** passa a levar "O jeito mais simples: `npm run pacote`…" e a seção "Trocar a versão do Node",
  que também valem para os sites.
- **Testes:** o `npm run testar:painel` publica um ícone e confere o favicon, o ícone do iPhone, o nome curto e a
  imagem de compartilhar, e se o `.ico` abre pelo Apache. Quando uma parte falha, ele diz no fim o nome dela.
  `tools/unidade.php` ganhou o grupo "Identidade do site".
- Par compatível: Green Panel 0.19.0.

## 4.1.1 - 2026-12-18

Só organização, sem mudar o que o site faz.

- **SEO do header:** o título, a descrição, o endereço, a imagem e o robots da página aberta saem de
  `seoDaPaginaAtual()`, e as integrações de `integracoesDaPagina()`, as duas em `inc/pagina.php`. O `header.php`
  só mostra. O HTML das páginas ficou igual.
- **README do site:** as partes que só valem no Alicerce ficam entre `<!-- só no Alicerce -->` e
  `<!-- fim: só no Alicerce -->`, e o que só vale no site, dentro de `<!-- no site: ... -->`. O `npm run novo` tira o
  que está entre as marcas (`readmeDoSite()`), em vez de procurar trechos com expressões. O README gerado ficou igual.
- **Painel 0.18.1:** o `npm run painel` apaga o `cms/admin/painel.css` antigo, que virou `cms/admin/css/`.
- **Tamanho dos arquivos:** o `npm run testar:ferramentas` avisa arquivo de código com mais de 300 linhas e testa o
  README do site. O `tools/guia-de-estudo.md` tem a regra de um assunto por arquivo e os caminhos novos do painel.
- **Favicon:** `favicon.ico` e `img/favicon.svg` com o símbolo do Alicerce. Eram da 4.1.0, mas ficaram fora do commit
  dela e entraram aqui.
- Par compatível: Green Panel 0.18.1.

## 4.1.0 - 2026-12-18

- **Módulos tirados não voltam:** o `npm run novo` grava no `cms/config.php` do site a lista `'modulos'`, com os
  módulos que ficaram, na ordem padrão. Ao atualizar um site que já tem o painel, o `npm run painel` copia só os
  módulos padrão que o site tem em `cms/modulos/`. Antes, copiava a pasta inteira, e sem a lista valiam todos: um
  módulo tirado voltava ao menu. Na instalação nova continua copiando todos, e o novo tira os de fora.
- **Versão fechada:** o `npm run painel` só instala o Green Panel com o git limpo e o commit atual na tag
  `v` + `Config::VERSAO`, e recusa voltar para uma versão mais antiga que a do site. O `npm run testar:painel`
  usa a pasta de trabalho, com a opção `versaoFechada: false` de `instalarPainel()`, que só existe para os testes.
- **Versão do Alicerce no site:** o `package.json` do site novo continua na versão `1.0.0` e ganha
  `"alicerce": "4.1.0"`.
- O `npm run modulo` acrescenta o módulo novo no fim da lista `'modulos'`, quando o site tem uma.
- O `npm run pacote`, num site com o painel, lembra no fim: "Depois de subir, abra /cms/admin/ para o painel
  atualizar o banco."
- **Testes:** `npm run testar:ferramentas` testa o novo, o painel, o modulo e o pacote numa cópia temporária, sem o
  Apache. O `novo.js` só cria um site quando é chamado direto, e os testes usam `preencher()` e `tirarBlocos()`.
- Par compatível: Green Panel 0.18.0.

## 4.0.0 - 2026-12-17

- **Nome e marca:** o projeto passou a se chamar **Alicerce** — o alicerce de cada site em PHP. O símbolo, as
  cores e os arquivos da marca ficam em `docs/marca/`.
- **Licença MIT:** `LICENSE` na raiz e `license` MIT no `package.json` e no `composer.json`.
- **Primeira versão pública:** o repositório no GitHub começa aqui. O changelog guarda a história das versões
  anteriores (3.x); as tags antigas não vêm no histórico novo.
- O nome novo também aparece nas ferramentas: `copiarAlicerce()` em `tools/arquivos.js` e nos avisos e
  comentários. Nenhum site já feito precisa mudar: ele tem o código copiado, não depende deste pacote.
- **README:** como clonar e instalar, o que vem pronto, sumário, requisitos completos, o Green Panel
  explicado numa seção só e as licenças das bibliotecas de terceiros.
- **Comparação com o painel:** `tools/comparar.php` passou a conferir `fonteParaCelular()` também, com um
  caminho que tem espaço; a função é a mesma dos dois lados.
- **Requisitos:** `ext-mbstring` declarada no `composer.json` (o formulário usa `mb_substr`) e um
  `.gitattributes` para guardar os arquivos com LF e reconhecer os binários.
- O README de um site novo sai só com o que vale para ele: sem Sumário, sem "O que vem pronto" e sem a
  instalação do Green Panel; a seção do painel vira "Painel para o cliente".

## 3.4.1 - 2026-12-17

- **Manutenção:** qualquer endereço mostra a manutenção. Antes, um endereço que a pasta `manutencao/` não tinha, como
  `/contato`, dava o erro cru do Apache. Com o site antigo em `manutencao/`, os endereços dele abrem e os outros vão
  para o `manutencao/404.php`. O README mostra como a página responder 503, para o Google saber que é passageiro.
- **Homologação:** `'homologacao'` em `inc/site.php` diz quando o site fica fora dos buscadores. Sem preencher,
  continua valendo a subpasta. Um site que fica de vez numa subpasta usa `false`.
- **Trechos de código:** com eles, a regra de segurança aceita só os scripts com o nonce e os que eles carregarem
  (`'strict-dynamic'`). Antes, aceitava script de qualquer endereço https. Os scripts do `header.php` e do
  `footer.php` levam o nonce.
- `npm test` roda antes os testes de unidade, em `tools/unidade.php`, como no site da NOVA studio.
- O `dist/` entra no ignore do ftpsync, com `npm run novo` e `npm run painel`. O README de "Publicar por FTP"
  explica o `npm run pacote` e a pasta `manutencao/`.
- No `header.php`, o endereço principal (canonical) ficou mais fácil de ler.

## 3.4.0 - 2026-12-17

Vindo do site da NOVA studio, onde foi feito e testado primeiro.

- **Um SCSS por bloco:** `css/blocos/_banner.scss` tem o estilo de `inc/blocos/banner.php`, e assim para cada bloco. `npm run modulo` cria o estilo do bloco novo lá.
- **JavaScript em módulos:** cada arquivo de `js/` usa `import` e `export`, e o `js/main.js` liga tudo. As funções do site saem de `window`, e o `js/ready.js` sai: os exemplos estão no fim do `main.js`.
- **`npm run novo` pergunta os blocos:** os que ficam de fora saem com o estilo, a linha nas páginas e o módulo do painel.
- **Menu do celular** fecha ao escolher um item, ao tocar fora e com Esc.
- **SEO com o Green Panel 0.17:** `inc/paginas.php` liga cada página ao módulo dela em Páginas. O `header.php` usa o título, a descrição, o compartilhamento, o canonical, o noindex e o nofollow de lá, e o `/sitemap.xml` tira as páginas escondidas.
- **Integrações:** Pixel da Meta, verificação do Search Console e trechos de código, com nonce na regra de segurança.
- `.htaccess`: a regra da manutenção do painel, com a pasta `manutencao/`.
- O endereço do site pode vir do `CMS_URL` do `mail/.env`, e o site numa subpasta fica fora dos buscadores.
- `npm run pacote` monta em `dist/` o que vai para o servidor.
- `npm test` funciona com o site em manutenção e ignora links com `#`.

## 3.3.0 - 2026-12-16

- `npm run testar:painel` envia o formulário de contato para um servidor de e-mail falso e testa o JavaScript do painel: prévia, fotos, ordem e aviso ao sair.
- O teste das funções repetidas cobre também o período no ar e o mapa.
- `.htaccess`: cabeçalho HSTS. Em HTTPS, o navegador passa a abrir o site só com certificado válido, por 6 meses.
- Bolinhas do carrossel com área de toque de 24 pixels, e links da política de privacidade sublinhados.

## 3.2.2 - 2026-12-16

- Testado no PHP 8.0, 8.3 e 8.5, sem avisos.
- `SERVIDOR=http://localhost:8185 npm test` testa em outro Apache, para conferir outra versão do PHP. Vale também para o `npm run testar:painel`.

## 3.2.1 - 2026-12-16

- Links para ligar funcionam com 0800, 4004 e números sem DDD.

## 3.2.0 - 2026-12-16

- jQuery 4.1. O código do esqueleto não precisou mudar, e o arquivo das bibliotecas ficou 8 KB menor.
- Ao trazer um plugin de um site antigo, teste: o jQuery 4 tirou funções como `$.isArray()`, `$.trim()` e `$.type()`. Veja "Plugins de jQuery" no README.

## 3.1.0 - 2026-12-16

- Precisa do Node 26: `nvm use 26.15.0`. Com uma versão antiga, `dev`, `build` e `novo` param e avisam.
- Sass, esbuild, sharp, ESLint, Stylelint, Prettier e Playwright nas versões atuais. O `npm audit` não aponta mais nada.
- Os arquivos gerados servem para o Chrome e o Edge 100, o Firefox 100 e o Safari 15, ou mais novos. O Safari 14 saiu.
- As regras do ESLint foram para `tools/eslint.config.js`, o formato que a versão nova exige.
- O jQuery continua no 3.7.

## 3.0.0 - 2026-12-16

Precisa do PHP 8.0. Os nomes mudaram para ficar iguais aos do Green Panel. Um site pronto não precisa mudar: ele tem a própria cópia de tudo.

| Antes | Agora |
|---|---|
| `$title`, `$description` | `$titulo`, `$descricao` |
| `$image`, `$canonical`, `$noindex` | `$imagem`, `$enderecoPrincipal`, `$foraDosBuscadores` |
| `$tem_mapa` | `$temMapa`, e assim em todas as variáveis do PHP |
| `bloco('galeria', ['albuns' => ...])`, `bloco('agenda', ['eventos' => ...])` | `['itens' => ...]`, como no banner |
| `foto($imagem, $alt, $tamanho, $atributos, $celular)` | `foto($imagem, $alt, $tamanho, $celular, $atributos)` |
| `scrolledHeader()`, `onImgLoad()` | `marcarRolagem()`, `aoCarregarImagem()` |
| `mapDisableScroll()`, `checkView()` | `travarMapas()`, `mostrarAoRolar()` |

- Quatro espaços em todos os arquivos, no lugar de tabs no JavaScript e no SCSS.
- `npm run modulo -- depoimentos` cria um bloco e, com o painel, o módulo para o cliente editar.
- `npm run testar:painel` monta um site temporário com o painel, testa os dois juntos e confere se as funções repetidas dão o mesmo resultado.
- Guia de estudo em `tools/guia-de-estudo.md`: o caminho de um pedido, a ordem de leitura e três exercícios.
- No SCSS, as classes aparecem com o nome inteiro, para a busca do editor encontrar.
- A agenda funciona sem o painel e escreve a data por extenso.
- O banner que se mexe tem um botão de pausa.
- A página inicial já vem com um `<h1>`, e o `npm test` cobra um em cada página.
- Segunda trava das pastas privadas no `.htaccess`, para hospedagens que ignoram a primeira.
- O mapa em `inc/site.php` aceita um endereço ou o código de "Incorporar um mapa". O link longo da barra do navegador, só no painel.
- Um arquivo novo em `inc/` entra sozinho na verificação do PHP, e um bloco novo lê sozinho o módulo de mesmo nome.

## 2.8.0 - 2026-12-16

- O verificador de PHP agora é o PHP_CodeSniffer, com as regras em `tools/phpcs/regras.xml`. O Avast confundia o arquivo de regras do anterior com um vírus, e ele ia junto para cada site novo.
- Testado também no Node 26.

## 2.7.0 - 2026-12-16

- Mapa sempre visível, sem botão. Aceita o link de compartilhar do Google Maps (no painel) ou o código de "Incorporar um mapa". A página de privacidade cita o Google quando há mapa.
- No bloco do mapa, `busca` passou a se chamar `lugar`.
- Código reescrito para ficar mais legível: dados em cima e HTML embaixo, funções pequenas e linhas curtas. As regras estão no README.
- Funções novas: `atributos()`, `classes()` e `linhas()`. Bloco novo: campo de formulário.
- `inc/site.php` ficou só com os dados do site. O resto foi para `inc/inicio.php`.
- `npm run painel` apaga as telas da versão anterior ao atualizar.

## 2.6.0 - 2026-12-16

- Bloco novo: agenda, em ordem de data, que tira sozinha o que já passou.
- Mapa e pop-up também leem do painel. O mapa entrou na página de contato.
- Pop-up: o título passa a aparecer mesmo quando não há texto nem botão. Para uma imagem com link, use só `alt`.

## 2.5.0 - 2026-12-16

- Green Panel opcional: `npm run novo` pergunta se inclui, e `npm run painel` instala ou atualiza num site pronto. Banner, galeria, contato, redes e WhatsApp leem dele.
- Blocos novos: galeria com ampliação e dados de contato.
- Banner: foto para celular, e o banner só de imagem aparece inteiro, com a foto toda como link.
- `foto()` aceita uma versão para celular.

## 2.4.0 - 2026-12-16

- Blocos prontos: banner, WhatsApp, redes sociais, mapa e pop-up, com demonstração em `/blocos`.
- `$noindex` tira uma página dos buscadores.

## 2.3.0 - 2026-12-16

- `npm test` abre o site e confere páginas, menu, formulário, 404 e bloqueios.
- Scripts só em arquivos. Analytics e Tag Manager pelo código em `inc/site.php`.
- Função `foto()` e tamanhos menores gerados pelo build. Fotos de celular saem com a rotação certa.
- Vídeos do YouTube, do Vimeo e .mp4 abrem na galeria.
- Font Awesome opcional, com `$usa = ['fontawesome']`. O ícone do menu virou SVG.
- PHPMailer 7.5, com correções de segurança.
- `.github/` pronto para quando houver repositório.

## 2.2.0 - 2026-12-16

- Comando `npm run novo` para criar um site a partir do esqueleto.
- Formulário: aviso no campo com erro, falha do servidor não conta no limite de envios e página de privacidade.
- Um endereço só por página, sem `.php`. `header.php` e `footer.php` não abrem sozinhos.
- FTP: `ignore` impede o envio de senhas, backups e arquivos de desenvolvimento.
- Páginas em subpastas: funções `url()` e `arquivo()`, com a pasta do site descoberta sozinha.
- `npm run dev` refaz a `.webp` de uma imagem trocada e gera a versão final ao sair com Ctrl+C.
- Teste pelo celular na rede local, sem forçar HTTPS.
- Parágrafos e títulos herdam a cor da seção. Animações `.a-el` só escondem o conteúdo com o JS funcionando.
- Logo e imagem de compartilhamento em `inc/site.php`.
- Saíram easeScroll, hamburgers e blocos vazios. Tempos das classes `.delay-*` corrigidos.

## 2.1.1 - 2026-12-12

- Raiz mais enxuta: build e histórico em `tools/`, robots e sitemap em `seo/`, regras de verificação no `package.json`.

## 2.1.0 - 2026-12-12

- Formulário: avisa quando o envio é rápido demais em vez de dizer que enviou, mantém o que foi digitado quando dá erro, limita envios por IP e protege o cookie de sessão.
- Acessibilidade: cor padrão com contraste adequado, foco visível no teclado, link "Pular para o conteúdo" e respeito a quem pede menos movimento.
- Desempenho: Swiper e GLightbox só nas páginas que usam, Bootstrap só com o necessário, fontes no próprio site, imagens WebP, compactação e cache.
- Segurança: HTTPS forçado, cabeçalhos de segurança e bloqueio de `inc/` e `tools/`.
- SEO: `robots.txt`, `sitemap.xml`, dados estruturados e favicon.
- Organização: dados do site e menu em `inc/`, página ativa marcada pelo PHP.
- Ferramentas: ESLint, Stylelint, Prettier, PHP-CS-Fixer e `.editorconfig`.

## 2.0.0 - 2026-12-12

- Bootstrap 5, Swiper e GLightbox no lugar de Bootstrap 4, Owl Carousel e Fancybox.
- Build com npm, Sass e esbuild no lugar do Grunt.
- Formulário com PHPMailer e dados de acesso em `mail/.env`.

## 1.0.0

- Versão original, guardada no primeiro commit.
