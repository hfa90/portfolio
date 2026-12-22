// Espelhamento entre aparelhos: conexão direta (WebRTC) com criptografia própria por cima.
// O servidor público do PeerJS só apresenta os aparelhos. Ele vê um endereço aleatório, nunca os dados nem a chave.
(function () {
  'use strict';
  const Q = window.QEQ, KEY = 'quantoeuquero:espelho', enc = new TextEncoder(), dec = new TextDecoder();
  const rnd = (n) => crypto.getRandomValues(new Uint8Array(n));
  const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
  const url64 = (b) => Q.b64(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), un64 = (s) => Q.unb64(s.replace(/-/g, '+').replace(/_/g, '/'));
  const cat = (...a) => { const o = new Uint8Array(a.reduce((t, x) => t + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
  const sha = async (...a) => new Uint8Array(await crypto.subtle.digest('SHA-256', cat(...a)));

  function deviceName() {
    const u = navigator.userAgent;
    if (/iPhone/.test(u)) return 'iPhone'; if (/iPad/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1)) return 'iPad'; if (/Android/.test(u)) return /Mobile/.test(u) ? 'Celular Android' : 'Tablet Android';
    return /Windows/.test(u) ? 'Computador Windows' : /Mac/.test(u) ? 'Mac' : 'Computador';
  }
  let L = null; try { const r = JSON.parse(localStorage.getItem(KEY)); if (r && typeof r.secret === 'string' && r.me && r.peers) L = r; } catch { /* sem vínculo */ }
  const saveLink = () => { try { if (L) localStorage.setItem(KEY, JSON.stringify(L)); else localStorage.removeItem(KEY); } catch { /* sem espaço */ } };

  // ---------- envelope cifrado ----------
  async function box(secret) {
    const base = await crypto.subtle.importKey('raw', secret, 'HKDF', false, ['deriveKey']);
    const k = await crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(32), info: enc.encode('quantoeuquero-dados') }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    const squeeze = async (b, S) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new S('deflate-raw'))).arrayBuffer());
    return {
      room: hex(await sha(secret, enc.encode('sala'))).slice(0, 32),
      async seal(o) { let b = enc.encode(JSON.stringify(o)), z = 0; if (window.CompressionStream && b.length > 500) { try { b = await squeeze(b, CompressionStream); z = 1; } catch { /* envia sem compactar */ } } const iv = rnd(12); return cat(iv, new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, cat(new Uint8Array([z]), b)))); },
      async open(d) { d = d instanceof Uint8Array ? d : new Uint8Array(d); if (d.length < 29 || d.length > 3e7) throw new Error('mensagem'); const p = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.slice(0, 12) }, k, d.slice(12))); let b = p.slice(1); if (p[0]) b = await squeeze(b, DecompressionStream); return JSON.parse(dec.decode(b)); },
    };
  }
  const libs = {}; const lib = (f) => libs[f] || (libs[f] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'vendor/espelho/' + f; s.onload = ok; s.onerror = () => { delete libs[f]; no(new Error('carregar')); }; document.head.append(s); }));
  // Liga a conexão a um envelope: mensagem que não abre com a chave derruba a conexão
  function wire(conn, bx, on) {
    let q = Promise.resolve(); const out = { conn, send: (o) => { q = q.then(async () => { const b = await bx.seal(o); if (conn.open) conn.send(b); }).catch(() => {}); return q; } }; let r = Promise.resolve();
    conn.on('data', (d) => { r = r.then(async () => { let m; try { m = await bx.open(d); } catch { conn.close(); return; } await on(m, out); }).catch(() => {}); }); return out;
  }

  // ---------- pareamento por QR ----------
  let pair = null;
  function endPair() { if (pair) { const p = pair; pair = null; clearTimeout(p.t); setTimeout(() => p.peer && p.peer.destroy(), p.done ? 1500 : 0); } }
  const code = async (k, a, b) => String(new DataView((await sha(k, enc.encode('codigo'), un64(a), un64(b))).buffer).getUint32(0) % 10000).padStart(4, '0');
  const parse = (t) => { const m = /#espelhar=([A-Za-z0-9_-]{43})$/.exec(String(t).trim()); return m ? un64(m[1]) : null; };
  // ui: {qr(url), code(codigo, nome, ambosTemDados), wait(), done(nome), fail(motivo)}
  async function start(ui, key) {
    endPair(); const host = !key, me = pair = { ui, host, n: url64(rnd(16)) }; const alive = () => pair === me, fail = (w) => { if (alive()) { endPair(); ui.fail(w); } };
    if (!window.crypto || !crypto.subtle || !window.RTCPeerConnection) return fail('navegador'); key = key || rnd(32);
    try { await lib('peerjs.min.js'); if (host) await lib('qrcode.js'); } catch { return fail('internet'); }
    const bx = await box(key); if (!alive()) return; const id = 'qeqp-' + bx.room, peer = me.peer = host ? new window.Peer(id, { debug: 0 }) : new window.Peer({ debug: 0 });
    const finish = async () => {
      if (!me.mine || !me.theirs || me.fin) return; me.fin = 1;
      if (host) { const secret = L ? L.secret : url64(rnd(32)); await me.w.send({ t: 'elo', secret, drop: me.drop || '' }); me.secret = secret; }
    };
    const adopt = (secret, drop) => {
      stopLink(); const same = L && L.secret === secret; L = { secret, me: { id: me.myId, name: deviceName() }, peers: { ...(same ? L.peers : {}), [me.other.id]: { name: me.other.name, at: 0 } } }; saveLink();
      if (drop === (host ? 'host' : 'join')) api.onDrop(); me.done = 1; ui.done(me.other.name); endPair(); setTimeout(startLink, host ? 0 : 900);
    };
    const on = async (m, w) => {
      if (!alive()) return;
      if (m.t === 'oi' && !me.other && typeof m.n === 'string' && m.n.length === 22) {
        me.w = w; me.other = { id: String(m.id).replace(/[^a-f0-9]/g, '').slice(0, 16), name: String(m.name).slice(0, 40), has: !!m.has };
        if (host) w.send(hello()); const c = host ? await code(key, me.n, m.n) : await code(key, m.n, me.n); if (alive()) { clearTimeout(me.t); ui.code(c, me.other.name, me.other.has && api.hasData()); }
      } else if (m.t === 'sim' && me.other) { me.theirs = 1; finish(); }
      else if (m.t === 'nao') fail('recusado');
      else if (m.t === 'elo' && !host && me.mine && /^[A-Za-z0-9_-]{43}$/.test(m.secret)) { await w.send({ t: 'certo' }); adopt(m.secret, m.drop); }
      else if (m.t === 'certo' && host && me.secret) adopt(me.secret, me.drop);
    };
    me.myId = L ? L.me.id : hex(rnd(8)); const hello = () => ({ t: 'oi', n: me.n, id: me.myId, name: deviceName(), has: api.hasData() });
    peer.on('error', (e) => { if (e.type === 'peer-unavailable') fail('expirou'); else if (/network|server|socket/.test(e.type)) fail('internet'); else if (e.type === 'browser-incompatible') fail('navegador'); else if (!me.other) fail('conexao'); });
    peer.on('open', () => {
      if (!alive()) return;
      if (host) { ui.qr(new URL('.', document.baseURI).href + '#espelhar=' + url64(key)); me.t = setTimeout(() => fail('expirou'), 300000); }
      else { const c = peer.connect(id, { reliable: true, serialization: 'binary' }), w = wire(c, bx, on); c.on('open', () => w.send(hello())); c.on('close', () => { if (!me.done) fail('caiu'); }); me.t = setTimeout(() => fail('conexao'), 25000); }
    });
    if (host) peer.on('connection', (c) => { if (me.taken) return c.close(); wire(c, bx, async (m, w) => { if (me.taken && me.taken !== c) return c.close(); me.taken = c; await on(m, w); }); c.on('close', () => { if (me.taken === c && !me.done) fail('caiu'); }); });
    me.yes = (drop) => { me.mine = 1; if (host) me.drop = drop; ui.wait(); me.w.send({ t: 'sim' }); finish(); };
    me.no = () => { if (me.w) me.w.send({ t: 'nao' }).then(() => { if (alive()) endPair(); }); else endPair(); };
  }

  // ---------- vínculo permanente ----------
  let link = null, st = 'off', retry = 0, timer = 0;
  const set = (s) => { if (st !== s) { st = s; api.onStatus(); } };
  function stopLink() { clearTimeout(timer); if (link) { const l = link; link = null; if (l.peer) l.peer.destroy(); } set('off'); }
  function again(ms) { clearTimeout(timer); if (link) { const l = link; link = null; if (l.peer) l.peer.destroy(); } set(navigator.onLine ? 'busca' : 'off'); timer = setTimeout(startLink, ms + Math.random() * 1500); }
  async function startLink() {
    clearTimeout(timer); if (!L || link || api.blocked()) return; if (!navigator.onLine) return set('off');
    const me = link = { ws: new Set() }, alive = () => link === me; set('busca');
    try { await lib('peerjs.min.js'); } catch { if (alive()) again(15000); return; }
    const bx = await box(un64(L.secret)); if (!alive()) return; const id = 'qeq-' + bx.room;
    const attach = (c) => {
      const w = wire(c, bx, on); const up = () => { me.ws.add(w); retry = 0; w.send({ t: 'ola', id: L.me.id, name: L.me.name }); push(w); };
      if (c.open) up(); else c.on('open', () => { if (alive()) up(); });
      c.on('close', () => { me.ws.delete(w); if (!alive()) return; if (!me.host) again(1000); else if (!live().length) set('busca'); });
    };
    const on = async (m, w) => {
      if (!alive() || !L) return; const pid = String(m.id || '').replace(/[^a-f0-9]/g, '').slice(0, 16); if (!pid || pid === L.me.id) return;
      w.pid = pid; w.seen = Date.now(); const p = L.peers[pid] = L.peers[pid] || { name: '', at: 0 }; if (m.name) p.name = String(m.name).slice(0, 40); set('on');
      if (m.t === 'estado') {
        const other = m.s && Q.clean(m.s); let mine = api.get();
        if (other) { const before = await Q.digest(mine), j = mine.ready ? Q.merge(mine, other) : Q.merge(Q.empty(), other), d = await Q.digest(j); mine = api.get(); if (d !== before) { const j2 = mine.ready ? Q.merge(mine, other) : j; api.apply(j2, p.name); for (const x of me.ws) if (x !== w) push(x); } }
        const now = api.get(); if (!now.ready) return; const d = await Q.digest(now); if (d === m.d) { ok(p, now); w.send({ t: 'ok', id: L.me.id, d }); } else push(w);
      } else if (m.t === 'ok') { const now = api.get(); if (await Q.digest(now) === m.d) ok(p, now); }
    };
    const ok = (p, s) => { p.at = Math.max(Date.now(), Q.newest(s)); saveLink(); api.onStatus(); };
    const join = () => {
      const peer = me.peer = new window.Peer({ debug: 0 }); let up = false;
      peer.on('open', () => { if (!alive()) return; const c = peer.connect(id, { reliable: true, serialization: 'binary' }); attach(c); c.on('open', () => { up = true; }); setTimeout(() => { if (alive() && !up) again(2000); }, 15000); });
      peer.on('error', (e) => { if (alive() && !up) again(e.type === 'peer-unavailable' ? 1500 : Math.min(60000, 4000 * ++retry)); });
    };
    // o primeiro que chega ocupa o endereço; os outros se conectam a ele
    const peer = me.peer = new window.Peer(id, { debug: 0 });
    peer.on('open', () => { me.host = true; }); peer.on('connection', attach);
    peer.on('disconnected', () => { if (alive() && me.host) setTimeout(() => { if (alive() && !peer.destroyed) try { peer.reconnect(); } catch { again(3000); } }, 2000); });
    peer.on('error', (e) => { if (!alive() || me.peer !== peer) return; if (e.type === 'unavailable-id') { peer.destroy(); join(); } else if (!me.ws.size && e.type !== 'peer-unavailable') again(Math.min(60000, 4000 * ++retry)); });
  }
  const live = () => (link ? [...link.ws].filter((w) => w.conn.open) : []);
  async function push(w) { const s = api.get(); if (!s.ready) return w.send({ t: 'estado', id: L.me.id, name: L.me.name, d: '', s: null }); const d = await Q.digest(s); if (w.last === d && Date.now() - w.lastAt < 4000) return; w.last = d; w.lastAt = Date.now(); w.send({ t: 'estado', id: L.me.id, name: L.me.name, d, s: Q.shared(s) }); }
  let deb = 0;
  addEventListener('online', () => { if (L) { stopLink(); startLink(); } }); addEventListener('offline', () => { if (L) stopLink(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && L && st !== 'on') { stopLink(); startLink(); } });

  const api = window.QEQSync = {
    get: null, apply: null, blocked: null, hasData: null, onDrop: null, onStatus: () => {},
    lib, parse, deviceName, pairStart: (ui, key) => start(ui, key).catch(() => { endPair(); ui.fail('conexao'); }), pairYes: (d) => pair && pair.yes(d), pairNo: () => pair && pair.no(), pairEnd: endPair, pairing: () => !!pair,
    start: startLink, retry() { stopLink(); startLink(); }, changed() { if (!L) return; clearTimeout(deb); deb = setTimeout(() => live().forEach(push), 350); },
    linked: () => !!L, state: () => st, peers: () => (L ? Object.entries(L.peers).map(([id, p]) => ({ id, ...p, on: live().some((w) => w.pid === id) })) : []),
    unlink() { stopLink(); L = null; saveLink(); api.onStatus(); },
  };
})();
