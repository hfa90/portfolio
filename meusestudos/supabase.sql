-- Meus estudos: sincronização, apostilas próprias e salas de estudo. Cole tudo no SQL Editor do Supabase e clique em Run.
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
notify pgrst, 'reload schema';
