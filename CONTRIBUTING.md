# Como contribuir

O Alicerce é o começo de cada site: PHP puro, Sass e esbuild, pensado para ser lido e aprendido. Qualquer
mudança deve deixar o código tão fácil de entender quanto antes, e servir para qualquer site, não só para um.

## Antes de começar

- Para um erro ou uma ideia, abra uma issue antes do código: assim a gente combina o caminho.
- Para uma falha de segurança, **não abra issue**: siga o [SECURITY.md](SECURITY.md).
- Algo que nasceu num site (como a NOVA studio) entra aqui só depois de funcionar lá, e sem o que é daquele site.

## Preparar o computador

- PHP 8.0 ou mais novo, Composer, Node 26 (a versão está no `.nvmrc`) e o Apache do XAMPP ligado
- `composer install`, `composer install --working-dir=tools/phpcs` e `npm install`
- Para testar junto com o painel, a pasta `0greenpanel` (Green Panel) ao lado desta

## Ao mudar o código

1. Siga "Escrever código", no [README](README.md): nomes em português e sem abreviar, PHP em cima e HTML embaixo,
   comentários que explicam o porquê, linhas de até 120 letras.
2. Um bloco novo tem o mesmo nome em `inc/blocos/` e em `css/blocos/`. `npm run modulo -- nome` cria os dois.
3. Rode e deixe passar:

   ```
   npm run lint
   npm run build
   npm test
   npm run testar:painel
   ```

4. Escreva o que mudou no [tools/CHANGELOG.md](tools/CHANGELOG.md), na versão nova, e suba a `version` do
   `package.json` e do `package-lock.json`.

## Versões

O número segue o [Versionamento Semântico](https://semver.org/lang/pt-BR/): `MAIOR.MENOR.CORREÇÃO`.

- **Correção** (4.0.1): conserta algo sem mudar como se usa.
- **Menor** (4.1.0): acrescenta algo, e os sites feitos antes continuam iguais.
- **Maior** (5.0.0): muda algo que um site feito antes precisaria acompanhar.

Cada versão ganha uma tag no git, como `v4.0.0`, no commit que a publica.

## Commits e pull requests

- Um commit por assunto, com a mensagem em português dizendo o que muda para quem usa.
- O commit de uma versão começa pelo número: `4.0.0: ...`.
- No pull request, diga o que muda, por quê e como testou.
