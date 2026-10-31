-- Sprint 2 — Dados eleitorais públicos (TSE), gravados pela esteira e só lidos pelo app.
-- Tudo agregado por seção: nenhuma tabela aqui guarda dado de eleitor.

alter table public.municipios
  add column zona_principal integer,
  add column ativado_em timestamptz;

create table public.eleicoes (
  id text primary key,                   -- ex.: 'municipal-2024', 'geral-2026'
  ano integer not null,
  turno integer not null default 1,
  tipo text not null check (tipo in ('municipal', 'geral'))
);

create table public.federacoes (
  sigla text primary key,
  nome text not null,
  partidos text[] not null,
  situacao text not null,
  observacao text
);

create table public.locais_votacao (
  municipio_id integer not null references public.municipios (codigo_tse) on delete cascade,
  codigo integer not null,
  nome text not null,
  endereco text,
  bairro text,
  latitude double precision,
  longitude double precision,
  primary key (municipio_id, codigo)
);

create table public.secoes (
  id bigint generated always as identity primary key,
  municipio_id integer not null references public.municipios (codigo_tse) on delete cascade,
  zona integer not null,
  numero integer not null,
  local_codigo integer not null,
  unique (municipio_id, zona, numero),
  foreign key (municipio_id, local_codigo) references public.locais_votacao (municipio_id, codigo)
);

create table public.comparecimento_secao (
  eleicao_id text not null references public.eleicoes (id),
  secao_id bigint not null references public.secoes (id) on delete cascade,
  municipio_id integer not null,
  aptos integer not null check (aptos >= 0),
  comparecimento integer not null check (comparecimento >= 0),
  primary key (eleicao_id, secao_id)
);

-- cargo: vereador, prefeito, dep_federal, dep_estadual
-- tipo: nominal, legenda, branco, nulo
create table public.resultados_secao (
  eleicao_id text not null references public.eleicoes (id),
  secao_id bigint not null references public.secoes (id) on delete cascade,
  municipio_id integer not null,
  cargo text not null,
  nr_votavel integer not null,
  tipo text not null check (tipo in ('nominal', 'legenda', 'branco', 'nulo')),
  partido text,
  votos integer not null check (votos >= 0),
  primary key (eleicao_id, secao_id, cargo, nr_votavel)
);
create index resultados_mun_idx on public.resultados_secao (municipio_id, eleicao_id, cargo);

create table public.candidatos (
  eleicao_id text not null references public.eleicoes (id),
  municipio_id integer not null references public.municipios (codigo_tse) on delete cascade,
  cargo text not null,
  numero integer not null,
  nome text not null,
  partido text not null,
  votos integer not null default 0,
  eleito boolean,                       -- null = não informado
  primary key (eleicao_id, municipio_id, cargo, numero)
);

create table public.perfil_secao (
  secao_id bigint primary key references public.secoes (id) on delete cascade,
  municipio_id integer not null,
  data_referencia date,
  aptos integer,
  idade_media numeric(5, 1),
  pct_feminino numeric(5, 1),
  pct_ate_29 numeric(5, 1),
  pct_60_mais numeric(5, 1),
  pct_superior numeric(5, 1),
  pct_fundamental_ou_menos numeric(5, 1)
);

-- Métricas de seção pré-calculadas (docs/04_base_de_conhecimento.md, seção 5).
create table public.metricas_secao (
  secao_id bigint primary key references public.secoes (id) on delete cascade,
  municipio_id integer not null,
  eleicao_municipal text references public.eleicoes (id),
  eleicao_geral text references public.eleicoes (id),
  aptos_mun integer,
  comparecimento_mun integer,
  ausentes_mun integer,
  abstencao_mun numeric(5, 2),
  validos_vereador integer,
  aptos_ger integer,
  comparecimento_ger integer,
  abstencao_ger numeric(5, 2),
  eleitores_novos integer,               -- aptos geral − aptos municipal
  delta_abstencao numeric(5, 2)          -- pontos percentuais, geral − municipal
);

-- Força de cada partido em cada seção, mais o score de prioridade do trabalho de rua.
create table public.forca_partido_secao (
  secao_id bigint not null references public.secoes (id) on delete cascade,
  municipio_id integer not null,
  partido text not null,
  votos_mun integer not null default 0,  -- vereador, nominal + legenda
  forca_mun numeric(7, 4),               -- votos ÷ válidos de vereador da seção
  votos_ger integer not null default 0,  -- deputados federal + estadual
  participacao_ger numeric(7, 4),        -- votos ÷ (comparecimento × 2)
  score numeric(7, 4),                   -- 60% ausentes normalizados + 40% força normalizada
  primary key (secao_id, partido)
);
create index forca_mun_idx on public.forca_partido_secao (municipio_id, partido);

create table public.concentracao_candidatos (
  eleicao_id text not null references public.eleicoes (id),
  municipio_id integer not null references public.municipios (codigo_tse) on delete cascade,
  cargo text not null,
  numero integer not null,
  votos integer not null,
  hhi numeric(8, 5) not null,
  hhi_esperado numeric(8, 5) not null,
  z numeric(6, 2) not null,
  secoes_efetivas numeric(6, 1) not null,
  primary key (eleicao_id, municipio_id, cargo, numero)
);

-- Resultado oficial de cadeiras (para conferência da conta e para o diagnóstico).
create table public.cadeiras_oficiais (
  eleicao_id text not null references public.eleicoes (id),
  municipio_id integer not null references public.municipios (codigo_tse) on delete cascade,
  unidade text not null,
  partidos text[] not null,
  votos integer not null,
  cadeiras integer not null,
  primary key (eleicao_id, municipio_id, unidade)
);

create table public.cargas (
  id bigint generated always as identity primary key,
  municipio_id integer not null references public.municipios (codigo_tse) on delete cascade,
  fonte text not null,
  aprovada boolean not null,
  relatorio text not null,
  em timestamptz not null default now()
);

-- ---------------------------------------------------------------- quem vê o mapa

-- Municípios cujo mapa o usuário enxerga: onde ele é presidente, chefe ou candidato.
create or replace function public.municipios_visiveis() returns setof integer
language sql stable security definer set search_path = public as $$
  select distinct o.municipio_id
  from organizacoes o
  where o.id in (select orgs_visiveis())
    and (eh_admin() or presidente_de(o.id) or papel_em(o.id) in ('chefe_campanha', 'candidato'))
$$;

-- Equipe de rua vê só as seções das suas tarefas. Redefinida na migração de tarefas.
create or replace function public.secoes_das_minhas_tarefas() returns setof bigint
language sql stable security definer set search_path = public as $$
  select null::bigint where false
$$;

alter table public.eleicoes enable row level security;
alter table public.federacoes enable row level security;
alter table public.locais_votacao enable row level security;
alter table public.secoes enable row level security;
alter table public.comparecimento_secao enable row level security;
alter table public.resultados_secao enable row level security;
alter table public.candidatos enable row level security;
alter table public.perfil_secao enable row level security;
alter table public.metricas_secao enable row level security;
alter table public.forca_partido_secao enable row level security;
alter table public.concentracao_candidatos enable row level security;
alter table public.cadeiras_oficiais enable row level security;
alter table public.cargas enable row level security;

create policy eleicoes_ver on public.eleicoes for select to authenticated using (true);
create policy federacoes_ver on public.federacoes for select to authenticated using (true);

create policy locais_ver on public.locais_votacao for select to authenticated
using (
  municipio_id in (select public.municipios_visiveis())
  or exists (select 1 from public.secoes s where s.municipio_id = locais_votacao.municipio_id
             and s.local_codigo = locais_votacao.codigo and s.id in (select public.secoes_das_minhas_tarefas()))
);
create policy secoes_ver on public.secoes for select to authenticated
using (municipio_id in (select public.municipios_visiveis()) or id in (select public.secoes_das_minhas_tarefas()));
create policy comparecimento_ver on public.comparecimento_secao for select to authenticated
using (municipio_id in (select public.municipios_visiveis()) or secao_id in (select public.secoes_das_minhas_tarefas()));
create policy resultados_ver on public.resultados_secao for select to authenticated
using (municipio_id in (select public.municipios_visiveis()) or secao_id in (select public.secoes_das_minhas_tarefas()));
create policy perfil_ver on public.perfil_secao for select to authenticated
using (municipio_id in (select public.municipios_visiveis()) or secao_id in (select public.secoes_das_minhas_tarefas()));
create policy metricas_ver on public.metricas_secao for select to authenticated
using (municipio_id in (select public.municipios_visiveis()) or secao_id in (select public.secoes_das_minhas_tarefas()));
create policy forca_ver on public.forca_partido_secao for select to authenticated
using (municipio_id in (select public.municipios_visiveis()) or secao_id in (select public.secoes_das_minhas_tarefas()));
create policy candidatos_ver on public.candidatos for select to authenticated
using (municipio_id in (select public.municipios_visiveis()));
create policy concentracao_ver on public.concentracao_candidatos for select to authenticated
using (municipio_id in (select public.municipios_visiveis()));
create policy cadeiras_ver on public.cadeiras_oficiais for select to authenticated
using (municipio_id in (select public.municipios_visiveis()));
create policy cargas_ver on public.cargas for select to authenticated using (public.eh_admin());

-- Só a esteira (conexão de serviço) grava aqui.
revoke insert, update, delete on
  public.eleicoes, public.federacoes, public.locais_votacao, public.secoes, public.comparecimento_secao,
  public.resultados_secao, public.candidatos, public.perfil_secao, public.metricas_secao,
  public.forca_partido_secao, public.concentracao_candidatos, public.cadeiras_oficiais, public.cargas,
  public.municipios
from anon, authenticated;
revoke all on all tables in schema public from anon;
