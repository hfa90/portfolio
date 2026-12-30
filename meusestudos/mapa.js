// Mapa mental da prova. O mesmo conteúdo em três formas (mapa, trilha e lista), porque cada pessoa entende melhor de um jeito, e no ritmo que ela tem hoje.
const mapaCfg = () => ({ modo: cfg().letra === 'gg' ? 'lista' : 'mapa', ritmo: 'normal', ...S.cfg.mapa });
const setMapa = o => salvar('cfg', 'mapa', { ...S.cfg.mapa, ...o });
const RITMO = { leve: 'Pouco', normal: 'Normal', forte: 'Bastante' }, FORMA = { mapa: 'Mapa', trilha: 'Trilha', lista: 'Lista' };
function sitDe(t, h = hoje()) {
  if (t.st) return t.av && !t.av.bom ? ['repetir', 'Concluído, mas precisa repetir'] : ['feito', 'Concluído'];
  if (est(t.id).ks?.length || est(t.id).lido) return ['meio', est(t.id).lido ? 'Leitura feita, falta o simulado' : 'Leitura começada'];
  return t.d === h ? ['hoje', 'É o assunto de hoje'] : t.d < h ? ['atras', 'Ficou para trás, era ' + curta(t.d)] : ['depois', cap(DS[dt(t.d).getDay()]) + ', ' + curta(t.d)];
}
// O que fazer agora, conforme o fôlego: pouco pede algo curto, bastante traz um segundo assunto.
function agoraMapa(r = mapaCfg().ritmo) {
  const h = hoje(), ts = topicos(), l = [], as = analise().sort((a, b) => b.vale - a.vale), tm = T(), emc = tm?.tid && topico(tm.tid);
  if (emc) l.push({ t: emc, tit: 'Você está estudando este assunto agora', bt: 'Voltar ao estudo', a: 'ir', v: 'foco' });
  const rev = as.map(x => x.t).find(t => { const d = proxRev(t); return d && d <= h; }), rep = as.map(x => x.t).find(t => t.av && !t.av.bom && t.st), ab = ts.filter(t => !t.st), meio = ab.find(t => sitDe(t)[0] === 'meio');
  if (r === 'leve') {
    if (rev) l.push({ t: rev, tit: 'Uma revisão curta, de uns 10 minutos', bt: 'Fazer a revisão', a: 'praticar', v: rev.id });
    else if (caderno().length >= 3) l.push({ tit: 'Refaça algumas questões que você errou', txt: 'Pare quando quiser. Cada resposta já conta.', bt: 'Abrir caderno de erros', a: 'erros' });
    else { const t = ab.find(t => RESUMOS[t.id] && t.d >= h) || ab[0]; if (t) l.push({ t, tit: 'Só a leitura já está bom por hoje', bt: 'Começar pela leitura', a: 'estudar', v: t.id }); }
  } else {
    const t = meio || ab.find(t => t.d === h) || ab.find(t => t.d < h) || ab[0]; if (t && t !== emc) l.push({ t, tit: meio === t ? 'Termine o que você começou' : t.d === h ? 'O assunto de hoje' : t.d < h ? 'Comece pelo que ficou para trás' : 'Adiante o próximo assunto', bt: meio === t ? 'Continuar' : 'Estudar', a: 'estudar', v: t.id });
    if (r === 'forte') { const o = rep || as.map(x => x.t).find(x => !x.st && x.id !== t?.id && x.m !== t?.m); if (o) l.push({ t: o, tit: o === rep ? 'Depois, repita este, que ficou fraco' : 'Depois, este rende muitos pontos', bt: 'Estudar', a: 'estudar', v: o.id }); }
  }
  return l.slice(0, r === 'forte' ? 2 : 1);
}
const CURTO = { pt: 'Português', rl: 'Raciocínio Lógico', geo: 'Geo-história', inf: 'Informática', leg: 'Legislação', ce: 'Específicos' };
const somaPeso = m => EDITAL.fmt[m] * PESO[m];
function vMapa() {
  const c = mapaCfg(), ts = topicos(), f = ts.filter(t => t.st).length, ag = agoraMapa(), falta = entre(hoje(), cfg().prova || EDITAL.prova);
  const seg = (a, op, v, r) => `<div class="escolha"><span id="r-${a}">${r}</span><div class="seg" role="group" aria-labelledby="r-${a}">${Object.entries(op).map(([k, n]) => `<button data-a="${a}" data-v="${k}" aria-pressed="${v === k}">${n}</button>`).join('')}</div></div>`;
  return `<div class="pg mapapg r-${c.ritmo}"><div class="topo"><h1>Mapa da prova</h1><p class="mut">${f} de ${ts.length} assuntos concluídos${falta > 0 ? `, ${n1(falta, 'dia', 'dias')} até a prova` : ''}</p></div>
<div class="escolhas">${seg('mapaforma', FORMA, c.modo, 'Como você prefere ver?')}${seg('maparitmo', RITMO, c.ritmo, 'Quanto fôlego você tem hoje?')}</div>
<section class="agora" aria-label="Faça agora">${ag.map(x => `<div class="${x.t ? 'm-' + x.t.m : 'm-sim'}"><div><span class="mat">${x.tit}</span>${x.t ? `<strong>${e(x.t.a)}</strong>` : ''}${x.txt ? `<span class="mut">${x.txt}</span>` : ''}</div><button class="b p" data-a="${x.a}" data-v="${e(x.v || '')}">${x.bt}</button></div>`).join('') || '<div class="m-sim"><div><strong>Cronograma concluído.</strong><span class="mut">Agora é revisar e fazer provas completas.</span></div><button class="b p" data-a="completa">Fazer uma prova</button></div>'}</section>
${c.modo === 'mapa' ? '<div id="mapa" class="mapam"><svg aria-hidden="true"></svg></div>' : c.modo === 'trilha' ? vTrilha(ts) : vArvore(ts)}
<div class="legm"><span><svg viewBox="-28 -38 56 66" aria-hidden="true">${fruta(0, 0, 1, FOLHA)}</svg>Concluído</span><span><i class="s-hoje"></i>Hoje</span><span><i class="s-meio"></i>Começado</span><span><i class="s-repetir"></i>Repetir</span><span><i class="s-atras"></i>Atrasado</span><span><i></i>Ainda vem</span></div></div>`;
}
const bolinha = t => { const s = sitDe(t)[0]; return s === 'feito' ? `<svg class="bo" viewBox="-28 -38 56 66" aria-hidden="true">${fruta(0, 0, 1, FOLHA)}</svg>` : `<i class="bo s-${s}" aria-hidden="true"></i>`; };
const noAssunto = t => `${bolinha(t)}<span><b>${e(t.a)}</b>${(t.ideias || []).slice(0, 4).map(i => `<em>${e(i)}</em>`).join('')}</span>`;
function vTrilha(ts) {
  const h = hoje(), i0 = Math.max(0, ts.findIndex(t => !t.st)), l = [...ts.filter(t => t.st).slice(-1), ...ts.slice(i0).filter(t => !t.st).slice(0, mapaCfg().ritmo === 'leve' ? 3 : 7)];
  return `<ol class="trilha">${l.map((t, i) => `<li class="m-${t.m} ${i % 2 ? 'dir' : ''} s${sitDe(t)[0]}"><button data-a="abrir" data-v="${e(t.id)}">${bolinha(t)}<span><span class="mat">${e(NOME(t.m))}</span><b>${e(t.a)}</b><small>${sitDe(t, h)[1]}</small></span></button></li>`).join('')}</ol><p class="mut peq">Um passo de cada vez. Os próximos aparecem conforme você avança.</p>`;
}
const vArvore = ts => `<div class="arv">${Object.keys(MAT).map(m => { const l = ts.filter(t => t.m === m), f = l.filter(t => t.st).length; return l.length ? `<details class="m-${m}" ${(S.cfg.mapa?.ab ?? l[0].m) === m ? 'open' : ''}><summary><b>${NOME(m)}</b><span class="mut">${f} de ${l.length}, vale ${somaPeso(m)} pontos</span></summary><ul>${l.map(t => `<li><button data-a="abrir" data-v="${e(t.id)}">${noAssunto(t)}<small>${sitDe(t)[1]}</small></button></li>`).join('')}</ul></details>` : ''; }).join('')}</div>`;

// ───────── o desenho: nós que se movem e cipós que os acompanham ─────────
let mp = null, abMapa;
function pintarMapa(anima) {
  const cx = $('#mapa'); if (!cx) { mp = null; return; }
  const W = cx.clientWidth; if (!W) return; if (mp?.cx !== cx) { cancelAnimationFrame(mp?.q); mp = { cx, svg: cx.firstElementChild, nos: new Map() }; anima = false; }
  const ts = topicos(); abMapa ??= S.cfg.mapa?.ab ?? (ts.find(t => !t.st && t.d >= hoje()) || ts[0])?.m ?? '';
  const ms = Object.keys(MAT).filter(m => ts.some(t => t.m === m)), k = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16, larg = W >= 840 * k, perto = larg && W < 1120 * k, foco = new Set(agoraMapa().map(x => x.t?.id)), alvo = new Map();
  const altura = t => (54 + Math.min(4, (t.ideias || []).length) * 24) * k, add = (id, o) => alvo.set(id, o);
  const mw = perto ? 176 * k : larg ? 226 * k : W - 34, mh = (perto ? 88 : 66) * k, rw = (perto ? 132 : 196) * k, rh = (perto ? 136 : 100) * k, vao = 10 * k, vm = perto ? 34 : 55; let H = 0;
  if (larg) {
    const meio = Math.ceil(ms.length / 2), lados = [ms.slice(0, meio), ms.slice(meio)], abLado = lados.findIndex(l => l.includes(abMapa)), sw = Math.min(400 * k, W - mw * 2 - rw - vm * 2 - 40), sub = ts.filter(t => t.m === abMapa), hs = soma(sub, t => altura(t) + vao);
    H = Math.max(hs + 20, 3 * (mh + 56) + 20, 430);
    const total = abLado < 0 ? mw * 2 + rw + 160 : mw * 2 + rw + sw + vm * 2 + 40, x0 = (W - total) / 2, esq = abLado === 0 ? x0 + sw + 40 : x0, rx = esq + mw + (abLado < 0 ? 80 : vm);
    add('raiz', { x: rx, y: H / 2 - rh / 2, w: rw, h: rh });
    lados.forEach((l, i) => l.forEach((m, j) => { const p = (mh + (l.length > 1 ? Math.min(110, (H - 60 - l.length * mh) / (l.length - 1)) : 0)), y0 = H / 2 - (p * (l.length - 1) + mh) / 2; add('m:' + m, { x: i ? rx + rw + (abLado < 0 ? 80 : vm) : esq, y: y0 + j * p, w: mw, h: mh, pai: 'raiz', lado: i ? 1 : -1, m }); }));
    let y = (H - hs + vao) / 2; const pm = alvo.get('m:' + abMapa);
    for (const t of sub) { const h = altura(t); add('t:' + t.id, { x: abLado ? pm.x + mw + 40 : x0, y, w: sw, h, pai: 'm:' + t.m, lado: abLado ? 1 : -1, m: t.m, t }); y += h + vao; }
  } else {
    let y = 0; add('raiz', { x: 0, y, w: W, h: 78 * k }); y += 78 * k + 18;
    for (const m of ms) { add('m:' + m, { x: 34, y, w: mw, h: mh, pai: 'raiz', lado: 0, m }); y += mh + 12; if (m === abMapa) { for (const t of ts.filter(t => t.m === m)) { const h = altura(t); add('t:' + t.id, { x: 74, y, w: W - 74, h, pai: 'm:' + m, lado: 0, m, t }); y += h + 8; } y += 10; } } H = y;
  }
  const falta = entre(hoje(), cfg().prova || EDITAL.prova);
  for (const [id, a] of alvo) {
    let n = mp.nos.get(id); if (!n) { const el = document.createElement('button'), p = mp.nos.get(a.pai) || alvo.get(a.pai) || a; el.type = 'button'; n = { el, x: anima ? (p.x ?? a.x) : a.x, y: anima ? (p.y ?? a.y) : a.y, o: anima ? 0 : 1 }; mp.nos.set(id, n); cx.append(el); n.path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); mp.svg.append(n.path); }
    n.sai = false; n.a = a; const el = n.el; el.style.width = a.w + 'px'; el.style.height = a.h + 'px';
    if (id === 'raiz') { el.className = 'no raiz' + (perto ? ' alto' : ''); el.dataset.a = 'verchances'; el.dataset.v = ''; el.innerHTML = `${marcaSvg()}<span><b>Assistente Técnico</b><small>${falta > 0 ? n1(falta, 'dia', 'dias') + ' para a prova' : 'Seduc Amazonas'}</small></span>`; }
    else if (a.t) { el.className = `no as m-${a.m} s-${sitDe(a.t)[0]} ${foco.has(a.t.id) ? 'foco' : ''}`; el.dataset.a = 'abrir'; el.dataset.v = a.t.id; el.innerHTML = noAssunto(a.t); el.setAttribute('aria-label', a.t.a + '. ' + sitDe(a.t)[1]); }
    else { const l = ts.filter(t => t.m === a.m), f = l.filter(t => t.st).length, tem = l.some(t => foco.has(t.id)); el.className = `no ma m-${a.m} ${abMapa === a.m ? 'ab' : ''} ${tem ? 'foco' : ''}`; el.dataset.a = 'mapamat'; el.dataset.v = a.m; el.setAttribute('aria-expanded', abMapa === a.m); el.innerHTML = `<svg class="anel" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18"/><circle class="v" cx="22" cy="22" r="18" pathLength="100" stroke-dasharray="${pct(f, l.length)} 100"/><text x="22" y="27" text-anchor="middle">${f}</text></svg><span><b>${perto ? CURTO[a.m] : NOME(a.m)}</b><small>${perto ? '' : `${f} de ${l.length}, `}vale ${somaPeso(a.m)} pontos</small></span>`; el.setAttribute('aria-label', `${NOME(a.m)}: ${f} de ${l.length} concluídos, vale ${somaPeso(a.m)} pontos`); }
  }
  for (const [id, n] of mp.nos) if (!alvo.has(id)) { n.sai = true; n.el.inert = true; }
  // a ordem do teclado segue a ordem do mapa
  for (const id of alvo.keys()) cx.append(mp.nos.get(id).el);
  const eu = mp, hIni = parseFloat(cx.style.height) || H, ini = performance.now(), dur = anima && !CALMO.matches ? 420 : 0; cancelAnimationFrame(eu.q);
  for (const n of eu.nos.values()) n.de = [n.x, n.y, n.o];
  const quadro = ag => {
    if (mp !== eu) return; const p = dur ? Math.min(1, (ag - ini) / dur) : 1, s = 1 - (1 - p) ** 3; cx.style.height = hIni + (H - hIni) * s + 'px';
    for (const [id, n] of eu.nos) { const pai = eu.nos.get(n.a.pai), fx = n.sai && pai ? pai.a.x : n.a.x, fy = n.sai && pai ? pai.a.y : n.a.y; n.x = n.de[0] + (fx - n.de[0]) * s; n.y = n.de[1] + (fy - n.de[1]) * s; n.o = n.de[2] + ((n.sai ? 0 : 1) - n.de[2]) * s; n.el.style.transform = `translate(${n.x}px,${n.y}px)`; n.el.style.opacity = p === 1 && !n.sai ? '' : n.o; if (n.sai && p === 1) { n.el.remove(); n.path.remove(); eu.nos.delete(id); } }
    for (const n of eu.nos.values()) { const pai = eu.nos.get(n.a.pai); if (!pai) continue; const a = n.a, b = pai.a; let d;
      if (a.lado) { const x1 = pai.x + (a.lado > 0 ? b.w : 0), y1 = pai.y + b.h / 2, x2 = n.x + (a.lado > 0 ? 0 : a.w), y2 = n.y + a.h / 2, m = (x2 - x1) * .5; d = `M${x1} ${y1}C${x1 + m} ${y1} ${x2 - m} ${y2} ${x2} ${y2}`; }
      else { const x1 = a.t ? 54 : 14, y1 = pai.y + b.h - 4, y2 = n.y + a.h / 2; d = `M${x1} ${y1}V${Math.max(y1, y2 - 16)}Q${x1} ${y2} ${x1 + 16} ${y2}H${n.x}`; }
      n.path.setAttribute('d', d); n.path.setAttribute('class', `cip m-${a.m} ${a.t ? '' : 'tronco'}`); n.path.style.strokeWidth = a.t ? 3 : 3 + somaPeso(a.m) / 6; n.path.style.opacity = n.o; }
    if (p < 1) eu.q = requestAnimationFrame(quadro);
  };
  quadro(ini); if (dur) eu.q = requestAnimationFrame(quadro);
}
addEventListener('resize', () => { if (vista === 'mapa') pintarMapa(false); });
const A_MAPA = {
  mapaforma(v) { setMapa({ modo: v }); desenhar(); }, maparitmo(v) { setMapa({ ritmo: v }); desenhar(); },
  mapamat(m) { abMapa = abMapa === m ? '' : m; setMapa({ ab: abMapa }); pintarMapa(true); },
  tiraideia(v) { const [id, i] = v.split('|'), l = [...(topico(id)?.ideias || [])]; l.splice(Number(i), 1); mudarTopico(id, { ideias: l }); dTopico(id); atrasDoDialogo(); },
};
// Redesenha a tela atrás da janela aberta, sem fechá-la.
const atrasDoDialogo = () => { const f = document.activeElement; desenhar(); if (f?.isConnected) f.focus({ preventScroll: true }); };
const F_MAPA = { ideia(f, o, id) { const s = o.i.trim().slice(0, 60), t = topico(id); if (!s || !t) return; mudarTopico(id, { ideias: [...(t.ideias || []), s].slice(0, 12) }); dTopico(id); atrasDoDialogo(); $('#ideia')?.focus(); } };
