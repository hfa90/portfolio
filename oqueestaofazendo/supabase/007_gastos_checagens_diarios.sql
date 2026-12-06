-- =====================================================================
-- 007 — Gastos dos políticos, "Isso é verdade?" e Diário oficial da cidade
-- Rode no SQL Editor do Supabase. Pode rodar mais de uma vez.
--
-- gastos_ranking -> total gasto da cota por deputado/senador e por ano
--                   (scripts/importar_gastos.py, todo dia)
-- checagens      -> frases enviadas pelo povo; a IA confere com fontes
--                   oficiais (scripts/checar_fatos.py, a cada 10 min)
-- diarios        -> resumo do diário oficial de cada cidade, tirado do
--                   Querido Diário (scripts/resumir_diarios.py, sob pedido)
-- =====================================================================

-- ---------- Gastos ----------
create table if not exists public.gastos_ranking (
  casa         text not null check (casa in ('camara', 'senado')),
  id           text not null,
  ano          int  not null,
  nome         text not null,
  partido      text,
  uf           text,
  foto         text,
  total        numeric(14,2) not null default 0,
  qtd          int not null default 0,
  por_tipo     jsonb not null default '[]',   -- [{tipo, valor}]
  por_mes      jsonb not null default '[]',   -- [12 valores]
  fornecedores jsonb not null default '[]',   -- [{nome, valor}] (top 5)
  maior        jsonb,                         -- {valor, fornecedor, tipo, data, url}
  updated_at   timestamptz not null default now(),
  primary key (casa, id, ano)
);
create index if not exists gastos_ranking_ano_idx on public.gastos_ranking (ano, total desc);
alter table public.gastos_ranking enable row level security;
drop policy if exists "gastos leitura publica" on public.gastos_ranking;
create policy "gastos leitura publica" on public.gastos_ranking for select using (true);
grant select on public.gastos_ranking to anon, authenticated;

-- ---------- Isso é verdade? ----------
create table if not exists public.checagens (
  id            uuid primary key default gen_random_uuid(),
  texto         text not null,
  texto_norm    text not null,
  status        text not null default 'fila' check (status in ('fila', 'pronta', 'erro', 'recusada')),
  veredito      text,          -- verdade | falso | enganoso | sem_provas | opiniao
  titulo        text,          -- a afirmação reescrita de forma neutra
  resposta      text,          -- a resposta em uma frase
  explicacao    text,
  o_que_e_fato  text,
  fontes        jsonb not null default '[]',  -- [{titulo, url}]
  publica       boolean not null default false,
  modelo        text,
  created_at    timestamptz not null default now(),
  respondida_em timestamptz
);
create index if not exists checagens_fila_idx on public.checagens (status, created_at);
create index if not exists checagens_norm_idx on public.checagens (texto_norm);
create index if not exists checagens_pub_idx  on public.checagens (publica, respondida_em desc);
alter table public.checagens enable row level security;
-- a lista pública só mostra o que a IA marcou como publicável (sem dado pessoal, sem ofensa)
drop policy if exists "checagens publicas" on public.checagens;
create policy "checagens publicas" on public.checagens for select using (publica and status = 'pronta');
grant select on public.checagens to anon, authenticated;

-- pedir uma checagem: devolve o id (se a mesma frase já foi checada há pouco, devolve a mesma)
create or replace function public.pedir_checagem(p_texto text) returns uuid
language plpgsql security definer set search_path = public as $$
declare t text; n text; v uuid;
begin
  t := btrim(regexp_replace(coalesce(p_texto, ''), '\s+', ' ', 'g'));
  if length(t) < 15 then raise exception 'Escreva a frase completa (pelo menos 15 letras).'; end if;
  if length(t) > 700 then raise exception 'Frase muito longa: mande até 700 letras.'; end if;
  n := lower(regexp_replace(t, '[^[:alnum:] ]', '', 'g'));
  select id into v from public.checagens
   where texto_norm = n and status in ('fila', 'pronta') and created_at > now() - interval '30 days'
   order by created_at desc limit 1;
  if v is not null then return v; end if;
  if (select count(*) from public.checagens where status = 'fila') >= 300 then
    raise exception 'Muita gente checando agora. Tente de novo daqui a pouco.';
  end if;
  insert into public.checagens (texto, texto_norm) values (t, n) returning id into v;
  return v;
end $$;

-- ver uma checagem pelo link (mesmo as não públicas, só quem tem o id)
create or replace function public.ver_checagem(p_id uuid) returns setof public.checagens
language sql security definer set search_path = public stable as $$
  select * from public.checagens where id = p_id;
$$;
grant execute on function public.pedir_checagem(text), public.ver_checagem(uuid) to anon, authenticated;

-- ---------- Diário oficial ----------
create table if not exists public.diarios (
  ibge       int primary key,
  municipio  text,
  uf         text,
  coberto    boolean not null default false,  -- a cidade está no Querido Diário?
  ultima     date,                            -- data da edição mais recente
  edicoes    jsonb not null default '[]',     -- [{data, url, extra}]
  itens      jsonb not null default '[]',     -- [{emoji, categoria, titulo, explica, data, url}]
  resumo     text,
  periodo    text,
  modelo     text,
  gerado_em  timestamptz not null default now()
);
alter table public.diarios enable row level security;
drop policy if exists "diarios leitura publica" on public.diarios;
create policy "diarios leitura publica" on public.diarios for select using (true);
grant select on public.diarios to anon, authenticated;

-- a fila de pedidos de resumo agora também aceita cidades (d:<código IBGE>)
drop policy if exists "qualquer um pede resumo" on public.resumo_pedidos;
create policy "qualquer um pede resumo" on public.resumo_pedidos for insert to anon, authenticated
  with check (chave ~ '^(m:(camara|senado|local):[A-Za-z0-9-]{1,64}|v:(camara|senado|assembleia):[A-Za-z0-9-]{1,64}|a:pauta:[0-9a-f-]{36}|d:[0-9]{7})$');
