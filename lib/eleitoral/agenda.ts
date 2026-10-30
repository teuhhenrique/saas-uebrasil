// Agenda de rua semanal sugerida pelo score de prioridade (60% ausentes + 40% força do partido).
// Módulo puro: recebe as seções já pontuadas pela esteira e devolve um plano de dias.
import { diaDaSemana, somarDias } from '@/lib/datas';

export type SecaoAgenda = { id: number; numero: number; local: number; score: number | null; ausentes: number; forca: number | null };
export type VisitaRecente = { secaoId: number | null; local: number | null; data: string };
export type SecaoSugerida = { id: number; numero: number; score: number; motivo: string };
export type DiaAgenda = { data: string; dia: string; local: number; secoes: SecaoSugerida[] };

export const PENALIDADE_VISITA = 0.5; // seção visitada nos 7 dias anteriores vale metade
export const SECOES_POR_DIA = 3;

function quantil(xs: number[], q: number): number {
  if (!xs.length) return 0;
  const o = [...xs].sort((a, b) => a - b);
  return o[Math.min(o.length - 1, Math.floor(q * o.length))];
}

export function sugerirAgenda(p: {
  secoes: SecaoAgenda[];
  inicio: string; // primeiro dia da agenda
  dias?: number;
  visitas?: VisitaRecente[];
  territorio?: Set<number> | null; // ids das seções do candidato; null = cidade inteira
  porDia?: number;
}): DiaAgenda[] {
  const dias = p.dias ?? 6;
  const porDia = p.porDia ?? SECOES_POR_DIA;
  const limite = somarDias(p.inicio, -7);
  const visitadas = new Set<number>();
  const locaisVisitados = new Set<number>();
  for (const v of p.visitas ?? []) {
    if (v.data < limite || v.data >= p.inicio) continue;
    if (v.secaoId !== null) visitadas.add(v.secaoId);
    else if (v.local !== null) locaisVisitados.add(v.local);
  }
  const candidatas = p.secoes.filter((s) => s.score !== null && (!p.territorio || p.territorio.has(s.id)));
  const q75Aus = quantil(candidatas.map((s) => s.ausentes), 0.75);
  const q75For = quantil(candidatas.map((s) => s.forca ?? 0), 0.75);
  const motivo = (s: SecaoAgenda, visitada: boolean) => {
    const partes: string[] = [];
    if (s.ausentes >= q75Aus) partes.push('muitos eleitores faltaram');
    if ((s.forca ?? 0) >= q75For) partes.push('partido forte');
    if (!partes.length) partes.push('boa combinação de ausentes e força');
    if (visitada) partes.push('visitada há pouco');
    return partes.join(' · ');
  };
  const ajustadas = candidatas.map((s) => {
    const visitada = visitadas.has(s.id) || locaisVisitados.has(s.local);
    return { s, score: (s.score as number) * (visitada ? PENALIDADE_VISITA : 1), visitada };
  });

  const usadas = new Set<number>();
  const plano: DiaAgenda[] = [];
  for (let i = 0; i < dias; i++) {
    const livres = ajustadas.filter((x) => !usadas.has(x.s.id));
    if (!livres.length) break;
    const porLocal = new Map<number, typeof livres>();
    for (const x of livres) porLocal.set(x.s.local, [...(porLocal.get(x.s.local) ?? []), x]);
    let melhor: { local: number; lista: typeof livres; valor: number } | null = null;
    for (const [local, lista] of porLocal) {
      const topo = [...lista].sort((a, b) => b.score - a.score).slice(0, porDia);
      // prioriza locais ainda não usados na semana
      const repetido = plano.some((d) => d.local === local) ? 0.5 : 1;
      const valor = topo.reduce((a, x) => a + x.score, 0) * repetido;
      if (!melhor || valor > melhor.valor) melhor = { local, lista: topo, valor };
    }
    const data = somarDias(p.inicio, i);
    plano.push({
      data,
      dia: diaDaSemana(data),
      local: melhor!.local,
      secoes: melhor!.lista.map((x) => ({ id: x.s.id, numero: x.s.numero, score: x.score, motivo: motivo(x.s, x.visitada) })),
    });
    melhor!.lista.forEach((x) => usadas.add(x.s.id));
  }
  return plano;
}
