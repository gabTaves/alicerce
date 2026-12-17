# Segurança

## Versões que recebem correção

Só a versão mais nova. Um site já feito não se atualiza sozinho: o CHANGELOG diz o que mudar nele.

## Como avisar de uma falha

Não abra uma issue pública: ela mostraria a falha antes de existir a correção.

Use o aviso privado do GitHub, na aba **Security** do repositório, em **Report a vulnerability**. Conte o que a falha
permite, os passos para repetir e a versão do Alicerce (está no `package.json`). Você recebe uma resposta em até
7 dias.

## O que o Alicerce já faz

- regra de segurança (Content-Security-Policy) no `.htaccess`: script só em arquivo, nada solto na página
- pastas internas (`inc/`, `vendor/`, `dados/`, `tools/`) e arquivos de configuração bloqueados no navegador
- HTTPS obrigatório e HSTS no servidor
- formulário com campo invisível, tempo mínimo, token de sessão e limite de envios por IP
- senhas do e-mail só no `mail/.env`, fora do git e do pacote de publicação
