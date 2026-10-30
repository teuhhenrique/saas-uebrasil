import { describe, expect, it } from 'vitest';
import { diaDaSemana, segundaDaSemana, somarDias } from '@/lib/datas';
import { sugerirAgenda, type SecaoAgenda } from '@/lib/eleitoral/agenda';

const s = (id: number, local: number, score: number, ausentes = 50, forca = 0.1): SecaoAgenda => ({ id, numero: id, local, score, ausentes, forca });

describe('datas', () => {
  it('semana começa na segunda', () => {
    expect(segundaDaSemana('2026-10-30')).toBe('2026-10-26'); // sexta
    expect(segundaDaSemana('2026-11-01')).toBe('2026-10-26'); // domingo
    expect(somarDias('2026-12-31', 1)).toBe('2027-01-01');
    expect(diaDaSemana('2026-11-02')).toBe('segunda');
  });
});

describe('agenda sugerida', () => {
  const secoes = [s(1, 10, 0.9), s(2, 10, 0.8), s(3, 20, 0.7), s(4, 20, 0.2), s(5, 30, 0.5), s(6, 30, 0.4)];

  it('cada dia vai a um local, começando pelo de maior prioridade', () => {
    const a = sugerirAgenda({ secoes, inicio: '2026-11-02', dias: 3, porDia: 2 });
    expect(a.map((d) => d.local)).toEqual([10, 30, 20]);
    expect(a[0].secoes.map((x) => x.numero)).toEqual([1, 2]);
    expect(a[0].dia).toBe('segunda');
  });

  it('seção visitada na última semana vale metade e o local cai na fila', () => {
    const a = sugerirAgenda({
      secoes, inicio: '2026-11-02', dias: 1, porDia: 2,
      visitas: [{ secaoId: 1, local: 10, data: '2026-10-30' }, { secaoId: 2, local: 10, data: '2026-10-30' }],
    });
    expect(a[0].local).toBe(30); // local 10 cai para 0,45 + 0,40 = 0,85, abaixo dos 0,90 do local 30
  });

  it('respeita o território do candidato', () => {
    const a = sugerirAgenda({ secoes, inicio: '2026-11-02', dias: 6, territorio: new Set([3, 4]) });
    expect(a).toHaveLength(1);
    expect(a[0].secoes.map((x) => x.numero)).toEqual([3, 4]);
  });

  it('sem seção pontuada não sugere nada', () => {
    expect(sugerirAgenda({ secoes: [{ ...s(1, 1, 0), score: null }], inicio: '2026-11-02' })).toEqual([]);
  });
});
