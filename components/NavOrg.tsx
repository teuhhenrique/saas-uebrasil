'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function NavOrg({ itens }: { itens: { href: string; rotulo: string }[] }) {
  const atual = usePathname();
  return (
    <nav className="-mx-4 overflow-x-auto border-b border-linha px-4" aria-label="Seções da organização">
      <ul className="flex gap-1 whitespace-nowrap">
        {itens.map((i) => {
          const ativo = i.href === atual || (i.href !== itens[0].href && atual.startsWith(i.href));
          return (
            <li key={i.href}>
              <Link
                href={i.href}
                aria-current={ativo ? 'page' : undefined}
                className={`inline-block border-b-2 px-3 py-2.5 text-sm ${
                  ativo ? 'border-forte font-semibold' : 'border-transparent text-apagado hover:text-tinta'
                }`}
              >
                {i.rotulo}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
