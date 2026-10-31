import tempfile
import unittest
from pathlib import Path

import pandas as pd

from esteira import metricas, validar
from esteira.fontes import seed, tse
from esteira.modelo import RAIZ
from esteira.testes import sintetico

SEED = RAIZ / 'seed' / 'iracemapolis'


class TestSeedIracemapolis(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.c = seed.carregar(SEED, 65293)

    def test_numeros_de_controle(self):
        ch = validar.validar(self.c)
        falhas = [f'{x.nome}: esperado {x.esperado}, obtido {x.obtido}' for x in ch if not x.ok]
        self.assertEqual(falhas, [])
        self.assertTrue(validar.aprovada(ch))

    def test_validos_e_cadeiras(self):
        r = self.c.resultados
        v = r[(r.cargo == 'vereador') & r.tipo.isin(['nominal', 'legenda'])].votos.sum()
        self.assertEqual(v, 13291)
        self.assertEqual(self.c.cadeiras_oficiais.cadeiras.sum(), 11)

    def test_federacao_soma_pv_pt(self):
        r = self.c.resultados
        g = r[(r.cargo == 'vereador') & r.tipo.isin(['nominal', 'legenda'])].groupby('partido').votos.sum()
        self.assertEqual(g['PV'], 875)
        self.assertEqual(g['PT'], 266)

    def test_metricas(self):
        met = metricas.metricas_secao(self.c)
        self.assertEqual(len(met), 60)
        self.assertEqual(int(met.ausentes_mun.sum()), 17604 - 14363)
        self.assertEqual(int(met.validos_vereador.sum()), 13291)
        forca = metricas.forca_partidos(self.c, met)
        pl = forca[forca.partido == 'PL']
        self.assertEqual(int(pl.votos_mun.sum()), 2696)
        self.assertTrue(((forca.score >= 0) & (forca.score <= 1)).all())
        # PSB não disputou 2024: o score usa a participação de 2026
        psb = forca[forca.partido == 'PSB']
        self.assertEqual(int(psb.votos_mun.sum()), 0)
        self.assertGreater(int(psb.votos_ger.sum()), 0)
        self.assertGreater(psb.score.std(), 0)

    def test_eleitos_derivados(self):
        cand = metricas.marcar_eleitos(self.c, metricas.votos_candidatos(self.c))
        eleitos = cand[(cand.cargo == 'vereador') & (cand.eleito == True)]  # noqa: E712
        self.assertEqual(len(eleitos), 11)
        self.assertEqual(eleitos.groupby('partido').size().to_dict(),
                         {'PL': 3, 'PP': 2, 'MDB': 2, 'PODE': 1, 'PSD': 1, 'PV': 1, 'REPUBLICANOS': 1})


class TestLeitorTSE(unittest.TestCase):
    """Prova que ler os arquivos no formato do TSE gera exatamente os mesmos números do seed."""

    @classmethod
    def setUpClass(cls):
        cls.c = seed.carregar(SEED, 65293)
        cls.tmp = tempfile.TemporaryDirectory()
        sintetico.gerar(cls.c, Path(cls.tmp.name))
        cls.t = tse.carregar(Path(cls.tmp.name), 65293, 'SP', 2024, 2026)

    @classmethod
    def tearDownClass(cls):
        cls.tmp.cleanup()

    def _ordenar(self, df, chaves):
        return df.sort_values(chaves).reset_index(drop=True)

    def test_resultados_iguais(self):
        chaves = ['eleicao_id', 'zona', 'numero', 'cargo', 'nr_votavel']
        cols = chaves + ['tipo', 'partido', 'votos']
        a = self._ordenar(self.c.resultados[cols], chaves).fillna({'partido': ''})
        b = self._ordenar(self.t.resultados[cols], chaves).fillna({'partido': ''})
        pd.testing.assert_frame_equal(a, b, check_dtype=False)

    def test_comparecimento_e_secoes_iguais(self):
        chaves = ['eleicao_id', 'zona', 'numero']
        pd.testing.assert_frame_equal(self._ordenar(self.c.comparecimento, chaves)[chaves + ['aptos', 'comparecimento']],
                                      self._ordenar(self.t.comparecimento, chaves)[chaves + ['aptos', 'comparecimento']],
                                      check_dtype=False)
        self.assertEqual(sorted(zip(self.c.secoes.numero, self.c.secoes.local_codigo)),
                         sorted(zip(self.t.secoes.numero, self.t.secoes.local_codigo)))
        self.assertEqual(sorted(self.c.locais.nome), sorted(self.t.locais.nome))

    def test_validacao_tse_aprovada(self):
        self.t.cadeiras_oficiais = self.c.cadeiras_oficiais
        ch = validar.validar(self.t)
        self.assertEqual([x.nome for x in ch if not x.ok], [])


class TestPerfil(unittest.TestCase):
    def test_indicadores(self):
        linhas = [
            # zona, seção, gênero, faixa, escolaridade, qtd
            ('1', '10', 'FEMININO', '18 anos', 'SUPERIOR COMPLETO', '2'),
            ('1', '10', 'MASCULINO', '21 a 24 anos', 'ENSINO MÉDIO COMPLETO', '1'),
            ('1', '10', 'FEMININO', '60 a 64 anos', 'ANALFABETO', '1'),
        ]
        df = pd.DataFrame(linhas, columns=['NR_ZONA', 'NR_SECAO', 'DS_GENERO', 'DS_FAIXA_ETARIA', 'DS_GRAU_ESCOLARIDADE',
                                           'QT_ELEITORES_PERFIL'])
        p = tse.perfil_de(df, '2026-07-18').iloc[0]
        self.assertEqual(p.aptos, 4)
        self.assertAlmostEqual(p.idade_media, round((18.5 * 2 + 23 + 62.5) / 4, 1))
        self.assertEqual(p.pct_feminino, 75.0)
        self.assertEqual(p.pct_ate_29, 75.0)
        self.assertEqual(p.pct_60_mais, 25.0)
        self.assertEqual(p.pct_superior, 50.0)
        self.assertEqual(p.pct_fundamental_ou_menos, 25.0)


if __name__ == '__main__':
    unittest.main()
