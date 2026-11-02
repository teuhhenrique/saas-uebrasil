'use client';

import { useEffect, useState } from 'react';
import { EVENTO_AVISO, type Aviso } from '@/lib/avisos';

/** Aviso flutuante acima da barra de abas, estilo "toast". Some em 3 s; o leitor de tela anuncia. */
export function Avisos() {
  const [aviso, setAviso] = useState<(Aviso & { n: number }) | null>(null);
  useEffect(() => {
    let n = 0;
    let t: ReturnType<typeof setTimeout>;
    const ouvir = (e: Event) => {
      const d = (e as CustomEvent<Aviso>).detail;
      setAviso({ ...d, n: ++n });
      clearTimeout(t);
      t = setTimeout(() => setAviso(null), d.tom === 'offline' ? 4500 : 2800);
    };
    window.addEventListener(EVENTO_AVISO, ouvir);
    return () => window.removeEventListener(EVENTO_AVISO, ouvir);
  }, []);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-4 lg:bottom-6">
      {aviso && (
        <p
          key={aviso.n}
          className={`toast pointer-events-auto max-w-md rounded-2xl px-4 py-3 text-sm font-medium shadow-lg ${
            aviso.tom === 'erro' ? 'bg-perigo text-white' : aviso.tom === 'offline' ? 'bg-frio text-white' : 'bg-tinta text-papel'
          }`}
        >
          {aviso.texto}
        </p>
      )}
    </div>
  );
}
