// Service worker: abre o app sem internet e recebe notificações push
const CACHE = 'navalha-v2'

self.addEventListener('install', (e) => {
  self.skipWaiting()
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', './index.html', './icon.svg', './apple-touch-icon.png', './icon-192.png', './manifest.webmanifest']).catch(() => {})))
})
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k)
  await self.clients.claim()
})()))

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return // Supabase e outros: sempre pela rede (o app guarda os dados)
  if (req.mode === 'navigate') {
    // página: tenta a rede (versão mais nova) e cai para a cópia salva
    event.respondWith(fetch(req).then((res) => {
      const copy = res.clone(); caches.open(CACHE).then((c) => c.put('./index.html', copy)); return res
    }).catch(() => caches.match('./index.html').then((r) => r || caches.match('./'))))
    return
  }
  if (/\/assets\/|\.(svg|png|woff2?|webmanifest)$/.test(url.pathname)) {
    // arquivos com hash no nome nunca mudam: usa a cópia salva primeiro
    event.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)) }
      return res
    })))
  }
})

self.addEventListener('push', (event) => {
  let data = {}
  try { data = event.data ? event.data.json() : {} } catch { data = { title: 'Navalha & Co.', body: event.data?.text() } }
  event.waitUntil(self.registration.showNotification(data.title || 'Navalha & Co.', {
    body: data.body || '',
    icon: './icon.svg',
    badge: './icon.svg',
    tag: data.tag,
    data: { url: data.url || '#/' },
  }))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const target = new URL(self.registration.scope + (event.notification.data?.url || '#/')).href
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    for (const c of all) {
      if (c.url.startsWith(self.registration.scope)) { await c.focus(); c.navigate(target); return }
    }
    await self.clients.openWindow(target)
  })())
})
