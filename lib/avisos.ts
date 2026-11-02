'use client';

export const EVENTO_AVISO = 'mc:aviso';
export type Aviso = { texto: string; tom?: 'ok' | 'offline' | 'erro' };

/** Mostra um aviso curto acima da barra de abas (some sozinho). */
export function avisar(texto: string, tom: Aviso['tom'] = 'ok') {
  window.dispatchEvent(new CustomEvent<Aviso>(EVENTO_AVISO, { detail: { texto, tom } }));
}
