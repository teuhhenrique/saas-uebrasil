"""Formato canônico da carga de um município, independente da fonte (seed ou TSE).

Toda fonte produz um objeto `Carga`; validação, métricas e gravação só conhecem este formato.
Seção é identificada por (zona, numero). Partidos sempre em maiúsculas (PCDOB, UNIÃO).
"""
from __future__ import annotations

import csv
from dataclasses import dataclass, field
from pathlib import Path

import pandas as pd

RAIZ = Path(__file__).resolve().parent.parent
REFERENCIA = RAIZ / 'seed' / 'referencia'

CARGOS = ('vereador', 'prefeito', 'dep_federal', 'dep_estadual')
TIPOS = ('nominal', 'legenda', 'branco', 'nulo')
BRANCO, NULO = 95, 96


@dataclass
class Carga:
    municipio: dict  # codigo_tse, nome, uf, cadeiras, zona_principal
    eleicoes: list[dict]  # id, ano, turno, tipo
    locais: pd.DataFrame  # codigo, nome, endereco, bairro, latitude, longitude
    secoes: pd.DataFrame  # zona, numero, local_codigo
    comparecimento: pd.DataFrame  # eleicao_id, zona, numero, aptos, comparecimento
    resultados: pd.DataFrame  # eleicao_id, zona, numero, cargo, nr_votavel, tipo, partido, votos
    candidatos: pd.DataFrame  # eleicao_id, cargo, numero, nome, partido, eleito (opcional)
    perfil: pd.DataFrame  # zona, numero, data_referencia, aptos, idade_media, pct_*
    cadeiras_oficiais: pd.DataFrame | None = None  # eleicao_id, unidade, partidos(list), votos, cadeiras
    referencias: dict = field(default_factory=dict)  # tabelas extras só para conferência
    fonte: str = ''

    def eleicao(self, tipo: str) -> str | None:
        ids = sorted((e for e in self.eleicoes if e['tipo'] == tipo), key=lambda e: e['ano'])
        return ids[-1]['id'] if ids else None


def ler_municipio(codigo: int) -> dict:
    with open(REFERENCIA / 'municipios.csv', encoding='utf-8') as f:
        for linha in csv.DictReader(f):
            if int(linha['codigo_tse']) == codigo:
                return {
                    'codigo_tse': codigo,
                    'nome': linha['nome'],
                    'uf': linha['uf'],
                    'cadeiras': int(linha['cadeiras']),
                    'zona_principal': int(linha['zona_principal']) if linha['zona_principal'] else None,
                }
    raise SystemExit(
        f'Município {codigo} não está em seed/referencia/municipios.csv. '
        'Inclua o nome, a UF e o número de cadeiras (Lei Orgânica da Câmara) antes de ativar.'
    )


def ler_federacoes() -> list[dict]:
    with open(REFERENCIA / 'federacoes.csv', encoding='utf-8') as f:
        return [
            {
                'sigla': l['sigla'] if l['sigla'] not in ('', '—') else l['federacao'],
                'nome': l['federacao'],
                'partidos': [p.strip().upper() for p in l['partidos'].split(';') if p.strip()],
                'situacao': l['situacao'],
                'observacao': l['observacao'],
            }
            for l in csv.DictReader(f)
        ]


def sigla_por_numero(ano: int) -> dict[int, str]:
    """Número do partido -> sigla vigente naquele ano (seed/referencia/partidos.csv)."""
    mapa: dict[int, str] = {}
    with open(REFERENCIA / 'partidos.csv', encoding='utf-8') as f:
        for l in csv.DictReader(f):
            de = int(l['valido_de'] or 0)
            ate = int(l['valido_ate'] or 9999)
            if de <= ano <= ate:
                mapa[int(l['numero'])] = l['sigla'].upper()
    return mapa


def tipo_do_voto(cargo: str, nr: int) -> str:
    if nr == BRANCO:
        return 'branco'
    if nr in (NULO, 97):  # 97 = voto anulado e apurado em separado (sub judice)
        return 'nulo'
    if cargo == 'prefeito':
        return 'nominal'  # no majoritário o número de 2 dígitos é o candidato
    return 'legenda' if nr < 100 else 'nominal'


def partido_do_numero(cargo: str, nr: int, siglas: dict[int, str]) -> str | None:
    if nr in (BRANCO, NULO, 97):
        return None
    prefixo = nr if nr < 100 else int(str(nr)[:2])
    return siglas.get(prefixo, f'Nº {prefixo}')
