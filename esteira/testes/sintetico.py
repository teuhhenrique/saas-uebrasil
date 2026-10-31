"""Gera arquivos no formato do TSE a partir de uma Carga, para testar o leitor sem baixar nada.

Inclui ruído que o leitor precisa ignorar: outro município, 2º turno e o código 97 (sub judice).
"""
from __future__ import annotations

import csv
import zipfile
from pathlib import Path

from esteira.modelo import Carga

CARGO_CD = {'prefeito': 11, 'vereador': 13, 'dep_federal': 6, 'dep_estadual': 7}
OUTRO_MUN = 99999


def _gravar(arq: Path, cab: list[str], linhas: list[list], zipar: bool = False):
    destino = arq.with_suffix('.csv')
    with open(destino, 'w', encoding='latin-1', newline='') as f:
        w = csv.writer(f, delimiter=';', quoting=csv.QUOTE_ALL)
        w.writerow(cab)
        w.writerows(linhas)
    if zipar:
        with zipfile.ZipFile(arq.with_suffix('.zip'), 'w') as z:
            z.write(destino, destino.name)
            z.writestr('leiame.pdf', b'%PDF')
        destino.unlink()


def gerar(c: Carga, pasta: Path, uf: str = 'SP') -> None:
    pasta.mkdir(parents=True, exist_ok=True)
    cod = c.municipio['codigo_tse']
    loc = c.secoes.merge(c.locais, left_on='local_codigo', right_on='codigo')
    loc_por_secao = {(r.zona, r.numero): r for r in loc.itertuples()}
    nomes = {(r.eleicao_id, r.cargo, r.numero): r.nome for r in c.candidatos.itertuples()}

    for e in c.eleicoes:
        eid, ano = e['id'], e['ano']
        r = c.resultados[c.resultados.eleicao_id == eid]
        cab = ['DT_GERACAO', 'ANO_ELEICAO', 'NR_TURNO', 'SG_UF', 'SG_UE', 'CD_MUNICIPIO', 'NM_MUNICIPIO', 'NR_ZONA', 'NR_SECAO',
               'CD_CARGO', 'DS_CARGO', 'NR_VOTAVEL', 'NM_VOTAVEL', 'QT_VOTOS', 'NR_LOCAL_VOTACAO', 'SQ_CANDIDATO',
               'NM_LOCAL_VOTACAO', 'DS_LOCAL_VOTACAO_ENDERECO']
        linhas = []
        for x in r.itertuples():
            l = loc_por_secao[(x.zona, x.numero)]
            nr, votos = x.nr_votavel, x.votos
            nome = {95: 'Branco', 96: 'Nulo'}.get(nr, nomes.get((eid, x.cargo, nr), x.partido or '#NULO#'))
            if nr == 96 and votos >= 2:  # parte do nulo vira 97 (anulado sub judice): o leitor precisa somar de volta
                linhas.append(['01/01/2027', ano, 1, uf, cod, cod, c.municipio['nome'].upper(), x.zona, x.numero,
                               CARGO_CD[x.cargo], x.cargo, 97, 'Anulado e apurado em separado', 1, l.local_codigo, -1,
                               l.nome, '#NULO#'])
                votos -= 1
            linhas.append(['01/01/2027', ano, 1, uf, cod, cod, c.municipio['nome'].upper(), x.zona, x.numero,
                           CARGO_CD[x.cargo], x.cargo, nr, nome, votos, l.local_codigo, -1, l.nome, 'RUA TESTE, 1'])
        # ruído: outro município e 2º turno
        linhas.append(['01/01/2027', ano, 1, uf, OUTRO_MUN, OUTRO_MUN, 'OUTRA', 1, 1, 13, 'vereador', 22999, 'X', 999, 1, -1, 'Y', 'Z'])
        linhas.append(['01/01/2027', ano, 2, uf, cod, cod, 'X', c.municipio['zona_principal'], int(c.secoes.numero.iloc[0]),
                       11, 'prefeito', 22, 'X', 999, 1, -1, 'Y', 'Z'])
        _gravar(pasta / f'votacao_secao_{ano}_{uf}', cab, linhas, zipar=(e['tipo'] == 'geral'))

        cp = c.comparecimento[c.comparecimento.eleicao_id == eid]
        cab = ['ANO_ELEICAO', 'NR_TURNO', 'SG_UF', 'CD_MUNICIPIO', 'NR_ZONA', 'NR_SECAO', 'CD_CARGO', 'QT_APTOS', 'QT_COMPARECIMENTO',
               'QT_ABSTENCOES']
        cargos = [11, 13] if e['tipo'] == 'municipal' else [6, 7]
        linhas = [[ano, 1, uf, cod, x.zona, x.numero, cd, x.aptos, x.comparecimento, x.aptos - x.comparecimento]
                  for x in cp.itertuples() for cd in cargos]
        linhas.append([ano, 1, uf, OUTRO_MUN, 1, 1, 13, 500, 400, 100])
        _gravar(pasta / f'detalhe_votacao_secao_{ano}_{uf}', cab, linhas)
