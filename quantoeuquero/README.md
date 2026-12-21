# Quanto Eu Quero

App de metas para guardar dinheiro e segurar compras por impulso. Funciona no celular e no computador, sem internet e sem cadastro.

- **Metas:** cada meta é uma cédula com desenho próprio, impressa conforme o valor entra.
- **Vontades:** dê uma nota de 0 a 10 antes de comprar, espere e dê outra depois.
- **Gastos:** valor, motivo e sentimento em poucos toques.
- **Fôlego:** quantos dias a reserva de emergência paga o custo de vida.
- **Backup:** arquivo `.json`, com senha opcional (AES-256-GCM, PBKDF2 com 600 mil iterações).

## Privacidade

Os dados ficam no `localStorage` do navegador. Não há servidor nem rastreamento, e a CSP da página bloqueia envio para outros domínios. O backup sem senha é texto legível.

## Estrutura

- `js/core.js`: contas, validação e backup, sem interface
- `js/app.js`: telas e ações
- `css/app.css`: visual
- `sw.js`: uso sem internet (ao publicar mudanças, aumente `VERSION`)

HTML, CSS e JavaScript puros, sem etapa de build. Fontes Anybody e Figtree sob licença OFL, em `fonts/`.
