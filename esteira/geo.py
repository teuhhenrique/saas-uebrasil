"""Mapa de ruas de um município: compacta o arquivo de abrangência e grava em `geo_municipio`.

Entrada: `seed/<cidade>/abrangencia_ruas.json` (gerado no projeto Análise de UE a partir do
OpenStreetMap). Coordenadas do mapa em metros a partir de uma origem; a origem é recalculada aqui
a partir das escolas (lat/lon conhecidas) para o app converter o GPS do aparelho em posição no mapa.

Uso para gerar o arquivo da rota de carga (produção):
  python3 -m esteira.geo seed/iracemapolis/abrangencia_ruas.json 65293 db/geo/65293.json
"""
from __future__ import annotations

import json
import math
import statistics
import sys
from pathlib import Path

import psycopg

METROS_POR_GRAU = 111_320


def origem(locais: list[dict]) -> dict:
    """Latitude e longitude do ponto (0, 0) do mapa, pela mediana do que cada escola indica."""
    lats = [l['lat'] + l['y'] / METROS_POR_GRAU for l in locais]
    lons = [l['lon'] - l['x'] / (METROS_POR_GRAU * math.cos(math.radians(l['lat']))) for l in locais]
    o = {'lat': round(statistics.median(lats), 6), 'lon': round(statistics.median(lons), 6)}
    # As escolas precisam concordar entre si (menos de ~20 m); senão o GPS cairia no lugar errado.
    for la, lo in zip(lats, lons):
        if abs(la - o['lat']) * METROS_POR_GRAU > 20 or abs(lo - o['lon']) * METROS_POR_GRAU > 20:
            raise SystemExit('As coordenadas das escolas não fecham com o mapa de ruas; confira o arquivo de abrangência.')
    return o


def compactar(bruto: dict) -> dict:
    """Formato lido pelo app (lib/geo.ts). segs: [x1, y1, x2, y2, local_ajustado, local_proximidade, tipo, nome, loteamento_novo]."""
    locais = [
        {k: l[k] for k in ('cod', 'curto', 'nome', 'x', 'y', 'lat', 'lon', 'aptos', 'secoes', 'pct_aptos', 'pct_prox', 'pct_ajust', 'end')}
        for l in bruto['locais']
    ]
    cod2i = {l['cod']: i for i, l in enumerate(locais)}
    ruas = [
        {'nome': nome, 'local': cod2i[cod], 'pct': pct, 'outros': [cod2i[o] for o in outros if o in cod2i], 'm': comp}
        for nome, cod, pct, outros, comp in bruto['ruas']['ajust']
    ]
    return {
        'v': 1,
        'origem': origem(bruto['locais']),
        'nomes': bruto['nomes'],
        'segs': bruto['segs'],
        'locais': locais,
        'ruas': ruas,
        'contorno': bruto['contorno'],
        'meta': bruto['meta'],
    }


def gravar(url: str, municipio: int, dados: dict, fonte: str) -> None:
    with psycopg.connect(url, prepare_threshold=None) as conn, conn.cursor() as cur:
        cur.execute(
            """insert into public.geo_municipio (municipio_id, dados, fonte) values (%s, %s, %s)
               on conflict (municipio_id) do update set dados = excluded.dados, fonte = excluded.fonte, atualizado_em = now()""",
            (municipio, json.dumps(dados, ensure_ascii=False), fonte),
        )
        conn.commit()


if __name__ == '__main__':
    if len(sys.argv) != 4:
        raise SystemExit('Uso: python3 -m esteira.geo <abrangencia_ruas.json> <codigo_tse> <saida.json>')
    entrada, codigo, saida = Path(sys.argv[1]), int(sys.argv[2]), Path(sys.argv[3])
    dados = compactar(json.loads(entrada.read_text(encoding='utf-8')))
    saida.parent.mkdir(parents=True, exist_ok=True)
    saida.write_text(json.dumps({'municipio': codigo, 'fonte': dados['meta']['fonte'], 'dados': dados},
                                ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f"{saida}: {len(dados['segs'])} trechos, {len(dados['ruas'])} ruas, origem {dados['origem']}")
