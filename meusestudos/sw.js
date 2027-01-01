// Recebe os avisos de estudo, mesmo com o site fechado. E guarda o site de quem entrou na conta, para ele abrir sem internet.
// A internet vem sempre primeiro: a cópia só entra quando a conexão falha ou demora. Quem cria e apaga este espaço é o offline.js.
const SITE = 'meus-estudos-site', FORA = /^(apostilas\/pdf|baixar|baixados|editais|android|divulgacao|testes)\//, FIXOS = /^https:\/\/(fonts\.(googleapis|gstatic)\.com\/|cdn\.jsdelivr\.net\/npm\/pdfjs-dist@)/;
const ESPERA = 6000; let lento = 0;      // com sinal ruim, a página toda sai da cópia por um minuto, para não misturar versões
async function doSite(req, chave, fixo, ev) {
  if (!await caches.has(SITE)) return fetch(req);
  const c = await caches.open(SITE), tem = () => c.match(chave, { ignoreVary: true });
  if (fixo || Date.now() - lento < 60000) { const r = await tem(); if (r) return r; }
  const rede = (fixo ? fetch(chave, { mode: 'cors', credentials: 'omit' }) : fetch(req)).then(r => {
    if (r.status === 200 && !r.redirected) { const k = r.clone(); ev.waitUntil(caches.has(SITE).then(s => s && c.put(chave, k)).catch(() => {})); } return r;
  });
  try {
    const r = await Promise.race([rede, new Promise(ok => setTimeout(ok, ESPERA))]);
    if (!r) { rede.catch(() => {}); const g = await tem(); if (!g) return await rede; if (req.mode === 'navigate') lento = Date.now(); return g; }
    return r.status >= 500 ? await tem() || r : r;
  } catch (x) { const r = await tem(); if (r) return r; throw x; }
}
addEventListener('fetch', ev => {
  const q = ev.request, u = new URL(q.url), base = new URL(registration.scope); if (q.method !== 'GET' || q.headers.has('range')) return;
  if (FIXOS.test(q.url)) return ev.respondWith(doSite(q, q.url, true, ev));
  if (u.origin !== base.origin || !u.pathname.startsWith(base.pathname)) return;
  const cam = u.pathname.slice(base.pathname.length); if (FORA.test(cam) || cam === 'sw.js') return;
  u.search = u.hash = ''; ev.respondWith(doSite(q, u.href, false, ev));
});
const RESP = 'https://prymfwgsbhoniyqvzpqh.supabase.co/rest/v1/rpc/estudos_aviso_responder';
const FALAS = [
  ['Os avisos estão funcionando', 'É assim que seu guaraná vai te chamar.'],
  ['Seu guaraná abriu o olho', 'Chegou a sua hora. Bora estudar?'],
  ['Ele continua te olhando…', 'Já se passaram 3 minutos.'],
  ['Agora são três te encarando', 'O cronograma de hoje está esperando.'],
  ['Só 10 minutinhos já contam', 'Abra um assunto curto e comece por ele.'],
  ['Tudo bem, ele foi cochilar', 'Este é o último aviso de hoje. Se der tempo, ainda dá para estudar.']
];
addEventListener('install', () => skipWaiting());
addEventListener('activate', ev => ev.waitUntil(clients.claim()));
addEventListener('push', ev => {
  let d = {}; try { d = ev.data.json(); } catch { /* aviso sem conteúdo */ }
  const n = FALAS[d.n] ? d.n : 1;
  // O Chrome mostra só dois botões. Para estudar, basta tocar no próprio aviso.
  const botoes = n && n < 5 && d.f ? [{ action: 'depois', title: 'Daqui a 30 min' }, { action: 'nao', title: 'Hoje não' }] : [];
  ev.waitUntil(registration.showNotification(FALAS[n][0], { body: FALAS[n][1], icon: `avisos/${n || 1}.png`, badge: 'avisos/selo.png', tag: 'estudo', renotify: true, lang: 'pt-BR', vibrate: [120, 80, 120], data: { n, f: d.f || '' }, actions: botoes }));
});
const responder = (f, acao) => fetch(RESP, { method: 'POST', headers: { apikey: new URL(location).searchParams.get('k'), 'Content-Type': 'application/json' }, body: JSON.stringify({ p_ficha: f, p_acao: acao }) });
addEventListener('notificationclick', ev => {
  const { n, f } = ev.notification.data || {}; ev.notification.close();
  if (ev.action === 'depois' || ev.action === 'nao') return ev.waitUntil(responder(f, ev.action).catch(() => {}));
  // Sem botões no aviso (iPhone, por exemplo), as opções aparecem dentro do site.
  const perguntar = f && n < 5 && !(self.Notification?.maxActions >= 2) ? f : '';
  ev.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    const j = l.find(c => c.url.startsWith(registration.scope));
    if (j) { j.postMessage({ aviso: perguntar }); return j.focus(); }
    return clients.openWindow(registration.scope + (perguntar ? '?aviso=' + perguntar : ''));
  }));
});
