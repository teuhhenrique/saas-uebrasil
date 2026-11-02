import type { MetadataRoute } from 'next';
import { PRODUTO } from '@/lib/config';

// Permite instalar o app na tela inicial do celular (abre em tela cheia, sem a barra do navegador).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: PRODUTO.nome,
    short_name: PRODUTO.nome,
    description: PRODUTO.slogan,
    lang: 'pt-BR',
    start_url: '/inicio',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#e9ece8',
    theme_color: '#15663f',
    icons: [
      { src: '/icone-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icone-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icone-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
