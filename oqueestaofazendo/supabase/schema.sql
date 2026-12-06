-- =====================================================================
--  O que estão Fazendo? — schema do Supabase
--  Rode este arquivo inteiro no SQL Editor do projeto (uma vez).
--  É idempotente: pode rodar de novo sem quebrar nada.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Perfis (criados automaticamente no cadastro)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  display_name  text not null check (char_length(display_name) between 2 and 40),
  uf            char(2),
  created_at    timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, uf)
  values (
    new.id,
    left(coalesce(nullif(trim(new.raw_user_meta_data->>'display_name'), ''), split_part(new.email, '@', 1)), 40),
    nullif(upper(new.raw_user_meta_data->>'uf'), '')
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- Comentários (target = "p:camara:204554", "m:senado:9137519", ...)
-- ---------------------------------------------------------------------
create table if not exists public.comments (
  id            uuid primary key default gen_random_uuid(),
  target        text not null check (target ~ '^[pm]:(camara|senado|local):[A-Za-z0-9-]{1,64}$'),
  target_label  text check (char_length(target_label) <= 160),
  user_id       uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  parent_id     uuid references public.comments(id) on delete cascade,
  body          text not null check (char_length(trim(body)) between 1 and 1000),
  created_at    timestamptz not null default now()
);
create index if not exists comments_target_idx on public.comments (target, created_at desc);
create index if not exists comments_created_idx on public.comments (created_at desc);

create table if not exists public.comment_likes (
  comment_id  uuid not null references public.comments(id) on delete cascade,
  user_id     uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (comment_id, user_id)
);

-- ---------------------------------------------------------------------
-- Termômetro do povo: aprovo (+1) / reprovo (-1)
-- ---------------------------------------------------------------------
create table if not exists public.reactions (
  target      text not null check (target ~ '^[pm]:(camara|senado|local):[A-Za-z0-9-]{1,64}$'),
  user_id     uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  value       smallint not null check (value in (-1, 1)),
  created_at  timestamptz not null default now(),
  primary key (target, user_id)
);

-- ---------------------------------------------------------------------
-- Links curtos (?s=AbC123 -> #/m/camara/123)
-- ---------------------------------------------------------------------
create table if not exists public.short_links (
  code        text primary key check (code ~ '^[A-Za-z0-9]{5,10}$'),
  path        text not null unique check (path ~ '^#/[A-Za-z0-9/_:-]{1,200}$'),
  hits        integer not null default 0,
  created_at  timestamptz not null default now()
);

create or replace function public.resolve_short(p_code text)
returns text language plpgsql security definer set search_path = public as $$
declare v_path text;
begin
  update public.short_links set hits = hits + 1 where code = p_code returning path into v_path;
  return v_path;
end $$;

-- ---------------------------------------------------------------------
-- Deputados estaduais/distritais e vereadores
-- (não existe API nacional única: alimente por importação/admin)
-- ---------------------------------------------------------------------
create table if not exists public.parlamentares_locais (
  id              uuid primary key default gen_random_uuid(),
  casa            text not null check (casa in ('assembleia', 'camara_municipal')),
  uf              char(2) not null,
  municipio_ibge  integer,            -- obrigatório quando casa = camara_municipal
  municipio_nome  text,
  nome            text not null,
  partido         text,
  foto_url        text,
  email           text,
  url_oficial     text,
  ativo           boolean not null default true,
  created_at      timestamptz not null default now()
);
create index if not exists parl_locais_uf_idx on public.parlamentares_locais (uf, casa);
create index if not exists parl_locais_mun_idx on public.parlamentares_locais (municipio_ibge);

create table if not exists public.proposicoes_locais (
  id                 uuid primary key default gen_random_uuid(),
  parlamentar_id     uuid references public.parlamentares_locais(id) on delete cascade,
  sigla              text not null,       -- ex.: "PL 123/2026"
  tipo               text,
  ementa             text not null,
  data_apresentacao  date,
  situacao           text,
  url                text,
  created_at         timestamptz not null default now()
);
create index if not exists prop_locais_parl_idx on public.proposicoes_locais (parlamentar_id, data_apresentacao desc);

-- ---------------------------------------------------------------------
-- Views
-- ---------------------------------------------------------------------
create or replace view public.reaction_summary with (security_invoker = on) as
  select target,
         count(*) filter (where value = 1)  as aprovo,
         count(*) filter (where value = -1) as reprovo
  from public.reactions group by target;

create or replace view public.trending with (security_invoker = on) as
  select target,
         (array_agg(target_label order by created_at desc))[1] as label,
         count(*) as total,
         max(created_at) as last_at
  from public.comments
  where created_at > now() - interval '7 days' and parent_id is null
  group by target
  order by total desc, last_at desc
  limit 10;

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------
alter table public.profiles             enable row level security;
alter table public.comments             enable row level security;
alter table public.comment_likes        enable row level security;
alter table public.reactions            enable row level security;
alter table public.short_links          enable row level security;
alter table public.parlamentares_locais enable row level security;
alter table public.proposicoes_locais   enable row level security;

do $$ begin
  -- leitura pública
  drop policy if exists "profiles read"   on public.profiles;
  create policy "profiles read"   on public.profiles for select using (true);
  drop policy if exists "profiles update" on public.profiles;
  create policy "profiles update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

  drop policy if exists "comments read"   on public.comments;
  create policy "comments read"   on public.comments for select using (true);
  drop policy if exists "comments insert" on public.comments;
  create policy "comments insert" on public.comments for insert to authenticated with check (user_id = auth.uid());
  drop policy if exists "comments delete" on public.comments;
  create policy "comments delete" on public.comments for delete to authenticated using (user_id = auth.uid());

  drop policy if exists "likes read"   on public.comment_likes;
  create policy "likes read"   on public.comment_likes for select using (true);
  drop policy if exists "likes insert" on public.comment_likes;
  create policy "likes insert" on public.comment_likes for insert to authenticated with check (user_id = auth.uid());
  drop policy if exists "likes delete" on public.comment_likes;
  create policy "likes delete" on public.comment_likes for delete to authenticated using (user_id = auth.uid());

  drop policy if exists "reactions read"   on public.reactions;
  create policy "reactions read"   on public.reactions for select using (true);
  drop policy if exists "reactions insert" on public.reactions;
  create policy "reactions insert" on public.reactions for insert to authenticated with check (user_id = auth.uid());
  drop policy if exists "reactions update" on public.reactions;
  create policy "reactions update" on public.reactions for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
  drop policy if exists "reactions delete" on public.reactions;
  create policy "reactions delete" on public.reactions for delete to authenticated using (user_id = auth.uid());

  -- links curtos: qualquer visitante pode criar (formato validado por CHECK)
  drop policy if exists "short read"   on public.short_links;
  create policy "short read"   on public.short_links for select using (true);
  drop policy if exists "short insert" on public.short_links;
  create policy "short insert" on public.short_links for insert to anon, authenticated with check (hits = 0);

  -- dados locais: só leitura pública (escrita via service_role / painel)
  drop policy if exists "locais read" on public.parlamentares_locais;
  create policy "locais read" on public.parlamentares_locais for select using (true);
  drop policy if exists "prop locais read" on public.proposicoes_locais;
  create policy "prop locais read" on public.proposicoes_locais for select using (true);
end $$;

grant select on public.profiles, public.comments, public.comment_likes, public.reactions,
                public.short_links, public.parlamentares_locais, public.proposicoes_locais,
                public.reaction_summary, public.trending to anon, authenticated;
grant insert, delete on public.comments, public.comment_likes to authenticated;
grant insert, update, delete on public.reactions to authenticated;
grant update on public.profiles to authenticated;
grant insert on public.short_links to anon, authenticated;
grant execute on function public.resolve_short(text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- Realtime para comentários e termômetro
-- ---------------------------------------------------------------------
do $$ begin
  begin alter publication supabase_realtime add table public.comments;  exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.reactions; exception when duplicate_object then null; end;
end $$;
