-- Meus estudos: sincronização, apostilas próprias, salas, fórum e painel administrativo. Cole tudo no SQL Editor do Supabase e clique em Run.
-- Pode rodar de novo sem perder dados. Cada pessoa só lê e grava as próprias linhas.
create table if not exists public.estudos_docs (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  col text not null check (col in ('topics', 'logs', 'exams', 'ia', 'cfg', 'run')),
  id text not null check (id ~ '^[A-Za-z0-9_-]{1,64}$'),
  v jsonb check (octet_length(v::text) < 200000),   -- nulo = apagado
  ts bigint not null,                               -- hora da alteração no aparelho
  up timestamptz not null default now(),            -- hora em que chegou ao banco
  primary key (user_id, col, id)
);
create index if not exists estudos_docs_up on public.estudos_docs (user_id, up);

-- A alteração mais recente vence, mesmo que a antiga chegue depois.
create or replace function public.estudos_docs_carimbo() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.ts := least(new.ts, (extract(epoch from clock_timestamp()) * 1000)::bigint + 60000);
  if tg_op = 'UPDATE' and new.ts < old.ts then return null; end if;
  new.up := clock_timestamp();
  return new;
end $$;
drop trigger if exists estudos_docs_carimbo on public.estudos_docs;
create trigger estudos_docs_carimbo before insert or update on public.estudos_docs
  for each row execute function public.estudos_docs_carimbo();

alter table public.estudos_docs enable row level security;
drop policy if exists estudos_ler on public.estudos_docs;
drop policy if exists estudos_criar on public.estudos_docs;
drop policy if exists estudos_mudar on public.estudos_docs;
create policy estudos_ler on public.estudos_docs for select to authenticated using ((select auth.uid()) = user_id);
create policy estudos_criar on public.estudos_docs for insert to authenticated with check ((select auth.uid()) = user_id);
create policy estudos_mudar on public.estudos_docs for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke all on public.estudos_docs from anon, authenticated;
grant select, insert, update on public.estudos_docs to authenticated;

-- ───────── Apostilas próprias: a ficha de cada PDF sincroniza como o resto ─────────
alter table public.estudos_docs drop constraint if exists estudos_docs_col_check;
alter table public.estudos_docs add constraint estudos_docs_col_check check (col in ('topics', 'logs', 'exams', 'ia', 'cfg', 'run', 'pdfs'));

-- ───────── Salas de estudo ─────────
create table if not exists public.estudos_salas (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(btrim(nome)) between 1 and 60),
  m text not null default '' check (m in ('', 'pt', 'rl', 'geo', 'inf', 'leg', 'ce')),
  convite text not null unique default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
  canal uuid not null unique default gen_random_uuid(),        -- endereço do tempo real; muda quando alguém é retirado
  dono uuid not null references auth.users (id) on delete cascade,
  criada timestamptz not null default now()
);
create table if not exists public.estudos_membros (
  sala uuid not null references public.estudos_salas (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  nome text not null check (char_length(btrim(nome)) between 1 and 30),
  desde timestamptz not null default clock_timestamp(),
  primary key (sala, user_id)
);
create index if not exists estudos_membros_user on public.estudos_membros (user_id);
create table if not exists public.estudos_itens (
  id uuid primary key default gen_random_uuid(),
  sala uuid not null references public.estudos_salas (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  tipo text not null check (tipo in ('msg', 'link', 'nota', 'pdf', 'audio')),
  texto text not null default '' check (char_length(texto) <= 8000),
  dados jsonb not null default '{}' check (octet_length(dados::text) < 60000),
  apagado boolean not null default false,
  criado timestamptz not null default now(),
  up timestamptz not null default now()
);
create index if not exists estudos_itens_sala on public.estudos_itens (sala, up);

-- Quem participa. Fica em função para as regras não dependerem umas das outras.
create or replace function public.estudos_sou(s text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.estudos_membros where sala::text = s and user_id = (select auth.uid()))
$$;
create or replace function public.estudos_dono(s text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.estudos_salas where id::text = s and dono = (select auth.uid()))
$$;
create or replace function public.estudos_canal(t text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.estudos_salas s join public.estudos_membros m on m.sala = s.id
    where 'sala:' || s.canal::text = t and m.user_id = (select auth.uid()))
$$;

create or replace function public.estudos_sala_criar(p_nome text, p_m text, p_eu text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare s uuid; u uuid := auth.uid();
begin
  if u is null then raise exception 'sem_conta'; end if;
  if (select count(*) from public.estudos_salas where dono = u) >= 20 then raise exception 'muitas_salas'; end if;
  insert into public.estudos_salas (nome, m, dono) values (btrim(p_nome), coalesce(p_m, ''), u) returning id into s;
  insert into public.estudos_membros (sala, user_id, nome) values (s, u, btrim(p_eu));
  return s;
end $$;
create or replace function public.estudos_sala_entrar(p_convite text, p_eu text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare s uuid; u uuid := auth.uid();
begin
  if u is null then raise exception 'sem_conta'; end if;
  select id into s from public.estudos_salas where convite = upper(btrim(p_convite)) for update;
  if s is null then raise exception 'convite_invalido'; end if;
  if not exists (select 1 from public.estudos_membros where sala = s and user_id = u)
    and (select count(*) from public.estudos_membros where sala = s) >= 20 then raise exception 'sala_cheia'; end if;
  insert into public.estudos_membros (sala, user_id, nome) values (s, u, btrim(p_eu))
    on conflict (sala, user_id) do update set nome = excluded.nome;
  return s;
end $$;
-- Quem criou pode sair: a sala passa para quem está há mais tempo. Sem ninguém, ela some.
create or replace function public.estudos_sala_sair(p_sala uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); n uuid;
begin
  perform 1 from public.estudos_salas where id = p_sala for update;
  delete from public.estudos_membros where sala = p_sala and user_id = u;
  if not found then return; end if;
  select user_id into n from public.estudos_membros where sala = p_sala order by desde limit 1;
  if n is null then delete from public.estudos_salas where id = p_sala; return; end if;
  update public.estudos_salas set dono = case when dono = u then n else dono end, canal = gen_random_uuid() where id = p_sala;
end $$;
-- Retirar alguém troca o convite e o canal: a pessoa não volta com o código antigo nem continua ouvindo.
create or replace function public.estudos_sala_tirar(p_sala uuid, p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.estudos_dono(p_sala::text) or p_user = auth.uid() then raise exception 'so_quem_criou'; end if;
  delete from public.estudos_membros where sala = p_sala and user_id = p_user;
  update public.estudos_salas set canal = gen_random_uuid(), convite = upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)) where id = p_sala;
end $$;

-- Cada um muda só o que escreveu. Quem criou a sala pode apagar, mas não reescrever, o que é dos outros.
create or replace function public.estudos_itens_carimbo() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then new.criado := clock_timestamp(); new.apagado := false;
  elsif old.apagado then return null;
  elsif old.user_id is distinct from auth.uid() and not new.apagado then raise exception 'so_quem_escreveu';
  end if;
  if new.apagado then new.texto := ''; new.dados := '{}'; end if;
  new.up := clock_timestamp();
  return new;
end $$;
drop trigger if exists estudos_itens_carimbo on public.estudos_itens;
create trigger estudos_itens_carimbo before insert or update on public.estudos_itens
  for each row execute function public.estudos_itens_carimbo();

alter table public.estudos_salas enable row level security;
alter table public.estudos_membros enable row level security;
alter table public.estudos_itens enable row level security;
drop policy if exists salas_ler on public.estudos_salas;
drop policy if exists salas_mudar on public.estudos_salas;
drop policy if exists salas_apagar on public.estudos_salas;
create policy salas_ler on public.estudos_salas for select to authenticated using (public.estudos_sou(id::text));
create policy salas_mudar on public.estudos_salas for update to authenticated using ((select auth.uid()) = dono) with check ((select auth.uid()) = dono);
create policy salas_apagar on public.estudos_salas for delete to authenticated using ((select auth.uid()) = dono);
drop policy if exists membros_ler on public.estudos_membros;
drop policy if exists membros_mudar on public.estudos_membros;
create policy membros_ler on public.estudos_membros for select to authenticated using (public.estudos_sou(sala::text));
create policy membros_mudar on public.estudos_membros for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists itens_ler on public.estudos_itens;
drop policy if exists itens_criar on public.estudos_itens;
drop policy if exists itens_mudar on public.estudos_itens;
create policy itens_ler on public.estudos_itens for select to authenticated using (public.estudos_sou(sala::text));
create policy itens_criar on public.estudos_itens for insert to authenticated with check ((select auth.uid()) = user_id and public.estudos_sou(sala::text));
create policy itens_mudar on public.estudos_itens for update to authenticated
  using (public.estudos_sou(sala::text) and ((select auth.uid()) = user_id or public.estudos_dono(sala::text)))
  with check (public.estudos_sou(sala::text));
revoke all on public.estudos_salas, public.estudos_membros, public.estudos_itens from anon, authenticated;
grant select, delete on public.estudos_salas to authenticated;
grant update (nome, m) on public.estudos_salas to authenticated;
grant select on public.estudos_membros to authenticated;
grant update (nome) on public.estudos_membros to authenticated;
grant select on public.estudos_itens to authenticated;
grant insert (id, sala, user_id, tipo, texto, dados) on public.estudos_itens to authenticated;
grant update (texto, dados, apagado) on public.estudos_itens to authenticated;

-- ───────── Arquivos: PDFs e áudios, em um espaço privado ─────────
-- u/<conta>/arquivo é só da pessoa; s/<sala>/<conta>/arquivo é de quem participa da sala.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('estudos', 'estudos', false, 52428800, array['application/pdf', 'audio/webm', 'audio/mp4', 'audio/ogg'])
  on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
-- O plano gratuito tem 1 GB para todos: cada conta usa até 200 MB.
create or replace function public.estudos_cabe() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(sum((metadata ->> 'size')::bigint), 0) < 200 * 1024 * 1024 from storage.objects
    where bucket_id = 'estudos' and owner_id = (select auth.uid())::text
$$;
drop policy if exists estudos_arq_ler on storage.objects;
drop policy if exists estudos_arq_criar on storage.objects;
drop policy if exists estudos_arq_apagar on storage.objects;
create policy estudos_arq_ler on storage.objects for select to authenticated using (bucket_id = 'estudos' and (
  ((storage.foldername(name))[1] = 'u' and (storage.foldername(name))[2] = (select auth.uid())::text)
  or ((storage.foldername(name))[1] = 's' and public.estudos_sou((storage.foldername(name))[2]))));
create policy estudos_arq_criar on storage.objects for insert to authenticated with check (bucket_id = 'estudos' and public.estudos_cabe() and (
  ((storage.foldername(name))[1] = 'u' and (storage.foldername(name))[2] = (select auth.uid())::text)
  or ((storage.foldername(name))[1] = 's' and (storage.foldername(name))[3] = (select auth.uid())::text and public.estudos_sou((storage.foldername(name))[2]))));
create policy estudos_arq_apagar on storage.objects for delete to authenticated using (bucket_id = 'estudos' and (
  owner_id = (select auth.uid())::text
  or ((storage.foldername(name))[1] = 's' and public.estudos_dono((storage.foldername(name))[2]))));

-- ───────── Tempo real: conversa, quem está na sala e chamada de vídeo ─────────
drop policy if exists estudos_canal_ouvir on realtime.messages;
drop policy if exists estudos_canal_falar on realtime.messages;
create policy estudos_canal_ouvir on realtime.messages for select to authenticated
  using (extension in ('broadcast', 'presence') and public.estudos_canal((select realtime.topic())));
create policy estudos_canal_falar on realtime.messages for insert to authenticated
  with check (extension in ('broadcast', 'presence') and public.estudos_canal((select realtime.topic())));

revoke execute on function public.estudos_sou(text), public.estudos_dono(text), public.estudos_canal(text), public.estudos_cabe(), public.estudos_sala_criar(text, text, text),
  public.estudos_sala_entrar(text, text), public.estudos_sala_sair(uuid), public.estudos_sala_tirar(uuid, uuid) from public, anon;
grant execute on function public.estudos_sou(text), public.estudos_dono(text), public.estudos_canal(text), public.estudos_cabe(), public.estudos_sala_criar(text, text, text),
  public.estudos_sala_entrar(text, text), public.estudos_sala_sair(uuid), public.estudos_sala_tirar(uuid, uuid) to authenticated;

-- ═════════ Administração, registros, conteúdo e fórum ═════════
-- As tabelas de administração não têm regra de leitura: só as funções abaixo as alcançam, e cada uma confere quem está pedindo.
create table if not exists public.estudos_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  desde timestamptz not null default now()
);
create table if not exists public.estudos_perfis (
  user_id uuid primary key references auth.users (id) on delete cascade,
  visto timestamptz,
  aparelho text not null default '',
  bloqueado boolean not null default false,
  motivo text not null default '',
  trocar_senha boolean not null default false
);
create table if not exists public.estudos_log (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users (id) on delete cascade,
  autor uuid references auth.users (id) on delete set null,      -- administrador, quando a ação foi dele
  quando timestamptz not null default clock_timestamp(),
  tipo text not null check (tipo ~ '^[a-z_]{2,30}$'),
  nivel text not null default 'info' check (nivel in ('info', 'aviso', 'erro')),
  dados jsonb not null default '{}' check (octet_length(dados::text) < 4000)
);
create index if not exists estudos_log_user on public.estudos_log (user_id, id desc);
create index if not exists estudos_log_nivel on public.estudos_log (nivel, id desc);
create index if not exists estudos_log_quando on public.estudos_log (quando);
create table if not exists public.estudos_conteudo (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('aviso', 'apostila', 'questao', 'assunto', 'concurso', 'ocultar', 'video')),
  dados jsonb not null check (jsonb_typeof(dados) = 'object' and octet_length(dados::text) < 60000),
  publicado boolean not null default true,
  autor uuid references auth.users (id) on delete set null,
  criado timestamptz not null default now(),
  up timestamptz not null default now()
);
-- Quem já tinha a tabela ganha o tipo "video"; de um vídeo, só entra o código de 11 letras do YouTube.
alter table public.estudos_conteudo drop constraint if exists estudos_conteudo_tipo_check;
alter table public.estudos_conteudo add constraint estudos_conteudo_tipo_check
  check (tipo in ('aviso', 'apostila', 'questao', 'assunto', 'concurso', 'ocultar', 'video') and (tipo <> 'video' or coalesce(dados ->> 'y', '') ~ '^[A-Za-z0-9_-]{11}$'));
create table if not exists public.estudos_forum (
  id uuid primary key default gen_random_uuid(),
  pai uuid references public.estudos_forum (id) on delete cascade,      -- nulo = dúvida; preenchido = resposta
  q text check (q ~ '^[A-Za-z0-9_-]{1,64}$'),                            -- questão comentada
  tid text check (tid ~ '^[A-Za-z0-9_-]{1,64}$'),
  m text not null check (m in ('pt', 'rl', 'geo', 'inf', 'leg', 'ce')),
  user_id uuid not null references auth.users (id) on delete cascade,
  nome text not null check (char_length(btrim(nome)) between 1 and 30),
  equipe boolean not null default false,
  titulo text not null default '' check (char_length(titulo) <= 140),
  texto text not null check (char_length(texto) <= 3000),
  certa uuid references public.estudos_forum (id) on delete set null,   -- resposta que resolveu
  apagado boolean not null default false,
  criado timestamptz not null default clock_timestamp(),
  up timestamptz not null default clock_timestamp()
);
create index if not exists estudos_forum_pai on public.estudos_forum (pai, criado);
create index if not exists estudos_forum_q on public.estudos_forum (q) where pai is null;
create index if not exists estudos_forum_user on public.estudos_forum (user_id, criado);
create table if not exists public.estudos_forum_votos (
  post uuid not null references public.estudos_forum (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  primary key (post, user_id)
);
create table if not exists public.estudos_forum_denuncias (
  post uuid not null references public.estudos_forum (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  motivo text not null default '' check (char_length(motivo) <= 300),
  criado timestamptz not null default now(),
  primary key (post, user_id)
);
alter table public.estudos_admins enable row level security;
alter table public.estudos_perfis enable row level security;
alter table public.estudos_log enable row level security;
alter table public.estudos_conteudo enable row level security;
alter table public.estudos_forum enable row level security;
alter table public.estudos_forum_votos enable row level security;
alter table public.estudos_forum_denuncias enable row level security;
revoke all on public.estudos_admins, public.estudos_perfis, public.estudos_log, public.estudos_conteudo, public.estudos_forum, public.estudos_forum_votos, public.estudos_forum_denuncias from anon, authenticated;

create or replace function public.estudos_bloqueado() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.estudos_perfis where user_id = (select auth.uid()) and bloqueado)
$$;
create or replace function public.estudos_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.estudos_admins where user_id = (select auth.uid())) and not public.estudos_bloqueado()
$$;
create or replace function public.estudos_so_admin() returns void
language plpgsql stable security definer set search_path = '' as $$
begin if not public.estudos_admin() then raise exception 'so_admin'; end if; end $$;
create or replace function public.estudos_so_ativo() returns uuid
language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sem_conta'; end if;
  if public.estudos_bloqueado() then raise exception 'bloqueado'; end if;
  return auth.uid();
end $$;
-- Converte sem quebrar a consulta quando o valor guardado não é número.
create or replace function public.estudos_num(t text) returns numeric
language sql immutable set search_path = '' as $$ select case when t ~ '^[0-9]{1,15}([.][0-9]{1,15})?$' then t::numeric else 0 end $$;
create or replace function public.estudos_anota(p_user uuid, p_tipo text, p_dados jsonb) returns void
language sql security definer set search_path = '' as $$
  insert into public.estudos_log (user_id, autor, tipo, dados) values (p_user, auth.uid(), p_tipo, coalesce(p_dados, '{}'))
$$;

-- Conta bloqueada não lê nem grava nada, mesmo com a página já aberta.
drop policy if exists estudos_ativo on public.estudos_docs;
drop policy if exists salas_ativo on public.estudos_salas;
drop policy if exists membros_ativo on public.estudos_membros;
drop policy if exists itens_ativo on public.estudos_itens;
drop policy if exists estudos_arq_ativo on storage.objects;
create policy estudos_ativo on public.estudos_docs as restrictive for all to authenticated using (not (select public.estudos_bloqueado())) with check (not (select public.estudos_bloqueado()));
create policy salas_ativo on public.estudos_salas as restrictive for all to authenticated using (not (select public.estudos_bloqueado())) with check (not (select public.estudos_bloqueado()));
create policy membros_ativo on public.estudos_membros as restrictive for all to authenticated using (not (select public.estudos_bloqueado())) with check (not (select public.estudos_bloqueado()));
create policy itens_ativo on public.estudos_itens as restrictive for all to authenticated using (not (select public.estudos_bloqueado())) with check (not (select public.estudos_bloqueado()));
create policy estudos_arq_ativo on storage.objects as restrictive for all to authenticated
  using (bucket_id <> 'estudos' or not (select public.estudos_bloqueado())) with check (bucket_id <> 'estudos' or not (select public.estudos_bloqueado()));

-- ───────── Conteúdo criado pela administração: todos leem o que está publicado ─────────
drop policy if exists conteudo_ler on public.estudos_conteudo;
create policy conteudo_ler on public.estudos_conteudo for select to authenticated
  using (not (select public.estudos_bloqueado()) and (publicado or (select public.estudos_admin())));
grant select on public.estudos_conteudo to authenticated;
-- c/arquivo: apostilas da administração, abertas a quem tem conta.
drop policy if exists estudos_arq_c_ler on storage.objects;
drop policy if exists estudos_arq_c_criar on storage.objects;
drop policy if exists estudos_arq_c_apagar on storage.objects;
create policy estudos_arq_c_ler on storage.objects for select to authenticated using (bucket_id = 'estudos' and (storage.foldername(name))[1] = 'c');
create policy estudos_arq_c_criar on storage.objects for insert to authenticated with check (bucket_id = 'estudos' and (storage.foldername(name))[1] = 'c' and (select public.estudos_admin()));
create policy estudos_arq_c_apagar on storage.objects for delete to authenticated using (bucket_id = 'estudos' and (storage.foldername(name))[1] = 'c' and (select public.estudos_admin()));

create or replace function public.estudos_adm_conteudo_salvar(p_id uuid, p_tipo text, p_dados jsonb, p_publicado boolean) returns uuid
language plpgsql security definer set search_path = '' as $$
declare r uuid;
begin
  perform public.estudos_so_admin();
  if p_id is null then
    insert into public.estudos_conteudo (tipo, dados, publicado, autor) values (p_tipo, p_dados, coalesce(p_publicado, true), auth.uid()) returning id into r;
  else
    update public.estudos_conteudo set dados = p_dados, publicado = coalesce(p_publicado, true), up = now() where id = p_id and tipo = p_tipo returning id into r;
    if r is null then raise exception 'nao_achei'; end if;
  end if;
  perform public.estudos_anota(null, 'adm_conteudo', jsonb_build_object('id', r, 'tipo', p_tipo, 'publicado', coalesce(p_publicado, true), 'nome', left(coalesce(p_dados ->> 't', p_dados ->> 'a', p_dados ->> 'q', p_dados ->> 'orgao', p_dados ->> 'k', ''), 120), 'novo', p_id is null));
  return r;
end $$;
create or replace function public.estudos_adm_conteudo_apagar(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare c public.estudos_conteudo;
begin
  perform public.estudos_so_admin();
  delete from public.estudos_conteudo where id = p_id returning * into c;
  if c.id is null then raise exception 'nao_achei'; end if;
  perform public.estudos_anota(null, 'adm_conteudo_apagou', jsonb_build_object('tipo', c.tipo, 'nome', left(coalesce(c.dados ->> 't', c.dados ->> 'a', c.dados ->> 'q', c.dados ->> 'orgao', c.dados ->> 'k', ''), 120)));
end $$;

-- Ordem e módulos das videoaulas: recebe [{id, o, s}] e muda só esses dois campos.
create or replace function public.estudos_adm_videos_organizar(p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  perform public.estudos_so_admin();
  if jsonb_typeof(p) is distinct from 'array' or jsonb_array_length(p) > 1000 then raise exception 'formato'; end if;
  update public.estudos_conteudo c set up = now(), dados = c.dados || jsonb_build_object('o', public.estudos_num(x.v ->> 'o'), 's', left(coalesce(x.v ->> 's', ''), 80))
    from (select distinct on (v ->> 'id') v from jsonb_array_elements(p) v) x where c.tipo = 'video' and c.id::text = x.v ->> 'id';
  get diagnostics n = row_count;
  perform public.estudos_anota(null, 'adm_videos', jsonb_build_object('n', n));
end $$;

-- ───────── Presença e registros de cada conta ─────────
create or replace function public.estudos_presenca(p_aparelho text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); p public.estudos_perfis;
begin
  if u is null then raise exception 'sem_conta'; end if;
  insert into public.estudos_perfis as x (user_id, visto, aparelho) values (u, now(), left(coalesce(p_aparelho, ''), 80))
    on conflict (user_id) do update set visto = now(), aparelho = excluded.aparelho returning * into p;
  return jsonb_build_object('admin', public.estudos_admin(), 'bloqueado', p.bloqueado, 'motivo', p.motivo, 'trocar', p.trocar_senha);
end $$;
create or replace function public.estudos_senha_trocada() returns void
language sql security definer set search_path = '' as $$
  update public.estudos_perfis set trocar_senha = false where user_id = auth.uid()
$$;
create or replace function public.estudos_registrar(p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.estudos_so_ativo(); x jsonb;
begin
  if jsonb_typeof(p) is distinct from 'array' or jsonb_array_length(p) > 50 then raise exception 'formato'; end if;
  if (select count(*) from public.estudos_log where user_id = u and quando > now() - interval '1 day') > 3000 then return; end if;
  for x in select * from jsonb_array_elements(p) loop
    continue when coalesce(x ->> 't', '') !~ '^[a-z_]{2,30}$' or x ->> 't' like 'adm%' or octet_length(coalesce(x -> 'd', '{}')::text) >= 3000;
    insert into public.estudos_log (user_id, quando, tipo, nivel, dados) values (u,
      least(clock_timestamp(), greatest(now() - interval '7 days', case when public.estudos_num(x ->> 'q') = 0 then clock_timestamp() else to_timestamp(least(public.estudos_num(x ->> 'q'), 99999999999999) / 1000) end)),
      x ->> 't', case when x ->> 'n' in ('aviso', 'erro') then x ->> 'n' else 'info' end, coalesce(x -> 'd', '{}'));
  end loop;
  if random() < .01 then delete from public.estudos_log where quando < now() - interval '180 days'; end if;
end $$;

-- ───────── Painel: visão geral, contas e registros ─────────
create or replace function public.estudos_adm_resumo() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.estudos_so_admin();
  return jsonb_build_object(
    'contas', (select count(*) from auth.users),
    'novas', (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'hoje', (select count(*) from public.estudos_perfis where visto > now() - interval '1 day'),
    'semana', (select count(*) from public.estudos_perfis where visto > now() - interval '7 days'),
    'agora', (select count(*) from public.estudos_perfis where visto > now() - interval '6 minutes'),
    'bloqueadas', (select count(*) from public.estudos_perfis where bloqueado),
    'erros', (select count(*) from public.estudos_log where nivel = 'erro' and quando > now() - interval '7 days'),
    'erros_simulado', (select count(*) from public.estudos_log where tipo = 'erro_simulado' and quando > now() - interval '7 days'),
    'denuncias', (select count(distinct d.post) from public.estudos_forum_denuncias d join public.estudos_forum f on f.id = d.post where not f.apagado),
    'sem_resposta', (select count(*) from public.estudos_forum f where pai is null and not apagado and not exists (select 1 from public.estudos_forum r where r.pai = f.id and not r.apagado)),
    'provas', (select count(*) from public.estudos_docs where col = 'exams' and v is not null and up > now() - interval '7 days'),
    'dias', (select jsonb_agg(jsonb_build_object('d', to_char(g, 'YYYY-MM-DD'), 'n', (select count(distinct l.user_id) from public.estudos_log l where l.quando >= g at time zone 'America/Manaus' and l.quando < (g + interval '1 day') at time zone 'America/Manaus')) order by g)
      from generate_series(date_trunc('day', now() at time zone 'America/Manaus') - interval '13 days', date_trunc('day', now() at time zone 'America/Manaus'), interval '1 day') g));
end $$;
create or replace function public.estudos_adm_usuarios(p_busca text, p_sit text, p_pulo int) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.estudos_so_admin();
  return (with base as (
    select u.id, u.email, u.created_at as criado, greatest(p.visto, u.last_sign_in_at) as ultimo, coalesce(p.bloqueado, false) as bloqueado, coalesce(p.aparelho, '') as aparelho,
      exists (select 1 from public.estudos_admins a where a.user_id = u.id) as admin,
      (select d.v ->> 'v' from public.estudos_docs d where d.user_id = u.id and d.col = 'cfg' and d.id = 'nome') as nome,
      (select d.v ->> 'id' from public.estudos_docs d where d.user_id = u.id and d.col = 'cfg' and d.id = 'concurso') as concurso
    from auth.users u left join public.estudos_perfis p on p.user_id = u.id),
  filtro as (select * from base where (coalesce(btrim(p_busca), '') = '' or position(lower(btrim(p_busca)) in lower(coalesce(email, '') || ' ' || coalesce(nome, ''))) > 0)
    and case p_sit when 'bloqueadas' then bloqueado when 'admins' then admin when 'ativas' then ultimo > now() - interval '7 days' when 'paradas' then coalesce(ultimo, criado) < now() - interval '14 days'
      when 'erros' then exists (select 1 from public.estudos_log l where l.user_id = base.id and l.nivel = 'erro' and l.quando > now() - interval '7 days') else true end),
  pagina as (select * from filtro order by ultimo desc nulls last, id limit 40 offset greatest(0, coalesce(p_pulo, 0)))
  select jsonb_build_object('total', (select count(*) from filtro), 'l', coalesce((select jsonb_agg(to_jsonb(g) || jsonb_build_object(
    'minutos', (select coalesce(sum(public.estudos_num(d.v ->> 'min')), 0) from public.estudos_docs d where d.user_id = g.id and d.col = 'logs' and d.v is not null),
    'concluidos', (select count(*) from public.estudos_docs d where d.user_id = g.id and d.col = 'topics' and coalesce(d.v ->> 'st', '') <> ''),
    'provas', (select count(*) from public.estudos_docs d where d.user_id = g.id and d.col = 'exams' and d.v is not null),
    'questoes', (select coalesce(sum(case when jsonb_typeof(d.v -> 'qs') = 'array' then jsonb_array_length(d.v -> 'qs') end), 0) from public.estudos_docs d where d.user_id = g.id and d.col = 'exams' and d.v is not null),
    'certas', (select count(*) from public.estudos_docs d cross join lateral jsonb_each_text(case when jsonb_typeof(d.v -> 'r') = 'object' then d.v -> 'r' else '{}' end) r where d.user_id = g.id and d.col = 'exams' and r.value = '0'),
    'erros', (select count(*) from public.estudos_log l where l.user_id = g.id and l.nivel = 'erro' and l.quando > now() - interval '7 days')
  ) order by g.ultimo desc nulls last, g.id) from pagina g), '[]')));
end $$;
-- Detalhe de uma conta. As anotações e ideias pessoais não vão para o painel.
create or replace function public.estudos_adm_usuario(p_user uuid) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare r jsonb;
begin
  perform public.estudos_so_admin();
  select jsonb_build_object('id', u.id, 'email', u.email, 'criado', u.created_at, 'entrou', u.last_sign_in_at, 'visto', p.visto, 'aparelho', coalesce(p.aparelho, ''),
    'bloqueado', coalesce(p.bloqueado, false), 'motivo', coalesce(p.motivo, ''), 'trocar', coalesce(p.trocar_senha, false),
    'admin', exists (select 1 from public.estudos_admins a where a.user_id = u.id),
    'sessoes', (select count(*) from auth.sessions s where s.user_id = u.id),
    'salas', (select count(*) from public.estudos_membros m where m.user_id = u.id),
    'forum', (select count(*) from public.estudos_forum f where f.user_id = u.id and not f.apagado),
    'docs', coalesce((select jsonb_agg(jsonb_build_object('col', d.col, 'id', d.id, 'v', d.v - 'nota' - 'ideias' - 'c' - 'p')) from public.estudos_docs d
      where d.user_id = u.id and jsonb_typeof(d.v) = 'object' and (d.col in ('topics', 'logs', 'exams') or (d.col = 'cfg' and d.id in ('main', 'nome', 'concurso')))), '[]'))
    into r from auth.users u left join public.estudos_perfis p on p.user_id = u.id where u.id = p_user;
  if r is null then raise exception 'nao_achei'; end if;
  perform public.estudos_anota(p_user, 'adm_viu_conta', '{}');
  return r;
end $$;
create or replace function public.estudos_adm_log(p_user uuid, p_nivel text, p_tipo text, p_busca text, p_antes bigint) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.estudos_so_admin();
  return coalesce((select jsonb_agg(to_jsonb(x) order by x.id desc) from (
    select l.id, l.quando, l.tipo, l.nivel, l.dados, l.user_id, u.email, a.email as autor from public.estudos_log l left join auth.users u on u.id = l.user_id left join auth.users a on a.id = l.autor
    where (p_user is null or l.user_id = p_user) and (coalesce(p_nivel, '') = '' or l.nivel = p_nivel) and (coalesce(p_tipo, '') = '' or l.tipo like p_tipo || '%')
      and (coalesce(btrim(p_busca), '') = '' or position(lower(btrim(p_busca)) in lower(coalesce(u.email, '') || ' ' || l.tipo || ' ' || l.dados::text)) > 0) and (p_antes is null or l.id < p_antes)
    order by l.id desc limit 100) x), '[]');
end $$;
create or replace function public.estudos_adm_bloquear(p_user uuid, p_sim boolean, p_motivo text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.estudos_so_admin();
  if p_user = auth.uid() then raise exception 'voce_mesmo'; end if;
  insert into public.estudos_perfis (user_id, bloqueado, motivo) values (p_user, p_sim, left(coalesce(p_motivo, ''), 200))
    on conflict (user_id) do update set bloqueado = excluded.bloqueado, motivo = excluded.motivo;
  update auth.users set banned_until = case when p_sim then now() + interval '100 years' end where id = p_user;
  if p_sim then delete from auth.sessions where user_id = p_user; end if;
  perform public.estudos_anota(p_user, case when p_sim then 'adm_bloqueou' else 'adm_liberou' end, jsonb_build_object('motivo', left(coalesce(p_motivo, ''), 200)));
end $$;
create or replace function public.estudos_adm_encerrar(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.estudos_so_admin();
  delete from auth.sessions where user_id = p_user;
  perform public.estudos_anota(p_user, 'adm_encerrou_acessos', '{}');
end $$;
-- Senha provisória: vale até a pessoa entrar e escolher a dela. O texto da senha nunca vai para o registro.
create or replace function public.estudos_adm_senha(p_user uuid, p_senha text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.estudos_so_admin();
  if p_user = auth.uid() then raise exception 'voce_mesmo'; end if;
  if char_length(coalesce(p_senha, '')) < 8 or octet_length(p_senha) > 72 then raise exception 'senha_curta'; end if;
  update auth.users set encrypted_password = extensions.crypt(p_senha, extensions.gen_salt('bf', 10)), updated_at = now() where id = p_user;
  if not found then raise exception 'nao_achei'; end if;
  delete from auth.sessions where user_id = p_user;
  insert into public.estudos_perfis (user_id, trocar_senha) values (p_user, true) on conflict (user_id) do update set trocar_senha = true;
  perform public.estudos_anota(p_user, 'adm_senha_provisoria', '{}');
end $$;
create or replace function public.estudos_adm_criada(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.estudos_so_admin();
  insert into public.estudos_perfis (user_id, trocar_senha) values (p_user, true) on conflict (user_id) do update set trocar_senha = true;
  perform public.estudos_anota(p_user, 'adm_criou_conta', '{}');
end $$;
create or replace function public.estudos_adm_anotar(p_user uuid, p_tipo text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.estudos_so_admin();
  if p_tipo not in ('adm_link_senha') then raise exception 'formato'; end if;
  perform public.estudos_anota(p_user, p_tipo, '{}');
end $$;
create or replace function public.estudos_adm_tornar(p_user uuid, p_sim boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.estudos_so_admin();
  if p_user = auth.uid() then raise exception 'voce_mesmo'; end if;
  if p_sim then insert into public.estudos_admins (user_id) values (p_user) on conflict do nothing; else delete from public.estudos_admins where user_id = p_user; end if;
  perform public.estudos_anota(p_user, case when p_sim then 'adm_virou_admin' else 'adm_deixou_admin' end, '{}');
end $$;
create or replace function public.estudos_adm_excluir(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare m text;
begin
  perform public.estudos_so_admin();
  if p_user = auth.uid() then raise exception 'voce_mesmo'; end if;
  delete from auth.users where id = p_user returning email into m;
  if m is null then raise exception 'nao_achei'; end if;
  perform public.estudos_anota(null, 'adm_excluiu_conta', jsonb_build_object('email', m));
end $$;

-- ───────── Arquivos de uma conta que vai ser excluída ─────────
-- Apagar a conta não apaga os PDFs e áudios. Antes, o painel pede a lista aqui e apaga pelo Storage. A permissão vale 15 minutos,
-- só para quem pediu e só para os arquivos dessa conta e das salas criadas por ela. Fora disso, a administração não alcança arquivos de ninguém.
create table if not exists public.estudos_exclusoes (
  user_id uuid primary key references auth.users (id) on delete cascade,
  autor uuid not null references auth.users (id) on delete cascade,
  quando timestamptz not null default now()
);
alter table public.estudos_exclusoes enable row level security;
revoke all on public.estudos_exclusoes from anon, authenticated;
create or replace function public.estudos_arq_da_conta(p_nome text, p_dono text, p_user uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(p_dono = p_user::text, false) or p_nome like 'u/' || p_user || '/%'
    or exists (select 1 from public.estudos_salas s where s.dono = p_user and p_nome like 's/' || s.id || '/%')
$$;
create or replace function public.estudos_arq_excluindo(p_nome text, p_dono text) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.estudos_admin() and exists (select 1 from public.estudos_exclusoes x
    where x.autor = (select auth.uid()) and x.quando > now() - interval '15 minutes' and public.estudos_arq_da_conta(p_nome, p_dono, x.user_id))
$$;
revoke execute on function public.estudos_arq_da_conta(text, text, uuid), public.estudos_arq_excluindo(text, text) from public, anon, authenticated;
grant execute on function public.estudos_arq_excluindo(text, text) to authenticated;
drop policy if exists estudos_arq_adm_ler on storage.objects;
drop policy if exists estudos_arq_adm_apagar on storage.objects;
create policy estudos_arq_adm_ler on storage.objects for select to authenticated using (bucket_id = 'estudos' and public.estudos_arq_excluindo(name, owner_id));
create policy estudos_arq_adm_apagar on storage.objects for delete to authenticated using (bucket_id = 'estudos' and public.estudos_arq_excluindo(name, owner_id));
create or replace function public.estudos_adm_arquivos(p_user uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform public.estudos_so_admin();
  if p_user = auth.uid() then raise exception 'voce_mesmo'; end if;
  if not exists (select 1 from auth.users where id = p_user) then raise exception 'nao_achei'; end if;
  if not exists (select 1 from public.estudos_exclusoes where user_id = p_user and autor = auth.uid() and quando > now() - interval '15 minutes') then
    perform public.estudos_anota(p_user, 'adm_abriu_exclusao', '{}');
  end if;
  insert into public.estudos_exclusoes (user_id, autor) values (p_user, auth.uid()) on conflict (user_id) do update set autor = excluded.autor, quando = now();
  return coalesce((select jsonb_agg(o.name) from (select name from storage.objects
    where bucket_id = 'estudos' and public.estudos_arq_da_conta(name, owner_id, p_user) order by name limit 100) o), '[]');
end $$;
revoke execute on function public.estudos_adm_arquivos(uuid) from public, anon;
grant execute on function public.estudos_adm_arquivos(uuid) to authenticated;

-- ───────── Horário de estudo e avisos ─────────
-- A cada minuto o banco vê quem chegou no horário e chama a função "avisos" (funcoes/avisos.ts), que entrega nos aparelhos.
-- São no máximo 5 avisos por horário, um a cada 3 minutos. Param quando a pessoa abre a plataforma ou toca em "Hoje não".
create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron;
create table if not exists public.estudos_horarios (
  user_id uuid primary key references auth.users (id) on delete cascade,
  dias smallint[] not null check (cardinality(dias) between 1 and 7 and dias <@ array[0, 1, 2, 3, 4, 5, 6]::smallint[]),   -- 0 é domingo
  hora time not null,
  fuso text not null,
  dia date,                                    -- último dia em que os avisos começaram
  inicio timestamptz,                          -- a partir de quando vale "já entrou"
  proximo timestamptz,                         -- próximo aviso; vazio quando não há mais nenhum hoje
  n smallint not null default 0,
  ficha uuid not null default gen_random_uuid(),   -- deixa responder pelo próprio aviso, sem abrir a conta; muda a cada horário
  teste timestamptz
);
create index if not exists estudos_horarios_proximo on public.estudos_horarios (proximo) where proximo is not null;
create table if not exists public.estudos_aparelhos (
  endereco text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  p256dh text not null,
  auth text not null,
  desde timestamptz not null default now()
);
create index if not exists estudos_aparelhos_user on public.estudos_aparelhos (user_id);
-- Uma linha só. O segredo prova que o pedido veio do banco; as chaves são criadas pela própria função no primeiro uso.
create table if not exists public.estudos_avisos_chaves (
  um boolean primary key default true check (um),
  segredo text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  publica text,
  privada jsonb
);
insert into public.estudos_avisos_chaves (um) values (true) on conflict do nothing;
alter table public.estudos_horarios enable row level security;
alter table public.estudos_aparelhos enable row level security;
alter table public.estudos_avisos_chaves enable row level security;
revoke all on public.estudos_horarios, public.estudos_aparelhos, public.estudos_avisos_chaves from anon, authenticated;

create or replace function public.estudos_horario_salvar(p_dias int[], p_hora text, p_fuso text) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.estudos_so_ativo(); d smallint[]; h time;
begin
  select array_agg(distinct x order by x)::smallint[] into d from unnest(p_dias) x;
  if d is null or not d <@ array[0, 1, 2, 3, 4, 5, 6]::smallint[] or coalesce(p_hora, '') !~ '^([01]\d|2[0-3]):[0-5]\d$'
    or not exists (select 1 from pg_catalog.pg_timezone_names where name = p_fuso) then raise exception 'formato'; end if;
  h := p_hora::time;
  insert into public.estudos_horarios as x (user_id, dias, hora, fuso) values (u, d, h, p_fuso)
    on conflict (user_id) do update set dias = d, hora = h, fuso = p_fuso, dia = null, proximo = null, n = 0, ficha = gen_random_uuid()
    where (x.dias, x.hora, x.fuso) is distinct from (d, h, p_fuso);
end $$;
create or replace function public.estudos_horario_tirar() returns void
language sql security definer set search_path = '' as $$ delete from public.estudos_horarios where user_id = auth.uid() $$;
create or replace function public.estudos_avisos_publica() returns text
language sql stable security definer set search_path = '' as $$ select publica from public.estudos_avisos_chaves $$;
-- Só aceita endereços dos serviços de aviso dos navegadores: a função não pode ser usada para chamar outros sites.
create or replace function public.estudos_aparelho_ligar(p_endereco text, p_p256dh text, p_auth text) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.estudos_so_ativo();
begin
  if coalesce(p_endereco, '') !~ '^https://(fcm\.googleapis\.com|[a-z0-9-]+\.google\.com|([a-z0-9-]+\.)+(push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)|updates\.push\.services\.mozilla\.com)/[^\s]+$' or length(p_endereco) > 1000
    or coalesce(p_p256dh, '') !~ '^[A-Za-z0-9_-]{87}$' or coalesce(p_auth, '') !~ '^[A-Za-z0-9_-]{22}$' then raise exception 'formato'; end if;
  insert into public.estudos_aparelhos (endereco, user_id, p256dh, auth) values (p_endereco, u, p_p256dh, p_auth)
    on conflict (endereco) do update set user_id = u, p256dh = excluded.p256dh, auth = excluded.auth, desde = now();
  delete from public.estudos_aparelhos where user_id = u and endereco not in (select endereco from public.estudos_aparelhos where user_id = u order by desde desc, endereco limit 8);
end $$;
create or replace function public.estudos_aparelho_desligar(p_endereco text) returns void
language sql security definer set search_path = '' as $$ delete from public.estudos_aparelhos where endereco = p_endereco and user_id = auth.uid() $$;
-- Resposta dada no aviso. "Daqui a 30 min" não aumenta o total de 5.
create or replace function public.estudos_aviso_responder(p_ficha uuid, p_acao text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if p_acao = 'nao' then update public.estudos_horarios set proximo = null, n = 5 where ficha = p_ficha;
  elsif p_acao = 'depois' then
    update public.estudos_horarios set inicio = now() + interval '30 minutes', proximo = date_trunc('minute', now()) + interval '30 minutes'
      where ficha = p_ficha and n between 1 and 4 and inicio > now() - interval '3 hours';
  else raise exception 'formato'; end if;
  return found;
end $$;

create or replace function public.estudos_avisos_enviar(p_lista jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare s text := (select segredo from public.estudos_avisos_chaves); i int;
begin
  for i in 0 .. greatest(0, (jsonb_array_length(p_lista) - 1) / 100) loop
    perform net.http_post(url := 'https://prymfwgsbhoniyqvzpqh.supabase.co/functions/v1/avisos', body := jsonb_build_object('lista',
      coalesce((select jsonb_agg(x) from (select x from jsonb_array_elements(p_lista) with ordinality t(x, k) where k > i * 100 and k <= (i + 1) * 100) y), '[]')),
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-segredo', s), timeout_milliseconds := 25000);
  end loop;
end $$;
create or replace function public.estudos_avisos_disparar() returns int
language plpgsql security definer set search_path = '' as $$
declare l jsonb;
begin
  -- Enquanto não há chaves, chama a função sem ninguém na lista só para ela criar.
  if (select publica is null from public.estudos_avisos_chaves) then perform public.estudos_avisos_enviar('[]'); return 0; end if;
  -- Começa: o horário bateu há menos de 5 minutos. A conta com um dia a menos cobre horários perto da meia-noite.
  update public.estudos_horarios h set dia = c.d, n = 0, inicio = c.t, proximo = c.t, ficha = gen_random_uuid()
    from (select x.user_id, g.d, (g.d + x.hora) at time zone x.fuso as t from public.estudos_horarios x,
      lateral (select (now() at time zone x.fuso)::date - k as d from generate_series(0, 1) k) g) c
    where c.user_id = h.user_id and c.t <= now() and c.t > now() - interval '5 minutes' and h.dia is distinct from c.d
      and extract(dow from c.d)::smallint = any (h.dias);
  -- Para: já entrou (ou estava estudando nos 10 minutos antes), acesso suspenso, ou aviso velho demais para fazer sentido.
  update public.estudos_horarios h set proximo = null where h.proximo is not null and (h.proximo < now() - interval '15 minutes'
    or exists (select 1 from public.estudos_perfis p where p.user_id = h.user_id and (p.bloqueado or (p.visto >= h.inicio - interval '10 minutes' and h.proximo <= now()))));
  with vez as (
    update public.estudos_horarios set n = n + 1, proximo = case when n + 1 < 5 then date_trunc('minute', now()) + interval '3 minutes' end
      where proximo <= now() and n < 5 returning user_id, n, ficha
  ) select jsonb_agg(jsonb_build_object('e', a.endereco, 'p', a.p256dh, 'a', a.auth, 'n', v.n, 'f', v.ficha)) into l
    from vez v join public.estudos_aparelhos a on a.user_id = v.user_id;
  if l is not null then perform public.estudos_avisos_enviar(l); end if;
  return coalesce(jsonb_array_length(l), 0);
end $$;
-- Aviso de teste, só para os aparelhos da própria pessoa, um por minuto.
create or replace function public.estudos_aviso_teste() returns int
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.estudos_so_ativo(); l jsonb;
begin
  update public.estudos_horarios set teste = now() where user_id = u and (teste is null or teste < now() - interval '1 minute');
  if not found then raise exception 'espere'; end if;
  select jsonb_agg(jsonb_build_object('e', endereco, 'p', p256dh, 'a', auth, 'n', 0)) into l from public.estudos_aparelhos where user_id = u;
  if l is not null then perform public.estudos_avisos_enviar(l); end if;
  return coalesce(jsonb_array_length(l), 0);
end $$;
-- Usadas só pela função "avisos", com a chave de serviço.
create or replace function public.estudos_avisos_abrir(p_segredo text, p_publica text default null, p_privada jsonb default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.estudos_avisos_chaves where segredo = p_segredo) then return null; end if;
  if p_publica is not null then update public.estudos_avisos_chaves set publica = p_publica, privada = p_privada where publica is null; end if;
  return (select jsonb_build_object('publica', publica, 'privada', privada) from public.estudos_avisos_chaves);
end $$;
create or replace function public.estudos_avisos_mortos(p_lista text[]) returns void
language sql security definer set search_path = '' as $$ delete from public.estudos_aparelhos where endereco = any (p_lista) $$;

revoke execute on function public.estudos_horario_salvar(int[], text, text), public.estudos_horario_tirar(), public.estudos_avisos_publica(), public.estudos_aparelho_ligar(text, text, text),
  public.estudos_aparelho_desligar(text), public.estudos_aviso_responder(uuid, text), public.estudos_avisos_enviar(jsonb), public.estudos_avisos_disparar(), public.estudos_aviso_teste(),
  public.estudos_avisos_abrir(text, text, jsonb), public.estudos_avisos_mortos(text[]) from public, anon, authenticated;
grant execute on function public.estudos_horario_salvar(int[], text, text), public.estudos_horario_tirar(), public.estudos_avisos_publica(), public.estudos_aparelho_ligar(text, text, text),
  public.estudos_aparelho_desligar(text), public.estudos_aviso_teste() to authenticated;
grant execute on function public.estudos_aviso_responder(uuid, text) to anon, authenticated;
grant execute on function public.estudos_avisos_abrir(text, text, jsonb), public.estudos_avisos_mortos(text[]) to service_role;
select cron.schedule('estudos-avisos', '* * * * *', 'select public.estudos_avisos_disparar()');
select cron.schedule('estudos-avisos-limpeza', '20 6 * * *', $$delete from cron.job_run_details where end_time < now() - interval '3 days'$$);

-- ───────── Fórum ─────────
create or replace function public.estudos_forum_escrever(p_pai uuid, p_q text, p_tid text, p_m text, p_titulo text, p_texto text, p_nome text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.estudos_so_ativo(); d public.estudos_forum; r uuid;
begin
  if char_length(btrim(coalesce(p_texto, ''))) < 2 then raise exception 'vazio'; end if;
  if (select count(*) from public.estudos_forum where user_id = u and criado > now() - interval '1 day') >= 60 then raise exception 'muitas'; end if;
  if p_pai is not null then
    select * into d from public.estudos_forum where id = p_pai and pai is null and not apagado;
    if d.id is null then raise exception 'nao_achei'; end if;
  end if;
  insert into public.estudos_forum (pai, q, tid, m, user_id, nome, equipe, titulo, texto)
    values (p_pai, case when p_pai is null then nullif(p_q, '') end, case when p_pai is null then nullif(p_tid, '') end, coalesce(d.m, p_m), u, btrim(p_nome), public.estudos_admin(), case when p_pai is null then btrim(coalesce(p_titulo, '')) else '' end, btrim(p_texto)) returning id into r;
  if p_pai is not null then update public.estudos_forum set up = clock_timestamp() where id = p_pai; end if;
  return r;
end $$;
create or replace function public.estudos_forum_ficha(f public.estudos_forum, u uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', f.id, 'pai', f.pai, 'q', f.q, 'tid', f.tid, 'm', f.m, 'nome', f.nome, 'equipe', f.equipe, 'titulo', f.titulo, 'texto', f.texto, 'certa', f.certa, 'apagado', f.apagado, 'criado', f.criado, 'up', f.up, 'meu', f.user_id = u,
    'uteis', (select count(*) from public.estudos_forum_votos v where v.post = f.id), 'votei', exists (select 1 from public.estudos_forum_votos v where v.post = f.id and v.user_id = u),
    'respostas', (select count(*) from public.estudos_forum r where r.pai = f.id and not r.apagado))
$$;
create or replace function public.estudos_forum_lista(p_m text, p_sit text, p_busca text, p_q text, p_pulo int) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare u uuid := public.estudos_so_ativo();
begin
  return coalesce((select jsonb_agg(public.estudos_forum_ficha(f, u) || jsonb_build_object('texto', left(f.texto, 220)) order by f.up desc) from (
    select * from public.estudos_forum f where pai is null and not apagado and (coalesce(p_m, '') = '' or m = p_m) and (coalesce(p_q, '') = '' or q = p_q)
      and (coalesce(btrim(p_busca), '') = '' or position(lower(btrim(p_busca)) in lower(titulo || ' ' || texto)) > 0)
      and case p_sit when 'abertas' then certa is null when 'resolvidas' then certa is not null when 'minhas' then user_id = u or exists (select 1 from public.estudos_forum r where r.pai = f.id and r.user_id = u and not r.apagado) else true end
    order by up desc limit 30 offset greatest(0, coalesce(p_pulo, 0))) f), '[]');
end $$;
create or replace function public.estudos_forum_ver(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare u uuid := public.estudos_so_ativo(); d public.estudos_forum;
begin
  select * into d from public.estudos_forum where id = p_id and pai is null and not apagado;
  if d.id is null then raise exception 'nao_achei'; end if;
  return jsonb_build_object('d', public.estudos_forum_ficha(d, u), 'l', coalesce((select jsonb_agg(public.estudos_forum_ficha(r, u) order by (r.id = d.certa) desc nulls last, r.criado) from public.estudos_forum r where r.pai = d.id and not r.apagado), '[]'));
end $$;
create or replace function public.estudos_forum_editar(p_id uuid, p_titulo text, p_texto text) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.estudos_so_ativo();
begin
  if char_length(btrim(coalesce(p_texto, ''))) < 2 then raise exception 'vazio'; end if;
  update public.estudos_forum set texto = btrim(p_texto), titulo = case when pai is null then btrim(coalesce(p_titulo, titulo)) else '' end where id = p_id and user_id = u and not apagado;
  if not found then raise exception 'nao_achei'; end if;
end $$;
create or replace function public.estudos_forum_apagar(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.estudos_so_ativo(); f public.estudos_forum;
begin
  select * into f from public.estudos_forum where id = p_id and not apagado;
  if f.id is null or (f.user_id <> u and not public.estudos_admin()) then raise exception 'nao_achei'; end if;
  update public.estudos_forum set apagado = true, texto = '', titulo = '' where id = p_id;
  update public.estudos_forum set certa = null where certa = p_id;
  if f.user_id <> u then perform public.estudos_anota(f.user_id, 'adm_apagou_forum', jsonb_build_object('texto', left(f.titulo || ' ' || f.texto, 200))); end if;
end $$;
create or replace function public.estudos_forum_util(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.estudos_so_ativo();
begin
  if not exists (select 1 from public.estudos_forum where id = p_id and not apagado and user_id <> u) then raise exception 'nao_achei'; end if;
  delete from public.estudos_forum_votos where post = p_id and user_id = u;
  if not found then insert into public.estudos_forum_votos (post, user_id) values (p_id, u); end if;
end $$;
create or replace function public.estudos_forum_certa(p_id uuid, p_resposta uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.estudos_so_ativo();
begin
  if p_resposta is not null and not exists (select 1 from public.estudos_forum where id = p_resposta and pai = p_id and not apagado) then raise exception 'nao_achei'; end if;
  update public.estudos_forum set certa = p_resposta where id = p_id and pai is null and (user_id = u or public.estudos_admin());
  if not found then raise exception 'nao_achei'; end if;
end $$;
create or replace function public.estudos_forum_denunciar(p_id uuid, p_motivo text) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.estudos_so_ativo();
begin
  if not exists (select 1 from public.estudos_forum where id = p_id and not apagado) then raise exception 'nao_achei'; end if;
  insert into public.estudos_forum_denuncias (post, user_id, motivo) values (p_id, u, left(coalesce(p_motivo, ''), 300)) on conflict do nothing;
end $$;
create or replace function public.estudos_adm_denuncias() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.estudos_so_admin();
  return coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'pai', f.pai, 'nome', f.nome, 'email', u.email, 'titulo', f.titulo, 'texto', f.texto, 'criado', f.criado, 'n', x.n, 'motivos', x.motivos) order by x.n desc, f.criado desc)
    from (select post, count(*) n, jsonb_agg(motivo) filter (where motivo <> '') motivos from public.estudos_forum_denuncias group by post) x join public.estudos_forum f on f.id = x.post join auth.users u on u.id = f.user_id where not f.apagado), '[]');
end $$;
create or replace function public.estudos_adm_manter(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.estudos_so_admin();
  delete from public.estudos_forum_denuncias where post = p_id;
  perform public.estudos_anota((select user_id from public.estudos_forum where id = p_id), 'adm_manteve_forum', '{}');
end $$;

-- Quem pode chamar o quê: ninguém sem conta; as funções internas, só o próprio banco.
do $$
declare f record;
begin
  for f in select p.oid::regprocedure as nome, p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and (p.proname like 'estudos\_adm\_%' or p.proname like 'estudos\_forum\_%' or p.proname in ('estudos_bloqueado', 'estudos_admin', 'estudos_so_admin', 'estudos_so_ativo', 'estudos_num', 'estudos_anota', 'estudos_presenca', 'estudos_senha_trocada', 'estudos_registrar'))
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', f.nome);
    if f.proname not in ('estudos_so_admin', 'estudos_so_ativo', 'estudos_num', 'estudos_anota', 'estudos_forum_ficha') then execute format('grant execute on function %s to authenticated', f.nome); end if;
  end loop;
end $$;
notify pgrst, 'reload schema';

-- ───────── Primeiro administrador ─────────
-- Rode esta linha uma vez, à parte, com o e-mail da sua conta no lugar do exemplo. Não deixe o seu e-mail neste arquivo: ele fica público no site.
-- insert into public.estudos_admins (user_id) select id from auth.users where lower(email) = lower('voce@exemplo.com') on conflict do nothing;
