# Guia de estudo

Como o Alicerce e o Green Panel funcionam por dentro, e por onde começar a ler. Abra os arquivos no editor enquanto lê: cada parada cabe em uma tela ou duas.

Os caminhos que começam com `cms/` são do painel. Os outros são do Alicerce.

## As duas ideias que explicam quase tudo

1. **Os dados vêm primeiro, e o HTML só mostra.** Em todo arquivo com HTML, o PHP prepara as variáveis no topo. Quando algo aparece errado na tela, o problema quase sempre está em cima, e não nas tags.
2. **O site não depende do painel.** Cada bloco aceita dados escritos na página. Se a página não passa nada, ele pergunta ao painel. Se não há painel, não mostra nada.

## O caminho de uma página

O que acontece quando alguém abre `/contato`:

| Passo | Arquivo | O que faz |
|---|---|---|
| 1 | `.htaccess` | Troca `/contato` por `contato.php` e barra as pastas privadas |
| 2 | `contato.php` | Define `$titulo` e `$descricao` e inclui o `header.php` |
| 3 | `header.php` | Chama `inc/site.php` e escreve o começo do HTML |
| 4 | `inc/site.php` | Traz os dados do site e o menu. No fim, chama `inc/inicio.php` |
| 5 | `inc/inicio.php` | Carrega as funções e, com `comPainel()`, troca os contatos pelos do painel |
| 6 | `contato.php` | Continua depois do `header.php`. Aqui, `bloco('mapa')` abre `inc/blocos/mapa.php` |
| 7 | `footer.php` | Fecha o HTML e carrega o JavaScript |

## O caminho de um salvamento no painel

O que acontece quando o cliente clica em **Publicar** num banner:

| Passo | Arquivo | O que faz |
|---|---|---|
| 1 | `cms/admin/telas/item.php` | O formulário envia `acao=publicar-item`, o token e os campos em `f[...]` |
| 2 | `cms/admin/index.php` | Poucas linhas. Entrega o pedido para `Painel::atender()` |
| 3 | `cms/nucleo/Painel.php` | Procura a ação na lista `ACOES`, confere o token e quem pode |
| 4 | `cms/nucleo/Acoes/Conteudo.php` | O método `publicar()` grava e publica de uma vez só |
| 5 | `cms/nucleo/Campos.php` | Confere cada campo conforme o `modulo.php`. Se algo está errado, lança um `Aviso` |
| 6 | `cms/nucleo/Itens.php` | Guarda o rascunho, publica e anota no registro |
| 7 | `cms/nucleo/Banco.php` | O único lugar que fala com o SQLite ou o MySQL. As tabelas ficam em `Esquema.php` |
| 8 | `cms/nucleo/Resposta.php` | Manda o navegador para a lista. Por isso recarregar a página não salva de novo |

E na volta, quando um visitante abre o site: `bloco('banner')` → `doPainel()` na ponte `cms/alicerce.php` → `Site::dados()` → `Itens::noSite()`, que só devolve o que foi publicado.

## Ordem de leitura

Do mais simples para o mais difícil. Pare quando quiser: cada etapa já serve sozinha.

**Alicerce**

1. `contato.php` e `inc/site.php`: uma página e os dados dela.
2. `inc/html.php`: as funções pequenas que todo o resto usa, como `e()` e `atributos()`.
3. `inc/blocos/contato.php` e depois `inc/blocos/banner.php`: o mesmo formato, do simples ao completo.
4. `inc/blocos.php`, `inc/painel.php` e `inc/sem-painel.php`: como um bloco acha os dados, com e sem o painel. A
   ponte com o painel, `cms/alicerce.php`, fica no Green Panel.
5. `js/blocos.js`: o comportamento do banner e do pop-up.
6. `mail/mail-contato.php`: o envio do formulário, com as proteções contra spam.

**Painel**

1. `cms/modulos/agenda/modulo.php`: um módulo é só uma lista que descreve os campos.
2. `cms/nucleo/Painel.php`: comece pelas listas `TELAS` e `ACOES`. Elas são o índice do painel.
3. `cms/nucleo/Telas.php` junto com `cms/admin/telas/imagens.php`: de onde vêm os dados de uma tela. As telas maiores
   têm a sua parte em `cms/nucleo/Telas/`, como `Lista.php` e `Formulario.php`.
4. `cms/nucleo/Acoes/Conteudo.php` e `cms/nucleo/Itens.php`: rascunho, publicação e "desfazer".
5. `cms/nucleo/Campos.php`: como cada tipo de campo é conferido.
6. `cms/admin/js/painel.js`: liga os outros arquivos de JavaScript, um por assunto.
7. `testes/painel/`, na pasta do painel: um arquivo por área, que lê como uma lista do que ele precisa fazer.

Deixe para o fim `Mapa.php`, `Previa.php` e `Imagens.php`. Funcionam bem e mudam pouco.

## Três exercícios

Faça num site de teste, criado com `npm run novo` e com o painel incluído. Assim, nada do que errar importa. Antes, ligue o Node certo: `nvm use 26.15.0`.

### 1. Uma página nova

Crie a página `/servicos`, com um título, e ponha no menu.

- Copie a estrutura de `privacidade.php`: variáveis, `header.php`, `<main id="conteudo">`, um `<h1>` e `footer.php`.
- O menu fica no fim de `inc/site.php`.

**Deu certo se** `npm test` mostrar `ok página /servicos`. Apague o `<h1>` e rode de novo, para ver o teste reclamar.

### 2. Um módulo com um campo a mais

Rode `npm run modulo -- depoimentos`, ponha `bloco('depoimentos')` na página inicial e publique um depoimento no painel. Depois, acrescente o campo **Cidade**. São três lugares:

1. O banco: crie `inc/painel/modulos/depoimentos/migracoes/002_cidade.php`.
2. O formulário: um campo `cidade`, do tipo `texto`, em `inc/painel/modulos/depoimentos/modulo.php`.
3. O site: mostre em `inc/blocos/depoimentos.php`, só quando estiver preenchido.

<details>
<summary>A migração pronta</summary>

```php
<?php

use Cms\Banco;

return static function (): void {
    Banco::criarColuna('mod_depoimentos', 'cidade', 'texto?'); // o ? deixa ficar vazio
};
```

A 001 não muda mais: os sites que já rodaram não passam por ela de novo.
</details>

**Deu certo se** o campo aparecer no painel, a cidade no site, e o depoimento antigo, sem cidade, continuar normal.

### 3. Uma mudança no painel, começando pelo teste

Faça a tela **Imagens** dizer quantas existem: "62 imagens". Este é na pasta do painel (`0greenpanel`), num ramo separado: `git switch -c exercicio`.

1. Em `testes/painel/imagens.php`, na função `testarPaginas()`, acrescente: `confere('diz quantas imagens existem', str_contains($primeira, '62 imagens'));`
2. Rode `composer test` e veja falhar. Um teste que nunca falhou pode não estar testando nada.
3. Faça passar. Os dados vêm de `Telas\Lista::pagina()`, em `cms/nucleo/Telas/Lista.php`, o texto fica em `cms/nucleo/textos/pt-br.php`, e o HTML, em `cms/admin/telas/imagens.php`.

<details>
<summary>Uma solução</summary>

```php
// Telas\Lista::pagina(): conte uma vez e devolva junto
$total = Banco::contar($tabela);
$paginas = max(1, (int) ceil($total / $porPagina));
// ... e no return
'total' => $total,

// textos/pt-br.php
'texto.total_de_imagens' => '%d imagens',

// telas/imagens.php, depois do formulário de envio
<p class="dica"><?= e(t('texto.total_de_imagens', $total)) ?></p>
```
</details>

**Deu certo se** `composer test` e `npm run lint` passarem. Para voltar ao que era: `git restore .` e `git switch main`.

## Quando travar

- **Apareceu um erro do PHP:** no computador, ele sai na própria página. O do painel vai para o registro do Apache (`C:/xampp/apache/logs/error.log`).
- **Onde isto é feito?** Copie um texto que aparece na tela e procure no editor (Ctrl+Shift+F). No painel, ele está em `textos/pt-br.php`, e a chave dele leva ao arquivo. No CSS, procure o nome inteiro da classe, como `banner-texto`.
- **O que esta linha faz ali?** `git log -S "trecho da linha"` mostra quando ela entrou e por quê.

As regras de escrita estão no README, em "Escrever código", e em `docs/guia-de-codigo.md`, no painel. Uma delas vale
para os dois: um assunto por arquivo, em até cerca de 250 linhas. Passou disso, divida pelas partes que já têm um
comentário de título. `npm run testar:ferramentas`, no Alicerce, e `composer test`, no painel, avisam acima de 300.
