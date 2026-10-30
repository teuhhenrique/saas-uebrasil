"""Lê os arquivos do Portal de Dados Abertos do TSE e monta a Carga canônica de um município.

Arquivos esperados na pasta (CSV ou ZIP, como baixados do TSE):
  votacao_secao_<ano>_<UF>          votos por seção e votável (municipal e geral)   obrigatório
  detalhe_votacao_secao_<ano>_<UF>  aptos e comparecimento por seção                 obrigatório
  perfil_eleitor_secao_<ano>_<UF>   perfil do eleitorado por seção                   opcional
  eleitorado_local_votacao_<ano>    nome, endereço e coordenadas dos locais          opcional
  consulta_cand_<ano>_<UF>          nome de urna, partido e situação do candidato    opcional

Formato do TSE: separador ';', codificação latin-1, campos entre aspas, '#NULO'/'-1' = vazio.
Os arquivos por UF são grandes; a leitura é feita em blocos, filtrando o município.
"""
from __future__ import annotations

import io
import re
import zipfile
from pathlib import Path

import pandas as pd

from esteira.modelo import Carga, ler_municipio, partido_do_numero, sigla_por_numero, tipo_do_voto

CARGO_TSE = {11: 'prefeito', 13: 'vereador', 6: 'dep_federal', 7: 'dep_estadual'}
VAZIOS = {'#NULO', '#NULO#', '#NE', '#NE#', '-1', '-3', ''}

# Escolaridade (DS_GRAU_ESCOLARIDADE). "Superior" conta completo e incompleto (quem chegou ao ensino superior).
ESC_SUPERIOR = ('SUPERIOR COMPLETO', 'SUPERIOR INCOMPLETO')
ESC_FUNDAMENTAL_OU_MENOS = ('ANALFABETO', 'LÊ E ESCREVE', 'ENSINO FUNDAMENTAL INCOMPLETO', 'ENSINO FUNDAMENTAL COMPLETO')


def _achar(pasta: Path, prefixo: str, obrigatorio: bool = True) -> Path | None:
    alvo = prefixo.lower()
    for p in sorted(pasta.iterdir()):
        nome = p.name.lower()
        if nome.startswith(alvo) and nome.endswith(('.csv', '.zip', '.txt')):
            return p
    if obrigatorio:
        raise SystemExit(f'Arquivo {prefixo}.csv (ou .zip) não encontrado em {pasta}. Veja docs/05_fontes_de_dados.md.')
    return None


def _abrir(arq: Path, uf: str | None):
    if arq.suffix.lower() != '.zip':
        return open(arq, 'rb')
    z = zipfile.ZipFile(arq)
    membros = [n for n in z.namelist() if n.lower().endswith(('.csv', '.txt'))]
    if uf:
        com_uf = [n for n in membros if re.search(rf'_{uf.lower()}\.(csv|txt)$', n.lower())]
        membros = com_uf or [n for n in membros if not n.lower().endswith('_brasil.csv')] or membros
    if not membros:
        raise SystemExit(f'{arq.name}: nenhum CSV dentro do ZIP.')
    return io.BytesIO(z.read(membros[0]))


def _ler(arq: Path, codigo: int, colunas: list[str], uf: str | None = None, coluna_mun: str = 'CD_MUNICIPIO') -> pd.DataFrame:
    partes = []
    with _abrir(arq, uf) as f:
        leitor = pd.read_csv(f, sep=';', encoding='latin-1', dtype=str, chunksize=200_000, keep_default_na=False)
        for bloco in leitor:
            bloco.columns = [c.strip().upper() for c in bloco.columns]
            faltam = [c for c in colunas + [coluna_mun] if c not in bloco.columns]
            if faltam:
                raise SystemExit(f'{arq.name}: colunas ausentes {faltam}. O TSE mudou o formato? Ajuste esteira/fontes/tse.py.')
            sel = bloco[bloco[coluna_mun].str.strip() == str(codigo)]
            if len(sel):
                partes.append(sel[colunas].apply(lambda s: s.str.strip()))
    if not partes:
        raise SystemExit(f'{arq.name}: nenhuma linha do município {codigo}.')
    return pd.concat(partes, ignore_index=True)


def _num(s: pd.Series) -> pd.Series:
    return pd.to_numeric(s.where(~s.isin(VAZIOS)), errors='coerce')


def _idade_ponto_medio(faixa: str) -> float | None:
    """'21 a 24 anos' -> 23.0 ; '18 anos' -> 18.5 ; '100 anos ou mais' -> 102.5 ; 'Inválido' -> None"""
    nums = [int(x) for x in re.findall(r'\d+', faixa or '')]
    if not nums:
        return None
    if 'mais' in faixa.lower():
        return nums[0] + 2.5
    if len(nums) == 1:
        return nums[0] + 0.5
    return (nums[0] + nums[1] + 1) / 2


def perfil_de(df: pd.DataFrame, data_ref: str | None) -> pd.DataFrame:
    """Agrega o perfil_eleitor_secao (uma linha por combinação de atributos) em indicadores por seção."""
    df = df.assign(qt=_num(df['QT_ELEITORES_PERFIL']).fillna(0), zona=df['NR_ZONA'].astype(int), numero=df['NR_SECAO'].astype(int))
    df['idade'] = df['DS_FAIXA_ETARIA'].map(_idade_ponto_medio)
    df['inicio_faixa'] = df['DS_FAIXA_ETARIA'].map(lambda f: (lambda n: n[0] if n else None)([int(x) for x in re.findall(r'\d+', f or '')]))
    esc = df['DS_GRAU_ESCOLARIDADE'].str.upper()
    gen = df['DS_GENERO'].str.upper()
    linhas = []
    for (z, n), g in df.groupby(['zona', 'numero']):
        total = g.qt.sum()
        com_idade = g[g.idade.notna()]
        pct = lambda m: round(100 * g.loc[m, 'qt'].sum() / total, 1) if total else None  # noqa: E731
        linhas.append({
            'zona': z, 'numero': n, 'data_referencia': data_ref, 'aptos': int(total),
            'idade_media': round(float((com_idade.idade * com_idade.qt).sum() / com_idade.qt.sum()), 1) if com_idade.qt.sum() else None,
            'pct_feminino': pct(gen.loc[g.index] == 'FEMININO'),
            'pct_ate_29': pct(g.inicio_faixa.notna() & (g.inicio_faixa < 30)),
            'pct_60_mais': pct(g.inicio_faixa.notna() & (g.inicio_faixa >= 60)),
            'pct_superior': pct(esc.loc[g.index].isin(ESC_SUPERIOR)),
            'pct_fundamental_ou_menos': pct(esc.loc[g.index].isin(ESC_FUNDAMENTAL_OU_MENOS)),
        })
    return pd.DataFrame(linhas)


def carregar(pasta: Path, codigo: int, uf: str, ano_mun: int, ano_ger: int) -> Carga:
    mun = ler_municipio(codigo)
    uf = uf.upper()
    eleicoes = [
        {'id': f'municipal-{ano_mun}', 'ano': ano_mun, 'turno': 1, 'tipo': 'municipal'},
        {'id': f'geral-{ano_ger}', 'ano': ano_ger, 'turno': 1, 'tipo': 'geral'},
    ]
    res, comps, locais_vot, cands = [], [], [], []

    for e in eleicoes:
        ano, eid = e['ano'], e['id']
        siglas = sigla_por_numero(ano)
        v = _ler(_achar(pasta, f'votacao_secao_{ano}_{uf}'), codigo,
                 ['NR_TURNO', 'NR_ZONA', 'NR_SECAO', 'CD_CARGO', 'NR_VOTAVEL', 'NM_VOTAVEL', 'QT_VOTOS',
                  'NR_LOCAL_VOTACAO', 'NM_LOCAL_VOTACAO', 'DS_LOCAL_VOTACAO_ENDERECO'], uf)
        v = v[(v.NR_TURNO == '1') & v.CD_CARGO.astype(int).isin(CARGO_TSE)]
        cargo = v.CD_CARGO.astype(int).map(CARGO_TSE)
        nr = v.NR_VOTAVEL.astype(int)
        df = pd.DataFrame({
            'eleicao_id': eid, 'zona': v.NR_ZONA.astype(int), 'numero': v.NR_SECAO.astype(int), 'cargo': cargo,
            'nr_votavel': nr.where(nr != 97, 96), 'votos': v.QT_VOTOS.astype(int),
        })
        df['tipo'] = [tipo_do_voto(c, n) for c, n in zip(df.cargo, nr)]
        df['partido'] = [partido_do_numero(c, n, siglas) for c, n in zip(df.cargo, df.nr_votavel)]
        # 97 (anulado sub judice) soma no nulo
        df = df.groupby(['eleicao_id', 'zona', 'numero', 'cargo', 'nr_votavel', 'tipo'], dropna=False, as_index=False).agg(
            votos=('votos', 'sum'), partido=('partido', 'first'))
        res.append(df)

        nominais = v[[tipo_do_voto(c, n) == 'nominal' for c, n in zip(cargo, nr)]]
        cands.append(pd.DataFrame({
            'eleicao_id': eid, 'cargo': nominais.CD_CARGO.astype(int).map(CARGO_TSE), 'numero': nominais.NR_VOTAVEL.astype(int),
            'nome': nominais.NM_VOTAVEL, 'partido': [partido_do_numero('vereador', int(n), siglas) for n in nominais.NR_VOTAVEL],
            'eleito': None,
        }).drop_duplicates(['cargo', 'numero']))

        locais_vot.append(pd.DataFrame({
            'ano': ano, 'zona': v.NR_ZONA.astype(int), 'numero': v.NR_SECAO.astype(int), 'local_codigo': v.NR_LOCAL_VOTACAO.astype(int),
            'nome': v.NM_LOCAL_VOTACAO, 'endereco': v.DS_LOCAL_VOTACAO_ENDERECO,
        }).drop_duplicates(['zona', 'numero']))

        d = _ler(_achar(pasta, f'detalhe_votacao_secao_{ano}_{uf}'), codigo,
                 ['NR_TURNO', 'NR_ZONA', 'NR_SECAO', 'CD_CARGO', 'QT_APTOS', 'QT_COMPARECIMENTO'], uf)
        d = d[d.NR_TURNO == '1']
        comps.append(pd.DataFrame({
            'eleicao_id': eid, 'zona': d.NR_ZONA.astype(int), 'numero': d.NR_SECAO.astype(int),
            'aptos': d.QT_APTOS.astype(int), 'comparecimento': d.QT_COMPARECIMENTO.astype(int),
        }).groupby(['eleicao_id', 'zona', 'numero'], as_index=False).max())

        # nomes de urna, siglas oficiais e situação (eleito) — quando o arquivo existir
        cc = _achar(pasta, f'consulta_cand_{ano}_{uf}', obrigatorio=False)
        if cc is not None:
            col_ue = 'SG_UE'
            filtro = codigo if e['tipo'] == 'municipal' else uf
            k = _ler(cc, filtro, ['CD_CARGO', 'NR_CANDIDATO', 'NM_URNA_CANDIDATO', 'SG_PARTIDO', 'DS_SIT_TOT_TURNO'],
                     uf, coluna_mun=col_ue)
            k = k[k.CD_CARGO.astype(int).isin(CARGO_TSE)]
            info = {(CARGO_TSE[int(r.CD_CARGO)], int(r.NR_CANDIDATO)): r for r in k.itertuples()}
            ult = cands[-1]
            for i, row in ult.iterrows():
                r = info.get((row.cargo, row.numero))
                if r is None:
                    continue
                ult.at[i, 'nome'] = r.NM_URNA_CANDIDATO
                ult.at[i, 'partido'] = r.SG_PARTIDO.upper()
                sit = r.DS_SIT_TOT_TURNO.upper()
                if sit not in VAZIOS:
                    ult.at[i, 'eleito'] = sit.startswith('ELEITO')

    resultados = pd.concat(res, ignore_index=True)
    comparecimento = pd.concat(comps, ignore_index=True)
    candidatos = pd.concat(cands, ignore_index=True)

    # seções e locais: vale o mapeamento da eleição mais recente; seção que só existiu antes entra também
    lv = pd.concat(locais_vot).sort_values('ano', ascending=False).drop_duplicates(['zona', 'numero'])
    secoes = lv[['zona', 'numero', 'local_codigo']].reset_index(drop=True)
    locais = (lv.drop_duplicates('local_codigo')
              .rename(columns={'local_codigo': 'codigo'})[['codigo', 'nome', 'endereco']].reset_index(drop=True))
    locais['bairro'], locais['latitude'], locais['longitude'] = None, None, None

    el = _achar(pasta, f'eleitorado_local_votacao_{ano_ger}', obrigatorio=False)
    if el is not None:
        x = _ler(el, codigo, ['NR_LOCAL_VOTACAO', 'NM_LOCAL_VOTACAO', 'DS_ENDERECO', 'NM_BAIRRO', 'NR_LATITUDE', 'NR_LONGITUDE'])
        x = x.drop_duplicates('NR_LOCAL_VOTACAO').set_index(x.drop_duplicates('NR_LOCAL_VOTACAO').NR_LOCAL_VOTACAO.astype(int))
        for i, l in locais.iterrows():
            if l.codigo in x.index:
                r = x.loc[l.codigo]
                locais.at[i, 'endereco'] = r.DS_ENDERECO or l.endereco
                locais.at[i, 'bairro'] = r.NM_BAIRRO or None
                lat, lon = _num(pd.Series([r.NR_LATITUDE]))[0], _num(pd.Series([r.NR_LONGITUDE]))[0]
                locais.at[i, 'latitude'] = None if pd.isna(lat) else float(lat)
                locais.at[i, 'longitude'] = None if pd.isna(lon) else float(lon)

    pf = _achar(pasta, f'perfil_eleitor_secao_{ano_ger}_{uf}', obrigatorio=False)
    if pf is not None:
        p = _ler(pf, codigo, ['DT_GERACAO', 'NR_ZONA', 'NR_SECAO', 'DS_GENERO', 'DS_FAIXA_ETARIA', 'DS_GRAU_ESCOLARIDADE',
                              'QT_ELEITORES_PERFIL'], uf)
        dt = p.DT_GERACAO.iloc[0]
        data_ref = '-'.join(reversed(dt.split('/'))) if '/' in dt else dt
        perfil = perfil_de(p, data_ref)
    else:
        perfil = pd.DataFrame(columns=['zona', 'numero', 'data_referencia', 'aptos', 'idade_media', 'pct_feminino',
                                       'pct_ate_29', 'pct_60_mais', 'pct_superior', 'pct_fundamental_ou_menos'])

    if mun['zona_principal'] is None:
        mun['zona_principal'] = int(secoes.zona.mode()[0])

    return Carga(municipio=mun, eleicoes=eleicoes, locais=locais, secoes=secoes, comparecimento=comparecimento,
                 resultados=resultados, candidatos=candidatos, perfil=perfil, cadeiras_oficiais=None,
                 fonte=f'tse:{pasta}')
