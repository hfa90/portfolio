// Funciona sem internet. O cache guarda só os arquivos do app; seus dados não passam por aqui.
const PREFIX = 'quantoeuquero-';
const VERSION = PREFIX + 'v6';
const SHELL = ['./', './css/app.css', './js/core.js', './js/parse.js', './js/sync.js', './js/config.js', './js/drive.js', './js/app.js', './manifest.webmanifest', './fonts/inter.woff2', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  // Apaga só versões antigas deste app: outros apps do mesmo domínio têm os próprios caches
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIX) && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  // Imagem compartilhada de outro app (comprovante do banco, por exemplo): fica só no aparelho até ser lida
  if (req.method === 'POST' && new URL(req.url).pathname.endsWith('/compartilhar')) {
    return e.respondWith((async () => {
      const f = (await req.formData()).get('imagem');
      if (f && f.size) await (await caches.open('qeq-compartilhado')).put('./imagem', new Response(f, { headers: { 'content-type': f.type } }));
      return Response.redirect('./?acao=imagem', 303);
    })());
  }
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Rede primeiro, para nunca misturar versões; cache quando não há conexão
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const key = req.mode === 'navigate' ? './' : req;
    // O leitor de imagens é grande e não muda: uma vez baixado, vem do cache
    if (req.url.includes('/vendor/')) { const hit = await cache.match(req); if (hit) return hit; }
    const net = fetch(req).then((res) => { if (res.ok) e.waitUntil(cache.put(key, res.clone())); return res; });
    const slow = new Promise((ok) => setTimeout(ok, 4000)); // conexão ruim: não deixa a pessoa esperando
    try {
      const res = await Promise.race([net, slow]);
      return res || (await cache.match(key)) || net;
    } catch (err) {
      const hit = await cache.match(key);
      if (hit) return hit;
      throw err;
    }
  })());
});
