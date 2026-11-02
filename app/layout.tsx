import type { Metadata, Viewport } from 'next';
import { RegistrarSW } from '@/components/RegistrarSW';
import { PRODUTO } from '@/lib/config';
import './globals.css';

export const metadata: Metadata = {
  title: { default: PRODUTO.nome, template: `%s · ${PRODUTO.nome}` },
  description: PRODUTO.slogan,
  applicationName: PRODUTO.nome,
  appleWebApp: { capable: true, title: PRODUTO.nome, statusBarStyle: 'default' },
  icons: { icon: '/icone-192.png', apple: '/icone-apple-180.png' },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fdfdfc' },
    { media: '(prefers-color-scheme: dark)', color: '#1d2024' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-dvh antialiased">
        {children}
        <RegistrarSW />
      </body>
    </html>
  );
}
