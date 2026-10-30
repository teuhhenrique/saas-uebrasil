// Leitura de território: região (conjunto de seções) contra a cidade.
// Fórmulas e cortes: docs/04_base_de_conhecimento.md, seções 5, 6 e 7. Módulo puro.

export type SecaoMapa = {
  id: number;
  numero: number;
  local: number;
  aptosMun: number;
  compMun: number;
  ausMun: number;
  validos: number;
  aptosGer: number;
  compGer: number;
  idade: number | null;
  superior: number | null;
  feminino: number | null;
  ate29: number | null;
  mais60: number | null;
  votosPartido: number; // vereador, última municipal
  votosGer: number; // deputados federal + estadual, última geral
  score: number | null;
};

export const CORTE_REDUTO = 1.15;
export const CORTE_ALHEIO = 0.85;
export const CORTE_ABSTENCAO_PP = 1.5;
export const MINIMO_SECOES_ESTAVEL = 4;

export type Agregado = {
  secoes: number;
  aptosMun: number;
  compMun: number;
  ausentes: number;
  validos: number;
  compGer: number;
  votosPartido: number;
  votosGer: number;
  abstencao: number; // %
  forca: number; // % dos válidos de vereador
  participacaoGer: number; // % de (comparecimento × 2)
  idade: number | null; // média ponderada pelos aptos
  superior: number | null;
  eleitoresNovos: number;
};

const ponderada = (ss: SecaoMapa[], campo: 'idade' | 'superior') => {
  const com = ss.filter((s) => s[campo] !== null);
  const peso = com.reduce((a, s) => a + s.aptosGer, 0);
  return peso ? com.reduce((a, s) => a + (s[campo] as number) * s.aptosGer, 0) / peso : null;
};

export function agregar(ss: SecaoMapa[]): Agregado {
  const soma = (f: (s: SecaoMapa) => number) => ss.reduce((a, s) => a + f(s), 0);
  const aptosMun = soma((s) => s.aptosMun);
  const compMun = soma((s) => s.compMun);
  const validos = soma((s) => s.validos);
  const compGer = soma((s) => s.compGer);
  const votosPartido = soma((s) => s.votosPartido);
  const votosGer = soma((s) => s.votosGer);
  return {
    secoes: ss.length,
    aptosMun,
    compMun,
    ausentes: soma((s) => s.ausMun),
    validos,
    compGer,
    votosPartido,
    votosGer,
    abstencao: aptosMun ? (100 * (aptosMun - compMun)) / aptosMun : 0,
    forca: validos ? (100 * votosPartido) / validos : 0,
    participacaoGer: compGer ? (100 * votosGer) / (2 * compGer) : 0,
    idade: ponderada(ss, 'idade'),
    superior: ponderada(ss, 'superior'),
    eleitoresNovos: soma((s) => s.aptosGer - s.aptosMun),
  };
}

/** % do candidato (ou partido) na região ÷ % na cidade. 1,0 = média; ≥ 1,15 reduto; ≤ 0,85 território alheio. */
export function indiceTerritorio(votosRegiao: number, baseRegiao: number, votosCidade: number, baseCidade: number): number | null {
  if (!baseRegiao || !baseCidade || !votosCidade) return null;
  return votosRegiao / baseRegiao / (votosCidade / baseCidade);
}

export type CodigoVeredito = 'forte_parado' | 'reduto' | 'fraco_desmobilizado' | 'alheio' | 'disputa' | 'sem_dado';

export type Veredito = { codigo: CodigoVeredito; titulo: string; texto: string; positivo: boolean; instavel: boolean };

/**
 * `usaGeral`: o partido não disputou a última municipal; a força vem da eleição geral (termômetro de marca).
 */
export function veredito(regiao: Agregado, cidade: Agregado, partido: string, usaGeral: boolean): Veredito {
  const indice = usaGeral
    ? indiceTerritorio(regiao.votosGer, regiao.compGer, cidade.votosGer, cidade.compGer)
    : indiceTerritorio(regiao.votosPartido, regiao.validos, cidade.votosPartido, cidade.validos);
  const dAbst = regiao.abstencao - cidade.abstencao;
  const instavel = regiao.secoes < MINIMO_SECOES_ESTAVEL;
  const base = usaGeral ? 'nos votos de deputado' : 'nos votos de vereador';
  const ix = indice === null ? '' : indice.toLocaleString('pt-BR', { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  const abst = `${Math.abs(dAbst).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} ponto(s) ${dAbst >= 0 ? 'acima' : 'abaixo'} da média`;

  if (indice === null) {
    return { codigo: 'sem_dado', titulo: 'Sem dado do partido aqui', texto: `O ${partido} não teve voto registrado para comparar.`, positivo: false, instavel };
  }
  if (indice >= CORTE_REDUTO && dAbst >= CORTE_ABSTENCAO_PP) {
    return {
      codigo: 'forte_parado',
      titulo: 'Território forte com voto parado',
      texto: `O ${partido} vai ${ix}× melhor aqui do que na cidade ${base}, e a abstenção está ${abst}. Tem eleitor que já simpatiza e não foi votar: vale visita e mobilização no dia.`,
      positivo: true,
      instavel,
    };
  }
  if (indice >= CORTE_REDUTO) {
    return {
      codigo: 'reduto',
      titulo: 'Reduto consolidado',
      texto: `O ${partido} vai ${ix}× melhor aqui do que na cidade ${base}. É base para manter: presença regular e lideranças locais.`,
      positivo: true,
      instavel,
    };
  }
  if (indice <= CORTE_ALHEIO && dAbst >= CORTE_ABSTENCAO_PP) {
    return {
      codigo: 'fraco_desmobilizado',
      titulo: 'Território fraco e desmobilizado',
      texto: `O ${partido} vai abaixo da média aqui (índice ${ix}) e a abstenção está ${abst}. Pouca gente vota e pouca vota no partido: retorno baixo por hora de rua.`,
      positivo: false,
      instavel,
    };
  }
  if (indice <= CORTE_ALHEIO) {
    return {
      codigo: 'alheio',
      titulo: 'Território de outro partido',
      texto: `O ${partido} vai abaixo da média aqui (índice ${ix}). Veja abaixo quem domina a região antes de investir tempo.`,
      positivo: false,
      instavel,
    };
  }
  return {
    codigo: 'disputa',
    titulo: 'Território em disputa',
    texto: `O ${partido} está perto da média da cidade aqui (índice ${ix}). Nenhum lado tem a região garantida.`,
    positivo: true,
    instavel,
  };
}

export type CodigoDiagnostico = 'de_fora' | 'um_passo' | 'bancada' | 'entrada';

export const LIMITE_UM_PASSO = 200;

export function diagnostico(p: {
  partido: string;
  disputou: boolean;
  cadeiras: number;
  votosParaProxima: number | null;
}): { codigo: CodigoDiagnostico; titulo: string } {
  if (!p.disputou) return { codigo: 'entrada', titulo: 'Mapa de entrada' };
  if (p.votosParaProxima !== null && p.votosParaProxima <= LIMITE_UM_PASSO) return { codigo: 'um_passo', titulo: 'A um passo da próxima cadeira' };
  if (p.cadeiras > 0) return { codigo: 'bancada', titulo: 'Partido com bancada' };
  return { codigo: 'de_fora', titulo: 'Ficou de fora' };
}
