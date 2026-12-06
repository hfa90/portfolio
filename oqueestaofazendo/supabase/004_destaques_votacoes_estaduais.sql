-- =====================================================================
-- O que estão Fazendo? — migração 004
-- Destaques por estado (popup de entrada), votações das Assembleias
-- Legislativas cadastradas pela moderação e placar das votações por estado.
-- Pode rodar mais de uma vez sem problema.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1) Votações: agora também das Assembleias (casa = 'assembleia')
-- ---------------------------------------------------------------------
alter table public.votacoes drop constraint if exists votacoes_casa_check;
alter table public.votacoes add constraint votacoes_casa_check check (casa in ('camara','senado','assembleia'));
alter table public.votacoes add column if not exists uf        char(2);   -- só nas votações estaduais
alter table public.votacoes add column if not exists titulo    text;      -- nome popular: "Aumento do IPVA"
alter table public.votacoes add column if not exists fonte_url text;
create index if not exists votacoes_casa_data_idx on public.votacoes (casa, data desc);
create index if not exists votos_uf_idx on public.votos (uf, votacao_id);

-- placar de cada votação por estado (bancada)
drop view if exists public.votos_uf;
create view public.votos_uf with (security_invoker = on) as
  select votacao_id, uf,
         count(*) filter (where voto ilike 'sim%')                                       as sim,
         count(*) filter (where voto ilike 'n_o%' or voto ilike 'obstru%')               as nao,
         count(*)                                                                        as total
  from public.votos group by votacao_id, uf;
grant select on public.votos_uf to anon, authenticated;

-- a moderação cadastra votações estaduais pelo site
do $$ begin
  drop policy if exists "votacoes admin" on public.votacoes;
  create policy "votacoes admin" on public.votacoes for all to authenticated
    using (public.is_admin() and casa = 'assembleia') with check (public.is_admin() and casa = 'assembleia');
  drop policy if exists "votos admin" on public.votos;
  create policy "votos admin" on public.votos for all to authenticated
    using (public.is_admin() and casa = 'assembleia') with check (public.is_admin() and casa = 'assembleia');
end $$;
grant insert, update, delete on public.votacoes, public.votos to authenticated;

-- ---------------------------------------------------------------------
-- 2) Comentários, termômetro e favoritos também em votações (v:casa:id)
-- ---------------------------------------------------------------------
do $$
declare r record;
begin
  for r in select c.conrelid::regclass as tbl, c.conname from pg_constraint c
           where c.contype = 'c' and c.conrelid in ('public.comments'::regclass, 'public.reactions'::regclass, 'public.favoritos'::regclass)
             and pg_get_constraintdef(c.oid) like '%target%~%'
  loop
    execute format('alter table %s drop constraint %I', r.tbl, r.conname);
  end loop;
end $$;
alter table public.comments  add constraint comments_target_check  check (target ~ '^[pmv]:(camara|senado|local|assembleia):[A-Za-z0-9-]{1,64}$');
alter table public.reactions add constraint reactions_target_check check (target ~ '^[pmv]:(camara|senado|local|assembleia):[A-Za-z0-9-]{1,64}$');
alter table public.favoritos add constraint favoritos_target_check check (target ~ '^[pmv]:(camara|senado|local|assembleia):[A-Za-z0-9-]{1,64}$');

-- ---------------------------------------------------------------------
-- 3) Destaques: o assunto que mais está dando o que falar em cada estado
-- ---------------------------------------------------------------------
create table if not exists public.destaques (
  id          uuid primary key default gen_random_uuid(),
  uf          char(2),                                   -- null = Brasil inteiro
  emoji       text default '🔥' check (char_length(emoji) <= 8),
  titulo      text not null check (char_length(titulo) between 5 and 140),
  chamada     text check (char_length(chamada) <= 300),  -- texto curto e provocativo
  votacao_id  text references public.votacoes(id) on delete set null,
  link        text check (link is null or link ~ '^#/'),  -- página do site (opcional)
  fonte_url   text not null check (fonte_url ~ '^https?://'),
  prioridade  smallint not null default 0,
  ativo       boolean not null default true,
  fim         date,                                      -- some depois desta data
  created_at  timestamptz not null default now()
);
create index if not exists destaques_uf_idx on public.destaques (uf, ativo, prioridade desc, created_at desc);
alter table public.destaques enable row level security;
do $$ begin
  drop policy if exists "destaques read" on public.destaques;
  create policy "destaques read" on public.destaques for select using (ativo or public.is_admin());
  drop policy if exists "destaques admin" on public.destaques;
  create policy "destaques admin" on public.destaques for all to authenticated using (public.is_admin()) with check (public.is_admin());
end $$;
grant select on public.destaques to anon, authenticated;
grant insert, update, delete on public.destaques to authenticated;
