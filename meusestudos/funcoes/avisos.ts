// Função "avisos" do Supabase. POST, só do banco: entrega os avisos nos aparelhos (Web Push). GET: devolve o horário como arquivo de calendário.
// Publique com "Verify JWT" desligado: quem protege o POST é o segredo guardado no banco.
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const de64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const txt = s => new TextEncoder().encode(s);
const junta = (...l) => { const r = new Uint8Array(l.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of l) { r.set(x, i); i += x.length; } return r; };
const CURVA = { name: 'ECDH', namedCurve: 'P-256' };
async function hkdf(sal, ikm, info, n) {
  const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: sal, info }, k, n * 8));
}
// Cifra o texto só para aquele aparelho (RFC 8291). O par e o sal entram de fora apenas no teste.
export async function cifrar(texto, p256dh, auth, par, sal = crypto.getRandomValues(new Uint8Array(16))) {
  par ||= await crypto.subtle.generateKey(CURVA, true, ['deriveBits']);
  const dele = de64(p256dh), minha = new Uint8Array(await crypto.subtle.exportKey('raw', par.publicKey));
  const comum = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', dele, CURVA, false, []) }, par.privateKey, 256));
  const ikm = await hkdf(de64(auth), comum, junta(txt('WebPush: info\0'), dele, minha), 32);
  const k = await crypto.subtle.importKey('raw', await hkdf(sal, ikm, txt('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt']);
  const iv = await hkdf(sal, ikm, txt('Content-Encoding: nonce\0'), 12);
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, junta(txt(texto), new Uint8Array([2]))));
  return junta(sal, new Uint8Array([0, 0, 16, 0, 65]), minha, c);
}
export async function assinar(destino, chaves) {
  const k = await crypto.subtle.importKey('jwk', chaves.privada, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const p = b64(txt('{"typ":"JWT","alg":"ES256"}')) + '.' + b64(txt(JSON.stringify({ aud: new URL(destino).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: 'https://haydenfernandes.com.br/meusestudos/' })));
  return `vapid t=${p}.${b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, txt(p)))}, k=${chaves.publica}`;
}
async function banco(f, corpo) {
  const velha = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'), k = velha || JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')).default;
  const r = await fetch(`${Deno.env.get('SUPABASE_URL')}/rest/v1/rpc/${f}`, { method: 'POST', headers: { apikey: k, ...(k.startsWith('sb_') ? {} : { Authorization: 'Bearer ' + k }), 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
  if (!r.ok) throw new Error(`${f}: ${r.status}`); const t = await r.text(); return t ? JSON.parse(t) : null;
}
async function chavesDe(segredo) {
  const c = await banco('estudos_avisos_abrir', { p_segredo: segredo }); if (!c || c.publica) return c;
  const par = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']), { kty, crv, x, y, d } = await crypto.subtle.exportKey('jwk', par.privateKey);
  return banco('estudos_avisos_abrir', { p_segredo: segredo, p_publica: b64(await crypto.subtle.exportKey('raw', par.publicKey)), p_privada: { kty, crv, x, y, d } });
}
async function entregar(x, auts, chaves) {
  const o = new URL(x.e).origin; auts[o] ||= assinar(x.e, chaves);
  const r = await fetch(x.e, { method: 'POST', signal: AbortSignal.timeout(10000), headers: { Authorization: await auts[o], 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: x.n === 5 ? '1800' : '170', Urgency: 'high', Topic: 'estudo' }, body: await cifrar(JSON.stringify({ n: x.n, f: x.f }), x.p, x.a) });
  await r.body?.cancel(); return r.status;
}
// Hora "solta", sem fuso: o calendário usa a do próprio aparelho.
export function calendario(q) {
  const DIA = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'], dias = (q.get('dias') || '').split(','), hora = q.get('hora') || '', ini = q.get('ini') || '';
  if (dias.length > 7 || !dias.every(d => /^[0-6]$/.test(d)) || !/^([01]\d|2[0-3])[0-5]\d$/.test(hora) || !/^20\d\d(0[1-9]|1[0-2])([0-2]\d|3[01])$/.test(ini)) return null;
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Meus estudos//Horario//PT', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT', 'UID:horario@haydenfernandes.com.br', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''),
    `DTSTART:${ini}T${hora}00`, 'DURATION:PT1H', 'RRULE:FREQ=WEEKLY;BYDAY=' + [...new Set(dias)].map(d => DIA[d]).join(','), 'SUMMARY:Hora de estudar', 'DESCRIPTION:Seu guaraná está esperando: https://haydenfernandes.com.br/meusestudos/',
    'URL:https://haydenfernandes.com.br/meusestudos/', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Hora de estudar', 'TRIGGER:PT0S', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}
export async function atender(req) {
  if (req.method === 'GET') {
    const c = calendario(new URL(req.url).searchParams); if (!c) return new Response('Horário inválido', { status: 400 });
    return new Response(c, { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': 'inline; filename="meus-estudos.ics"' } });
  }
  const s = req.headers.get('x-segredo'); if (req.method !== 'POST' || !s) return new Response('Não autorizado', { status: 401 });
  const chaves = await chavesDe(s); if (!chaves) return new Response('Não autorizado', { status: 401 });
  const { lista } = await req.json(), auts = {}, res = await Promise.all(lista.map(x => entregar(x, auts, chaves).catch(() => 0)));
  const mortos = lista.filter((_, i) => res[i] === 404 || res[i] === 410).map(x => x.e);
  if (mortos.length) await banco('estudos_avisos_mortos', { p_lista: mortos });
  return Response.json({ status: res });
}
if (globalThis.Deno) Deno.serve(r => atender(r).catch(x => { console.error(String(x)); return new Response('erro', { status: 500 }); }));
