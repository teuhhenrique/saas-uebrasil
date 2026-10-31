// Mapa de ruas: contas puras sobre os dados de `geo_municipio` (gerados por esteira/geo.py).
// Coordenadas do mapa em metros a partir de `origem` (x para leste, y para o sul).

export type Seg = [number, number, number, number, number, number, number, number, number];
// [x1, y1, x2, y2, escola no modelo ajustado, escola no modelo de proximidade, tipo de via (0..2), índice do nome (-1 = sem nome), loteamento novo (0/1)]

export type LocalGeo = {
  cod: string;
  curto: string;
  nome: string;
  x: number;
  y: number;
  lat: number;
  lon: number;
  aptos: number;
  secoes: number[];
  pct_aptos: number;
  pct_prox: number;
  pct_ajust: number;
  end: string;
};

export type RuaGeo = { nome: string; local: number; pct: number; outros: number[]; m: number };

export type GeoDados = {
  v: number;
  origem: { lat: number; lon: number };
  nomes: string[];
  segs: Seg[];
  locais: LocalGeo[];
  ruas: RuaGeo[];
  contorno: [number, number][];
  meta: { fonte: string; km_disc: number; km_resid: number };
};

export type Modo = 'ajust' | 'prox' | 'disc';

const METROS_POR_GRAU = 111_320;

/** Cores das áreas das escolas (as mesmas do mapa de abrangência original), na ordem de `locais`. */
export const CORES_ESCOLAS = ['#2a7c86', '#c35a22', '#5a5fae', '#b33c76', '#4c8a26', '#b28a12', '#7c5640', '#2c66b0'];

export function latLonParaXY(origem: { lat: number; lon: number }, lat: number, lon: number) {
  const cos = Math.cos((origem.lat * Math.PI) / 180);
  return { x: (lon - origem.lon) * METROS_POR_GRAU * cos, y: -(lat - origem.lat) * METROS_POR_GRAU };
}

export function distanciaAoSegmento(px: number, py: number, x1: number, y1: number, x2: number, y2: number) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const l2 = dx * dx + dy * dy;
  const t = l2 ? Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2)) : 0;
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

export type Onde = {
  distancia: number; // metros até a rua mais próxima
  rua: string | null; // nome da rua com nome mais próxima (a até 150 m)
  local: number; // escola provável do trecho mais próximo
  foraDoMapa: boolean;
};

export const DISTANCIA_MAX_MAPA = 400;

/** Onde o ponto está: trecho mais próximo (escola provável) e rua com nome mais próxima. */
export function ondeEstou(g: GeoDados, x: number, y: number, modo: Exclude<Modo, 'disc'> = 'ajust'): Onde {
  let melhor = Infinity;
  let local = -1;
  let melhorNome = Infinity;
  let rua: string | null = null;
  const col = modo === 'ajust' ? 4 : 5;
  for (const s of g.segs) {
    const d = distanciaAoSegmento(x, y, s[0], s[1], s[2], s[3]);
    if (d < melhor) {
      melhor = d;
      local = s[col];
    }
    if (s[7] >= 0 && d < melhorNome) {
      melhorNome = d;
      rua = g.nomes[s[7]];
    }
  }
  return { distancia: melhor, rua: melhorNome <= 150 ? rua : null, local, foraDoMapa: melhor > DISTANCIA_MAX_MAPA };
}

function caminho(segs: Seg[]): string {
  let out = '';
  let fx = NaN;
  let fy = NaN;
  for (const s of segs) {
    out += s[0] === fx && s[1] === fy ? `L${s[2]} ${s[3]}` : `M${s[0]} ${s[1]}L${s[2]} ${s[3]}`;
    fx = s[2];
    fy = s[3];
  }
  return out;
}

export type Camada = { d: string; cor: string; largura: number; local: number | null };

const LARGURA = [0.8, 1.5, 2.6];

/** Caminhos SVG agrupados por escola e tipo de via (ou, no modo "disc", cinza + discordâncias). */
export function camadas(g: GeoDados, modo: Modo): Camada[] {
  if (modo === 'disc') {
    const base = [0, 1, 2].map((t) => ({
      d: caminho(g.segs.filter((s) => s[6] === t)),
      cor: '#b9c2bb',
      largura: LARGURA[t],
      local: null,
    }));
    return [...base, { d: caminho(g.segs.filter((s) => s[4] !== s[5])), cor: '#d0661c', largura: 2.2, local: null }];
  }
  const col = modo === 'ajust' ? 4 : 5;
  const out: Camada[] = [];
  g.locais.forEach((_, i) => {
    for (const t of [0, 1, 2]) {
      const segs = g.segs.filter((s) => s[col] === i && s[6] === t);
      if (segs.length) out.push({ d: caminho(segs), cor: CORES_ESCOLAS[i % CORES_ESCOLAS.length], largura: LARGURA[t], local: i });
    }
  });
  return out;
}

export function caminhoDaRua(g: GeoDados, nome: string) {
  const i = g.nomes.indexOf(nome);
  const segs = g.segs.filter((s) => s[7] === i);
  if (!segs.length) return null;
  const xs = segs.flatMap((s) => [s[0], s[2]]);
  const ys = segs.flatMap((s) => [s[1], s[3]]);
  return {
    d: caminho(segs),
    cx: (Math.min(...xs) + Math.max(...xs)) / 2,
    cy: (Math.min(...ys) + Math.max(...ys)) / 2,
    tamanho: Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)),
  };
}

export const normalizar = (t: string) =>
  t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

export function buscarRuas(g: GeoDados, termo: string, limite = 6): RuaGeo[] {
  const n = normalizar(termo);
  if (n.length < 2) return [];
  const palavras = n.split(/\s+/);
  return g.ruas
    .filter((r) => {
      const nome = normalizar(r.nome);
      return palavras.every((p) => nome.includes(p));
    })
    .sort((a, b) => Number(!normalizar(a.nome).includes(n)) - Number(!normalizar(b.nome).includes(n)) || a.nome.localeCompare(b.nome))
    .slice(0, limite);
}

export function ruasDaEscola(g: GeoDados, local: number) {
  return g.ruas.filter((r) => r.local === local).sort((a, b) => b.m - a.m);
}
