-- Sprint 1 — Fundação: perfis, organizações, membros, conexões, convites e auditoria.
-- Regra de ouro: toda tabela tem RLS. Funções "security definer" só existem para
-- ler permissões sem recursão de políticas e para operações que criam o vínculo
-- inicial (criar organização, aceitar convite).

create extension if not exists pgcrypto;

create type public.papel_membro as enum ('presidente', 'chefe_campanha', 'candidato', 'prestador', 'equipe');
create type public.tipo_organizacao as enum ('diretorio', 'campanha');

-- ---------------------------------------------------------------- tabelas

create table public.perfis (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text not null default '',
  email text,
  admin boolean not null default false,
  criado_em timestamptz not null default now()
);

-- Dado público (TSE + Lei Orgânica). A esteira grava; o app só lê.
create table public.municipios (
  codigo_tse integer primary key,
  nome text not null,
  uf char(2) not null,
  cadeiras integer not null check (cadeiras > 0),
  criado_em timestamptz not null default now()
);

create table public.organizacoes (
  id uuid primary key default gen_random_uuid(),
  tipo public.tipo_organizacao not null,
  nome text not null check (length(trim(nome)) between 2 and 120),
  partido text not null check (length(trim(partido)) between 2 and 20),
  municipio_id integer not null references public.municipios (codigo_tse),
  plano text not null default 'teste',
  meta_cadeiras integer not null default 1 check (meta_cadeiras between 0 and 55),
  criado_por uuid references auth.users (id) on delete set null,
  criado_em timestamptz not null default now()
);

create table public.membros (
  org_id uuid not null references public.organizacoes (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  papel public.papel_membro not null,
  criado_em timestamptz not null default now(),
  primary key (org_id, user_id)
);
create index membros_user_idx on public.membros (user_id);

-- Diretório (pai) -> campanha (filha). Uma campanha pertence a no máximo um diretório.
create table public.conexoes (
  pai_id uuid not null references public.organizacoes (id) on delete cascade,
  filha_id uuid not null unique references public.organizacoes (id) on delete cascade,
  criado_em timestamptz not null default now(),
  primary key (pai_id, filha_id),
  check (pai_id <> filha_id)
);

create table public.convites (
  id uuid primary key default gen_random_uuid(),
  token text not null unique default encode(gen_random_bytes(24), 'hex'),
  org_id uuid not null references public.organizacoes (id) on delete cascade,
  papel public.papel_membro not null,
  email text,
  usos_max integer not null default 1 check (usos_max between 1 and 200),
  usos integer not null default 0,
  revogado boolean not null default false,
  expira_em timestamptz not null default now() + interval '7 days',
  criado_por uuid not null references auth.users (id) on delete cascade,
  criado_em timestamptz not null default now()
);
create index convites_org_idx on public.convites (org_id);

create table public.log_auditoria (
  id bigserial primary key,
  org_id uuid,
  user_id uuid,
  tabela text not null,
  acao text not null,
  registro_id text,
  dados jsonb,
  em timestamptz not null default now()
);
create index log_auditoria_org_idx on public.log_auditoria (org_id, em desc);

-- ---------------------------------------------------------------- funções de permissão

create or replace function public.eh_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select admin from perfis where id = auth.uid()), false)
$$;

create or replace function public.papel_em(p_org uuid) returns public.papel_membro
language sql stable security definer set search_path = public as $$
  select papel from membros where org_id = p_org and user_id = auth.uid()
$$;

-- Presidente da própria organização ou do diretório ao qual a campanha está ligada.
create or replace function public.presidente_de(p_org uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from membros
    where org_id = p_org and user_id = auth.uid() and papel = 'presidente'
  ) or exists (
    select 1 from conexoes c
    join membros m on m.org_id = c.pai_id
    where c.filha_id = p_org and m.user_id = auth.uid() and m.papel = 'presidente'
  )
$$;

-- Organizações que o usuário enxerga: as suas e, para o presidente, as campanhas da chapa.
create or replace function public.orgs_visiveis() returns setof uuid
language sql stable security definer set search_path = public as $$
  select org_id from membros where user_id = auth.uid()
  union
  select c.filha_id from conexoes c
  join membros m on m.org_id = c.pai_id and m.user_id = auth.uid() and m.papel = 'presidente'
  union
  select id from organizacoes where eh_admin()
$$;

-- Gestão (editar metas, organizar a campanha): presidente ou chefe de campanha.
create or replace function public.pode_gerir(p_org uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select presidente_de(p_org) or papel_em(p_org) = 'chefe_campanha'
$$;

-- Matriz de convites (documento de produto, seção 6):
-- presidente convida qualquer papel; chefe convida para a sua campanha (menos presidente);
-- candidato convida só a própria equipe. Papel "presidente" só existe em diretório.
create or replace function public.pode_convidar(p_org uuid, p_papel public.papel_membro) returns boolean
language sql stable security definer set search_path = public as $$
  select case
    when p_papel = 'presidente' and (select tipo from organizacoes where id = p_org) <> 'diretorio' then false
    when presidente_de(p_org) then true
    when papel_em(p_org) = 'chefe_campanha' then p_papel <> 'presidente'
    when papel_em(p_org) = 'candidato' then p_papel = 'equipe'
    else false
  end
$$;

-- ---------------------------------------------------------------- operações de vínculo

create or replace function public.criar_organizacao(
  p_tipo public.tipo_organizacao,
  p_nome text,
  p_partido text,
  p_municipio integer,
  p_pai uuid default null
) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_id uuid;
  v_pai organizacoes%rowtype;
begin
  if v_uid is null then raise exception 'login necessário' using errcode = '42501'; end if;

  if p_pai is not null then
    select * into v_pai from organizacoes where id = p_pai;
    if not found or v_pai.tipo <> 'diretorio' or p_tipo <> 'campanha' then
      raise exception 'só é possível ligar uma campanha a um diretório' using errcode = '22023';
    end if;
    if not presidente_de(p_pai) then
      raise exception 'só o presidente do diretório cria campanhas da chapa' using errcode = '42501';
    end if;
    insert into organizacoes (tipo, nome, partido, municipio_id, criado_por)
    values ('campanha', trim(p_nome), v_pai.partido, v_pai.municipio_id, v_uid)
    returning id into v_id;
    insert into conexoes (pai_id, filha_id) values (p_pai, v_id);
  else
    insert into organizacoes (tipo, nome, partido, municipio_id, criado_por)
    values (p_tipo, trim(p_nome), upper(trim(p_partido)), p_municipio, v_uid)
    returning id into v_id;
    insert into membros (org_id, user_id, papel)
    values (v_id, v_uid, case p_tipo when 'diretorio' then 'presidente' else 'chefe_campanha' end::papel_membro);
  end if;
  return v_id;
end $$;

-- Dados mínimos para a tela de aceite (quem convida, para onde, com que papel).
create or replace function public.ver_convite(p_token text)
returns table (org_id uuid, org_nome text, org_tipo public.tipo_organizacao, partido text, papel public.papel_membro, valido boolean, motivo text)
language sql stable security definer set search_path = public as $$
  select o.id, o.nome, o.tipo, o.partido, c.papel,
    (not c.revogado and c.usos < c.usos_max and c.expira_em > now()),
    case
      when c.revogado then 'Este convite foi cancelado.'
      when c.usos >= c.usos_max then 'Este convite já foi usado.'
      when c.expira_em <= now() then 'Este convite expirou.'
      else null
    end
  from convites c join organizacoes o on o.id = c.org_id
  where c.token = p_token and auth.uid() is not null
$$;

create or replace function public.aceitar_convite(p_token text) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_c convites%rowtype;
  v_email text;
begin
  if v_uid is null then raise exception 'login necessário' using errcode = '42501'; end if;
  select * into v_c from convites where token = p_token for update;
  if not found then raise exception 'convite não encontrado' using errcode = 'P0002'; end if;
  if v_c.revogado or v_c.usos >= v_c.usos_max or v_c.expira_em <= now() then
    raise exception 'convite inválido ou expirado' using errcode = '22023';
  end if;
  if v_c.email is not null then
    select email into v_email from perfis where id = v_uid;
    if lower(coalesce(v_email, '')) <> lower(v_c.email) then
      raise exception 'este convite foi enviado para outro e-mail' using errcode = '42501';
    end if;
  end if;
  if exists (select 1 from membros where org_id = v_c.org_id and user_id = v_uid) then
    return v_c.org_id;  -- já é membro: não muda o papel nem gasta o convite
  end if;
  insert into membros (org_id, user_id, papel) values (v_c.org_id, v_uid, v_c.papel);
  update convites set usos = usos + 1 where id = v_c.id;
  return v_c.org_id;
end $$;

-- Perfil criado junto com o usuário do Auth.
create or replace function public.criar_perfil() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into perfis (id, email, nome)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'nome', ''))
  on conflict (id) do nothing;
  return new;
end $$;

create trigger ao_criar_usuario after insert on auth.users
for each row execute function public.criar_perfil();

-- ---------------------------------------------------------------- auditoria

-- tg_argv[0] = nome da coluna que aponta a organização (ou 'id' em organizacoes).
create or replace function public.registrar_auditoria() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_linha jsonb := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
begin
  insert into log_auditoria (org_id, user_id, tabela, acao, registro_id, dados)
  values (
    nullif(v_linha ->> tg_argv[0], '')::uuid,
    auth.uid(),
    tg_table_name,
    lower(tg_op),
    coalesce(v_linha ->> 'id', v_linha ->> 'user_id'),
    v_linha - 'token'
  );
  return null;
end $$;

create trigger auditoria after insert or update or delete on public.organizacoes
for each row execute function public.registrar_auditoria('id');
create trigger auditoria after insert or update or delete on public.membros
for each row execute function public.registrar_auditoria('org_id');
create trigger auditoria after insert or update or delete on public.convites
for each row execute function public.registrar_auditoria('org_id');

-- ---------------------------------------------------------------- RLS

alter table public.perfis enable row level security;
alter table public.municipios enable row level security;
alter table public.organizacoes enable row level security;
alter table public.membros enable row level security;
alter table public.conexoes enable row level security;
alter table public.convites enable row level security;
alter table public.log_auditoria enable row level security;

create policy perfis_ver on public.perfis for select to authenticated
using (
  id = auth.uid()
  or exists (select 1 from public.membros m where m.user_id = perfis.id and m.org_id in (select public.orgs_visiveis()))
);
create policy perfis_editar on public.perfis for update to authenticated
using (id = auth.uid()) with check (id = auth.uid());

create policy municipios_ver on public.municipios for select to authenticated using (true);

create policy organizacoes_ver on public.organizacoes for select to authenticated
using (id in (select public.orgs_visiveis()));
create policy organizacoes_editar on public.organizacoes for update to authenticated
using (public.pode_gerir(id)) with check (public.pode_gerir(id));

create policy membros_ver on public.membros for select to authenticated
using (org_id in (select public.orgs_visiveis()));
create policy membros_mudar_papel on public.membros for update to authenticated
using (public.presidente_de(org_id) and user_id <> auth.uid())
with check (public.pode_convidar(org_id, papel));
create policy membros_remover on public.membros for delete to authenticated
using (
  (public.presidente_de(org_id) and user_id <> auth.uid())
  or (user_id = auth.uid() and papel <> 'presidente')
);

create policy conexoes_ver on public.conexoes for select to authenticated
using (pai_id in (select public.orgs_visiveis()) or filha_id in (select public.orgs_visiveis()));

create policy convites_ver on public.convites for select to authenticated
using (criado_por = auth.uid() or public.presidente_de(org_id));
create policy convites_criar on public.convites for insert to authenticated
with check (criado_por = auth.uid() and public.pode_convidar(org_id, papel));
create policy convites_revogar on public.convites for update to authenticated
using (criado_por = auth.uid() or public.presidente_de(org_id));

create policy log_ver on public.log_auditoria for select to authenticated
using (public.presidente_de(org_id) or public.eh_admin());

-- Colunas sensíveis: ninguém se promove a admin nem troca o plano pela API.
revoke update on public.perfis from anon, authenticated;
grant update (nome) on public.perfis to authenticated;
revoke update on public.organizacoes from anon, authenticated;
grant update (nome, meta_cadeiras) on public.organizacoes to authenticated;
revoke update on public.convites from anon, authenticated;
grant update (revogado) on public.convites to authenticated;
revoke update on public.membros from anon, authenticated;
grant update (papel) on public.membros to authenticated;
-- Visitantes sem login não leem nada.
revoke all on all tables in schema public from anon;
