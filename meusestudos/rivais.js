// Concorrentes virtuais da prova completa. Personagens fictícios, escritos uma vez com o Claude; na hora da prova, tudo é calculado no aparelho, sem gastar nada.
// Como respondem: Teoria de Resposta ao Item (modelo de três parâmetros, com 20% de chance de acertar no chute). A mesma prova dá sempre o mesmo resultado.
// Escolaridade: Censo 2022, IBGE, tabela 10061, pessoas de 18 anos ou mais da Região Norte. Média e dispersão das notas: concurso de 2018 (C18).
const ESCOLA = { fi: 'Fundamental incompleto', f: 'Ensino fundamental', m: 'Ensino médio', s: 'Ensino superior' };
// nv: preparo, em desvios da média; min: parte da prova que sempre acerta, para haver quem fique acima da média; r: em que parte da prova termina de responder; g: ritmo (abaixo de 1 começa rápido, acima de 1 começa devagar); sai: entrega sem esperar por ninguém; cansa: quanto rende menos no fim; br: chance de deixar em branco; mat: onde vai melhor ou pior.
// As chaves são as primeiras usadas e ficam gravadas nas provas feitas; só o nome (n) muda.
const RIVAIS = {
  socorro: { n: 'Ligia', c: '#e4572e', at: 'm', me: 'fi', nv: -.3, r: .96, g: 1.4, cansa: .3, br: 0, mat: { pt: .5, inf: -.8 }, jeito: 'Lê tudo duas vezes e quase nunca deixa em branco.', acess: 'oculos', passou: 'Ligia leu com calma até o fim.' },
  raimundo: { n: 'Cezar', c: '#1f7ab8', at: 'm', me: 'fi', nv: -1, r: .9, g: .8, cansa: .7, br: .05, mat: { geo: .7, rl: -.5 }, jeito: 'Trabalha o dia todo e estuda à noite. Cansa na segunda metade.', acess: 'bone', passou: 'Cezar cansou no fim da prova.' },
  jessica: { n: 'Jéssica', c: '#8a4fd3', at: 'm', me: 'f', nv: .4, r: .62, g: 1, sai: 1, cansa: 0, br: .01, mat: { inf: .7, leg: -.6 }, jeito: 'Responde rápido, confia no primeiro palpite e sai cedo.', acess: 'fone', passou: 'Jéssica saiu cedo e não revisou.' },
  marcos: { n: 'Malu', c: '#17905c', at: 'm', me: 'm', nv: 1.4, min: .525, r: .84, g: 1.1, cansa: .15, br: .02, mat: { rl: .8, pt: -.4 }, jeito: 'Gosta de conta e chuta quando o texto é longo.', acess: 'marias', passou: 'Malu garantiu os pontos de conta.' },
  taina: { n: 'Flávia', c: '#d2357a', at: 's', me: 'm', nv: 2.4, min: .6, r: .8, g: 1.25, cansa: 0, br: 0, mat: { ce: .3, leg: .4 }, jeito: 'Fez todos os simulados que achou e revisa antes de entregar.', acess: 'coque', passou: 'Flávia revisou tudo antes de entregar.' },
  iracema: { n: 'Lis', c: '#c98a00', at: 's', me: 's', nv: 4, min: .7, r: .7, g: 1, cansa: 0, br: 0, mat: {}, desafio: 1, jeito: 'Estuda há dois anos e chega para brigar pela vaga. Entra depois que você vence uma prova.', acess: 'coroa', passou: 'Lis não facilita para ninguém.' },
};
const FIXOS = Object.keys(RIVAIS).filter(k => !RIVAIS[k].desafio), rivaisOn = () => cfg().rivais !== false;
const semente = s => { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; };
const normal = g => { g(); return Math.sqrt(-2 * Math.log(1 - g())) * Math.cos(2 * Math.PI * g()); };
const DPREP = Math.sqrt((C18.dp ** 2 - 40 * C18.media * (1 - C18.media)) / 1600);      // quanto o preparo varia de uma pessoa para outra, descontada a sorte
const jaFeitas = {};
// A prova inteira de um concorrente: respostas (0 é a certa) e em que ponto da prova, de 0 a 1, termina cada questão.
function provaDe(k, x) {
  const ch = k + x.id; if (jaFeitas[ch]) return jaFeitas[ch]; let v, n = 0; do v = sortearProvaDe(k, x, ch + (n || '')); while (++n < 60 && Object.values(v.r).filter(y => y === 0).length < (RIVAIS[k].min || 0) * x.qs.length);
  for (const q in jaFeitas) if (!q.endsWith(x.id)) delete jaFeitas[q]; return jaFeitas[ch] = v;
}
function sortearProvaDe(k, x, ch) {
  const R = RIVAIS[k], g = semente(ch), alvo = Math.min(.9, Math.max(.27, C18.media + DPREP * (R.nv + .5 * normal(g))));
  const its = x.qs.map((id, i) => { const m = questao(id)?.m; return { id, m, b: normal(semente('q' + id)) - (R.mat[m] || 0) + R.cansa * i / x.qs.length }; }), p = (t, b) => .2 + .8 / (1 + Math.exp(-1.2 * (t - b)));
  let a = -7, z = 7; for (let i = 0; i < 40; i++) { const t = (a + z) / 2; soma(its, y => p(t, y.b)) / its.length < alvo ? a = t : z = t; }
  const r = {}, pesos = [], ate = Math.min(.985, Math.max(.4, R.r * (1 + .04 * normal(g))));
  for (const y of its) { if (g() < p(a, y.b)) r[y.id] = 0; else if (g() >= R.br) r[y.id] = 1 + Math.floor(g() * 4); pesos.push((y.m === 'rl' ? 1.3 : 1) * (.5 + g())); }
  const s = soma(pesos, v => v); let c = 0; const fim = pesos.map(v => Math.min(1, c += v / s) ** (1 / R.g) * ate);
  return { r, fim };
}
const venceu = p => p.riv && colocacao(p).find(l => l.eu)?.pos === 1;
const escalar = () => [...FIXOS, ...(provas().some(venceu) ? ['iracema'] : [])];
const somaM = (qs, r) => { const o = {}; for (const i of qs) { const m = questao(i)?.m; if (m) o[m] = (o[m] || 0) + (r[i] === 0); } return o; };
// O que vale é o que cada um tinha respondido quando a prova foi entregue: é o mesmo número que aparecia na sala.
const resumoRivais = x => x.riv.map(k => { const v = provaDe(k, x), a = andamento(k, x), r = Object.fromEntries(x.qs.slice(0, a.i).filter(q => q in v.r).map(q => [q, v.r[q]])), n = notaEdital({ qs: x.qs, r }); return { k, p: n.feitos, ok: n.passou, s: Math.round(a.saiu ?? agoraEm(x)), m: somaM(x.qs, r), f: a.f, i: a.i, ...(a.saiu == null && { j: 1 }) }; });
// Ordem de classificação com o desempate do edital que dá para calcular: Específicos, Legislação e Português.
function colocacao(p) {
  const n = notaEdital(p), l = [...p.riv.filter(x => RIVAIS[x.k]), { eu: 1, p: n.feitos, ok: n.passou, s: p.used, m: somaM(p.qs, p.r) }], d = (a, b) => b.p - a.p || (b.m.ce || 0) - (a.m.ce || 0) || (b.m.leg || 0) - (a.m.leg || 0) || (b.m.pt || 0) - (a.m.pt || 0);
  l.sort((a, b) => d(a, b) || !!b.eu - !!a.eu); return l.map((x, i) => ({ ...x, pos: i + 1, total: n.total }));
}

// ───────── bonequinhos ─────────
const ACESS = {
  oculos: '<g fill="#fff" stroke="#1c1447" stroke-width="3"><circle cx="49" cy="42" r="9"/><circle cx="71" cy="42" r="9"/><path d="M58 42h4"/></g><circle cx="49" cy="43" r="3" fill="#1c1447"/><circle cx="71" cy="43" r="3" fill="#1c1447"/>',
  bone: '<path d="M33 27C33 12 87 12 87 27L104 30V34H33Z" fill="#ffc63a" stroke="#1c1447" stroke-width="3" stroke-linejoin="round"/>',
  fone: '<path d="M31 42C27 6 93 6 89 42" fill="none" stroke="#1c1447" stroke-width="5"/><rect x="24" y="35" width="11" height="19" rx="5" fill="#ffc63a" stroke="#1c1447" stroke-width="3"/><rect x="85" y="35" width="11" height="19" rx="5" fill="#ffc63a" stroke="#1c1447" stroke-width="3"/>',
  marias: '<circle cx="33" cy="17" r="9" fill="#1c1447"/><circle cx="87" cy="17" r="9" fill="#1c1447"/><path d="M34 29C36 13 84 13 86 29Z" fill="#1c1447"/>', coque: '<circle cx="60" cy="11" r="10" fill="#1c1447"/><path d="M34 29C36 15 84 15 86 29Z" fill="#1c1447"/>',
  coroa: '<path d="M38 24 35 5 49 14 60 2 71 14 85 5 82 24Z" fill="#ffc63a" stroke="#1c1447" stroke-width="3" stroke-linejoin="round"/>',
};
const MESA = '<path fill="#1c1447" d="M8 94H112V102H8Z"/><path fill="#1c1447" d="M16 102h7v12h-7ZM97 102h7v12h-7Z"/>';
const boneco = k => { const R = RIVAIS[k]; return `<svg class="bnc" viewBox="0 0 120 116" aria-hidden="true"><rect x="38" y="62" width="44" height="34" rx="12" fill="${R.c}" stroke="#1c1447" stroke-width="3"/>${['bone', 'marias', 'coque', 'coroa'].includes(R.acess) ? '' : '<path d="M60 20V9" stroke="#1c1447" stroke-width="3"/><circle cx="60" cy="7" r="4.500" fill="#ffc63a" stroke="#1c1447" stroke-width="3"/>'}<g class="cab"><rect x="33" y="20" width="54" height="42" rx="15" fill="${R.c}" stroke="#1c1447" stroke-width="3"/><rect x="39" y="29" width="42" height="26" rx="10" fill="#fff"/><g class="olhos" fill="#1c1447"><circle cx="50" cy="41" r="4"/><circle cx="70" cy="41" r="4"/></g><path class="boca" d="M54 49H66" stroke="#1c1447" stroke-width="3" stroke-linecap="round"/><path class="riso" d="M53 47C56 53 64 53 67 47" fill="none" stroke="#1c1447" stroke-width="3" stroke-linecap="round"/>${ACESS[R.acess]}</g><path fill="#fff" stroke="#1c1447" stroke-width="2.500" d="M40 82H78L84 95H34Z"/><path d="M45 87H66M43 91H60" stroke="#1c1447" stroke-width="2"/><g class="braco"><path d="M82 70C94 72 90 82 78 84" fill="none" stroke="${R.c}" stroke-width="8" stroke-linecap="round"/><path d="M78 88 88 66" stroke="#ffc63a" stroke-width="5" stroke-linecap="round"/></g>${MESA}</svg>`; };
const euBoneco = () => `<svg class="bnc" viewBox="0 0 120 116" aria-hidden="true" data-marca>${fruta(60, 46, 1.45)}<path fill="#fff" stroke="#1c1447" stroke-width="2.500" d="M40 82H78L84 95H34Z"/><path d="M45 87H66M43 91H60" stroke="#1c1447" stroke-width="2"/>${MESA}</svg>`;

// ───────── durante a prova ─────────
// Os robôs andam no ritmo de quem faz a prova. O andamento vai de 0 a 1 e nunca fica atrás do que a pessoa já respondeu; entre uma resposta e outra, segue sozinho.
// x.rit: andamento (t) no segundo (u), velocidade (v) e, para quem sai antes, o segundo da entrega (e).
const passados = x => x.acc + (x.since ? (Date.now() - x.since) / 1000 : 0), limite = x => x.lim || x.qs.length * 300, agoraEm = x => Math.min(passados(x), limite(x));
const ritmo = x => x.rit || { t: 0, u: 0, v: 1 / limite(x), e: {} };
const andou = x => { const a = ritmo(x); return Math.min(1, Math.max(a.t + Math.max(0, agoraEm(x) - a.u) * a.v, Object.keys(x.r).length / x.qs.length)); };
function andamento(k, x) {
  const v = provaDe(k, x), t = andou(x), n = x.qs.length; let i = 0; while (i < n && v.fim[i] <= t) i++;
  const a = ritmo(x), u = agoraEm(x), saiu = i === n && RIVAIS[k].sai ? a.e[k] ?? Math.min(u, a.u + Math.max(0, v.fim[n - 1] - a.t) / a.v) : null;
  return { i, f: x.qs.slice(0, i).filter(q => q in v.r).length, saiu, est: i < n ? 'faz' : saiu == null ? 'rev' : 'fim' };
}
// Guarda o andamento a cada passo da pessoa e recalcula a velocidade pelo tempo médio que ela leva por questão.
function marcarRitmo(x) {
  if (!x.riv) return x; const n = x.qs.length, u = agoraEm(x), e = {}; for (const k of x.riv) { const s = andamento(k, x).saiu; if (s != null) e[k] = s; }
  const seg = Math.min(limite(x) / n, Math.max(20, (u + 180) / (Object.keys(x.r).length + 2))); return { ...x, rit: { t: andou(x), u, v: 1 / (n * seg), e } };
}
const CURTA = { pt: 'Português', rl: 'Raciocínio', geo: 'Geo-história', inf: 'Informática', leg: 'Legislação', ped: 'Pedagógicos', ce: 'Específicos' }, juntar = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l.at(-1) : l[0];
const fazendo = (k, x, a) => a.est === 'fim' ? 'Entregou' : !x.since ? 'Pausado' : a.est === 'rev' ? 'Revisando' : 'Em ' + (CURTA[questao(x.qs[a.i])?.m] || 'outra questão');
function salaProva(x) {
  if (!x.riv || !x.edital) return ''; const n = x.qs.length, h = Object.keys(x.r).length, aberta = S.cfg.salarv?.v !== 0;
  return `<section class="salarv" aria-label="Concorrentes na sala"><div class="topo"><p id="rvmsg">${msgSala(x)}</p><button class="b t" data-a="rvsala" aria-expanded="${aberta}">${aberta ? 'Esconder' : 'Ver a sala'}</button></div>${aberta ? `<div class="filarv"><div class="rv voce ${h === n ? 'rev' : ''} ${x.since ? '' : 'par'}">${euBoneco()}<b>Você</b><span class="bar"><i style="width:${pct(h, n)}%"></i></span><small class="qt">${h} de ${n}</small><small class="agr">${!x.since ? 'Pausado' : h === n ? 'Revisando' : 'Em ' + (CURTA[questao(x.qs[x.pos])?.m] || 'outra questão')}</small></div>${x.riv.map(k => { const a = andamento(k, x); return `<div class="rv ${a.est} ${x.since ? '' : 'par'}" data-rv="${k}">${boneco(k)}<b>${RIVAIS[k].n}</b><span class="bar"><i style="width:${pct(a.i, n)}%"></i></span><small class="qt">${a.f} de ${n}</small><small class="agr">${fazendo(k, x, a)}</small></div>`; }).join('')}</div>` : ''}</section>`;
}
function msgSala(x) {
  const l = x.riv.map(k => ({ n: RIVAIS[k].n, ...andamento(k, x) })), h = Object.keys(x.r).length, nm = e => l.filter(y => y.est === e).map(y => y.n), fim = nm('fim'), rev = nm('rev'), fr = l.filter(y => y.est === 'faz' && y.i > h).length;
  if (!h && !l.some(y => y.i)) return `Você e ${n1(l.length, 'robô', 'robôs')} fazendo a mesma prova.`;
  const s = []; if (fim.length) s.push(`${juntar(fim)} já ${fim.length > 1 ? 'entregaram' : 'entregou'}.`);
  if (rev.length) s.push(rev.length + fim.length === l.length ? 'Os outros estão revisando e entregam junto com você.' : `${juntar(rev)} ${rev.length > 1 ? 'estão' : 'está'} revisando.`);
  else if (fr) s.push(`${n1(fr, 'robô está', 'robôs estão')} na sua frente.`);
  return s.join(' ') || 'Você está na frente dos robôs.';
}
function pulsoRivais(x) {
  if (!x?.riv || !x.since || !$('.salarv')) return; const n = x.qs.length, m = msgSala(x), pm = $('#rvmsg'); if (pm.textContent !== m) pm.textContent = m;
  for (const d of document.querySelectorAll('[data-rv]')) { const k = d.dataset.rv, a = andamento(k, x), t = `${a.f} de ${n}`, z = fazendo(k, x, a), q = d.querySelector('.qt'), f = d.querySelector('.agr'); if (q.textContent !== t) q.textContent = t; if (f.textContent !== z) f.textContent = z; d.querySelector('i').style.width = pct(a.i, n) + '%'; for (const c of ['faz', 'rev', 'fim']) d.classList.toggle(c, a.est === c); }
}

// ───────── depois da prova ─────────
function vDisputa(p) {
  if (!p.riv?.length) return ''; const l = colocacao(p), eu = l.find(x => x.eu), acima = l[eu.pos - 2], abaixo = l[eu.pos], nm = x => RIVAIS[x.k].n, tot = eu.total, rob = l.filter(x => !x.eu);
  const md = Object.keys(MAT).map(m => [m, ((eu.m[m] || 0) - soma(rob, x => x.m[m] || 0) / rob.length) * PESO[m]]).sort((a, b) => a[1] - b[1]), pior = md[0], melhor = md.at(-1), hist = provas().filter(x => x.riv && x.ts <= p.ts).map(x => { const c = colocacao(x); return [c.find(y => y.eu).pos, c.length]; });
  const dif = acima ? acima.p - eu.p : 0, novoR = eu.pos === 1 && !p.riv.some(x => x.k === 'iracema') && hist.filter(h => h[0] === 1).length === 1;
  return `<section class="sec podio"><div class="topo"><h2>${eu.pos === 1 ? 'Você venceu a sala' : `Você ficou em ${eu.pos}º lugar de ${l.length}`}</h2><button class="b t" data-a="rvquem">Quem são os robôs</button></div>
<p>${acima ? (dif ? `${dif === 1 ? 'Faltou' : 'Faltaram'} ${n1(dif, 'ponto', 'pontos')} para alcançar ${nm(acima)}. ` : `Você empatou com ${nm(acima)} e perdeu no desempate. `) : `${nm(abaixo)} ficou logo atrás, com ${n1(abaixo.p, 'ponto', 'pontos')}. `}${pior[1] <= -.5 ? `A sala foi melhor que você em <b>${NOME(pior[0])}</b>.` : ''}${melhor[1] >= .5 ? ` Seu ponto forte foi <b>${NOME(melhor[0])}</b>.` : ''}${novoR ? ' <b>Lis entra na próxima prova</b>, e é bem mais difícil de vencer.' : ''}</p>
<ol class="placarv">${l.map(x => `<li class="${x.eu ? 'voce' : ''}"><strong>${x.pos}º</strong>${x.eu ? euBoneco() : boneco(x.k)}<div><div class="lp"><b>${x.eu ? 'Você' : nm(x)}</b><span class="num"><b>${x.p}</b> de ${tot} pontos</span></div><div class="bar alvo"><i style="width:${pct(x.p, tot)}%"></i><s style="left:50%"></s></div><small>${x.eu ? '' : x.i == null || x.i === p.qs.length ? RIVAIS[x.k].passou + ' ' : `Respondeu ${x.f} de ${p.qs.length}. `}${x.j ? 'Entregou junto com você.' : `Entregou em ${hm(Math.max(1, x.s / 60))}.`} ${x.ok ? 'Atingiu o mínimo.' : 'Não atingiu o mínimo.'}</small></div></li>`).join('')}</ol>
<p class="mut peq">A marca no meio da barra é o mínimo do edital.</p>${hist.length > 1 ? `<p>Suas posições até aqui: <b>${hist.slice(-6).map(h => h[0] + 'º').join(', ')}</b>.</p>` : ''}<div class="lb"><button class="b p" data-a="completa">Pedir revanche</button>${pior[1] <= -.5 ? `<button class="b" data-a="rvtreino" data-v="${pior[0]}">Treinar ${e(NOME(pior[0]))}</button>` : ''}</div></section>`;
}
const cartaoRivais = () => `<div class="convrv"><div class="filarv mini">${(rivaisOn() ? escalar() : FIXOS).map(boneco).join('')}</div><p><b>${rivaisOn() ? `${escalar().length} robôs fazem a prova com você` : 'Os robôs estão desligados'}</b></p><div class="lb"><button type="button" class="b t" data-a="rvquem">Quem são os robôs</button><button type="button" class="b t" data-a="rvliga" aria-pressed="${rivaisOn()}">${rivaisOn() ? 'Fazer sozinho' : 'Chamar os robôs'}</button></div></div>`;
function dRivais() {
  const me = CARGO === 'me';
  abrir(`<div class="f quemrv"><h2 id="dlg-t">Quem são os robôs</h2><p>São personagens inventados, não candidatos reais. Cada um tem um jeito de fazer a prova e responde às mesmas questões que você.</p><ul>${escalar().concat(escalar().includes('iracema') ? [] : ['iracema']).map(k => { const R = RIVAIS[k]; return `<li>${boneco(k)}<div><b>${R.n}</b><span class="mut peq">${ESCOLA[temRedacao() ? 's' : R[CARGO] || R.at]}</span><span>${R.jeito}</span></div></li>`; }).join('')}</ul>
<h3>Como eles andam</h3><p>Eles acompanham o seu ritmo e continuam respondendo enquanto você pensa. Quem termina antes fica revisando, menos Jéssica, que sai cedo. Quando você entrega, todos entregam, e vale só o que cada um já tinha respondido.</p>
<h3>De onde vem o nível deles</h3><p>${temRedacao() ? 'Todos têm ensino superior, porque o cargo pede.' : `A escolaridade dos cinco primeiros segue a da Região Norte no Censo 2022, do IBGE, entre adultos que podem disputar o cargo${me ? '' : ', que pede ensino médio'}.`} A nota média parte do concurso de 2018 da SEDUC: cerca de 19 acertos em 40. Ligia e Cezar ficam perto dela ou abaixo. Malu e Flávia passam dela em toda prova que terminam, de propósito, para puxar você para cima.${CARGO !== 'at' ? ` Esse dado é de Assistente Técnico, porque não temos as notas de ${nomeCargo()}. Para o seu cargo, é uma aproximação.` : ''}</p><p>Os acertos são sorteados conforme o preparo de cada um, então a nota muda de uma prova para outra. Ficar na frente deles é um bom sinal, mas não garante a vaga.</p>
<div class="lb"><a class="b" href="https://sidra.ibge.gov.br/tabela/10061" target="_blank" rel="noopener">Ver a tabela do IBGE</a><button class="b p" data-a="fechar">Entendi</button></div></div>`);
}
const A_RIVAIS = {
  rvquem: dRivais, rvliga() { setCfg({ rivais: !rivaisOn() }); desenhar(); },
  rvsala() { salvar('cfg', 'salarv', { v: S.cfg.salarv?.v === 0 ? 1 : 0 }); desenhar(); },
  rvtreino(m) { treinar(NOME(m), todas().filter(q => q.m === m), 10, { treino: true }); },
};
