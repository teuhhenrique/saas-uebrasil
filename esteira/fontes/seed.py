"""Lê os CSVs de carga inicial (seed/<cidade>/) e monta a Carga canônica.

Os CSVs de Iracemápolis vieram do documento consolidado (scripts/extrair_seed_do_consolidado.py):
2024 = eleição municipal (vereador e prefeito), 2026 = eleição geral (deputados).
"""
from __future__ import annotations

from pathlib import Path

import pandas as pd

from esteira.modelo import BRANCO, NULO, Carga, ler_municipio, sigla_por_numero

CARGO_DEP = {'DF': 'dep_federal', 'DE': 'dep_estadual'}


def carregar(pasta: Path, codigo: int, ano_mun: int = 2024, ano_ger: int = 2026, data_perfil: str = '2026-07-18') -> Carga:
    mun = ler_municipio(codigo)
    zona = mun['zona_principal']
    if zona is None:
        raise SystemExit('O seed não traz a zona eleitoral; preencha zona_principal em municipios.csv.')
    e_mun, e_ger = f'municipal-{ano_mun}', f'geral-{ano_ger}'
    ler = lambda nome: pd.read_csv(pasta / nome, dtype=str, keep_default_na=False)  # noqa: E731

    # locais e seções
    loc = ler('locais_votacao.csv')
    locais = pd.DataFrame({'codigo': loc['local'].astype(int), 'nome': loc['nome'].str.strip()})
    for col in ('endereco', 'bairro', 'latitude', 'longitude'):
        locais[col] = None
    comp = ler('secoes_comparecimento.csv')
    secoes = pd.DataFrame({'zona': zona, 'numero': comp['secao'].astype(int), 'local_codigo': comp['local'].astype(int)})

    comparecimento = pd.concat(
        [
            pd.DataFrame({'eleicao_id': e_ger, 'zona': zona, 'numero': comp['secao'].astype(int),
                          'aptos': comp['aptos'].astype(int), 'comparecimento': comp['comp.'].astype(int)}),
            pd.DataFrame({'eleicao_id': e_mun, 'zona': zona, 'numero': comp['secao'].astype(int),
                          'aptos': comp['aptos 2024'].astype(int), 'comparecimento': comp['comp. 2024'].astype(int)}),
        ],
        ignore_index=True,
    )

    # vereador (formato longo)
    v = ler('vereador_2024_secao.csv')
    ver = pd.DataFrame({
        'eleicao_id': e_mun, 'zona': zona, 'numero': v['secao'].astype(int), 'cargo': 'vereador',
        'nr_votavel': v['numero'].astype(int), 'tipo': v['tipo'], 'partido': v['partido'].str.upper().map(lambda x: x or None),
        'votos': v['votos'].astype(int),
    })
    siglas_mun = sigla_por_numero(ano_mun)
    falta = (ver['tipo'] == 'legenda') & ver['partido'].isna()
    ver.loc[falta, 'partido'] = ver.loc[falta, 'nr_votavel'].map(siglas_mun)

    # prefeito (formato largo: "22 Nome", "55 Nome", branco, nulo)
    p = ler('prefeito_2024_secao.csv')
    pref_linhas, pref_cand = [], []
    for col in p.columns[1:]:
        if col in ('branco', 'nulo'):
            nr, tipo, partido = (BRANCO if col == 'branco' else NULO), col, None
        else:
            nr_txt, nome = col.split(' ', 1)
            nr, tipo, partido = int(nr_txt), 'nominal', siglas_mun.get(int(nr_txt))
            pref_cand.append({'eleicao_id': e_mun, 'cargo': 'prefeito', 'numero': nr, 'nome': nome.upper(), 'partido': partido})
        pref_linhas.append(pd.DataFrame({
            'eleicao_id': e_mun, 'zona': zona, 'numero': p['secao'].astype(int), 'cargo': 'prefeito',
            'nr_votavel': nr, 'tipo': tipo, 'partido': partido, 'votos': p[col].astype(int),
        }))

    # deputados 2026 (formato longo; branco/nulo sem número; legenda com 2 dígitos)
    d = ler('deputados_2026_secao.csv')
    sem_numero = d['numero'].str.strip() == ''
    nr_int = pd.Series(
        [(BRANCO if nome == 'branco' else NULO) if vazio else int(float(n))
         for n, nome, vazio in zip(d['numero'], d['nome'], sem_numero)],
        index=d.index,
    )
    tipo = pd.Series(
        [('branco' if x == BRANCO else 'nulo') if vazio else 'legenda' if x < 100 else 'nominal'
         for x, vazio in zip(nr_int, sem_numero)],
        index=d.index,
    )
    dep = pd.DataFrame({
        'eleicao_id': e_ger, 'zona': zona, 'numero': d['secao'].astype(int), 'cargo': d['cargo'].map(CARGO_DEP),
        'nr_votavel': nr_int, 'tipo': tipo, 'partido': d['partido'].str.upper().map(lambda x: x or None), 'votos': d['votos'].astype(int),
    })
    siglas_ger = sigla_por_numero(ano_ger)
    falta = (dep['tipo'] == 'legenda') & dep['partido'].isna()
    dep.loc[falta, 'partido'] = dep.loc[falta, 'nr_votavel'].map(siglas_ger)

    resultados = pd.concat([ver, *pref_linhas, dep], ignore_index=True)

    # candidatos
    nominais_v = v[v['tipo'] == 'nominal'][['numero', 'nome', 'partido']].drop_duplicates('numero')
    cand_v = pd.DataFrame({'eleicao_id': e_mun, 'cargo': 'vereador', 'numero': nominais_v['numero'].astype(int),
                           'nome': nominais_v['nome'], 'partido': nominais_v['partido'].str.upper()})
    dn = d[(tipo == 'nominal').values].assign(nr=nr_int[tipo == 'nominal'])
    dn = dn.drop_duplicates(['cargo', 'nr'])
    cand_d = pd.DataFrame({'eleicao_id': e_ger, 'cargo': dn['cargo'].map(CARGO_DEP), 'numero': dn['nr'].astype(int),
                           'nome': dn['nome'], 'partido': dn['partido'].str.upper()})
    candidatos = pd.concat([cand_v, pd.DataFrame(pref_cand), cand_d], ignore_index=True)
    candidatos['eleito'] = None

    # perfil
    pf = ler('perfil_por_secao.csv')
    perfil = pd.DataFrame({
        'zona': zona, 'numero': pf['secao'].astype(int), 'data_referencia': data_perfil, 'aptos': pf['aptos'].astype(int),
        'idade_media': pf['idade média'].astype(float), 'pct_feminino': pf['% fem.'].astype(float),
        'pct_ate_29': pf['% até 29'].astype(float), 'pct_60_mais': pf['% 60+'].astype(float),
        'pct_superior': pf['% superior'].astype(float), 'pct_fundamental_ou_menos': pf['% fundamental ou menos'].astype(float),
    })

    # cadeiras oficiais
    cad = ler('cadeiras_2024_oficial.csv')
    cadeiras = pd.DataFrame({
        'eleicao_id': e_mun, 'unidade': cad['partido_ou_federacao'],
        'partidos': [[x.strip().upper() for x in s.split(';')] for s in cad['partidos']],
        'votos': cad['votos'].astype(int), 'cadeiras': cad['cadeiras'].astype(int),
    })

    referencias = {}
    for nome in ('concentracao_vereadores_2024.csv', 'concentracao_deputados_2026.csv', 'vereador_2024_partido_secao.csv'):
        if (pasta / nome).exists():
            referencias[nome] = pd.read_csv(pasta / nome)

    return Carga(
        municipio=mun,
        eleicoes=[{'id': e_mun, 'ano': ano_mun, 'turno': 1, 'tipo': 'municipal'},
                  {'id': e_ger, 'ano': ano_ger, 'turno': 1, 'tipo': 'geral'}],
        locais=locais, secoes=secoes, comparecimento=comparecimento, resultados=resultados,
        candidatos=candidatos, perfil=perfil, cadeiras_oficiais=cadeiras, referencias=referencias,
        fonte=f'seed:{pasta}',
    )
