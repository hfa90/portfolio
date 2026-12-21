// Regras do app, sem tela: contas, datas, validação e backup. Valores sempre em centavos.
(function (root) {
  'use strict';
  const DAY = 864e5;
  const COLORS = ['tartaruga', 'garca', 'arara', 'mico', 'onca', 'garoupa', 'beijaflor', 'lobo'];
  const KINDS = {
    emergencia: 'Emergência', viagem: 'Viagem', compra: 'Comprar algo', divida: 'Quitar dívida', outra: 'Outra',
  };
  const CATS = { comida: 'Comida', transporte: 'Transporte', casa: 'Casa e contas', compras: 'Compras', lazer: 'Lazer', saude: 'Saúde', outros: 'Outros' };
  const MOTIVES = { precisei: 'Eu precisava', valeu: 'Eu queria e valeu', impulso: 'Foi impulso' };
  const FEELS = { cansaco: 'Cansaço', tedio: 'Tédio', ansiedade: 'Ansiedade', fome: 'Fome', festa: 'Comemoração', pressao: 'Pressão de alguém' };

  const pad = (n) => String(n).padStart(2, '0');
  const dayKey = (d) => { d = new Date(d); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const fromKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const addDays = (k, n) => { const d = fromKey(k); d.setDate(d.getDate() + n); return dayKey(d); };
  const diffDays = (a, b) => Math.round((fromKey(b) - fromKey(a)) / DAY);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  function empty() {
    return { v: 1, ready: false, demo: false, profile: { name: '', income: 0, hours: 0, living: 0, rate: 10 }, main: '', goals: [], moves: [], wishes: [], plans: {}, theme: 'auto', lastBackup: 0, changes: 0 };
  }

  // "1.250,90", "1250.9", "R$ 50" -> centavos. Inválido vira 0.
  function parseMoney(s) {
    s = String(s || '').replace(/[^\d.,]/g, '');
    if (!s) return 0;
    if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    const n = Math.round(parseFloat(s) * 100);
    return Number.isFinite(n) && n > 0 && n <= 1e12 ? n : 0;
  }
  const nf2 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const nf0 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
  const num = (c) => (c % 100 === 0 ? nf0 : nf2).format(c / 100);
  const money = (c) => (c < 0 ? '-' : '') + 'R$\u00a0' + num(Math.abs(c));

  const sum = (a, f) => a.reduce((t, x) => t + f(x), 0);
  const signed = (m) => (m.type === 'save' ? m.amount : m.type === 'take' ? -m.amount : 0);
  const saved = (s, id) => sum(s.moves.filter((m) => m.goalId === id), signed);
  const active = (s) => s.goals.filter((g) => !g.archived);
  const mainGoal = (s) => active(s).find((g) => g.id === s.main) || active(s)[0] || null;

  // Média por dia do que entrou na meta nos últimos 30 dias (mínimo de 7 dias, para um depósito isolado não iludir)
  function pace(s, g, today) {
    const from = addDays(today, -29);
    const ms = s.moves.filter((m) => m.goalId === g.id && m.day >= from && m.day <= today);
    const net = sum(ms, signed);
    if (net <= 0) return 0;
    const first = s.moves.filter((m) => m.goalId === g.id).reduce((a, m) => (m.day < a ? m.day : a), today);
    return net / Math.min(30, Math.max(7, diffDays(first, today) + 1));
  }
  function goalInfo(s, g, today) {
    const have = saved(s, g.id), left = Math.max(0, g.target - have);
    const p = pace(s, g, today);
    const daysLeft = g.deadline ? diffDays(today, g.deadline) : null;
    const need = left && daysLeft !== null && daysLeft > 0 ? left / daysLeft : 0;
    const eta = left && p > 0 && left / p < 3650 ? addDays(today, Math.ceil(left / p)) : null;
    return { have, left, pct: Math.min(1, Math.max(0, have / g.target)), pace: p, need, daysLeft, eta, done: left === 0 };
  }
  // O que um preço significa na vida real da pessoa
  function meaning(s, price, today) {
    const out = {}, p = s.profile;
    if (p.income && p.hours) out.hours = price / (p.income / p.hours);
    const g = mainGoal(s);
    if (g) {
      const i = goalInfo(s, g, today);
      out.goal = g; out.share = price / g.target;
      const rate = i.pace || i.need;
      if (rate && !i.done) out.days = Math.ceil(price / rate);
    }
    return out;
  }
  // Fôlego: por quantos dias a reserva de emergência paga o custo de vida
  function breath(s) {
    if (!s.profile.living) return null;
    const res = sum(active(s).filter((g) => g.kind === 'emergencia'), (g) => saved(s, g.id));
    return { reserve: res, days: Math.floor(res / (s.profile.living / 30)) };
  }
  const STEPS = [[1, '1 dia'], [7, '1 semana'], [30, '1 mês'], [90, '3 meses'], [180, '6 meses'], [365, '1 ano']];

  function spendStats(s, from, to) {
    const ms = s.moves.filter((m) => m.type === 'spend' && m.day >= from && m.day <= to);
    const by = (k) => ms.reduce((o, m) => { if (m[k]) o[m[k]] = (o[m[k]] || 0) + m.amount; return o; }, {});
    return { list: ms, total: sum(ms, (m) => m.amount), motive: by('motive'), cat: by('cat'), feel: by('feel') };
  }
  function lastDays(s, n, today) {
    return Array.from({ length: n }, (_, i) => {
      const day = addDays(today, i - n + 1);
      return { day, total: sum(s.moves.filter((m) => m.type === 'spend' && m.day === day), (m) => m.amount), seen: s.moves.some((m) => m.day === day) };
    });
  }
  function wishStats(s) {
    const d = s.wishes.filter((w) => w.status !== 'wait' && w.want1 !== null);
    const dropped = s.wishes.filter((w) => w.status === 'dropped');
    return { decided: d.length, dropped: dropped.length, avoided: sum(dropped, (w) => w.price), fall: d.length ? sum(d, (w) => w.want0 - w.want1) / d.length : 0 };
  }
  const top = (o) => Object.entries(o).sort((a, b) => b[1] - a[1])[0] || null;

  // Lê um backup sem confiar nele: só passa o que tem o formato certo.
  function clean(raw) {
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.goals) || !Array.isArray(raw.moves)) return null;
    const S = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
    const N = (v, max = 1e12) => (Number.isFinite(v) && v >= 0 ? Math.min(Math.round(v), max) : 0);
    const id = (v) => typeof v === 'string' && /^[a-z0-9]{1,32}$/i.test(v);
    const day = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && dayKey(fromKey(v)) === v;
    const key = (v, o) => (typeof v === 'string' && Object.prototype.hasOwnProperty.call(o, v) ? v : '');
    const uniq = () => { const seen = new Set(); return (x) => id(x && x.id) && !seen.has(x.id) && seen.add(x.id); };
    const o = empty(), p = raw.profile || {};
    o.ready = true;
    o.demo = raw.demo === true;
    o.profile = { name: S(p.name, 40), income: N(p.income), hours: N(p.hours, 744), living: N(p.living), rate: N(p.rate, 100) || 10 };
    o.goals = raw.goals.filter(uniq()).filter((g) => N(g.target) > 0).map((g) => ({
      id: g.id, name: S(g.name, 60) || 'Meta', why: S(g.why, 200), kind: key(g.kind, KINDS) || 'outra', target: N(g.target),
      deadline: day(g.deadline) ? g.deadline : '', color: COLORS.includes(g.color) ? g.color : COLORS[0], created: day(g.created) ? g.created : dayKey(Date.now()), archived: g.archived === true, 
    }));
    const gids = new Set(o.goals.map((g) => g.id));
    o.moves = raw.moves.filter(uniq()).filter((m) => ['save', 'take', 'spend', 'income', 'none'].includes(m.type) && day(m.day) && (m.type === 'none' || N(m.amount) > 0) && (!['save', 'take'].includes(m.type) || gids.has(m.goalId))).map((m) => ({
      id: m.id, type: m.type, amount: N(m.amount), day: m.day, ts: N(m.ts, 1e14), goalId: gids.has(m.goalId) ? m.goalId : '', note: S(m.note, 120), cat: key(m.cat, CATS), motive: key(m.motive, MOTIVES), feel: key(m.feel, FEELS),
    }));
    o.wishes = (Array.isArray(raw.wishes) ? raw.wishes : []).filter(uniq()).filter((w) => N(w.price) > 0).map((w) => ({
      id: w.id, name: S(w.name, 60) || 'Compra', price: N(w.price), want0: N(w.want0, 10), want1: Number.isFinite(w.want1) ? N(w.want1, 10) : null, feel: key(w.feel, FEELS),
      created: N(w.created, 1e14), until: N(w.until, 1e14), status: ['wait', 'bought', 'dropped'].includes(w.status) ? w.status : 'wait', decided: N(w.decided, 1e14),
    }));
    if (raw.plans && typeof raw.plans === 'object') for (const k of Object.keys(FEELS)) if (S(raw.plans[k], 160)) o.plans[k] = S(raw.plans[k], 160);
    o.main = gids.has(raw.main) ? raw.main : '';
    o.theme = ['auto', 'claro', 'escuro'].includes(raw.theme) ? raw.theme : 'auto';
    o.lastBackup = N(raw.lastBackup, 1e14); o.changes = N(raw.changes);
    return o;
  }

  // Backup em arquivo, com senha opcional (AES-256-GCM, chave por PBKDF2)
  const ITER = 600000;
  const b64 = (buf) => { let s = ''; for (const b of new Uint8Array(buf)) s += String.fromCharCode(b); return btoa(s); };
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  async function key(pass, salt, iter) {
    const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function pack(state, pass) {
    const head = { app: 'quanto-eu-quero', v: 1, exported: new Date().toISOString() };
    if (!pass) return JSON.stringify({ ...head, data: state }, null, 1);
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(pass, salt, ITER), new TextEncoder().encode(JSON.stringify(state)));
    return JSON.stringify({ ...head, enc: { iter: ITER, salt: b64(salt), iv: b64(iv), ct: b64(ct) } });
  }
  // Devolve {state, exported} ou lança 'formato' | 'senha' | 'pede-senha'
  async function unpack(text, pass) {
    let f; try { f = JSON.parse(text); } catch { throw new Error('formato'); }
    if (!f || f.app !== 'quanto-eu-quero') throw new Error('formato');
    let data = f.data;
    if (f.enc) {
      if (!pass) throw new Error('pede-senha');
      const it = f.enc.iter;
      if (!Number.isInteger(it) || it < 1 || it > 5e6) throw new Error('formato');
      try {
        const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(f.enc.iv) }, await key(pass, unb64(f.enc.salt), it), unb64(f.enc.ct));
        data = JSON.parse(new TextDecoder().decode(pt));
      } catch { throw new Error('senha'); }
    }
    const state = clean(data);
    if (!state) throw new Error('formato');
    return { state, exported: typeof f.exported === 'string' ? f.exported : '' };
  }

  function demo(now) {
    const t = dayKey(now), s = empty(), D = (n) => addDays(t, -n), R = 100;
    s.ready = s.demo = true;
    s.profile = { name: '', income: 2800 * R, hours: 200, living: 1900 * R, rate: 10 };
    s.goals = [
      { id: 'g1', name: 'Reserva para imprevistos', why: 'Dormir tranquilo se a moto quebrar ou faltar trabalho.', kind: 'emergencia', target: 1900 * R, deadline: addDays(t, 120), color: 'tartaruga', created: D(40), archived: false },
      { id: 'g2', name: 'Praia em julho', why: 'Uma semana inteira sem olhar o preço do almoço.', kind: 'viagem', target: 2400 * R, deadline: addDays(t, 200), color: 'mico', created: D(30), archived: false },
      { id: 'g3', name: 'Notebook novo', why: '', kind: 'compra', target: 3500 * R, deadline: '', color: 'garca', created: D(12), archived: false },
    ];
    s.main = 'g1';
    let i = 0; const M = (type, amount, d, x) => s.moves.push({ id: 'm' + ++i, type, amount: amount * R, day: D(d), ts: now - d * DAY, goalId: '', note: '', cat: '', motive: '', feel: '', ...x });
    [[38, 80], [31, 120], [24, 90], [17, 150], [10, 110], [5, 60], [2, 70]].forEach(([d, a]) => M('save', a, d, { goalId: 'g1' }));
    [[28, 100], [14, 160], [3, 80]].forEach(([d, a]) => M('save', a, d, { goalId: 'g2' }));
    M('save', 150, 9, { goalId: 'g3' });
    M('income', 620, 5, {}); M('income', 540, 12, {});
    [[0, 18, 'comida', 'precisei'], [0, 24, 'comida', 'impulso', 'cansaco', 'Lanche no caminho'], [1, 35, 'transporte', 'precisei'], [1, 52, 'comida', 'impulso', 'cansaco', 'Delivery'], [2, 16, 'comida', 'precisei'], [3, 89, 'compras', 'impulso', 'tedio', 'Fone em promoção'], [4, 40, 'transporte', 'precisei'], [5, 45, 'lazer', 'valeu', '', 'Cinema'], [6, 47, 'comida', 'impulso', 'cansaco', 'Delivery'], [8, 130, 'casa', 'precisei', '', 'Internet']].forEach(([d, a, cat, motive, feel = '', note = '']) => M('spend', a, d, { cat, motive, feel, note }));
    const W = (id, name, price, want0, want1, status, d, h) => s.wishes.push({ id, name, price: price * R, want0, want1, status, feel: '', created: now - d * DAY, until: now - d * DAY + h * 36e5, decided: status === 'wait' ? 0 : now - (d - 2) * DAY });
    W('w1', 'Tênis de corrida', 420, 9, null, 'wait', 3, 48);
    W('w2', 'Relógio inteligente', 350, 8, null, 'wait', 1, 168);
    W('w3', 'Jaqueta', 260, 8, 2, 'dropped', 14, 48);
    W('w4', 'Fritadeira nova', 390, 7, 3, 'dropped', 20, 48);
    W('w5', 'Mochila', 180, 8, 7, 'bought', 25, 48);
    return s;
  }

  // Rosácea de cédula: curvas únicas para cada meta, derivadas do id.
  function rosette(seed, lines, R) {
    let h = 2166136261; for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
    const pick = (n) => { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = (h ^ (h >>> 13)) >>> 0; return h % n; };
    const n = 5 + pick(6), m = n * (2 + pick(2)), a = 0.16 + pick(12) / 100, b = 0.05 + pick(6) / 100, tw = 0.6 + pick(10) / 10;
    const out = [];
    for (let k = 0; k < lines; k++) {
      const f = k / (lines - 1), base = R * (0.2 + 0.62 * f), ph = f * Math.PI * tw * 2;
      let d = '';
      const P = 420;
      for (let j = 0; j < P; j++) {
        const t = (j / P) * Math.PI * 2;
        const r = base * (1 + a * Math.sin(n * t + ph) + b * Math.sin(m * t - ph * 2));
        d += (j ? 'L' : 'M') + (r * Math.cos(t)).toFixed(1) + ' ' + (r * Math.sin(t)).toFixed(1);
      }
      out.push(d + 'Z');
    }
    return out;
  }

  const api = { DAY, COLORS, KINDS, CATS, MOTIVES, FEELS, STEPS, dayKey, fromKey, addDays, diffDays, uid, empty, parseMoney, num, money, saved, active, mainGoal, pace, goalInfo, meaning, breath, spendStats, lastDays, wishStats, top, clean, pack, unpack, demo, rosette };
  if (typeof module !== 'undefined') module.exports = api; else root.QEQ = api;
})(typeof self !== 'undefined' ? self : this);
