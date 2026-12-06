-- =====================================================================
--  O que estão Fazendo? — migração 003
--  Votações nominais, gastos dos senadores, patrimônio, moderação
--  (admins, denúncias, pedidos de correção), resumo semanal e LGPD.
--  Rode no SQL Editor DEPOIS da 002. É idempotente.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Administradores e função auxiliar
-- ---------------------------------------------------------------------
create table if not exists public.admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
drop policy if exists "admins self read" on public.admins;
create policy "admins self read" on public.admins for select to authenticated using (user_id = auth.uid());

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------
-- Votações nominais (Câmara e Senado) — importadas por scripts/importar_votacoes.py
-- ---------------------------------------------------------------------
create table if not exists public.votacoes (
  id               text primary key,          -- "camara:2458742-137" | "senado:7109"
  casa             text not null check (casa in ('camara','senado')),
  data             date not null,
  descricao        text,
  proposicao_id    text,                       -- id usado na rota #/m/<casa>/<id>
  proposicao_sigla text,
  ementa           text,
  aprovada         boolean,
  resultado        text,
  orient_governo   text,                       -- Sim / Não / Obstrução / Liberado (Câmara)
  sim              integer default 0,
  nao              integer default 0,
  outros           integer default 0
);
create index if not exists votacoes_data_idx on public.votacoes (data desc);
create index if not exists votacoes_prop_idx on public.votacoes (casa, proposicao_id);

create table if not exists public.votos (
  votacao_id     text not null references public.votacoes(id) on delete cascade,
  casa           text not null,
  parlamentar_id text not null,
  nome           text,
  partido        text,
  uf             char(2),
  voto           text not null,                -- Sim, Não, Abstenção, Obstrução, Art. 17...
  com_governo    boolean,                      -- votou igual à orientação do governo (Câmara)
  com_maioria    boolean,                      -- votou igual ao resultado da maioria
  data           date,
  primary key (votacao_id, parlamentar_id)
);
create index if not exists votos_parl_idx on public.votos (casa, parlamentar_id, data desc);

drop view if exists public.alinhamento;
create view public.alinhamento with (security_invoker = on) as
  select casa, parlamentar_id,
         count(*)                                         as votos,
         count(*) filter (where com_governo is not null)  as com_orientacao,
         count(*) filter (where com_governo)              as com_governo,
         count(*) filter (where com_maioria is not null)  as validos,
         count(*) filter (where com_maioria)              as com_maioria,
         count(*) filter (where voto ilike 'sim')         as sim,
         count(*) filter (where voto ilike 'não' or voto ilike 'nao') as nao,
         max(data)                                        as ultimo
  from public.votos group by casa, parlamentar_id;

-- ---------------------------------------------------------------------
-- Gastos dos senadores (CEAPS) — scripts/importar_despesas_senado.py
-- ---------------------------------------------------------------------
create table if not exists public.despesas_senado (
  id           bigint primary key,
  cod_senador  text not null,
  ano          smallint not null,
  mes          smallint,
  tipo         text,
  fornecedor   text,
  documento    text,
  data         date,
  valor        numeric(12,2) not null default 0
);
create index if not exists despesas_senado_idx on public.despesas_senado (cod_senador, ano, data desc);

-- ---------------------------------------------------------------------
-- Patrimônio declarado ao TSE (somado por eleição)
-- ---------------------------------------------------------------------
alter table public.eleitos add column if not exists patrimonio      numeric(16,2);
alter table public.eleitos add column if not exists patrimonio_hist jsonb not null default '[]'::jsonb; -- [{ano, cargo, valor}]
create index if not exists eleitos_ano_idx on public.eleitos (uf, cargo, ano);

-- ---------------------------------------------------------------------
-- Denúncias de comentários
-- ---------------------------------------------------------------------
create table if not exists public.denuncias (
  id          uuid primary key default gen_random_uuid(),
  comment_id  uuid not null references public.comments(id) on delete cascade,
  user_id     uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  motivo      text not null check (motivo in ('ofensa','odio','fake','spam','dados_pessoais','outro')),
  detalhe     text check (char_length(detalhe) <= 500),
  resolvida   boolean not null default false,
  created_at  timestamptz not null default now(),
  unique (comment_id, user_id)
);

-- ---------------------------------------------------------------------
-- Pedidos de correção / direito de resposta (qualquer pessoa, sem login)
-- ---------------------------------------------------------------------
create table if not exists public.pedidos (
  id          uuid primary key default gen_random_uuid(),
  tipo        text not null check (tipo in ('correcao','resposta','remocao','privacidade','outro')),
  target      text check (char_length(target) <= 120),
  nome        text not null check (char_length(nome) between 2 and 120),
  email       text not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 160),
  mensagem    text not null check (char_length(mensagem) between 10 and 3000),
  status      text not null default 'aberto' check (status in ('aberto','em_analise','atendido','recusado')),
  resposta    text,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Perfil: resumo semanal e aceite dos termos
-- ---------------------------------------------------------------------
alter table public.profiles add column if not exists resumo_semanal   boolean not null default false;
alter table public.profiles add column if not exists ultimo_resumo    timestamptz;
alter table public.profiles add column if not exists aceite_termos_em timestamptz;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, uf, aceite_termos_em)
  values (
    new.id,
    left(coalesce(nullif(trim(new.raw_user_meta_data->>'display_name'), ''), split_part(new.email, '@', 1)), 40),
    nullif(upper(new.raw_user_meta_data->>'uf'), ''),
    case when new.raw_user_meta_data->>'aceite_termos' = 'true' then now() end
  )
  on conflict (id) do nothing;
  return new;
end $$;

-- LGPD: o próprio usuário apaga a conta (e, em cascata, perfil, comentários, votos e favoritos)
create or replace function public.excluir_minha_conta()
returns void language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'não autenticado'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.excluir_minha_conta() from public, anon;
grant execute on function public.excluir_minha_conta() to authenticated;

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------
alter table public.votacoes        enable row level security;
alter table public.votos           enable row level security;
alter table public.despesas_senado enable row level security;
alter table public.denuncias       enable row level security;
alter table public.pedidos         enable row level security;

do $$ begin
  drop policy if exists "votacoes read" on public.votacoes;
  create policy "votacoes read" on public.votacoes for select using (true);
  drop policy if exists "votos read" on public.votos;
  create policy "votos read" on public.votos for select using (true);
  drop policy if exists "despesas senado read" on public.despesas_senado;
  create policy "despesas senado read" on public.despesas_senado for select using (true);

  -- denúncias
  drop policy if exists "denuncia criar" on public.denuncias;
  create policy "denuncia criar" on public.denuncias for insert to authenticated with check (user_id = auth.uid() and resolvida = false);
  drop policy if exists "denuncia ver" on public.denuncias;
  create policy "denuncia ver" on public.denuncias for select to authenticated using (user_id = auth.uid() or public.is_admin());
  drop policy if exists "denuncia admin" on public.denuncias;
  create policy "denuncia admin" on public.denuncias for update to authenticated using (public.is_admin()) with check (public.is_admin());

  -- pedidos de correção: qualquer um envia; só admin lê/atualiza
  drop policy if exists "pedido criar" on public.pedidos;
  create policy "pedido criar" on public.pedidos for insert to anon, authenticated with check (status = 'aberto' and resposta is null);
  drop policy if exists "pedido admin ler" on public.pedidos;
  create policy "pedido admin ler" on public.pedidos for select to authenticated using (public.is_admin());
  drop policy if exists "pedido admin editar" on public.pedidos;
  create policy "pedido admin editar" on public.pedidos for update to authenticated using (public.is_admin()) with check (public.is_admin());

  -- moderação: admin apaga qualquer comentário
  drop policy if exists "comments admin delete" on public.comments;
  create policy "comments admin delete" on public.comments for delete to authenticated using (public.is_admin());

  -- moderação: promessas
  drop policy if exists "promessas admin ler" on public.promessas;
  create policy "promessas admin ler" on public.promessas for select to authenticated using (public.is_admin());
  drop policy if exists "promessas admin editar" on public.promessas;
  create policy "promessas admin editar" on public.promessas for update to authenticated using (public.is_admin()) with check (public.is_admin());
  drop policy if exists "promessas admin apagar" on public.promessas;
  create policy "promessas admin apagar" on public.promessas for delete to authenticated using (public.is_admin());

  -- moderação: ocorrências
  drop policy if exists "ocorrencias admin criar" on public.ocorrencias;
  create policy "ocorrencias admin criar" on public.ocorrencias for insert to authenticated with check (public.is_admin());
  drop policy if exists "ocorrencias admin editar" on public.ocorrencias;
  create policy "ocorrencias admin editar" on public.ocorrencias for update to authenticated using (public.is_admin()) with check (public.is_admin());
  drop policy if exists "ocorrencias admin apagar" on public.ocorrencias;
  create policy "ocorrencias admin apagar" on public.ocorrencias for delete to authenticated using (public.is_admin());
end $$;

grant select on public.votacoes, public.votos, public.alinhamento, public.despesas_senado to anon, authenticated;
grant select, insert, update on public.denuncias to authenticated;
grant insert on public.pedidos to anon, authenticated;
grant select, update on public.pedidos to authenticated;
grant update, delete on public.promessas to authenticated;
grant insert, update, delete on public.ocorrencias to authenticated;
grant select on public.admins to authenticated;

-- ---------------------------------------------------------------------
-- Torne-se administrador (rode separado, trocando o e-mail):
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'SEU_EMAIL_AQUI'
--   on conflict do nothing;
-- ---------------------------------------------------------------------
