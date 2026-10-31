"""Comando único para ativar (ou reativar) um município.

Exemplos:
  # cidade piloto, a partir dos CSVs do repositório
  python3 -m esteira.ativar --municipio 65293 --fonte seed --pasta seed/iracemapolis

  # qualquer cidade, a partir dos arquivos do TSE baixados em dados_tse/
  python3 -m esteira.ativar --municipio 12345 --fonte tse --pasta dados_tse --uf SP

  # só validar, sem gravar
  python3 -m esteira.ativar --municipio 65293 --fonte seed --pasta seed/iracemapolis --somente-validar

O banco vem de --banco ou da variável DATABASE_URL (conexão de serviço, nunca a anon key).
O relatório de validação é salvo em relatorios/ e impresso na tela. Carga reprovada não é gravada.
"""
from __future__ import annotations

import argparse
import os
import sys
import time
from pathlib import Path

import pandas as pd

from esteira import metricas, validar
from esteira.modelo import RAIZ


def principal(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description='Ativa um município: lê, valida, calcula métricas e grava no banco.')
    ap.add_argument('--municipio', type=int, required=True, help='código TSE do município (5 dígitos)')
    ap.add_argument('--fonte', choices=['seed', 'tse'], required=True)
    ap.add_argument('--pasta', type=Path, required=True)
    ap.add_argument('--uf', help='UF (obrigatória para --fonte tse)')
    ap.add_argument('--ano-municipal', type=int, default=2024)
    ap.add_argument('--ano-geral', type=int, default=2026)
    ap.add_argument('--cadeiras-oficiais', type=Path, help='CSV com o resultado oficial de cadeiras (opcional)')
    ap.add_argument('--banco', default=os.environ.get('DATABASE_URL'))
    ap.add_argument('--somente-validar', action='store_true')
    ap.add_argument('--simulacoes', type=int, default=metricas.SIMULACOES)
    a = ap.parse_args(argv)

    t0 = time.time()
    print(f'Lendo {a.fonte} em {a.pasta} ...')
    if a.fonte == 'seed':
        from esteira.fontes import seed
        carga = seed.carregar(a.pasta, a.municipio, a.ano_municipal, a.ano_geral)
    else:
        if not a.uf:
            ap.error('--uf é obrigatória com --fonte tse')
        from esteira.fontes import tse
        carga = tse.carregar(a.pasta, a.municipio, a.uf, a.ano_municipal, a.ano_geral)
    if a.cadeiras_oficiais:
        cad = pd.read_csv(a.cadeiras_oficiais, dtype=str)
        carga.cadeiras_oficiais = pd.DataFrame({
            'eleicao_id': carga.eleicao('municipal'), 'unidade': cad['partido_ou_federacao'],
            'partidos': [[x.strip().upper() for x in s.split(';')] for s in cad['partidos']],
            'votos': cad['votos'].astype(int), 'cadeiras': cad['cadeiras'].astype(int),
        })

    print('Calculando métricas ...')
    met = metricas.metricas_secao(carga)
    forca = metricas.forca_partidos(carga, met)
    conc = metricas.concentracao(carga, simulacoes=a.simulacoes)
    cand = metricas.marcar_eleitos(carga, metricas.votos_candidatos(carga))

    checagens = validar.validar(carga, met, conc)
    texto = validar.relatorio(carga, checagens)
    pasta_rel = RAIZ / 'relatorios'
    pasta_rel.mkdir(exist_ok=True)
    arq = pasta_rel / f'validacao_{a.municipio}_{a.fonte}.md'
    arq.write_text(texto, encoding='utf-8')
    print(texto)
    print(f'Relatório salvo em {arq.relative_to(RAIZ)}')

    ok = validar.aprovada(checagens)
    if a.somente_validar:
        return 0 if ok else 1
    if not a.banco:
        print('Defina DATABASE_URL ou use --banco para gravar.', file=sys.stderr)
        return 2
    from esteira import gravar
    if not ok:
        gravar.registrar_reprovacao(carga, a.banco, texto)
        print('Carga REPROVADA: nada foi gravado. Corrija os itens marcados com NÃO.', file=sys.stderr)
        return 1
    n = gravar.gravar(carga, a.banco, met, forca, conc, cand, texto)
    print(f"Gravado: {n['secoes']} seções, {n['resultados']} linhas de resultado, {n['candidatos']} candidatos "
          f'em {time.time() - t0:.0f}s.')
    arq_geo = a.pasta / 'abrangencia_ruas.json'
    if arq_geo.exists():
        import json
        from esteira import geo
        dados = geo.compactar(json.loads(arq_geo.read_text(encoding='utf-8')))
        geo.gravar(a.banco, a.municipio, dados, dados['meta']['fonte'])
        print(f"Mapa de ruas gravado: {len(dados['segs'])} trechos, {len(dados['ruas'])} ruas.")
    return 0


if __name__ == '__main__':
    sys.exit(principal())
