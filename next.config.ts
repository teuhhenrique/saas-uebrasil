import type { NextConfig } from 'next';

const config: NextConfig = {
  serverExternalPackages: ['pg'],
  // A rota de carga lê o SQL da cidade em tempo de execução.
  outputFileTracingIncludes: { '/api/admin/carregar-cidade': ['./db/seed/**', './db/geo/**'] },
  poweredByHeader: false,
  experimental: {
    // Telas já abertas ficam 30 s na memória do navegador: ir e voltar entre abas é instantâneo.
    // Depois de gravar algo, o servidor manda atualizar (revalidatePath), então nada fica velho.
    staleTimes: { dynamic: 30, static: 300 },
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
      {
        // O service worker precisa ser conferido a cada abertura para as atualizações chegarem.
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
          { key: 'Content-Type', value: 'application/javascript; charset=utf-8' },
        ],
      },
      {
        source: '/:arquivo(icone-.*\\.png)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }],
      },
    ];
  },
};

export default config;
