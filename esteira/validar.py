"""Validação de uma Carga: consistência interna e números de controle conhecidos."""
from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path

import pandas as pd

from esteira.modelo import Carga

CONTROLES = Path(__file__).resolve().parent / 'controles'


@dataclass
class Checagem:
    grupo: str
    nome: str
    esperado: object
    obtido: object
    ok: bool
    bloqueia: bool = True  # se falhar, a carga não é gravada


def _fmt(v) -> str:
    if isinstance(v, int):
        return f'{v:,}'.replace(',', '.')
    return str(v)


def validar(c: Carga, met: pd.DataFrame | None = None, conc: pd.DataFrame | None = None) -> list[Checagem]:
    out: list[Checagem] = []
    add = lambda *a, **k: out.append(Checagem(*a, **k))  # noqa: E731
    r, cp = c.resultados, c.comparecimento

    # 1. estrutura
    add('estrutura', 'seções sem local de votação', 0, int((~c.secoes.local_codigo.isin(c.locais.codigo)).sum()),
        bool(c.secoes.local_codigo.isin(c.locais.codigo).all()))
    dup = int(r.duplicated(['eleicao_id', 'zona', 'numero', 'cargo', 'nr_votavel']).sum())
    add('estrutura', 'resultados duplicados', 0, dup, dup == 0)
    sem_part = int((r.tipo.isin(['nominal', 'legenda']) & r.partido.isna()).sum())
    add('estrutura', 'votos válidos sem partido', 0, sem_part, sem_part == 0)
    neg = int((r.votos < 0).sum() + (cp.comparecimento > cp.aptos).sum())
    add('estrutura', 'números impossíveis (voto negativo ou comparecimento > aptos)', 0, neg, neg == 0)

    # 2. em cada seção, a soma dos votos de cada cargo = comparecimento
    for (eid, cargo), g in r.groupby(['eleicao_id', 'cargo']):
        soma = g.groupby(['zona', 'numero']).votos.sum()
        comp = cp[cp.eleicao_id == eid].set_index(['zona', 'numero']).comparecimento
        dif = (soma.reindex(comp.index, fill_value=0) - comp)
        ruins = int((dif != 0).sum())
        add('soma por seção', f'{eid} · {cargo}: seções em que votos ≠ comparecimento', 0, ruins, ruins == 0)

    # 3. números de controle (quando conhecidos)
    arq = CONTROLES / f"{c.municipio['codigo_tse']}.json"
    if arq.exists():
        ctl = json.loads(arq.read_text(encoding='utf-8'))
        add('controle', 'seções', ctl['secoes'], len(c.secoes), len(c.secoes) == ctl['secoes'])
        add('controle', 'locais de votação', ctl['locais'], len(c.locais), len(c.locais) == ctl['locais'])
        for e in c.eleicoes:
            eid = e['id']
            if eid not in ctl:
                continue
            ce = ctl[eid]
            cpe = cp[cp.eleicao_id == eid]
            for campo in ('aptos', 'comparecimento'):
                v = int(cpe[campo].sum())
                add('controle', f'{eid} · {campo}', ce[campo], v, v == ce[campo])
            for cargo, esperado in ce.items():
                if not isinstance(esperado, dict):
                    continue
                g = r[(r.eleicao_id == eid) & (r.cargo == cargo)]
                por_tipo = g.groupby('tipo').votos.sum()
                for chave, valor in esperado.items():
                    if chave == 'candidatos':
                        for nr, votos in valor.items():
                            v = int(g[g.nr_votavel == int(nr)].votos.sum())
                            add('controle', f'{eid} · {cargo} nº {nr}', votos, v, v == votos)
                        continue
                    if chave == 'validos':
                        v = int(por_tipo.get('nominal', 0) + por_tipo.get('legenda', 0))
                    elif chave == 'total':
                        v = int(g.votos.sum())
                    else:
                        v = int(por_tipo.get(chave, 0))
                    add('controle', f'{eid} · {cargo} · {chave}', valor, v, v == valor)
    else:
        add('controle', 'números de controle do município', 'arquivo em esteira/controles/', 'ausente', True, bloqueia=False)

    # 4. resultado oficial de cadeiras: votos das unidades batem com a soma dos partidos
    if c.cadeiras_oficiais is not None:
        for _, u in c.cadeiras_oficiais.iterrows():
            g = r[(r.eleicao_id == u.eleicao_id) & (r.cargo == 'vereador') & r.tipo.isin(['nominal', 'legenda'])]
            v = int(g[g.partido.isin(u.partidos)].votos.sum())
            add('cadeiras oficiais', f'votos de {u.unidade} ({" + ".join(u.partidos)})', int(u.votos), v, v == int(u.votos))
        total = int(c.cadeiras_oficiais.cadeiras.sum())
        add('cadeiras oficiais', 'cadeiras distribuídas', c.municipio['cadeiras'], total, total == c.municipio['cadeiras'])

    # 5. referências da análise original (não bloqueiam: servem de conferência do método)
    ref = c.referencias.get('vereador_2024_partido_secao.csv')
    if ref is not None:
        e_mun = c.eleicao('municipal')
        g = (r[(r.eleicao_id == e_mun) & (r.cargo == 'vereador') & r.tipo.isin(['nominal', 'legenda'])]
             .groupby(['numero', 'partido']).votos.sum().unstack(fill_value=0))
        colunas = [col for col in ref.columns if col not in ('secao', 'branco', 'nulo')]
        dif = sum(int((g.reindex(ref.secao)[col.upper()].values != ref[col].values).sum()) for col in colunas)
        add('referência', 'votos por partido e seção = tabela da análise', 0, dif, dif == 0)
    if conc is not None:
        for nome, cargos in (('concentracao_vereadores_2024.csv', ['vereador']),
                             ('concentracao_deputados_2026.csv', ['dep_federal', 'dep_estadual'])):
            ref = c.referencias.get(nome)
            if ref is None:
                continue
            j = conc[conc.cargo.isin(cargos)].merge(ref, on='numero', suffixes=('', '_ref'))
            maior = float((j['z'] - j['z_ref']).abs().max()) if len(j) else 0.0
            add('referência', f'{nome}: maior diferença de z (tolerância 0,75)', '≤ 0,75', round(maior, 2),
                len(j) == len(ref) and maior <= 0.75, bloqueia=False)
    return out


def aprovada(checagens: list[Checagem]) -> bool:
    return all(ch.ok for ch in checagens if ch.bloqueia)


def relatorio(c: Carga, checagens: list[Checagem]) -> str:
    m = c.municipio
    ok = aprovada(checagens)
    linhas = [
        f"# Relatório de validação — {m['nome']}-{m['uf']} (código TSE {m['codigo_tse']})",
        '',
        f'- Fonte: `{c.fonte}`',
        f"- Eleições: {', '.join(e['id'] for e in c.eleicoes)}",
        f'- Seções: {len(c.secoes)} · locais: {len(c.locais)} · cadeiras: {m["cadeiras"]}',
        f"- Resultado: **{'APROVADA' if ok else 'REPROVADA — nada foi gravado'}** "
        f'({sum(ch.ok for ch in checagens)} de {len(checagens)} checagens ok)',
        '',
        '| grupo | checagem | esperado | obtido | ok |',
        '|---|---|---|---|---|',
    ]
    for ch in checagens:
        marca = 'sim' if ch.ok else ('**NÃO**' if ch.bloqueia else 'não (aviso)')
        linhas.append(f'| {ch.grupo} | {ch.nome} | {_fmt(ch.esperado)} | {_fmt(ch.obtido)} | {marca} |')
    return '\n'.join(linhas) + '\n'
