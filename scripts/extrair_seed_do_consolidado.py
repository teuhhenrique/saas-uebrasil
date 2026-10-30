"""Gera os CSVs de carga inicial (seed) a partir do documento consolidado de Iracemápolis.

Uso: python3 scripts/extrair_seed_do_consolidado.py docs/dados/iracemapolis_consolidado.md seed/iracemapolis

Lê as tabelas markdown de seções específicas e os apêndices em formato compacto
e grava CSVs com números normalizados (sem separador de milhar, decimal com ponto).
"""
import csv, re, sys
from pathlib import Path

def num(v):
    v = v.strip().replace('%', '')
    if re.fullmatch(r'-?[\d.]+,\d+', v): return v.replace('.', '').replace(',', '.')
    if re.fullmatch(r'-?\d{1,3}(\.\d{3})+', v): return v.replace('.', '')
    return v

def tabela(linhas, titulo):
    i = next(k for k, l in enumerate(linhas) if l.strip() == titulo)
    k = next(k for k in range(i + 1, len(linhas)) if linhas[k].startswith('|'))
    cab = [c.strip() for c in linhas[k].strip('|').split('|')]
    rows = []
    for l in linhas[k + 2:]:
        if not l.startswith('|'): break
        rows.append([num(c) for c in l.strip().strip('|').split('|')])
    return cab, rows

def apendice(linhas, titulo, cab):
    i = linhas.index(titulo)
    rows = []
    for l in linhas[i:]:
        p = l.split('|')
        if len(p) == len(cab) and p[0].isdigit(): rows.append(p)
        elif rows and l.startswith('```'): break
    return cab, rows

def grava(dest, nome, cab, rows):
    with open(dest / nome, 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f); w.writerow(cab); w.writerows(rows)
    print(f'{nome}: {len(rows)} linhas')

src, dest = Path(sys.argv[1]), Path(sys.argv[2]); dest.mkdir(parents=True, exist_ok=True)
L = src.read_text(encoding='utf-8').splitlines()
grava(dest, 'locais_votacao.csv', *tabela(L, '## 4. Locais de votação'))
grava(dest, 'secoes_2026_urna.csv', *tabela(L, '## 5. Seções 2026: identificação da urna e carga'))
grava(dest, 'secoes_comparecimento.csv', *tabela(L, '## 6. Seções 2026: comparecimento, abstenção e identificação'))
grava(dest, 'secoes_2026_operacao.csv', *tabela(L, '## 7. Seções 2026: calendário e operação (logs)'))
grava(dest, 'perfil_por_secao.csv', *tabela(L, '### Por seção'))
grava(dest, 'concentracao_deputados_2026.csv', *tabela(L, '### Deputados 2026'))
grava(dest, 'prefeito_2024_secao.csv', *tabela(L, '**Prefeito por seção:**'))
grava(dest, 'vereador_2024_partido_secao.csv', *tabela(L, '### Vereador — votos por partido e seção'))
grava(dest, 'concentracao_vereadores_2024.csv', *tabela(L, '### Vereador — concentração territorial (2024)'))
grava(dest, 'deputados_2026_secao.csv', *apendice(L, '## Apêndice A: votos de deputado por seção (2026)', ['secao', 'cargo', 'numero', 'nome', 'partido', 'votos']))
grava(dest, 'vereador_2024_secao.csv', *apendice(L, '## Apêndice B: votos de vereador por seção (2024)', ['secao', 'numero', 'nome', 'partido', 'tipo', 'votos']))
