// =========================================================
// Portal do Cliente — service worker (app instalável + abre sem internet)
// - Telas do portal: busca na internet primeiro e guarda cópia;
//   sem internet, abre a cópia guardada.
// - Dados (Supabase): NUNCA ficam guardados aqui.
// Ao publicar uma versão nova do portal, mude VERSAO.
// =========================================================
const VERSAO = 'portal-v12';
const ARQUIVOS = [
  'portal.html', 'portal.css', 'portal.js', 'portal-credito.css', 'portal-credito.js', 'config.js', 'portal.webmanifest',
  'icons/portal-192.png', 'icons/portal-512.png', 'icons/portal-maskable-512.png', 'icons/portal-apple-touch.png', 'icons/portal-32.png',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2',
  'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js',
];
const CDN = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];

// aviso da loja (chega mesmo com o app fechado)
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { corpo: e.data ? e.data.text() : '' }; }
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.titulo || '📣 Aviso da marmitaria', {
      body: d.corpo || 'Toque para ver.', tag: d.tag || 'aviso', renotify: true, vibrate: [120, 60, 120],
      icon: 'icons/portal-192.png', badge: 'icons/portal-192.png', data: { url: d.url || './portal.html?tab=avisos' },
    }),
    self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((ws) => ws.forEach((c) => c.postMessage({ tipo: 'push', tag: d.tag }))),
  ]));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './portal.html', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ws) => {
    const w = ws.find((c) => /portal\.html/.test(c.url));
    if (w) return w.focus().then((f) => (f && f.navigate ? f.navigate(url) : f)).catch(() => null);
    return self.clients.openWindow(url);
  }));
});

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSAO)
    .then((c) => Promise.all(ARQUIVOS.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => null))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith('portal-') && k !== VERSAO).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname.endsWith('supabase.co') || url.hostname.endsWith('supabase.in')) return;   // dados: sempre ao vivo
  const cdn = CDN.includes(url.hostname);
  if (url.origin !== self.location.origin && !cdn) return;

  if (cdn) {   // bibliotecas e fontes: cópia guardada na hora, atualiza por trás
    e.respondWith(caches.open(VERSAO).then((c) => c.match(req).then((guardado) => {
      const rede = fetch(req).then((res) => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; })
        .catch(() => guardado);
      return guardado || rede;
    })));
    return;
  }

  // telas e arquivos do portal: internet primeiro, cópia se estiver sem sinal
  e.respondWith(fetch(req).then((res) => {
    if (res.ok) { const cp = res.clone(); caches.open(VERSAO).then((c) => c.put(req.mode === 'navigate' ? 'portal.html' : req, cp)); }
    return res;
  }).catch(() => caches.match(req.mode === 'navigate' ? 'portal.html' : req, { ignoreSearch: true })
    .then((r) => r || Response.error())));
});
