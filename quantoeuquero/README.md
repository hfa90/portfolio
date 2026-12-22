# Quanto Eu Quero

Assessor de metas financeiras. A pessoa fala, escreve ou fotografa o que gastou; o app organiza, calcula o disponível do dia, diz se uma compra cabe no mês e acompanha o prazo de cada meta. Funciona no celular e no computador, sem cadastro.

## Como entende as informações

- **Texto e voz** (`js/parse.js`): regras em português para fala informal ("gastei cinquentinha no mercado ontem", "20 no almoço e 15 no uber"). A voz usa o serviço de transcrição do navegador.
- **Imagens**: leitura no próprio aparelho com Tesseract.js (`vendor/leitura/`), para nota, comprovante e tela de compra.
- Nada é gravado sem a pessoa conferir.

## Dados

Ficam no `localStorage` do navegador. Não há servidor nem rastreamento, e a CSP bloqueia envio para outros domínios. O backup é um arquivo `.json`, com senha opcional (AES-256-GCM, PBKDF2 com 600 mil iterações). Sem senha, o conteúdo é legível.

## Estrutura

- `js/core.js`: contas, situação das metas, orçamento, recomendações e backup
- `js/parse.js`: interpretação de frases e de texto lido em imagens
- `js/app.js`: telas e ações
- `sw.js`: uso sem internet e recebimento de imagens compartilhadas (ao publicar mudanças, aumente `VERSION`)

HTML, CSS e JavaScript puros, sem build. Fonte IBM Plex Sans (OFL). Tesseract.js (Apache 2.0).
