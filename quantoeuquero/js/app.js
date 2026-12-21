(function () {
  'use strict';
  const Q = window.QEQ, KEY = 'quantoeuquero:dados', PREV = 'quantoeuquero:antes';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $('#app'), sheet = $('#sheet'), toastEl = $('#toast'), fileEl = $('#file');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = Q.money, today = () => Q.dayKey(Date.now());
  const plural = (n, a, b) => `${n.toLocaleString('pt-BR')} ${n === 1 ? a : b}`;
  const days = (n) => plural(n, 'dia', 'dias');

  // ---------- dados ----------
  let S = load(), tab = 'hoje', step = 0, storageOk = true, lastKey = today();
  function load() {
    try { const r = localStorage.getItem(KEY); return (r && Q.clean(JSON.parse(r))) || Q.empty(); } catch { return Q.empty(); }
  }
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); storageOk = true; } catch { storageOk = false; }
  }
  function change(fn) {
    const before = JSON.stringify(S);
    fn(S); S.changes++; persist(); render();
    return () => { S = JSON.parse(before); persist(); render(); };
  }
  addEventListener('storage', (e) => { if (e.key === KEY) { S = load(); render(); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && S.ready && (lastKey !== today() || S.wishes.some((w) => w.status === 'wait'))) { lastKey = today(); render(); } });
  const addMove = (s, m) => s.moves.push({ id: Q.uid(), type: '', amount: 0, day: today(), ts: Date.now(), goalId: '', note: '', cat: '', motive: '', feel: '', ...m });

  // ---------- textos de data ----------
  const fmtDay = (k, o) => Q.fromKey(k).toLocaleDateString('pt-BR', o);
  const dateLong = (k) => fmtDay(k, { day: 'numeric', month: 'long', ...(k.slice(0, 4) !== today().slice(0, 4) ? { year: 'numeric' } : {}) });
  const relDay = (k) => { const d = Q.diffDays(k, today()); return d === 0 ? 'Hoje' : d === 1 ? 'Ontem' : dateLong(k); };
  const hoursTxt = (h) => (h < 1 ? plural(Math.max(1, Math.round(h * 60)), 'minuto', 'minutos') : plural(h < 10 ? Math.round(h * 2) / 2 : Math.round(h), 'hora', 'horas'));
  const waitTxt = (ms) => { const h = Math.ceil(ms / 36e5); return h <= 1 ? 'menos de 1 hora' : h < 48 ? `${h} horas` : days(Math.ceil(h / 24)); };

  // ---------- ícones ----------
  const I = (d) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const icons = {
    hoje: I('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>'),
    metas: I('<rect x="3" y="6" width="18" height="12" rx="1.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5v5M17.5 9.5v5"/>'),
    vontades: I('<path d="M7 3h10M7 21h10M8 3c0 5 8 5.500 8 9s-8 4-8 9M16 3c0 5-8 5.500-8 9s8 4 8 9"/>'),
    gastos: I('<path d="M4 20h16M6.500 20v-6M12 20V5M17.500 20v-9"/>'),
    ajustes: I('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
    mais: I('<path d="M12 5v14M5 12h14"/>'), fechar: I('<path d="m6 6 12 12M18 6 6 18"/>'),
  };

  // ---------- cédula ----------
  const LINES = 44, cache = {};
  function rosette(id, pct, from) {
    const paths = cache[id] || (cache[id] = Q.rosette(id, LINES, 100));
    const n = pct > 0 ? Math.max(1, Math.floor(pct * LINES + 1e-9)) : 0;
    const f = from === undefined ? n : from > 0 ? Math.max(1, Math.floor(from * LINES + 1e-9)) : 0;
    return `<svg class="rosette" viewBox="-104 -104 208 208" aria-hidden="true"><path class="ghost" d="${paths.filter((_, k) => k >= n && k % 3 === 0).join('')}"/>${f ? `<path d="${paths.slice(0, f).join('')}"/>` : ''}${paths.slice(f, n).map((d, k) => `<path class="new" pathLength="1" style="animation-delay:${300 + k * 90}ms" d="${d}"/>`).join('')}</svg>`;
  }
  function note(g, o = {}) {
    const i = Q.goalInfo(S, g, today()), tag = o.act ? 'button' : 'div';
    const foot = i.done ? 'Completa' : o.foot || `Faltam ${money(i.left)}`;
    return `<${tag} class="note c-${g.color} ${o.cls || ''}" ${o.act ? `data-act="goal" data-id="${g.id}"` : ''}>
      ${rosette(g.id, i.pct, o.from)}
      <span class="note-name">${esc(g.name)}</span>
      <span class="note-amount"><small>R$</small>${Q.num(i.have)}</span>
      <span class="note-foot"><span>de ${money(g.target)}</span><span>${foot}</span></span>
      <span class="sr">${Math.round(i.pct * 100)}% impressa</span></${tag}>`;
  }
  function planLine(g) {
    const i = Q.goalInfo(S, g, today());
    if (i.done) return 'Você chegou lá. Use o dinheiro para o que ele nasceu, ou comece outra meta.';
    const a = [];
    if (i.daysLeft !== null && i.daysLeft > 0) a.push(`Para chegar em ${dateLong(g.deadline)}, são ${money(Math.ceil(i.need / 100) * 100)} por dia ou ${money(Math.ceil(i.need * Math.min(7, i.daysLeft) / 100) * 100)} por semana.`);
    else if (i.daysLeft !== null) a.push('A data que você marcou já passou. A meta continua valendo: escolha uma nova data quando quiser.');
    if (i.eta) a.push(`No seu ritmo atual, ela fica completa por volta de ${dateLong(i.eta)}.`);
    else if (!i.have) a.push('O primeiro valor é o que mais importa, mesmo que seja pequeno.');
    else a.push('Nenhum valor entrou nos últimos 30 dias. Recomece com o que couber hoje.');
    return a.join(' ');
  }

  // ---------- uma observação por vez ----------
  function insight() {
    const t = today(), m = Q.spendStats(S, Q.addDays(t, -29), t), imp = m.list.filter((x) => x.motive === 'impulso');
    const impTotal = imp.reduce((a, x) => a + x.amount, 0);
    const byFeel = {}; imp.forEach((x) => { if (x.feel) (byFeel[x.feel] ||= { n: 0, v: 0 }, byFeel[x.feel].n++, byFeel[x.feel].v += x.amount); });
    const f = Object.entries(byFeel).sort((a, b) => b[1].n - a[1].n || b[1].v - a[1].v)[0];
    if (f && f[1].n >= 2 && !S.plans[f[0]]) return { t: `${Q.FEELS[f[0]]} apareceu em ${f[1].n} compras por impulso nos últimos 30 dias, somando ${money(f[1].v)}. Quer combinar com você mesmo o que fazer na próxima vez?`, b: 'Criar meu combinado', act: 'plan', id: f[0] };
    const g = Q.mainGoal(S);
    if (impTotal && g) { const p = Math.round(impTotal / g.target * 100); if (p >= 3) return { t: `Os impulsos dos últimos 30 dias somam ${money(impTotal)}. É o mesmo que ${p}% de "${g.name}". Segurar um deles já aparece na cédula.` }; }
    const w = Q.wishStats(S);
    if (w.decided >= 2 && w.fall >= 1) return { t: `Quando você espera, sua vontade cai em média ${w.fall.toFixed(1).replace('.', ',')} pontos. O tempo está trabalhando a seu favor.` };
    if (!S.profile.income || !S.profile.hours) return { t: 'Diga quanto você ganha e quantas horas trabalha, e o app mostra cada preço em horas da sua vida.', b: 'Preencher', act: 'profile' };
    if (!m.list.length) return { t: 'Durante uma semana, só anote. Não precisa cortar nada ainda. Enxergar para onde o dinheiro vai já é metade do caminho.' };
    return { t: 'Guardar primeiro e gastar depois funciona melhor do que guardar o que sobra. Quando receber, anote em "Recebi" e separe a parte da meta na hora.' };
  }

  // ---------- telas ----------
  const TABS = { hoje: 'Hoje', metas: 'Metas', vontades: 'Vontades', gastos: 'Gastos', ajustes: 'Ajustes' };
  function render() {
    const dark = S.theme === 'escuro' || (S.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    $('meta[name=theme-color]').content = dark ? '#0C2329' : '#E1EAE9';
    if (!S.ready) return renderStart();
    const ready = S.wishes.filter((w) => w.status === 'wait' && w.until <= Date.now()).length;
    const link = (k) => `<button class="tab" data-act="tab" data-id="${k}" ${tab === k ? 'aria-current="page"' : ''}>${icons[k]}<span>${TABS[k]}</span>${k === 'vontades' && ready ? `<b class="dot"><span class="sr">${ready} para decidir</span></b>` : ''}</button>`;
    const y = scrollY;
    app.innerHTML = `<div class="shell"><nav class="nav" aria-label="Principal"><p class="brand">Quanto<br>Eu Quero</p>${link('hoje')}${link('metas')}<button class="add" data-act="add">${icons.mais}<span>Registrar</span></button>${link('vontades')}${link('gastos')}<span class="desk">${link('ajustes')}</span></nav>
      <main id="main" class="view-${tab}">${S.demo ? '<p class="banner">Você está vendo dados de exemplo. <button class="link" data-act="demo-exit">Começar o meu</button></p>' : ''}${storageOk ? '' : '<p class="banner bad">Este navegador não está deixando salvar os dados. Baixe um backup em Ajustes antes de fechar.</p>'}${views[tab]()}</main></div>`;
    scrollTo(0, y);
  }
  const head = (t, extra = '') => `<header class="head"><h1>${t}</h1>${extra || `<button class="icon mob" data-act="tab" data-id="ajustes" aria-label="Ajustes">${icons.ajustes}</button>`}</header>`;

  function weekBars(n) {
    const w = Q.lastDays(S, n, today()), max = Math.max(1, ...w.map((d) => d.total));
    return `<div class="bars" role="img" aria-label="Gastos dos últimos ${n} dias: ${w.map((d) => `${fmtDay(d.day, { weekday: 'long' })} ${money(d.total)}`).join(', ')}">${w.map((d) => `<div class="${d.day === today() ? 'now' : ''}"><em>${d.total ? Q.num(Math.round(d.total / 100) * 100) : d.seen ? '0' : ''}</em><i style="height:${d.total ? Math.max(4, d.total / max * 100) : 0}%"></i><span>${fmtDay(d.day, { weekday: 'short' }).slice(0, 3)}</span></div>`).join('')}</div>`;
  }
  function breathBlock() {
    const b = Q.breath(S);
    if (!b) return `<section><h2>Seu fôlego</h2><p>Fôlego é quantos dias você vive com a sua reserva, sem depender de ninguém. Para calcular, falta seu custo de vida por mês.</p><button class="btn small" data-act="profile">Informar custo de vida</button></section>`;
    const next = Q.STEPS.find(([d]) => d > b.days), prev = [...Q.STEPS].reverse().find(([d]) => d <= b.days);
    const goalV = next && Math.ceil(next[0] * S.profile.living / 30) - b.reserve;
    const at = Q.STEPS.filter(([d]) => d <= b.days).length;
    return `<section><h2>Seu fôlego</h2><p class="big">${days(b.days)}</p><p>${b.reserve ? 'É o tempo que sua reserva de emergência paga seu custo de vida.' : 'Quando você guardar em uma meta do tipo Emergência, o fôlego começa a crescer.'} ${next ? `Faltam ${money(goalV)} para ${prev ? 'subir para' : 'chegar a'} ${next[1]}.` : 'Um ano inteiro de liberdade.'}</p>
      <ol class="ladder">${Q.STEPS.map(([, l], i) => `<li class="${i < at ? 'on' : ''}">${l}</li>`).join('')}</ol></section>`;
  }
  function readyWish(w) {
    return `<div class="ready"><div><p class="ready-t">${esc(w.name)}, ${money(w.price)}</p><p>A espera acabou. Na hora, sua vontade era ${w.want0} de 10.</p></div><button class="btn hot" data-act="decide" data-id="${w.id}">E agora, quanto?</button></div>`;
  }
  const views = {
    hoje() {
      const g = Q.mainGoal(S), t = today(), d = Q.spendStats(S, t, t), ready = S.wishes.filter((w) => w.status === 'wait' && w.until <= Date.now()), ins = insight();
      const seen = S.moves.some((m) => m.day === t), n = S.profile.name.trim().split(/\s+/)[0];
      return head(n ? `Oi, ${esc(n)}` : fmtDay(t, { weekday: 'long', day: 'numeric', month: 'long' })) + `
      <div class="cols"><div>
        ${g ? note(g, { act: 1, cls: 'hero' }) : `<div class="blank"><p>Toda cédula começa em branco. Para que você quer guardar dinheiro?</p><button class="btn" data-act="goal-new">Criar uma meta</button></div>`}
        ${g && g.why ? `<p class="why">${esc(g.why)}</p>` : ''}
        <div class="duo"><button class="btn" data-act="save">Guardar dinheiro</button><button class="btn hot" data-act="want">Quero comprar</button></div>
        ${ready.map(readyWish).join('')}
        <section><h2>Gastos de hoje</h2><p class="big">${money(d.total)}</p>${weekBars(7)}
        <div class="row"><button class="btn small" data-act="spend">Anotar gasto</button>${seen ? '' : '<button class="btn small ghost" data-act="none">Hoje não gastei nada</button>'}</div></section>
      </div><div>
        <section class="tip"><p>${esc(ins.t)}</p>${ins.b ? `<button class="btn small" data-act="${ins.act}" data-id="${ins.id || ''}">${ins.b}</button>` : ''}</section>
        ${breathBlock()}
        ${backupDue() ? `<section><h2>Proteja seus dados</h2><p>Eles existem só neste aparelho. ${S.lastBackup ? `Seu último backup foi há ${days(Math.floor((Date.now() - S.lastBackup) / Q.DAY))}.` : 'Você ainda não fez nenhum backup.'}</p><button class="btn small" data-act="backup">Salvar backup</button></section>` : ''}
      </div></div>`;
    },
    metas() {
      const a = Q.active(S), done = S.goals.filter((g) => g.archived), total = a.reduce((t, g) => t + Q.saved(S, g.id), 0);
      return head('Metas') + (a.length ? `<p class="lead">Você tem ${money(total)} guardados.</p><div class="notes">${a.map((g) => note(g, { act: 1 })).join('')}<button class="blank-note" data-act="goal-new">${icons.mais}<span>Nova meta</span></button></div>` : `<div class="blank"><p>Emergência, viagem, aquela compra: cada motivo ganha a própria cédula.</p><button class="btn" data-act="goal-new">Criar uma meta</button></div>`)
        + (done.length ? `<section><h2>Concluídas</h2><ul class="list">${done.map((g) => `<li><button data-act="goal" data-id="${g.id}"><span>${esc(g.name)}</span><b>${money(Math.max(0, Q.saved(S, g.id)))}</b></button></li>`).join('')}</ul></section>` : '');
    },
    vontades() {
      const now = Date.now(), wait = S.wishes.filter((w) => w.status === 'wait').sort((a, b) => a.until - b.until), old = S.wishes.filter((w) => w.status !== 'wait').sort((a, b) => b.decided - a.decided), st = Q.wishStats(S);
      const rdy = wait.filter((w) => w.until <= now), rest = wait.filter((w) => w.until > now);
      return head('Vontades') + `<p class="lead">Vontade passa ou se confirma. Espere um pouco antes de comprar e descubra qual é qual.</p><button class="btn hot" data-act="want">Quero comprar</button>
      <div class="cols"><div>${rdy.map(readyWish).join('')}
        ${rest.length ? `<section><h2>Em espera</h2><ul class="list">${rest.map((w) => `<li><button data-act="wish" data-id="${w.id}"><span>${esc(w.name)}<small>Decida em ${waitTxt(w.until - now)}</small></span><b>${money(w.price)}</b></button></li>`).join('')}</ul></section>` : rdy.length ? '' : '<section><h2>Em espera</h2><p>Nada na fila. Quando bater a vontade de comprar algo, traga para cá antes de pagar.</p></section>'}
        ${plansBlock()}</div>
      <div>${old.length ? `<section><h2>O que o tempo fez</h2>${st.dropped ? `<p class="big">${money(st.avoided)}</p><p>${st.dropped === 1 ? 'É o preço da compra que você deixou' : `É a soma das ${st.dropped} compras que você deixou`} passar.</p>` : ''}
        <ul class="falls">${old.slice(0, 30).map((w) => `<li><button data-act="wish" data-id="${w.id}"><span class="f-name">${esc(w.name)}<small>${w.status === 'dropped' ? 'Deixou passar' : 'Comprou'}, ${money(w.price)}</small></span>${w.want1 === null ? '<span class="f-now">Comprou na hora</span>' : `<span class="f-scale"><i class="f-line" style="left:${Math.min(w.want0, w.want1) * 10}%;width:${Math.abs(w.want0 - w.want1) * 10}%"></i><i class="f-a" style="left:${w.want0 * 10}%"></i><i class="f-b" style="left:${w.want1 * 10}%"></i></span><span class="f-n">de ${w.want0} para ${w.want1}</span>`}</button></li>`).join('')}</ul></section>` : ''}</div></div>`;
    },
    gastos() {
      const t = today(), from = t.slice(0, 8) + '01', m = Q.spendStats(S, from, t), inc = S.moves.filter((x) => x.type === 'income' && x.day >= from && x.day <= t).reduce((a, x) => a + x.amount, 0);
      const mot = Object.entries(Q.MOTIVES).map(([k, l]) => [k, l, m.motive[k] || 0]), cats = Object.entries(m.cat).sort((a, b) => b[1] - a[1]);
      const all = [...S.moves].filter((x) => x.day <= t).sort((a, b) => (a.day === b.day ? b.ts - a.ts : a.day < b.day ? 1 : -1)).slice(0, showAll ? 5000 : 40);
      let last = '';
      return head('Gastos') + `<div class="cols"><div>
        <section class="first"><h2>Em ${fmtDay(t, { month: 'long' })}</h2><p class="big">${money(m.total)}</p>${inc ? `<p>Você recebeu ${money(inc)} no mês.</p>` : ''}${weekBars(7)}<div class="row"><button class="btn small" data-act="spend">Anotar gasto</button><button class="btn small ghost" data-act="income">Recebi dinheiro</button></div></section>
        ${m.total ? `<section><h2>Por que você gastou</h2><div class="split">${mot.filter((x) => x[2]).map(([k, , v]) => `<i class="m-${k}" style="flex:${v}"></i>`).join('')}</div><ul class="legend">${mot.map(([k, l, v]) => `<li><i class="m-${k}"></i><span>${l}</span><b>${money(v)}</b></li>`).join('')}</ul></section>
        <section><h2>Em quê</h2><ul class="legend cat">${cats.map(([k, v]) => `<li><span>${Q.CATS[k]}</span><i style="--w:${v / cats[0][1] * 100}%"></i><b>${money(v)}</b></li>`).join('')}</ul></section>` : ''}
      </div><div><section class="first"><h2>Registros</h2>${all.length ? `<ul class="list">${all.map((x) => {
        const h = x.day !== last ? `<li class="day">${relDay(last = x.day)}</li>` : '', g = S.goals.find((y) => y.id === x.goalId);
        const [n, s] = { spend: [x.note || Q.CATS[x.cat] || 'Gasto', Q.MOTIVES[x.motive] || ''], save: ['Guardado', g ? g.name : ''], take: ['Retirado', g ? g.name : ''], income: [x.note || 'Recebido', ''], none: ['Dia sem gastos', ''] }[x.type];
        return `${h}<li><button data-act="move" data-id="${x.id}"><span>${esc(n)}${s ? `<small>${esc(s)}</small>` : ''}</span><b class="t-${x.type}">${x.type === 'none' ? '' : (x.type === 'spend' ? '- ' : x.type === 'income' ? '+ ' : '') + money(x.amount)}</b></button></li>`;
      }).join('')}</ul>${!showAll && S.moves.length > 40 ? '<button class="btn small ghost" data-act="show-all">Ver todos</button>' : ''}` : '<p>Anote o próximo gasto assim que pagar. Leva uns cinco segundos.</p>'}</section></div></div>`;
    },
    ajustes() {
      return head('Ajustes', ' ') + `<div class="cols"><div>
        <section class="first"><h2>Backup</h2><p>Tudo fica só neste aparelho. Se você limpar o navegador, trocar de celular ou quiser usar no computador, é este arquivo que leva seus dados.</p><p>${S.lastBackup ? `Último backup: ${relDay(Q.dayKey(S.lastBackup)).toLowerCase()}.` : 'Você ainda não salvou nenhum backup.'}</p><div class="row"><button class="btn small" data-act="backup">Salvar backup</button><button class="btn small ghost" data-act="restore">Restaurar backup</button></div>${hasPrev() ? '<button class="link" data-act="undo-restore">Voltar aos dados de antes da última restauração</button>' : ''}</section>
        <section><h2>Sobre você</h2><p>Serve para mostrar preços em horas de trabalho e calcular seu fôlego.</p><dl><div><dt>Renda por mês</dt><dd>${S.profile.income ? money(S.profile.income) : 'Não informada'}</dd></div><div><dt>Horas de trabalho por mês</dt><dd>${S.profile.hours || 'Não informadas'}</dd></div><div><dt>Custo de vida por mês</dt><dd>${S.profile.living ? money(S.profile.living) : 'Não informado'}</dd></div></dl><button class="btn small" data-act="profile">Editar</button></section>
        <section><h2>Aparência</h2><div class="chips">${[['auto', 'Automática'], ['claro', 'Clara'], ['escuro', 'Escura']].map(([k, l]) => `<button class="chip" data-act="theme" data-id="${k}" aria-pressed="${S.theme === k}">${l}</button>`).join('')}</div></section>
        <section><h2>Lembrete diário</h2><p>Baixe um evento para a agenda do celular. Ela avisa todo dia às 20h para você anotar os gastos.</p><button class="btn small ghost" data-act="ics">Baixar lembrete</button></section>
      </div><div>
        <section class="first"><h2>Instalar como app</h2><p>No Android, abra no Chrome e toque em Instalar app no menu. No iPhone, abra no Safari, toque em Compartilhar e depois em Adicionar à Tela de Início. No computador, use o ícone de instalar na barra de endereço.</p>${installEvt ? '<button class="btn small" data-act="install">Instalar agora</button>' : ''}</section>
        <section class="how"><h2>Por que funciona assim</h2>
          <h3>O dinheiro tem que sair da sua frente</h3><p>O app anota, mas não guarda dinheiro. Transfira de verdade para uma conta ou caixinha separada. O que fica junto do dinheiro do dia a dia é gasto junto.</p>
          <h3>Esperar esfria a vontade</h3><p>No impulso, a recompensa de agora parece maior do que é. Dar uma nota antes e outra depois mostra isso com os seus próprios números.</p>
          <h3>Uma meta com motivo é mais fácil de defender</h3><p>Uma viagem com data e motivo concorre melhor com uma promoção do que a ideia vaga de economizar.</p>
          <h3>Falhar um dia não apaga nada</h3><p>Aqui não existe sequência para perder. Culpa costuma levar a desistir, então o app mostra o fato e segue com você.</p>
          <h3>Dívida cara vem antes</h3><p>Juros de cartão e cheque especial costumam crescer mais rápido do que qualquer dinheiro guardado rende. Uma reserva pequena e depois a dívida costuma ser uma boa ordem. Este app ajuda a se organizar e não substitui orientação profissional.</p></section>
        <section><h2>Apagar tudo</h2><p>Remove metas, registros e vontades deste aparelho.</p><button class="btn small ghost" data-act="wipe">Apagar meus dados</button></section>
      </div></div>`;
    },
  };
  let showAll = false, installEvt = null;
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; if (S.ready && tab === 'ajustes') render(); });
  const backupDue = () => !S.demo && S.changes >= 5 && Date.now() - S.lastBackup > 7 * Q.DAY;
  const hasPrev = () => { try { return !!localStorage.getItem(PREV); } catch { return false; } };
  function plansBlock() {
    const p = Object.entries(S.plans);
    return `<section><h2>Seus combinados</h2>${p.length ? `<ul class="list">${p.map(([k, v]) => `<li><button data-act="plan" data-id="${k}"><span>Quando bater ${Q.FEELS[k].toLowerCase()}, ${esc(v)}</span></button></li>`).join('')}</ul>` : '<p>Decida hoje, com calma, o que fazer quando bater o cansaço ou o tédio.</p>'}<button class="btn small ghost" data-act="plan">Criar combinado</button></section>`;
  }

  // ---------- começo ----------
  function renderStart() {
    if (step === 0) {
      app.innerHTML = `<main class="start"><div class="start-art c-tartaruga">${rosette('quanto', 1, 0)}</div><div class="start-in"><h1>Quanto eu quero?</h1><p class="lead">Quanto dinheiro você quer juntar, e quanto você quer de verdade o que está prestes a comprar. Este app faz as duas perguntas na hora certa.</p>
      <button class="btn" data-act="start">Criar minha primeira meta</button><div class="row"><button class="link" data-act="restore">Restaurar um backup</button><button class="link" data-act="demo">Ver com dados de exemplo</button></div><p class="fine">Sem cadastro. Seus dados ficam só neste aparelho.</p></div></main>`;
    } else if (step === 1) {
      app.innerHTML = `<main class="start form"><div class="start-in"><h1>Para que é o dinheiro?</h1><p class="lead">Escolha uma só para começar. Se não souber qual, comece pela emergência: ela protege todas as outras.</p><form data-form="first-goal">${goalFields({ kind: 'emergencia', color: 'tartaruga' })}<button class="btn">Continuar</button></form></div></main>`;
    } else {
      app.innerHTML = `<main class="start form"><div class="start-in"><h1>Quanto vale sua hora?</h1><p class="lead">Com isso, um preço vira tempo de trabalho. Pode ser aproximado, e dá para pular.</p><form data-form="profile" data-first="1">${profileFields()}<button class="btn">Começar</button><button type="button" class="link" data-act="skip">Pular por enquanto</button></form></div></main>`;
    }
    scrollTo(0, 0);
  }

  // ---------- campos ----------
  const field = (l, input, hint = '') => `<label class="field"><span>${l}</span>${input}${hint ? `<small>${hint}</small>` : ''}</label>`;
  const moneyIn = (name, v = 0, extra = '') => `<span class="money"><i>R$</i><input name="${name}" inputmode="decimal" autocomplete="off" placeholder="0,00" value="${v ? Q.num(v) : ''}" ${extra}></span>`;
  const chips = (name, o, v, extra = '') => `<div class="chips">${Object.entries(o).map(([k, l]) => `<label class="chip"><input type="radio" name="${name}" value="${k}" ${k === v ? 'checked' : ''} ${extra}><span>${esc(l)}</span></label>`).join('')}</div>`;
  const group = (l, body) => `<fieldset class="field"><legend>${l}</legend>${body}</fieldset>`;
  const goalPick = (v) => { const a = Q.active(S); return a.length > 1 ? group('Em qual meta', chips('goal', Object.fromEntries(a.map((g) => [g.id, g.name])), v)) : `<input type="hidden" name="goal" value="${a[0] ? a[0].id : ''}">`; };
  const dayIn = (v = today()) => field('Dia', `<input type="date" name="day" value="${v}" max="${today()}" required>`);
  const PLACE = { emergencia: 'Reserva para imprevistos', viagem: 'Praia em julho', compra: 'Geladeira nova', divida: 'Zerar o cartão', outra: 'O que você quer?' };
  function goalFields(g) {
    return `${group('Tipo', chips('kind', Q.KINDS, g.kind))}${field('Nome da meta', `<input name="name" maxlength="60" value="${esc(g.name)}" placeholder="${PLACE[g.kind]}">`)}
      ${field('Quanto você precisa', moneyIn('target', g.target), '<span data-hint>' + (g.kind === 'emergencia' ? 'Um valor pequeno, como R$ 500, já cobre muito aperto. Depois você aumenta.' : '') + '</span>')}
      ${field('Até quando (opcional)', `<input type="date" name="deadline" value="${g.deadline || ''}" min="${g.deadline && g.deadline < today() ? g.deadline : Q.addDays(today(), 1)}">`)}
      ${field('O que muda na sua vida quando você conseguir? (opcional)', `<textarea name="why" maxlength="200" rows="2" placeholder="Escreva como se já tivesse acontecido">${esc(g.why)}</textarea>`)}
      ${group('Cor da cédula', `<div class="swatches">${Q.COLORS.map((c) => `<label class="c-${c}"><input type="radio" name="color" value="${c}" ${c === g.color ? 'checked' : ''} aria-label="${{ tartaruga: 'Tartaruga, azul-esverdeada', garca: 'Garça, roxa', arara: 'Arara, vermelha', mico: 'Mico, amarela', onca: 'Onça, laranja', garoupa: 'Garoupa, azul', beijaflor: 'Beija-flor, verde', lobo: 'Lobo, cinza' }[c]}"><i></i></label>`).join('')}</div>`)}<p class="err" role="alert"></p>`;
  }
  const profileFields = () => { const p = S.profile; return `${field('Como quer ser chamado (opcional)', `<input name="name" maxlength="40" autocomplete="given-name" value="${esc(p.name)}">`)}${field('Quanto você ganha por mês', moneyIn('income', p.income), 'Se varia, use a média dos últimos meses.')}${field('Quantas horas trabalha por mês', `<input name="hours" inputmode="numeric" value="${p.hours || ''}" placeholder="176">`, '8 horas por dia, 5 dias por semana, dá cerca de 176.')}${field('Quanto custa viver um mês', moneyIn('living', p.living), 'Só o essencial: moradia, comida, contas e transporte.')}<p class="err" role="alert"></p>`; };
  function readGoal(f) {
    const target = Q.parseMoney(f.target.value);
    if (!target) return fail(f, 'Informe quanto você precisa, por exemplo 500.', f.target);
    return { kind: f.kind.value, name: f.name.value.trim() || (f.kind.value === 'outra' ? 'Minha meta' : { emergencia: 'Reserva de emergência', viagem: 'Viagem', compra: 'Minha compra', divida: 'Quitar dívida' }[f.kind.value]), target, deadline: f.deadline.value, why: f.why.value.trim(), color: f.color.value };
  }
  function fail(f, msg, el) { $('.err', f).textContent = msg; if (el) { el.focus(); el.setAttribute('aria-invalid', 'true'); } return null; }

  // ---------- folha (dialog) ----------
  function openSheet(title, body, cls = '') {
    sheet.className = cls;
    sheet.innerHTML = `<div class="sheet-in"><header><h2 id="sheet-title">${title}</h2><button class="icon" data-act="close" aria-label="Fechar">${icons.fechar}</button></header>${body}</div>`;
    if (!sheet.open) { sheet.showModal(); history.pushState({ sheet: 1 }, ''); }
    sheet.scrollTop = 0;
    const el = $('[autofocus]', sheet); if (el) el.focus();
  }
  function closeSheet() { if (sheet.open) { sheet.close(); if (history.state && history.state.sheet) history.back(); } }
  addEventListener('popstate', () => { if (sheet.open) sheet.close(); });
  sheet.addEventListener('cancel', (e) => { e.preventDefault(); closeSheet(); });
  sheet.addEventListener('mousedown', (e) => { if (e.target === sheet) closeSheet(); });
  let toastT;
  function toast(msg, undo) {
    clearTimeout(toastT);
    toastEl.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button>Desfazer</button>' : ''}`;
    if (undo) $('button', toastEl).onclick = () => { undo(); toastEl.className = ''; };
    toastEl.className = 'on'; toastT = setTimeout(() => { toastEl.className = ''; }, undo ? 7000 : 3500);
  }

  const needGoal = () => { if (Q.active(S).length) return false; openSheet('Primeiro, uma meta', '<p>O dinheiro precisa de um destino. Crie uma meta e volte para guardar.</p><button class="btn" data-act="goal-new">Criar uma meta</button>'); return true; };
  const quick = (v) => `<div class="chips quick">${v.map((x) => `<button type="button" class="chip" data-act="quick" data-id="${x}">${x}</button>`).join('')}</div>`;
  const motiveFields = (m = '', f = '') => `${group('Por que você gastou?', chips('motive', Q.MOTIVES, m))}<div data-feel ${m === 'impulso' ? '' : 'hidden'}>${group('O que você estava sentindo?', chips('feel', Q.FEELS, f))}</div>`;

  const sheets = {
    add() { openSheet('Registrar', `<div class="menu"><button data-act="want"><b>Quero comprar</b><span>Pense antes de pagar</span></button><button data-act="spend"><b>Gastei</b><span>Anote o que já saiu</span></button><button data-act="save"><b>Guardei</b><span>Coloque em uma meta</span></button><button data-act="income"><b>Recebi</b><span>Separe sua parte primeiro</span></button></div>`); },
    save(id) {
      if (needGoal()) return; const g = Q.active(S).find((x) => x.id === id) || Q.mainGoal(S);
      openSheet('Guardar dinheiro', `<form data-form="save">${field('Quanto', moneyIn('amount', 0, 'autofocus'))}${quick([5, 10, 20, 50, 100])}${goalPick(g.id)}<p class="fine">Transfira agora para uma conta ou caixinha separada. O app anota, mas quem protege o dinheiro é a distância.</p><p class="err" role="alert"></p><button class="btn">Guardar</button></form>`);
    },
    take(id) {
      const g = S.goals.find((x) => x.id === id), have = Q.saved(S, id);
      openSheet('Retirar dinheiro', `<form data-form="take" data-id="${id}"><p>${g.kind === 'emergencia' ? 'É para isso que a reserva existe. Usar em uma emergência não é falhar.' : `Você tem ${money(have)} em "${esc(g.name)}".`}</p>${field('Quanto', moneyIn('amount', 0, 'autofocus'))}${field('Para quê (opcional)', '<input name="note" maxlength="120">')}<p class="err" role="alert"></p><button class="btn">Retirar</button></form>`);
    },
    spend() {
      openSheet('Anotar gasto', `<form data-form="spend">${field('Quanto', moneyIn('amount', 0, 'autofocus'))}<div data-mean class="mean" aria-live="polite"></div>${group('Em quê', chips('cat', Q.CATS, 'comida'))}${motiveFields()}<details><summary>Detalhes</summary>${field('Descrição', '<input name="note" maxlength="120">')}${dayIn()}</details><p class="err" role="alert"></p><button class="btn">Anotar gasto</button></form>`);
    },
    income() {
      openSheet('Recebi dinheiro', `<form data-form="income">${field('Quanto entrou', moneyIn('amount', 0, 'autofocus'))}${Q.active(S).length ? `<div class="field"><label for="rate">Separar para a meta: <b data-rate>${S.profile.rate}%</b></label><input id="rate" type="range" name="rate" min="1" max="50" value="${S.profile.rate}"></div>${goalPick((Q.mainGoal(S) || {}).id)}<p class="err" role="alert"></p><button class="btn" name="go" value="split">Guardar minha parte</button><button class="btn ghost" name="go" value="only">Só anotar</button>` : '<p class="err" role="alert"></p><button class="btn" name="go" value="only">Anotar</button>'}</form>`);
    },
    want() {
      openSheet('Quanto eu quero isso?', `<form data-form="want">${field('O que é', '<input name="name" maxlength="60" autofocus placeholder="Tênis, delivery, celular">')}${field('Quanto custa', moneyIn('price'))}<div data-mean class="mean" aria-live="polite"></div>${wantDial(5, 'Sua vontade agora, de 0 a 10')}${group('O que você está sentindo? (opcional)', chips('feel', Q.FEELS, ''))}<p data-plan class="planline" hidden></p>${group('Quanto tempo esperar', chips('wait', { 24: '1 dia', 48: '2 dias', 168: '1 semana', 720: '30 dias' }, '48'))}<p class="err" role="alert"></p><button class="btn" name="go" value="wait">Esperar antes de comprar</button><button class="btn ghost" name="go" value="buy">Comprar agora mesmo</button></form>`, 'want');
      heat(5);
    },
    decide(id) {
      const w = S.wishes.find((x) => x.id === id), g = Q.mainGoal(S); if (!w) return;
      openSheet(esc(w.name), `<form data-form="decide" data-id="${id}"><p>Custa ${money(w.price)}. Quando a vontade bateu, você deu nota ${w.want0}.</p>${wantDial(5, 'E agora, quanto você quer?')}<div class="mean" data-fall aria-live="polite"></div>${g ? `<label class="check"><input type="checkbox" name="keep"><span>Se deixar passar, guardar em "${esc(g.name)}"</span></label><div data-keep hidden>${field('Quanto você consegue guardar hoje', moneyIn('amount', w.price))}</div>` : ''}<p class="err" role="alert"></p><button class="btn" name="go" value="drop">Deixar passar</button><button class="btn ghost" name="go" value="buy">Comprar com calma</button></form>`, 'want');
      heat(5); fall(w.want0, 5);
    },
    wish(id) {
      const w = S.wishes.find((x) => x.id === id); if (!w) return;
      const mean = meanHtml(w.price);
      openSheet(esc(w.name), `<p>${money(w.price)}. Vontade na hora: ${w.want0} de 10${w.want1 !== null ? `. Depois da espera: ${w.want1}` : ''}.</p>${w.status === 'wait' ? `<div class="mean">${mean}</div><p>Dá para decidir em ${waitTxt(Math.max(0, w.until - Date.now()))}.</p><button class="btn" data-act="decide" data-id="${id}">Decidir antes da hora</button>` : ''}<button class="btn ghost" data-act="wish-del" data-id="${id}">Excluir</button>`);
    },
    plan(k) {
      const has = k && S.plans[k];
      openSheet('Seu combinado', `<form data-form="plan">${group('Quando bater', chips('feel', Q.FEELS, k || 'cansaco'))}${field('Antes de comprar, eu vou', `<input name="text" maxlength="160" autofocus value="${esc(has || '')}" placeholder="beber água e esperar 10 minutos">`, 'Escolha algo pequeno, que caiba no pior dia.')}<p class="err" role="alert"></p><button class="btn">Salvar combinado</button>${has ? `<button type="button" class="btn ghost" data-act="plan-del" data-id="${k}">Excluir</button>` : ''}</form>`);
    },
    'goal-new'() { const used = S.goals.map((g) => g.color); openSheet('Nova meta', `<form data-form="goal">${goalFields({ kind: 'viagem', color: Q.COLORS.find((c) => !used.includes(c)) || 'garca' })}<button class="btn">Criar meta</button></form>`); },
    'goal-edit'(id) { openSheet('Editar meta', `<form data-form="goal" data-id="${id}">${goalFields(S.goals.find((g) => g.id === id))}<button class="btn">Salvar alterações</button></form>`); },
    goal(id) {
      const g = S.goals.find((x) => x.id === id); if (!g) return; const i = Q.goalInfo(S, g, today()), isMain = (Q.mainGoal(S) || {}).id === id;
      openSheet('Meta', `${note(g, { cls: 'hero' })}${g.why ? `<p class="why">${esc(g.why)}</p>` : ''}${g.archived ? '<p>Meta concluída.</p>' : `<p>${planLine(g)}</p><button class="btn" data-act="${i.done ? 'goal-done' : 'save'}" data-id="${id}">${i.done ? 'Concluir meta' : 'Guardar dinheiro'}</button>`}
      <div class="row">${!g.archived && i.have > 0 ? `<button class="btn small ghost" data-act="take" data-id="${id}">Retirar</button>` : ''}${g.archived ? `<button class="btn small ghost" data-act="goal-reopen" data-id="${id}">Reabrir</button>` : `<button class="btn small ghost" data-act="goal-edit" data-id="${id}">Editar</button>`}${!g.archived && !isMain ? `<button class="btn small ghost" data-act="goal-main" data-id="${id}">Mostrar na tela Hoje</button>` : ''}<button class="btn small ghost" data-act="goal-del" data-id="${id}">Excluir</button></div>`);
    },
    move(id) {
      const m = S.moves.find((x) => x.id === id); if (!m) return;
      if (m.type === 'none') return openSheet('Dia sem gastos', `<p>${relDay(m.day)}.</p><button class="btn ghost" data-act="move-del" data-id="${id}">Excluir</button>`);
      openSheet('Editar registro', `<form data-form="move" data-id="${id}">${field('Quanto', moneyIn('amount', m.amount))}${m.type === 'spend' ? group('Em quê', chips('cat', Q.CATS, m.cat)) + motiveFields(m.motive, m.feel) : ''}${field('Descrição', `<input name="note" maxlength="120" value="${esc(m.note)}">`)}${dayIn(m.day)}<p class="err" role="alert"></p><button class="btn">Salvar alterações</button><button type="button" class="btn ghost" data-act="move-del" data-id="${id}">Excluir</button></form>`);
    },
    profile() { openSheet('Sobre você', `<form data-form="profile">${profileFields()}<button class="btn">Salvar</button></form>`); },
    backup() {
      openSheet('Salvar backup', `<form data-form="backup"><p>O arquivo leva todas as metas, registros e vontades. Guarde fora deste aparelho: no Drive, no e-mail ou em um pendrive.</p>${canCrypt() ? field('Senha (opcional)', '<input type="password" name="pass" autocomplete="new-password">', 'Com senha, o arquivo é criptografado. Se você esquecer a senha, não há como abrir.') + '<div data-pass2 hidden>' + field('Repita a senha', '<input type="password" name="pass2" autocomplete="new-password">') + '</div>' : ''}<p class="err" role="alert"></p><button class="btn" name="go" value="down">Baixar arquivo</button>${canShare() ? '<button class="btn ghost" name="go" value="share">Enviar para outro app</button>' : ''}</form>`);
    },
    wipe() { openSheet('Apagar tudo?', '<p>Metas, registros e vontades somem deste aparelho. Sem um backup, não dá para recuperar.</p><button class="btn" data-act="backup">Salvar backup antes</button><button class="btn hot" data-act="wipe-yes">Apagar meus dados</button>'); },
  };
  const wantDial = (v, l) => `<div class="dial"><output data-want>${v}</output><label for="want">${l}</label><input id="want" type="range" name="want" min="0" max="10" step="1" value="${v}"><div class="ends"><span>Tanto faz</span><span>Preciso ter</span></div></div>`;
  function heat(v) { sheet.style.setProperty('--w', v / 10); const o = $('[data-want]', sheet); if (o) o.textContent = v; }
  function fall(a, b) {
    const el = $('[data-fall]', sheet); if (!el) return; const d = a - b;
    el.innerHTML = `<p>${d >= 3 ? `A vontade caiu ${d} pontos só com o tempo. Ela era maior que o desejo de verdade.` : d > 0 ? `Caiu ${plural(d, 'ponto', 'pontos')}. Ainda resta alguma vontade.` : d === 0 ? 'Continua igual. Se cabe no seu dinheiro, pode ser um querer de verdade.' : 'Aumentou. Se cabe no seu dinheiro, compre sem culpa.'}</p>`;
  }
  function meanHtml(price) {
    if (!price) return '';
    const m = Q.meaning(S, price, today()), a = [];
    if (m.hours) a.push(`<p><b>${hoursTxt(m.hours)}</b> do seu trabalho</p>`);
    if (m.goal) { if (m.days) a.push(`<p><b>${days(m.days)}</b> a mais até "${esc(m.goal.name)}"</p>`); else { const p = m.share * 100; a.push(`<p><b>${p < 1 ? 'menos de 1' : Math.round(p)}%</b> da meta "${esc(m.goal.name)}"</p>`); } }
    return a.join('');
  }

  // resultado de guardar: as linhas novas são impressas na cédula
  function celebrate(goalId, before) {
    const g = S.goals.find((x) => x.id === goalId), i = Q.goalInfo(S, g, today());
    openSheet(i.done ? 'Cédula completa' : 'Guardado', `${note(g, { cls: 'hero', from: Math.min(1, before / g.target) })}<p>${i.done ? 'Você disse quanto queria e juntou cada real. Isso agora é seu.' : planLine(g)}</p>${i.done ? `<button class="btn" data-act="goal-done" data-id="${g.id}">Concluir meta</button><button class="btn ghost" data-act="close">Deixar aqui por enquanto</button>` : '<button class="btn" data-act="close">Pronto</button>'}`);
  }
  function deposit(goalId, amount, extra) {
    const before = Math.max(0, Q.saved(S, goalId));
    change((s) => { if (extra) extra(s); addMove(s, { type: 'save', amount, goalId }); });
    celebrate(goalId, before);
  }

  // ---------- arquivos ----------
  const canCrypt = () => !!(window.crypto && crypto.subtle);
  const canShare = () => { try { return !!navigator.canShare && navigator.canShare({ files: [new File(['{}'], 'a.json', { type: 'application/json' })] }); } catch { return false; } };
  function download(name, text, type) {
    const u = URL.createObjectURL(new Blob([text], { type })), a = document.createElement('a');
    a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000);
  }
  async function doBackup(pass, share) {
    const snap = { ...S, lastBackup: Date.now(), changes: 0 }, text = await Q.pack(snap, pass), name = `quanto-eu-quero-${today()}.json`;
    if (share) { try { await navigator.share({ files: [new File([text], name, { type: 'application/json' })], title: 'Backup do Quanto Eu Quero' }); } catch (e) { if (e.name === 'AbortError') return false; throw e; } } else download(name, text, 'application/json');
    S.lastBackup = snap.lastBackup; S.changes = 0; persist(); render(); return true;
  }
  let incoming = null, pendingText = '';
  async function readFile(text, pass, form) {
    try { incoming = await Q.unpack(text, pass); } catch (e) {
      if (e.message === 'pede-senha') { pendingText = text; return openSheet('Backup com senha', `<form data-form="unlock">${field('Senha do backup', '<input type="password" name="pass" autocomplete="off" autofocus>')}<p class="err" role="alert"></p><button class="btn">Abrir backup</button></form>`); }
      if (e.message === 'senha' && form) return fail(form, 'A senha não abre este arquivo. Confira e tente de novo.', form.pass);
      return openSheet('Não é um backup válido', '<p>Este arquivo não foi criado pelo Quanto Eu Quero ou está incompleto. Procure um arquivo com nome como quanto-eu-quero-2026-12-21.json.</p><button class="btn" data-act="restore">Escolher outro arquivo</button>');
    }
    const s = incoming.state, total = Q.active(s).reduce((t, g) => t + Q.saved(s, g.id), 0), d = Date.parse(incoming.exported);
    openSheet('Restaurar este backup?', `<dl><div><dt>Criado em</dt><dd>${d ? dateLong(Q.dayKey(d)) : 'Data desconhecida'}</dd></div><div><dt>Metas</dt><dd>${s.goals.length}</dd></div><div><dt>Registros</dt><dd>${s.moves.length}</dd></div><div><dt>Total guardado</dt><dd>${money(total)}</dd></div></dl>${S.ready && !S.demo ? '<p>Ele substitui o que está neste aparelho. Uma cópia dos dados atuais fica guardada em Ajustes, caso queira voltar.</p>' : ''}<button class="btn" data-act="restore-yes">Restaurar</button><button class="btn ghost" data-act="close">Cancelar</button>`);
  }
  fileEl.addEventListener('change', async () => { const f = fileEl.files[0]; fileEl.value = ''; if (!f) return; readFile(f.size > 2e7 ? '' : await f.text()); });
  function ics() {
    const d = today().replace(/-/g, '');
    download('lembrete-quanto-eu-quero.ics', ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Quanto Eu Quero//PT', 'BEGIN:VEVENT', `UID:${Q.uid()}@quantoeuquero`, `DTSTAMP:${d}T000000Z`, `DTSTART:${d}T200000`, 'DURATION:PT5M', 'RRULE:FREQ=DAILY', 'SUMMARY:Anotar os gastos de hoje', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Anotar os gastos de hoje', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n'), 'text/calendar');
  }

  // ---------- ações ----------
  const acts = {
    tab(id) { tab = id; showAll = false; render(); scrollTo(0, 0); }, close: closeSheet,
    start() { step = 1; render(); }, skip() { finishStart(); },
    demo() { S = Q.demo(Date.now()); persist(); render(); },
    'demo-exit'() { S = Q.empty(); step = 0; tab = 'hoje'; persist(); render(); },
    quick(v) { const i = $('input[name=amount]', sheet); i.value = Q.num(Q.parseMoney(i.value) + v * 100); },
    none() { const u = change((s) => addMove(s, { type: 'none' })); toast('Dia sem gastos anotado', u); },
    'show-all'() { showAll = true; render(); }, theme(id) { S.theme = id; persist(); render(); }, ics,
    restore() { fileEl.click(); },
    'restore-yes'() {
      if (!incoming) return;
      try { if (S.ready && !S.demo) localStorage.setItem(PREV, JSON.stringify(S)); } catch { /* sem espaço para a cópia */ }
      S = incoming.state; incoming = null; pendingText = ''; tab = 'hoje'; persist(); keep(); closeSheet(); render(); toast('Backup restaurado');
    },
    'undo-restore'() { try { const p = Q.clean(JSON.parse(localStorage.getItem(PREV))); if (!p) return; localStorage.setItem(PREV, JSON.stringify(S)); S = p; persist(); render(); toast('Dados anteriores de volta'); } catch { toast('Não foi possível abrir a cópia anterior'); } },
    'wipe-yes'() { try { localStorage.removeItem(PREV); } catch { /* nada a limpar */ } S = Q.empty(); step = 0; tab = 'hoje'; persist(); closeSheet(); render(); },
    'plan-del'(k) { closeSheet(); toast('Combinado excluído', change((s) => { delete s.plans[k]; })); },
    'wish-del'(id) { closeSheet(); toast('Vontade excluída', change((s) => { s.wishes = s.wishes.filter((w) => w.id !== id); })); },
    'move-del'(id) {
      const m = S.moves.find((x) => x.id === id);
      if (m && m.type === 'save' && Q.saved(S, m.goalId) < m.amount) return openSheet('Não dá para excluir', '<p>Parte deste dinheiro já foi retirada da meta. Exclua a retirada primeiro.</p><button class="btn" data-act="close">Entendi</button>');
      closeSheet(); toast('Registro excluído', change((s) => { s.moves = s.moves.filter((x) => x.id !== id); }));
    },
    'goal-main'(id) { closeSheet(); change((s) => { s.main = id; }); toast('Agora ela aparece na tela Hoje'); },
    'goal-done'(id) { closeSheet(); toast('Meta concluída', change((s) => { s.goals.find((g) => g.id === id).archived = true; })); },
    'goal-reopen'(id) { closeSheet(); change((s) => { s.goals.find((g) => g.id === id).archived = false; }); },
    'goal-del'(id) { closeSheet(); toast('Meta e registros dela excluídos', change((s) => { s.goals = s.goals.filter((g) => g.id !== id); s.moves = s.moves.filter((m) => m.goalId !== id); })); },
    async install() { if (installEvt) { installEvt.prompt(); await installEvt.userChoice; installEvt = null; render(); } },
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act, id = b.dataset.id;
    if (acts[a]) acts[a](a === 'quick' ? +id : id); else if (sheets[a]) sheets[a](id);
  });
  function finishStart() { S.ready = true; tab = 'hoje'; persist(); keep(); render(); }
  const keep = () => { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); };

  document.addEventListener('input', (e) => {
    const f = e.target.form, n = e.target.name; if (!f) return;
    e.target.removeAttribute('aria-invalid'); const er = $('.err', f); if (er) er.textContent = '';
    const mean = $('[data-mean]', f);
    if (mean && (n === 'price' || n === 'amount')) mean.innerHTML = meanHtml(Q.parseMoney(e.target.value));
    if (n === 'want') { heat(+e.target.value); const w = S.wishes.find((x) => x.id === f.dataset.id); if (w) fall(w.want0, +e.target.value); }
    if (n === 'motive') $('[data-feel]', f).hidden = e.target.value !== 'impulso';
    if (n === 'keep') $('[data-keep]', f).hidden = !e.target.checked;
    if (n === 'pass') { const p = $('[data-pass2]', f); if (p) p.hidden = !e.target.value; }
    if (n === 'feel' && f.dataset.form === 'want') { const p = $('[data-plan]', f), v = S.plans[e.target.value]; p.hidden = !v; p.textContent = v ? `Seu combinado: ${v}.` : ''; }
    if (n === 'feel' && f.dataset.form === 'plan') f.text.value = S.plans[e.target.value] || '';
    if (n === 'kind') { f.name.placeholder = PLACE[e.target.value]; $('[data-hint]', f).textContent = { emergencia: 'Um valor pequeno, como R$ 500, já cobre muito aperto. Depois você aumenta.', divida: 'Use o valor para quitar hoje, com os juros.' }[e.target.value] || ''; }
    if (f.dataset.form === 'income' && (n === 'rate' || n === 'amount') && f.rate) { const v = Math.round(Q.parseMoney(f.amount.value) * f.rate.value / 100); $('[data-rate]', f).textContent = f.rate.value + '%'; $('button[value=split]', f).textContent = v ? `Guardar ${money(v)}` : 'Guardar minha parte'; }
  });
  document.addEventListener('focusout', (e) => { if (e.target.closest && e.target.closest('.money')) { const v = Q.parseMoney(e.target.value); if (v) e.target.value = Q.num(v); } });

  const goodDay = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v) && v <= today() ? v : today());
  const forms = {
    'first-goal'(f) { const g = readGoal(f); if (!g) return; S.goals.push({ id: Q.uid(), created: today(), archived: false, ...g }); S.main = S.goals[S.goals.length - 1].id; step = 2; render(); },
    goal(f) {
      const g = readGoal(f); if (!g) return; const id = f.dataset.id;
      if (id) { change((s) => Object.assign(s.goals.find((x) => x.id === id), g)); sheets.goal(id); return; }
      const nid = Q.uid(); change((s) => { s.goals.push({ id: nid, created: today(), archived: false, ...g }); if (!Q.active(s).some((x) => x.id === s.main)) s.main = nid; }); tab = 'metas'; render(); sheets.goal(nid);
    },
    profile(f) {
      const hours = Math.round(parseFloat(f.hours.value.replace(',', '.')) || 0);
      if (hours < 0 || hours > 744) return fail(f, 'Um mês tem no máximo 744 horas. Confira o número.', f.hours);
      Object.assign(S.profile, { name: f.name.value.trim(), income: Q.parseMoney(f.income.value), hours, living: Q.parseMoney(f.living.value) });
      if (f.dataset.first) return finishStart(); change(() => {}); closeSheet(); toast('Alterações salvas');
    },
    save(f) { const v = Q.parseMoney(f.amount.value); if (!v) return fail(f, 'Informe quanto você quer guardar.', f.amount); deposit(f.goal.value, v); },
    take(f) {
      const v = Q.parseMoney(f.amount.value), id = f.dataset.id, have = Q.saved(S, id);
      if (!v) return fail(f, 'Informe quanto você vai retirar.', f.amount); if (v > have) return fail(f, `Esta meta tem ${money(have)}.`, f.amount);
      closeSheet(); toast(`${money(v)} retirados`, change((s) => addMove(s, { type: 'take', amount: v, goalId: id, note: f.note.value.trim() })));
    },
    spend(f) {
      const v = Q.parseMoney(f.amount.value); if (!v) return fail(f, 'Informe quanto você gastou.', f.amount);
      const motive = f.motive.value; closeSheet();
      toast(`${money(v)} anotados`, change((s) => { const day = goodDay(f.day.value); s.moves = s.moves.filter((m) => !(m.type === 'none' && m.day === day)); addMove(s, { type: 'spend', amount: v, cat: f.cat.value, motive, feel: motive === 'impulso' ? f.feel.value : '', note: f.note.value.trim(), day }); }));
    },
    income(f, go) {
      const v = Q.parseMoney(f.amount.value); if (!v) return fail(f, 'Informe quanto você recebeu.', f.amount);
      const inc = (s) => addMove(s, { type: 'income', amount: v });
      if (go === 'only') { closeSheet(); return toast(`${money(v)} anotados`, change(inc)); }
      const part = Math.round(v * f.rate.value / 100); if (!part) return fail(f, 'O valor é pequeno demais para separar uma parte.', f.amount);
      const rate = +f.rate.value; deposit(f.goal.value, part, (s) => { inc(s); s.profile.rate = rate; });
    },
    want(f, go) {
      const price = Q.parseMoney(f.price.value), name = f.name.value.trim();
      if (!name) return fail(f, 'Diga o que você quer comprar.', f.name); if (!price) return fail(f, 'Informe quanto custa.', f.price);
      const w = { id: Q.uid(), name, price, want0: +f.want.value, want1: null, feel: f.feel.value, created: Date.now(), until: Date.now() + f.wait.value * 36e5, status: 'wait', decided: 0 };
      if (go === 'buy') { w.status = 'bought'; w.decided = Date.now(); }
      const u = change((s) => { s.wishes.push(w); if (go === 'buy') addMove(s, { type: 'spend', amount: price, note: name, cat: 'compras', motive: '', feel: w.feel }); });
      closeSheet(); toast(go === 'buy' ? 'Compra anotada nos gastos' : `Combinado. Volte em ${waitTxt(w.until - Date.now())} e decida.`, u);
    },
    decide(f, go) {
      const id = f.dataset.id, w = S.wishes.find((x) => x.id === id), want1 = +f.want.value, g = Q.mainGoal(S);
      const set = (st) => (s) => Object.assign(s.wishes.find((x) => x.id === id), { status: st, want1, decided: Date.now() });
      if (go === 'buy') { const u = change((s) => { set('bought')(s); addMove(s, { type: 'spend', amount: w.price, note: w.name, cat: 'compras', motive: 'valeu' }); }); closeSheet(); return toast('Compra anotada nos gastos', u); }
      if (g && f.keep.checked) { const v = Q.parseMoney(f.amount.value); if (!v) return fail(f, 'Informe quanto vai guardar, ou desmarque a opção.', f.amount); return deposit(g.id, v, set('dropped')); }
      const u = change(set('dropped')); closeSheet(); toast('Passou. O dinheiro continua seu.', u);
    },
    plan(f) { const t = f.text.value.trim().replace(/[.\s]+$/, ''); if (!t) return fail(f, 'Escreva o que você vai fazer.', f.text); const k = f.feel.value; change((s) => { s.plans[k] = t; }); closeSheet(); toast('Combinado salvo'); },
    move(f) {
      const id = f.dataset.id, m = S.moves.find((x) => x.id === id), v = Q.parseMoney(f.amount.value); if (!v) return fail(f, 'Informe o valor.', f.amount);
      if (m.goalId) { const next = Q.saved(S, m.goalId) + (m.type === 'save' ? v - m.amount : m.amount - v); if (next < 0) return fail(f, 'Com esse valor a meta ficaria negativa.', f.amount); }
      const x = { amount: v, note: f.note.value.trim(), day: goodDay(f.day.value) };
      if (m.type === 'spend') Object.assign(x, { cat: f.cat.value, motive: f.motive.value, feel: f.motive.value === 'impulso' ? f.feel.value : '' });
      closeSheet(); toast('Alterações salvas', change((s) => Object.assign(s.moves.find((y) => y.id === id), x)));
    },
    async backup(f, go) {
      const p = f.pass ? f.pass.value : ''; if (p && p !== f.pass2.value) return fail(f, 'As duas senhas estão diferentes.', f.pass2);
      try { if (await doBackup(p, go === 'share')) { closeSheet(); toast(go === 'share' ? 'Backup enviado' : 'Backup baixado'); } } catch { fail(f, 'Não foi possível criar o arquivo aqui. Tente baixar em vez de enviar.'); }
    },
    unlock(f) { if (!f.pass.value) return fail(f, 'Digite a senha.', f.pass); return readFile(pendingText, f.pass.value, f); },
  };
  let busy = false;
  document.addEventListener('submit', async (e) => {
    const f = e.target; if (!f.dataset.form) return; e.preventDefault(); if (busy) return;
    busy = true; try { await forms[f.dataset.form](f, e.submitter && e.submitter.value); } finally { busy = false; }
  });

  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', render);
  if (history.state && history.state.sheet) history.replaceState(null, '');
  render();
  const a = { quero: 'want', gastei: 'spend', guardar: 'save' }[new URLSearchParams(location.search).get('acao')];
  if (location.search) history.replaceState(null, '', location.pathname);
  if (a && S.ready) sheets[a]();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
