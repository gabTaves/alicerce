# Atualizar um site do Alicerce 4 para o 5

O Alicerce 5 muda só a ligação com o Green Panel: tudo o que o site sabe do painel passou para a ponte
`cms/alicerce.php`, que vem com o painel a partir da 0.21.0. O resto do site (páginas, blocos, CSS, JavaScript)
continua igual. Um site sem o painel não precisa mudar nada.

Não há pressa: o Green Panel 0.21 ainda cumpre o contrato 1, o de um site do Alicerce 4. A tabela de
compatibilidade está no README, em "Green Panel (opcional)".

## O que o `npm run painel` faz sozinho

No Alicerce, `npm run painel -- --site <pasta>`. Além de atualizar o painel, ele confere três arquivos do site:

- `inc/painel.php`
- `inc/identidade.php` (desde o Alicerce 4.2.0)
- `tools/unidade.php` (os testes do `inc/identidade.php`)

Se os que o site tem estão como vieram de alguma versão 4.x do Alicerce (ele compara com as tags do git do
Alicerce), ele troca todos pelos do 5 e acrescenta o `inc/sem-painel.php`. A mensagem diz "Ponte do Alicerce 5
(contrato 2)", e o commit da atualização leva tudo junto.

Se algum foi mudado no site, ele não troca nenhum (são trocados juntos ou nada) e diz quais foram mudados. O site
continua no contrato 1, funcionando. Aí, siga os passos abaixo.

## À mão, quando o site mudou algum desses arquivos

1. Guarde o que o site mudou no `inc/painel.php`. Num site da NOVA, por exemplo, pode haver funções a mais.
2. Copie do Alicerce 5 o `inc/painel.php` e o `inc/sem-painel.php`. Uma função própria do site, que não é da
   ponte, vai para outro arquivo de `inc/` (carregado no `inc/inicio.php`), não para o `inc/painel.php`.
3. Copie o `inc/identidade.php`. A função `identidadeDoPainel()` saiu dele e agora vem da ponte, já com os
   `<link>` prontos: `identidadeDoSite()` recebe `['icones' => [...], 'imagem' => ..., 'nome' => ...]`.
4. No `tools/unidade.php`, troque o grupo "Identidade do site" pelo do Alicerce 5 e acrescente
   `require __DIR__ . '/../inc/sem-painel.php';` junto dos outros `require`.
5. Opcional: no `inc/inicio.php`, leve o bloco "Erros aparecem na tela só no computador de desenvolvimento" para
   antes dos `require`, como no Alicerce 5. Assim, o aviso de contrato do painel aparece na tela.
6. Rode `npm test`. O `header.php`, os blocos e as páginas não mudam: as funções têm os mesmos nomes.

## Como saber se deu certo

- O `inc/painel.php` tem `const CONTRATO_DO_PAINEL = 2;`.
- `npm test` passa, e o painel abre em `/cms/admin/`.
- `npm run sites`, no Alicerce, mostra o site com o painel em dia.
