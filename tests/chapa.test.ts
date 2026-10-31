import { describe, expect, it } from 'vitest';
import { cotaDeGenero, resumoChapa, semaforoTerritorio, sobreposicoes, type PreCandidato } from '@/lib/eleitoral/chapa';

// 12 pré-candidatos fictícios para Iracemápolis (11 cadeiras → até 12 nomes).
const doze: PreCandidato[] = Array.from({ length: 12 }, (_, i) => ({
  id: String(i),
  nome: `Pré ${i + 1}`,
  genero: i < 3 ? 'feminino' : 'masculino', // só 3 mulheres
  meta: 150,
  secoes: [i + 1, i + 2],
}));

describe('cota de gênero', () => {
  it('12 nomes com 3 mulheres: faltam 1 (mínimo 30% = 4)', () => {
    const c = cotaDeGenero(doze, 11);
    expect(c.maximoCandidatos).toBe(12);
    expect(c.minimoPorGenero).toBe(4);
    expect(c.ok).toBe(false);
    expect(c.alerta).toMatch(/Faltam 1 mulher/);
    expect(c.vagasAbertas).toBe(0);
  });
  it('com 4 mulheres a cota fecha', () => {
    const c = cotaDeGenero(doze.map((p, i) => (i === 3 ? { ...p, genero: 'feminino' as const } : p)), 11);
    expect(c.ok).toBe(true);
  });
  it('fração arredonda para cima e vale para os dois gêneros', () => {
    expect(cotaDeGenero(doze.slice(0, 7), 11).minimoPorGenero).toBe(3); // 2,1 → 3
    const soMulheres = doze.slice(0, 3);
    expect(cotaDeGenero(soMulheres, 11).alerta).toMatch(/homem/);
  });
  it('acima de cadeiras + 1 avisa', () => {
    expect(cotaDeGenero([...doze, { ...doze[0], id: 'x' }], 11).alerta).toMatch(/limite é 12/);
  });
  it('chapa cheia de Iracemápolis precisa de 4 mulheres', () => {
    expect(cotaDeGenero([], 11).minimoMulheresChapaCheia).toBe(4);
  });
});

describe('semáforo por território', () => {
  const secoes = [1, 2, 3, 4].map((id) => ({ id, numero: id * 10, local: 1, comparecimento: 100 }));
  it('vazio sem pré-candidato, fraco abaixo do alvo, coberto acima', () => {
    const pc: PreCandidato[] = [
      { id: 'a', nome: 'A', genero: 'feminino', meta: 300, secoes: [1] }, // alvo 250 → coberto
      { id: 'b', nome: 'B', genero: 'masculino', meta: 200, secoes: [2, 3] }, // 100 em cada → fraco
    ];
    const r = semaforoTerritorio(pc, secoes, 1000); // alvo de 250 por seção
    expect(r.map((s) => s.semaforo)).toEqual(['coberto', 'fraco', 'fraco', 'vazio']);
    expect(r[1].alocado).toBeCloseTo(100);
  });
});

describe('sobreposição', () => {
  it('pares que dividem seções, com fração do menor território', () => {
    const s = sobreposicoes([
      { id: 'a', nome: 'A', genero: 'feminino', meta: 0, secoes: [1, 2, 3, 4] },
      { id: 'b', nome: 'B', genero: 'masculino', meta: 0, secoes: [3, 4] },
      { id: 'c', nome: 'C', genero: 'masculino', meta: 0, secoes: [9] },
    ]);
    expect(s).toEqual([{ a: 'A', b: 'B', comuns: 2, fracao: 1, forte: true }]);
  });
});

describe('resumo', () => {
  it('meta de 2 cadeiras em Iracemápolis = 2 × QE 1.208', () => {
    const r = resumoChapa(doze, 1208, 2);
    expect(r.votosNecessarios).toBe(2416);
    expect(r.somaMetas).toBe(1800);
    expect(r.faltam).toBe(616);
    expect(r.piso80).toBe(967);
  });
});
