# Portal do Cliente — `portal.html`

Página onde cada funcionário entra com **matrícula** (usuário), **CPF** (senha) e um **PIN pessoal**
(4 a 6 números que ele mesmo cria no primeiro acesso), vê o cardápio,
pede **na quinzena (fiado)** ou **no PIX** (QR code com o valor certo) e acompanha o **histórico**
de tudo que já comprou — inclusive os pedidos que você lançou no painel.

Os pedidos caem direto no seu painel, com a etiqueta **"Portal do cliente"**.
Quando o cliente toca em **"Já paguei"** no PIX, o ticket mostra **"Cliente informou PIX dd/mm"** —
confira no banco e dê baixa normalmente em **Receber**.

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

**Planilha nova do RH?** Rode `python privado/gerar-acessos.py "C:\caminho\planilha.xlsx"` e depois
o `privado/acessos-funcionarios.sql` gerado. Quem saiu da planilha perde o acesso (o histórico fica).

## Histórico antigo de quem já era cliente

No primeiro login, o portal liga a matrícula ao cliente do painel **com o nome completo idêntico**.
Como no painel a maioria está com nome curto ("João", "Maria Silva"), quase todos vão ganhar um
cadastro novo (com a matrícula nas observações) e começam com histórico zerado.
O arquivo `privado/vincular-clientes-antigos.sql` tem **24 sugestões** prontas (cliente do painel com
nome e sobrenome batendo com a planilha). Revise, descomente as certas e rode **antes** de divulgar o link.
Para juntar outra pessoa ao cadastro antigo **antes** do primeiro login dela:

```sql
update portal_acessos
   set cliente_id = (select id from clientes where nome = 'Nome como está no painel')
 where matricula = '1234567';
```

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
