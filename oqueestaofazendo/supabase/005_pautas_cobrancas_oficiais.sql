-- =====================================================================
-- O que estão Fazendo? — migração 005
--   * Em Pauta: PECs, projetos, leis e polêmicas em destaque até a decisão
--   * Cobre a Prefeitura: cobranças com fotos, apoios ("eu também"),
--     resposta oficial, avaliação e reputação de cada cidade
--   * Políticos e prefeituras verificados: respondem e fixam comentários
--   * Contatos oficiais (e-mails) para onde as cobranças são enviadas
-- Pode rodar mais de uma vez sem problema.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 0) Alvos de comentários/termômetro/favoritos: + pautas (a:pauta:id)
--    e cobranças (c:cidade:id)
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
alter table public.comments  add constraint comments_target_check  check (target ~ '^[pmvac]:(camara|senado|local|assembleia|pauta|cidade):[A-Za-z0-9-]{1,64}$');
alter table public.reactions add constraint reactions_target_check check (target ~ '^[pmvac]:(camara|senado|local|assembleia|pauta|cidade):[A-Za-z0-9-]{1,64}$');
alter table public.favoritos add constraint favoritos_target_check check (target ~ '^[pmvac]:(camara|senado|local|assembleia|pauta|cidade):[A-Za-z0-9-]{1,64}$');

-- ---------------------------------------------------------------------
-- 1) Em Pauta
-- ---------------------------------------------------------------------
create table if not exists public.pautas (
  id           uuid primary key default gen_random_uuid(),
  emoji        text not null default '📜' check (char_length(emoji) <= 8),
  tipo         text not null default 'pl' check (tipo in ('pec','pl','plp','mp','lei','decreto','gasto','outro')),
  titulo       text not null check (char_length(titulo) between 5 and 140),
  resumo       text not null check (char_length(resumo) between 10 and 600),     -- o que é, em uma frase
  o_que_muda   text check (char_length(o_que_muda) <= 2000),                     -- explicação sem juridiquês
  casa         text not null default 'congresso' check (casa in ('camara','senado','congresso','governo','stf','assembleia','camara_municipal','outro')),
  uf           char(2),
  status       text not null default 'em_discussao' check (status in (
                 'em_discussao','em_votacao','aprovada_camara','aprovada_senado','aprovada',
                 'rejeitada','sancionada','vetada','promulgada','em_vigor','suspensa','arquivada')),
  proposicao   text check (proposicao is null or proposicao ~ '^#/'),            -- página do projeto no site
  votacao_id   text references public.votacoes(id) on delete set null,
  fontes       jsonb not null default '[]'::jsonb,                               -- [{"nome":"Agência Senado","url":"https://..."}]
  historico    jsonb not null default '[]'::jsonb,                               -- [{"data":"2026-12-03","status":"...","nota":"..."}]
  destaque     boolean not null default true,
  ativo        boolean not null default true,
  atualizado_em timestamptz not null default now(),
  created_at   timestamptz not null default now()
);
create index if not exists pautas_lista_idx on public.pautas (ativo, destaque desc, atualizado_em desc);
alter table public.pautas enable row level security;
do $$ begin
  drop policy if exists "pautas read" on public.pautas;
  create policy "pautas read" on public.pautas for select using (ativo or public.is_admin());
  drop policy if exists "pautas admin" on public.pautas;
  create policy "pautas admin" on public.pautas for all to authenticated using (public.is_admin()) with check (public.is_admin());
end $$;
grant select on public.pautas to anon, authenticated;
grant insert, update, delete on public.pautas to authenticated;

-- primeiros destaques (a moderação edita/atualiza pelo site em #/admin/pautas)
insert into public.pautas (id, emoji, tipo, titulo, resumo, o_que_muda, casa, status, fontes, historico)
values
 ('0b6c2a4e-6f0e-4d8a-9a51-1a2b3c4d5e01', '📱', 'gasto',
  '“Bolsa iPhone”: Senado vai trocar celulares por iPhone 18 Pro',
  'O Senado fechou pregão de R$ 4,96 milhões com a Claro para 425 celulares, sendo 95 iPhone 18 Pro, com troca prevista a cada dois anos.',
  'Os aparelhos são cedidos em comodato (emprestados) a parlamentares e servidores a partir de janeiro de 2027. O contrato virou polêmica e foi criticado por políticos da direita e da esquerda. Não é um projeto de lei: é uma compra administrativa do Senado. Mas dá pra cobrar: o que você acha?',
  'senado', 'em_discussao',
  '[{"nome":"Gazeta do Povo","url":"https://www.gazetadopovo.com.br/republica/claro-licitacao-iphones-senado/"},{"nome":"Tecnoblog","url":"https://tecnoblog.net/noticias/quase-r-5-milhoes-claro-vai-fornecer-iphones-e-mais-celulares-para-senado/"}]',
  '[{"data":"2026-11-11","status":"em_discussao","nota":"Senado publica previsão de gastar cerca de R$ 6 milhões com 425 celulares"},{"data":"2026-12-01","status":"em_discussao","nota":"Claro vence o pregão por R$ 4,96 milhões"}]'),
 ('0b6c2a4e-6f0e-4d8a-9a51-1a2b3c4d5e02', '🧑‍💻', 'pl',
  'Big techs: Câmara aprova regras de concorrência para as gigantes digitais',
  'Projeto dá ao Cade poder para agir antes contra abusos das grandes plataformas e prevê tela de escolha de navegador ao configurar o celular.',
  'Para quem usa celular: na configuração você escolhe o navegador, pode desinstalar apps que vêm de fábrica e levar seus dados de graça para outro serviço. Para as empresas: o Cade pode exigir mudanças antes do estrago acontecer. Aprovado na Câmara em 3/12/2026; agora vai para o Senado.',
  'camara', 'aprovada_camara',
  '[{"nome":"Fan F1 (reprodução)","url":"https://fanf1.com.br/2026/12/03/camara-aprova-projeto-que-permite-ao-governo-exigir-mudancas-de-big-techs-como-tela-de-escolha-de-navegador/"}]',
  '[{"data":"2026-12-03","status":"aprovada_camara","nota":"Aprovado no plenário da Câmara; segue para o Senado"}]')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- 2) Políticos e prefeituras verificados
-- ---------------------------------------------------------------------
create table if not exists public.politicos_verificados (
  user_id        uuid primary key references public.profiles(id) on delete cascade,
  casa           text not null check (casa in ('camara','senado','local','prefeitura')),
  parl_id        text not null check (char_length(parl_id) <= 64),   -- id do parlamentar | id TSE | código IBGE (prefeitura)
  nome           text not null check (char_length(nome) between 2 and 120),
  cargo          text not null check (char_length(cargo) <= 60),
  uf             char(2),
  municipio_ibge integer,
  email_oficial  text check (email_oficial is null or email_oficial ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  prova          text check (char_length(prova) <= 1000),            -- como comprovar (e-mail oficial, post oficial…)
  status         text not null default 'pendente' check (status in ('pendente','aprovado','recusado')),
  created_at     timestamptz not null default now(),
  aprovado_em    timestamptz
);
create unique index if not exists politicos_verificados_um_por_cargo on public.politicos_verificados (casa, parl_id) where status = 'aprovado';
alter table public.politicos_verificados enable row level security;
do $$ begin
  drop policy if exists "verif pedir" on public.politicos_verificados;
  create policy "verif pedir" on public.politicos_verificados for insert to authenticated
    with check (user_id = auth.uid() and status = 'pendente' and aprovado_em is null);
  drop policy if exists "verif ver" on public.politicos_verificados;
  create policy "verif ver" on public.politicos_verificados for select to authenticated using (user_id = auth.uid() or public.is_admin());
  drop policy if exists "verif refazer" on public.politicos_verificados;
  create policy "verif refazer" on public.politicos_verificados for delete to authenticated using (user_id = auth.uid() or public.is_admin());
  drop policy if exists "verif admin" on public.politicos_verificados;
  create policy "verif admin" on public.politicos_verificados for update to authenticated using (public.is_admin()) with check (public.is_admin());
end $$;
grant select, insert, delete, update on public.politicos_verificados to authenticated;

-- vitrine pública (sem e-mail nem prova)
drop view if exists public.oficiais;
create view public.oficiais as
  select user_id, casa, parl_id, nome, cargo, uf, municipio_ibge
  from public.politicos_verificados where status = 'aprovado';
grant select on public.oficiais to anon, authenticated;

-- ---------------------------------------------------------------------
-- 3) Comentários fixados (por quem é dono da página ou pela moderação)
-- ---------------------------------------------------------------------
alter table public.comments add column if not exists fixado_em timestamptz;

create or replace function public.pode_fixar(p_target text)
returns boolean language plpgsql stable security definer set search_path = public as $$
begin
  return public.is_admin() or exists (
    select 1 from public.politicos_verificados v
    where v.user_id = auth.uid() and v.status = 'aprovado'
      and ( p_target = 'p:' || v.casa || ':' || v.parl_id
         or (v.municipio_ibge is not null and p_target like 'c:cidade:%' and exists (
               select 1 from public.cobrancas c where 'c:cidade:' || c.id::text = p_target and c.municipio_ibge = v.municipio_ibge)))
  );
end $$;
grant execute on function public.pode_fixar(text) to anon, authenticated;

create or replace function public.fixar_comentario(p_id uuid, p_fixar boolean)
returns void language plpgsql security definer set search_path = public as $$
declare t text;
begin
  select target into t from public.comments where id = p_id;
  if t is null then raise exception 'Comentário não encontrado'; end if;
  if not public.pode_fixar(t) then raise exception 'Só o dono da página pode fixar comentários'; end if;
  if p_fixar and (select count(*) from public.comments where target = t and fixado_em is not null) >= 3 then
    raise exception 'Você já fixou 3 comentários aqui. Desafixe um antes.';
  end if;
  update public.comments set fixado_em = case when p_fixar then now() else null end where id = p_id;
end $$;
grant execute on function public.fixar_comentario(uuid, boolean) to authenticated;

-- ---------------------------------------------------------------------
-- 4) Cobre a Prefeitura
-- ---------------------------------------------------------------------
create table if not exists public.cobrancas (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  uf              char(2) not null,
  municipio_ibge  integer not null,
  municipio_nome  text not null check (char_length(municipio_nome) <= 80),
  categoria       text not null check (categoria in ('buraco','lixo','iluminacao','agua_esgoto','alagamento','calcada','arvore',
                    'transporte','saude','escola','seguranca','animais','barulho','outro')),
  titulo          text not null check (char_length(titulo) between 5 and 120),
  descricao       text not null check (char_length(descricao) between 10 and 2000),
  endereco        text check (char_length(endereco) <= 200),
  bairro          text check (char_length(bairro) <= 80),
  lat             double precision check (lat between -35 and 6),
  lng             double precision check (lng between -75 and -28),
  fotos           text[] not null default '{}' check (cardinality(fotos) <= 4),
  status          text not null default 'aberta' check (status in ('aberta','respondida','resolvida','nao_resolvida')),
  resposta        text check (char_length(resposta) <= 2000),
  respondida_por  uuid references public.profiles(id) on delete set null,
  respondida_em   timestamptz,
  nota            smallint check (nota between 1 and 5),
  avaliada_em     timestamptz,
  apoios          integer not null default 0,
  oculta          boolean not null default false,
  email_enviado_em timestamptz,
  created_at      timestamptz not null default now()
);
create index if not exists cobrancas_lista_idx on public.cobrancas (oculta, created_at desc);
create index if not exists cobrancas_cidade_idx on public.cobrancas (municipio_ibge, created_at desc);
create index if not exists cobrancas_uf_idx on public.cobrancas (uf, created_at desc);
alter table public.cobrancas enable row level security;
do $$ begin
  drop policy if exists "cobrancas read" on public.cobrancas;
  create policy "cobrancas read" on public.cobrancas for select using (not oculta or user_id = auth.uid() or public.is_admin());
  drop policy if exists "cobrancas criar" on public.cobrancas;
  create policy "cobrancas criar" on public.cobrancas for insert to authenticated
    with check (user_id = auth.uid() and status = 'aberta' and resposta is null and nota is null and apoios = 0 and not oculta and email_enviado_em is null);
  drop policy if exists "cobrancas apagar" on public.cobrancas;
  create policy "cobrancas apagar" on public.cobrancas for delete to authenticated using (user_id = auth.uid() or public.is_admin());
  drop policy if exists "cobrancas admin" on public.cobrancas;
  create policy "cobrancas admin" on public.cobrancas for update to authenticated using (public.is_admin()) with check (public.is_admin());
end $$;
grant select on public.cobrancas to anon, authenticated;
grant insert, delete, update on public.cobrancas to authenticated;

-- no máximo 5 cobranças por pessoa por dia (contra spam)
create or replace function public.cobrancas_limite()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.cobrancas where user_id = new.user_id and created_at > now() - interval '24 hours') >= 5 then
    raise exception 'Limite de 5 cobranças por dia. Volte amanhã!';
  end if;
  return new;
end $$;
drop trigger if exists cobrancas_limite on public.cobrancas;
create trigger cobrancas_limite before insert on public.cobrancas for each row execute function public.cobrancas_limite();

-- "Eu também": apoios
create table if not exists public.cobranca_apoios (
  cobranca_id uuid not null references public.cobrancas(id) on delete cascade,
  user_id     uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (cobranca_id, user_id)
);
alter table public.cobranca_apoios enable row level security;
do $$ begin
  drop policy if exists "apoios read" on public.cobranca_apoios;
  create policy "apoios read" on public.cobranca_apoios for select using (true);
  drop policy if exists "apoios criar" on public.cobranca_apoios;
  create policy "apoios criar" on public.cobranca_apoios for insert to authenticated with check (user_id = auth.uid());
  drop policy if exists "apoios tirar" on public.cobranca_apoios;
  create policy "apoios tirar" on public.cobranca_apoios for delete to authenticated using (user_id = auth.uid());
end $$;
grant select on public.cobranca_apoios to anon, authenticated;
grant insert, delete on public.cobranca_apoios to authenticated;

create or replace function public.cobranca_conta_apoios()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.cobrancas set apoios = (select count(*) from public.cobranca_apoios where cobranca_id = coalesce(new.cobranca_id, old.cobranca_id))
   where id = coalesce(new.cobranca_id, old.cobranca_id);
  return null;
end $$;
drop trigger if exists cobranca_conta_apoios on public.cobranca_apoios;
create trigger cobranca_conta_apoios after insert or delete on public.cobranca_apoios for each row execute function public.cobranca_conta_apoios();

-- resposta oficial (prefeitura/político verificado daquela cidade, ou moderação)
create or replace function public.responder_cobranca(p_id uuid, p_texto text)
returns void language plpgsql security definer set search_path = public as $$
declare c public.cobrancas;
begin
  select * into c from public.cobrancas where id = p_id;
  if c.id is null then raise exception 'Cobrança não encontrada'; end if;
  if not (public.is_admin() or exists (select 1 from public.politicos_verificados v where v.user_id = auth.uid()
          and v.status = 'aprovado' and v.municipio_ibge = c.municipio_ibge)) then
    raise exception 'Só a prefeitura ou políticos verificados desta cidade podem responder oficialmente';
  end if;
  if char_length(trim(coalesce(p_texto, ''))) < 10 then raise exception 'Escreva uma resposta (mínimo 10 letras)'; end if;
  update public.cobrancas set resposta = left(trim(p_texto), 2000), respondida_por = auth.uid(), respondida_em = now(),
         status = case when status = 'aberta' then 'respondida' else status end
   where id = p_id;
end $$;
grant execute on function public.responder_cobranca(uuid, text) to authenticated;

-- quem cobrou avalia: resolveu ou não, e dá nota
create or replace function public.avaliar_cobranca(p_id uuid, p_resolvida boolean, p_nota smallint)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_nota is not null and (p_nota < 1 or p_nota > 5) then raise exception 'Nota de 1 a 5'; end if;
  update public.cobrancas set status = case when p_resolvida then 'resolvida' else 'nao_resolvida' end, nota = p_nota, avaliada_em = now()
   where id = p_id and user_id = auth.uid();
  if not found then raise exception 'Só quem fez a cobrança pode avaliar'; end if;
end $$;
grant execute on function public.avaliar_cobranca(uuid, boolean, smallint) to authenticated;

-- reputação de cada cidade (estilo "Reclame Aqui")
drop view if exists public.reputacao_cidades;
create view public.reputacao_cidades with (security_invoker = on) as
  select municipio_ibge, uf, max(municipio_nome) as municipio_nome,
         count(*)                                                   as total,
         count(*) filter (where respondida_em is not null)          as respondidas,
         count(*) filter (where status = 'resolvida')               as resolvidas,
         count(*) filter (where status in ('resolvida','nao_resolvida')) as avaliadas,
         round(avg(nota)::numeric, 1)                               as nota_media,
         round(avg(extract(epoch from (respondida_em - created_at)) / 3600) filter (where respondida_em is not null))::int as horas_resposta,
         sum(apoios)                                                as apoios,
         max(created_at)                                            as ultima
  from public.cobrancas where not oculta
  group by municipio_ibge, uf;
grant select on public.reputacao_cidades to anon, authenticated;

-- denúncias também de cobranças
alter table public.denuncias alter column comment_id drop not null;
alter table public.denuncias add column if not exists cobranca_id uuid references public.cobrancas(id) on delete cascade;
alter table public.denuncias drop constraint if exists denuncias_alvo_check;
alter table public.denuncias add constraint denuncias_alvo_check check ((comment_id is null) <> (cobranca_id is null));
create unique index if not exists denuncias_cobranca_uniq on public.denuncias (cobranca_id, user_id) where cobranca_id is not null;

-- fotos (bucket público; cada pessoa só envia na própria pasta)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cobrancas', 'cobrancas', true, 3145728, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
do $$ begin
  drop policy if exists "cobrancas fotos enviar" on storage.objects;
  create policy "cobrancas fotos enviar" on storage.objects for insert to authenticated
    with check (bucket_id = 'cobrancas' and (storage.foldername(name))[1] = auth.uid()::text);
  drop policy if exists "cobrancas fotos apagar" on storage.objects;
  create policy "cobrancas fotos apagar" on storage.objects for delete to authenticated
    using (bucket_id = 'cobrancas' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
end $$;

-- ---------------------------------------------------------------------
-- 5) Contatos oficiais: para onde as cobranças são enviadas por e-mail
-- ---------------------------------------------------------------------
create table if not exists public.contatos_oficiais (
  id              uuid primary key default gen_random_uuid(),
  municipio_ibge  integer not null,
  uf              char(2) not null,
  nome            text not null check (char_length(nome) between 2 and 120),   -- "Ouvidoria da Prefeitura de Manaus"
  email           text not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  tipo            text not null default 'prefeitura' check (tipo in ('prefeitura','ouvidoria','prefeito','vereador','secretaria','outro')),
  fonte_url       text check (fonte_url is null or fonte_url ~ '^https?://'),
  ativo           boolean not null default true,
  created_at      timestamptz not null default now()
);
create index if not exists contatos_cidade_idx on public.contatos_oficiais (municipio_ibge, ativo);
alter table public.contatos_oficiais enable row level security;
do $$ begin
  drop policy if exists "contatos read" on public.contatos_oficiais;
  create policy "contatos read" on public.contatos_oficiais for select using (ativo or public.is_admin());
  drop policy if exists "contatos admin" on public.contatos_oficiais;
  create policy "contatos admin" on public.contatos_oficiais for all to authenticated using (public.is_admin()) with check (public.is_admin());
end $$;
grant select on public.contatos_oficiais to anon, authenticated;
grant insert, update, delete on public.contatos_oficiais to authenticated;

-- tempo real nas cobranças e pautas
do $$ begin
  begin alter publication supabase_realtime add table public.cobrancas; exception when others then null; end;
  begin alter publication supabase_realtime add table public.pautas; exception when others then null; end;
end $$;

-- exclusão de conta (LGPD) também apaga cobranças e apoios: já cobertas pelo "on delete cascade" de profiles.
