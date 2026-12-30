-- Meus estudos: tabela de sincronização. Cole no SQL Editor do Supabase e clique em Run.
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
notify pgrst, 'reload schema';
