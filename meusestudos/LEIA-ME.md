# Meus estudos

Plataforma de estudos para o concurso SEDUC/AM, Assistente Técnico. Sem instalação nem etapa de build.

- `index.html`, `estilo.css`: página e visual
- `app.js`: telas, cronômetro, simulados e revisões
- `dados.js`: gravação no aparelho, login e sincronização (Supabase no site, banco da página no claude.ai)
- `supabase.sql`: tabela e regras de acesso, para rodar uma vez no SQL Editor do Supabase
- `marca.js`, `logo.svg`: logo e carregamento interativos
- `plano.js`: cronograma importado da planilha (o id é a linha da planilha)
- `apostilas.js`: links das apostilas gratuitas por matéria e por assunto (só o endereço, sem copiar o conteúdo)
- `questoes.js`: banco de questões. A primeira alternativa é a correta; o app embaralha.
- `testes/fluxo.js`: teste dos fluxos principais, para rodar no console com a página aberta localmente

Para abrir no computador, dê dois cliques em `index.html`. Sem entrar em uma conta, os dados ficam só no navegador.
