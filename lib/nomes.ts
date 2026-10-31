// Nomes vindos do TSE chegam em CAIXA ALTA; aqui viram texto legível.
const MINUSCULAS = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'a', 'o']);
const SIGLAS_ESCOLA = /^(E\.?M\.?E\.?F\.?|E\.?E\.?|EMEI|EMEF|ETEC|CEU|DR\.?|PROF\.?|PROFª\.?)$/i;

export function nomeProprio(texto: string): string {
  return texto
    .toLocaleLowerCase('pt-BR')
    .split(/\s+/)
    .filter(Boolean)
    .map((p, i) => (i > 0 && MINUSCULAS.has(p) ? p : p.charAt(0).toLocaleUpperCase('pt-BR') + p.slice(1)))
    .join(' ');
}

export function nomeLocal(texto: string): string {
  return texto
    .split(/\s+/)
    .filter(Boolean)
    .map((p, i) => {
      if (SIGLAS_ESCOLA.test(p) && !/^(DR|PROF)/i.test(p)) return p.toUpperCase();
      const l = p.toLocaleLowerCase('pt-BR');
      if (i > 0 && MINUSCULAS.has(l)) return l;
      return l.charAt(0).toLocaleUpperCase('pt-BR') + l.slice(1);
    })
    .join(' ');
}

const SIGLAS: Record<string, string> = { PCDOB: 'PCdoB' };
export const siglaExibicao = (s: string) => SIGLAS[s.toUpperCase()] ?? s.toUpperCase();
