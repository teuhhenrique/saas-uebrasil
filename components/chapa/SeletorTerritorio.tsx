'use client';

import { useEffect, useRef, useState } from 'react';
import { nomeLocal } from '@/lib/nomes';

export function SeletorTerritorio({
  locais,
  secoes,
  inicial = [],
}: {
  locais: { codigo: number; nome: string }[];
  secoes: { id: number; numero: number; local: number }[];
  inicial?: number[];
}) {
  const [sel, setSel] = useState<Set<number>>(new Set(inicial));
  const ref = useRef<HTMLInputElement>(null);
  // limpa junto com o formulário depois de salvar
  useEffect(() => {
    const form = ref.current?.form;
    const limpar = () => setSel(new Set());
    form?.addEventListener('reset', limpar);
    return () => form?.removeEventListener('reset', limpar);
  }, []);
  const alternar = (ids: number[]) => {
    const n = new Set(sel);
    const todos = ids.every((i) => n.has(i));
    ids.forEach((i) => (todos ? n.delete(i) : n.add(i)));
    setSel(n);
  };
  return (
    <fieldset>
      <legend className="rotulo">Território ({sel.size} seções) — toque no local para marcar todas</legend>
      <input ref={ref} type="hidden" name="secoes" value={[...sel].join(',')} />
      <div className="max-h-72 space-y-2 overflow-y-auto rounded border border-linha bg-suave p-2">
        {locais.map((l) => {
          const ids = secoes.filter((s) => s.local === l.codigo);
          if (!ids.length) return null;
          return (
            <div key={l.codigo}>
              <button type="button" className="text-left text-xs font-semibold hover:underline" onClick={() => alternar(ids.map((s) => s.id))}>
                {nomeLocal(l.nome)}
              </button>
              <div className="mt-1 flex flex-wrap gap-1">
                {ids.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={sel.has(s.id)}
                    aria-label={`Seção ${s.numero}`}
                    onClick={() => alternar([s.id])}
                    className={`h-9 min-w-9 rounded border px-1 text-xs tabular-nums ${sel.has(s.id) ? 'border-forte bg-forte text-forte-tinta' : 'border-linha bg-superficie'}`}
                  >
                    {s.numero}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
