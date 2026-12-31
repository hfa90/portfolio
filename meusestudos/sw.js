// Recebe os avisos de estudo, mesmo com o site fechado. Não guarda páginas: o site continua sempre vindo da internet.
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
