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
- **Governo do estado, deputados estaduais, prefeitura e vereadores**: eleitos importados dos dados abertos do TSE (2022 e 2024).
- **Ficha na Justiça**: motivos de cassação/indeferimento registrados pelo TSE + ocorrências (investigações, processos, condenações) cadastradas pela moderação sempre com fonte oficial + atalhos para STF, CNJ e Justiça Eleitoral.
- **Promessas de campanha**: cidadãos sugerem com link da fonte, a moderação aprova e acompanha o status (em andamento, cumprida, quebrada…).
- **Perfil do usuário**: favoritos (seguir políticos e projetos), meus comentários, editar nome/estado, trocar senha.
- **Popups e e-mails com a cara do site**: diálogos próprios (nada de `confirm()` do navegador), página de boas-vindas ao confirmar o e-mail e templates de e-mail temáticos.

## Stack

HTML + CSS + JavaScript puro (sem build), hospedado no GitHub Pages. Backend: Supabase (Auth, Postgres com RLS, Realtime).

## Configuração do Supabase

1. **SQL Editor**: rode [`supabase/schema.sql`](supabase/schema.sql) e depois [`supabase/002_perfil_eleitos_promessas.sql`](supabase/002_perfil_eleitos_promessas.sql).
2. **Authentication → URL Configuration**: *Site URL* = `https://haydenfernandes.com.br/oqueestaofazendo/` e a mesma URL em *Redirect URLs*.
3. **Authentication → Email Templates**: cole os HTMLs de [`supabase/email-templates/`](supabase/email-templates):
   | Template | Arquivo | Assunto sugerido |
   |---|---|---|
   | Confirm signup | `confirmar-cadastro.html` | 🗳️ Confirme seu e-mail e vire fiscal do povo |
   | Magic Link | `link-magico.html` | ✨ Seu link para entrar no O que estão Fazendo? |
   | Reset Password | `recuperar-senha.html` | 🔑 Crie uma senha nova |
   | Change Email Address | `trocar-email.html` | 📬 Confirme seu novo e-mail |
4. (Opcional) **Project Settings → Authentication → SMTP**: configure um SMTP próprio para o remetente aparecer como “O que estão Fazendo?” em vez de “Supabase Auth” (o SMTP padrão também tem limite baixo de envios por hora).
5. **Importar os eleitos do TSE** (~71 mil registros, sem CPF/e-mail):
   ```powershell
   $env:SUPABASE_SERVICE_ROLE_KEY = "<service_role key: Settings > API Keys>"
   python scripts/importar_tse.py
   ```
   Rode de novo sempre que o TSE atualizar os arquivos (a importação é idempotente).

### Moderação (pelo Table Editor do Supabase)
- **promessas**: marque `aprovada = true` depois de conferir `fonte_url`; atualize `status`, `status_nota` e `status_fonte` conforme o andamento.
- **ocorrencias**: cadastre investigações/processos/condenações com `target` (ex.: `p:camara:204528`, `p:senado:5672`, `p:local:<id do TSE>`) e **sempre** `fonte_url` oficial.

A chave `anon` em `assets/js/config.js` é pública por definição; quem protege os dados são as políticas RLS. **Nunca** coloque a `service_role` no site.

## Rodar localmente

```bash
python -m http.server 5173
# abra http://localhost:5173
```

## Fontes

- Senado Federal — https://legis.senado.leg.br/dadosabertos
- Câmara dos Deputados — https://dadosabertos.camara.leg.br
- IBGE Localidades — https://servicodados.ibge.gov.br
- TSE Dados Abertos — https://dadosabertos.tse.jus.br
