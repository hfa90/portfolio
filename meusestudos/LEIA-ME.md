# Meus estudos

Plataforma de estudos para o concurso SEDUC/AM, Assistente Técnico. Sem instalação nem etapa de build.

- `index.html`, `estilo.css`: página e visual
- `app.js`: telas, cronômetro, simulados e revisões
- `dados.js`: gravação no aparelho, login e sincronização (Supabase no site, banco da página no claude.ai)
- `supabase.sql`: tabela e regras de acesso, para rodar uma vez no SQL Editor do Supabase
- `marca.js`, `logo.svg`: logo do guaraná e carregamento, que acompanham o ponteiro
- `plano.js`: cronograma importado da planilha (o id é a linha da planilha)
- `apostilas.js`: links das apostilas gratuitas por matéria e por assunto (só o endereço, sem copiar o conteúdo)
- `questoes.js`: banco de questões. A primeira alternativa é a correta; o app embaralha.
- `testes/fluxo.js`: teste dos fluxos principais, para rodar no console com a página aberta localmente

Para abrir no computador, dê dois cliques em `index.html`. É preciso entrar com a sua conta para ver o conteúdo.

- `concurso.js`: vagas por município (Edital 01/2026) e dados do concurso de 2018.
- `chances.js`: tela Chances, com a curva dos concorrentes, a nota de corte estimada e os assuntos que mais rendem pontos.

A tela de entrada organiza o acesso e protege os dados de cada conta no Supabase. Os arquivos do site, inclusive as questões, são públicos.
- `emails/`: modelos dos e-mails de confirmação e de troca de senha, para colar no Supabase (Authentication, Emails). As imagens são carregadas do site.
- `celular.css`: letra, medidas e janelas no padrão do iPhone. `leitor.js` e `lib/`: leitor de PDF (pdf.js, licença Apache 2.0).
- `apostilas/pdf/`: cópias só de obras com licença aberta, reprodução permitida ou textos de lei; a licença de cada uma está em `PDFS`, no fim de `apostilas.js`. `apostilas/capas/`: miniaturas.
- `testes/telas.js`: `await medir()` procura conteúdo cortado ou vazando em 13 tamanhos de tela.
