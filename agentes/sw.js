// Abre rápido e funciona como aplicativo. Conversas e dados nunca ficam guardados aqui.
const CACHE = 'agentes-1';
// O endereço é dividido com outros apps do site: só mexe no que é deste.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('agentes-') && n !== CACHE).map((n) => caches.delete(n)))).then(() => clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/') || e.request.headers.has('range')) return;
  const pesado = /\/(personagens|vozes)\//.test(u.pathname);
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const guardado = await c.match(e.request);
    if (pesado && guardado) return guardado;
    try {
      const r = await fetch(e.request);
      if (r.status === 200) c.put(e.request, r.clone());
      return r;
    } catch (x) { if (guardado) return guardado; throw x; }
  })());
});
