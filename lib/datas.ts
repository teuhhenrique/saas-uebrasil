// Datas sem fuso, no formato 'AAAA-MM-DD' (o mesmo das colunas `date` do banco).
export function hojeSP(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
}

export function somarDias(d: string, n: number): string {
  const [a, m, dia] = d.split('-').map(Number);
  const t = new Date(Date.UTC(a, m - 1, dia + n));
  return t.toISOString().slice(0, 10);
}

/** Segunda-feira da semana de `d`. */
export function segundaDaSemana(d: string): string {
  const [a, m, dia] = d.split('-').map(Number);
  const dow = new Date(Date.UTC(a, m - 1, dia)).getUTCDay(); // 0 = domingo
  return somarDias(d, dow === 0 ? -6 : 1 - dow);
}

const NOMES = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
export function diaDaSemana(d: string): string {
  const [a, m, dia] = d.split('-').map(Number);
  return NOMES[new Date(Date.UTC(a, m - 1, dia)).getUTCDay()];
}

export const dataValida = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
