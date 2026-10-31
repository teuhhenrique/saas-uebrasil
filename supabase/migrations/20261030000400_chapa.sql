-- Sprint 6 — Pré-candidatos da chapa: gênero, meta e território (lista de seções).

create table public.pre_candidatos (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizacoes (id) on delete cascade,      -- a chapa (diretório) ou a campanha avulsa
  campanha_id uuid references public.organizacoes (id) on delete set null,         -- campanha da chapa que cuida dele
  user_id uuid references auth.users (id) on delete set null,                      -- conta do próprio candidato no app
  nome text not null check (length(trim(nome)) between 2 and 120),
  genero text not null check (genero in ('feminino', 'masculino')),
  meta_votos integer not null default 0 check (meta_votos between 0 and 1000000),
  secoes bigint[] not null default '{}',
  ativo boolean not null default true,
  criado_em timestamptz not null default now(),
  check (campanha_id is null or campanha_id <> org_id)
);
create index pre_candidatos_org_idx on public.pre_candidatos (org_id);
create index pre_candidatos_user_idx on public.pre_candidatos (user_id);

create or replace function public.validar_pre_candidato() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_mun integer;
begin
  select municipio_id into v_mun from organizacoes where id = new.org_id;
  if exists (select 1 from unnest(new.secoes) s(id) where not exists (
               select 1 from secoes x where x.id = s.id and x.municipio_id = v_mun)) then
    raise exception 'o território tem seção de outra cidade' using errcode = '22023';
  end if;
  new.secoes := array(select distinct unnest(new.secoes) order by 1);
  if new.campanha_id is not null and not exists (
       select 1 from conexoes where pai_id = new.org_id and filha_id = new.campanha_id) then
    raise exception 'a campanha não pertence a esta chapa' using errcode = '22023';
  end if;
  if new.user_id is not null and not exists (
       select 1 from membros where user_id = new.user_id and org_id in (new.org_id, new.campanha_id)) then
    raise exception 'a pessoa vinculada precisa ser membro da chapa ou da campanha' using errcode = '22023';
  end if;
  return new;
end $$;

create trigger validar before insert or update on public.pre_candidatos
for each row execute function public.validar_pre_candidato();
create trigger auditoria after insert or update or delete on public.pre_candidatos
for each row execute function public.registrar_auditoria('org_id');

alter table public.pre_candidatos enable row level security;

-- Presidente vê a chapa inteira; chefe, a sua campanha; candidato, só a própria meta.
create policy pre_candidatos_ver on public.pre_candidatos for select to authenticated
using (
  public.pode_gerir(org_id)
  or (campanha_id is not null and public.pode_gerir(campanha_id))
  or user_id = auth.uid()
);
-- Editar metas: presidente (e o chefe da campanha avulsa) ou o chefe da campanha ligada.
create policy pre_candidatos_criar on public.pre_candidatos for insert to authenticated
with check (public.pode_gerir(org_id) or (campanha_id is not null and public.pode_gerir(campanha_id)));
create policy pre_candidatos_editar on public.pre_candidatos for update to authenticated
using (public.pode_gerir(org_id) or (campanha_id is not null and public.pode_gerir(campanha_id)))
with check (public.pode_gerir(org_id) or (campanha_id is not null and public.pode_gerir(campanha_id)));
create policy pre_candidatos_apagar on public.pre_candidatos for delete to authenticated
using (public.pode_gerir(org_id) or (campanha_id is not null and public.pode_gerir(campanha_id)));

revoke all on all tables in schema public from anon;
