'use client';

import { useEffect } from 'react';

/** Liga o service worker (telas e mapa guardados no aparelho). Só em produção, para não atrapalhar o desenvolvimento. */
export function RegistrarSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
  }, []);
  return null;
}

/** Pede ao service worker para guardar as abas principais desta organização, para abrirem sem internet. */
export function AquecerAbas({ urls }: { urls: string[] }) {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    const t = setTimeout(() => {
      navigator.serviceWorker.ready.then((r) => r.active?.postMessage({ tipo: 'aquecer', urls })).catch(() => {});
    }, 2500); // depois que a tela atual terminou de carregar
    return () => clearTimeout(t);
  }, [urls]);
  return null;
}
