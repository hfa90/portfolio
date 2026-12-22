// Regras do app, sem tela: contas, datas, validação e backup. Valores sempre em centavos.
(function (root) {
  'use strict';
  const DAY = 864e5;
  const COLORS = ['tartaruga', 'garca', 'arara', 'mico', 'onca', 'garoupa', 'beijaflor', 'lobo'];
  const KINDS = {
    emergencia: 'Emergência', viagem: 'Viagem', compra: 'Comprar algo', divida: 'Quitar dívida', outra: 'Outra',
  };
  const CATS = { comida: 'Comida', transporte: 'Transporte', casa: 'Casa e contas', compras: 'Compras', lazer: 'Lazer', saude: 'Saúde', outros: 'Outros' };
  const MOTIVES = { precisei: 'Essencial', valeu: 'Planejado', impulso: 'Por impulso' };
  const FEELS = { cansaco: 'Cansaço', tedio: 'Tédio', ansiedade: 'Ansiedade', fome: 'Fome', festa: 'Comemoração', pressao: 'Pressão de alguém' };

  const pad = (n) => String(n).padStart(2, '0');
  const dayKey = (d) => { d = new Date(d); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const fromKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const addDays = (k, n) => { const d = fromKey(k); d.setDate(d.getDate() + n); return dayKey(d); };
  const diffDays = (a, b) => Math.round((fromKey(b) - fromKey(a)) / DAY);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  function empty() {
    return { v: 1, ready: false, demo: false, profile: { name: '', income: 0, hours: 0, living: 0, rate: 10 }, main: '', pu: 0, sources: [], gone: {}, goals: [], moves: [], wishes: [], plans: {}, theme: 'auto', lastBackup: 0, changes: 0 };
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
    const inc = incomes(s), base = inc.fixed || inc.total; if (base && p.hours) out.hours = price / (base / p.hours);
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
    const U = (x) => N(x.u, 1e14);
    o.pu = N(raw.pu, 1e14);
    const cleanSrc = (x) => ({ id: x.id, name: S(x.name, 60) || 'Renda', type: x.type === 'extra' ? 'extra' : 'fixo', mode: x.mode === 'dia' ? 'dia' : 'mes', amount: N(x.amount), cost: N(x.cost), days: Math.min(7, Math.max(1, N(x.days) || 1)), u: U(x) });
    // versões antigas guardavam uma renda única no perfil
    if (Array.isArray(raw.sources)) o.sources = raw.sources.filter(uniq()).filter((x) => N(x.amount) > 0).map(cleanSrc);
    else if (o.profile.income) o.sources = [cleanSrc({ id: 'renda', name: 'Renda principal', amount: o.profile.income })];
    o.profile.income = 0;
    if (raw.gone && typeof raw.gone === 'object') for (const [k, v] of Object.entries(raw.gone).filter(([k, v]) => id(k) && N(v)).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 3000)) o.gone[k] = N(v, 1e14);
    const sids = new Set(o.sources.map((x) => x.id));
    o.goals = raw.goals.filter(uniq()).filter((g) => N(g.target) > 0).map((g) => ({
      id: g.id, name: S(g.name, 60) || 'Meta', why: S(g.why, 200), kind: key(g.kind, KINDS) || 'outra', target: N(g.target),
      deadline: day(g.deadline) ? g.deadline : '', color: COLORS.includes(g.color) ? g.color : COLORS[0], created: day(g.created) ? g.created : dayKey(Date.now()), archived: g.archived === true, u: U(g),
    }));
    const gids = new Set(o.goals.map((g) => g.id));
    o.moves = raw.moves.filter(uniq()).filter((m) => ['save', 'take', 'spend', 'income', 'none'].includes(m.type) && day(m.day) && (m.type === 'none' || N(m.amount) > 0) && (!['save', 'take'].includes(m.type) || gids.has(m.goalId))).map((m) => ({
      id: m.id, type: m.type, amount: N(m.amount), day: m.day, ts: N(m.ts, 1e14), goalId: gids.has(m.goalId) ? m.goalId : '', note: S(m.note, 120), cat: key(m.cat, CATS), motive: key(m.motive, MOTIVES), feel: key(m.feel, FEELS), src: m.type === 'income' && sids.has(m.src) ? m.src : '', u: U(m),
    }));
    o.wishes = (Array.isArray(raw.wishes) ? raw.wishes : []).filter(uniq()).filter((w) => N(w.price) > 0).map((w) => ({
      id: w.id, name: S(w.name, 60) || 'Compra', price: N(w.price), want0: N(w.want0, 10), want1: Number.isFinite(w.want1) ? N(w.want1, 10) : null, feel: key(w.feel, FEELS),
      created: N(w.created, 1e14), until: N(w.until, 1e14), status: ['wait', 'bought', 'dropped'].includes(w.status) ? w.status : 'wait', decided: N(w.decided, 1e14), u: U(w),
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
    s.profile = { name: '', income: 0, hours: 200, living: 1900 * R, rate: 10 };
    s.sources = [{ id: 's1', name: 'Salário', type: 'fixo', mode: 'mes', amount: 2400 * R, cost: 0, days: 1 }, { id: 's2', name: 'Entregas por app', type: 'extra', mode: 'dia', amount: 130 * R, cost: 30 * R, days: 2 }];
    s.goals = [
      { id: 'g1', name: 'Reserva para imprevistos', why: 'Cobrir um mês de contas se faltar trabalho.', kind: 'emergencia', target: 1900 * R, deadline: addDays(t, 120), color: 'tartaruga', created: D(40), archived: false },
      { id: 'g2', name: 'Praia em julho', why: 'Uma semana com a família.', kind: 'viagem', target: 4000 * R, deadline: addDays(t, 200), color: 'mico', created: D(30), archived: false },
      { id: 'g3', name: 'Notebook novo', why: '', kind: 'compra', target: 3500 * R, deadline: '', color: 'garca', created: D(12), archived: false },
    ];
    s.main = 'g1';
    let i = 0; const M = (type, amount, d, x) => s.moves.push({ id: 'm' + ++i, type, amount: amount * R, day: D(d), ts: now - d * DAY, goalId: '', note: '', cat: '', motive: '', feel: '', ...x });
    [[38, 80], [31, 120], [24, 90], [17, 150], [10, 60], [5, 40], [2, 50]].forEach(([d, a]) => M('save', a, d, { goalId: 'g1' }));
    [[28, 100], [14, 80], [3, 50]].forEach(([d, a]) => M('save', a, d, { goalId: 'g2' }));
    M('save', 50, 9, { goalId: 'g3' });
    M('income', 125, 2, { src: 's2', note: 'Entregas' }); M('income', 140, 8, { src: 's2', note: 'Entregas' }); M('income', 135, 9, { src: 's2', note: 'Entregas' }); M('income', 2400, 16, { src: 's1', note: 'Salário' });
    [[0, 18, 'comida', 'precisei'], [0, 24, 'comida', 'impulso', 'cansaco', 'Lanche no caminho'], [1, 35, 'transporte', 'precisei'], [1, 52, 'comida', 'impulso', 'cansaco', 'Delivery'], [2, 16, 'comida', 'precisei'], [3, 89, 'compras', 'impulso', 'tedio', 'Fone em promoção'], [4, 40, 'transporte', 'precisei'], [5, 45, 'lazer', 'valeu', '', 'Cinema'], [6, 47, 'comida', 'impulso', 'cansaco', 'Delivery'], [8, 130, 'casa', 'precisei', '', 'Internet']].forEach(([d, a, cat, motive, feel = '', note = '']) => M('spend', a, d, { cat, motive, feel, note }));
    const W = (id, name, price, want0, want1, status, d, h) => s.wishes.push({ id, name, price: price * R, want0, want1, status, feel: '', created: now - d * DAY, until: now - d * DAY + h * 36e5, decided: status === 'wait' ? 0 : now - (d - 2) * DAY });
    W('w1', 'Tênis de corrida', 420, 9, null, 'wait', 3, 48);
    W('w2', 'Relógio inteligente', 350, 8, null, 'wait', 1, 168);
    W('w3', 'Jaqueta', 260, 8, 2, 'dropped', 14, 48);
    W('w4', 'Fritadeira nova', 390, 7, 3, 'dropped', 20, 48);
    W('w5', 'Mochila', 180, 8, 7, 'bought', 25, 48);
    return clean(s);
  }

  // ---------- assessoria ----------
  // Situação da meta comparada ao que já deveria estar guardado hoje, se o valor entrasse aos poucos até o prazo
  function goalStatus(s, g, today) {
    const i = goalInfo(s, g, today), r = { ...i, code: 'livre', label: 'Sem prazo', gap: 0, expected: null };
    if (i.done) return { ...r, code: 'ok', label: 'Concluída' };
    if (i.daysLeft === null) return r;
    if (i.daysLeft <= 0) return { ...r, code: 'vencida', label: 'Prazo vencido', gap: i.left };
    const total = Math.max(1, diffDays(g.created, g.deadline)), el = Math.min(total, Math.max(0, diffDays(g.created, today)));
    r.expected = Math.round(g.target * el / total); r.gap = Math.max(0, r.expected - i.have);
    // folga de uma semana de aporte: ninguém guarda exatamente todo dia
    return r.gap > g.target / total * 7 ? { ...r, code: 'atraso', label: 'Abaixo do plano' } : { ...r, code: 'ok', label: 'No prazo' };
  }
  // Quanto ainda dá para gastar neste mês sem mexer no essencial nem nas metas
  function budget(s, today) {
    const inc = incomes(s); if (!inc.total) return null;
    const first = today.slice(0, 8) + '01', d0 = fromKey(first), n = new Date(d0.getFullYear(), d0.getMonth() + 1, 0).getDate(), last = today.slice(0, 8) + pad(n);
    // quem começou no meio do mês tem o plano proporcional aos dias que faltavam
    const since = s.moves.map((m) => m.day).concat(s.goals.map((g) => g.created)).reduce((a, b) => (b < a ? b : a), today), start = since > first ? since : first;
    const share = (diffDays(start, last) + 1) / n, days = diffDays(today, last) + 1;
    const inMonth = s.moves.filter((m) => m.day >= start && m.day <= today), tot = (f) => sum(inMonth.filter(f), (m) => m.amount);
    const extraIds = new Set(s.sources.filter((x) => x.type === 'extra').map((x) => x.id)), gotExtra = tot((m) => m.type === 'income' && extraIds.has(m.src)), gotMain = tot((m) => m.type === 'income' && !extraIds.has(m.src));
    // renda extra só conta depois que entra: gastar antes de receber é o que quebra o mês
    const main = Math.max(Math.round(inc.fixed * share), gotMain), income = main + gotExtra;
    const essential = tot((m) => m.type === 'spend' && m.motive === 'precisei'), other = tot((m) => m.type === 'spend' && m.motive !== 'precisei');
    const living = Math.max(Math.round(s.profile.living * share), essential);
    const saved0 = Math.max(0, sum(inMonth, signed)), need = Math.round(sum(active(s), (g) => { const i = goalInfo(s, g, today); return i.need * Math.min(days, i.daysLeft || 0); }));
    const free = income - living - other - saved0 - need;
    return { income, main, gotExtra, waiting: Math.max(0, Math.round(inc.extra * share) - gotExtra), living, other, saved: saved0, need, free, days, perDay: free > 0 ? Math.floor(free / days) : 0, partial: start > first };
  }
  // Parecer sobre uma compra
  function verdict(s, price, today) {
    const b = budget(s, today), m = meaning(s, price, today), out = { ...m, budget: b, code: 'sem-dados' };
    if (b) out.code = price <= b.free ? 'cabe' : b.free > 0 ? 'passa' : 'nao';
    if (b) out.over = Math.max(0, price - Math.max(0, b.free));
    return out;
  }
  function advice(s, today, now) {
    const out = [], add = (level, title, text, act, id, btn) => out.push({ level, title, text, act, id, btn }), gs = active(s);
    for (const w of s.wishes.filter((x) => x.status === 'wait' && x.until <= now)) add(2, `Decida a compra: ${w.name}`, `O prazo de análise terminou. O valor é ${money(w.price)}.`, 'decide', w.id, 'Decidir');
    const st = gs.map((g) => ({ g, i: goalStatus(s, g, today) }));
    for (const { g, i } of st.filter((x) => x.i.code === 'vencida')) add(3, `Prazo vencido: ${g.name}`, `Faltam ${money(i.left)}. Defina uma nova data para eu recalcular o plano.`, 'goal-edit', g.id, 'Definir nova data');
    for (const { g, i } of st.filter((x) => x.i.code === 'atraso').sort((a, b) => b.i.gap - a.i.gap)) add(3, `${g.name} está ${money(ceil(i.gap))} abaixo do plano`, `Para cumprir o prazo, separe ${money(ceil(i.need * Math.min(7, i.daysLeft)))} por semana a partir de agora.`, 'save', g.id, 'Guardar');
    const b = budget(s, today);
    if (b && b.free < 0 && b.waiting < -b.free) add(3, `Seu mês está ${money(ceil(-b.free))} acima do que cabe`, 'Evite gastos não essenciais até o fim do mês, ou estenda o prazo de uma meta.', 'budget', '', 'Ver o cálculo');
    const pl = plan(s, today);
    if (pl.code === 'sem-renda') add(3, 'Informe de onde vem sua renda', 'Com ela eu digo se a meta cabe, quanto guardar por dia e quanto fazer de extra.', 'source', '', 'Informar');
    else if (!s.profile.living) add(3, 'Informe seu custo de vida', 'Sem ele, eu não sei quanto da sua renda está livre para as metas.', 'profile', '', 'Informar');
    else if (pl.code === 'falta') add(4, pl.start ? `Faltam ${money(ceil(pl.gap))} por mês para cumprir as metas` : 'Com a renda atual, a meta ainda não pode começar', `${pl.start ? '' : `O essencial consome toda a sua renda${pl.all < 0 ? ` e ainda faltam ${money(ceil(-pl.all))}` : ''}. `}Você precisa de ${money(dayR(pl.gap / 30))} por dia de renda extra${pl.moreDays ? `, ou cerca de ${pl.moreDays} ${pl.moreDays === 1 ? 'dia' : 'dias'} a mais de ${pl.best.name} por mês` : ''}.`, 'plan', '', 'Ver o plano');
    else if (pl.code === 'extra') add(1, 'Suas metas dependem da renda extra', `Ela precisa render ${money(dayR(pl.extraNeed / 30))} por dia${pl.perWork ? `, ou ${money(dayR(pl.perWork))} em cada dia trabalhado` : ''}.`, 'plan', '', 'Ver o plano');
    if (gs.length && !gs.some((g) => g.kind === 'emergencia')) add(1, 'Você ainda não tem reserva de emergência', 'Sem ela, um imprevisto sai das outras metas. Um primeiro alvo de R$ 500 já ajuda.', 'goal-new', 'emergencia', 'Criar reserva');
    const cur = spendStats(s, addDays(today, -29), today), old = spendStats(s, addDays(today, -59), addDays(today, -30));
    const imp = cur.motive.impulso || 0;
    if (cur.total && imp / cur.total >= 0.2) { const f = cur.list.filter((m) => m.motive === 'impulso').reduce((o, m) => { if (m.cat) o[m.cat] = (o[m.cat] || 0) + m.amount; return o; }, {}), t = top(f); add(2, `${Math.round(imp / cur.total * 100)}% dos seus gastos foram por impulso`, `São ${money(imp)} em 30 dias${t ? `, principalmente em ${CATS[t[0]].toLowerCase()} (${money(t[1])})` : ''}. Antes da próxima, me peça uma análise.`, 'want', '', 'Analisar compra'); }
    if (old.list.length >= 5) for (const [c, v] of Object.entries(cur.cat).sort((x, y) => y[1] - x[1])) { const o = old.cat[c] || 0; if (o && v - o >= 5000 && v / o >= 1.3) { add(1, `${CATS[c]} subiu ${Math.round((v / o - 1) * 100)}%`, `Foram ${money(v)} nos últimos 30 dias, contra ${money(o)} nos 30 anteriores.`, 'tab', 'gastos', 'Ver extrato'); break; } }
    const lastDay = s.moves.reduce((a, m) => (m.day > a ? m.day : a), ''), gone = lastDay ? diffDays(lastDay, today) : 0;
    if (gone >= 3) add(2, `Sem registros há ${gone} dias`, 'Meus cálculos dependem do que você informa. Conte de uma vez só, por exemplo: "ontem gastei 30 no mercado e 12 de ônibus".', '', '', '');
    return out.sort((a, b2) => b2.level - a.level);
  }
  // ---------- renda e plano por dia ----------
  const srcMonth = (x) => (x.mode === 'dia' ? Math.round(Math.max(0, x.amount - x.cost) * x.days * 52 / 1200) * 100 : x.amount);
  function incomes(s) { const f = (t) => sum(s.sources.filter((x) => x.type === t), srcMonth), fixed = f('fixo'), extra = f('extra'); return { fixed, extra, total: fixed + extra }; }
  const dayR = (c) => (c < 1000 ? Math.ceil(c / 10) * 10 : Math.ceil(c / 100) * 100);
  // Meta principal primeiro, depois as de prazo mais próximo
  const ordered = (s, today) => active(s).map((g) => ({ g, i: goalInfo(s, g, today) })).filter((x) => x.i.need > 0).map((x) => ({ ...x, month: x.i.need * Math.min(30, x.i.daysLeft) })).sort((a, b) => (b.g.id === s.main) - (a.g.id === s.main) || (a.g.deadline < b.g.deadline ? -1 : 1));
  function judge(s, need, before) {
    const inc = incomes(s), fix = inc.fixed - s.profile.living, all = fix + inc.extra, r = { need, before, inc, fix, all, gap: 0, extraNeed: 0, start: all - before > 0 };
    if (!inc.total) return { ...r, code: 'sem-renda' }; if (!need) return { ...r, code: 'sem-prazo' };
    r.extraNeed = Math.max(0, need + before - fix); r.gap = Math.max(0, need + before - all);
    const ex = s.sources.filter((x) => x.type === 'extra' && x.mode === 'dia' && x.amount > x.cost), wd = sum(ex, (x) => x.days * 52 / 12);
    r.workDays = Math.round(wd); r.perWork = wd ? r.extraNeed / wd : 0; r.best = ex.sort((a, b) => (b.amount - b.cost) - (a.amount - a.cost))[0] || null;
    r.moreDays = r.best && r.gap ? Math.ceil(r.gap / (r.best.amount - r.best.cost)) : 0;
    r.code = r.gap > 0 ? 'falta' : r.extraNeed > 0 ? 'extra' : 'fixa'; return r;
  }
  function plan(s, today) {
    const o = ordered(s, today), r = judge(s, sum(o, (x) => x.month), 0);
    return { ...r, goals: o, perDay: sum(o, (x) => x.i.need), savedToday: Math.max(0, sum(s.moves.filter((m) => m.day === today), signed)), madeToday: sum(s.moves.filter((m) => m.day === today && m.type === 'income'), (m) => m.amount) };
  }
  // O mesmo parecer para uma meta só, descontando as que vêm antes na fila
  function goalPlan(s, g, today) {
    const o = ordered(s, today), n = o.findIndex((x) => x.g.id === g.id), i = goalInfo(s, g, today), before = sum(o.slice(0, n < 0 ? o.length : n), (x) => x.month), r = judge(s, n < 0 ? 0 : o[n].month, before);
    const free = Math.max(0, r.all - before) / 30; r.perDay = i.need; r.info = i;
    r.can = i.left && free > 0 && i.left / free < 7300 ? { perDay: free, date: addDays(today, Math.ceil(i.left / free)) } : null; return r;
  }

  // ---------- junção entre aparelhos ----------
  // Cada registro leva a hora da última mudança (u). Exclusões ficam anotadas em "gone".
  const LISTS = ['goals', 'moves', 'wishes', 'sources'];
  const bare = (x) => { const { u, ...r } = x; return canon(r); };
  const canon = (v) => (Array.isArray(v) ? '[' + v.map(canon).join() + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).sort().map((k) => JSON.stringify(k) + ':' + canon(v[k])).join() + '}' : JSON.stringify(v === undefined ? null : v));
  const pref = (s) => canon([s.profile, s.main]);
  function stamp(old, s, now) {
    for (const k of LISTS) {
      const was = new Map(old[k].map((x) => [x.id, x]));
      for (const x of s[k]) { const o = was.get(x.id); if (!o || bare(o) !== bare(x)) x.u = Math.max(now, (o && o.u || 0) + 1, (old.gone[x.id] || 0) + 1); was.delete(x.id); delete s.gone[x.id]; }
      for (const [id, o] of was) s.gone[id] = Math.max(now, (o.u || 0) + 1);
    }
    if (pref(old) !== pref(s)) s.pu = Math.max(now, (old.pu || 0) + 1);
    return s;
  }
  function merge(a, b) {
    const o = JSON.parse(JSON.stringify(a)); o.gone = { ...a.gone }; for (const [k, v] of Object.entries(b.gone)) o.gone[k] = Math.max(o.gone[k] || 0, v);
    for (const k of LISTS) {
      const m = new Map(a[k].map((x) => [x.id, x]));
      for (const x of b[k]) { const y = m.get(x.id); if (!y || (x.u || 0) > (y.u || 0) || ((x.u || 0) === (y.u || 0) && canon(x) > canon(y))) m.set(x.id, x); }
      o[k] = [...m.values()].filter((x) => !(o.gone[x.id] >= (x.u || 0) && o.gone[x.id])).map((x) => ({ ...x }));
      for (const x of o[k]) delete o.gone[x.id];
    }
    if (b.pu > a.pu || (b.pu === a.pu && pref(b) > pref(a))) { o.profile = { ...b.profile }; o.main = b.main; o.pu = b.pu; }
    return clean({ ...o, theme: a.theme, lastBackup: a.lastBackup, changes: a.changes, demo: false });
  }
  const shared = (s) => ({ v: 1, profile: s.profile, main: s.main, pu: s.pu, sources: s.sources, goals: s.goals, moves: s.moves, wishes: s.wishes, plans: s.plans, gone: s.gone });
  async function digest(s) {
    const c = shared(s), o = { p: c.profile, m: c.main, u: c.pu, g: c.gone }; for (const k of LISTS) o[k] = [...c[k]].sort((a, b) => (a.id < b.id ? -1 : 1));
    return b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(canon(o))));
  }
  // O que mudou aqui desde a última vez que o outro aparelho recebeu
  function pending(s, since) {
    const r = {}; let total = 0; for (const k of LISTS) { r[k] = s[k].filter((x) => (x.u || 0) > since).length; total += r[k]; }
    r.gone = Object.values(s.gone).filter((v) => v > since).length; r.profile = s.pu > since ? 1 : 0; r.total = total + r.gone + r.profile; return r;
  }
  const newest = (s) => Math.max(s.pu || 0, ...Object.values(s.gone), ...LISTS.flatMap((k) => s[k].map((x) => x.u || 0)), 0);

  const ceil = (c) => Math.ceil(c / 100) * 100;

  const api = { DAY, COLORS, KINDS, CATS, MOTIVES, FEELS, STEPS, dayKey, fromKey, addDays, diffDays, uid, empty, parseMoney, num, money, saved, active, mainGoal, pace, goalInfo, meaning, breath, spendStats, lastDays, wishStats, top, clean, pack, unpack, demo, goalStatus, budget, verdict, advice, srcMonth, incomes, dayR, plan, goalPlan, stamp, merge, shared, digest, pending, newest, b64, unb64 };
  if (typeof module !== 'undefined') module.exports = api; else root.QEQ = api;
})(typeof self !== 'undefined' ? self : this);
