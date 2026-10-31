import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { calcularCadeiras, cenarioOficial, montarUnidades, quocienteEleitoral, votosParaMaisUmaCadeira, type Entrada } from '@/lib/eleitoral/cadeiras';

// Iracemápolis 2024, direto do seed (docs/04_base_de_conhecimento.md, seção 4).
function iracemapolis() {
  const linhas = fs.readFileSync('seed/iracemapolis/vereador_2024_secao.csv', 'utf8').trim().split(/\r?\n/).slice(1);
  const votos: Record<string, number> = {};
  const cand: Record<string, Record<string, number>> = {};
  for (const l of linhas) {
    const m = l.match(/^(\d+),(\d+),(?:"[^"]*"|[^,]*),([^,]*),(\w+),(\d+)$/);
    if (!m) throw new Error(`linha inesperada: ${l}`);
    const [, , numero, partido, tipo, v] = m;
    if (tipo !== 'nominal' && tipo !== 'legenda') continue;
    votos[partido] = (votos[partido] ?? 0) + Number(v);
    if (tipo === 'nominal') {
      cand[partido] ??= {};
      cand[partido][numero] = (cand[partido][numero] ?? 0) + Number(v);
    }
  }
  const candidatos = Object.fromEntries(Object.entries(cand).map(([p, c]) => [p, Object.values(c)]));
  return { votos, candidatos };
}

const FEDERACOES_2024 = [{ sigla: 'FE BRASIL', partidos: ['PT', 'PCDOB', 'PV'] }];
const OFICIAL = { PL: 3, PP: 2, MDB: 2, PODE: 1, PSD: 1, REPUBLICANOS: 1, 'FE BRASIL': 1 };

const cadeirasPor = (r: ReturnType<typeof calcularCadeiras>) =>
  Object.fromEntries(r.unidades.filter((u) => u.cadeiras > 0).map((u) => [u.id, u.cadeiras]));

function entrada(extra: Partial<Entrada> = {}, ajuste: Record<string, number> = {}): Entrada {
  const { votos, candidatos } = iracemapolis();
  for (const [p, x] of Object.entries(ajuste)) votos[p] += x;
  return { cadeiras: 11, unidades: montarUnidades(votos, FEDERACOES_2024, candidatos), ...extra };
}

describe('quociente eleitoral (CE art. 106)', () => {
  it('Iracemápolis 2024: 13.291 válidos ÷ 11 = 1.208', () => {
    expect(quocienteEleitoral(13291, 11)).toBe(1208);
  });
  it('fração até 0,5 é desprezada; acima arredonda para cima', () => {
    expect(quocienteEleitoral(1006, 4)).toBe(251); // 251,5
    expect(quocienteEleitoral(1007, 4)).toBe(252); // 251,75
  });
});

describe('Iracemápolis 2024', () => {
  it('a federação soma PV + PT', () => {
    const fe = entrada().unidades.find((u) => u.id === 'FE BRASIL')!;
    expect(fe.votos).toBe(1141);
    expect(fe.partidos.sort()).toEqual(['PT', 'PV']);
  });

  it('com a UNIÃO abaixo do piso de 80%, reproduz o resultado oficial', () => {
    // Caso (a) da base de conhecimento: 966 votos ficam abaixo do piso de 966,4.
    const r = calcularCadeiras(entrada({}, { UNIÃO: -1 }));
    expect(r.quocienteEleitoral).toBe(1208);
    expect(cadeirasPor(r)).toEqual(OFICIAL);
  });

  it('com votos válidos oficiais maiores (QE 1.209), a UNIÃO não passa o piso e o oficial se repete', () => {
    const r = calcularCadeiras(entrada({ votosValidos: 13300 }));
    expect(r.quocienteEleitoral).toBe(1209);
    expect(cadeirasPor(r)).toEqual(OFICIAL);
  });

  it('caso de borda documentado: com os 13.291 somados, a UNIÃO (967) passa o piso e entra nas sobras', () => {
    // NÃO "corrigir" a fórmula para esconder isso: a divergência fica pendente até a ata ser conferida.
    // A UNIÃO toma a 3ª sobra (967 > 959,5 do PP); PP e MDB descem uma posição e quem fica sem a
    // última vaga é o PL (fica com 2).
    const r = calcularCadeiras(entrada());
    expect(r.barreiraUnidade).toBeCloseTo(966.4);
    expect(r.passos.filter((p) => p.fase === 'sobras').map((p) => p.unidade)).toEqual([
      'FE BRASIL', 'REPUBLICANOS', 'UNIÃO', 'PP', 'MDB',
    ]);
    expect(cadeirasPor(r)).toEqual({ ...OFICIAL, PL: 2, UNIÃO: 1 });
  });

  it('ordem das sobras no cenário oficial: FE BRASIL, REPUBLICANOS, PP, MDB, PL', () => {
    const r = calcularCadeiras(entrada({ votosValidos: 13300 }));
    expect(r.passos.filter((p) => p.fase === 'sobras').map((p) => p.unidade)).toEqual([
      'FE BRASIL', 'REPUBLICANOS', 'PP', 'MDB', 'PL',
    ]);
    expect(r.mediaDeCorte).toBeCloseTo(898.67, 1);
  });

  it('separados, PV e PT não passariam o piso; juntos elegem', () => {
    const { votos, candidatos } = iracemapolis();
    const r = calcularCadeiras({ cadeiras: 11, votosValidos: 13300, unidades: montarUnidades(votos, [], candidatos) });
    const pv = r.unidades.find((u) => u.id === 'PV')!;
    const pt = r.unidades.find((u) => u.id === 'PT')!;
    expect(pv.passouBarreira80).toBe(false);
    expect(pt.passouBarreira80).toBe(false);
    expect(pv.cadeiras + pt.cadeiras).toBe(0);
  });

  it('o PODEMOS ficou a 39 votos da 2ª cadeira', () => {
    const e = entrada({ votosValidos: 13300 });
    expect(votosParaMaisUmaCadeira(e, 'PODE')).toBe(39);
  });

  it('simulador: +40 votos ao PODEMOS dão a 2ª cadeira (tirando a 3ª do PL)', () => {
    const r = calcularCadeiras(entrada({ votosValidos: 13300 + 40 }, { PODE: 40 }));
    expect(cadeirasPor(r)).toMatchObject({ PODE: 2, PL: 2 });
    expect(r.unidades.reduce((a, u) => a + u.cadeiras, 0)).toBe(11);
  });
});

describe('regras gerais', () => {
  // QE 200: A tem 2 QP; a 3ª e a 4ª vêm de sobras; depois A fica sem candidato com 20% e começa a etapa final.
  const base: Entrada = {
    cadeiras: 5,
    unidades: [
      { id: 'A', partidos: ['A'], votos: 590, candidatos: [290, 190, 50, 40, 10] },
      { id: 'B', partidos: ['B'], votos: 150, candidatos: [150] },
      { id: 'C', partidos: ['C'], votos: 140, candidatos: [140] },
      { id: 'D', partidos: ['D'], votos: 120, candidatos: [120] },
    ],
  };

  it('etapa final pela leitura do STF: todas as unidades disputam', () => {
    const r = calcularCadeiras({ ...base, regra: 'stf_2024' });
    expect(r.quocienteEleitoral).toBe(200);
    expect(cadeirasPor(r)).toEqual({ A: 4, B: 1 });
    expect(r.passos.at(-1)).toMatchObject({ fase: 'sobras_final', unidade: 'B' });
  });

  it('etapa final pela leitura anterior: só quem passou 80% do QE', () => {
    const r = calcularCadeiras({ ...base, regra: 'lei_14211' });
    expect(cadeirasPor(r)).toEqual({ A: 5 });
  });

  it('vaga por quociente exige candidato com 10% do QE', () => {
    const r = calcularCadeiras({
      cadeiras: 4,
      unidades: [
        { id: 'X', partidos: ['X'], votos: 500, candidatos: [480, 5] }, // QP 2, mas só 1 candidato com 10% do QE
        { id: 'Y', partidos: ['Y'], votos: 500, candidatos: [200, 200, 100] },
      ],
    });
    const x = r.unidades.find((u) => u.id === 'X')!;
    expect(x.cadeirasQuociente).toBe(1);
    expect(r.avisos.join(' ')).toMatch(/10% do QE/);
    expect(r.unidades.reduce((a, u) => a + u.cadeiras, 0)).toBe(4);
  });

  it('sem candidatos informados, supõe lista completa; quem não tem 80% do QE fica fora das sobras', () => {
    // QE 133: A leva 2 pelo quociente; B (100) não chega a 106,4 e a sobra vai para A.
    const r = calcularCadeiras({ cadeiras: 3, unidades: [{ id: 'A', partidos: ['A'], votos: 300 }, { id: 'B', partidos: ['B'], votos: 100 }] });
    expect(cadeirasPor(r)).toEqual({ A: 3 });
  });

  it('nenhuma unidade com quociente gera aviso e ainda distribui todas as vagas', () => {
    const r = calcularCadeiras({
      cadeiras: 3,
      unidades: ['A', 'B', 'C', 'D', 'E'].map((id, i) => ({ id, partidos: [id], votos: 100 - i })),
    });
    expect(r.avisos.join(' ')).toMatch(/art\. 111/);
    expect(r.unidades.reduce((a, u) => a + u.cadeiras, 0)).toBe(3);
  });
});

describe('margem a partir do resultado oficial', () => {
  it('com a conta divergente, o PL (3 oficiais) precisa de votos para a 4ª, não para a 3ª', () => {
    const e = entrada();
    const daConta = votosParaMaisUmaCadeira(e, 'PL')!; // a conta dá 2 ao PL: falta pouco para a 3ª
    const doOficial = votosParaMaisUmaCadeira(e, 'PL', 3)!;
    expect(daConta).toBeLessThan(50);
    expect(doOficial).toBeGreaterThan(800);
  });
});

describe('cenário que reproduz o oficial', () => {
  it('acha 13.294 válidos (QE 1.209) e, nele, o PODEMOS fica a 39 votos da 2ª cadeira', () => {
    const c = cenarioOficial(entrada(), Object.entries(OFICIAL).map(([unidade, cadeiras]) => ({ unidade, cadeiras })))!;
    expect(c.ajustado).toBe(true);
    expect(c.entrada.votosValidos).toBe(13294);
    expect(votosParaMaisUmaCadeira(c.entrada, 'PODE')).toBe(39);
    // A análise original diz 899 para o PL mantendo o resto fixo. A simulação refaz a conta inteira
    // (os votos extras sobem o QE e mudam os quocientes dos outros) e chega a 847.
    expect(votosParaMaisUmaCadeira(c.entrada, 'PL')).toBe(847);
  });
});
