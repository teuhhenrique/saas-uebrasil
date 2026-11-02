'use client';

// Fila offline: o que a equipe registra na rua sem sinal fica guardado neste aparelho (IndexedDB)
// e é enviado sozinho quando a internet volta. Só tarefas, status e visitas: nada de dado de eleitor.

export type TipoEnvio = 'visita' | 'tarefa' | 'status';
export type Envio = {
  id: string; // id_cliente: o servidor ignora repetições
  tipo: TipoEnvio;
  orgId: string;
  campos: Record<string, string>;
  rotulo: string; // o que mostrar na tela ("Visita em E.E. Fulano")
  criadoEm: number;
  erro?: string; // o servidor recusou (ex.: sem permissão); fica para a pessoa ver
};

const BANCO = 'mapa-da-chapa';
const LOJA = 'fila';
export const EVENTO_FILA = 'mc:fila';

function abrir(): Promise<IDBDatabase> {
  return new Promise((ok, falha) => {
    const r = indexedDB.open(BANCO, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(LOJA, { keyPath: 'id' });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => falha(r.error);
  });
}

async function comLoja<T>(modo: IDBTransactionMode, fn: (l: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await abrir();
  return new Promise((ok, falha) => {
    const t = db.transaction(LOJA, modo);
    const r = fn(t.objectStore(LOJA));
    t.oncomplete = () => ok(r.result);
    t.onerror = () => falha(t.error);
  });
}

const avisar = () => window.dispatchEvent(new Event(EVENTO_FILA));

export async function guardar(e: Omit<Envio, 'criadoEm'>) {
  await comLoja('readwrite', (l) => l.put({ ...e, criadoEm: Date.now() }));
  avisar();
}

export async function listar(): Promise<Envio[]> {
  if (typeof indexedDB === 'undefined') return [];
  const todos = await comLoja<Envio[]>('readonly', (l) => l.getAll() as IDBRequest<Envio[]>);
  return todos.sort((a, b) => a.criadoEm - b.criadoEm);
}

export async function remover(id: string) {
  await comLoja('readwrite', (l) => l.delete(id));
  avisar();
}

export async function esvaziar() {
  if (typeof indexedDB === 'undefined') return;
  await comLoja('readwrite', (l) => l.clear());
  avisar();
}

/** Falha de rede (sem sinal, servidor fora do ar), em oposição a uma recusa do servidor. */
export function ehFalhaDeRede(e: unknown) {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return true;
  return e instanceof TypeError || (e instanceof Error && /fetch|network|Load failed|conex/i.test(e.message));
}

let enviando: Promise<number> | null = null;

/** Envia o que está na fila, na ordem. Devolve quantos foram aceitos. Para no primeiro sem sinal. */
export function enviarFila(): Promise<number> {
  if (enviando) return enviando;
  enviando = (async () => {
    let aceitos = 0;
    for (const e of await listar()) {
      if (e.erro) continue;
      let r: Response;
      try {
        r = await fetch('/api/fila', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ tipo: e.tipo, orgId: e.orgId, campos: { ...e.campos, id_cliente: e.id } }),
        });
      } catch {
        break; // ainda sem sinal
      }
      if (r.status === 401 || r.status >= 500) break; // sessão vencida ou servidor fora: tenta depois
      const corpo = (await r.json().catch(() => ({}))) as { erro?: string };
      if (r.ok) {
        await remover(e.id);
        aceitos++;
      } else {
        await comLoja('readwrite', (l) => l.put({ ...e, erro: corpo.erro ?? 'Não foi aceito.' }));
        avisar();
      }
    }
    return aceitos;
  })().finally(() => {
    enviando = null;
  });
  return enviando;
}

/** Resposta tátil curta (Android). No iPhone o navegador não permite vibrar; a animação faz o papel. */
export function vibrar(ms = 12) {
  try {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) navigator.vibrate?.(ms);
  } catch {}
}

export function novoId() {
  return crypto.randomUUID();
}
