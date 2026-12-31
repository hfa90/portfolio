// Trilha: botões para seguir estudando dentro do leitor, medida do que foi lido e assistido, evolução e datas reorganizadas sozinhas.
// Vale para todo cargo: tudo sai do cronograma, das apostilas e dos vídeos do cargo escolhido.

// ───────── o que vem depois de cada material ─────────
// Tudo o que abre aqui dentro, na ordem do cronograma: por assunto (resumo, apostilas da pessoa, da administração e daqui) e, no fim, os livros da matéria.
function trilhaDe(m) {
  const doT = t => [...(RESUMOS[t.id] ? ['res:' + t.id] : []), ...minhas().filter(x => x.tid === t.id).map(x => 'meu:' + x.id), ...apostilasAdm(m, t.id).filter(x => x.dados.p).map(x => 'adm:' + x.id), ...codigos(AP_ASSUNTO[t.id]).filter(abreAqui)].map(k => [k, t.id]);
  return [...topicos().filter(t => t.m === m).flatMap(doT), ...[...minhas().filter(x => x.m === m && !topico(x.tid)).map(x => 'meu:' + x.id), ...apostilasAdm(m, '').filter(x => x.dados.p).map(x => 'adm:' + x.id), ...codigos(AP_MAT[m]).filter(abreAqui)].map(k => [k, ''])];
}
let doClique = '';      // assunto do cartão em que a pessoa tocou
document.addEventListener('click', ev => { const a = ev.target.closest('[data-a=ler]'); if (a) doClique = a.closest('.assunto')?.id.slice(3) || (vista === 'videos' && ui.vid && assuntoV(videos().find(x => x.id === ui.vid) || { dados: {} })?.[0].id) || ''; }, true);
function ondeEstou(k, tid) {
  if (/^sala:/.test(k)) return null;
  const tem = (t, q = k) => t && trilhaDe(t.m).some(x => x[0] === q && x[1] === t.id);
  let t = k.startsWith('res:') ? topico(k.slice(4)) : [tid, emEstudo()?.id, doClique].map(i => i && topico(i)).find(x => tem(x)); doClique = '';
  t ||= topicos().filter(x => tem(x)).sort((a, b) => !!a.st - !!b.st)[0];
  if (t) return { m: t.m, tid: t.id };
  const m = Object.keys(MAT).find(x => trilhaDe(x).some(y => y[0] === k)); return m ? { m, tid: '' } : null;
}
function vizinhos(k, o) {
  const estudo = emEstudo()?.id === o.tid && o.tid, l = trilhaDe(o.m).filter(x => !estudo || x[1] === o.tid), i = l.findIndex(x => x[0] === k && x[1] === o.tid), ms = Object.keys(MAT);
  let dep = l.slice(i + 1).find(x => x[0] !== k); const ant = l.slice(0, Math.max(0, i)).reverse().find(x => x[0] !== k);
  if (!dep && !estudo) for (const m of ms.slice(ms.indexOf(o.m) + 1)) if ((dep = trilhaDe(m)[0])) break;
  return { ant, dep };
}
function videoPara(o) {
  if (!o) return null; const l = videos(false, o.m), doA = o.tid && (videosDo(o.tid)[0] || l.find(x => assuntoV(x)?.[0].id === o.tid)); if (doA) return [doA, 'Vídeo do assunto'];
  const v = l.find(x => !vista1(x.id).ok) || l[0]; return v ? [v, 'Vídeo da matéria'] : null;
}
const SETA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>', PLAYV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.500v13l10.500-6.500z"/></svg>', QUESV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14v16H5z"/><path d="M8.500 12l2.500 2.500 4.500-5"/></svg>';
const nomeP = x => { const f = ficha(x[0]); return x[0].startsWith('res:') ? 'Resumo: ' + f.t : f.t; };
function botoesTrilha(k, o, fim) {
  if (!o) return ''; const { ant, dep } = vizinhos(k, o), v = videoPara(o), es = emEstudo(), q = o.tid && !es && questoesDe(o.tid).length, val = x => e(x[0] + '|' + x[1]);
  const novoA = dep && dep[1] && dep[1] !== o.tid, novaM = dep && (topico(dep[1])?.m || o.m) !== o.m, rot = novaM ? 'Próxima matéria' : novoA ? 'Próximo assunto' : dep?.[0].startsWith('res:') ? 'Próximo resumo' : 'Próxima apostila';
  if (!ant && !dep && !v && !q) return '';
  return `<div role="group" class="segue ${fim ? 'fim' : ''}" aria-label="${fim ? 'Continue por aqui' : 'Seguir estudando'}">${ant && !fim ? `<button type="button" class="b sant" data-a="lerseg" data-v="${val(ant)}" aria-label="Voltar para ${e(nomeP(ant))}" title="${e(nomeP(ant))}">${SETA}</button>` : ''}${dep ? `<button type="button" class="b p sdep" data-a="lerseg" data-v="${val(dep)}" title="${e(nomeP(dep))}"><span><b>${rot}</b><small>${e(nomeP(dep))}</small></span>${SETA}</button>` : ''}${v ? `<button type="button" class="b" data-a="segvideo" data-v="${e(v[0].id)}" title="${e(v[0].dados.t)}">${PLAYV}<span><b>${v[1]}</b><small>${e(v[0].dados.t)}</small></span></button>` : ''}${q ? `<button type="button" class="b" data-a="segquest" data-v="${e(o.tid)}">${QUESV}<span><b>Questões</b><small>${n1(q, 'questão', 'questões')} do assunto</small></span></button>` : ''}</div>`;
}

// ───────── o que foi consumido de verdade ─────────
// Conta só com a página à vista e a pessoa mexendo nela. Com o cronômetro ligado, quem conta é ele.
let mexida = Date.now(), usoSeg = {};
for (const n of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchmove']) document.addEventListener(n, () => { mexida = Date.now(); }, { passive: true, capture: true });
const APAR = (() => { try { let a = localStorage.getItem('me-ap'); if (!a) localStorage.setItem('me-ap', a = Math.random().toString(36).slice(2, 6)); return a; } catch { return 'x'; } })();
function medirUso(s = 15) {
  if (document.hidden || trancado() || T()?.since || S.run.exam) return;
  let a = null; if (L?.onde && $('#leitor').open && Date.now() - mexida < 24e4) a = L.onde;
  else if (P?.st === 1) { const x = videos().find(y => y.id === P.x?.id) || P.x; if (x) a = { m: x.dados.m, tid: assuntoV(x)?.[0].id || '' }; }
  if (!a) return; const k = PREF + '|' + a.m + '|' + a.tid; usoSeg[k] = (usoSeg[k] || 0) + s; if (usoSeg[k] >= 60) guardarUso();
}
function guardarUso() {
  for (const [k, s] of Object.entries(usoSeg)) { const [pf, m, tid] = k.split('|'); if (pf !== PREF) { delete usoSeg[k]; continue; } if (s < 60) continue; delete usoSeg[k]; const id = `a${hoje().replace(/-/g, '')}-${APAR}-${m}-${tid || 'geral'}`.slice(0, 60), x = S.logs[id], seg = (x?.seg || 0) + s; salvar('logs', id, { dt: hoje(), min: Math.round(seg / 60), seg, tid, m, ts: Date.now(), auto: 1 }); }
}
setInterval(medirUso, 15000);
const resLidos = () => S.cfg.resumos || {};
function verFim(l) {      // resumo lido: chegou ao fim e ficou tempo suficiente para ter lido
  const cx = $('#leitor .folhas'), id = l.k.slice(4), abriu = Date.now(); if (!cx) return;
  const ve = () => { if (L !== l || resLidos()[id]) return; const fim = cx.scrollTop + cx.clientHeight >= cx.scrollHeight - 120, falta = Math.min(60, minRes(id) * 20) * 1000 - (Date.now() - abriu); if (fim && falta <= 0) { salvar('cfg', 'resumos', { ...resLidos(), [id]: hoje() }); const f = $('#leitor .fimres'); if (f) f.textContent = 'Resumo lido. Já conta na sua evolução.'; } else if (fim) setTimeout(ve, falta + 200); };
  cx.addEventListener('scroll', ve, { passive: true }); setTimeout(ve, 1000);
}

// ───────── evolução ─────────
const diaDe = ts => ts > 16e11 ? iso(new Date(ts)) : '';      // datas sem sentido não contam
function diasAtivos() {
  const s = new Set(); for (const l of registros()) s.add(l.dt); for (const p of provas()) s.add(p.dt);
  for (const t of Object.values(S.topics)) { if (t.st) s.add(t.st); for (const r of t.rev || []) s.add(r); }
  for (const d of Object.values(resLidos())) s.add(d); for (const x of [...Object.values(lidos()), ...Object.values(vistas())]) s.add(diaDe(x.ts)); s.delete(''); s.delete(undefined); return s;
}
function inicio() { const a = [...diasAtivos()].sort()[0]; return [S.cfg.inicio?.d, a].filter(Boolean).sort()[0] || hoje(); }
// Domingo é folga e não conta como dia perdido. O dia de hoje ainda não acabou, então também não conta.
function evolucao(h = hoje()) {
  const at = diasAtivos(), ini = inicio(), ts = topicos(), feitos = ts.filter(t => t.st).length, ult = [...at].filter(d => d <= h).sort().at(-1) || '', perd = [], c = cfg(); let bons = 0;
  for (let d = ini; d < h; d = mais(d, 1)) { if (at.has(d)) bons++; else if (dt(d).getDay()) perd.push(d); } if (at.has(h)) bons++;
  const parado = Math.max(0, entre(ult || ini, h) - (ult ? 1 : 0)), res = ts.filter(t => RESUMOS[t.id]), lr = res.filter(t => resLidos()[t.id] || t.st).length, tds = todas(), ids = new Set(tds.map(q => q.id)), q = Object.keys(dominio()).filter(i => ids.has(i)).length;
  const pc = completas(), nota = p => pct(p.qs.filter(i => p.r[i] === 0).length, p.qs.length); let uteis = 0; for (let d = h; d < c.prova; d = mais(d, 1)) if (dt(d).getDay()) uteis++;
  return { ini, dias: entre(ini, h) + 1, bons, perd, ult, parado, hojeOk: at.has(h), feitos, total: ts.length, lr, res: res.length, q, nq: tds.length, uteis, notas: pc.length > 1 ? [nota(pc.at(-1)), nota(pc[0])] : null, at };
}
const paradoTxt = x => x.hojeOk ? 'Você já estudou hoje' : !x.ult ? 'O primeiro estudo está esperando você' : x.parado === 0 ? 'Você estudou ontem. Falta o estudo de hoje' : `Você está há ${n1(x.parado, 'dia', 'dias')} sem estudar`;
function vEvolucao(tudo) {
  const x = evolucao(), h = hoje(), n = tudo ? 42 : 21, de = [mais(h, 1 - n), x.ini].sort().at(-1), qd = []; for (let d = de; d <= h; d = mais(d, 1)) qd.push(d);
  const cl = d => x.at.has(d) ? 'sim' : d === h ? 'hj' : dt(d).getDay() ? 'nao' : 'folga', falta = x.total - x.feitos, linha = (t, a, b) => `<div class="med"><div><span>${t}</span><strong class="num">${a} de ${b}</strong></div><div class="bar"><i style="width:${pct(a, b)}%"></i></div></div>`;
  return `<section class="sec evol" id="evol"><h2>Sua evolução</h2><p>Você começou em ${longa(x.ini)}${x.dias > 1 ? ` e estudou em <b>${x.bons} de ${x.dias} dias</b>` : ''}. <b>${paradoTxt(x)}.</b></p>
<div class="diasg" role="img" aria-label="${n1(x.bons, 'dia estudado', 'dias estudados')} e ${n1(x.perd.length, 'dia sem estudo', 'dias sem estudo')} desde ${longa(x.ini)}">${qd.map(d => `<i class="${cl(d)}" title="${curta(d)}: ${{ sim: 'estudou', nao: 'sem estudo', folga: 'domingo, folga', hj: 'hoje' }[cl(d)]}">${dt(d).getDate()}</i>`).join('')}</div><p class="mut peq legd"><i class="sim"></i>Estudou <i class="nao"></i>Sem estudo <i class="folga"></i>Domingo</p>
${linha('Assuntos concluídos', x.feitos, x.total)}${tudo ? linha('Resumos lidos', x.lr, x.res) + linha('Questões respondidas', x.q, x.nq) : ''}
${x.notas ? `<p>Na primeira prova completa, você acertou ${x.notas[0]}%. Na última, <b>${x.notas[1]}%</b>.</p>` : ''}${falta && x.uteis ? `<p class="mut peq">Faltam ${n1(falta, 'assunto', 'assuntos')} e ${n1(x.uteis, 'dia', 'dias')} de estudo até a prova, sem contar os domingos. ${falta <= x.uteis ? 'Um assunto por dia é suficiente.' : `Em alguns dias, serão ${Math.ceil(falta / x.uteis)} assuntos.`}</p>` : ''}${tudo ? '' : '<div><a class="b" href="#desempenho">Ver tudo</a></div>'}</section>`;
}

// ───────── dias perdidos voltam para o cronograma ─────────
// Mantém a ordem e não deixa assunto para trás. Usa os dias que já tinham estudo e os livres mais próximos; sem dias para todos, põe dois no mesmo dia. Guarda os 3 últimos dias para revisar, se der.
function redistribuir(h = hoje()) {
  const pen = topicos().filter(t => !t.st), n = pen.length, prova = cfg().prova; if (!prova || prova <= h || !pen.some(t => t.d < h)) return [];
  const de = topicos().some(t => t.st === h) ? mais(h, 1) : h; let l = []; for (let d = de; d < prova; d = mais(d, 1)) if (dt(d).getDay()) l.push(d); if (!l.length) l = [mais(prova, -1) < h ? h : mais(prova, -1)];
  if (l.length - 3 >= n) l = l.slice(0, -3);
  if (l.length < n) return pen.map((t, i) => [t.id, l[Math.floor(i * l.length / n)]]);
  const ds = new Set(pen.map(t => t.d).filter(d => l.includes(d))); for (const d of l) { if (ds.size >= n) break; ds.add(d); }
  const s = [...ds].sort(); return pen.map((t, i) => [t.id, s[i]]);
}
// Uma vez por dia, com os dados da conta já baixados, para não desfazer o que foi feito em outro aparelho.
function rotina(teste) {
  const h = hoje(); if (S.cfg.rotina?.d === h || trancado() || escolhendo() || !temConteudo() || (livre && !teste) || (sessao() && sinc !== 'ok') || S.run.exam || S.run.sim || ui.ed || $('#dlg').open || $('#leitor').open) return;
  if (!S.cfg.inicio) { const cs = S.cfg.concurso?.ts; salvar('cfg', 'inicio', { d: [inicio(), cs && diaDe(cs)].filter(Boolean).sort()[0] }); }
  const ev = evolucao(h), l = cfg().auto === false ? [] : redistribuir(h), antes = l.map(([id]) => [id, topico(id).d]), atr = antes.filter(x => x[1] < h).length; for (const [id, d] of l) if (topico(id).d !== d) mudarTopico(id, { d });
  const c = {}; for (const t of topicos()) if (!t.st) c[t.d] = (c[t.d] || 0) + 1;
  salvar('cfg', 'rotina', { d: h, n: atr, par: ev.parado, ult: ev.ult, fim: l.length ? l.at(-1)[1] : '', dois: Object.values(c).filter(x => x > 1).length, ...(l.length && { antes }) });
  if (l.length) { registrarLog('cronograma_reorganizou', { n: atr, parado: ev.parado }); if (vista === 'mapa') desenhar(); } if (l.length || ev.parado) desenhar();
}
function avisoRotina() {
  const r = S.cfg.rotina; if (!r || r.d !== hoje() || r.visto || (!r.n && !(r.par > 0))) return '';
  return `<div class="alerta calmo rotina" role="status"><span><strong>${r.par > 0 ? `Você ficou ${n1(r.par, 'dia', 'dias')} sem estudar${r.ult ? `. O último estudo foi em ${longa(r.ult)}` : ''}.` : `${n1(r.n, 'assunto ficou', 'assuntos ficaram')} para trás.`}</strong> ${r.n ? `Já reorganizei o cronograma: ${n1(r.n, 'assunto foi', 'assuntos foram')} para os dias que ainda faltam. Nada foi pulado, e a ordem é a mesma. Agora ele termina em ${longa(r.fim)}${r.dois ? `, com ${n1(r.dois, 'dia', 'dias')} de mais de um assunto` : ''}.` : cfg().auto === false && topicos().some(t => !t.st && t.d < hoje()) ? 'A reorganização automática está desligada.' : 'Nenhum assunto ficou para trás.'}</span><div class="lb"><button class="b p" data-a="rotok">Entendi</button>${r.n ? '<button class="b" data-a="ir" data-v="cronograma">Ver o cronograma</button><button class="b t" data-a="rotvolta">Voltar às datas de antes</button>' : ''}</div></div>`;
}
const A_TRILHA = {
  lerseg(v) { const i = v.lastIndexOf('|'); ler(v.slice(0, i), v.slice(i + 1)); },
  segvideo(id) { $('#leitor').close(); A.aula(id); }, segquest(id) { $('#leitor').close(); praticar(id); },
  rotok() { salvar('cfg', 'rotina', { ...S.cfg.rotina, visto: 1, antes: null }); desenhar(); },
  rotvolta() { for (const [id, d] of S.cfg.rotina?.antes || []) if (topico(id) && !topico(id).st) mudarTopico(id, { d }); A.rotok(); aviso('Datas de antes de volta.'); },
  autocron() { setCfg({ auto: cfg().auto === false }); fechar(); desenhar(); aviso(cfg().auto === false ? 'Reorganização automática desligada.' : 'Reorganização automática ligada.'); if (cfg().auto !== false && S.cfg.rotina) { salvar('cfg', 'rotina', null); rotina(); } },
};
