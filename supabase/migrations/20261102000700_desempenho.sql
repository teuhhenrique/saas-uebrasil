-- Desempenho: as regras de permissão calculam o usuário uma vez por consulta (e não uma vez por linha)
-- e as ligações entre tabelas usadas nas telas ganham índice. Nenhuma regra muda de sentido.

-- 1. auth.uid() -> (select auth.uid()): o Postgres passa a calcular o id do usuário uma vez só.
do $$
declare p record; novo_using text; novo_check text; cmd text;
begin
  for p in
    select tablename, policyname, qual, with_check from pg_policies
    where schemaname = 'public'
      and (coalesce(qual, '') || coalesce(with_check, '')) like '%auth.uid()%'
  loop
    novo_using := replace(replace(p.qual, '( SELECT auth.uid() AS uid)', 'auth.uid()'), 'auth.uid()', '(select auth.uid())');
    novo_check := replace(replace(p.with_check, '( SELECT auth.uid() AS uid)', 'auth.uid()'), 'auth.uid()', '(select auth.uid())');
    cmd := format('alter policy %I on public.%I', p.policyname, p.tablename);
    if novo_using is not null then cmd := cmd || format(' using (%s)', novo_using); end if;
    if novo_check is not null then cmd := cmd || format(' with check (%s)', novo_check); end if;
    execute cmd;
  end loop;
end $$;

-- 2. Índices nas ligações usadas pelo mapa, pela agenda, pelas tarefas e pela chapa.
create index if not exists resultados_secao_secao_idx on public.resultados_secao (secao_id);
create index if not exists comparecimento_secao_secao_idx on public.comparecimento_secao (secao_id);
create index if not exists secoes_local_idx on public.secoes (municipio_id, local_codigo);
create index if not exists tarefas_secao_idx on public.tarefas (secao_id);
create index if not exists tarefas_origem_idx on public.tarefas (origem_id);
create index if not exists visitas_secao_idx on public.visitas (secao_id);
create index if not exists visitas_tarefa_idx on public.visitas (tarefa_id);
create index if not exists organizacoes_municipio_idx on public.organizacoes (municipio_id);
create index if not exists candidatos_municipio_idx on public.candidatos (municipio_id);
create index if not exists concentracao_candidatos_municipio_idx on public.concentracao_candidatos (municipio_id);
create index if not exists cadeiras_oficiais_municipio_idx on public.cadeiras_oficiais (municipio_id);
create index if not exists pre_candidatos_campanha_idx on public.pre_candidatos (campanha_id);
