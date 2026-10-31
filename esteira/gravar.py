"""Grava uma Carga validada no Postgres, numa única transação.

Usa a conexão de serviço (dona das tabelas), que passa por cima do RLS. No Supabase,
use a connection string do banco (não a anon key). Reativar um município substitui os dados dele.
"""
from __future__ import annotations

import pandas as pd
import psycopg

from esteira.modelo import Carga, ler_federacoes


def _none(v):
    return None if v is None or (isinstance(v, float) and pd.isna(v)) or v is pd.NA else v


def _copiar(cur, tabela: str, colunas: list[str], linhas):
    with cur.copy(f"copy public.{tabela} ({', '.join(colunas)}) from stdin") as cp:
        for linha in linhas:
            cp.write_row([_none(x) for x in linha])


def gravar(c: Carga, url: str, met: pd.DataFrame, forca: pd.DataFrame, conc: pd.DataFrame,
           cand: pd.DataFrame, relatorio: str) -> dict:
    m = c.municipio
    cod = m['codigo_tse']
    with psycopg.connect(url, prepare_threshold=None) as conn, conn.cursor() as cur:
        cur.execute(
            """insert into public.municipios (codigo_tse, nome, uf, cadeiras, zona_principal, ativado_em)
               values (%s, %s, %s, %s, %s, now())
               on conflict (codigo_tse) do update set nome = excluded.nome, uf = excluded.uf,
                 cadeiras = excluded.cadeiras, zona_principal = excluded.zona_principal, ativado_em = now()""",
            (cod, m['nome'], m['uf'], m['cadeiras'], m['zona_principal']),
        )
        for e in c.eleicoes:
            cur.execute(
                'insert into public.eleicoes (id, ano, turno, tipo) values (%s, %s, %s, %s) on conflict (id) do nothing',
                (e['id'], e['ano'], e['turno'], e['tipo']),
            )
        for f in ler_federacoes():
            cur.execute(
                """insert into public.federacoes (sigla, nome, partidos, situacao, observacao) values (%s, %s, %s, %s, %s)
                   on conflict (sigla) do update set nome = excluded.nome, partidos = excluded.partidos,
                     situacao = excluded.situacao, observacao = excluded.observacao""",
                (f['sigla'], f['nome'], f['partidos'], f['situacao'], f['observacao']),
            )

        # limpa o município (as tabelas por seção caem em cascata)
        for t in ('candidatos', 'concentracao_candidatos', 'cadeiras_oficiais'):
            cur.execute(f'delete from public.{t} where municipio_id = %s', (cod,))
        cur.execute('delete from public.secoes where municipio_id = %s', (cod,))
        cur.execute('delete from public.locais_votacao where municipio_id = %s', (cod,))

        _copiar(cur, 'locais_votacao', ['municipio_id', 'codigo', 'nome', 'endereco', 'bairro', 'latitude', 'longitude'],
                ((cod, int(l.codigo), l.nome, l.endereco, l.bairro, l.latitude, l.longitude) for l in c.locais.itertuples()))
        _copiar(cur, 'secoes', ['municipio_id', 'zona', 'numero', 'local_codigo'],
                ((cod, int(s.zona), int(s.numero), int(s.local_codigo)) for s in c.secoes.itertuples()))
        cur.execute('select zona, numero, id from public.secoes where municipio_id = %s', (cod,))
        ids = {(z, n): i for z, n, i in cur.fetchall()}
        sid = lambda z, n: ids[(int(z), int(n))]  # noqa: E731

        _copiar(cur, 'comparecimento_secao', ['eleicao_id', 'secao_id', 'municipio_id', 'aptos', 'comparecimento'],
                ((r.eleicao_id, sid(r.zona, r.numero), cod, int(r.aptos), int(r.comparecimento))
                 for r in c.comparecimento.itertuples()))
        _copiar(cur, 'resultados_secao',
                ['eleicao_id', 'secao_id', 'municipio_id', 'cargo', 'nr_votavel', 'tipo', 'partido', 'votos'],
                ((r.eleicao_id, sid(r.zona, r.numero), cod, r.cargo, int(r.nr_votavel), r.tipo, r.partido, int(r.votos))
                 for r in c.resultados.itertuples()))
        _copiar(cur, 'candidatos', ['eleicao_id', 'municipio_id', 'cargo', 'numero', 'nome', 'partido', 'votos', 'eleito'],
                ((r.eleicao_id, cod, r.cargo, int(r.numero), r.nome, r.partido, int(r.votos), _none(r.eleito))
                 for r in cand.itertuples()))
        _copiar(cur, 'perfil_secao',
                ['secao_id', 'municipio_id', 'data_referencia', 'aptos', 'idade_media', 'pct_feminino', 'pct_ate_29',
                 'pct_60_mais', 'pct_superior', 'pct_fundamental_ou_menos'],
                ((sid(p.zona, p.numero), cod, p.data_referencia, int(p.aptos), p.idade_media, p.pct_feminino, p.pct_ate_29,
                  p.pct_60_mais, p.pct_superior, p.pct_fundamental_ou_menos) for p in c.perfil.itertuples()))
        _copiar(cur, 'metricas_secao',
                ['secao_id', 'municipio_id', 'eleicao_municipal', 'eleicao_geral', 'aptos_mun', 'comparecimento_mun',
                 'ausentes_mun', 'abstencao_mun', 'validos_vereador', 'aptos_ger', 'comparecimento_ger', 'abstencao_ger',
                 'eleitores_novos', 'delta_abstencao'],
                ((sid(x.zona, x.numero), cod, x.eleicao_municipal, x.eleicao_geral, _int(x.aptos_mun), _int(x.comparecimento_mun),
                  _int(x.ausentes_mun), x.abstencao_mun, _int(x.validos_vereador), _int(x.aptos_ger),
                  _int(x.comparecimento_ger), x.abstencao_ger, _int(x.eleitores_novos), x.delta_abstencao)
                 for x in met.itertuples()))
        _copiar(cur, 'forca_partido_secao',
                ['secao_id', 'municipio_id', 'partido', 'votos_mun', 'forca_mun', 'votos_ger', 'participacao_ger', 'score'],
                ((sid(f.zona, f.numero), cod, f.partido, int(f.votos_mun), f.forca_mun, int(f.votos_ger), f.participacao_ger,
                  f.score) for f in forca.itertuples()))
        _copiar(cur, 'concentracao_candidatos',
                ['eleicao_id', 'municipio_id', 'cargo', 'numero', 'votos', 'hhi', 'hhi_esperado', 'z', 'secoes_efetivas'],
                ((k.eleicao_id, cod, k.cargo, int(k.numero), int(k.votos), k.hhi, k.hhi_esperado, k.z, k.secoes_efetivas)
                 for k in conc.itertuples()))
        if c.cadeiras_oficiais is not None:
            _copiar(cur, 'cadeiras_oficiais', ['eleicao_id', 'municipio_id', 'unidade', 'partidos', 'votos', 'cadeiras'],
                    ((u.eleicao_id, cod, u.unidade, list(u.partidos), int(u.votos), int(u.cadeiras))
                     for u in c.cadeiras_oficiais.itertuples()))
        cur.execute('insert into public.cargas (municipio_id, fonte, aprovada, relatorio) values (%s, %s, true, %s)',
                    (cod, c.fonte, relatorio))
        conn.commit()
    return {'secoes': len(ids), 'resultados': len(c.resultados), 'candidatos': len(cand)}


def _int(v):
    v = _none(v)
    return None if v is None else int(v)


def registrar_reprovacao(c: Carga, url: str, relatorio: str) -> None:
    """Guarda o relatório de uma carga reprovada, se o município já existir no banco."""
    with psycopg.connect(url, prepare_threshold=None) as conn, conn.cursor() as cur:
        cur.execute('select 1 from public.municipios where codigo_tse = %s', (c.municipio['codigo_tse'],))
        if cur.fetchone():
            cur.execute('insert into public.cargas (municipio_id, fonte, aprovada, relatorio) values (%s, %s, false, %s)',
                        (c.municipio['codigo_tse'], c.fonte, relatorio))
            conn.commit()
