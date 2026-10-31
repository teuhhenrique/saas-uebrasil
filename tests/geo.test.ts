import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buscarRuas, caminhoDaRua, camadas, distanciaAoSegmento, latLonParaXY, normalizar, ondeEstou, ruasDaEscola, type GeoDados } from '@/lib/geo';

const g: GeoDados = JSON.parse(fs.readFileSync('db/geo/65293.json', 'utf8')).dados;
const idx = (curto: string) => g.locais.findIndex((l) => l.curto === curto);

describe('mapa de ruas de Iracemápolis', () => {
  it('tem 4.936 trechos, 266 ruas e 8 escolas', () => {
    expect(g.segs).toHaveLength(4936);
    expect(g.ruas).toHaveLength(266);
    expect(g.locais).toHaveLength(8);
  });

  it('o GPS de cada escola cai a menos de 5 m do ponto dela no mapa', () => {
    for (const l of g.locais) {
      const p = latLonParaXY(g.origem, l.lat, l.lon);
      expect(Math.hypot(p.x - l.x, p.y - l.y)).toBeLessThan(5);
    }
  });

  it('em frente à E.E. Cesarino Borba, o app diz que é área da Cesarino Borba', () => {
    const l = g.locais[idx('Cesarino Borba')];
    const p = latLonParaXY(g.origem, l.lat, l.lon);
    const onde = ondeEstou(g, p.x, p.y);
    expect(onde.foraDoMapa).toBe(false);
    expect(g.locais[onde.local].curto).toBe('Cesarino Borba');
    expect(onde.rua).not.toBeNull();
  });

  it('longe da cidade, avisa que está fora do mapa', () => {
    const p = latLonParaXY(g.origem, -22.7, -47.6); // ~13 km a sudoeste
    expect(ondeEstou(g, p.x, p.y).foraDoMapa).toBe(true);
  });

  it('busca ignora acento e caixa', () => {
    expect(normalizar('Lídia Borba')).toBe('lidia borba');
    const r = buscarRuas(g, 'lidia borba');
    expect(r[0].nome).toBe('Rua Lidia Borba');
    expect(buscarRuas(g, 'josé ometto').map((x) => x.nome)).toContain('Rua José Ometto');
    expect(buscarRuas(g, 'a')).toEqual([]);
  });

  it('cada rua aponta uma escola com o percentual da rua', () => {
    const r = buscarRuas(g, 'lidia borba')[0];
    expect(r.pct).toBeGreaterThan(0);
    expect(r.pct).toBeLessThanOrEqual(100);
    expect(caminhoDaRua(g, r.nome)!.d.startsWith('M')).toBe(true);
  });

  it('camadas: uma por escola e tipo de via; no modo de discordância, a camada laranja', () => {
    const c = camadas(g, 'ajust');
    expect(new Set(c.map((x) => x.local))).toEqual(new Set([0, 1, 2, 3, 4, 5, 6, 7]));
    const d = camadas(g, 'disc');
    expect(d.at(-1)!.cor).toBe('#d0661c');
  });

  it('ruas da Benedito Carlos Freire: 36, a maior primeiro', () => {
    const r = ruasDaEscola(g, idx('Benedito C. Freire'));
    expect(r).toHaveLength(36);
    expect(r[0].m).toBeGreaterThanOrEqual(r[1].m);
  });
});

describe('distância ao segmento', () => {
  it('projeta no meio e nas pontas', () => {
    expect(distanciaAoSegmento(5, 3, 0, 0, 10, 0)).toBe(3);
    expect(distanciaAoSegmento(-4, 3, 0, 0, 10, 0)).toBe(5);
  });
});
