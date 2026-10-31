'use client';

import { useState } from 'react';

export function CopiarLink({ caminho, textoWhatsApp }: { caminho: string; textoWhatsApp?: string }) {
  const [copiado, setCopiado] = useState(false);
  const whatsapp = textoWhatsApp ? (
    <button
      type="button"
      className="botao"
      onClick={() => {
        const url = `${window.location.origin}${caminho}`;
        window.open(`https://wa.me/?text=${encodeURIComponent(`${textoWhatsApp} ${url}`)}`, '_blank', 'noopener');
      }}
    >
      Enviar pelo WhatsApp
    </button>
  ) : null;
  return (
    <>
    {whatsapp}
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
    </>
  );
}
