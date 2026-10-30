// Formatação no padrão brasileiro.
const fmtData = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo' });
const fmtDataHora = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' });

export const dataBR = (d: Date | string) => {
  if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)) {
    const [a, m, dia] = d.split('-');
    return `${dia}/${m}/${a}`;
  }
  return fmtData.format(typeof d === 'string' ? new Date(d) : d);
};
export const dataHoraBR = (d: Date | string) => fmtDataHora.format(typeof d === 'string' ? new Date(d) : d);
export const inteiro = (n: number) => Math.round(n).toLocaleString('pt-BR');
export const decimal = (n: number, casas = 1) =>
  n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
export const pct = (n: number, casas = 1) => `${decimal(n, casas)}%`;
export const reais = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
