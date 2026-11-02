'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { avisar } from '@/lib/avisos';
import { EVENTO_FILA, enviarFila, listar, remover, type Envio } from '@/lib/fila';

/**
 * Mostra quando o aparelho está sem internet e o que ficou guardado para enviar.
 * Envia sozinho quando o sinal volta, ao abrir o app e ao voltar para ele.
 */
export function FilaOffline() {
  const [online, setOnline] = useState(true);
  const [fila, setFila] = useState<Envio[]>([]);
  const [aberta, setAberta] = useState(false);
  const router = useRouter();

  const atualizar = useCallback(() => {
    listar().then(setFila).catch(() => {});
  }, []);

  const sincronizar = useCallback(async () => {
    if (!navigator.onLine) return;
    const n = await enviarFila().catch(() => 0);
    if (n > 0) {
      avisar(n === 1 ? '1 registro guardado foi enviado.' : `${n} registros guardados foram enviados.`);
      router.refresh();
    }
  }, [router]);

  useEffect(() => {
    setOnline(navigator.onLine);
    atualizar();
    sincronizar();
    const on = () => {
      setOnline(true);
      sincronizar();
    };
    const off = () => setOnline(false);
    const visivel = () => document.visibilityState === 'visible' && sincronizar();
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    window.addEventListener(EVENTO_FILA, atualizar);
    document.addEventListener('visibilitychange', visivel);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
      window.removeEventListener(EVENTO_FILA, atualizar);
      document.removeEventListener('visibilitychange', visivel);
    };
  }, [atualizar, sincronizar]);

  const pendentes = fila.filter((e) => !e.erro);
  const recusados = fila.filter((e) => e.erro);
  if (online && fila.length === 0) return null;

  return (
    <div className="aparecer mb-3 rounded-2xl border border-linha bg-superficie text-sm">
      <button type="button" className="flex min-h-11 w-full items-center gap-2 px-3 text-left" onClick={() => setAberta((a) => !a)} aria-expanded={aberta}>
        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${online ? 'bg-forte' : 'bg-alerta'}`} aria-hidden="true" />
        <span className="flex-1">
          {!online && <b>Sem internet. </b>}
          {pendentes.length > 0
            ? `${pendentes.length} ${pendentes.length === 1 ? 'registro guardado' : 'registros guardados'} no celular${online ? ', enviando…' : '. Envia sozinho quando o sinal voltar.'}`
            : !online
              ? 'O que você já abriu continua disponível.'
              : ''}
          {recusados.length > 0 && <span className="text-perigo"> {recusados.length} não aceito{recusados.length > 1 ? 's' : ''}.</span>}
        </span>
        {fila.length > 0 && <span className="text-apagado">{aberta ? 'Fechar' : 'Ver'}</span>}
      </button>
      {aberta && fila.length > 0 && (
        <ul className="border-t border-grade px-3 py-1">
          {fila.map((e) => (
            <li key={e.id} className="flex items-center gap-2 py-1.5">
              <span className="min-w-0 flex-1">
                <span className="block truncate">{e.rotulo}</span>
                <span className={`text-xs ${e.erro ? 'text-perigo' : 'text-apagado'}`}>
                  {e.erro ?? `Guardado às ${new Date(e.criadoEm).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`}
                </span>
              </span>
              <button type="button" className="chip min-h-9" onClick={() => remover(e.id)} aria-label={`Descartar: ${e.rotulo}`}>
                Descartar
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
