import type { Metadata, Viewport } from 'next';
import { PRODUTO } from '@/lib/config';
import './globals.css';

export const metadata: Metadata = {
  title: { default: PRODUTO.nome, template: `%s · ${PRODUTO.nome}` },
  description: PRODUTO.slogan,
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
