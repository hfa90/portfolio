-- =====================================================================
--  O que estão Fazendo? — migração 002
--  Favoritos, eleitos (TSE: prefeitos, vereadores, dep. estaduais,
--  governadores), promessas de campanha e ocorrências na Justiça.
--  Rode no SQL Editor DEPOIS do schema.sql. É idempotente.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Favoritos (só o próprio usuário vê os seus)
-- ---------------------------------------------------------------------
create table if not exists public.favoritos (
  user_id     uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  target      text not null check (target ~ '^[pm]:(camara|senado|local):[A-Za-z0-9-]{1,64}$'),
  label       text check (char_length(label) <= 160),
  created_at  timestamptz not null default now(),
  primary key (user_id, target)
);

-- ---------------------------------------------------------------------
-- Eleitos (importados dos dados abertos do TSE por scripts/importar_tse.py)
-- id = SQ_CANDIDATO do TSE
-- ---------------------------------------------------------------------
create table if not exists public.eleitos (
  id              text primary key check (id ~ '^[0-9]{6,20}$'),
  ano             smallint not null,
  uf              char(2) not null,
  municipio_ibge  integer,
  municipio_nome  text,
  municipio_norm  text,                  -- nome do município sem acento (busca)
  cargo           text not null,         -- PREFEITO, VICE-PREFEITO, VEREADOR, DEPUTADO ESTADUAL, ...
  nome            text not null,         -- nome de urna
  nome_completo   text,
  nome_norm       text not null,         -- nome de urna sem acento, minúsculo (para busca/ligação)
  partido         text,
  numero          text,
  situacao        text,                  -- ELEITO, ELEITO POR QP, ELEITO POR MÉDIA
  genero          text,
  ocupacao        text,
  grau_instrucao  text,
  motivos         jsonb not null default '[]'::jsonb,  -- [{tipo, motivo, processo}] do arquivo motivo_cassacao do TSE
  updated_at      timestamptz not null default now()
);
create index if not exists eleitos_uf_cargo_idx on public.eleitos (uf, cargo);
create index if not exists eleitos_mun_idx      on public.eleitos (municipio_ibge, cargo);
create index if not exists eleitos_nome_idx     on public.eleitos (uf, nome_norm);
alter table public.eleitos add column if not exists municipio_norm text;

-- as tabelas provisórias da versão 1 nunca receberam dados: troca pelas novas
do $$ begin
  if to_regclass('public.parlamentares_locais') is not null
     and not exists (select 1 from public.parlamentares_locais)
     and not exists (select 1 from public.proposicoes_locais) then
    drop table public.proposicoes_locais;
    drop table public.parlamentares_locais;
  end if;
end $$;

-- proposições de assembleias/câmaras municipais (quando houver fonte)
create table if not exists public.proposicoes_locais (
  id                 uuid primary key default gen_random_uuid(),
  eleito_id          text references public.eleitos(id) on delete cascade,
  sigla              text not null,
  tipo               text,
  ementa             text not null,
  data_apresentacao  date,
  situacao           text,
  url                text,
  created_at         timestamptz not null default now()
);
create index if not exists prop_locais_eleito_idx on public.proposicoes_locais (eleito_id, data_apresentacao desc);

-- ---------------------------------------------------------------------
-- Promessas de campanha (cidadãos sugerem com fonte; moderação aprova
-- e atualiza o status pelo painel do Supabase)
-- ---------------------------------------------------------------------
create table if not exists public.promessas (
  id            uuid primary key default gen_random_uuid(),
  target        text not null check (target ~ '^p:(camara|senado|local):[A-Za-z0-9-]{1,64}$'),
  titulo        text not null check (char_length(titulo) between 5 and 160),
  descricao     text check (char_length(descricao) <= 1000),
  fonte_url     text not null check (fonte_url ~ '^https?://'),
  status        text not null default 'nao_avaliada'
                check (status in ('nao_avaliada','nao_iniciada','em_andamento','parcial','cumprida','parada','quebrada')),
  status_nota   text check (char_length(status_nota) <= 500),
  status_fonte  text check (status_fonte ~ '^https?://'),
  aprovada      boolean not null default false,
  sugerido_por  uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at    timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index if not exists promessas_target_idx on public.promessas (target);

-- ---------------------------------------------------------------------
-- Ocorrências na Justiça (investigações, denúncias, condenações).
-- SÓ a moderação cadastra (pelo painel), SEMPRE com link da fonte oficial.
-- ---------------------------------------------------------------------
create table if not exists public.ocorrencias (
  id               uuid primary key default gen_random_uuid(),
  target           text not null check (target ~ '^p:(camara|senado|local):[A-Za-z0-9-]{1,64}$'),
  tipo             text not null check (tipo in ('investigacao','inquerito','denuncia','reu','condenacao','absolvicao','arquivamento','inelegibilidade','outro')),
  titulo           text not null,
  descricao        text,
  orgao            text,                  -- STF, STJ, TSE, TRE-SP, MPF...
  numero_processo  text,
  situacao         text,                  -- "em andamento", "transitado em julgado", "cabe recurso"...
  data             date,
  fonte_url        text not null check (fonte_url ~ '^https?://'),
  created_at       timestamptz not null default now()
);
create index if not exists ocorrencias_target_idx on public.ocorrencias (target);

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------
alter table public.favoritos          enable row level security;
alter table public.eleitos            enable row level security;
alter table public.proposicoes_locais enable row level security;
alter table public.promessas          enable row level security;
alter table public.ocorrencias        enable row level security;

do $$ begin
  drop policy if exists "fav own read"   on public.favoritos;
  create policy "fav own read"   on public.favoritos for select to authenticated using (user_id = auth.uid());
  drop policy if exists "fav own insert" on public.favoritos;
  create policy "fav own insert" on public.favoritos for insert to authenticated with check (user_id = auth.uid());
  drop policy if exists "fav own delete" on public.favoritos;
  create policy "fav own delete" on public.favoritos for delete to authenticated using (user_id = auth.uid());

  drop policy if exists "eleitos read" on public.eleitos;
  create policy "eleitos read" on public.eleitos for select using (true);
  drop policy if exists "prop locais read" on public.proposicoes_locais;
  create policy "prop locais read" on public.proposicoes_locais for select using (true);
  drop policy if exists "ocorrencias read" on public.ocorrencias;
  create policy "ocorrencias read" on public.ocorrencias for select using (true);

  drop policy if exists "promessas read" on public.promessas;
  create policy "promessas read" on public.promessas for select
    using (aprovada or sugerido_por = auth.uid());
  drop policy if exists "promessas sugerir" on public.promessas;
  create policy "promessas sugerir" on public.promessas for insert to authenticated
    with check (sugerido_por = auth.uid() and aprovada = false and status = 'nao_avaliada');
end $$;

grant select, insert, delete on public.favoritos to authenticated;
grant select on public.eleitos, public.proposicoes_locais, public.ocorrencias, public.promessas to anon, authenticated;
grant insert on public.promessas to authenticated;

-- perfil: o usuário pode atualizar nome e UF
alter table public.profiles drop constraint if exists profiles_uf_check;
alter table public.profiles add constraint profiles_uf_check check (uf is null or uf ~ '^[A-Z]{2}$');
