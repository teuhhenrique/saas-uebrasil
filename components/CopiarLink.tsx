'use client';

import { useState } from 'react';

export function CopiarLink({ caminho }: { caminho: string }) {
  const [copiado, setCopiado] = useState(false);
  return (
    <button
      type="button"
      className="botao-secundario"
      onClick={async () => {
        const url = `${window.location.origin}${caminho}`;
        try {
          await navigator.clipboard.writeText(url);
          setCopiado(true);
          setTimeout(() => setCopiado(false), 2000);
        } catch {
          window.prompt('Copie o link do convite:', url);
        }
      }}
    >
      {copiado ? 'Link copiado' : 'Copiar link'}
    </button>
  );
}
