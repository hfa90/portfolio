// Estudo em etapas, dentro da tela Foco: ler, fazer o simulado do assunto e concluir. O cronômetro corre o tempo todo, e cada etapa guarda o tempo que levou.
const MINLER = 300, MINQ = 15, BOM = .7;      // segundos de leitura, segundos por questão e acerto para o estudo ser satisfatório
const est = id => S.topics[id]?.est || {};
const setEst = (id, o) => mudarTopico(id, { est: { ...est(id), ...o } });
// Tempo de estudo do cronômetro, sem pausas nem descansos.
const tot = t => !t ? 0 : (t.tt || 0) + (t.desc ? 0 : decorrido(t));
const gasto = o => (o?.acc || 0) + (o?.tk && T()?.k === o.tk ? Math.max(0, tot(T()) - o.t0) : 0);
const contar = o => ({ acc: gasto(o), tk: T()?.k || '', t0: tot(T()) }), parar = o => ({ acc: gasto(o), tk: '', t0: 0 });
const emEstudo = () => { const t = T(); return t?.et && t.tid ? topico(t.tid) : null; };
// Antes de encerrar o cronômetro, guarda o tempo parcial da leitura e do simulado.
function guardarEtapas() { const t = emEstudo(); if (!t) return; const x = est(t.id); if (x.tk) setEst(t.id, parar(x)); if (S.run.sim?.tk) salvar('run', 'sim', { ...S.run.sim, ...parar(S.run.sim) }); }
function estudar(id) {
  const t = topico(id); if (!t) return;
  if (T()) { fechar(); ir('foco'); if (T().tid !== id) aviso('Já existe um cronômetro aberto. Encerre-o para trocar de assunto.'); return; }
  if (t.st || est(id).fim) mudarTopico(id, { est: { rep: (est(id).rep || 0) + 1 } });      // estudar de novo recomeça as etapas; as provas antigas continuam no histórico
  if (S.run.sim && S.run.sim.tid !== id) { guardarVistas(S.run.sim); salvar('run', 'sim', null); }
  iniciarFoco(id, t.m, 50, 10, 1); registrarLog('estudo_iniciou', { tid: id, a: t.a.slice(0, 80) });
}
const deEstudo = (id, ate) => provas().filter(p => p.estudo && p.tid === id && (!ate || p.ts < ate));
const questoesDe = id => todas().filter(q => q.r.includes(id));
// Até 10 questões do assunto que a pessoa ainda não viu. Com menos de 5, completa com novas da matéria; só depois repete, começando pelas que errou.
function sortearEstudo(id) {
  const t = topico(id), minhasQ = questoesDe(id), nova = naoVista();
  const l = sortear(minhasQ.filter(nova), 10);
  if (l.length < 5) l.push(...sortear(todas().filter(q => q.m === t.m && !q.t && nova(q) && !l.includes(q)), 5 - l.length));
  if (l.length < 5) l.push(...sortear(minhasQ.filter(q => !l.includes(q)), 5 - l.length));
  if (l.length < 5) l.push(...sortear(todas().filter(q => q.m === t.m && !q.t && !l.includes(q)), 5 - l.length));
  return agrupar(l);
}
// Confere o que o sorteio montou. Um defeito aqui vira registro de erro para a administração.
function conferirSimulado(tit, qs, pedidas) {
  const p = [], ids = qs.map(q => q?.id); if (qs.some(q => !q)) p.push('questão inexistente'); if (new Set(ids).size !== ids.length) p.push('questão repetida');
  for (const q of qs) if (q && (!q.q || !Array.isArray(q.a) || q.a.length !== 5 || q.a.some(a => !String(a).trim()) || new Set(q.a).size !== 5)) p.push('alternativas com defeito em ' + q.id);
  if (qs.some(q => q?.t && !TEXTOS[q.t])) p.push('texto de apoio ausente'); if (pedidas && qs.length < pedidas) p.push(`vieram ${qs.length} de ${pedidas}`);
  if (p.length) anotarErro('erro_simulado', p.slice(0, 5).join('; '), tit); return p;
}
// Conta final: o que foi bem e o que não foi.
function avaliar(id) {
  const x = est(id), p = S.exams[x.sim]; if (!p) return null;
  const n = p.qs.length, ok = p.qs.filter(i => p.r[i] === 0).length, br = p.qs.filter(i => !(i in p.r)).length, er = n - ok - br, pc = ok / n, mot = [], lento = pc >= .9;
  if (!lento && gasto(x) < MINLER) mot.push(['A leitura foi rápida demais', `Você ficou ${hm(Math.max(1, gasto(x) / 60))} no material. Leia com calma, por pelo menos ${MINLER / 60} minutos, e anote o que é novo.`]);
  if (!lento && p.used / n < MINQ) mot.push(['O simulado foi rápido demais', `Foram ${Math.round(p.used / n)} segundos por questão. Na prova, você terá cerca de 5 minutos para cada uma.`]);
  if (br / n > .2) mot.push(['Você pulou questões', `${n1(br, 'ficou', 'ficaram')} em branco, de ${n}. Na prova, isso conta como erro.`]);
  if (pc < BOM) mot.push(['Você errou muito', `${n1(ok, 'acerto', 'acertos')} em ${n}. Para este assunto ficar seguro, busque pelo menos ${Math.ceil(BOM * n)}.`]);
  return { p, n, ok, br, er, pc, mot, bom: !mot.length };
}
const prontoConcluir = id => { const x = est(id); return !!x.lido && !!S.exams[x.sim]; };
function fecharEstudo(id, av) {
  const antes = S.topics[id], t = T(), min = t?.tid === id && !t.desc ? Math.round(decorrido(t) / 60) : 0; guardarEtapas();
  if (min >= 1) registrar(uid('l'), min, t); if (t?.tid === id) salvar('run', 'timer', null); guardarVistas(S.run.sim); salvar('run', 'sim', null); $('#barra').innerHTML = '';
  mudarTopico(id, { st: hoje(), rev: [], est: { ...est(id), fim: Date.now() }, av: { pc: Math.round(av.pc * 100), bom: av.bom, ts: Date.now() } });
  registrarLog('assunto_concluiu', { tid: id, a: topico(id).a.slice(0, 80), pc: Math.round(av.pc * 100), bom: av.bom }, av.bom ? 'info' : 'aviso'); return antes;
}
const chanceAgora = () => { const x = cena(); return [Math.round(esperado(domTudo())), chance(domTudo(), x.c1), x]; };
function dConcluir(id) {
  const t = topico(id); if (!t) return; if (!prontoConcluir(id)) return dFalta(id);
  const v = avaliar(id), [pts, ch, x] = chanceAgora(), ant = deEstudo(id, v.p.ts).at(-1), pa = ant && ant.qs.filter(i => ant.r[i] === 0).length / ant.qs.length;
  if (v.bom) {
    fecharEstudo(id, v); const prox = topicos().find(y => !y.st && y.d >= hoje()) || topicos().find(y => !y.st), frase = v.pc >= .9 ? 'Excelente!' : v.pc >= .8 ? 'Muito bem!' : 'Bom trabalho!'; ir('hoje');
    abrir(`<div class="f fimok"><div class="festa" aria-hidden="true">${cachoFesta()}</div><h2 id="dlg-t">${frase} Assunto concluído com êxito.</h2><p class="as">${e(t.a)}</p><p>Você leu, fez o simulado inteiro e acertou <strong>${v.ok} de ${v.n}</strong>.${pa !== undefined && v.pc > pa ? ` Na vez anterior, tinham sido ${Math.round(pa * 100)}%.` : ''} ${v.ok < v.n ? 'O que você errou já está no caderno de erros.' : 'Nenhum erro.'}</p>
<p>Com todas as suas respostas até agora, a nota estimada é de <strong>${pts} pontos em ${totProva()}</strong>, e ${temCorte() ? `a nota de corte estimada em ${e(x.mun)} é ${Math.ceil(x.c1)}` : `o mínimo para passar é ${minProva()}, sem zerar ${semZerar()}`}.</p><p class="mut">Amanhã este assunto volta para uma revisão curta. É ela que faz a memória durar.</p>
<div class="lb">${prox ? `<button class="b p" data-a="abrir" data-v="${e(prox.id)}">Ver o próximo assunto</button>` : ''}<button class="b" data-a="verchances" data-v="tudo">${temCorte() ? 'Ver minhas chances' : 'Ver minha nota'}</button><button class="b" data-a="fechar">Descansar</button></div></div>`);
    return;
  }
  const er = v.p.qs.filter(i => v.p.r[i] !== 0).length;
  abrir(`<div class="f fimno"><h2 id="dlg-t">Este estudo foi insatisfatório</h2><p class="as">${e(t.a)}</p><p><strong>Há um risco grave de não pontuar bem neste assunto se você não repetir e melhorar o que está errando.</strong> ${NOME(t.m)} vale ${EDITAL.fmt[t.m] * PESO[t.m]} dos ${totProva()} pontos da prova.</p>
<ul class="motivos">${v.mot.map(([a, b]) => `<li><strong>${a}</strong><span>${b}</span></li>`).join('')}</ul><p>Com as suas respostas até agora, a nota estimada é de ${pts} pontos${temCorte() ? `, contra ${Math.ceil(x.c1)} da nota de corte estimada. A chance de ficar entre as vagas está em ${pcent(ch)}` : `. O mínimo para passar é ${minProva()}`}. Dá para virar: releia o que errou e faça outro simulado hoje, com questões novas.</p>
<div class="lb"><button class="b p" data-a="repetir" data-v="${e(id)}">Repetir agora</button>${er ? `<button class="b" data-a="vererros" data-v="${e(id)}">Ver o que errei</button>` : ''}<button class="b t" data-a="concluirassim" data-v="${e(id)}">Concluir mesmo assim</button></div></div>`);
}
function dFalta(id) {
  const t = topico(id), x = est(id); if (!t) return;
  abrir(`<div class="f"><h2 id="dlg-t">Ainda falta para concluir</h2><p class="as">${e(t.a)}</p><ul class="faltas"><li class="${x.lido ? 'ok' : ''}">Fazer a leitura</li><li class="${S.exams[x.sim] ? 'ok' : ''}">Fazer o simulado do assunto até o fim</li></ul><p class="mut">Assim, um assunto concluído quer dizer que você realmente passou por ele.</p><div class="lb"><button class="b p" data-a="estudar" data-v="${e(id)}">${x.ks?.length || x.lido ? 'Continuar o estudo' : 'Estudar agora'}</button><button class="b" data-a="fechar">Voltar</button></div></div>`);
}
const cachoFesta = () => `<svg viewBox="0 0 300 120"><path d="M-10 26C60-6 110 56 160 30S260 12 310 34" fill="none" stroke="#17905c" stroke-width="6" stroke-linecap="round"/><g class="abre a1">${fruta(70, 66, 1.15, FOLHA)}</g><g class="abre a2">${fruta(152, 72, 1.6, FOLHA)}</g><g class="abre a3">${fruta(234, 64, 1.15, FOLHA)}</g></svg>`;

// ───────── tela ─────────
const minRes = id => Math.max(1, Math.round((RESUMOS[id] || '').split(/\s+/).length / 130));
const capaResumo = t => RESUMOS[t.id] ? `<button class="cp m-${t.m}" data-a="ler" data-v="res:${t.id}"><span class="ca"><span class="arte rsm"><svg viewBox="0 0 24 24" aria-hidden="true">${IC.apostila}</svg><b>Resumo para a prova</b></span></span><span class="tt">${e(t.a)}</span><span class="mut">${resLidos()[t.id] ? 'Lido em ' + curta(resLidos()[t.id]) : minRes(t.id) + ' min de leitura'}</span></button>` : '';
function resumoHtml(id) {
  let h = '', ul = false, tb = null; const f = () => { if (ul) { h += '</ul>'; ul = false; } if (tb) { const [c, ...ls] = tb; h += `<div class="tabr${c.length > 2 ? ' t3' : ''}"><table><thead><tr>${c.map(x => `<th scope="col">${e(x)}</th>`).join('')}</tr></thead><tbody>${ls.map(l => `<tr>${l.map((x, i) => i ? `<td data-c="${e(c[i] || '')}">${e(x)}</td>` : `<th scope="row">${e(x)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`; tb = null; } }, b = s => { const x = /^(.{2,60}?):(?= |$)/.exec(s); return x ? `<b>${e(x[0])}</b>${e(s.slice(x[0].length))}` : e(s); };
  for (const l of (RESUMOS[id] || '').split('\n')) { if (l.startsWith('| ')) { if (!tb) { f(); tb = []; } tb.push(l.slice(1).replace(/ \|$/, '').split('|').map(x => x.trim())); continue; } if (tb) f(); if (l.startsWith('- ')) { if (!ul) { h += '<ul>'; ul = true; } h += `<li>${b(l.slice(2))}</li>`; } else { f(); h += l.startsWith('# ') ? `<h3>${e(l.slice(2))}</h3>` : l.startsWith('> ') ? `<p class="macete">${e(l.slice(2))}</p>` : `<p>${e(l)}</p>`; } } f(); return h;
}
// Material do assunto: resumo, o que a pessoa anexou, o que a administração publicou, os livros daqui e os links.
function materialDe(t) {
  const ks = codigos(AP_ASSUNTO[t.id]), g = codigos(AP_MAT[t.m]).filter(k => !ks.includes(k)), meus = minhas().filter(x => x.tid === t.id);
  const doAssunto = [capaResumo(t), ...meus.map(capaMinha), ...apostilasAdm(t.m, t.id).map(capaAdm)].join('');
  return [doAssunto || ks.length ? estante(ks, t.m, doAssunto) : '', estante(g, t.m, [...minhas().filter(x => x.m === t.m && !x.tid).map(capaMinha), ...apostilasAdm(t.m, '').map(capaAdm)].join(''))];
}
const marcaEt = (n, st) => `<div class="etm" aria-hidden="true"><svg viewBox="-30 -30 60 60">${st === 'ok' ? fruta(0, 0, 1, FOLHA) : `<circle r="21" class="${st}"/><text y="7.500" text-anchor="middle">${n}</text>`}</svg></div>`;
function vEstudo() {
  const t = emEstudo(), tm = T(), x = est(t.id), sim = S.run.sim?.tid === t.id ? S.run.sim : null, p = S.exams[x.sim], lido = !!x.lido, ks = x.ks || [], pronto = prontoConcluir(t.id), fimD = tm.desc && tm.desc <= Date.now();
  const [doAss, geral] = lido && !ui.reler ? ['', ''] : materialDe(t), nvs = questoesDe(t.id).filter(naoVista()).length, nq = Math.max(5, Math.min(10, nvs)), v = p && avaliar(t.id), ab = !lido || ui.reler;
  const parado = !tm.since && !tm.desc;
  return `<div class="pg estudo m-${t.m}"><header class="est-cab">${mat(t.m)}<h1>${e(t.a)}</h1></header><div class="est-corpo">
<section class="relogio"><div class="agua" style="height:0"></div><div class="t" id="rel" role="timer">00:00</div><p>${tm.desc ? (fimD ? 'Descanso terminado.' : 'Descanso. Levante, beba água e olhe para longe.') : tm.since ? `Bloco ${tm.n + 1}, ${tm.foco} minutos` : 'Pausado'}</p><div class="lb" style="justify-content:center">${tm.desc ? '<button class="b p" data-a="voltarfoco">Começar o próximo bloco</button>' : `<button class="b p" data-a="pausar">${tm.since ? 'Pausar' : 'Continuar'}</button>`}<button class="b" data-a="encerrar">Encerrar</button></div></section>
<ol class="etapas"><li class="${lido ? 'ok' : 'at'}">${marcaEt(1, lido ? 'ok' : 'at')}<section id="et1"><div class="topo"><h2>Leitura</h2>${lido ? `<button class="b t" data-a="reler">${ui.reler ? 'Recolher' : 'Reler'}</button>` : ''}</div>
${lido ? `<p>Feita em ${hm(Math.max(1, gasto(x) / 60))}.</p>` : ''}${ab ? `<p>${ks.length ? 'Pode abrir outro material ou seguir para o simulado.' : `Toque em uma capa para ler aqui mesmo. Reserve pelo menos ${MINLER / 60} minutos${RESUMOS[t.id] ? ': comece pelo resumo e siga para outro material' : ''}. O tempo é contado.`}</p>${doAss}${videosDo(t.id).length ? `<h3>Videoaulas</h3><div class="aulas">${videosDo(t.id).map(cartaoV).join('')}</div>` : ''}${geral.includes('class="cp') ? (doAss ? `<details class="fontes"><summary>Livros da matéria inteira</summary>${geral}</details>` : geral) : ''}${lido ? '' : `<div class="lb"><button class="b ${ks.length ? 'p' : ''}" data-a="fimleitura" ${ks.length ? '' : 'disabled'}>Terminei a leitura</button>${ks.length ? '' : '<span class="mut peq">Libera quando você abrir um material.</span>'}</div>`}` : ''}</section></li>
<li class="${p ? 'ok' : lido ? 'at' : 'nao'}">${marcaEt(2, p ? 'ok' : lido ? 'at' : 'nao')}<section id="et2"><h2>Simulado do assunto</h2>
${!lido ? '<p class="mut">Abre quando você terminar a leitura.</p>' : sim ? (parado ? '<p><strong>Simulado pausado.</strong> As questões voltam quando você continuar o cronômetro.</p><div><button class="b p" data-a="pausar">Continuar</button></div>' : vSim(sim)) : p ? vSimFeito(v, t) : `<p>${nq} questões, sem gabarito até o fim, como na prova.${nvs < 5 ? ` ${nvs ? `Só ${n1(nvs, 'é nova', 'são novas')} neste assunto` : 'Você já viu todas deste assunto'}; o resto vem da mesma matéria.` : ' Todas são novas para você.'}</p><div><button class="b p" data-a="comecarsim">Fazer o simulado</button></div>`}</section></li>
<li class="${pronto ? 'at' : 'nao'}">${marcaEt(3, pronto ? 'at' : 'nao')}<section id="et3"><h2>Conclusão</h2><p class="${pronto ? '' : 'mut'}">${pronto ? 'Tudo pronto. Conclua para receber a avaliação deste estudo.' : `Falta ${[lido ? '' : 'terminar a leitura', p ? '' : 'entregar o simulado'].filter(Boolean).join(' e ')}.`}</p><div><button class="b ${pronto ? 'p' : ''} grande" data-a="concluir" data-v="${e(t.id)}" ${pronto ? '' : 'disabled'}>Concluir estudo</button></div></section></li></ol></div></div>`;
}
function vSim(x) {
  const q = questao(x.qs[x.pos]), n = x.qs.length, resp = Object.keys(x.r).length; if (!q) return '<p>Questão indisponível.</p><div><button class="b" data-a="spasso" data-v="1">Próxima</button></div>';
  return `<div class="simarea"><div class="simtop"><strong>Questão ${x.pos + 1} de ${n}</strong><span class="mut">${n1(resp, 'respondida', 'respondidas')}</span></div><div class="pontos" role="group" aria-label="Ir para a questão">${x.qs.map((i, k) => `<button class="${i in x.r ? 'r' : ''} ${k === x.pos ? 'a' : ''}" data-a="sir" data-v="${k}" aria-label="Questão ${k + 1}${i in x.r ? ', respondida' : ', em branco'}" ${k === x.pos ? 'aria-current="true"' : ''}>${k + 1}</button>`).join('')}</div>
${blocoQ(q, x.r[q.id], false, x.cut[q.id], 's')}<div class="lb passo"><button class="b" data-a="spasso" data-v="-1" ${x.pos ? '' : 'disabled'}>Anterior</button>${x.pos < n - 1 ? `<button class="b p" data-a="spasso" data-v="1">${q.id in x.r ? 'Próxima' : 'Pular'}</button>` : ''}${x.pos === n - 1 || resp === n ? `<button class="b ${x.pos === n - 1 ? 'p' : ''}" data-a="sentregar">Entregar simulado</button>` : ''}</div></div>`;
}
function vSimFeito(v, t) {
  const err = v.p.qs.filter(i => v.p.r[i] !== 0).map(questao).filter(Boolean), d = Math.round((v.p.e1 ?? 0) - (v.p.e0 ?? 0)), ant = deEstudo(t.id, v.p.ts).at(-1);
  return `<div class="simfim"><div class="placar"><b>${Math.round(v.pc * 100)}%</b><span>${v.ok} de ${v.n} certas${v.br ? `, ${v.br} em branco` : ''}<br><span class="mut">${hm(Math.max(1, v.p.used / 60))}, ${Math.round(v.p.used / v.n)} segundos por questão</span></span></div>
<div class="bar alvo"><i style="width:${Math.round(v.pc * 100)}%"></i><s style="left:${BOM * 100}%"></s></div><p class="mut peq">A marca mostra os ${BOM * 100}% que deixam o assunto seguro.${ant ? ` Na vez anterior, você fez ${pct(ant.qs.filter(i => ant.r[i] === 0).length, ant.qs.length)}%.` : ''}</p>
${v.p.e1 ? `<p>Já entrou em ${temCorte() ? 'Minhas chances' : 'Minha nota'}: nota estimada de <strong>${Math.round(v.p.e1)} pontos em ${totProva()}</strong>${d ? `, ${d > 0 ? 'subiu' : 'caiu'} ${n1(Math.abs(d), 'ponto', 'pontos')}` : ''}. <a href="#chances">${temCorte() ? 'Ver minhas chances' : 'Ver minha nota'}</a></p>` : ''}
${err.length ? `<details class="fontes" id="errosest"><summary>Ver ${n1(err.length, 'questão que você errou ou pulou', 'questões que você errou ou pulou')}</summary>${err.map(q => `<article class="quest">${blocoQ(q, v.p.r[q.id], true)}${coment(q, false, v.p.r[q.id])}</article>`).join('')}</details>` : ''}<div class="lb"><button class="b" data-a="comecarsim">Fazer outro simulado</button></div></div>`;
}
const vaiPara = s => requestAnimationFrame(() => $(s)?.scrollIntoView({ block: 'start', behavior: CALMO.matches ? 'auto' : 'smooth' }));
// Abriu um material durante o estudo: a leitura começa a contar.
function abriuMaterial(k) { const t = emEstudo(); if (!t) return; const x = est(t.id); if (x.lido && !ui.reler) return; setEst(t.id, { ks: [...new Set([...(x.ks || []), k])], ...(x.tk === T().k ? {} : contar(x)) }); registrarLog('leitura_abriu', { tid: t.id, k }); }
document.addEventListener('click', ev => { const a = ev.target.closest('.estudo a.cp[data-k]:not([data-a])'); if (a) { abriuMaterial(a.dataset.k); setTimeout(desenhar, 300); } }, true);
const peLeitura = () => emEstudo() ? `<div class="pel"><b id="rel2" class="num"></b><span>de estudo neste bloco</span><button type="button" class="b p" data-a="fimleitura">Terminei a leitura</button></div>` : '';
const setSim = o => { const x = { ...S.run.sim, ...o }; salvar('run', 'sim', { ...x, vi: { ...x.vi, [x.pos]: 1 } }); desenhar(); };
function entregarSim() {
  const x = S.run.sim, t = topico(x?.tid); if (!x || !t) return; const e0 = esperado(domTudo()), used = Math.max(1, Math.round(gasto(x)));
  salvar('exams', x.id, { ts: Date.now(), dt: hoje(), tit: 'Simulado: ' + (t.a.length > 60 ? t.a.slice(0, 57) + '…' : t.a), qs: x.qs, r: x.r, used, lim: 0, estudo: true, tid: t.id });
  S.exams[x.id].e0 = e0; S.exams[x.id].e1 = esperado(domTudo()); salvar('exams', x.id, S.exams[x.id]); salvar('run', 'sim', null); setEst(t.id, { sim: x.id });
  const ok = x.qs.filter(i => x.r[i] === 0).length; registrarLog('simulado_entregou', { tid: t.id, tit: t.a.slice(0, 80), n: x.qs.length, ok, br: x.qs.filter(i => !(i in x.r)).length, seg: used }); fechar(); desenhar(); vaiPara('#et2');
}
const A_ESTUDO = {
  estudar, reler() { ui.reler = !ui.reler; desenhar(); }, concluir: dConcluir,
  fimleitura() { const t = emEstudo(); if (!t) return; const x = est(t.id); if (!x.ks?.length) return aviso('Abra um material antes.'); const novo = !x.lido; setEst(t.id, { ...parar(x), lido: x.lido || Date.now() }); if (novo) registrarLog('leitura_terminou', { tid: t.id, seg: Math.round(gasto(x)) }); ui.reler = false; if ($('#leitor').open) $('#leitor').close(); desenhar(); aviso(novo ? 'Leitura registrada. Agora, o simulado do assunto.' : 'Releitura registrada.'); vaiPara('#et2'); },
  comecarsim() { const t = emEstudo(); if (!t) return; const qs = sortearEstudo(t.id); if (!qs.length) return aviso('Não há questões para este assunto.'); conferirSimulado(t.a, qs, 5); salvar('run', 'sim', { id: uid('x'), tid: t.id, qs: qs.map(q => q.id), r: {}, cut: {}, pos: 0, vi: { 0: 1 }, ...contar({}) }); registrarLog('simulado_comecou', { tid: t.id, n: qs.length }); desenhar(); vaiPara('#et2'); },
  sresp(k) { const x = S.run.sim; if (!x) return; const id = x.qs[x.pos], r = { ...x.r }; k = Number(k); if (r[id] === k) delete r[id]; else r[id] = k; setSim({ r }); },
  scortar(k) { const x = S.run.sim, id = x.qs[x.pos], c = { ...x.cut[id] }; c[k] ? delete c[k] : c[k] = 1; setSim({ cut: { ...x.cut, [id]: c } }); },
  sir(i) { setSim({ pos: Number(i) }); }, spasso(n) { const p = S.run.sim.pos + Number(n); if (p >= 0 && p < S.run.sim.qs.length) { setSim({ pos: p }); vaiPara('#et2'); } },
  sentregar() { const x = S.run.sim, f = x.qs.length - Object.keys(x.r).length; perguntar('Entregar o simulado?', f ? `${n1(f, 'questão está', 'questões estão')} em branco e ${f === 1 ? 'conta' : 'contam'} como erro. Volte e responda, mesmo com dúvida.` : 'Todas as questões foram respondidas.', 'Entregar simulado', entregarSim); },
  repetir(id) { fechar(); const x = est(id); mudarTopico(id, { st: null, est: { rep: (x.rep || 0) + 1 } }); guardarVistas(S.run.sim); salvar('run', 'sim', null); if (!T()) return estudar(id); ir('foco'); desenhar(); scrollTo(0, 0); aviso('Recomeçando. O próximo simulado traz questões novas; as que você errou estão no caderno de erros.'); },
  vererros(id) { fechar(); if (T()?.tid === id && vista === 'foco') { const d = $('#errosest'); if (d) { d.open = true; vaiPara('#errosest'); return; } } ui.res = est(id).sim; vista = ''; ir('simulados'); ui.res = est(id).sim; ui.resFiltro = 'erradas'; desenhar(); },
  concluirassim(id) { const v = avaliar(id); if (!v) return; fecharEstudo(id, v); fechar(); ir('hoje'); aviso('Concluído com pendência. Ele volta amanhã para revisão.'); },
};
