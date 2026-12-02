# Portal do Cliente — `portal.html`

Página onde cada funcionário entra com **matrícula** (usuário), **CPF** (senha) e um **PIN pessoal**
(4 a 6 números que ele mesmo cria no primeiro acesso), vê o cardápio,
pede **na quinzena (fiado)** ou **no PIX** (QR code com o valor certo) e acompanha o **histórico**
de tudo que já comprou — inclusive os pedidos que você lançou no painel.

Os pedidos caem direto no seu painel, com a etiqueta **"Portal do cliente"**.
Quando o cliente toca em **"Já paguei"** no PIX, o ticket mostra **"Cliente informou PIX dd/mm"** —
confira no banco e dê baixa normalmente em **Receber**.

## Atualização v8: Crédito — empréstimo e venda de vale-alimentação

**1. SQL (obrigatório, nesta ordem):** SQL Editor → cole o `portal-cliente.sql` inteiro → **Run**.
Depois **New query** → cole o `credito.sql` inteiro → **Run**. Os dois podem rodar de novo sem apagar nada.
**2. Publicar:** `index.html`, `style.css`, `app.js`, `app-credito.js` (novo), `sw.js`, `portal.html`, `portal.js`,
`portal-credito.js` (novo), `portal-credito.css` (novo), `portal-sw.js`, `portal.webmanifest`.
**3. Push (só se você já usa as notificações):** Edge Functions → `enviar-push` → cole de novo o
`supabase/functions/enviar-push/index.ts` → **Deploy**. Assim o pedido de empréstimo/VA chega no seu celular.

**Tudo começa DESLIGADO.** Painel → **Crédito → Regras e taxas**: defina os valores e ligue o empréstimo e/ou a venda de VA.
Só então a aba **Crédito** aparece no portal dos clientes.

### O que você controla (Painel → Crédito)
- **Regras e taxas:** valor mínimo e máximo, **limite padrão por cliente**, **seu caixa para emprestar** (teto do total
  na rua ao mesmo tempo), de quanto em quanto o cliente escolhe, quantos empréstimos ao mesmo tempo, juros compostos
  (parcelas iguais) ou simples, tarifa fixa, **aprovação automática até R$ X**, "só para quem está em dia".
  Para cada forma de pagamento (**diária, quinzenal, mensal**): ligar/desligar, juros por período e mínimo/máximo de parcelas.
  Diária pode pular domingo; quinzenal vence nos fechamentos de quinzena da loja. Multa e juros por dia de atraso.
  **Vale-alimentação:** porcentagem **ou** valor fixo que fica com você, venda mínima/máxima, limite por cliente no mês,
  cartões aceitos e o prazo do PIX. Do lado, uma prévia mostra parcela, total, seu ganho e o custo por mês que o cliente vê.
- **Pedidos:** o que espera você. Empréstimo novo → **Analisar**: aprova como veio ou muda valor, forma, parcelas e juros
  (o cliente vê as condições novas e o que ele tinha pedido). **Aprovar e já mandei o PIX** cria as parcelas na hora.
  Também aparecem os clientes que tocaram "Já paguei" e as vendas de VA para concluir.
- **Carteira:** cada empréstimo com parcelas, atraso, **Receber** (parte ou tudo, PIX/dinheiro/cartão/desconto em folha,
  pode perdoar multa), **desfazer** recebimento, **mudar data** de parcela, **dar baixa** (acordo/perdão) e **Cobrar no WhatsApp**.
  Embaixo, a agenda do que entra nos próximos 14 dias.
- **Clientes:** limite próprio por pessoa (maior para quem paga em dia, zero para quem atrasa), pausar empréstimo ou VA
  de alguém, e anotações. Mostra quantos já quitou e quantas parcelas já atrasou.
- Pedido novo toca o sino do painel e acende o número no menu **Crédito**. O cliente recebe aviso no portal
  (e push) quando você aprova, manda o PIX, recusa, ou quando ele quita.

### O que o cliente vê (Portal → Crédito)
- Simulador ao vivo: arrasta ou digita o valor, escolhe diária/quinzenal/mensal e o número de parcelas e vê na hora
  quanto recebe, o valor de cada parcela, as datas, os juros, o total e o **custo efetivo ao mês**.
- Confirma com a chave PIX, aceita as condições e digita o **PIN**. PIN errado conta tentativa igual ao login.
- Acompanha cada empréstimo, paga a parcela no PIX (QR code com o valor certo, já com o atraso, se tiver) e toca em "Já paguei".
- **Vender VA:** escolhe o cartão e o valor e vê "você recebe R$ X". Depois passa o cartão no caixa e você conclui.
- No cardápio aparece um lembrete quando a parcela vence hoje ou atrasou.

> ⚠️ **Antes de ligar, fale com seu contador ou advogado.** Emprestar dinheiro com juros como atividade, sem ser
> instituição autorizada pelo Banco Central, pode ser enquadrado como crime, e a lei limita os juros entre particulares.
> A troca de vale-alimentação por dinheiro é proibida pelas regras do PAT (Lei 14.442/2022) e pode gerar multa e
> descredenciamento da sua maquininha pela bandeira. O sistema faz as contas e registra tudo, mas a decisão de usar
> (e com quais taxas) é sua.

## Atualização v7: criar, editar e excluir acessos (com senha provisória)

**SQL (obrigatório):** rode o `portal-cliente.sql` inteiro de novo no SQL Editor. Não apaga nada.
**Publicar:** `index.html`, `style.css`, `app-portal.js`, `app-clientes.js`, `sw.js`, `portal.html`, `portal.css`, `portal.js`, `portal-sw.js`.

- **Painel → Portal → 👥 Acessos:** lista de todos os logins do portal, com busca e filtros (senha provisória,
  nunca entrou, bloqueados, desativados). **+ Novo acesso** pede matrícula (ou um usuário que você inventa, ex.: `ana01`),
  nome, cargo e o cliente do painel (para o histórico e o fiado aparecerem). Em **Ações**: editar, gerar senha provisória,
  apagar PIN, desbloquear, desativar/reativar e **excluir**. Excluir só tira o login: cliente, pedidos e fiado ficam.
- **Ficha do cliente (novo ou editar):** bloco **"Criar acesso ao portal"**. Marcou, digitou a matrícula, salvou:
  o acesso já nasce ligado àquele cliente. Se o cliente já tem acesso, a ficha mostra a situação e o botão
  **Gerar senha provisória**.
- **Senha provisória:** 8 letras/números (sem 0/O nem 1/I), vale **7 dias**, aparece **uma vez só** com os botões
  **Copiar mensagem** e **Enviar no WhatsApp** (mensagem pronta com o link, a matrícula e a senha).
  Gerar outra apaga a senha e o PIN antigos e tira a pessoa de todos os aparelhos.
- **No portal:** o cliente digita a matrícula e, no campo **"CPF ou senha"**, a senha provisória
  (maiúscula/minúscula e traço tanto faz) e em seguida cria **a senha dele** (6+ caracteres) e o **PIN**.
  Daí em diante entra com matrícula + senha + PIN. Quem usa CPF continua igual.

## Atualização v6: quinzena sem surpresa, estoque do dia, avaliações e pagamento online (InfinitePay)

**1. SQL (obrigatório):** SQL Editor → cole o `portal-cliente.sql` inteiro → **Run**. Pode rodar por cima de novo:
não apaga nada nem mexe em PIN, matrícula ou pedido. Se você ainda não tinha rodado a versão v3/push, este já inclui tudo.

**2. Publicar no site:** `index.html`, `style.css`, `app-portal.js`, `sw.js`, `portal.html`, `portal.css`, `portal.js`,
`portal-sw.js`. (Não publique `portal-cliente.sql`, `supabase/` nem `privado/`.)

**3. Pagamento online (uma vez, ~5 minutos):**
1. No app da InfinitePay, confira que o **Checkout/Link de pagamento** está habilitado e copie a sua **InfiniteTag**
   (o nome que aparece com **$** na frente).
2. Supabase → **Edge Functions** → **Deploy a new function** → **Via Editor** → nome `pagamento-online`
   (exatamente assim) → cole todo o `supabase/functions/pagamento-online/index.ts` → **Deploy**.
3. Abra a função → **Details** → **desligue "Verify JWT"** → Save. (A InfinitePay chama sem login. Mesmo assim ninguém
   consegue "fingir" um pagamento: a função sempre pergunta à própria InfinitePay se a transação foi paga e confere o valor.)
4. Não precisa de Secret. Só se o portal mudar de endereço, crie o Secret `PORTAL_URL` com o endereço novo do `portal.html`.
5. No painel: **Portal → 💳 Pagamento online** → digite a InfiniteTag (sem o $) → **Salvar**.
6. **Teste com um valor pequeno:** peça algo barato pelo portal, escolha **Pagar agora**, pague no PIX e veja o pedido
   virar **pago** sozinho no painel. Se não virar: Edge Functions → `pagamento-online` → **Logs**.

Para desligar: o mesmo lugar no painel → **Desligar**. O portal volta para o PIX copia e cola de antes.
As taxas são as da sua conta InfinitePay (PIX e cartão), descontadas por ela, não pelo sistema.

### O que mudou para o cliente
- **Quinzena sem surpresa:** o cartão do topo mostra o período (ex.: *16/11 a 30/11*), **quanto vai pagar no fechamento**,
  quantos dias faltam, quanto já gastou e quanto do limite ainda tem. Tocando nele abre **"Sua quinzena"** com a lista
  dos pedidos do período e o botão **Pagar agora**.
- **Aviso de 80% do limite:** a partir de 80% aparece um aviso amarelo no cardápio; na sacola ele vê
  *"com este pedido você chega a 92% do limite"*; quando acaba, o aviso fica vermelho e explica como liberar.
- **Estoque do dia:** com pouca quantidade o prato mostra **"Últimas 3 de hoje"** / **"Resta só 1!"**; quando acaba,
  fica cinza com **"Acabou hoje"** e não dá para pedir. Se duas pessoas tentarem a última, só uma consegue.
- **"Como estava?"** algumas horas depois do pedido aparece um cartão com cada item e 👍/👎, mais um recado opcional.
  Um toque no ✕ dispensa. Com 5 votos ou mais, o cardápio mostra **"👍 92% aprovam"** (só se for 60% ou mais).
- **Pagar agora (PIX ou cartão):** com a InfiniteTag ligada, o botão de pagar leva para o checkout seguro da
  InfinitePay. Pagou, volta para o portal com **"Pedido pago!"** e a mensagem do WhatsApp já diz *pago online ✅*.
  Não precisa mandar comprovante. Vale para pedido novo, para um pedido em aberto e para quitar a quinzena inteira.

### O que mudou no painel (Portal)
- **📦 Estoque do dia:** para cada produto, quantos saem por dia (vazio = sem limite), quantos já saíram hoje e quantos
  restam (conta painel, portal e loja). Botão **Acabou** para tirar do cardápio só hoje; amanhã volta sozinho.
- **👍 Avaliações:** % de aprovação de cada prato (7, 30 ou 90 dias) e os recados e 👎 com o nome de quem mandou.
- **💳 Pagamento online:** liga/desliga e mostra os últimos pagamentos com link do comprovante.
  Pedido pago online já entra como **pago** (forma PIX ou cartão) e aparece no histórico de recebimentos.
  O alerta de compra mostra **"pago online"**.

## Atualização v5: painel com visual novo + ícones separados

Publicar: `index.html`, `style.css`, `mobile.css`, `manifest.webmanifest`, `sw.js`, `portal.html`, `portal-sw.js`,
`portal.webmanifest` e a pasta `icons/` inteira (tem 5 arquivos novos `portal-*.png`). Não tem SQL.

- **Painel** com a mesma família quente do portal: menu café, botões tomate, "Novo pedido" mostarda, fundo creme,
  cartões com faixa colorida em cima. No painel as cores têm significado: **verde = dinheiro que entrou**
  (os botões "Receber" ficaram verdes), **vinho = fiado/atrasado**, **tomate = ações**.
- **Ícones diferentes:** o portal do cliente usa um prato quentinho fumegando em fundo vermelho-laranja
  (`icons/portal-*.png`). O painel continua com a marmita de divisórias, em fundo café (`icons/icon-*.png`).
- **Quem já instalou na tela de início** pode continuar vendo o ícone antigo por um tempo: Android troca sozinho
  em até alguns dias. No iPhone, só removendo o app da tela de início e adicionando de novo.

## Atualização v4: pedido no WhatsApp + visual novo

Só publicar `portal.html`, `portal.css`, `portal.js`, `portal-sw.js` e `portal.webmanifest`. Não tem SQL novo.

- **Pedido vai para o seu WhatsApp:** depois de confirmar, a tela de sucesso monta a mensagem (código do pedido,
  nome, matrícula, horário, itens, total, forma de pagamento, vencimento e observação) e **abre o WhatsApp sozinha
  em 3 segundos**, já com tudo escrito. O cliente só toca em enviar. Dá para cancelar ("não enviar agora") e enviar
  depois pelo botão verde. Vale para quinzena, PIX pago e PIX a pagar.
  Usa o número de `portal_config.whatsapp_loja`. **Sem esse número preenchido, o botão não aparece.**
  O pedido já fica salvo no sistema **antes** do WhatsApp: se o cliente não enviar, ele continua no painel.
- **Visual "dá fome":** vermelho-tomate, laranja e mostarda (as cores que mais despertam apetite), fundo creme,
  fotos maiores, destaque para **o mais pedido do mês**, preço com centavos pequenos, "+1" voando para a sacola,
  sugestões **"Pra acompanhar"** na sacola (bebidas/extras que ele ainda não pegou), pratos antes das bebidas e
  frases de fome conforme a hora. Verde ficou só para "deu certo / pago".
- Todos os gatilhos usam **dados reais**: "🔥 X pedidos no último mês" vem das vendas de verdade, e a contagem
  regressiva é o seu horário limite. Nada de "últimas unidades" inventado, que tira a confiança do cliente.
- **Dica:** fotos bonitas vendem mais que qualquer cor. Produto sem foto aparece com um emoji. Vale cadastrar
  foto em todos os produtos do painel, de preferência de perto, com luz natural e fundo claro.

## Atualização v3 — quem já instalou o portal faz só isto

1. **SQL Editor** → cole de novo o `portal-cliente.sql` inteiro → **Run**. Pode rodar por cima: não apaga
   nada e não mexe nos PINs nem nas matrículas.
2. Publique os arquivos novos e alterados no site:
   `index.html`, `style.css`, `app.js`, `app-portal.js` (novo), `sw.js`,
   `portal.html`, `portal.css`, `portal.js`, `portal-sw.js` (novo), `portal.webmanifest`, `loja.html`
   e os `index.html` das pastas `versao-anterior-*`.
3. **Apague do site publicado** os arquivos `backup-dados_2026-11-05.json` e `metas-backup_20260928-163316.json`.
   Eles tinham todos os clientes e pedidos e ficavam abertos para quem soubesse o endereço. Aqui no computador
   eles foram para `privado/`.
4. No painel, abra **Portal → Históricos** e junte os cadastros antigos (veja abaixo).
5. Configure as **notificações push** (seção mais abaixo) para receber as compras com o painel fechado.

### O que mudou
- **Painel → Portal** (menu do lado, ou **Mais** no celular), com 3 abas:
  - **Alertas de compra:** quando alguém compra pelo portal (ou pela loja online), o painel inteiro fica
    laranja piscando, o sino toca sem parar até você tocar em **Vi!**, o celular vibra e aparece uma
    notificação, mesmo com o painel em outra aba. Mostra quem, o quê, o valor, se é PIX ou quinzena e a observação.
    Botão **Testar alerta** para conferir o som. **Modo balcão** deixa a tela do aparelho sempre ligada.
  - **Avisos:** você escreve um aviso (para todos ou para uma pessoa) e ele aparece no portal com o
    sino 🔔 e um número vermelho. Tem modelos prontos (cardápio do dia, quinzena, fechado, promoção) e mostra
    quantas pessoas já viram.
  - **Históricos:** mostra cada cliente antigo do painel ao lado do funcionário da planilha que parece ser
    ele. Toque em **Juntar** e todo o histórico e o fiado em aberto daquele cadastro passam a aparecer no portal
    da pessoa. Dá para juntar vários cadastros numa matrícula (ex.: "Kamille" e "Kamille (Produção)") e desfazer.
- **Portal virou app:** instala com ícone na tela de início (Android: botão **Instalar**; iPhone: passo a passo
  na tela). Abre mesmo sem internet, mostrando o último saldo e histórico, com uma faixa "Sem internet".
  Dá para **puxar a tela para baixo para atualizar**, como num app. Segurar o ícone abre atalhos
  (Cardápio, Meus pedidos, Avisos).
- **Fora do Google:** todas as páginas agora dizem aos buscadores para não mostrar o site (veja abaixo).

### Alerta com o painel aberto × fechado
- **Painel aberto** (na tela, em outra aba ou minimizado no computador): tela laranja + sino tocando sem parar.
  O primeiro toque em qualquer lugar do painel libera o som. Os navegadores exigem isso; o botão
  "Toque aqui para ligar o som" aparece até você tocar.
- **Painel fechado / celular bloqueado:** chega uma **notificação push**, como as do WhatsApp, com o som normal de
  notificação do celular (não fica tocando sem parar). Precisa da configuração abaixo, feita uma vez só.

## Notificações push (uma vez, ~10 minutos)

Com isto, **você** recebe cada compra no celular mesmo com o painel fechado, e os **clientes** recebem os seus
avisos mesmo com o app fechado. Os arquivos com as chaves já foram criados em `privado/`:
`push-segredos.txt` e `push-config.sql`. **Nunca publique nem mande esses arquivos para ninguém.**

1. **Criar a função** (Supabase → **Edge Functions** → **Deploy a new function** → **Via Editor**):
   - Nome: `enviar-push` (exatamente assim).
   - Apague o exemplo, cole todo o conteúdo de `supabase/functions/enviar-push/index.ts` e clique em **Deploy**.
   - Abra a função → **Details** (ou Settings) → **desligue "Verify JWT"** (Enforce JWT verification) → Save.
     A proteção é o `PUSH_SEGREDO`.
2. **Secrets** (Edge Functions → **Secrets** → Add new secret): crie os 4 do `privado/push-segredos.txt`,
   com nome e valor iguais aos do arquivo. Em `VAPID_EMAIL` troque por `mailto:` + um e-mail seu.
3. **SQL Editor**: cole o `privado/push-config.sql` inteiro → **Run**. Ele liga o `pg_net` (o Postgres chamando a
   função) e grava o endereço, o segredo e a chave pública.
4. **No seu celular**: abra o painel → **Portal → Alertas de compra** → ligue **Alerta com o painel fechado** → Permitir.
   Faça isso em cada aparelho seu (celular, computador do balcão…). No iPhone, primeiro instale o painel na
   tela de início (Compartilhar → Adicionar à Tela de Início) e abra pelo ícone.
5. **Teste**: faça uma compra pelo portal com o painel fechado. A notificação deve chegar em alguns segundos.

Os clientes ligam no portal: **sino 🔔 → Ativar** ou **Conta → Receba os avisos no celular**. Em Android funciona
pelo Chrome; em iPhone só com o app instalado na tela de início (iOS 16.4 ou mais novo). Quem toca em **Sair**
para de receber naquele celular. Celulares que desinstalaram o app são removidos sozinhos.

**Não chegou?** Supabase → Edge Functions → `enviar-push` → **Logs**. Erros comuns:
- `401 proibido`: o `PUSH_SEGREDO` dos Secrets está diferente do `push-config.sql`.
- Erro de VAPID: confira `VAPID_PUBLIC`, `VAPID_PRIVATE` e `VAPID_EMAIL` (este precisa começar com `mailto:`).
- Nenhum log: rode o `push-config.sql` de novo e confira se a função se chama `enviar-push`.

A pasta `supabase/` não precisa ir para o site (é só o código que você cola no Supabase).

### Tirar do Google
1. As páginas já estão marcadas com `noindex`. Na próxima vez que o Google passar, ele tira o site da busca.
   Isso leva de alguns dias a algumas semanas.
2. Para tirar **na hora**, use o Google Search Console (https://search.google.com/search-console):
   adicione o site, confirme que é seu (o Google dá um código para colar no `index.html`) e vá em
   **Remoções → Nova solicitação**. Isso esconde o site da busca por 6 meses, tempo suficiente para o `noindex` valer.
3. **Não** bloqueie o site num `robots.txt`: se bloquear, o Google não lê o `noindex` e o site pode continuar aparecendo.
4. Quem já tem o link continua entrando normalmente. Para ninguém achar por acaso, divulgue o link só por
   mensagem direta ou no grupo da empresa.

## Instalar (uma vez, ~5 minutos)

1. **Supabase → SQL Editor → New query** → cole todo o `portal-cliente.sql` → **Run**.
   (Só adiciona tabelas/colunas/funções. Nenhum dado é apagado.)
2. **New query** de novo → cole `privado/acessos-funcionarios.sql` → **Run**.
   Cadastra as 107 matrículas da planilha. O CPF vai **só como hash** (ninguém consegue ler).
3. Configure a loja (troque os valores e rode no SQL Editor):

```sql
update portal_config set
  nome_loja      = 'Nome da sua marmitaria',
  chave_pix      = 'sua-chave-pix',        -- celular no formato +5592999999999, e-mail, CPF/CNPJ ou aleatória
  nome_recebedor = 'NOME DO TITULAR',      -- como aparece no banco (até 25 letras)
  cidade         = 'MANAUS',
  whatsapp_loja  = '92999999999',
  quinzena_dia1  = 15, quinzena_dia2 = 30, -- iguais aos do painel (Ajustes → Quinzena)
  taxa_quinzena  = 0,                      -- R$ somado em cada pedido no fiado
  limite_fiado_padrao = null,              -- ex: 300 = ninguém passa de R$ 300 em aberto
  horario_limite = null,                   -- ex: '10:30' = depois disso não aceita pedido do dia
  aviso          = null;                   -- recado no topo do cardápio, ex: 'Hoje tem feijoada!'
```

4. Publique junto com o resto do site (GitHub Pages etc.). O link para os clientes é
   `https://SEU-SITE/portal.html`. No celular dá para **Adicionar à tela de início** e vira um app.

> ⚠️ A pasta `privado/` **não pode ir para a internet** (já está no `.gitignore`). Se você publica
> arrastando arquivos, não arraste essa pasta.

## Dia a dia (SQL Editor)

| Quero… | Rode |
|---|---|
| Fechar a loja hoje | `update portal_config set pedidos_abertos = false;` (abrir: `true`) |
| Pausar o fiado | `update portal_config set fiado_ativo = false;` |
| Só PIX para quem está com quinzena vencida | `update portal_config set bloquear_fiado_atrasado = true;` |
| Limite de um cliente | No painel, ficha do cliente → limite de fiado (vale mais que o padrão) |
| Funcionário novo | `select portal_admin_cadastrar('1234567', 'NOME COMPLETO', '000.000.000-00', 'Cargo');` |
| Desbloquear (errou CPF/PIN 5×) | `select portal_admin_desbloquear('1234567');` |
| Cliente esqueceu o PIN | `select portal_admin_resetar_pin('1234567');` → no próximo acesso ele cria outro |
| Quem ainda não criou PIN | `select matricula, nome from portal_acessos where ativo and pin_hash is null order by nome;` |
| Funcionário saiu | `update portal_acessos set ativo = false where matricula = '1234567';` |
| Ver cobranças online abertas (cliente não terminou de pagar) | `select criado_em, matricula, valor, status from portal_pagamentos order by criado_em desc limit 30;` |

**Planilha nova do RH?** Rode `python privado/gerar-acessos.py "C:\caminho\planilha.xlsx"` e depois
o `privado/acessos-funcionarios.sql` gerado. Quem saiu da planilha perde o acesso (o histórico fica).

## Histórico antigo de quem já era cliente

Use **Painel → Portal → Históricos**:
- **certeira:** nome e sobrenome batem. O botão **Juntar as N certeiras** faz todas de uma vez,
  depois de mostrar a lista para você confirmar.
- **só o 1º nome:** no painel a pessoa está só com o primeiro nome ("Suzana", "Denzel") e há um único
  funcionário com esse nome. Confira antes de tocar em **Juntar**.
- **escolha quem:** há mais de um funcionário possível (ex.: dois "Carlos Eduardo"). Escolha na lista ou toque
  em **Não é**. Atenção: se um mesmo cadastro do painel foi usado para duas pessoas, o histórico vai inteiro
  para quem você escolher.
- **Juntar manualmente:** para os casos que a sugestão não acha (apelidos, nomes muito diferentes).
- **Já juntados:** mostra o que está junto, e o ✕ desfaz. Nada é apagado, só deixa de aparecer no portal.

Pode juntar a qualquer momento, antes ou depois de a pessoa entrar no portal. Se ela já entrou e o portal
criou um cadastro novo vazio, o antigo vira o principal e os pedidos novos continuam caindo nele.
Clientes que não são funcionários (ex.: "Carreteiro", "RD Saúde") ficam só no painel, como sempre.
O arquivo `privado/vincular-clientes-antigos.sql` ficou ultrapassado; use a tela do painel.

## Segurança — o que foi feito

- CPF guardado só como **hash bcrypt**; tabelas de acesso sem nenhuma leitura pública.
- O navegador só fala com o banco por funções `portal_*`, que conferem a sessão (30 dias, por aparelho).
- **Preço, limite, horário e itens são conferidos no servidor** — mexer no navegador não muda valor.
- **PIN pessoal:** no 1º acesso (matrícula + CPF) o cliente é obrigado a criar um PIN antes de ver
  qualquer coisa. Depois disso, entrar pede **CPF + PIN**. O PIN também fica só como hash.
  PINs óbvios (1234, 0000, números da matrícula) são recusados. Dá para trocar em **Conta → Trocar meu PIN**
  (isso tira a pessoa do portal nos outros aparelhos).
- 5 erros seguidos (CPF ou PIN) bloqueiam por 15 min; cada novo bloqueio seguido dura o dobro (30 min, 1 h… até 24 h).
- Duplo toque no botão não gera pedido duplicado.

**Atenção ao primeiro acesso:** até a pessoa criar o PIN, quem souber a matrícula e o CPF dela pode entrar
primeiro e criar o PIN no lugar dela. Por isso, **avise todo mundo para entrar e criar o PIN logo que divulgar o link**.
Se alguém disser que "já tem PIN" sem ter criado, rode `portal_admin_resetar_pin` para a matrícula e peça para a
pessoa entrar na hora. A consulta "Quem ainda não criou PIN" (tabela acima) mostra quem falta.
