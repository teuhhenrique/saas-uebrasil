// Painel da chapa: metas contra o quociente, semáforo por território, sobreposição e cota de gênero.
// Módulo puro. Regras legais citadas: Lei 9.504/1997, art. 10 (com a Lei 14.211/2021).

export type PreCandidato = { id: string; nome: string; genero: 'feminino' | 'masculino'; meta: number; secoes: number[] };
export type SecaoChapa = { id: number; numero: number; local: number; comparecimento: number };

export type Semaforo = 'coberto' | 'fraco' | 'vazio';

export type SituacaoSecao = {
  id: number;
  numero: number;
  local: number;
  alvo: number; // votos que a seção "deve" à meta da chapa, pelo seu tamanho
  alocado: number; // soma das metas dos pré-candidatos distribuídas pelos seus territórios
  candidatos: string[];
  semaforo: Semaforo;
};

export type Cota = {
  total: number;
  feminino: number;
  masculino: number;
  maximoCandidatos: number; // cadeiras + 1
  minimoPorGenero: number; // 30% do total registrado, fração arredonda para cima
  minimoMulheresChapaCheia: number;
  vagasAbertas: number;
  ok: boolean;
  alerta: string | null;
};

export const PERCENTUAL_MINIMO_GENERO = 0.3;
export const LIMIAR_SOBREPOSICAO = 0.5;

/** Até 100% das cadeiras mais 1 (art. 10, caput); cada gênero com no mínimo 30% (art. 10, § 3º). */
export function cotaDeGenero(pc: PreCandidato[], cadeiras: number): Cota {
  const feminino = pc.filter((p) => p.genero === 'feminino').length;
  const masculino = pc.length - feminino;
  const total = pc.length;
  const maximo = cadeiras + 1;
  const minimo = Math.ceil(PERCENTUAL_MINIMO_GENERO * total - 1e-9);
  const minimoCheia = Math.ceil(PERCENTUAL_MINIMO_GENERO * maximo - 1e-9);
  let alerta: string | null = null;
  if (total > maximo) alerta = `A chapa tem ${total} nomes e o limite é ${maximo} (cadeiras + 1).`;
  else if (total > 0 && feminino < minimo)
    alerta = `Faltam ${minimo - feminino} mulher(es): com ${total} nomes, cada gênero precisa de pelo menos ${minimo}.`;
  else if (total > 0 && masculino < minimo)
    alerta = `Faltam ${minimo - masculino} homem(ns): com ${total} nomes, cada gênero precisa de pelo menos ${minimo}.`;
  return {
    total,
    feminino,
    masculino,
    maximoCandidatos: maximo,
    minimoPorGenero: minimo,
    minimoMulheresChapaCheia: minimoCheia,
    vagasAbertas: Math.max(0, maximo - total),
    ok: alerta === null,
    alerta,
  };
}

/**
 * Distribui a meta de cada pré-candidato pelas seções do seu território, proporcional ao comparecimento,
 * e compara com o alvo da seção (votos necessários × peso da seção na cidade).
 */
export function semaforoTerritorio(pc: PreCandidato[], secoes: SecaoChapa[], votosNecessarios: number): SituacaoSecao[] {
  const totalComp = secoes.reduce((a, s) => a + s.comparecimento, 0) || 1;
  const porId = new Map(secoes.map((s) => [s.id, s]));
  const alocado = new Map<number, number>();
  const nomes = new Map<number, string[]>();
  for (const p of pc) {
    const ter = p.secoes.map((id) => porId.get(id)).filter((s): s is SecaoChapa => !!s);
    const compTer = ter.reduce((a, s) => a + s.comparecimento, 0);
    for (const s of ter) {
      const parte = compTer ? (p.meta * s.comparecimento) / compTer : p.meta / ter.length;
      alocado.set(s.id, (alocado.get(s.id) ?? 0) + parte);
      nomes.set(s.id, [...(nomes.get(s.id) ?? []), p.nome]);
    }
  }
  return secoes.map((s) => {
    const alvo = (votosNecessarios * s.comparecimento) / totalComp;
    const a = alocado.get(s.id) ?? 0;
    const cands = nomes.get(s.id) ?? [];
    return {
      id: s.id,
      numero: s.numero,
      local: s.local,
      alvo,
      alocado: a,
      candidatos: cands,
      semaforo: cands.length === 0 ? 'vazio' : a >= alvo ? 'coberto' : 'fraco',
    };
  });
}

export type Sobreposicao = { a: string; b: string; comuns: number; fracao: number; forte: boolean };

/** Pares de pré-candidatos que dividem seções; fração = comuns ÷ território do menor. */
export function sobreposicoes(pc: PreCandidato[]): Sobreposicao[] {
  const out: Sobreposicao[] = [];
  for (let i = 0; i < pc.length; i++) {
    for (let j = i + 1; j < pc.length; j++) {
      const a = new Set(pc[i].secoes);
      const comuns = pc[j].secoes.filter((s) => a.has(s)).length;
      if (!comuns) continue;
      const menor = Math.min(pc[i].secoes.length, pc[j].secoes.length);
      const fracao = comuns / menor;
      out.push({ a: pc[i].nome, b: pc[j].nome, comuns, fracao, forte: fracao >= LIMIAR_SOBREPOSICAO });
    }
  }
  return out.sort((x, y) => y.fracao - x.fracao || y.comuns - x.comuns);
}

export function resumoChapa(pc: PreCandidato[], quocienteEleitoral: number, metaCadeiras: number) {
  const somaMetas = pc.reduce((a, p) => a + p.meta, 0);
  const votosNecessarios = quocienteEleitoral * Math.max(1, metaCadeiras);
  return {
    somaMetas,
    votosNecessarios,
    piso80: Math.ceil(0.8 * quocienteEleitoral),
    cobertura: votosNecessarios ? somaMetas / votosNecessarios : 0,
    faltam: Math.max(0, votosNecessarios - somaMetas),
  };
}
