// Conta de cadeiras da eleição proporcional (vereador). Módulo puro: sem banco, sem tela.
// Regras: Código Eleitoral arts. 106, 107, 108, 109 e 111, com a redação da Lei 14.211/2021,
// e a leitura do STF de 2024 (ADIs 7228, 7263 e 7325) para a última etapa das sobras.
// Detalhes e o caso de Iracemápolis: docs/04_base_de_conhecimento.md, seção 4.

export type RegraSobras = 'stf_2024' | 'lei_14211';

export const DESCRICAO_REGRA: Record<RegraSobras, string> = {
  stf_2024:
    'Sobras pela maior média entre unidades com 80% do QE e candidato com 20% do QE; quando ninguém mais cumpre as duas exigências, todas as unidades disputam as vagas restantes (leitura do STF, 2024).',
  lei_14211:
    'Sobras pela maior média entre unidades com 80% do QE e candidato com 20% do QE; na etapa final, só unidades com 80% do QE disputam, sem exigir os 20% do candidato (leitura anterior à decisão do STF).',
};

export type Unidade = {
  /** Sigla do partido ou da federação (unidade de disputa). */
  id: string;
  partidos: string[];
  /** Votos válidos da unidade: nominais dos seus candidatos + legenda. */
  votos: number;
  /** Votos de cada candidato. Se ausente, supõe candidatos suficientes e acima das barreiras. */
  candidatos?: number[];
};

export type Entrada = {
  cadeiras: number;
  unidades: Unidade[];
  /** Votos válidos oficiais (ata da apuração). Se ausente, soma os votos das unidades. */
  votosValidos?: number;
  regra?: RegraSobras;
};

export type Fase = 'quociente' | 'sobras' | 'sobras_final' | 'sem_quociente';

export type Passo = { ordem: number; fase: Fase; unidade: string; media: number | null };

export type ResultadoUnidade = {
  id: string;
  partidos: string[];
  votos: number;
  quocientePartidario: number;
  cadeirasQuociente: number;
  cadeirasSobras: number;
  cadeiras: number;
  passouBarreira80: boolean;
  /** Média que a unidade teria para disputar a próxima vaga. */
  proximaMedia: number;
};

export type Resultado = {
  votosValidos: number;
  cadeiras: number;
  quocienteEleitoral: number;
  barreiraUnidade: number; // 80% do QE
  barreiraCandidatoSobras: number; // 20% do QE
  barreiraCandidatoQuociente: number; // 10% do QE
  unidades: ResultadoUnidade[];
  passos: Passo[];
  /** Média da última vaga distribuída por sobra (a "nota de corte"). */
  mediaDeCorte: number | null;
  regra: RegraSobras;
  avisos: string[];
};

/** QE = válidos ÷ cadeiras; fração ≤ 0,5 é desprezada, > 0,5 arredonda para cima (CE art. 106). */
export function quocienteEleitoral(validos: number, cadeiras: number): number {
  if (cadeiras <= 0) throw new Error('Número de cadeiras precisa ser positivo.');
  const q = Math.floor(validos / cadeiras);
  const resto = validos - q * cadeiras;
  return 2 * resto > cadeiras ? q + 1 : q;
}

type Estado = { u: Unidade; cand: number[] | null; qp: number; cq: number; cs: number };

const temCandidato = (e: Estado, minimo: number) =>
  e.cand === null || (e.cand.length > e.cq + e.cs && e.cand[e.cq + e.cs] >= minimo);

export function calcularCadeiras(entrada: Entrada): Resultado {
  const regra = entrada.regra ?? 'stf_2024';
  const avisos: string[] = [];
  const soma = entrada.unidades.reduce((a, u) => a + u.votos, 0);
  const V = entrada.votosValidos ?? soma;
  if (entrada.votosValidos !== undefined && entrada.votosValidos !== soma) {
    avisos.push(
      `Votos válidos oficiais (${V.toLocaleString('pt-BR')}) diferentes da soma das unidades (${soma.toLocaleString('pt-BR')}).`,
    );
  }
  const C = entrada.cadeiras;
  const QE = V > 0 ? quocienteEleitoral(V, C) : 0;
  const b80 = 0.8 * QE;
  const b20 = 0.2 * QE;
  const b10 = 0.1 * QE;

  const est: Estado[] = entrada.unidades.map((u) => ({
    u,
    cand: u.candidatos ? [...u.candidatos].sort((a, b) => b - a) : null,
    qp: QE > 0 ? Math.floor(u.votos / QE) : 0,
    cq: 0,
    cs: 0,
  }));
  const passos: Passo[] = [];
  let ordem = 0;

  // 1) Quociente partidário: cada unidade leva floor(votos/QE), limitado aos candidatos com 10% do QE.
  for (const e of est) {
    let vagas = e.qp;
    while (vagas > 0 && temCandidato(e, b10)) {
      e.cq += 1;
      vagas -= 1;
      passos.push({ ordem: ++ordem, fase: 'quociente', unidade: e.u.id, media: null });
    }
    if (vagas > 0) {
      avisos.push(`${e.u.id} tinha ${e.qp} vaga(s) pelo quociente, mas só ${e.cq} candidato(s) com 10% do QE; o resto vai para as sobras.`);
    }
  }

  const ocupadas = () => est.reduce((a, e) => a + e.cq + e.cs, 0);
  const media = (e: Estado) => e.u.votos / (e.cq + e.cs + 1);
  // Desempate: maior média; depois mais votos; depois ordem alfabética (determinístico, com aviso).
  const escolher = (cands: Estado[]): Estado | null => {
    if (!cands.length) return null;
    const ord = [...cands].sort((a, b) => media(b) - media(a) || b.u.votos - a.u.votos || a.u.id.localeCompare(b.u.id));
    if (ord.length > 1 && media(ord[0]) === media(ord[1]) && ord[0].u.votos === ord[1].u.votos) {
      avisos.push(`Empate exato entre ${ord[0].u.id} e ${ord[1].u.id}; na vida real decide o candidato mais idoso (CE art. 110).`);
    }
    return ord[0];
  };

  let mediaDeCorte: number | null = null;
  const nenhumQuociente = est.every((e) => e.qp === 0);
  if (nenhumQuociente && QE > 0) {
    avisos.push('Nenhuma unidade atingiu o quociente eleitoral (CE art. 111): as vagas vão para os candidatos mais votados. A simulação aproxima isso pela maior média entre todas as unidades.');
  }

  while (ocupadas() < C && V > 0) {
    let fase: Fase = 'sobras';
    let alvo: Estado | null = null;
    if (nenhumQuociente) {
      fase = 'sem_quociente';
      alvo = escolher(est.filter((e) => e.u.votos > 0 && temCandidato(e, 0)));
    } else {
      // 2) Sobras com as duas barreiras.
      alvo = escolher(est.filter((e) => e.u.votos >= b80 && temCandidato(e, b20)));
      if (!alvo) {
        // 3) Etapa final.
        fase = 'sobras_final';
        alvo =
          regra === 'stf_2024'
            ? escolher(est.filter((e) => e.u.votos > 0 && temCandidato(e, 0)))
            : escolher(est.filter((e) => e.u.votos >= b80 && temCandidato(e, 0))) ??
              escolher(est.filter((e) => e.u.votos > 0 && temCandidato(e, 0)));
      }
    }
    if (!alvo) {
      avisos.push(`Sobraram ${C - ocupadas()} vaga(s) sem candidato que pudesse ocupá-las.`);
      break;
    }
    const m = media(alvo);
    alvo.cs += 1;
    mediaDeCorte = m;
    passos.push({ ordem: ++ordem, fase, unidade: alvo.u.id, media: m });
  }

  return {
    votosValidos: V,
    cadeiras: C,
    quocienteEleitoral: QE,
    barreiraUnidade: b80,
    barreiraCandidatoSobras: b20,
    barreiraCandidatoQuociente: b10,
    unidades: est
      .map((e) => ({
        id: e.u.id,
        partidos: e.u.partidos,
        votos: e.u.votos,
        quocientePartidario: QE > 0 ? e.u.votos / QE : 0,
        cadeirasQuociente: e.cq,
        cadeirasSobras: e.cs,
        cadeiras: e.cq + e.cs,
        passouBarreira80: e.u.votos >= b80,
        proximaMedia: media(e),
      }))
      .sort((a, b) => b.cadeiras - a.cadeiras || b.votos - a.votos),
    passos,
    mediaDeCorte,
    regra,
    avisos,
  };
}

/**
 * Quantos votos a mais a unidade precisaria para ganhar mais uma cadeira, refazendo a conta inteira
 * (os votos novos também aumentam os válidos e o QE). Os votos vão para o primeiro candidato da fila,
 * isto é, o mais votado entre os que ainda não se elegeram.
 * Retorna null se nem com o dobro dos válidos ela ganharia.
 */
export function votosParaMaisUmaCadeira(entrada: Entrada, id: string, cadeirasAtuais?: number): number | null {
  const calculada = calcularCadeiras(entrada).unidades.find((u) => u.id === id);
  if (!calculada) return null;
  // `cadeirasAtuais` permite partir do resultado oficial quando ele difere da conta (caso da UNIÃO).
  const base = { cadeiras: Math.max(cadeirasAtuais ?? calculada.cadeiras, calculada.cadeiras) };
  const com = (x: number) =>
    calcularCadeiras({
      ...entrada,
      votosValidos: entrada.votosValidos === undefined ? undefined : entrada.votosValidos + x,
      unidades: entrada.unidades.map((u) =>
        u.id === id ? { ...u, votos: u.votos + x, candidatos: u.candidatos ? reforcar(u.candidatos, calculada.cadeiras, x) : undefined } : u,
      ),
    }).unidades.find((u) => u.id === id)!.cadeiras;
  const total = entrada.votosValidos ?? entrada.unidades.reduce((a, u) => a + u.votos, 0);
  let hi = Math.max(1, total);
  if (com(hi) <= base.cadeiras) return null;
  let lo = 0;
  // Busca binária pelo menor x que dá a cadeira; depois confirma a vizinhança (a função pode não ser monótona).
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (com(mid) > base.cadeiras) hi = mid;
    else lo = mid;
  }
  for (let x = Math.max(1, hi - 50); x < hi; x++) if (com(x) > base.cadeiras) return x;
  return hi;
}

function reforcar(candidatos: number[], eleitos: number, x: number): number[] {
  const c = [...candidatos].sort((a, b) => b - a);
  if (eleitos < c.length) c[eleitos] += x;
  else c.push(x);
  return c;
}

/**
 * Agrupa votos por partido em unidades de disputa: partidos federados somam votos (regra 10 do CLAUDE.md).
 * `federacoes` lista as federações vigentes na eleição; partidos fora delas disputam sozinhos.
 */
export function montarUnidades(
  votosPorPartido: Record<string, number>,
  federacoes: { sigla: string; partidos: string[] }[],
  candidatosPorPartido: Record<string, number[]> = {},
): Unidade[] {
  const dono = new Map<string, { sigla: string; partidos: string[] }>();
  for (const f of federacoes) for (const p of f.partidos) dono.set(p.toUpperCase(), f);
  const unidades = new Map<string, Unidade>();
  for (const [partido, votos] of Object.entries(votosPorPartido)) {
    const p = partido.toUpperCase();
    const f = dono.get(p);
    const id = f ? f.sigla : p;
    const u = unidades.get(id) ?? { id, partidos: [], votos: 0, candidatos: [] as number[] };
    u.partidos.push(p);
    u.votos += votos;
    u.candidatos!.push(...(candidatosPorPartido[p] ?? []));
    unidades.set(id, u);
  }
  const temCand = Object.keys(candidatosPorPartido).length > 0;
  return [...unidades.values()].map((u) => (temCand ? u : { ...u, candidatos: undefined }));
}

/**
 * Procura o menor total de votos válidos (a partir da soma, até +2%) com o qual a conta reproduz o
 * resultado oficial. Serve só para estimar margens enquanto a ata não é conferida; a fórmula não muda.
 * Retorna a entrada original se a conta já bate, ou null se nenhum total reproduz o oficial.
 */
export function cenarioOficial(
  entrada: Entrada,
  oficiais: { unidade: string; cadeiras: number }[],
): { entrada: Entrada; ajustado: boolean } | null {
  const bate = (e: Entrada) => {
    const r = calcularCadeiras(e);
    return oficiais.every((o) => (r.unidades.find((u) => u.id === o.unidade)?.cadeiras ?? 0) === o.cadeiras);
  };
  if (!oficiais.length || bate(entrada)) return { entrada, ajustado: false };
  const soma = entrada.unidades.reduce((a, u) => a + u.votos, 0);
  for (let v = soma + 1; v <= Math.ceil(soma * 1.02); v++) {
    const e = { ...entrada, votosValidos: v };
    if (bate(e)) return { entrada: e, ajustado: true };
  }
  return null;
}
