/* Mapa da Chapa — service worker.
 * Guarda no aparelho as telas já abertas, os arquivos do app e o mapa de ruas, para o app abrir rápido
 * e continuar útil sem sinal na rua. Nada de dado de eleitor: só o que a própria pessoa já vê no app.
 * Ao sair da conta, apaga tudo o que guardou (telas, mapa e a fila de envios).
 */
const VERSAO = 'v1';
const ESTATICO = `mc-estatico-${VERSAO}`;
const TELAS = `mc-telas-${VERSAO}`;
const DADOS = `mc-dados-${VERSAO}`;
const NOSSOS = [ESTATICO, TELAS, DADOS];
const ESPERA_REDE_MS = 3500;

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(ESTATICO).then((c) => c.addAll(['/offline', '/icone-192.png'])).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('mc-') && !NOSSOS.includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function limparTudo() {
  await Promise.all([TELAS, DADOS].map((k) => caches.delete(k)));
  await new Promise((ok) => {
    const r = indexedDB.deleteDatabase('mapa-da-chapa');
    r.onsuccess = r.onerror = r.onblocked = () => ok();
  });
}

const ehTela = (url) => url.pathname === '/inicio' || url.pathname.startsWith('/org/');
const guardavel = (r) => r && r.ok && r.type === 'basic' && !r.redirected;

async function limitar(nome, max) {
  const c = await caches.open(nome);
  const ks = await c.keys();
  for (let i = 0; i < ks.length - max; i++) await c.delete(ks[i]);
}

async function primeiroCache(req) {
  const salvo = await caches.match(req);
  if (salvo) return salvo;
  const r = await fetch(req);
  if (guardavel(r)) {
    const c = await caches.open(ESTATICO);
    await c.put(req, r.clone());
    limitar(ESTATICO, 400);
  }
  return r;
}

/** Mostra o guardado na hora e atualiza por trás (mapa de ruas: muda raramente). */
async function guardadoEAtualiza(e) {
  const c = await caches.open(DADOS);
  const salvo = await c.match(e.request);
  const rede = fetch(e.request)
    .then((r) => {
      if (guardavel(r)) c.put(e.request, r.clone());
      return r;
    })
    .catch(() => null);
  if (salvo) {
    e.waitUntil(rede);
    return salvo;
  }
  return (await rede) || new Response(JSON.stringify({ erro: 'sem internet' }), { status: 503, headers: { 'content-type': 'application/json' } });
}

/** Telas: tenta a rede (dado fresco); se demorar ou cair, usa a última versão guardada. */
async function redePrimeiro(e, url) {
  const c = await caches.open(TELAS);
  const chave = url.pathname + url.search;
  const rede = fetch(e.request).then((r) => {
    if (guardavel(r)) c.put(chave, r.clone());
    return r;
  });
  e.waitUntil(rede.catch(() => {}));
  const tempo = new Promise((ok) => setTimeout(() => ok(null), ESPERA_REDE_MS));
  try {
    const r = await Promise.race([rede, tempo]);
    if (r) return r;
  } catch {}
  const salvo = (await c.match(chave)) || (await c.match(url.pathname, { ignoreSearch: true }));
  if (salvo) return salvo;
  try {
    return await rede;
  } catch {
    return (await caches.match('/offline')) || Response.error();
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.method === 'POST' && url.pathname === '/sair') {
    e.respondWith(limparTudo().then(() => fetch(req)));
    return;
  }
  if (req.method !== 'GET') return;

  if (url.pathname.startsWith('/_next/static/') || /^\/icone-|^\/manifest\.webmanifest$/.test(url.pathname)) {
    e.respondWith(primeiroCache(req));
    return;
  }
  if (url.pathname.startsWith('/api/geo/')) {
    e.respondWith(guardadoEAtualiza(e));
    return;
  }
  if (url.pathname.startsWith('/api/')) return;

  // Navegação dentro do app (dados do servidor em formato RSC): só rede. Se falhar, o Next abre a
  // página inteira, que cai no caso abaixo e usa a versão guardada.
  if (req.headers.get('RSC') === '1' || url.searchParams.has('_rsc')) return;

  if (req.mode === 'navigate') {
    if (ehTela(url)) e.respondWith(redePrimeiro(e, url));
    else e.respondWith(fetch(req).catch(() => caches.match('/offline').then((r) => r || Response.error())));
  }
});

/** "Aquecer": guarda as abas principais (e os arquivos de que elas precisam) para abrirem sem internet. */
self.addEventListener('message', (e) => {
  const d = e.data || {};
  if (d.tipo !== 'aquecer' || !Array.isArray(d.urls)) return;
  e.waitUntil(
    (async () => {
      const telas = await caches.open(TELAS);
      const estatico = await caches.open(ESTATICO);
      for (const u of d.urls.slice(0, 8)) {
        const url = new URL(u, self.location.origin);
        if (url.origin !== self.location.origin || !ehTela(url)) continue;
        try {
          const r = await fetch(url, { credentials: 'same-origin' });
          if (!guardavel(r)) continue;
          const html = await r.clone().text();
          await telas.put(url.pathname + url.search, r);
          const arquivos = new Set(html.match(/\/_next\/static\/[^"'\s)\\]+/g) || []);
          for (const a of arquivos) {
            if (!(await estatico.match(a))) {
              const ra = await fetch(a).catch(() => null);
              if (guardavel(ra)) await estatico.put(a, ra);
            }
          }
        } catch {}
      }
    })(),
  );
});
