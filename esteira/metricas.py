"""Métricas pré-calculadas por seção (docs/04_base_de_conhecimento.md, seção 5)."""
from __future__ import annotations

import numpy as np
import pandas as pd

from esteira.modelo import Carga

PESO_AUSENTES, PESO_FORCA = 0.6, 0.4
SIMULACOES = 4000


def _minmax(s: pd.Series) -> pd.Series:
    amp = s.max() - s.min()
    return (s - s.min()) / amp if amp > 0 else s * 0.0


def metricas_secao(c: Carga) -> pd.DataFrame:
    e_mun, e_ger = c.eleicao('municipal'), c.eleicao('geral')
    base = c.secoes[['zona', 'numero']].copy()

    def comp(eid, sufixo):
        df = c.comparecimento[c.comparecimento.eleicao_id == eid][['zona', 'numero', 'aptos', 'comparecimento']]
        return df.rename(columns={'aptos': f'aptos_{sufixo}', 'comparecimento': f'comparecimento_{sufixo}'})

    base = base.merge(comp(e_mun, 'mun'), how='left').merge(comp(e_ger, 'ger'), how='left')
    base['ausentes_mun'] = base['aptos_mun'] - base['comparecimento_mun']
    base['abstencao_mun'] = (100 * base['ausentes_mun'] / base['aptos_mun']).round(2)
    base['abstencao_ger'] = (100 * (base['aptos_ger'] - base['comparecimento_ger']) / base['aptos_ger']).round(2)
    base['eleitores_novos'] = base['aptos_ger'] - base['aptos_mun']
    base['delta_abstencao'] = (base['abstencao_ger'] - base['abstencao_mun']).round(2)

    r = c.resultados
    val = (
        r[(r.eleicao_id == e_mun) & (r.cargo == 'vereador') & r.tipo.isin(['nominal', 'legenda'])]
        .groupby(['zona', 'numero']).votos.sum().rename('validos_vereador').reset_index()
    )
    base = base.merge(val, how='left')
    base['eleicao_municipal'], base['eleicao_geral'] = e_mun, e_ger
    return base


def forca_partidos(c: Carga, met: pd.DataFrame) -> pd.DataFrame:
    """Força de cada partido por seção e score de prioridade do trabalho de rua.

    Score = 60% ausentes da última municipal (normalizado 0–1 na cidade)
          + 40% força do partido (municipal; se o partido não disputou, participação na geral).
    """
    e_mun, e_ger = c.eleicao('municipal'), c.eleicao('geral')
    r = c.resultados[c.resultados.tipo.isin(['nominal', 'legenda'])]
    mun = (r[(r.eleicao_id == e_mun) & (r.cargo == 'vereador')]
           .groupby(['zona', 'numero', 'partido']).votos.sum().rename('votos_mun'))
    ger = (r[(r.eleicao_id == e_ger) & r.cargo.isin(['dep_federal', 'dep_estadual'])]
           .groupby(['zona', 'numero', 'partido']).votos.sum().rename('votos_ger'))
    partidos = sorted(set(mun.index.get_level_values('partido')) | set(ger.index.get_level_values('partido')))
    grade = pd.MultiIndex.from_product(
        [list(zip(met.zona, met.numero)), partidos], names=['secao', 'partido']
    ).to_frame(index=False)
    grade[['zona', 'numero']] = pd.DataFrame(grade.pop('secao').tolist(), index=grade.index)
    df = grade.merge(mun.reset_index(), how='left').merge(ger.reset_index(), how='left').fillna({'votos_mun': 0, 'votos_ger': 0})
    df = df.merge(met[['zona', 'numero', 'validos_vereador', 'comparecimento_ger', 'ausentes_mun']], how='left')
    df['forca_mun'] = (df['votos_mun'] / df['validos_vereador']).round(4)
    df['participacao_ger'] = (df['votos_ger'] / (df['comparecimento_ger'] * 2)).round(4)

    disputou = set(mun.index.get_level_values('partido'))
    ausentes_norm = _minmax(met.set_index(['zona', 'numero'])['ausentes_mun'])
    df['aus_norm'] = [ausentes_norm.get((z, n), 0.0) for z, n in zip(df.zona, df.numero)]
    partes = []
    for partido, g in df.groupby('partido'):
        forca = g['forca_mun'] if partido in disputou else g['participacao_ger']
        g = g.assign(score=(PESO_AUSENTES * g['aus_norm'] + PESO_FORCA * _minmax(forca.fillna(0))).round(4))
        partes.append(g)
    out = pd.concat(partes, ignore_index=True)
    out['votos_mun'] = out['votos_mun'].astype(int)
    out['votos_ger'] = out['votos_ger'].astype(int)
    return out[['zona', 'numero', 'partido', 'votos_mun', 'forca_mun', 'votos_ger', 'participacao_ger', 'score']]


def concentracao(c: Carga, minimo_votos: int = 30, simulacoes: int = SIMULACOES, semente: int = 2028) -> pd.DataFrame:
    """Escore z do HHI de cada candidato contra simulações multinomiais proporcionais ao comparecimento."""
    rng = np.random.default_rng(semente)
    linhas = []
    nominais = c.resultados[c.resultados.tipo == 'nominal']
    for (eid, cargo), g in nominais.groupby(['eleicao_id', 'cargo']):
        if cargo == 'prefeito':
            continue
        comp = c.comparecimento[c.comparecimento.eleicao_id == eid].set_index(['zona', 'numero'])['comparecimento']
        ordem = list(comp.index)
        p = comp.values / comp.values.sum()
        for nr, gc in g.groupby('nr_votavel'):
            v = gc.set_index(['zona', 'numero'])['votos'].reindex(ordem, fill_value=0).values
            total = int(v.sum())
            if total < minimo_votos:
                continue
            hhi = float(((v / total) ** 2).sum())
            sim = rng.multinomial(total, p, size=simulacoes) / total
            hs = (sim ** 2).sum(axis=1)
            z = (hhi - hs.mean()) / hs.std(ddof=1)
            linhas.append({'eleicao_id': eid, 'cargo': cargo, 'numero': int(nr), 'votos': total, 'hhi': round(hhi, 5),
                           'hhi_esperado': round(float(hs.mean()), 5), 'z': round(float(z), 2),
                           'secoes_efetivas': round(1 / hhi, 1)})
    return pd.DataFrame(linhas)


def votos_candidatos(c: Carga) -> pd.DataFrame:
    tot = (c.resultados[c.resultados.tipo == 'nominal']
           .groupby(['eleicao_id', 'cargo', 'nr_votavel']).votos.sum().rename('votos').reset_index()
           .rename(columns={'nr_votavel': 'numero'}))
    cand = c.candidatos.merge(tot, how='left', on=['eleicao_id', 'cargo', 'numero']).fillna({'votos': 0})
    cand['votos'] = cand['votos'].astype(int)
    return cand


def marcar_eleitos(c: Carga, cand: pd.DataFrame) -> pd.DataFrame:
    """Se a fonte não trouxe a situação dos vereadores, deriva os eleitos do resultado oficial de cadeiras:
    em cada unidade (partido ou federação), os N mais votados ficam com as N cadeiras."""
    if c.cadeiras_oficiais is None:
        return cand
    cand = cand.copy()
    for _, u in c.cadeiras_oficiais.iterrows():
        mask = (cand.eleicao_id == u.eleicao_id) & (cand.cargo == 'vereador') & cand.partido.isin(u.partidos)
        if cand.loc[mask, 'eleito'].notna().any():
            continue  # a fonte já informou
        ordem = cand[mask].sort_values('votos', ascending=False).index
        cand.loc[ordem, 'eleito'] = False
        cand.loc[ordem[: int(u.cadeiras)], 'eleito'] = True
    return cand
