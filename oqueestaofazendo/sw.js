// Service worker: deixa o site instalável e abre a "casca" mesmo com internet ruim.
// Dados (APIs e Supabase) sempre vêm da rede; só arquivos do próprio site ficam em cache.
const CACHE = 'oqef-v18';
const SHELL = ['./', 'index.html', 'assets/css/style.css', 'assets/js/app.js', 'assets/js/config.js', 'assets/img/icon.svg', 'assets/img/logo.svg', 'manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/s/') || u.pathname.includes('/dados/')) return;
  // rede primeiro (para sempre pegar a versão nova), cache como reserva
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
