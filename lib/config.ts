// Nome provisório: troque aqui e o app inteiro acompanha.
export const PRODUTO = {
  nome: 'Mapa da Chapa',
  slogan: 'A cidade inteira mapeada, seção por seção, desde o primeiro dia.',
};

export type ModoAuth = 'local' | 'supabase';

export function modoAuth(): ModoAuth {
  const m = process.env.AUTH_MODE;
  if (m === 'supabase' || m === 'local') return m;
  return process.env.NEXT_PUBLIC_SUPABASE_URL ? 'supabase' : 'local';
}
