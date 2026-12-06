-- =====================================================================
-- 006 — "Explica pra mim": resumos lúdicos dos projetos (PL, PEC, MP...)
-- Rode no SQL Editor do Supabase. Pode rodar mais de uma vez.
--
-- resumos         -> explicações prontas (escritas pelo script resumir_pls.py
--                    no GitHub Actions; o site só lê)
-- resumo_pedidos  -> fila: quando alguém abre um projeto sem resumo, o site
--                    pede um. O script busca o texto OFICIAL do projeto (não
--                    usa o texto enviado pelo navegador) e escreve o resumo.
-- =====================================================================

create table if not exists public.resumos (
  chave        text primary key,              -- m:camara:2562481 | v:senado:7109 | a:pauta:<uuid>
  sigla        text,
  emoji        text,
  frase        text not null,                 -- "na real", em uma frase
  o_que_muda   text,
  quem_ganha   text,
  quem_perde   text,
  na_sua_vida  text,
  palavras     jsonb not null default '[]',   -- [{termo, significa}]
  quiz         jsonb,                         -- {afirmacao, verdade, explica}
  ementa       text,                          -- texto oficial usado como base
  modelo       text,
  created_at   timestamptz not null default now()
);
alter table public.resumos enable row level security;
drop policy if exists "resumos leitura publica" on public.resumos;
create policy "resumos leitura publica" on public.resumos for select using (true);
grant select on public.resumos to anon, authenticated;

create table if not exists public.resumo_pedidos (
  chave      text primary key,
  pedido_em  timestamptz not null default now()
);
alter table public.resumo_pedidos enable row level security;
drop policy if exists "qualquer um pede resumo" on public.resumo_pedidos;
create policy "qualquer um pede resumo" on public.resumo_pedidos for insert to anon, authenticated
  with check (chave ~ '^(m:(camara|senado|local):[A-Za-z0-9-]{1,64}|v:(camara|senado|assembleia):[A-Za-z0-9-]{1,64}|a:pauta:[0-9a-f-]{36})$');
grant insert on public.resumo_pedidos to anon, authenticated;

-- trava contra enxurrada: no máximo 3000 pedidos esperando na fila
create or replace function public.resumo_pedidos_limite() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.resumo_pedidos) >= 3000 then
    raise exception 'Fila de resumos cheia, tente mais tarde';
  end if;
  return new;
end $$;
drop trigger if exists resumo_pedidos_limite on public.resumo_pedidos;
create trigger resumo_pedidos_limite before insert on public.resumo_pedidos
  for each row execute function public.resumo_pedidos_limite();
