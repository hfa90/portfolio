// ───────── Chances: a nota da pessoa contra a concorrência estimada ─────────
const Fi = z => { const t = 1 / (1 + .2316419 * Math.abs(z)), p = Math.exp(-z * z / 2) / 2.5066282746 * t * (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z > 0 ? 1 - p : p; };
const FiInv = p => { let a = -8, b = 8; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; Fi(m) < p ? a = m : b = m; } return (a + b) / 2; };
// Notas dos concorrentes na prova de 60 pontos: preparo de 2018 (descontada a sorte das 40 questões) aplicado aos pesos de agora.
const CURVA = (() => {
  const p = C18.media, sorte = p * (1 - p), preparo = (C18.dp ** 2 - 40 * sorte) / 1600, soma2 = 20 * 1 ** 2 + 20 * 2 ** 2;   // 20 questões de peso 1 e 20 de peso 2
  return { media: 60 * p, dp: Math.sqrt(3600 * preparo + soma2 * sorte) };
})();
const acima = n => 1 - Fi((n - .5 - CURVA.media) / CURVA.dp);
const corte = (vagas, presentes) => Math.min(60, Math.max(30, vagas >= presentes ? 30 : CURVA.media + CURVA.dp * FiInv(1 - vagas / presentes)));
// Chance de cada total de acertos numa matéria, já com a incerteza de quem respondeu poucas questões (beta-binomial).
function acertos(n, a, b) {
  const r = []; let c = 1;
  for (let k = 0; k <= n; k++) { let v = c; for (let i = 0; i < k; i++) v *= (a + i) / (a + b + i); for (let i = 0; i < n - k; i++) v *= (b + i) / (a + b + k + i); r.push(v); c = c * (n - k) / (k + 1); }
  return r;
}
function distribuicao(dom) {          // dom: matéria → [a, b]
  let d = [1];
  for (const m of Object.keys(MAT)) { const w = PESO[m], q = acertos(EDITAL.fmt[m], ...dom[m]), n = Array(d.length + w * (q.length - 1)).fill(0); d.forEach((x, i) => q.forEach((y, k) => { n[i + k * w] += x * y; })); d = n; }
  return d;
}
const chance = (dom, c) => soma(distribuicao(dom).map((p, s) => s < 30 ? 0 : p * Fi((s + .5 - c) / DP_CORTE)), x => x);
const media = ([a, b]) => a / (a + b);
const esperado = dom => soma(Object.keys(MAT), m => EDITAL.fmt[m] * PESO[m] * media(dom[m]));
function dominioDe(ps) {               // provas completas → domínio por matéria
  const n = {}, k = {}; let N = 0, K = 0;
  for (const p of ps) for (const i of p.qs) { const m = questao(i)?.m; if (!m) continue; const ok = p.r[i] === 0; n[m] = (n[m] || 0) + 1; k[m] = (k[m] || 0) + ok; N++; K += ok; }
  const g = (K + 1) / (N + 2);          // poucas respostas numa matéria puxam para a média geral
  return Object.fromEntries(Object.keys(MAT).map(m => [m, [(k[m] || 0) + 4 * g, (n[m] || 0) - (k[m] || 0) + 4 * (1 - g)]]));
}
const plana = p => Object.fromEntries(Object.keys(MAT).map(m => [m, [Math.max(.02, p) * EDITAL.fmt[m] + .02, Math.max(.02, 1 - p) * EDITAL.fmt[m] + .02]]));
const pcent = p => p < .01 ? 'menos de 1%' : p > .99 ? 'mais de 99%' : Math.round(p * 100) + '%';
const mil = n => Math.round(n).toLocaleString('pt-BR');
const redondo = n => { const d = n >= 10000 ? 500 : n >= 1000 ? 100 : 10; return Math.max(10, Math.round(n / d) * d); };
// Tudo o que a pessoa já respondeu, contando só a resposta mais recente de cada questão.
function domTudo() { const u = {}; for (const p of provas()) for (const i of p.qs) u[i] = p.r[i] === 0 ? 0 : 1; return dominioDe([{ qs: Object.keys(u), r: u }]); }
const completas = () => provas().filter(p => p.edital).reverse();
const pontos60 = p => { const n = notaEdital(p); return n.total ? Math.round(n.feitos / n.total * 60) : 0; };
function cena() {
  const c = cfg(), mun = VAGAS[c.mun] ? c.mun : 'Manaus', v = VAGAS[mun], padrao = k => redondo(CENARIOS[k][1] / VAGAS.Manaus * v * (mun === 'Manaus' ? 1 : INTERIOR));
  const cen = CENARIOS[c.cen] ? c.cen : 'meio', insc = c.insc > 0 ? c.insc : padrao(cen), pres = insc * (1 - FALTA);
  const ps = completas(), ult = provas().at(-1), tudo = !!ult && (ui.chNota === 'tudo' || (!ui.chNota && !ult.edital)), usadas = tudo ? [] : ui.chNota === 'todas' ? ps.slice(0, 3) : ps.filter(p => p.id === ui.chNota).concat(ps).slice(0, 1);
  const feita = tudo ? Math.round(esperado(domTudo())) : usadas.length ? Math.round(soma(usadas, pontos60) / usadas.length) : null, nota = ui.chTeste ?? feita ?? minProva();
  const dom = ui.chTeste == null && tudo ? domTudo() : ui.chTeste == null && usadas.length ? dominioDe(usadas) : plana(nota / totProva());
  return { mun, v, cen: c.insc > 0 ? '' : cen, insc, pres, ps, tudo, tem: tudo || !!usadas.length, feita, nota, dom, teste: ui.chTeste != null || feita === null, c1: corte(v, pres), c2: corte(2 * v, pres) };
}
const abas = v => `<div class="seg abas">${[['chances', temCorte() ? 'Minhas chances' : 'Minha nota'], ['desempenho', 'Desempenho']].map(([k, n]) => `<button data-a="ir" data-v="${k}" aria-pressed="${v === k}">${n}</button>`).join('')}</div>`;
function vChances() {
  if (!temCorte()) return vNota();
  const x = cena();
  return `<div class="pg"><div class="topo"><h1>Minhas chances</h1>${abas('chances')}</div>
<div class="filtros tres"><label>Onde você vai concorrer<select id="chmun" data-ch="mun">${Object.keys(VAGAS).map(m => `<option ${m === x.mun ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
<label>Inscritos na sua lista (estimativa)<input type="number" id="chinsc" data-ch="insc" min="1" max="500000" value="${x.insc}"></label>
<div class="seg" role="group" aria-label="Tamanho da concorrência">${Object.entries(CENARIOS).map(([k, [n]]) => `<button data-a="cenario" data-v="${k}" aria-pressed="${x.cen === k}">${n}</button>`).join('')}</div></div>
<section class="painel"><div id="chtopo"></div><svg id="curva" role="img"></svg>
<div class="testa"><label for="chteste">${x.tem ? 'E se a nota fosse outra?' : 'Teste uma nota'}</label><input type="range" id="chteste" min="0" max="60" value="${x.nota}"></div>
<div class="lb">${provas().length ? `<label class="nota60">Nota usada<select id="chnota" data-ch="nota"><option value="tudo" ${x.tudo ? 'selected' : ''}>Estimativa com todas as respostas: ${Math.round(esperado(domTudo()))} pontos</option>${x.ps.length > 1 ? `<option value="todas" ${ui.chNota === 'todas' ? 'selected' : ''}>Média das últimas ${Math.min(3, x.ps.length)} provas</option>` : ''}${x.ps.map((p, i) => `<option value="${e(p.id)}" ${ui.chNota === p.id || (!ui.chNota && !x.tudo && !i) ? 'selected' : ''}>Prova de ${curta(p.dt)}: ${pontos60(p)} pontos</option>`).join('')}</select></label>` : ''}<button class="b p" data-a="completa">${x.ps.length ? 'Fazer outra prova completa' : 'Fazer a prova completa'}</button></div></section>
<div id="chresto" class="col"></div>
<details class="fontes"><summary>De onde vêm os números e o que é estimativa</summary><div class="sec">
<p><strong>Dados reais.</strong> As vagas de ampla concorrência, os pesos, o mínimo de 30 pontos e o limite de classificados (2 vezes as vagas) são do Edital 01/2026. As notas vêm do <a href="https://anexos.cdn.selecao.net.br/uploads/202/concursos/11/anexos/46db0ffddee70a9ea3b06ac95b91f713.pdf" target="_blank" rel="noopener noreferrer">resultado final de 2018</a>: em Manaus, 2.204 pessoas fizeram o mínimo para 62 vagas, e a última dentro das vagas fez 43 de 55 pontos.</p>
<p><strong>Estimativas.</strong> O número de inscritos de 2027 ainda não existe, porque as inscrições estão abertas. “Como em 2018” usa os cerca de 19 mil presentes que explicam as notas daquele ano; as mesmas notas aceitam de 11 a 46 mil. “Menor” usa os 138 candidatos por vaga que a <a href="https://www.seduc.am.gov.br/seduc-divulga-os-percentuais-de-concorrencia-para-seu-concurso-publico/" target="_blank" rel="noopener noreferrer">Seduc divulgou em um concurso anterior</a>. “Maior” supõe 40 mil inscritos em Manaus. No interior, a procura é reduzida na proporção de 2018. Supomos também que 1 em cada 4 inscritos falta.</p>
<p><strong>A conta.</strong> As notas dos concorrentes seguem uma curva normal ajustada a 2018. Cada matéria sua vira uma faixa de acertos possíveis, mais larga quando você respondeu poucas questões. A chance é a de a sua nota passar da nota de corte, que pode variar uns 2,5 pontos para cada lado por causa da dificuldade da prova.</p>
<p><strong>Estimativa com todas as respostas.</strong> Usa a resposta mais recente de cada questão, nos simulados dos assuntos, nos treinos e nas provas. Ela costuma sair um pouco otimista, porque o simulado vem logo depois da leitura. A prova completa continua sendo a medida mais fiel.</p>
<p><strong>Limites.</strong> A banca agora é outra, e a maior parte das questões deste site é inédita, não tirada de provas dela. Use o resultado para decidir o que estudar, não como garantia. A conta vale para ampla concorrência; não há dados para estimar as listas de PcD e PsD, nem as das comunidades. Quando a Cesgranrio divulgar os inscritos, troque o número acima.</p></div></details></div>`;
}
function chSaida() {
  if (!$('#chtopo')) return;
  const x = cena(), p1 = chance(x.dom, x.c1), p2 = chance(x.dom, x.c2), C1 = Math.ceil(x.c1), C2 = Math.ceil(x.c2);
  $('#chtopo').innerHTML = `<p class="frase" role="status">Com <b>${n1(x.nota, 'ponto', 'pontos')}</b> de 60, sua chance de ficar entre as ${x.v === 1 ? '1 vaga' : x.v + ' vagas'} de ${x.mun} é de <b>${pcent(p1)}</b>.</p><p>${x.teste ? 'Esta nota é um teste. ' : x.tudo ? 'A nota é uma estimativa com tudo o que você já respondeu. ' : ''}A chance de ficar entre os ${2 * x.v} classificados é de ${pcent(p2)}. ${x.nota >= C1 ? 'Você está acima da nota de corte estimada. Mantenha o ritmo.' : x.nota >= 30 ? `Faltam ${n1(C1 - x.nota, 'ponto', 'pontos')} para a nota de corte estimada.` : `Primeiro alcance o mínimo de 30 pontos. A nota de corte estimada é ${C1}.`}</p>`;
  curva(x, C1, C2);
  const real = x.tem && ui.chTeste == null, d0 = real ? x.dom : null;
  const ms = Object.keys(MAT).map(m => { if (!d0) return null; const max = EDITAL.fmt[m] * PESO[m], p = media(d0[m]), K = d0[m][0] + d0[m][1], alvo = Math.max(p, ALVO), nova = chance({ ...d0, [m]: [alvo * K, (1 - alvo) * K] }, x.c1); return { m, max, p, ganho: max * (alvo - p), nova }; }).filter(Boolean).sort((a, b) => b.ganho - a.ganho);
  const s = dominio(), ts = topicos(), cont = {}; ts.forEach(t => { cont[t.m] = (cont[t.m] || 0) + 1; });
  const as = !d0 ? [] : ts.map(t => { let v = 0, ok = 0; for (const [id, a] of Object.entries(s)) if (questao(id)?.r.includes(t.id)) { v += a.v; ok += a.ok; } const p = (ok + 3 * media(d0[t.m])) / (v + 3); return { t, v, ok, vale: EDITAL.fmt[t.m] * PESO[t.m] / cont[t.m] * (1 - p) }; }).sort((a, b) => b.vale - a.vale).slice(0, 8);
  $('#chresto').innerHTML = `<section class="sec"><h2>A disputa em ${x.mun}</h2><dl class="disputa">${[['Inscritos', mil(x.insc)], ['Devem fazer a prova', mil(x.pres)], ['Devem chegar a 30 pontos', mil(x.pres * acima(30))], ['Classificados, no máximo', 2 * x.v], ['Vagas imediatas', x.v], ['Nota de corte estimada', `${C1} de 60`]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>
${vCompara(x)}${d0 ? `<div class="gd largo"><section class="sec"><h2>Onde você ganha mais pontos</h2><p class="mut">Quanto cada matéria renderia se você chegasse a ${ALVO * 100}% de acerto nela.</p>${ms.map(({ m, max, p, ganho, nova }) => `<div class="med m-${m}"><div><strong>${NOME(m)}</strong><span class="num">${ganho >= .5 ? `+${n1(Math.round(ganho), 'ponto', 'pontos')}` : 'No alvo'}</span></div><div class="bar alvo"><i style="width:${Math.round(p * 100)}%"></i><s style="left:${ALVO * 100}%"></s></div><p class="mut peq">Hoje, cerca de ${Math.round(max * p)} de ${max} pontos.${ganho >= .5 ? ` Só com isso, a chance iria para ${pcent(nova)}.` : ''}</p></div>`).join('')}</section>
<section class="sec"><h2>Estude primeiro</h2><p class="mut">Assuntos em ordem de pontos que você ainda pode recuperar.</p><div><button class="b p" data-a="usarguia">Montar meu plano de hoje com isto</button></div><div>${as.map(({ t, v, ok }) => `<div class="linha m-${t.m}" style="grid-template-columns:minmax(0,1fr) auto"><button class="cor" data-a="abrir" data-v="${e(t.id)}"><span class="mat">${e(NOME(t.m))}</span><span class="as">${e(t.a)}</span><span class="mut peq">${v ? `${ok} de ${v} respostas certas` : 'Nenhuma questão respondida ainda'}</span></button><button class="b" data-a="praticar" data-v="${e(t.id)}">Praticar</button></div>`).join('')}</div></section></div>`
    : `<section class="sec"><h2>Em que você deve melhorar</h2><p>${x.tem ? 'Você está testando uma nota. Volte para a sua prova para ver os assuntos que mais rendem pontos.' : 'Estude um assunto até o simulado ou faça uma prova completa. Com as respostas, esta tela mostra as matérias e os assuntos que mais aumentam a sua chance.'}</p>${x.tem ? '<div><button class="b" data-a="minhanota">Voltar para a minha nota</button></div>' : ''}</section>`}`;
}
// Seu acerto em cada matéria contra a média de 2018 e o que a nota de corte pede. Muda a cada simulado entregue.
function vCompara(x) {
  const u = {}, n = {}, k = {}; for (const p of provas()) for (const i of p.qs) u[i] = p.r[i] === 0; for (const i in u) { const m = questao(i)?.m; if (m) { n[m] = (n[m] || 0) + 1; k[m] = (k[m] || 0) + u[i]; } }
  if (!Object.keys(n).length) return ''; const md = C18.media * 100, ct = Math.min(100, x.c1 / 60 * 100), l = provas().filter(p => p.estudo && p.tid).reverse(), pc = p => pct(p.qs.filter(i => p.r[i] === 0).length, p.qs.length);
  return `<section class="sec"><h2>Seu acerto contra a concorrência</h2><p class="mut">Só respostas suas de verdade, a mais recente de cada questão. A linha clara é a média dos candidatos de 2018 em Manaus (${Math.round(md)}%). A escura é o que a nota de corte estimada pede (${Math.round(ct)}%).</p><div class="gd">${[Object.keys(MAT).slice(0, 3), Object.keys(MAT).slice(3)].map(g => `<div class="sec">${g.map(m => { const v = n[m] ? pct(k[m], n[m]) : 0; return `<div class="med m-${m}"><div><strong>${NOME(m)}</strong><span class="num">${n[m] ? `${v}% de ${n[m]}` : 'sem respostas'}</span></div><div class="bar alvo dois"><i style="width:${v}%"></i><s class="md" style="left:${md}%"></s><s style="left:${ct}%"></s></div><p class="mut peq">${!n[m] ? 'Faça um simulado desta matéria para comparar.' : v >= ct ? 'Acima do que o corte pede.' : v >= md ? `Acima da média de 2018. Faltam ${Math.ceil(ct - v)} pontos percentuais para o corte.` : 'Abaixo da média de 2018. É aqui que você mais cresce.'}</p></div>`; }).join('')}</div>`).join('')}</div>
${l.length ? `<h3>Últimos simulados por assunto</h3><div>${l.slice(0, 6).map(p => { const a = deEstudo(p.tid, p.ts).at(-1), t = topico(p.tid), d = a && pc(p) - pc(a); return `<div class="linha m-${t?.m || 'sim'}" style="grid-template-columns:4rem minmax(0,1fr) auto"><strong class="num">${pc(p)}%</strong><div>${e(t?.a || p.tit)}<div class="mut peq">${curta(p.dt)}. ${a ? d > 0 ? `Subiu ${d} pontos percentuais desde a vez anterior.` : d < 0 ? `Caiu ${-d} pontos percentuais desde a vez anterior.` : 'Igual à vez anterior.' : 'Primeira vez neste assunto.'}</div></div>${t ? `<button class="b" data-a="abrir" data-v="${e(t.id)}">Abrir</button>` : ''}</div>`; }).join('')}</div>` : ''}</section>`;
}
function curva(x, C1, C2) {
  const s = $('#curva'), W = s.clientWidth, H = W < 560 ? 230 : 270; if (!W) return;
  const base = H - 26, X = n => 14 + (W - 28) * n / 60, Y = n => base - (base - 62) * Math.exp(-(((n - CURVA.media) / CURVA.dp) ** 2) / 2);
  const area = (a, b) => { let d = `M${X(a)},${base}`; for (let n = a; n < b; n += .5) d += `L${X(n).toFixed(1)},${Y(n).toFixed(1)}`; return d + `L${X(b)},${Y(b).toFixed(1)}L${X(b)},${base}Z`; };
  s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.style.height = H + 'px';
  s.setAttribute('aria-label', `Curva das notas dos concorrentes, com média perto de ${Math.round(CURVA.media)} pontos. Mínimo: 30. Corte dos classificados: ${C2}. Corte das vagas: ${C1}. Sua nota: ${x.nota}.`);
  const vx = Math.min(W - 26, Math.max(26, X(x.nota)));
  s.innerHTML = `<path d="${area(0, 60)}" fill="#4a3d96"/><path d="${area(30, 60)}" fill="#7464d6"/><rect x="${X(C1)}" y="40" width="${W - 14 - X(C1)}" height="${base - 40}" fill="#ffb81c" opacity=".2"/>
<g stroke-width="2.5"><path d="M${X(30)},${base}V${Y(30)}" stroke="#d9d2ff" stroke-dasharray="5 5"/><path d="M${X(C1)},${base}V40" stroke="#ffb81c"/></g>
<g font-size="14.5" fill="#fff"><text x="${X(C1) - 6}" y="32" text-anchor="middle" fill="#ffcf5c" font-weight="700">Corte: ${C1}</text>${[0, 15, 30, 45, 60].map(n => `<text x="${X(n)}" y="${H - 6}" text-anchor="${n ? n === 60 ? 'end' : 'middle' : 'start'}">${n === 30 ? 'mínimo 30' : n}</text>`).join('')}</g>
<path d="M${vx},${base}V${Y(x.nota) - 8}" stroke="#fff" stroke-width="3"/>${fruta(vx, Math.max(76, Y(x.nota) - 22), .62)}`;
}
document.addEventListener('input', ev => { if (ev.target.id === 'chteste') { ui.chTeste = Number(ev.target.value); chSaida(); } });
document.addEventListener('change', ev => {
  const k = ev.target.dataset?.ch, v = ev.target.value; if (!k) return;
  if (k === 'mun') setCfg({ mun: v, insc: 0 }); else if (k === 'insc') setCfg({ insc: Math.max(0, Math.round(Number(v)) || 0) }); else { ui.chNota = v; ui.chTeste = null; }
  desenhar();
});
