# Quanto Eu Quero

Assessor de metas financeiras. A pessoa fala, escreve ou fotografa o que gastou; o app organiza, calcula o disponível do dia, diz se uma compra cabe no mês e acompanha o prazo de cada meta. Funciona no celular e no computador, sem cadastro.

## Como entende as informações

- **Texto e voz** (`js/parse.js`): regras em português para fala informal ("gastei cinquentinha no mercado ontem", "20 no almoço e 15 no uber"). A voz usa o serviço de transcrição do navegador.
- **Imagens**: leitura no próprio aparelho com Tesseract.js (`vendor/leitura/`), para nota, comprovante e tela de compra.
- Nada é gravado sem a pessoa conferir.

## Renda e plano por dia

Cada fonte de renda é fixa ou extra (por mês ou por dia trabalhado, com custo). O app compara o que sobra com o que as metas pedem, diz se cabe, se depende de extra ou quanto falta, e dilui o valor por dia. Renda extra só entra no limite de gastos depois de recebida.

## Espelhamento

`js/sync.js` liga os aparelhos por WebRTC. O QR code leva uma chave de uso único; um código de 4 dígitos é confirmado nas duas telas antes de qualquer dado passar. Depois disso os aparelhos guardam uma chave própria e se reconectam sozinhos quando estão abertos ao mesmo tempo. Tudo vai cifrado com AES-256-GCM. O servidor público do PeerJS só apresenta os aparelhos e, se for preciso, retransmite conteúdo cifrado. Cada registro tem a hora da última mudança, e vence a mais recente.

## Dados

Ficam no `localStorage` do navegador. Não há servidor nem rastreamento, e a CSP só libera o próprio site e o PeerJS. O backup é um arquivo `.json`, com senha opcional (AES-256-GCM, PBKDF2 com 600 mil iterações). Sem senha, o conteúdo é legível.

## Estrutura

- `js/core.js`: contas, situação das metas, orçamento, recomendações e backup
- `js/parse.js`: interpretação de frases e de texto lido em imagens
- `js/app.js`: telas e ações
- `sw.js`: uso sem internet e recebimento de imagens compartilhadas (ao publicar mudanças, aumente `VERSION`)

HTML, CSS e JavaScript puros, sem build. Fonte IBM Plex Sans (OFL). Tesseract.js e jsQR (Apache 2.0), PeerJS e qrcode-generator (MIT).
