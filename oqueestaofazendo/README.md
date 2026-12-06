# O que estão Fazendo? 👀

Plataforma cidadã para acompanhar, em tempo real, o que senadores, deputados e vereadores estão fazendo — projetos, leis, tramitação e gastos — e opinar sobre isso.

**Ao vivo:** https://haydenfernandes.com.br/oqueestaofazendo/

![logo](assets/img/logo.png)

## O que tem

- **Ache seu estado** pelo mapa em grade, pela busca rápida (`/` ou `Ctrl+K`) ou pela localização do celular.
- **Senadores** (API do Senado) e **deputados federais** (API da Câmara) de cada estado, com fotos, partido e contato.
- **Projetos e propostas** de cada parlamentar desde fev/2023, com filtro “só projetos de lei e PECs”.
- **Página da proposta** com situação, autoria, último despacho e linha do tempo da tramitação.
- **Gastos da cota parlamentar** dos deputados federais.
- **Feed “Acabou de chegar no Congresso”** que se atualiza sozinho a cada 2 minutos.
- **Comentários com respostas e curtidas** e **Termômetro do povo** (aprovo/reprovo), ao vivo via Supabase Realtime.
- **Compartilhar** no WhatsApp, Facebook, Instagram, X e Telegram com **link curto** (`?s=AbC123`).
- Navegação **sem login**; para comentar/votar, **cadastro rápido** (nome + e-mail + senha, ou link mágico).
- **Deputados estaduais e vereadores**: não existe API nacional; as tabelas `parlamentares_locais` e `proposicoes_locais` recebem esses dados. Enquanto vazias, a página leva ao site oficial da Assembleia/Câmara Municipal.

## Stack

HTML + CSS + JavaScript puro (sem build), hospedado no GitHub Pages. Backend: Supabase (Auth, Postgres com RLS, Realtime).

## Configuração do Supabase (uma vez)

1. Abra o projeto no Supabase → **SQL Editor** → cole e rode [`supabase/schema.sql`](supabase/schema.sql).
2. **Authentication → URL Configuration**: em *Site URL* coloque `https://haydenfernandes.com.br/oqueestaofazendo/` e adicione a mesma URL em *Redirect URLs*.
3. (Opcional) **Authentication → Providers → Email**: desligue *Confirm email* para o cadastro ser instantâneo.

A chave `anon` em `assets/js/config.js` é pública por definição; quem protege os dados são as políticas RLS do `schema.sql`.

## Rodar localmente

```bash
python -m http.server 5173
# abra http://localhost:5173
```

## Fontes

- Senado Federal — https://legis.senado.leg.br/dadosabertos
- Câmara dos Deputados — https://dadosabertos.camara.leg.br
- IBGE Localidades — https://servicodados.ibge.gov.br
