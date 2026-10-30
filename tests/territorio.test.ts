import { describe, expect, it } from 'vitest';
import { agregar, diagnostico, indiceTerritorio, veredito, type SecaoMapa } from '@/lib/eleitoral/territorio';

const sec = (o: Partial<SecaoMapa>): SecaoMapa => ({
  id: 1, numero: 1, local: 1, aptosMun: 100, compMun: 80, ausMun: 20, validos: 70, aptosGer: 100, compGer: 80,
  idade: 40, superior: 10, feminino: 50, ate29: 20, mais60: 20, votosPartido: 7, votosGer: 16, score: 0.5, ...o,
});

// cidade: 10 seções iguais com força de 10% e abstenção de 20%
const cidade = agregar(Array.from({ length: 10 }, (_, i) => sec({ id: i, numero: i })));

describe('índice de território', () => {
  it('1,0 é a média da cidade', () => {
    expect(indiceTerritorio(10, 100, 100, 1000)).toBe(1);
    expect(indiceTerritorio(5, 100, 0, 1000)).toBeNull();
  });
});

describe('veredito da região', () => {
  const regiao = (o: Partial<SecaoMapa>, n = 4) => agregar(Array.from({ length: n }, () => sec(o)));

  it('território forte com voto parado: índice ≥ 1,15 e abstenção ≥ 1,5 ponto acima', () => {
    const r = regiao({ votosPartido: 9, compMun: 78, ausMun: 22 }); // 12,9% ÷ 10% e 22% de abstenção
    expect(veredito(r, cidade, 'PSB', false).codigo).toBe('forte_parado');
  });
  it('reduto consolidado: índice ≥ 1,15 sem abstenção alta', () => {
    expect(veredito(regiao({ votosPartido: 9 }), cidade, 'PSB', false).codigo).toBe('reduto');
  });
  it('território fraco e desmobilizado: índice baixo e abstenção alta', () => {
    expect(veredito(regiao({ votosPartido: 5, compMun: 75, ausMun: 25 }), cidade, 'PSB', false).codigo).toBe('fraco_desmobilizado');
  });
  it('território de outro partido: índice ≤ 0,85', () => {
    expect(veredito(regiao({ votosPartido: 5 }), cidade, 'PSB', false).codigo).toBe('alheio');
  });
  it('território em disputa: os demais casos', () => {
    expect(veredito(regiao({ votosPartido: 7 }), cidade, 'PSB', false).codigo).toBe('disputa');
  });
  it('avisa quando a região tem menos de 4 seções', () => {
    expect(veredito(regiao({}, 3), cidade, 'PSB', false).instavel).toBe(true);
    expect(veredito(regiao({}, 4), cidade, 'PSB', false).instavel).toBe(false);
  });
  it('partido que não disputou a municipal usa a eleição geral', () => {
    const r = regiao({ votosPartido: 0, votosGer: 24 }); // 24 ÷ 160 = 15% contra 10% na cidade
    expect(veredito(r, cidade, 'PSB', true).codigo).toBe('reduto');
  });
});

describe('diagnóstico do partido', () => {
  it('segue a tabela da base de conhecimento', () => {
    expect(diagnostico({ partido: 'PSB', disputou: false, cadeiras: 0, votosParaProxima: null }).codigo).toBe('entrada');
    expect(diagnostico({ partido: 'PODE', disputou: true, cadeiras: 1, votosParaProxima: 39 }).codigo).toBe('um_passo');
    expect(diagnostico({ partido: 'PL', disputou: true, cadeiras: 3, votosParaProxima: 899 }).codigo).toBe('bancada');
    expect(diagnostico({ partido: 'PRD', disputou: true, cadeiras: 0, votosParaProxima: 661 }).codigo).toBe('de_fora');
  });
});
