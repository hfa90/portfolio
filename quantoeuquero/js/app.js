(function () {
  'use strict';
  const Q = window.QEQ, P = window.QEQParse, Y = window.QEQSync, G = window.QEQDrive, KEY = 'quantoeuquero:dados', PREV = 'quantoeuquero:antes';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $('#app'), sheet = $('#sheet'), toastEl = $('#toast'), fileEl = $('#file'), photoEl = $('#photo'), ask = $('#ask'), say = $('#say');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = Q.money, today = () => Q.dayKey(Date.now());
  const plural = (n, a, b) => `${n.toLocaleString('pt-BR')} ${n === 1 ? a : b}`;
  const days = (n) => plural(n, 'dia', 'dias'), ceilR = (c) => Math.ceil(c / 100) * 100;

  // ---------- dados ----------
  let S = load(), tab = 'hoje', step = 0, storageOk = true, after = '', lastKey = today(), showAll = false, installEvt = null;
  function load() { try { const r = localStorage.getItem(KEY); const o = r && JSON.parse(r); return (o && o.ready !== false && Q.clean(o)) || Q.empty(); } catch { return Q.empty(); } }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(S)); storageOk = true; } catch { storageOk = false; } }
  function commit(old) { Q.stamp(old, S, Date.now()); S = Q.clean({ ...S, ready: true }); after = JSON.stringify(S); persist(); render(); Y.changed(); }
  function change(fn) {
    const before = JSON.stringify(S);
    fn(S); S.changes++; commit(JSON.parse(before)); const mine = after;
    return () => {
      // desfaz só o que esta ação mudou, sem apagar o que chegou do outro aparelho depois
      const now = S, old = JSON.parse(before), aft = JSON.parse(mine), next = JSON.parse(JSON.stringify(now)), eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
      for (const k of ['goals', 'moves', 'wishes', 'sources']) {
        const o = new Map(old[k].map((x) => [x.id, x])), a = new Map(aft[k].map((x) => [x.id, x]));
        next[k] = next[k].filter((x) => o.has(x.id) || !a.has(x.id)).map((x) => (o.has(x.id) && a.has(x.id) && !eq(o.get(x.id), a.get(x.id)) ? o.get(x.id) : x));
        for (const [id, x] of o) if (!a.has(id) && !next[k].some((y) => y.id === id)) next[k].push(x);
      }
      if (!eq([old.profile, old.main], [aft.profile, aft.main])) { next.profile = old.profile; next.main = old.main; }
      S = next; commit(now);
    };
  }
  addEventListener('storage', (e) => { if (e.key === KEY) { S = load(); render(); Y.changed(); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && S.ready && (lastKey !== today() || S.wishes.some((w) => w.status === 'wait'))) { lastKey = today(); render(); } });
  const addMove = (s, m) => s.moves.push({ id: Q.uid(), type: '', amount: 0, day: today(), ts: Date.now(), goalId: '', note: '', cat: '', motive: '', feel: '', ...m });

  // ---------- textos ----------
  const fmtDay = (k, o) => Q.fromKey(k).toLocaleDateString('pt-BR', o);
  const dateLong = (k) => fmtDay(k, { day: 'numeric', month: 'long', ...(k.slice(0, 4) !== today().slice(0, 4) ? { year: 'numeric' } : {}) });
  const dateShort = (k) => fmtDay(k, { day: '2-digit', month: '2-digit', year: 'numeric' });
  const relDay = (k) => { const d = Q.diffDays(k, today()); return d === 0 ? 'Hoje' : d === 1 ? 'Ontem' : dateLong(k); };
  const hoursTxt = (h) => (h < 1 ? plural(Math.max(1, Math.round(h * 60)), 'minuto', 'minutos') : plural(h < 10 ? Math.round(h * 2) / 2 : Math.round(h), 'hora', 'horas'));
  const waitTxt = (ms) => { const h = Math.ceil(ms / 36e5); return h <= 1 ? 'menos de 1 hora' : h < 48 ? `${h} horas` : days(Math.ceil(h / 24)); };
  const TYPES = { spend: 'Gasto', income: 'Recebimento', save: 'Aporte em meta', take: 'Retirada de meta' };

  const I = (d) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const icons = {
    hoje: I('<path d="M4 11.5 12 5l8 6.500V20h-5.500v-5h-5v5H4z"/>'), metas: I('<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4"/><path d="M12 12h.01"/>'),
    vontades: I('<path d="M6 8h12l1 12H5zM9 8V7a3 3 0 0 1 6 0v1"/>'), renda: I('<rect x="3.500" y="6" width="17" height="12" rx="1.500"/><path d="M12 15V9M9.500 11.500 12 9l2.500 2.500"/>'), espelho: I('<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2.500v2.500H14zM18 18h2v2h-2z"/>'), gastos: I('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9.500 8h5M9.500 12h5"/>'),
    ajustes: I('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
    fechar: I('<path d="m6 6 12 12M18 6 6 18"/>'),
  };

  // ---------- telas ----------
  const TABS = { hoje: 'Resumo', metas: 'Metas', renda: 'Renda', vontades: 'Compras', gastos: 'Extrato', ajustes: 'Ajustes' };
  function render() {
    const dark = S.theme === 'escuro' || (S.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    $('meta[name=theme-color]').content = dark ? '#000000' : '#F2F2F7';
    ask.hidden = !S.ready;
    if (!S.ready) return renderStart();
    const due = S.wishes.filter((w) => w.status === 'wait' && w.until <= Date.now()).length, y = scrollY;
    app.innerHTML = `<div class="shell"><nav class="nav" aria-label="Principal"><p class="brand"><img src="icons/icon-192.png" alt="" width="32" height="32">Quanto Eu Quero</p>${Object.keys(TABS).map((k) => `<button class="tab ${k === 'ajustes' ? 'desk' : ''}" data-act="tab" data-id="${k}" ${tab === k ? 'aria-current="page"' : ''}>${icons[k]}<span>${TABS[k]}</span>${k === 'vontades' && due ? `<b class="count">${due}<span class="sr"> para decidir</span></b>` : ''}</button>`).join('')}<button class="tab desk" data-act="mirror">${icons.espelho}<span>Espelhar</span>${lag().length ? '<b class="count"><span aria-hidden="true">!</span><span class="sr">desatualizado</span></b>' : ''}</button></nav>
      <main class="view-${tab}">${S.demo ? '<p class="banner">Dados de exemplo. <button class="link" data-act="demo-exit">Usar com os meus dados</button></p>' : ''}${storageOk ? '' : '<p class="banner bad">Este navegador não está deixando salvar os dados. Baixe um backup em Ajustes antes de fechar.</p>'}${mirrorBanner()}${tab === 'hoje' && !S.demo ? installBanner() : ''}${views[tab]()}</main></div>`;
    scrollTo(0, y);
  }
  const plus = (act, label) => `<button class="btn small hb" data-act="${act}" aria-label="${label}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>${label}</span></button>`;
  const head = (t, btn = '') => `<header class="head"><h1>${t}</h1><span class="head-r">${btn}<button class="icon mob" data-act="mirror" aria-label="Espelhar aparelhos">${icons.espelho}</button><button class="icon mob" data-act="tab" data-id="ajustes" aria-label="Ajustes">${icons.ajustes}</button></span></header>`;
  const lag = () => (S.demo ? [] : Y.peers().filter((p) => !p.on && Q.pending(S, p.at).total > 0));
  const clock = (ms) => { const d = Q.dayKey(ms), h = new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); return d === today() ? `hoje às ${h}` : `${relDay(d).toLowerCase()} às ${h}`; };
  function lagText(p) {
    const n = Q.pending(S, p.at), a = []; if (!p.at) return 'Ainda não recebeu seus dados.';
    if (n.moves) a.push(plural(n.moves, 'lançamento', 'lançamentos')); if (n.goals) a.push(plural(n.goals, 'meta', 'metas')); if (n.sources) a.push(plural(n.sources, 'fonte de renda', 'fontes de renda')); if (n.wishes) a.push(plural(n.wishes, 'compra', 'compras')); if (n.gone) a.push(plural(n.gone, 'exclusão', 'exclusões')); if (n.profile) a.push('seus dados de cálculo');
    return `Falta enviar ${a.length > 1 ? a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1] : a[0]}. Última atualização: ${clock(p.at)}.`;
  }
  function mirrorBanner() {
    if (S.demo) return ''; const l = lag();
    if (l.length) return `<div class="banner stale"><p><b>${esc(l[0].name)} está desatualizado</b><br>${lagText(l[0])}</p><button class="btn small" data-act="mirror">Atualizar</button></div>`;
    const old = Y.peers().filter((p) => !p.on && p.at && Date.now() - p.at > Q.DAY); if (old.length && !Y.peers().some((p) => p.on)) return `<div class="banner stale"><p><b>Sem contato com ${esc(old[0].name)} desde ${clock(old[0].at)}</b><br>Pode haver registros lá que ainda não chegaram aqui.</p><button class="btn small ghost" data-act="mirror">Atualizar</button></div>`; return '';
  }
  // ---------- plano por dia ----------
  const perMonth = (c) => money(ceilR(c));
  function planBlock() {
    const p = Q.plan(S, today()); if (!p.goals.length) return '';
    const save = Q.dayR(p.perDay), left = Math.max(0, save - p.savedToday), ex = p.extraNeed ? Q.dayR(p.extraNeed / 30) : 0;
    return `<section><h2>Plano de hoje</h2><dl class="kv"><div><dt>Guardar para as metas</dt><dd>${money(save)}</dd></div>${p.savedToday ? `<div><dt>Já guardado hoje</dt><dd>${money(p.savedToday)}</dd></div>` : ''}${ex && p.inc.total ? `<div><dt>Fazer de renda extra, em média</dt><dd>${money(ex)} por dia</dd></div>${p.perWork && p.code === 'extra' ? `<div><dt>Em cada dia trabalhado, já sem os custos</dt><dd>${money(Q.dayR(p.perWork))}</dd></div>` : ''}` : ''}</dl><div class="row">${left ? `<button class="btn small" data-act="save-day">Guardar ${money(left)}</button>` : '<p class="done">Meta do dia cumprida.</p>'}<button class="btn small ghost" data-act="plan">Ver o plano</button></div></section>`;
  }
  // Texto do parecer: cabe, depende de extra, ou não dá com a renda atual
  function judgeHtml(r, one) {
    const it = one ? 'esta meta' : 'as metas', T = (c, t, x) => `<p class="v-t st-${c}">${t}</p><p>${x}</p>`;
    if (r.code === 'sem-renda') return T('livre', 'Falta sua renda', 'Informe de onde vem seu dinheiro para eu dizer se cabe.');
    if (r.code === 'sem-prazo') return one ? T('livre', 'Sem prazo definido', r.can ? `Com o que sobra da sua renda, dá para guardar até ${money(Math.floor(r.can.perDay / 100) * 100)} por dia e concluir em ${dateShort(r.can.date)}.` : 'Hoje não sobra renda para esta meta.') : T('livre', 'Nenhuma meta com prazo', 'Defina um prazo para eu calcular o valor por dia.');
    if (r.code === 'fixa') return T('ok', 'Cabe na sua renda fixa', `Depois do essencial e d${it}, sobram ${money(Math.floor((r.fix - r.before - r.need) / 100) * 100)} por mês para os outros gastos.`);
    if (r.code === 'extra') return T('atraso', 'Cabe, mas depende da renda extra', `A renda fixa cobre ${r.fix > 0 ? 'só uma parte' : 'apenas o essencial'}. Você precisa de ${money(Q.dayR(r.extraNeed / 30))} por dia de extra${r.perWork ? `, ou ${money(Q.dayR(r.perWork))} livres em cada um dos seus ${r.workDays} dias de extra no mês` : ''}.`);
    return T('vencida', r.start ? `Faltam ${perMonth(r.gap)} por mês` : 'Ainda não dá para começar com a renda atual', `${r.start ? '' : r.before ? 'O que sobra já está reservado para as metas anteriores. ' : 'O essencial consome tudo o que entra. '}Para ${one ? 'cumprir este prazo' : 'cumprir os prazos'}, faça ${money(Q.dayR(r.gap / 30))} por dia de renda extra${r.inc.extra ? ' além da que você já tem' : ''}${r.moreDays ? `. São cerca de ${r.moreDays} ${r.moreDays === 1 ? 'dia' : 'dias'} a mais de ${esc(r.best.name)} por mês` : ''}.${r.can ? ` Sem renda nova, o prazo possível é ${dateShort(r.can.date)}.` : ''}`);
  }
  const rate = (d, month) => `<dl class="kv"><div><dt>Por dia</dt><dd class="hi">${money(Q.dayR(d))}</dd></div><div><dt>Por semana</dt><dd>${money(ceilR(d * 7))}</dd></div><div><dt>Por mês</dt><dd>${money(ceilR(month || d * 30))}</dd></div></dl>`;
  const badge = (i) => `<span class="st st-${i.code}">${i.label}</span>`;
  function bar(g, i) {
    return `<span class="bar" role="img" aria-label="${Math.floor(i.pct * 100)}% guardado${i.expected !== null ? `, ${Math.round(i.expected / g.target * 100)}% previsto para hoje` : ''}"><i style="width:${i.pct * 100}%"></i>${i.expected !== null ? `<b style="left:${Math.min(99.5, i.expected / g.target * 100)}%"></b>` : ''}</span>`;
  }
  function goalRow(g) {
    const i = Q.goalStatus(S, g, today());
    return `<li><button class="goal" data-act="goal" data-id="${g.id}"><span class="goal-top"><b>${esc(g.name)}</b>${badge(i)}</span>${bar(g, i)}<span class="goal-foot"><span><b>${money(i.have)}</b> de ${money(g.target)}</span><span>${i.done ? '' : g.deadline ? 'até ' + dateShort(g.deadline) : `faltam ${money(i.left)}`}</span></span></button></li>`;
  }
  function limitBlock() {
    const b = Q.budget(S, today());
    if (!b) return `<section class="limit"><h2>Disponível para gastar hoje</h2><p class="limit-v">A definir</p><p>Informe de onde vem sua renda para eu calcular um limite diário seguro.</p><button class="btn inv" data-act="source">Informar</button></section>`;
    const spent = Q.spendStats(S, today(), today()).total, end = dateLong(Q.addDays(today(), b.days - 1));
    return `<section class="limit"><h2>Disponível para gastar hoje</h2><p class="limit-v">${money(Math.floor(b.perDay / 100) * 100)}</p><p>${b.free > 0 ? `São ${money(Math.floor(b.free / 100) * 100)} até ${end}, já reservando o essencial e o aporte das metas.` : b.waiting >= -b.free ? `O que entrou até agora está reservado para o essencial e as metas. O limite volta quando entrarem ${money(ceilR(-b.free))} de renda extra.` : `O mês já está ${money(-b.free)} acima do que cabe, contando o essencial e as metas.`}${spent ? ` Hoje você gastou ${money(spent)}.` : ''}</p><button class="btn inv" data-act="budget">Ver o cálculo</button></section>`;
  }
  const adviceList = (a) => `<ul class="adv">${a.map((x) => `<li class="lv${x.level}"><div><b>${esc(x.title)}</b><p>${esc(x.text)}</p></div>${x.act ? `<button class="btn small ghost" data-act="${x.act}" data-id="${esc(x.id)}">${x.btn}</button>` : ''}</li>`).join('')}</ul>`;
  function reserveBlock() {
    const b = Q.breath(S); if (!b || !Q.active(S).some((g) => g.kind === 'emergencia')) return '';
    const next = Q.STEPS.find(([d]) => d > b.days);
    return `<section><h2>Cobertura da reserva</h2><p class="big">${days(b.days)}</p><p>É por quanto tempo sua reserva paga seu custo de vida.${next ? ` Faltam ${money(Math.ceil(next[0] * S.profile.living / 30) - b.reserve)} para cobrir ${next[1]}.` : ''}</p></section>`;
  }
  function moveRow(x, withDay) {
    const g = S.goals.find((y) => y.id === x.goalId), gn = g ? g.name : '';
    const [n, s] = { spend: [x.note || Q.CATS[x.cat] || 'Gasto', [x.note && Q.CATS[x.cat], Q.MOTIVES[x.motive]].filter(Boolean).join(', ')], save: ['Aporte', gn], take: ['Retirada', gn], income: [x.note || 'Recebimento', ''], none: ['Dia sem gastos', ''] }[x.type];
    const sub = [withDay ? relDay(x.day) : '', s].filter(Boolean).join(', ');
    return `<li><button data-act="move" data-id="${x.id}"><span>${esc(n)}${sub ? `<small>${esc(sub)}</small>` : ''}</span><b class="t-${x.type}">${x.type === 'none' ? '' : (x.type === 'spend' ? '−' : x.type === 'income' ? '+' : '') + money(x.amount)}</b></button></li>`;
  }
  const sorted = () => [...S.moves].sort((a, b) => (a.day === b.day ? b.ts - a.ts : a.day < b.day ? 1 : -1));
  const wishRow = (w) => `<li><button data-act="${w.status === 'wait' && w.until <= Date.now() ? 'decide' : 'wish'}" data-id="${w.id}"><span>${esc(w.name)}<small>${w.status === 'wait' ? (w.until <= Date.now() ? 'Pronta para decidir' : `Decidir em ${waitTxt(w.until - Date.now())}`) : `${w.status === 'dropped' ? 'Descartada' : 'Comprada'}${w.want1 !== null ? `. Interesse de ${w.want0} para ${w.want1}` : ''}`}</small></span><b>${money(w.price)}</b></button></li>`;

  const views = {
    hoje() {
      const t = today(), gs = Q.active(S), adv = Q.advice(S, t, Date.now()), n = S.profile.name.trim().split(/\s+/)[0], last = sorted().slice(0, 5);
      if (backupDue()) adv.push({ level: 1, title: 'Salve um backup', text: S.lastBackup ? `O último foi há ${days(Math.floor((Date.now() - S.lastBackup) / Q.DAY))}.` : 'Seus dados existem só neste aparelho.', act: 'drive-save', id: '', btn: 'Salvar' });
      return head(n ? `Olá, ${esc(n)}` : 'Resumo', `<span class="date">${fmtDay(t, { day: 'numeric', month: 'long' })}</span>`) + `<div class="cols"><div>${limitBlock()}
        ${planBlock()}<section><h2>Recomendações</h2>${adv.length ? adviceList(adv.slice(0, 4)) : '<p>Tudo dentro do plano. Continue registrando o que entra e o que sai.</p>'}</section></div>
        <div><section class="first"><div class="sec"><h2>Metas</h2><button class="link" data-act="goal-new">Nova meta</button></div>${gs.length ? `<ul class="goals">${gs.map(goalRow).join('')}</ul>` : '<p>Crie uma meta com valor e prazo para eu montar o plano.</p>'}</section>
        ${last.length ? `<section><div class="sec"><h2>Últimos registros</h2><button class="link" data-act="tab" data-id="gastos">Ver extrato</button></div><ul class="list">${last.map((x) => moveRow(x, true)).join('')}</ul></section>` : `<section><h2>Como me contar</h2>${examples()}</section>`}</div></div>`;
    },
    metas() {
      const a = Q.active(S), done = S.goals.filter((g) => g.archived), total = a.reduce((t, g) => t + Q.saved(S, g.id), 0), need = a.reduce((t, g) => { const i = Q.goalInfo(S, g, today()); return t + (i.daysLeft > 0 ? i.need * Math.min(7, i.daysLeft) : 0); }, 0);
      return head('Metas', plus('goal-new', 'Nova meta')) + `<div class="cols"><div>${a.length ? `<dl class="kv first"><div><dt>Total guardado</dt><dd>${money(total)}</dd></div>${need ? `<div><dt>Aporte necessário por semana</dt><dd>${money(ceilR(need))}</dd></div>` : ''}</dl><ul class="goals">${a.map(goalRow).join('')}</ul>${a.some((g) => g.deadline) ? '<p class="fine key"><i></i>Onde a meta deveria estar hoje</p>' : ''}` : '<p>Nenhuma meta ativa. Crie uma com valor e prazo para eu montar o plano.</p>'}</div><div>${reserveBlock()}
        ${done.length ? `<section><h2>Concluídas</h2><ul class="list">${done.map((g) => `<li><button data-act="goal" data-id="${g.id}"><span>${esc(g.name)}</span><b>${money(Math.max(0, Q.saved(S, g.id)))}</b></button></li>`).join('')}</ul></section>` : ''}</div></div>`;
    },
    renda() {
      const inc = Q.incomes(S), t = today(), from = t.slice(0, 8) + '01', got = (id) => S.moves.filter((m) => m.type === 'income' && m.src === id && m.day >= from && m.day <= t).reduce((a, m) => a + m.amount, 0), p = Q.plan(S, t);
      const row = (x) => { const g = got(x.id); return `<li><button data-act="source" data-id="${x.id}"><span>${esc(x.name)}<small>${x.mode === 'dia' ? `${money(x.amount)} por dia, ${days(x.days)} por semana${x.cost ? `, custo de ${money(x.cost)}` : ''}` : 'Por mês'}${g ? `. Recebido neste mês: ${money(g)}` : ''}</small></span><b>${money(Q.srcMonth(x))}</b></button></li>`; };
      const grp = (ty, h, none) => { const l = S.sources.filter((x) => x.type === ty); return `<h3>${h}</h3>${l.length ? `<ul class="list">${l.map(row).join('')}</ul>` : `<p class="fine">${none}</p>`}`; };
      return head('Renda', plus('source', 'Nova fonte')) + `<div class="cols"><div><section class="first"><h2>De onde vem</h2>${grp('fixo', 'Renda fixa', 'Salário, benefício, aluguel: o que entra todo mês.')}${grp('extra', 'Renda extra', 'Entregas por app, bicos, diárias, vendas: o que varia.')}</section></div>
        <div><section class="first"><h2>Sua conta do mês</h2><dl class="kv"><div><dt>Renda fixa</dt><dd>${money(inc.fixed)}</dd></div><div><dt>Renda extra estimada</dt><dd>${money(inc.extra)}</dd></div><div><dt>Custo de vida</dt><dd>${S.profile.living ? '−' + money(S.profile.living) : 'Não informado'}</dd></div><div class="sum"><dt>Sobra para metas e outros gastos</dt><dd>${p.all < 0 ? '−' : ''}${money(Math.abs(p.all))}</dd></div></dl><div class="row"><button class="btn small ghost" data-act="profile">Editar custo de vida</button></div></section>
        <section><h2>Isso cobre as metas?</h2><div class="verdict">${judgeHtml(p)}</div>${p.goals.length ? '<button class="btn small ghost" data-act="plan">Ver o plano por dia</button>' : ''}</section></div></div>`;
    },
    vontades() {
      const wait = S.wishes.filter((w) => w.status === 'wait').sort((a, b) => a.until - b.until), old = S.wishes.filter((w) => w.status !== 'wait').sort((a, b) => b.decided - a.decided), st = Q.wishStats(S);
      return head('Compras', plus('want', 'Analisar compra')) + `<div class="cols"><div><section class="first"><h2>Em análise</h2>${wait.length ? `<ul class="list">${wait.map(wishRow).join('')}</ul>` : '<p>Antes de comprar, mande um print da tela ou diga o que é e quanto custa. Eu respondo se cabe no mês e quanto atrasa sua meta.</p>'}</section></div>
        <div>${old.length ? `<section class="first"><h2>Decididas</h2>${st.dropped ? `<dl class="kv"><div><dt>Total que você não gastou</dt><dd>${money(st.avoided)}</dd></div>${st.decided >= 2 ? `<div><dt>Queda média do interesse após a espera</dt><dd>${st.fall.toFixed(1).replace('.', ',')} pontos</dd></div>` : ''}</dl>` : ''}<ul class="list">${old.slice(0, 40).map(wishRow).join('')}</ul></section>` : ''}</div></div>`;
    },
    gastos() {
      const t = today(), from = t.slice(0, 8) + '01', m = Q.spendStats(S, from, t), inc = S.moves.filter((x) => x.type === 'income' && x.day >= from).reduce((a, x) => a + x.amount, 0), sv = S.moves.filter((x) => x.day >= from).reduce((a, x) => a + (x.type === 'save' ? x.amount : x.type === 'take' ? -x.amount : 0), 0);
      const mot = Object.entries(Q.MOTIVES).map(([k, l]) => [k, l, m.motive[k] || 0]), un = m.total - mot.reduce((a, x) => a + x[2], 0), cats = Object.entries(m.cat).sort((a, b) => b[1] - a[1]);
      if (un) mot.push(['none', 'Não classificado', un]);
      const all = sorted(), list = all.slice(0, showAll ? 5000 : 40); let last = '';
      return head('Extrato', plus('add', 'Registrar')) + `<div class="cols"><div><section class="first"><h2>${fmtDay(t, { month: 'long', year: 'numeric' }).replace(/^./, (c) => c.toUpperCase())}</h2><dl class="kv"><div><dt>Entrou</dt><dd>${money(inc)}</dd></div><div><dt>Saiu</dt><dd>${money(m.total)}</dd></div><div><dt>Foi para as metas</dt><dd>${money(sv)}</dd></div></dl></section>
        ${m.total ? `<section><h2>Tipo de gasto</h2><div class="split">${mot.filter((x) => x[2]).map(([k, , v]) => `<i class="m-${k}" style="flex:${v}"></i>`).join('')}</div><ul class="legend">${mot.map(([k, l, v]) => `<li><i class="m-${k}"></i><span>${l}</span><b>${money(v)}</b></li>`).join('')}</ul></section>
        <section><h2>Categorias</h2><ul class="legend cat">${cats.map(([k, v]) => `<li><span>${Q.CATS[k]}</span><i style="--w:${v / cats[0][1] * 100}%"></i><b>${money(v)}</b></li>`).join('')}</ul></section>` : ''}</div>
        <div><section class="first"><h2>Lançamentos</h2>${list.length ? `<ul class="list">${list.map((x) => (x.day !== last ? `<li class="day">${relDay(last = x.day)}</li>` : '') + moveRow(x)).join('')}</ul>${all.length > list.length ? '<button class="btn small ghost" data-act="show-all">Ver todos</button>' : ''}` : '<p>Nenhum lançamento ainda. Use o campo abaixo para escrever, falar ou enviar uma foto.</p>'}</section></div></div>`;
    },
    ajustes() {
      const p = S.profile;
      return head('Ajustes') + `<div class="cols"><div>
        <section class="first"><h2>Dados para o cálculo</h2><dl class="kv"><div><dt>Renda por mês</dt><dd>${Q.incomes(S).total ? money(Q.incomes(S).total) : 'Não informada'}</dd></div><div><dt>Horas de trabalho por mês</dt><dd>${p.hours || 'Não informadas'}</dd></div><div><dt>Custo de vida por mês</dt><dd>${p.living ? money(p.living) : 'Não informado'}</dd></div></dl><button class="btn small" data-act="profile">Editar</button></section>
        <section><h2>Espelhar aparelhos</h2><p>Veja os mesmos dados no celular e no computador. Conecte uma vez com o QR code e eles se atualizam quando estiverem abertos ao mesmo tempo.</p><button class="btn small" data-act="mirror">${Y.linked() ? 'Ver aparelhos' : 'Conectar'}</button></section>
        <section><h2>Backup</h2><p>Guarde uma cópia para o caso de perder ou trocar de aparelho. ${S.lastBackup ? `Último backup: ${relDay(Q.dayKey(S.lastBackup)).toLowerCase()}.` : 'Nenhum backup salvo ainda.'}</p><div class="stack"><button data-act="drive-save">Salvar no Google Drive</button><button data-act="drive-restore">Restaurar do Google Drive</button><button data-act="backup">Salvar em arquivo</button><button data-act="restore-file">Restaurar de arquivo</button>${G.valid() ? '<button data-act="drive-leave">Desconectar do Google Drive</button>' : ''}${hasPrev() ? '<button data-act="undo-restore">Voltar aos dados de antes da restauração</button>' : ''}</div></section>
        <section><h2>Aparência</h2><div class="chips">${[['auto', 'Automática'], ['claro', 'Clara'], ['escuro', 'Escura']].map(([k, l]) => `<button class="chip" data-act="theme" data-id="${k}" aria-pressed="${S.theme === k}">${l}</button>`).join('')}</div></section>
        <section><h2>Lembrete diário</h2><p>Baixe um evento para a agenda, que avisa todo dia às 20h para registrar os gastos.</p><button class="btn small ghost" data-act="ics">Baixar lembrete</button></section>
        <section><h2>Apagar tudo</h2><p>Remove metas, lançamentos e análises deste aparelho.</p><button class="btn small ghost" data-act="wipe">Apagar meus dados</button></section>
      </div><div>
        <section class="first"><h2>Instalar como app</h2><p>No Android, abra no Chrome e toque em Instalar app no menu. Depois de instalado, você pode compartilhar um comprovante do banco direto para o Quanto Eu Quero.</p><p>No iPhone, abra no Safari, toque em Compartilhar e em Adicionar à Tela de Início. No computador, use o ícone de instalar na barra de endereço.</p>${installed() ? '' : `<button class="btn small" data-act="install">${installEvt ? 'Instalar agora' : 'Como instalar'}</button>`}</section>
        <section><h2>O que você pode me dizer</h2>${examples()}</section>
        <section><h2>Privacidade</h2><p>As fotos são lidas dentro do seu aparelho e descartadas depois da leitura. Na primeira vez, o leitor baixa cerca de 5 MB.</p><p>A voz é transcrita pelo serviço do seu navegador (Google no Chrome, Apple no Safari), que recebe o áudio. Se preferir não usar, escreva.</p><p>No espelhamento, os dados vão cifrados direto de um aparelho ao outro. Um serviço público (PeerJS) só apresenta os dois e não recebe a chave. Nada fica guardado fora dos seus aparelhos.</p><p>No Google Drive, o app só enxerga os arquivos que ele mesmo criou. O backup sem senha pode ser lido por quem tiver acesso ao seu Drive; com senha, só por você.</p><p><a href="privacidade.html">Política de privacidade</a></p></section>
        <section><h2>Como eu calculo</h2><p>Do que entra no mês, separo o custo de vida e o aporte necessário para cumprir o prazo de cada meta. O que sobra, menos o que você já gastou, é o disponível. Renda extra só entra na conta depois que você recebe.</p><p>Eu organizo seus números. Para investimentos, dívidas grandes ou questões legais, procure um profissional.</p></section>
      </div></div>`;
    },
  };
  const examples = () => `<ul class="ex">${['gastei cinquentinha no mercado ontem', '20 no almoço e 15 no uber', 'posso comprar um tênis de 300 conto?', 'caiu 200 do ifood', 'tiro 120 por dia nas entregas, 3 dias por semana', 'quero juntar 3 mil pra viajar até julho', 'quanto preciso guardar por dia?', 'quanto gastei com comida esse mês?'].map((x) => `<li><button data-act="example" data-id="${x}">${x}</button></li>`).join('')}</ul>`;
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; if (S.ready && !sheet.open) render(); });
  addEventListener('appinstalled', () => { installEvt = null; hideInstall(); closeSheet(); render(); toast('App instalado. Abra pelo ícone na tela inicial.'); });
  // ---------- instalar ----------
  const HIDE = 'quantoeuquero:instalar', installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const hideInstall = () => { try { localStorage.setItem(HIDE, '1'); } catch { /* volta a aparecer */ } };
  const installBanner = () => { let off = false; try { off = !!localStorage.getItem(HIDE); } catch { /* mostra */ } return !phone() || installed() || off ? '' : '<div class="banner stale inst"><p><b>Instale na tela inicial</b><br>Abre em tela cheia e funciona sem internet.</p><span><button class="btn small" data-act="install">Instalar</button><button class="icon" data-act="install-hide" aria-label="Agora não">' + icons.fechar + '</button></span></div>'; };
  function installHelp() {
    const u = navigator.userAgent, ios = /iPhone|iPad/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1), inapp = /; wv\)|Instagram|FBAN|FBAV|WhatsApp/.test(u);
    if (inapp) return openSheet('Abra no navegador', `<p>Esta página está aberta dentro de outro app, que não permite instalar. Abra ${ios ? 'no Safari' : 'no Chrome'}: toque no menu e escolha abrir no navegador.</p>`);
    openSheet('Instalar o app', `<ol class="steps">${ios ? '<li>Toque em Compartilhar: no Safari fica na barra do navegador, e no Chrome, ao lado do endereço</li><li>Role a lista e toque em <b>Adicionar à Tela de Início</b></li><li>Confirme em Adicionar</li>' : '<li>Toque nos três pontos, no canto do Chrome</li><li>Toque em <b>Adicionar à tela inicial</b> ou <b>Instalar app</b></li><li>Confirme em Instalar</li>'}</ol>${ios ? '<p class="fine">No iPhone, o app instalado começa vazio, porque guarda os dados separados do navegador. Se você já registrou algo aqui, salve um backup antes e restaure no app.</p>' + (S.ready && !S.demo ? '<button class="btn ghost" data-act="drive-save">Salvar backup antes</button>' : '') : '<p class="fine">Se a opção não aparecer, saia da guia anônima e atualize a página. Seus dados continuam os mesmos no app instalado.</p>'}`);
  }
  const backupDue = () => !S.demo && S.changes >= 5 && Date.now() - S.lastBackup > 7 * Q.DAY;
  const hasPrev = () => { try { return !!localStorage.getItem(PREV); } catch { return false; } };

  // ---------- começo ----------
  function renderStart() {
    if (step === 0) {
      const phrase = 'gastei cinquentinha no mercado ontem', it = P.understand(phrase, { today: today(), goals: [] }).items[0];
      app.innerHTML = `<main class="start"><div class="start-in"><p class="brand"><img src="icons/icon-192.png" alt="" width="36" height="36">Quanto Eu Quero</p><h1>Um assessor para as suas metas</h1><p class="lead">Fale, escreva ou fotografe o que gastou. Eu organizo, digo se uma compra cabe no mês e mostro quanto guardar para cumprir cada prazo.</p>
      <div class="show"><p>"${phrase}"</p><dl class="kv"><div><dt>${TYPES[it.type]}</dt><dd>${money(it.amount)}</dd></div><div><dt>Descrição</dt><dd>${it.note}</dd></div><div><dt>Categoria</dt><dd>${Q.CATS[it.cat]}</dd></div><div><dt>Data</dt><dd>${dateShort(it.day)}</dd></div></dl></div>
      <button class="btn" data-act="start">Criar minha primeira meta</button><div class="row">${phone() && !installed() ? '<button class="link" data-act="install">Instalar como app</button>' : ''}<button class="link" data-act="mirror">Espelhar de outro aparelho</button><button class="link" data-act="restore">Restaurar backup</button><button class="link" data-act="demo">Ver com dados de exemplo</button></div><p class="fine">Sem cadastro. Seus dados ficam neste aparelho.</p></div></main>`;
    } else if (step === 1) {
      app.innerHTML = `<main class="start form"><div class="start-in"><h1>Qual é a sua primeira meta?</h1><p class="lead">Comece por uma. Na dúvida, escolha a reserva de emergência: ela evita que um imprevisto consuma as outras.</p><form data-form="first-goal">${goalFields({ kind: 'emergencia' })}<button class="btn">Continuar</button></form></div></main>`;
    } else app.innerHTML = `<main class="start form"><div class="start-in"><h1>Seus números do mês</h1><p class="lead">É com eles que calculo seu limite diário. Pode ser aproximado e mudar depois.</p><form data-form="first-money">${field('Renda fixa por mês', moneyIn('fixed'), 'Salário, benefício, aluguel. Deixe vazio se não tiver.')}${field('Custo de vida por mês', moneyIn('living'), 'Só o essencial: moradia, contas, comida e transporte.')}<label class="check"><input type="checkbox" name="extra"><span>Faço renda extra, como entregas por app ou bicos</span></label><div class="two eq" data-extra hidden>${field('Qual', `<input name="xname" maxlength="60" placeholder="Entregas por app">`)}${field('Dias por semana', select('xdays', Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((n) => [n, n])), '2'))}${field('Quanto tira por dia', moneyIn('xamount'))}${field('Custo por dia', moneyIn('xcost'), 'Combustível, lanche.')}</div><p class="err" role="alert"></p><button class="btn">Concluir</button><button type="button" class="link" data-act="skip">Pular por enquanto</button></form></div></main>`;
    scrollTo(0, 0);
  }

  // ---------- campos ----------
  const field = (l, input, hint = '') => `<label class="field"><span>${l}</span>${input}${hint ? `<small>${hint}</small>` : ''}</label>`;
  const moneyIn = (name, v = 0, extra = '') => `<span class="money"><i>R$</i><input name="${name}" inputmode="decimal" autocomplete="off" placeholder="0,00" value="${v ? Q.num(v) : ''}" ${extra}></span>`;
  const chips = (name, o, v) => `<div class="chips">${Object.entries(o).map(([k, l]) => `<label class="chip"><input type="radio" name="${name}" value="${k}" ${k === v ? 'checked' : ''}><span>${esc(l)}</span></label>`).join('')}</div>`;
  const select = (name, o, v, extra = '') => `<select name="${name}" ${extra}>${Object.entries(o).map(([k, l]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  const group = (l, body) => `<fieldset class="field"><legend>${l}</legend>${body}</fieldset>`;
  const dayIn = (v = today(), n = 'day') => field('Data', `<input type="date" name="${n}" value="${v}" max="${today()}" required>`);
  const PLACE = { emergencia: 'Reserva de emergência', viagem: 'Viagem de férias', compra: 'Geladeira', divida: 'Quitar o cartão', outra: 'Nome da meta' };
  const HINT = { emergencia: 'Um primeiro alvo de R$ 500 já cobre muitos imprevistos. Depois você aumenta.', divida: 'Use o valor para quitar hoje, com os juros.' };
  function goalFields(g) {
    return `${group('Tipo', chips('kind', Q.KINDS, g.kind))}${field('Nome', `<input name="name" maxlength="60" value="${esc(g.name)}" placeholder="${PLACE[g.kind]}">`)}
      ${field('Valor necessário', moneyIn('target', g.target), `<span data-hint>${HINT[g.kind] || ''}</span>`)}
      <div class="two eq">${field('Prazo', `<input type="date" name="deadline" value="${g.deadline || ''}" min="${g.deadline && g.deadline < today() ? g.deadline : Q.addDays(today(), 1)}">`)}${field('Ou guardar por dia', moneyIn('perday'))}</div><p class="fine">Preencha um dos dois. Eu calculo o outro.</p><div class="verdict" data-goalplan aria-live="polite" hidden></div>
      ${field('Objetivo (opcional)', `<textarea name="why" maxlength="200" rows="2" placeholder="Para que serve esta meta">${esc(g.why)}</textarea>`)}<p class="err" role="alert"></p>`;
  }
  function goalPreview(f, from) {
    const target = Q.parseMoney(f.target.value), box = $('[data-goalplan]', f), id = f.dataset.id || 'previa', old = S.goals.find((g) => g.id === id), left = Math.max(0, target - (old ? Q.saved(S, id) : 0));
    if (!target || !left) { box.hidden = true; return; }
    if (from === 'perday') { const d = Q.parseMoney(f.perday.value); f.deadline.value = d ? Q.addDays(today(), Math.min(36500, Math.ceil(left / d))) : ''; }
    const dl = /^\d{4}-/.test(f.deadline.value) && f.deadline.value > today() ? f.deadline.value : '';
    if (from !== 'perday') f.perday.value = dl ? Q.num(Math.ceil(left / Q.diffDays(today(), dl) / 10) * 10) : '';
    const g = { ...(old || { id, name: '', created: today(), archived: false }), kind: f.kind.value, target, deadline: dl }, s = { ...S, goals: old ? S.goals.map((x) => (x.id === id ? g : x)) : [...S.goals, g] }, r = Q.goalPlan(s, g, today());
    box.innerHTML = (dl ? rate(r.perDay, r.need) : '') + (S.ready ? judgeHtml(r, 1) : '<p>No próximo passo, com a sua renda, eu digo se cabe.</p>') + (r.can && r.can.date !== dl && (r.code === 'falta' || r.code === 'sem-prazo') ? `<button type="button" class="btn small ghost" data-act="use-date" data-id="${r.can.date}">Usar ${dateShort(r.can.date)}</button>` : ''); box.hidden = false;
  }
  const profileFields = () => { const p = S.profile; return `${field('Seu nome (opcional)', `<input name="name" maxlength="40" autocomplete="given-name" value="${esc(p.name)}">`)}${field('Custo de vida por mês', moneyIn('living', p.living), 'Só o essencial: moradia, contas, comida e transporte.')}${field('Horas de trabalho por mês', `<input name="hours" inputmode="numeric" value="${p.hours || ''}" placeholder="176">`, 'Usado para mostrar preços em horas de trabalho.')}<p class="err" role="alert"></p>`; };
  function readGoal(f) {
    const target = Q.parseMoney(f.target.value); if (!target) return fail(f, 'Informe o valor necessário, por exemplo 500.', f.target);
    return { kind: f.kind.value, name: f.name.value.trim() || { emergencia: 'Reserva de emergência', viagem: 'Viagem', compra: 'Compra', divida: 'Quitar dívida', outra: 'Minha meta' }[f.kind.value], target, deadline: f.deadline.value, why: f.why.value.trim() };
  }
  function fail(f, msg, el) { $('.err', f).textContent = msg; if (el) { el.focus(); el.setAttribute('aria-invalid', 'true'); } return null; }

  // ---------- janela ----------
  function openSheet(title, body, wide) {
    stopVoice(); if (!holding) { stopCam(); if (Y.pairing()) Y.pairEnd(); } sheet.className = wide ? 'wide' : '';
    sheet.innerHTML = `<div class="sheet-in"><header><i class="grab" aria-hidden="true"></i><h2 id="sheet-title" tabindex="-1">${title}</h2><button class="icon" data-act="close" aria-label="Fechar">${icons.fechar}</button></header>${body}</div>`;
    if (!sheet.open) { sheet.showModal(); history.pushState({ sheet: 1 }, ''); }
    sheet.scrollTop = 0; const gp = $('[data-goalplan]', sheet); if (gp) goalPreview(gp.closest('form')); const el = $('[autofocus]', sheet); (el || $('h2', sheet)).focus();
  }
  function closeSheet() { if (sheet.open) { sheet.close(); if (history.state && history.state.sheet) history.back(); } }
  addEventListener('popstate', () => { if (sheet.open) sheet.close(); });
  sheet.addEventListener('close', () => { stopVoice(); stopCam(); Y.pairEnd(); job++; dropPreview(); });
  sheet.addEventListener('cancel', (e) => { e.preventDefault(); closeSheet(); });
  sheet.addEventListener('mousedown', (e) => { if (e.target === sheet) closeSheet(); });
  let toastT;
  function toast(msg, undo) {
    clearTimeout(toastT);
    toastEl.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button>Desfazer</button>' : ''}`;
    if (undo) $('button', toastEl).onclick = () => { undo(); toastEl.className = ''; };
    toastEl.className = 'on'; toastT = setTimeout(() => { toastEl.className = ''; }, undo ? 7000 : 4000);
  }

  // ---------- conferência: tudo que é falado, escrito ou fotografado passa por aqui ----------
  const blank = (type, x) => ({ type, amount: 0, day: today(), note: '', cat: 'outros', motive: '', goalId: (Q.mainGoal(S) || {}).id || '', ...x });
  function draft(items, o = {}) {
    const gs = Object.fromEntries(Q.active(S).map((g) => [g.id, g.name])), types = { ...TYPES }; if (!Object.keys(gs).length) { delete types.save; delete types.take; items.forEach((x) => { if (x.type === 'save' || x.type === 'take') { x.type = 'income'; o.warn = 'Você ainda não tem metas ativas, então registrei como recebimento. Crie uma meta para fazer aportes.'; } }); }
    const miss = items.some((x) => !x.amount);
    openSheet(o.title || (items.length > 1 ? `Conferir ${items.length} lançamentos` : 'Conferir lançamento'), `<form data-form="draft">${o.source || ''}${o.warn ? `<p class="note">${esc(o.warn)}</p>` : miss && o.source ? '<p class="note">Não identifiquei o valor. Preencha para registrar.</p>' : ''}
      ${items.map((x, n) => `<div class="item t-${x.type}" data-n="${n}">${field('Tipo', select('type', types, x.type))}${field('Valor', moneyIn('amount', x.amount, !x.amount && n === items.findIndex((y) => !y.amount) ? 'autofocus' : ''))}
        ${o.amounts && o.amounts.length > 1 ? `<div class="alts"><span>Outros valores na imagem</span><div class="chips">${o.amounts.filter((v) => v !== x.amount).slice(0, 4).map((v) => `<button type="button" class="chip" data-act="alt" data-id="${v}">${money(v)}</button>`).join('')}</div></div>` : ''}
        <div class="o-note">${field('Descrição', `<input name="note" maxlength="120" value="${esc(x.note)}">`)}</div><div class="o-cat">${field('Categoria', select('cat', Q.CATS, x.cat || 'outros'))}</div>${S.sources.length ? `<div class="o-src">${field('Fonte', select('src', { '': 'Outra', ...Object.fromEntries(S.sources.map((z) => [z.id, z.name])) }, x.src || ''))}</div>` : ''}<div class="o-goal">${field('Meta', select('goal', gs, x.goalId || (Q.mainGoal(S) || {}).id))}</div>${dayIn(x.day)}
        <div class="o-cat full">${field('Tipo de gasto', select('motive', { '': 'Não classificar', ...Q.MOTIVES }, x.motive))}</div>${items.length > 1 ? '<button type="button" class="link" data-act="item-del">Remover este</button>' : ''}</div>`).join('')}
      <p class="err" role="alert"></p><button class="btn">${items.length > 1 ? 'Registrar todos' : 'Registrar'}</button>${o.image ? '<button type="button" class="btn ghost" data-act="to-want">Ainda não comprei, quero analisar</button>' : ''}</form>`, 1);
  }
  const quote = (t) => `<p class="quote">"${esc(t)}" <button type="button" class="link" data-act="retype" data-id="${esc(t)}">Corrigir</button></p>`;
  function handle(text) {
    const r = P.understand(text, { today: today(), goals: Q.active(S), sources: S.sources }), src = quote(text);
    if (r.kind === 'source') return sheets.source('', { name: r.name, type: r.type, mode: r.mode, amount: r.amount, days: r.days || 3, source: src });
    if (r.kind === 'items') return draft(r.items.map((x) => ({ ...x, goalId: x.goalId || (Q.mainGoal(S) || {}).id || '' })), { source: src });
    if (r.kind === 'want') return sheets.want('', { name: r.name, price: r.amount, source: src });
    if (r.kind === 'goal') return sheets['goal-new']('', { kind: r.type, name: r.name, target: r.amount, deadline: r.deadline, source: src });
    if (r.kind === 'question') return answer(r, src);
    openSheet('Não entendi', `${src}<p>Diga o que aconteceu e o valor, do seu jeito. Alguns exemplos:</p>${examples()}<button class="btn ghost" data-act="add">Registrar manualmente</button>`);
  }
  function answer(r, src) {
    const t = today();
    if (r.topic === 'plan') return sheets.plan('', src);
    if (r.topic === 'budget') return sheets.budget('', src);
    if (r.topic === 'goals') { if (r.goalId) return sheets.goal(r.goalId, src); const a = Q.active(S); return openSheet('Situação das metas', src + (a.length ? `<ul class="goals">${a.map(goalRow).join('')}</ul>` : '<p>Você ainda não tem metas ativas.</p><button class="btn" data-act="goal-new">Criar meta</button>')); }
    if (r.topic === 'advice') { const a = Q.advice(S, t, Date.now()); return openSheet('Minhas recomendações', src + (a.length ? adviceList(a) : '<p>Tudo dentro do plano. Continue registrando o que entra e o que sai.</p>'), 1); }
    const wd = (Q.fromKey(t).getDay() + 6) % 7, mon = Q.addDays(t, -wd), first = t.slice(0, 8) + '01', pl = Q.addDays(first, -1);
    const [from, to, label] = { today: [t, t, 'hoje'], yesterday: [Q.addDays(t, -1), Q.addDays(t, -1), 'ontem'], week: [mon, t, 'nesta semana'], lastweek: [Q.addDays(mon, -7), Q.addDays(mon, -1), 'na semana passada'], month: [first, t, 'neste mês'], lastmonth: [pl.slice(0, 8) + '01', pl, 'no mês passado'] }[r.period];
    const st = Q.spendStats(S, from, to), list = r.cat ? st.list.filter((m) => m.cat === r.cat) : st.list, tot = list.reduce((a, m) => a + m.amount, 0);
    openSheet(`Gastos ${label}${r.cat ? ` com ${Q.CATS[r.cat].toLowerCase()}` : ''}`, `${src}<p class="big">${money(tot)}</p>${r.cat && st.total ? `<p>${Math.round(tot / st.total * 100)}% de tudo que você gastou ${label}.</p>` : ''}${!list.length ? '<p>Não há gastos registrados nesse período.</p>' : r.cat ? `<ul class="list">${list.sort((a, b) => b.amount - a.amount).slice(0, 12).map((m) => moveRow(m, true)).join('')}</ul>` : `<dl class="kv">${Object.entries(st.cat).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div><dt>${Q.CATS[k]}</dt><dd>${money(v)}</dd></div>`).join('')}</dl>`}`);
  }

  // ---------- voz ----------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let rec = null;
  function stopVoice() { if (rec) { const r = rec; rec = null; r.onresult = r.onend = r.onerror = null; try { r.abort(); } catch { /* já parada */ } } }
  const voiceFail = (msg) => openSheet('Não consegui ouvir', `<p>${msg}</p><button class="btn" data-act="type">Escrever</button>${SR ? '<button class="btn ghost" data-act="voice">Tentar de novo</button>' : ''}`);
  function voice() {
    if (!SR) return voiceFail('Este navegador não transcreve voz. Toque em Escrever e use o microfone do teclado do celular, que funciona do mesmo jeito.');
    openSheet('Estou ouvindo', '<p class="live" aria-live="polite">Fale normalmente, por exemplo: gastei 30 no almoço e 12 de ônibus.</p><button class="btn" data-act="voice-end">Concluir</button><p class="fine">A transcrição é feita pelo serviço de voz do seu navegador, que recebe o áudio.</p>');
    let text = ''; const r = rec = new SR(); r.lang = 'pt-BR'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
    r.onresult = (e) => { text = [...e.results].map((x) => x[0].transcript).join(' ').trim(); const l = $('.live', sheet); if (l) { l.textContent = text; l.classList.add('on'); } };
    r.onerror = (e) => { if (rec !== r || e.error === 'aborted') return; rec = null; voiceFail({ 'not-allowed': 'O microfone está bloqueado. Libere o acesso nas permissões do site e tente de novo.', 'service-not-allowed': 'O serviço de voz está desativado neste aparelho. Use o microfone do teclado.', network: 'A transcrição por voz precisa de internet. Sem conexão, escreva o que aconteceu.', 'audio-capture': 'Não encontrei um microfone neste aparelho.' }[e.error] || 'Não ouvi nada. Chegue mais perto do microfone e fale de novo.'); };
    r.onend = () => { if (rec !== r) return; rec = null; if (text) handle(text); else voiceFail('Não ouvi nada. Chegue mais perto do microfone e fale de novo.'); };
    try { r.start(); } catch { rec = null; voiceFail('O microfone não iniciou. Feche outros apps que estejam usando e tente de novo.'); }
  }

  // ---------- imagem ----------
  let job = 0, preview = '', reader = null, onStep = null;
  function dropPreview() { if (preview) { URL.revokeObjectURL(preview); preview = ''; } }
  function getReader() {
    if (reader) return reader;
    const base = new URL('vendor/leitura/', document.baseURI).href;
    reader = new Promise((ok, no) => { if (window.Tesseract) return ok(); const s = document.createElement('script'); s.src = base + 'tesseract.min.js'; s.onload = ok; s.onerror = () => no(new Error('carregar')); document.head.append(s); })
      .then(() => window.Tesseract.createWorker('por', 1, { workerPath: base + 'worker.min.js', corePath: base, langPath: base, workerBlobURL: false, cacheMethod: 'none', logger: (m) => onStep && onStep(m), errorHandler: () => {} }));
    reader.catch(() => { reader = null; }); return reader;
  }
  // Tons de cinza no tamanho certo para leitura; "flat" remove sombra e luz desigual de foto de papel
  async function prepare(file, flat) {
    const bmp = await createImageBitmap(file), k = Math.min(3, Math.max(1100 / bmp.width, 0), 3200 / bmp.height) , z = bmp.width > 1800 ? Math.min(1800 / bmp.width, 4200 / bmp.height) : Math.max(1, k);
    const w = Math.max(1, Math.round(bmp.width * z)), h = Math.max(1, Math.round(bmp.height * z)), c = Object.assign(document.createElement('canvas'), { width: w, height: h }), x = c.getContext('2d', { willReadFrequently: true });
    x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(bmp, 0, 0, w, h); bmp.close();
    const im = x.getImageData(0, 0, w, h), d = im.data; let mean = 0;
    for (let i = 0; i < d.length; i += 4) { const g = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; d[i] = d[i + 1] = d[i + 2] = g; mean += g; }
    mean /= w * h; if (mean < 105) for (let i = 0; i < d.length; i += 4) d[i] = d[i + 1] = d[i + 2] = 255 - d[i];
    if (flat) {
      // fundo estimado pelo ponto mais claro de cada bloco, suavizado entre blocos
      const B = Math.max(16, Math.round(w / 40)), bw = Math.ceil(w / B), bh = Math.ceil(h / B), bg = new Float32Array(bw * bh);
      for (let y = 0; y < h; y += 2) for (let q = 0; q < w; q += 2) { const v = d[(y * w + q) * 4], n = ((y / B) | 0) * bw + ((q / B) | 0); if (v > bg[n]) bg[n] = v; }
      const at = (a, b) => bg[Math.min(bh - 1, Math.max(0, b)) * bw + Math.min(bw - 1, Math.max(0, a))];
      for (let y = 0; y < h; y++) { const fy = y / B - 0.5, y0 = Math.floor(fy), ty = fy - y0; for (let q = 0; q < w; q++) { const fx = q / B - 0.5, x0 = Math.floor(fx), tx = fx - x0, b = (at(x0, y0) * (1 - tx) + at(x0 + 1, y0) * tx) * (1 - ty) + (at(x0, y0 + 1) * (1 - tx) + at(x0 + 1, y0 + 1) * tx) * ty, i = (y * w + q) * 4, v = Math.min(255, d[i] / Math.max(40, b) * 255), s = v < 90 ? v * 0.5 : v > 200 ? 255 : (v - 90) * 1.9 + 45; d[i] = d[i + 1] = d[i + 2] = s; } }
    }
    x.putImageData(im, 0, 0); return c;
  }
  async function readImage(file) {
    if (!file) return; if (!S.ready) return;
    if (!/^image\//.test(file.type)) return openSheet('Envie uma imagem', '<p>Este arquivo não é uma imagem. Se o comprovante for PDF, tire um print da tela e envie o print.</p><button class="btn" data-act="photo">Escolher imagem</button>');
    const me = ++job; dropPreview(); const url = URL.createObjectURL(file);
    openSheet('Lendo a imagem', `<img class="shot" src="${url}" alt="Imagem enviada"><p class="prog" aria-live="polite">Preparando o leitor</p><progress max="1"></progress>`); preview = url;
    onStep = (m) => { const p = $('.prog', sheet), b = $('progress', sheet); if (!p || me !== job) return; if (m.status === 'recognizing text') { p.textContent = 'Lendo o texto'; b.value = m.progress; } else p.textContent = 'Preparando o leitor. Na primeira vez demora um pouco mais'; };
    let doc;
    try {
      const w = await getReader(), ctx = { today: today() }, tryIt = async (flat) => { const { data } = await w.recognize(await prepare(file, flat)); return P.readDocument(data.text, ctx); };
      doc = await tryIt(false); if (me !== job) return;
      if (!doc.sure) { const b = await tryIt(true); if (me !== job) return; if (b.sure || (!doc.amount && b.amount) || (b.score > doc.score)) doc = b; }
    } catch (e) {
      if (me !== job) return;
      return openSheet('Não consegui ler a imagem', `<p>${location.protocol === 'file:' ? 'A leitura de imagens só funciona no endereço publicado do app.' : navigator.onLine ? 'O formato pode não ser aceito, ou o leitor não carregou. Tente um print em PNG ou JPG.' : 'O leitor precisa de internet na primeira vez. Conecte-se e tente de novo.'}</p><button class="btn" data-act="photo">Tentar outra imagem</button><button class="btn ghost" data-act="add">Registrar manualmente</button>`);
    }
    preview = ''; lastDoc = doc; const shot = `<img class="shot small" src="${url}" alt="Imagem enviada">`;
    if (doc.type === 'compra') sheets.want('', { name: doc.name, price: doc.amount, source: shot, amounts: doc.amounts, image: 1 }); else draftDoc(doc, shot);
    preview = url;
  }
  let lastDoc = null;
  const draftDoc = (d, src) => draft([blank(d.income ? 'income' : 'spend', { amount: d.amount, note: d.name, cat: d.cat, day: d.day, src: d.income ? (P.matchSource(d.name, S.sources) || {}).id || '' : '' })], { source: src, amounts: d.amounts, image: 1, warn: d.amount ? '' : 'Não identifiquei o valor nesta imagem. Preencha, ou tente uma foto mais próxima e bem iluminada.' });

  // ---------- parecer de compra ----------
  function verdictHtml(price) {
    if (!price) return '<p class="fine">Informe o valor para eu analisar.</p>';
    const v = Q.verdict(S, price, today()), b = v.budget, T = { cabe: ['ok', 'Cabe no seu mês'], passa: ['atraso', `Passa do seu limite em ${money(v.over)}`], nao: ['vencida', 'Não cabe neste mês'], 'sem-dados': ['livre', 'Análise parcial'] }[v.code];
    const txt = v.code === 'cabe' ? `Depois dela, restam ${money(b.free - price)} para os próximos ${days(b.days)}.` : v.code === 'passa' ? `Você tem ${money(b.free)} livres até o fim do mês. O restante sairia das metas.` : v.code === 'nao' ? 'O dinheiro do mês já está comprometido com o essencial e as metas.' : 'Informe sua renda para eu dizer se cabe no mês.';
    return `<p class="v-t st-${T[0]}">${T[1]}</p><p>${txt}</p><dl class="kv">${v.hours ? `<div><dt>Equivale a</dt><dd>${hoursTxt(v.hours)} de trabalho</dd></div>` : ''}${v.goal ? `<div><dt>Parte da meta ${esc(v.goal.name)}</dt><dd>${v.share < 0.01 ? 'menos de 1' : Math.round(v.share * 100)}%</dd></div>` : ''}${v.days && v.code !== 'cabe' ? `<div><dt>Atraso, se sair da meta</dt><dd>${days(v.days)}</dd></div>` : ''}</dl>`;
  }
  const scale = (v, l) => `<div class="field scale"><label for="want">${l}<output data-want>${v}</output></label><input id="want" type="range" name="want" min="0" max="10" step="1" value="${v}"></div>`;
  const needGoal = () => { if (Q.active(S).length) return false; openSheet('Crie uma meta primeiro', '<p>Todo aporte precisa de um destino.</p><button class="btn" data-act="goal-new">Criar meta</button>'); return true; };

  function srcSum(f) {
    const x = { mode: f.mode.value, amount: Q.parseMoney(f.amount.value), cost: Q.parseMoney(f.cost.value), days: +f.days.value }, el = $('[data-srcsum]', f); el.hidden = !(x.mode === 'dia' && x.amount);
    if (!el.hidden) el.textContent = x.cost >= x.amount ? 'O custo é maior que o ganho. Este serviço não gera renda.' : `Sobram ${money(x.amount - x.cost)} por dia trabalhado, cerca de ${money(Math.round(Q.srcMonth(x) / 100) * 100)} por mês.`;
  }
  // ---------- espelhamento ----------
  const phone = () => /Android|iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  function pairMenu() {
    if (phone()) openSheet('Espelhar aparelhos', `<ol class="steps"><li>No computador, abra <b>${esc(location.host + location.pathname.replace(/index\.html$/, ''))}</b></li><li>Clique em Espelhar para mostrar o QR code</li><li>Toque no botão abaixo e aponte a câmera</li></ol><button class="btn" data-act="scan">Ler QR code</button><button class="btn ghost" data-act="show-qr">Mostrar QR code neste aparelho</button>`);
    else showQr();
  }
  const pairUi = {
    qr(url) { const q = window.qrcode(0, 'M'); q.addData(url); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
      const el = $('[data-qr]', sheet); if (el) el.innerHTML = `<svg class="qr" viewBox="-4 -4 ${n + 8} ${n + 8}" role="img" aria-label="QR code para conectar outro aparelho" shape-rendering="crispEdges"><path fill="#fff" d="M-4-4h${n + 8}v${n + 8}H-4z"/><path fill="#000" d="${d}"/></svg>`; },
    code(c, name, both) {
      keepPair(() => openSheet('Confirme o código', `<p>${esc(name)} quer espelhar com este aparelho. O código precisa ser igual nas duas telas.</p><p class="code" aria-label="Código ${c.split('').join(' ')}">${c}</p>${both && pairHost ? `<form data-form="pair">${group('Os dois aparelhos já têm dados', chips('drop', { '': 'Juntar os dois', host: `Usar só os de ${name}`, join: 'Usar só os deste aparelho' }, ''))}<button class="btn">O código é igual, conectar</button></form>` : '<button class="btn" data-act="pair-yes">O código é igual, conectar</button>'}<button class="btn ghost" data-act="pair-no">Cancelar</button><p class="fine">Se você não está com os dois aparelhos na mão, cancele. Quem conecta passa a ver todos os seus dados.</p>`));
    },
    wait() { keepPair(() => openSheet('Quase lá', '<p>Confirme também no outro aparelho.</p><progress></progress>')); },
    done(name) { keepPair(() => openSheet('Aparelhos conectados', `<div data-mirror><p>Trocando dados com ${esc(name)}.</p><progress></progress></div>`)); },
    fail(w) { keepPair(() => openSheet('Não foi possível conectar', `<p>${{ internet: 'Os dois aparelhos precisam de internet para se conectar. Confira a conexão e tente de novo.', expirou: 'Este QR code não vale mais. Mostre um novo no outro aparelho e leia de novo.', recusado: 'A conexão foi cancelada no outro aparelho.', navegador: 'Este navegador não permite conexão direta. Use Chrome, Edge, Safari ou Firefox atualizado.' }[w] || 'A conexão caiu. Coloque os dois aparelhos na mesma rede Wi-Fi e tente de novo.'}</p><button class="btn" data-act="pair">Tentar de novo</button>`)); },
  };
  let pairHost = false, holding = false;
  const keepPair = (fn) => { holding = true; stopCam(); fn(); holding = false; };
  function showQr() { pairHost = true; keepPair(() => openSheet('Espelhar aparelhos', '<ol class="steps"><li>No celular, abra o Quanto Eu Quero</li><li>Toque no ícone de QR code, no topo da tela, e em Ler QR code</li><li>Aponte a câmera para o código</li></ol><div class="qr-box" data-qr><p>Gerando o código</p></div><p class="fine">O código vale por 5 minutos e só para um aparelho. Não envie foto dele a ninguém.</p><button class="link" data-act="scan">Usar a câmera deste aparelho</button>')); Y.pairStart(pairUi); }
  let cam = null;
  function stopCam() { if (cam) { const c = cam; cam = null; clearTimeout(c.t); if (c.stream) c.stream.getTracks().forEach((t) => t.stop()); } }
  async function scan() {
    Y.pairEnd(); pairHost = false; stopCam(); openSheet('Ler QR code', '<p>Aponte para o código na tela do outro aparelho.</p><video class="cam" playsinline muted></video><p class="fine" data-cam>Abrindo a câmera</p>');
    const me = cam = {}, bad = (t) => { if (cam === me) { stopCam(); openSheet('Câmera indisponível', `<p>${t}</p><button class="btn" data-act="scan">Tentar de novo</button><button class="btn ghost" data-act="show-qr">Mostrar QR code neste aparelho</button>`); } };
    try { me.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } }, audio: false }); } catch (e) { return bad(e && e.name === 'NotAllowedError' ? 'O acesso à câmera está bloqueado. Libere nas permissões do site e tente de novo.' : 'Não encontrei uma câmera neste aparelho. Mostre o QR code aqui e leia com o outro.'); }
    if (cam !== me) return me.stream.getTracks().forEach((t) => t.stop());
    const v = $('.cam', sheet), c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); v.srcObject = me.stream; await v.play().catch(() => {});
    let det = null; try { if (window.BarcodeDetector && (await window.BarcodeDetector.getSupportedFormats()).includes('qr_code')) det = new window.BarcodeDetector({ formats: ['qr_code'] }); } catch { /* usa a leitura própria */ }
    if (!det) try { await Y.lib('jsQR.js'); } catch { return bad('O leitor não carregou. Confira a internet e tente de novo.'); }
    const look = async () => {
      if (cam !== me) return; let t = '';
      if (v.videoWidth) { try { if (det) { const r = await det.detect(v); t = r[0] ? r[0].rawValue : ''; } else { const k = Math.min(1, 720 / v.videoWidth); c.width = v.videoWidth * k; c.height = v.videoHeight * k; x.drawImage(v, 0, 0, c.width, c.height); const im = x.getImageData(0, 0, c.width, c.height), r = window.jsQR(im.data, im.width, im.height, { inversionAttempts: 'dontInvert' }); t = r ? r.data : ''; } } catch { /* tenta no próximo quadro */ } }
      if (cam !== me) return; const key = t && Y.parse(t), h = $('[data-cam]', sheet);
      if (key) return joinPair(key); if (h) h.textContent = t ? 'Este QR code não é do Quanto Eu Quero.' : 'Procurando o código'; me.t = setTimeout(look, det ? 150 : 220);
    }; look();
  }
  function joinPair(key) { pairHost = false; keepPair(() => openSheet('Conectando', '<p>Falando com o outro aparelho.</p><progress></progress>')); Y.pairStart(pairUi, key); }
  function mirrorStatus() {
    const el = $('[data-mirror]', sheet); if (!el || !sheet.open) return; const ps = Y.peers();
    el.innerHTML = `<ul class="list">${ps.map((p) => { const n = Q.pending(S, p.at).total; return `<li class="dev"><span>${esc(p.name)}<small>${p.on && !n ? `Atualizado ${clock(p.at)}` : p.on ? 'Enviando as alterações' : n ? lagText(p) : `Atualizado ${clock(p.at)}`}</small></span><b class="st st-${p.on ? 'ok' : n ? 'atraso' : 'livre'}">${p.on ? 'Conectado' : n ? 'Desatualizado' : 'Em dia'}</b></li>`; }).join('')}</ul>${ps.some((p) => p.on) ? '<p>Enquanto os dois estiverem abertos, o que você muda em um aparece no outro.</p>' : `<p>${navigator.onLine ? 'Procurando. Abra o Quanto Eu Quero no outro aparelho e deixe na tela: os dados passam sozinhos, sem ler o código de novo.' : 'Sem internet. Quando a conexão voltar, eu continuo.'}</p>${navigator.onLine ? '<progress></progress>' : ''}`}`;
  }
  Object.assign(Y, {
    get: () => S, blocked: () => S.demo, hasData: () => S.ready && !S.demo && (S.goals.length > 0 || S.moves.length > 0),
    apply(n, name) { const first = !S.ready; S = { ...n, ready: true, theme: S.theme, changes: S.changes + 1 }; persist(); if (first) { tab = 'hoje'; keep(); } render(); if (!sheet.open) toast(`Atualizado com ${name}`); },
    onDrop() { try { if (S.ready) localStorage.setItem(PREV, JSON.stringify(S)); } catch { /* sem espaço para a cópia */ } const th = S.theme; S = Q.empty(); S.theme = th; step = 0; persist(); render(); },
    onStatus() { mirrorStatus(); if (S.ready && !S.demo) { const b = mirrorBanner(); if (b !== lastBanner) { lastBanner = b; render(); } } },
  });
  let lastBanner = '';

  const passFields = () => (canCrypt() ? field('Senha (opcional)', '<input type="password" name="pass" autocomplete="new-password">', 'Com senha, o arquivo é criptografado. Se você esquecer a senha, não há como abrir.') + '<div data-pass2 hidden>' + field('Repita a senha', '<input type="password" name="pass2" autocomplete="new-password">') + '</div>' : '');
  const connect = (next) => openSheet('Conectar ao Google Drive', `<p>Você entra na sua conta na página do Google e volta para cá. O app só recebe permissão para os arquivos que ele mesmo criar, não para o resto do seu Drive.</p><button class="btn" data-act="drive-login" data-id="${next}">Continuar com o Google</button><button class="btn ghost" data-act="close">Agora não</button>`);
  function driveFail(e, next) {
    const m = e && e.message; if (m === 'sessao') return connect(next);
    openSheet('O Google Drive não respondeu', `<p>${{ internet: 'Sem conexão com o Google. Confira a internet e tente de novo.', cheio: 'Seu Google Drive está sem espaço. Libere espaço ou salve em arquivo.', sumiu: 'Este backup não está mais no Drive. Escolha outro.', desligada: 'A API do Google Drive ainda não está ativada no projeto do app.' }[m] || 'O Google recusou o pedido. Tente de novo em alguns minutos.'}</p><button class="btn" data-act="drive-${next}">Tentar de novo</button>${next === 'save' ? '<button class="btn ghost" data-act="backup">Salvar em arquivo</button>' : ''}`);
  }
  const sheets = {
    add() { openSheet('Registrar', `<div class="menu"><button data-act="spend">Gasto</button><button data-act="income">Recebimento</button><button data-act="save">Aporte em meta</button><button data-act="want">Analisar compra</button></div><button class="link" data-act="none">Hoje não gastei nada</button>`); },
    spend() { draft([blank('spend')], { title: 'Registrar gasto' }); }, income() { draft([blank('income')], { title: 'Registrar recebimento' }); },
    save(id) { if (!needGoal()) draft([blank('save', id ? { goalId: id } : {})], { title: 'Registrar aporte' }); }, take(id) { draft([blank('take', { goalId: id })], { title: 'Registrar retirada' }); },
    split(amount) {
      const g = Q.mainGoal(S), part = Math.round(amount * S.profile.rate / 10000) * 100 || Math.round(amount * S.profile.rate / 100);
      openSheet('Separar para uma meta', `<form data-form="split" data-total="${amount}"><p>Entraram ${money(amount)}. Separe a parte da meta agora, antes dos gastos, e transfira para uma conta à parte.</p>${field('Quanto separar', moneyIn('amount', part))}${field('Meta', select('goal', Object.fromEntries(Q.active(S).map((x) => [x.id, x.name])), g.id))}<p class="err" role="alert"></p><button class="btn">Registrar aporte</button><button type="button" class="btn ghost" data-act="close">Agora não</button></form>`);
    },
    want(_, o = {}) {
      openSheet('Análise de compra', `<form data-form="want">${o.source || ''}<div class="two">${field('Produto', `<input name="name" maxlength="60" value="${esc(o.name || '')}" ${o.name ? '' : 'autofocus'} placeholder="Tênis, celular, delivery">`)}${field('Preço', moneyIn('price', o.price, o.name && !o.price ? 'autofocus' : ''))}</div>
        ${o.amounts && o.amounts.length > 1 ? `<div class="alts"><span>Outros valores na imagem</span><div class="chips">${o.amounts.filter((v) => v !== o.price).slice(0, 4).map((v) => `<button type="button" class="chip" data-act="alt" data-id="${v}">${money(v)}</button>`).join('')}</div></div>` : ''}
        <div class="verdict" data-verdict aria-live="polite">${verdictHtml(o.price)}</div>${scale(5, 'Seu interesse agora, de 0 a 10')}${group('Rever a decisão em', chips('wait', { 24: '1 dia', 48: '2 dias', 168: '1 semana', 720: '30 dias' }, '48'))}<p class="err" role="alert"></p><button class="btn" name="go" value="wait">Deixar em análise</button><button class="btn ghost" name="go" value="buy">Já comprei, registrar gasto</button></form>`, 1);
    },
    decide(id) {
      const w = S.wishes.find((x) => x.id === id), g = Q.mainGoal(S); if (!w) return;
      openSheet(`Decidir: ${esc(w.name)}`, `<form data-form="decide" data-id="${id}"><p>Preço: ${money(w.price)}. No início da análise, seu interesse era ${w.want0} de 10.</p><div class="verdict">${verdictHtml(w.price)}</div>${scale(w.want0, 'Seu interesse hoje, de 0 a 10')}${g ? `<label class="check"><input type="checkbox" name="keep"><span>Se não comprar, guardar um valor em ${esc(g.name)}</span></label><div data-keep hidden>${field('Valor a guardar', moneyIn('amount', w.price))}</div>` : ''}<p class="err" role="alert"></p><button class="btn" name="go" value="drop">Não comprar</button><button class="btn ghost" name="go" value="buy">Comprar e registrar gasto</button></form>`, 1);
    },
    wish(id) {
      const w = S.wishes.find((x) => x.id === id); if (!w) return;
      openSheet(esc(w.name), `<dl class="kv"><div><dt>Preço</dt><dd>${money(w.price)}</dd></div><div><dt>Interesse inicial</dt><dd>${w.want0} de 10</dd></div>${w.want1 !== null ? `<div><dt>Interesse na decisão</dt><dd>${w.want1} de 10</dd></div>` : ''}<div><dt>Situação</dt><dd>${{ wait: `Em análise, faltam ${waitTxt(Math.max(0, w.until - Date.now()))}`, bought: 'Comprada', dropped: 'Descartada' }[w.status]}</dd></div></dl>${w.status === 'wait' ? `<button class="btn" data-act="decide" data-id="${id}">Decidir agora</button>` : ''}<button class="btn ghost" data-act="wish-del" data-id="${id}">Excluir</button>`);
    },
    budget(_, src) {
      const b = Q.budget(S, today()); if (!b) return openSheet('Preciso da sua renda', `${src || ''}<p>Informe de onde vem seu dinheiro. Com isso eu calculo quanto dá para gastar por dia.</p><button class="btn" data-act="source">Informar</button>`);
      openSheet('Disponível no mês', `${src || ''}<p class="big">${money(Math.max(0, Math.floor(b.perDay / 100) * 100))} por dia</p><p>Pelos próximos ${days(b.days)}, até o fim do mês.</p><dl class="kv"><div><dt>Renda fixa${b.partial ? ' proporcional' : ''}</dt><dd>${money(b.main)}</dd></div>${b.gotExtra ? `<div><dt>Renda extra recebida</dt><dd>${money(b.gotExtra)}</dd></div>` : ''}<div><dt>Custo de vida${b.partial ? ' proporcional' : ''}</dt><dd>−${money(b.living)}</dd></div><div><dt>Outros gastos registrados</dt><dd>−${money(b.other)}</dd></div><div><dt>Já guardado nas metas</dt><dd>−${money(b.saved)}</dd></div><div><dt>Aporte que ainda falta no mês</dt><dd>−${money(b.need)}</dd></div><div class="sum"><dt>Livre</dt><dd>${b.free < 0 ? '−' : ''}${money(Math.abs(b.free))}</dd></div></dl>${b.partial ? '<p class="fine">Você começou a usar no meio do mês, então considero só os dias a partir daí.</p>' : ''}${b.waiting > 0 ? `<p class="fine">Ainda não conto ${money(b.waiting)} de renda extra prevista. Ela entra quando você receber.</p>` : ''}<p class="fine">Gastos marcados como Essencial saem do custo de vida. Os demais saem do valor livre.</p>`);
    },
    'goal-new'(k, o = {}) { openSheet('Nova meta', `<form data-form="goal">${o.source || ''}${goalFields({ kind: Q.KINDS[k] ? k : 'viagem', ...o })}<button class="btn">Criar meta</button></form>`); },
    'goal-edit'(id) { openSheet('Editar meta', `<form data-form="goal" data-id="${id}">${goalFields(S.goals.find((g) => g.id === id))}<button class="btn">Salvar alterações</button></form>`); },
    goal(id, src) {
      const g = S.goals.find((x) => x.id === id); if (!g) return; const i = Q.goalStatus(S, g, today()), isMain = (Q.mainGoal(S) || {}).id === id, row = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`;
      openSheet(esc(g.name), `${typeof src === 'string' ? src : ''}<div class="goal still"><span class="goal-top"><span class="big">${money(i.have)}</span>${g.archived ? '<span class="st st-ok">Concluída</span>' : badge(i)}</span>${bar(g, i)}<span class="goal-foot"><span>de ${money(g.target)}</span><span>${Math.floor(i.pct * 100)}%</span></span></div>${g.why ? `<p>${esc(g.why)}</p>` : ''}
        ${g.archived || i.done ? '' : `<dl class="kv">${row('Falta', money(i.left))}${g.deadline ? row('Prazo', dateShort(g.deadline)) : ''}${i.expected !== null ? row('Previsto para hoje', money(i.expected)) : ''}${i.need ? row('Guardar por dia', money(Q.dayR(i.need))) + row('Guardar por semana', money(ceilR(i.need * Math.min(7, i.daysLeft)))) : ''}${row('Seu ritmo', i.pace ? `${money(Math.round(i.pace * 7 / 100) * 100)} por semana` : 'Sem aportes em 30 dias')}${i.eta ? row('Previsão no ritmo atual', dateShort(i.eta)) : ''}</dl><div class="verdict">${judgeHtml(Q.goalPlan(S, g, today()), 1)}</div>`}
        ${g.archived ? '' : `<button class="btn" data-act="${i.done ? 'goal-done' : 'save'}" data-id="${id}">${i.done ? 'Concluir meta' : 'Registrar aporte'}</button>`}<div class="row">${!g.archived && i.have > 0 ? `<button class="btn small ghost" data-act="take" data-id="${id}">Retirar</button>` : ''}${g.archived ? `<button class="btn small ghost" data-act="goal-reopen" data-id="${id}">Reabrir</button>` : `<button class="btn small ghost" data-act="goal-edit" data-id="${id}">Editar</button>`}${!g.archived && !isMain ? `<button class="btn small ghost" data-act="goal-main" data-id="${id}">Tornar principal</button>` : ''}<button class="btn small ghost" data-act="goal-del" data-id="${id}">Excluir</button></div>`);
    },
    move(id) {
      const m = S.moves.find((x) => x.id === id); if (!m) return;
      if (m.type === 'none') return openSheet('Dia sem gastos', `<p>${relDay(m.day)}.</p><button class="btn ghost" data-act="move-del" data-id="${id}">Excluir</button>`);
      openSheet(`Editar ${TYPES[m.type].toLowerCase()}`, `<form data-form="move" data-id="${id}">${field('Valor', moneyIn('amount', m.amount))}${field('Descrição', `<input name="note" maxlength="120" value="${esc(m.note)}">`)}${m.type === 'spend' ? field('Categoria', select('cat', Q.CATS, m.cat || 'outros')) + field('Tipo de gasto', select('motive', { '': 'Não classificar', ...Q.MOTIVES }, m.motive)) : ''}${dayIn(m.day)}<p class="err" role="alert"></p><button class="btn">Salvar alterações</button><button type="button" class="btn ghost" data-act="move-del" data-id="${id}">Excluir</button></form>`);
    },
    source(id, o = {}) {
      const x = S.sources.find((y) => y.id === id) || { type: 'fixo', mode: 'mes', name: '', amount: 0, cost: 0, days: 3, ...o };
      openSheet(id ? 'Editar fonte de renda' : 'Nova fonte de renda', `<form data-form="source" data-id="${id || ''}">${o.source || ''}${group('Tipo', chips('type', { fixo: 'Renda fixa', extra: 'Renda extra' }, x.type))}${field('De onde vem', `<input name="name" maxlength="60" list="fontes" value="${esc(x.name)}" placeholder="Salário, entregas por app, diária"><datalist id="fontes">${['Salário', 'Entregas por app', 'Motorista de app', 'Freelance', 'Diária', 'Vendas', 'Aluguel', 'Benefício'].map((n) => `<option value="${n}">`).join('')}</datalist>`)}
        ${group('Como você recebe', chips('mode', { mes: 'Valor por mês', dia: 'Por dia trabalhado' }, x.mode))}<div class="two eq">${field('Quanto entra', moneyIn('amount', x.amount))}<div data-day ${x.mode === 'dia' ? '' : 'hidden'}>${field('Dias por semana', select('days', Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((n) => [n, n])), String(x.days)))}</div></div><div data-day ${x.mode === 'dia' ? '' : 'hidden'}>${field('Custo por dia trabalhado (opcional)', moneyIn('cost', x.cost), 'Combustível, alimentação, taxa. Eu desconto para mostrar o que sobra de verdade.')}</div><p class="note" data-srcsum hidden></p><p class="err" role="alert"></p><button class="btn">${id ? 'Salvar alterações' : 'Adicionar fonte'}</button>${id ? `<button type="button" class="btn ghost" data-act="source-del" data-id="${id}">Excluir</button>` : ''}</form>`); srcSum($('form', sheet));
    },
    plan(_, src) {
      const p = Q.plan(S, today());
      openSheet('Seu plano por dia', `${src || ''}${p.goals.length ? rate(p.perDay, p.need) : ''}<div class="verdict">${judgeHtml(p)}</div>${p.goals.length ? `<h3>Quanto vai para cada meta</h3><dl class="kv">${p.goals.map((x) => `<div><dt>${esc(x.g.name)}, até ${dateShort(x.g.deadline)}</dt><dd>${money(Q.dayR(x.i.need))} por dia</dd></div>`).join('')}</dl><p class="fine">O valor é recalculado todo dia: guardar mais hoje diminui o de amanhã, e pular um dia aumenta um pouco os próximos.</p>` : ''}
        ${p.code === 'sem-renda' ? '<button class="btn" data-act="source">Informar renda</button>' : p.code === 'sem-prazo' ? '<button class="btn" data-act="goal-new">Criar meta com prazo</button>' : p.code === 'falta' ? `<button class="btn" data-act="source" data-id="${''}">Adicionar renda extra</button><button class="btn ghost" data-act="tab" data-id="metas">Rever prazos</button>` : '<button class="btn" data-act="save-day">Guardar o valor de hoje</button>'}`);
    },
    'save-day'() { const p = Q.plan(S, today()), done = p.perDay ? Math.min(1, p.savedToday / p.perDay) : 0; if (!p.goals.length) return sheets.save(); draft(p.goals.map((x) => blank('save', { goalId: x.g.id, amount: Q.dayR(x.i.need * (1 - done)) || Q.dayR(x.i.need) })), { title: 'Guardar o valor de hoje' }); },
    mirror() {
      if (S.demo) return openSheet('Espelhar aparelhos', '<p>Você está vendo dados de exemplo. Para receber os seus de outro aparelho, saia do exemplo primeiro.</p><button class="btn" data-act="demo-exit">Usar com os meus dados</button>');
      if (!Y.linked()) return pairMenu();
      const ps = Y.peers();
      openSheet('Aparelhos espelhados', `<div data-mirror></div><details><summary>Mais opções</summary><div class="row"><button class="btn small ghost" data-act="pair">Conectar outro aparelho</button><button class="btn small ghost" data-act="unlink">Desconectar este aparelho</button></div></details>`); mirrorStatus(); if (ps.length && Y.state() !== 'on') Y.retry();
    },
    pair() { pairMenu(); },
    profile() { openSheet('Dados para o cálculo', `<form data-form="profile">${profileFields()}<button class="btn">Salvar</button></form>`); },
    backup() {
      openSheet('Salvar backup', `<form data-form="backup"><p>O arquivo leva metas, lançamentos e análises. Guarde fora deste aparelho, como no Drive ou no e-mail.</p>${passFields()}<p class="err" role="alert"></p><button class="btn" name="go" value="down">Baixar arquivo</button>${canShare() ? '<button class="btn ghost" name="go" value="share">Enviar para outro app</button>' : ''}</form>`);
    },
    'drive-save'() {
      if (!G.ready) return openSheet('Salvar no Google Drive', `<form data-form="backup">${passFields()}<p class="err" role="alert"></p>${canShare() ? '<p>Toque no botão e escolha Drive na lista de apps.</p><button class="btn" name="go" value="share">Escolher o Drive</button>' : '<p>Baixe o arquivo e envie para o seu Drive.</p><button class="btn" name="go" value="down">Baixar arquivo</button><a class="btn ghost" href="https://drive.google.com/drive/my-drive" target="_blank" rel="noopener">Abrir o Google Drive</a>'}</form>`);
      if (!G.valid()) return connect('save');
      openSheet('Salvar no Google Drive', `<form data-form="backup"><p>Vai para a pasta Quanto Eu Quero do seu Drive. Os 10 backups mais recentes ficam guardados.</p>${passFields()}<p class="err" role="alert"></p><button class="btn" name="go" value="drive">Salvar agora</button></form>`);
    },
    async 'drive-restore'() {
      if (!G.ready) return openSheet('Restaurar do Google Drive', `<p>${phone() ? 'Na tela de arquivos que vai abrir, toque no menu e escolha Drive. Depois selecione o backup.' : 'Baixe o backup do seu Drive e escolha o arquivo aqui.'}</p><button class="btn" data-act="restore-file">Escolher o arquivo</button>${phone() ? '' : '<a class="btn ghost" href="https://drive.google.com/drive/my-drive" target="_blank" rel="noopener">Abrir o Google Drive</a>'}`);
      if (!G.valid()) return connect('restore');
      openSheet('Restaurar do Google Drive', '<div data-drive><p>Buscando seus backups.</p><progress></progress></div>');
      try {
        const l = await G.list(), el = $('[data-drive]', sheet); if (!el) return;
        el.innerHTML = l.length ? `<p>Escolha qual restaurar. Você confere antes de trocar os dados.</p><ul class="list">${l.map((f) => { const d = new Date(f.createdTime), i = f.appProperties || {}; return `<li><button data-act="drive-pick" data-id="${esc(f.id)}"><span>${d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}, ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}<small>${plural(+i.metas || 0, 'meta', 'metas')}, ${plural(+i.registros || 0, 'registro', 'registros')}${i.senha === '1' ? ', com senha' : ''}</small></span></button></li>`; }).join('')}</ul>` : '<p>Ainda não há backup nesta conta do Google. Confira se é a mesma conta que você usou para salvar.</p><button class="btn" data-act="drive-save">Salvar um agora</button>';
      } catch (e) { if ($('[data-drive]', sheet)) driveFail(e, 'restore'); }
    },
    async 'drive-pick'(id) { openSheet('Restaurar do Google Drive', '<div data-drive><p>Baixando o backup.</p><progress></progress></div>'); try { const t = await G.read(id); if ($('[data-drive]', sheet)) await readFile(t); } catch (e) { if ($('[data-drive]', sheet)) driveFail(e, 'restore'); } },
    restore() { openSheet('Restaurar backup', '<p>Onde está o seu backup?</p><button class="btn" data-act="drive-restore">Google Drive</button><button class="btn ghost" data-act="restore-file">Arquivo neste aparelho</button>'); },
    wipe() { openSheet('Apagar tudo?', '<p>Metas, lançamentos e análises somem deste aparelho. Sem um backup, não dá para recuperar.</p><button class="btn" data-act="backup">Salvar backup antes</button><button class="btn danger" data-act="wipe-yes">Apagar meus dados</button>'); },
    voice, photo() { photoEl.click(); },
  };

  // ---------- arquivos ----------
  const canCrypt = () => !!(window.crypto && crypto.subtle);
  const shareAs = () => { try { for (const [e, t] of [['json', 'application/json'], ['txt', 'text/plain']]) if (navigator.canShare && navigator.canShare({ files: [new File(['{}'], 'a.' + e, { type: t })] })) return [e, t]; } catch { /* sem compartilhamento */ } return null; };
  const canShare = () => !!shareAs();
  function download(name, text, type) {
    const u = URL.createObjectURL(new Blob([text], { type })), a = document.createElement('a');
    a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000);
  }
  async function doBackup(pass, how) {
    const share = how === 'share', snap = { ...S, lastBackup: Date.now(), changes: 0 }, text = await Q.pack(snap, pass), name = `quanto-eu-quero-${today()}.json`;
    if (share) { try { await navigator.share({ files: [new File([text], name.replace('json', shareAs()[0]), { type: shareAs()[1] })], title: 'Backup do Quanto Eu Quero' }); } catch (e) { if (e.name === 'AbortError') return false; throw e; } } else if (how === 'drive') await G.save(name.replace('.json', ` ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }).replace(':', 'h')}.json`), text, { metas: String(S.goals.length), registros: String(S.moves.length), senha: pass ? '1' : '0' }); else download(name, text, 'application/json');
    S.lastBackup = snap.lastBackup; S.changes = 0; persist(); render(); return true;
  }
  let incoming = null, pendingText = '';
  async function readFile(text, pass, form) {
    try { incoming = await Q.unpack(text, pass); } catch (e) {
      if (e.message === 'pede-senha') { pendingText = text; return openSheet('Backup com senha', `<form data-form="unlock">${field('Senha do backup', '<input type="password" name="pass" autocomplete="off" autofocus>')}<p class="err" role="alert"></p><button class="btn">Abrir backup</button></form>`); }
      if (e.message === 'senha' && form) return fail(form, 'A senha não abre este arquivo. Confira e tente de novo.', form.pass);
      return openSheet('Não é um backup válido', '<p>Este arquivo não foi criado pelo Quanto Eu Quero ou está incompleto. Procure um arquivo com nome como quanto-eu-quero-2026-12-21.json.</p><button class="btn" data-act="restore">Escolher outro backup</button>');
    }
    const s = incoming.state, total = Q.active(s).reduce((t, g) => t + Q.saved(s, g.id), 0), d = Date.parse(incoming.exported);
    openSheet('Restaurar este backup?', `<dl><div><dt>Criado em</dt><dd>${d ? dateLong(Q.dayKey(d)) : 'Data desconhecida'}</dd></div><div><dt>Metas</dt><dd>${s.goals.length}</dd></div><div><dt>Registros</dt><dd>${s.moves.length}</dd></div><div><dt>Total guardado</dt><dd>${money(total)}</dd></div></dl>${S.ready && !S.demo ? '<p>Ele substitui o que está neste aparelho. Uma cópia dos dados atuais fica em Ajustes, caso queira voltar.</p>' : ''}<button class="btn" data-act="restore-yes">Restaurar</button><button class="btn ghost" data-act="close">Cancelar</button>`);
  }
  fileEl.addEventListener('change', async () => { const f = fileEl.files[0]; fileEl.value = ''; if (!f) return; readFile(f.size > 2e7 ? '' : await f.text()); });
  function ics() {
    const d = today().replace(/-/g, '');
    download('lembrete-quanto-eu-quero.ics', ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Quanto Eu Quero//PT', 'BEGIN:VEVENT', `UID:${Q.uid()}@quantoeuquero`, `DTSTAMP:${d}T000000Z`, `DTSTART:${d}T200000`, 'DURATION:PT5M', 'RRULE:FREQ=DAILY', 'SUMMARY:Anotar os gastos de hoje', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Anotar os gastos de hoje', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n'), 'text/calendar');
  }

  // ---------- ações ----------
  const remain = () => { const b = Q.budget(S, today()); return b && b.free > 0 ? ` Restam ${money(Math.floor(b.perDay / 100) * 100)} por dia até o fim do mês.` : ''; };
  const acts = {
    tab(id) { tab = id; showAll = false; closeSheet(); render(); scrollTo(0, 0); }, close: closeSheet,
    start() { step = 1; render(); }, skip() { finishStart(); },
    demo() { S = Q.demo(Date.now()); persist(); render(); },
    'demo-exit'() { closeSheet(); S = Q.empty(); step = 0; tab = 'hoje'; persist(); render(); },
    example(t) { handle(t); }, type() { closeSheet(); setTimeout(() => say.focus(), 60); }, retype(t) { closeSheet(); say.value = t; syncAsk(); setTimeout(() => say.focus(), 60); },
    scan, 'show-qr': showQr, 'pair-yes'() { Y.pairYes(''); }, 'pair-no'() { Y.pairNo(); closeSheet(); },
    unlink() { openSheet('Desconectar este aparelho?', '<p>Os dados continuam aqui, mas param de se atualizar com os outros. Para voltar, leia um novo QR code.</p><p>Se você perdeu um aparelho, desconecte os que ficaram e conecte entre eles de novo. O perdido deixa de receber dados novos.</p><button class="btn" data-act="unlink-yes">Desconectar</button><button class="btn ghost" data-act="close">Cancelar</button>'); },
    'unlink-yes'() { Y.unlink(); closeSheet(); render(); toast('Aparelho desconectado'); },
    'use-date'(d, b) { b.form.deadline.value = d; goalPreview(b.form); },
    'source-del'(id) { closeSheet(); toast('Fonte de renda excluída', change((s) => { s.sources = s.sources.filter((x) => x.id !== id); s.moves.forEach((m) => { if (m.src === id) m.src = ''; }); })); },
    'voice-end'() { if (rec) rec.stop(); },
    alt(v, b) { const f = b.form, i = f.price || f.amount; i.value = Q.num(+v); i.dispatchEvent(new Event('input', { bubbles: true })); },
    'item-del'(_, b) { const f = b.form; b.closest('.item').remove(); if ($$('.item', f).length === 1) { $('[data-act=item-del]', f).remove(); $('.btn', f).textContent = 'Registrar'; } },
    'to-want'(_, b) { const f = b.form, img = $('.shot', f), it = $('.item', f), g = (n) => $(`[name=${n}]`, it).value; sheets.want('', { name: g('note'), price: Q.parseMoney(g('amount')), source: img ? img.outerHTML : '', amounts: lastDoc ? lastDoc.amounts : [] }); },
    none() { closeSheet(); if (S.moves.some((m) => m.type === 'none' && m.day === today())) return toast('Hoje já está marcado como dia sem gastos'); toast('Dia sem gastos registrado', change((s) => addMove(s, { type: 'none' }))); },
    'show-all'() { showAll = true; render(); }, theme(id) { S.theme = id; persist(); render(); }, ics,
    'restore-file'() { fileEl.click(); }, 'drive-login'(next) { G.login(next); }, async 'drive-leave'() { await G.leave(); render(); toast('Google Drive desconectado'); },
    'restore-yes'() {
      if (!incoming) return;
      try { if (S.ready && !S.demo) localStorage.setItem(PREV, JSON.stringify(S)); } catch { /* sem espaço para a cópia */ }
      { const old = S, now = Date.now(); S = incoming.state; S.goals.concat(S.moves, S.wishes, S.sources).forEach((x) => { x.u = now; }); S.pu = now; for (const k of ['goals', 'moves', 'wishes', 'sources']) for (const x of old[k]) if (!S[k].some((y) => y.id === x.id)) S.gone[x.id] = now; if (old.demo) S.gone = {}; } incoming = null; Y.changed(); pendingText = ''; tab = 'hoje'; persist(); keep(); closeSheet(); render(); toast('Backup restaurado');
    },
    'undo-restore'() { try { const p = Q.clean(JSON.parse(localStorage.getItem(PREV))); if (!p) return; localStorage.setItem(PREV, JSON.stringify(S)); const old = S; S = p; S.goals.concat(S.moves, S.wishes, S.sources).forEach((x) => { x.u = Date.now(); }); Q.stamp(old, S, Date.now()); Y.changed(); persist(); render(); toast('Dados anteriores de volta'); } catch { toast('Não foi possível abrir a cópia anterior'); } },
    'wipe-yes'() { Y.unlink(); try { localStorage.removeItem(PREV); } catch { /* nada a limpar */ } S = Q.empty(); step = 0; tab = 'hoje'; persist(); closeSheet(); render(); },
    'wish-del'(id) { closeSheet(); toast('Análise excluída', change((s) => { s.wishes = s.wishes.filter((w) => w.id !== id); })); },
    'move-del'(id) {
      const m = S.moves.find((x) => x.id === id);
      if (m && m.type === 'save' && Q.saved(S, m.goalId) < m.amount) return openSheet('Não dá para excluir', '<p>Parte deste aporte já foi retirada da meta. Exclua a retirada primeiro.</p><button class="btn" data-act="close">Entendi</button>');
      closeSheet(); toast('Lançamento excluído', change((s) => { s.moves = s.moves.filter((x) => x.id !== id); }));
    },
    'goal-main'(id) { closeSheet(); change((s) => { s.main = id; }); toast('Meta principal atualizada'); },
    'goal-done'(id) { closeSheet(); toast('Meta concluída', change((s) => { s.goals.find((g) => g.id === id).archived = true; })); },
    'goal-reopen'(id) { closeSheet(); change((s) => { s.goals.find((g) => g.id === id).archived = false; }); },
    'goal-del'(id) { closeSheet(); toast('Meta e aportes dela excluídos', change((s) => { s.goals = s.goals.filter((g) => g.id !== id); s.moves = s.moves.filter((m) => m.goalId !== id); })); },
    async install() { if (!installEvt) return installHelp(); const e = installEvt; installEvt = null; e.prompt(); await e.userChoice; render(); }, 'install-hide'() { hideInstall(); render(); },
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act, id = b.dataset.id;
    if (acts[a]) acts[a](id, b); else if (sheets[a]) sheets[a](id);
  });
  function finishStart() { const e = Q.empty(); S.ready = true; tab = 'hoje'; commit(e); keep(); }
  const keep = () => { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); };
  const syncAsk = () => ask.classList.toggle('typing', !!say.value.trim());

  document.addEventListener('input', (e) => {
    const f = e.target.form, n = e.target.name; if (e.target === say) return syncAsk(); if (!f) return;
    e.target.removeAttribute('aria-invalid'); const er = $('.err', f); if (er) er.textContent = '';
    if (n === 'price') $('[data-verdict]', f).innerHTML = verdictHtml(Q.parseMoney(e.target.value));
    if (n === 'want') $('[data-want]', f).textContent = e.target.value;
    if (f.dataset.form === 'source') { if (n === 'mode') $$('[data-day]', f).forEach((x) => { x.hidden = f.mode.value !== 'dia'; }); if (n === 'type' && !f.dataset.id && e.target.value === 'extra' && !f.amount.value) { f.mode.value = 'dia'; $$('[data-day]', f).forEach((x) => { x.hidden = false; }); } srcSum(f); return; }
    if (n === 'extra') $('[data-extra]', f).hidden = !e.target.checked;
    if ($('[data-goalplan]', f) && /^(target|deadline|perday|kind)$/.test(n)) goalPreview(f, n);
    if (n === 'type') e.target.closest('.item').className = 'item t-' + e.target.value;
    if (n === 'keep') $('[data-keep]', f).hidden = !e.target.checked;
    if (n === 'pass') { const p = $('[data-pass2]', f); if (p) p.hidden = !e.target.value; }
    if (n === 'kind') { f.name.placeholder = PLACE[e.target.value]; $('[data-hint]', f).textContent = HINT[e.target.value] || ''; }
  });
  document.addEventListener('focusout', (e) => { if (e.target.closest && e.target.closest('.money')) { const v = Q.parseMoney(e.target.value); if (v) e.target.value = Q.num(v); } });
  photoEl.addEventListener('change', () => { const f = photoEl.files[0]; photoEl.value = ''; readImage(f); });
  addEventListener('paste', (e) => { const f = [...(e.clipboardData ? e.clipboardData.files : [])].find((x) => x.type.startsWith('image/')); if (f) { e.preventDefault(); readImage(f); } });
  addEventListener('dragover', (e) => e.preventDefault());
  addEventListener('drop', (e) => { e.preventDefault(); const f = e.dataTransfer && e.dataTransfer.files[0]; if (f) readImage(f); });

  const goodDay = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v) && v <= today() ? v : today());
  const forms = {
    ask() { const t = say.value.trim(); if (!t) return say.focus(); say.value = ''; syncAsk(); say.blur(); handle(t); },
    draft(f) {
      const its = $$('.item', f).map((el) => { const g = (n) => $(`[name=${n}]`, el); return { el, type: g('type').value, amount: Q.parseMoney(g('amount').value), note: g('note').value.trim(), cat: g('cat').value, goalId: g('goal').value, motive: g('motive').value, src: S.sources.length ? g('src').value : '', day: goodDay(g('day').value), a: g('amount') }; });
      const bal = {};
      for (const x of its) {
        if (!x.amount) return fail(f, 'Informe o valor.', x.a);
        if (x.type === 'save') bal[x.goalId] = (bal[x.goalId] ?? Q.saved(S, x.goalId)) + x.amount;
        if (x.type === 'take') { bal[x.goalId] = (bal[x.goalId] ?? Q.saved(S, x.goalId)) - x.amount; if (bal[x.goalId] < 0) return fail(f, `Esta meta tem ${money(Q.saved(S, x.goalId))}.`, x.a); }
      }
      const undo = change((s) => { its.forEach((x) => { const go = x.type === 'save' || x.type === 'take', sp = x.type === 'spend'; if (sp) s.moves = s.moves.filter((m) => !(m.type === 'none' && m.day === x.day)); addMove(s, { type: x.type, amount: x.amount, day: x.day, note: go && x.type === 'save' ? '' : x.note, cat: sp ? x.cat : '', motive: sp ? x.motive : '', goalId: go ? x.goalId : '', src: x.type === 'income' ? x.src : '' }); }); });
      const inc = its.filter((x) => x.type === 'income').reduce((a, x) => a + x.amount, 0), sv = its.find((x) => x.type === 'save');
      if (inc && !sv && Q.active(S).length) { sheets.split(inc); return toast('Recebimento registrado', undo); }
      closeSheet();
      if (its.length > 1) return toast(`${its.length} lançamentos registrados.${remain()}`, undo);
      if (sv) { const g = S.goals.find((x) => x.id === sv.goalId), i = Q.goalInfo(S, g, today()); return toast(i.done ? `${g.name} atingiu o valor. Abra a meta para concluir.` : `${money(sv.amount)} em ${g.name}. Faltam ${money(i.left)}.`, undo); }
      toast(`${money(its[0].amount)} registrados.${its[0].type === 'spend' ? remain() : ''}`, undo);
    },
    split(f) {
      const v = Q.parseMoney(f.amount.value), total = +f.dataset.total; if (!v) return fail(f, 'Informe quanto separar.', f.amount); if (v > total) return fail(f, `Entraram ${money(total)}.`, f.amount);
      const id = f.goal.value, undo = change((s) => { addMove(s, { type: 'save', amount: v, goalId: id }); s.profile.rate = Math.min(100, Math.max(1, Math.round(v / total * 100))); }); closeSheet(); toast(`${money(v)} em ${S.goals.find((g) => g.id === id).name}`, undo);
    },
    'first-goal'(f) { const g = readGoal(f); if (!g) return; S.goals.push({ id: Q.uid(), created: today(), archived: false, color: Q.COLORS[0], ...g }); S.main = S.goals[S.goals.length - 1].id; step = 2; render(); },
    goal(f) {
      const g = readGoal(f); if (!g) return; const id = f.dataset.id;
      if (id) { change((s) => Object.assign(s.goals.find((x) => x.id === id), g)); sheets.goal(id); return; }
      const nid = Q.uid(); change((s) => { s.goals.push({ id: nid, created: today(), archived: false, color: Q.COLORS[0], ...g }); if (!Q.active(s).some((x) => x.id === s.main)) s.main = nid; }); sheets.goal(nid);
    },
    'first-money'(f) {
      const v = (n) => Q.parseMoney(f[n].value), fixed = v('fixed'), x = f.extra.checked, xa = v('xamount');
      if (x && !xa) return fail(f, 'Informe quanto você tira por dia, ou desmarque a renda extra.', f.xamount);
      S.profile.living = v('living'); if (fixed) S.sources.push({ id: Q.uid(), name: 'Renda principal', type: 'fixo', mode: 'mes', amount: fixed, cost: 0, days: 1 });
      if (x) S.sources.push({ id: Q.uid(), name: f.xname.value.trim() || 'Renda extra', type: 'extra', mode: 'dia', amount: xa, cost: v('xcost'), days: +f.xdays.value }); finishStart();
    },
    source(f) {
      const amount = Q.parseMoney(f.amount.value), type = f.type.value, id = f.dataset.id, name = f.name.value.trim() || (type === 'extra' ? 'Renda extra' : 'Renda fixa'); if (!amount) return fail(f, 'Informe quanto entra.', f.amount);
      const x = { name, type, mode: f.mode.value, amount, cost: f.mode.value === 'dia' ? Q.parseMoney(f.cost.value) : 0, days: +f.days.value };
      const u = change((s) => { const y = s.sources.find((z) => z.id === id); if (y) Object.assign(y, x); else s.sources.push({ id: Q.uid(), ...x }); }), p = Q.plan(S, today()); closeSheet();
      toast(p.goals.length ? { fixa: 'Renda atualizada. As metas cabem na renda fixa.', extra: `Renda atualizada. As metas cabem com ${money(Q.dayR(p.extraNeed / 30))} por dia de extra.`, falta: `Renda atualizada. Ainda faltam ${perMonth(p.gap)} por mês.` }[p.code] || 'Renda atualizada' : 'Renda atualizada', u);
    },
    pair(f) { Y.pairYes(f.drop.value); },
    profile(f) {
      const hours = Math.round(parseFloat(f.hours.value.replace(',', '.')) || 0);
      if (hours < 0 || hours > 744) return fail(f, 'Um mês tem no máximo 744 horas. Confira o número.', f.hours);
      const np = { name: f.name.value.trim(), hours, living: Q.parseMoney(f.living.value) }; change((s) => Object.assign(s.profile, np)); closeSheet(); toast('Dados atualizados');
    },
    want(f, go) {
      const price = Q.parseMoney(f.price.value), name = f.name.value.trim();
      if (!name) return fail(f, 'Informe o produto.', f.name); if (!price) return fail(f, 'Informe o preço.', f.price);
      if (go === 'buy') return draft([blank('spend', { amount: price, note: name, cat: P.category(P.plain(name)) || 'compras' })]);
      const w = { id: Q.uid(), name, price, want0: +f.want.value, want1: null, feel: '', created: Date.now(), until: Date.now() + f.wait.value * 36e5, status: 'wait', decided: 0 };
      const u = change((s) => { s.wishes.push(w); }); closeSheet(); toast(`Em análise. Decida em ${waitTxt(w.until - Date.now())}.`, u);
    },
    decide(f, go) {
      const id = f.dataset.id, w = S.wishes.find((x) => x.id === id), want1 = +f.want.value, g = Q.mainGoal(S);
      const set = (s, st) => Object.assign(s.wishes.find((x) => x.id === id), { status: st, want1, decided: Date.now() });
      if (go === 'buy') { const u = change((s) => { set(s, 'bought'); addMove(s, { type: 'spend', amount: w.price, note: w.name, cat: P.category(P.plain(w.name)) || 'compras', motive: 'valeu' }); }); closeSheet(); return toast('Compra registrada como gasto planejado', u); }
      let v = 0; if (g && f.keep.checked) { v = Q.parseMoney(f.amount.value); if (!v) return fail(f, 'Informe o valor a guardar, ou desmarque a opção.', f.amount); }
      const u = change((s) => { set(s, 'dropped'); if (v) addMove(s, { type: 'save', amount: v, goalId: g.id }); }); closeSheet(); toast(v ? `Compra descartada. ${money(v)} em ${g.name}.` : `Compra descartada. ${money(w.price)} continuam com você.`, u);
    },
    move(f) {
      const id = f.dataset.id, m = S.moves.find((x) => x.id === id), v = Q.parseMoney(f.amount.value); if (!v) return fail(f, 'Informe o valor.', f.amount);
      if (m.goalId) { const next = Q.saved(S, m.goalId) + (m.type === 'save' ? v - m.amount : m.amount - v); if (next < 0) return fail(f, 'Com esse valor a meta ficaria negativa.', f.amount); }
      const x = { amount: v, note: f.note.value.trim(), day: goodDay(f.day.value) };
      if (m.type === 'spend') Object.assign(x, { cat: f.cat.value, motive: f.motive.value });
      closeSheet(); toast('Alterações salvas', change((s) => Object.assign(s.moves.find((y) => y.id === id), x)));
    },
    async backup(f, go) {
      const p = f.pass ? f.pass.value : ''; if (p && p !== f.pass2.value) return fail(f, 'As duas senhas estão diferentes.', f.pass2);
      if (go === 'drive') { $$('button', f).forEach((x) => { x.disabled = true; }); $('.btn', f).textContent = 'Salvando'; }
      try { if (await doBackup(p, go)) { closeSheet(); toast({ share: 'Backup enviado', drive: 'Backup salvo no Google Drive' }[go] || 'Backup baixado'); } } catch (e) { if (go === 'drive') return driveFail(e, 'save'); fail(f, 'Não foi possível criar o arquivo aqui. Tente baixar em vez de enviar.'); }
    },
    unlock(f) { if (!f.pass.value) return fail(f, 'Digite a senha.', f.pass); return readFile(pendingText, f.pass.value, f); },
  };
  let busy = false;
  document.addEventListener('submit', async (e) => {
    const f = e.target; if (!f.dataset.form) return; e.preventDefault(); if (busy) return;
    if (f.dataset.id && ['move', 'decide'].includes(f.dataset.form) && !S.moves.concat(S.wishes).some((x) => x.id === f.dataset.id)) { closeSheet(); return toast('Este registro foi excluído no outro aparelho'); }
    if (f.dataset.form === 'goal' && f.dataset.id && !S.goals.some((x) => x.id === f.dataset.id)) { closeSheet(); return toast('Esta meta foi excluída no outro aparelho'); }
    busy = true; try { await forms[f.dataset.form](f, e.submitter && e.submitter.value); } finally { busy = false; }
  });

  // ---------- comportamento de app ----------
  // O iPhone amplia a tela ao tocar em campos; maximum-scale impede isso e não bloqueia a pinça de quem precisa ampliar
  const apple = /iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  if (apple || matchMedia('(display-mode: standalone)').matches) $('meta[name=viewport]').content += ',maximum-scale=1';
  // Teclado aberto: a barra de abas sai e o campo encosta no teclado
  const vv = window.visualViewport; if (vv) { const kb = () => { const h = vv.scale > 1.05 ? 0 : Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop)), r = document.documentElement; r.classList.toggle('kb', h > 120); r.style.setProperty('--kb', (h > 120 ? h : 0) + 'px'); }; vv.addEventListener('resize', kb); vv.addEventListener('scroll', kb); }
  // Arrastar a janela para baixo fecha
  let drag = null;
  sheet.addEventListener('touchstart', (e) => { if (innerWidth < 900 && e.touches.length === 1 && e.target.closest('.sheet-in>header') && !e.target.closest('button')) drag = { y: e.touches[0].clientY, d: 0 }; }, { passive: true });
  sheet.addEventListener('touchmove', (e) => { if (!drag) return; drag.d = Math.max(0, e.touches[0].clientY - drag.y); sheet.style.transition = 'none'; sheet.style.transform = `translateY(${drag.d}px)`; e.preventDefault(); }, { passive: false });
  const drop = () => { if (!drag) return; const d = drag.d; drag = null; sheet.style.transition = sheet.style.transform = ''; if (d > 90) closeSheet(); };
  sheet.addEventListener('touchend', drop); sheet.addEventListener('touchcancel', drop);

  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', render);
  if (history.state && history.state.sheet) history.replaceState(null, '');
  render();
  const gb = G.back(); if (gb) { if (S.ready) tab = 'ajustes'; render(); setTimeout(() => (gb.error ? openSheet('Não foi possível conectar', `<p>${{ negado: 'Você cancelou no Google. Nada foi alterado.', permissao: 'A permissão para o Drive ficou desmarcada na tela do Google. Tente de novo e marque a caixa.' }[gb.error] || 'O login não foi concluído. Tente de novo.'}</p><button class="btn" data-act="drive-${gb.next === 'restore' ? 'restore' : 'save'}">Tentar de novo</button>`) : sheets[gb.next === 'restore' ? 'drive-restore' : 'drive-save']()), 50); }
  const pk = Y.parse(location.href); if (/#espelhar=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
  if (pk && !S.demo) joinPair(pk); else Y.start();
  addEventListener('hashchange', () => { const k = Y.parse(location.href); if (k) { history.replaceState(null, '', location.pathname); if (!S.demo) joinPair(k); } });
  const a = new URLSearchParams(location.search).get('acao'); if (location.search) history.replaceState(null, '', location.pathname);
  if (S.ready) {
    if (a === 'imagem' && window.caches) caches.open('qeq-compartilhado').then(async (c) => { const r = await c.match('./imagem'); await c.delete('./imagem'); if (r) { const b = await r.blob(); readImage(new File([b], 'imagem', { type: r.headers.get('content-type') || b.type })); } }).catch(() => {});
    else if ({ quero: 1, gastei: 1, guardar: 1, foto: 1, falar: 1 }[a]) ({ quero: () => sheets.want(), gastei: () => sheets.spend(), guardar: () => sheets.save(), foto: () => say.focus(), falar: voice })[a]();
  }
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
