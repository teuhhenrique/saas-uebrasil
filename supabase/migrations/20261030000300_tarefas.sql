-- Sprint 5 — Tarefas, recorrência e registro de visitas (sem dado de eleitor).

create type public.prioridade_tarefa as enum ('baixa', 'media', 'alta');
create type public.status_tarefa as enum ('a_fazer', 'em_andamento', 'concluida', 'cancelada');
create type public.recorrencia_tarefa as enum ('nenhuma', 'diaria', 'semanal', 'mensal');

create table public.tarefas (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizacoes (id) on delete cascade,
  titulo text not null check (length(trim(titulo)) between 2 and 160),
  descricao text check (length(descricao) <= 2000),
  responsavel_id uuid references auth.users (id) on delete set null,
  prazo date,
  prioridade public.prioridade_tarefa not null default 'media',
  status public.status_tarefa not null default 'a_fazer',
  recorrencia public.recorrencia_tarefa not null default 'nenhuma',
  secao_id bigint references public.secoes (id) on delete set null,
  local_codigo integer,
  compartilhada boolean not null default false,  -- tarefa do diretório visível às campanhas da chapa
  origem_id uuid references public.tarefas (id) on delete set null,
  criado_por uuid not null default auth.uid() references auth.users (id) on delete cascade,
  criado_em timestamptz not null default now(),
  concluida_em timestamptz,
  concluida_por uuid references auth.users (id) on delete set null
);
create index tarefas_org_idx on public.tarefas (org_id, status, prazo);
create index tarefas_resp_idx on public.tarefas (responsavel_id, status);

-- Sem nome, telefone, CPF ou qualquer dado de eleitor: só onde, quando, quem foi e uma observação.
create table public.visitas (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizacoes (id) on delete cascade,
  tarefa_id uuid references public.tarefas (id) on delete set null,
  secao_id bigint references public.secoes (id) on delete set null,
  local_codigo integer,
  data date not null default current_date,
  autor_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  observacao text check (length(observacao) <= 1000),
  criado_em timestamptz not null default now(),
  constraint visita_tem_lugar check (secao_id is not null or local_codigo is not null),
  -- Barreira simples contra registrar CPF ou telefone de eleitor na observação.
  constraint visita_sem_dado_pessoal check (
    observacao is null or (
      observacao !~ '\d{3}\.?\d{3}\.?\d{3}-?\d{2}'
      and observacao !~ '\(?\d{2}\)?\s?9?\d{4}[-\s]?\d{4}'
    )
  )
);
create index visitas_org_idx on public.visitas (org_id, data desc);

-- ---------------------------------------------------------------- permissões

create or replace function public.ve_todas_tarefas(p_org uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select presidente_de(p_org) or papel_em(p_org) in ('chefe_campanha', 'candidato')
$$;

-- Quem pode ser responsável: gestor atribui a qualquer membro; candidato só a si ou à equipe.
create or replace function public.pode_atribuir(p_org uuid, p_resp uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select case
    when p_resp is null then ve_todas_tarefas(p_org)
    when pode_gerir(p_org) then exists (select 1 from membros where org_id = p_org and user_id = p_resp)
                                or p_resp = auth.uid()
    when papel_em(p_org) = 'candidato' then p_resp = auth.uid()
      or exists (select 1 from membros where org_id = p_org and user_id = p_resp and papel = 'equipe')
    else false
  end
$$;

create or replace function public.validar_tarefa() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_mun integer;
  v_gestor boolean;
begin
  select municipio_id into v_mun from organizacoes where id = new.org_id;
  if new.secao_id is not null and not exists (select 1 from secoes where id = new.secao_id and municipio_id = v_mun) then
    raise exception 'a seção não é da cidade desta organização' using errcode = '22023';
  end if;
  if new.local_codigo is not null and not exists (select 1 from locais_votacao where municipio_id = v_mun and codigo = new.local_codigo) then
    raise exception 'o local de votação não é da cidade desta organização' using errcode = '22023';
  end if;
  if new.secao_id is not null and new.local_codigo is null then
    select local_codigo into new.local_codigo from secoes where id = new.secao_id;
  end if;

  if tg_op = 'UPDATE' and auth.uid() is not null then
    v_gestor := pode_gerir(old.org_id) or old.criado_por = auth.uid();
    if not v_gestor then
      -- O responsável só muda o andamento da própria tarefa.
      if (new.titulo, new.descricao, new.responsavel_id, new.prazo, new.prioridade, new.recorrencia, new.secao_id,
          new.local_codigo, new.compartilhada, new.org_id)
         is distinct from
         (old.titulo, old.descricao, old.responsavel_id, old.prazo, old.prioridade, old.recorrencia, old.secao_id,
          old.local_codigo, old.compartilhada, old.org_id) then
        raise exception 'você só pode mudar o andamento desta tarefa' using errcode = '42501';
      end if;
    elsif new.responsavel_id is distinct from old.responsavel_id and not pode_atribuir(new.org_id, new.responsavel_id) then
      raise exception 'você não pode atribuir a tarefa a esta pessoa' using errcode = '42501';
    end if;
  end if;

  if new.status = 'concluida' and (tg_op = 'INSERT' or old.status <> 'concluida') then
    new.concluida_em := now();
    new.concluida_por := auth.uid();
  elsif new.status <> 'concluida' then
    new.concluida_em := null;
    new.concluida_por := null;
  end if;
  return new;
end $$;

create trigger validar before insert or update on public.tarefas
for each row execute function public.validar_tarefa();

-- Ao concluir uma tarefa recorrente, nasce a próxima (uma única vez por ocorrência).
create or replace function public.proximo_prazo(p_prazo date, p_rec public.recorrencia_tarefa) returns date
language sql immutable as $$
  select case p_rec
    when 'diaria' then coalesce(p_prazo, current_date) + 1
    when 'semanal' then coalesce(p_prazo, current_date) + 7
    when 'mensal' then (coalesce(p_prazo, current_date) + interval '1 month')::date
    else null
  end
$$;

create or replace function public.repetir_tarefa() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'concluida' and old.status <> 'concluida' and new.recorrencia <> 'nenhuma'
     and not exists (select 1 from tarefas where origem_id = new.id) then
    insert into tarefas (org_id, titulo, descricao, responsavel_id, prazo, prioridade, recorrencia, secao_id,
                         local_codigo, compartilhada, origem_id, criado_por)
    values (new.org_id, new.titulo, new.descricao, new.responsavel_id, proximo_prazo(new.prazo, new.recorrencia),
            new.prioridade, new.recorrencia, new.secao_id, new.local_codigo, new.compartilhada, new.id, new.criado_por);
  end if;
  return null;
end $$;

create trigger repetir after update on public.tarefas
for each row execute function public.repetir_tarefa();

create trigger auditoria after insert or update or delete on public.tarefas
for each row execute function public.registrar_auditoria('org_id');
create trigger auditoria after insert or update or delete on public.visitas
for each row execute function public.registrar_auditoria('org_id');

-- Equipe de rua passa a ver no mapa as seções (e os locais) das suas tarefas abertas.
create or replace function public.secoes_das_minhas_tarefas() returns setof bigint
language sql stable security definer set search_path = public as $$
  select t.secao_id from tarefas t
  where t.responsavel_id = auth.uid() and t.secao_id is not null and t.status in ('a_fazer', 'em_andamento')
  union
  select s.id from tarefas t
  join organizacoes o on o.id = t.org_id
  join secoes s on s.municipio_id = o.municipio_id and s.local_codigo = t.local_codigo
  where t.responsavel_id = auth.uid() and t.secao_id is null and t.local_codigo is not null
    and t.status in ('a_fazer', 'em_andamento')
$$;

alter table public.tarefas enable row level security;
alter table public.visitas enable row level security;

create policy tarefas_ver on public.tarefas for select to authenticated
using (
  (org_id in (select public.orgs_visiveis())
    and (public.ve_todas_tarefas(org_id) or responsavel_id = auth.uid() or criado_por = auth.uid()))
  or (compartilhada and exists (
        select 1 from public.conexoes c
        where c.pai_id = tarefas.org_id and c.filha_id in (select public.orgs_visiveis()) and public.ve_todas_tarefas(c.filha_id)))
);
create policy tarefas_criar on public.tarefas for insert to authenticated
with check (
  criado_por = auth.uid()
  and public.ve_todas_tarefas(org_id)
  and (not compartilhada or public.pode_gerir(org_id))
  and public.pode_atribuir(org_id, responsavel_id)
);
create policy tarefas_editar on public.tarefas for update to authenticated
using (
  org_id in (select public.orgs_visiveis())
  and (public.pode_gerir(org_id) or criado_por = auth.uid() or responsavel_id = auth.uid())
)
with check (org_id in (select public.orgs_visiveis()));
create policy tarefas_apagar on public.tarefas for delete to authenticated
using (public.pode_gerir(org_id) or criado_por = auth.uid());

create policy visitas_ver on public.visitas for select to authenticated
using (org_id in (select public.orgs_visiveis()) and (public.ve_todas_tarefas(org_id) or autor_id = auth.uid()));
create or replace function public.lugar_da_org(p_org uuid, p_secao bigint, p_local integer) returns boolean
language sql stable security definer set search_path = public as $$
  select (p_secao is null or exists (select 1 from secoes s join organizacoes o on o.municipio_id = s.municipio_id
                                      where s.id = p_secao and o.id = p_org))
     and (p_local is null or exists (select 1 from locais_votacao l join organizacoes o on o.municipio_id = l.municipio_id
                                      where l.codigo = p_local and o.id = p_org))
$$;

create policy visitas_criar on public.visitas for insert to authenticated
with check (
  autor_id = auth.uid()
  and public.lugar_da_org(org_id, secao_id, local_codigo)
  and (public.ve_todas_tarefas(org_id) or public.papel_em(org_id) = 'equipe')
  and (tarefa_id is null or exists (
        select 1 from public.tarefas t where t.id = tarefa_id and t.org_id = visitas.org_id
          and (public.ve_todas_tarefas(t.org_id) or t.responsavel_id = auth.uid())))
);
create policy visitas_apagar on public.visitas for delete to authenticated
using (autor_id = auth.uid() or public.pode_gerir(org_id));

revoke update on public.visitas from anon, authenticated;
revoke all on all tables in schema public from anon;
