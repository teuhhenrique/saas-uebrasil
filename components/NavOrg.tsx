'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export type ItemNav = { href: string; rotulo: string; icone: 'hoje' | 'mapa' | 'chapa' | 'tarefas' | 'mais' };

const ICONES: Record<ItemNav['icone'], React.ReactNode> = {
  hoje: <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />,
  mapa: (
    <>
      <path d="M9 4L3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5z" />
      <path d="M9 4v13.5M15 6.5V20" />
    </>
  ),
  chapa: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c1.9.7 3.1 2.5 3.5 5.2" />
    </>
  ),
  tarefas: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
      <path d="M8 12.5l2.8 2.8L16.5 9" />
    </>
  ),
  mais: <path d="M4 6h16M4 12h16M4 18h16" />,
};

export function NavOrg({ itens, base }: { itens: ItemNav[]; base: string }) {
  const caminho = usePathname();
  // A aba tocada acende na hora, antes de a tela nova chegar do servidor.
  const [tocado, setTocado] = useState<string | null>(null);
  useEffect(() => setTocado(null), [caminho]);
  const atual = tocado ?? caminho;
  const ativo = (href: string) => (href === base ? atual === base : atual.startsWith(href));
  // "Mais" também fica marcado nas telas que moram nele.
  const daMais = ['/agenda', '/cadeiras', '/equipe'].some((p) => atual.startsWith(base + p));
  const marcado = (i: ItemNav) => ativo(i.href) || (i.icone === 'mais' && daMais);

  return (
    <>
      <nav aria-label="Seções da organização" className="-mx-4 hidden border-b border-linha px-4 lg:block">
        <ul className="flex gap-1">
          {itens.map((i) => (
            <li key={i.href}>
              <Link
                href={i.href}
                onClick={() => setTocado(i.href)}
                aria-current={marcado(i) ? 'page' : undefined}
                className={`inline-block border-b-2 px-3 py-2.5 text-sm ${marcado(i) ? 'border-forte font-semibold' : 'border-transparent text-apagado hover:text-tinta'}`}
              >
                {i.rotulo}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <nav
        aria-label="Menu principal"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-linha bg-superficie/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
      >
        <ul className="grid" style={{ gridTemplateColumns: `repeat(${itens.length}, minmax(0, 1fr))` }}>
          {itens.map((i) => (
            <li key={i.href}>
              <Link
                href={i.href}
                onClick={() => setTocado(i.href)}
                aria-current={marcado(i) ? 'page' : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-1 text-[11px] ${marcado(i) ? 'font-bold text-forte' : 'text-apagado'}`}
              >
                <svg width="22" height="22" className={`transition-transform duration-200 ${marcado(i) ? 'scale-110' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {ICONES[i.icone]}
                </svg>
                {i.rotulo}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
