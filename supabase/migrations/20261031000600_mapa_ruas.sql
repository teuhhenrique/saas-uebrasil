-- Mapa de ruas por município: trechos de rua (OpenStreetMap) com a escola provável de cada um,
-- em dois modelos (só proximidade e ajustado ao eleitorado). Dado agregado por rua, sem eleitor.
-- Gravado pela esteira (ou pela rota de carga); o app só lê.

create table public.geo_municipio (
  municipio_id integer primary key references public.municipios (codigo_tse) on delete cascade,
  dados jsonb not null,
  fonte text not null,
  atualizado_em timestamptz not null default now()
);

alter table public.geo_municipio enable row level security;

-- Mesma regra do mapa: presidente, chefe e candidato da cidade; equipe de rua que tem tarefa na cidade.
create policy geo_ver on public.geo_municipio for select to authenticated
using (
  municipio_id in (select public.municipios_visiveis())
  or exists (
    select 1 from public.secoes s
    where s.municipio_id = geo_municipio.municipio_id and s.id in (select public.secoes_das_minhas_tarefas())
  )
);

revoke insert, update, delete on public.geo_municipio from anon, authenticated;
revoke all on public.geo_municipio from anon;
