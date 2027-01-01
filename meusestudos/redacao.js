// Oficina de redação dos cargos de nível superior: entender o tema, planejar, escrever na folha pautada, revisar e dar nota.
// Os temas, modelos e regras estão em temas.js. Tudo roda no aparelho da pessoa: nada é enviado para correção sem ela mandar.
// Cada redação é um registro em cfg, com o código "red_…", e fica separada por cargo, como o resto do progresso.
const CRITR = [      // Edital 01/2026, item 11.4. O edital não diz quanto vale cada critério: a divisão em 20 pontos é nossa.
  ['a', 'Adequação ao tema', ['Fala de outro assunto', 'Toca no tema só de passagem', 'Trata do assunto, mas esquece parte do tema', 'Trata do tema inteiro, com um trecho solto', 'O texto inteiro responde ao tema']],
  ['b', 'Tipo de texto', ['Não é um texto argumentativo', 'Só conta fatos ou dá informações', 'Tem opinião, mas falta introdução ou conclusão', 'Tem as três partes, com uma delas fraca', 'Introdução com tese, desenvolvimento e conclusão bem claros']],
  ['c', 'Coesão', ['Frases soltas, sem ligação', 'Poucos conectivos ou sempre os mesmos', 'Liga as frases, mas não os parágrafos', 'Boa ligação, com uma ou outra repetição', 'Frases e parágrafos bem ligados, sem repetição']],
  ['d', 'Argumentos', ['Não há argumentos', 'Só opinião, sem explicação', 'Argumentos comuns, pouco explicados', 'Argumentos explicados, um deles sem exemplo', 'Argumentos explicados, com exemplo ou repertório que ajuda']],
  ['e', 'Norma-padrão', ['Erros que impedem a leitura', 'Muitos erros em quase todo parágrafo', 'Vários erros de tipos diferentes', 'Poucos erros', 'Praticamente sem erros']],
];
const ZEROS = ['Fugir do tema', 'Não escrever um texto dissertativo-argumentativo em prosa', 'Letra ilegível, desenhos, palavras soltas ou versos', 'Assinar ou deixar qualquer sinal que identifique você', 'Escrever a lápis ou fora do espaço da folha'];
const POR_LINHA = 62;      // letras por linha, com letra de mão de tamanho médio
const ETR = [['Entender', 'Ache o que o tema pede'], ['Planejar', 'Decida antes de escrever'], ['Escrever', 'Com folha e tempo'], ['Revisar', 'Encontre e corrija']];
const atual = () => CARGOS['seduc-am'][CARGO]?.g === 'ap', temasR = () => atual() ? TEMASA : TEMASR;      // o edital pede atualidade aos cargos de Apoio e educação aos de magistério
const temaDe = id => TEMASR.find(t => t.id === id) || TEMASA.find(t => t.id === id), redacoes = () => Object.keys(S.cfg).filter(k => k.startsWith('red_')).map(k => ({ ...S.cfg[k], id: k })).sort((a, b) => b.ts - a.ts);
const tituloRed = r => temaDe(r.tema)?.t || r.tl || 'Tema livre';
let rd = null, tRd = 0, rdMarca = 'er', rdMsg = '', tqRd = null, tRel = 0;      // redação aberta, gravação adiada, marca escolhida na revisão, aquecimento, relógio

// ───────── contas simples sobre o texto ─────────
const semAc = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const paragrafos = t => t.split(/\n+/).map(p => p.trim()).filter(Boolean);
const frasesDe = p => p.match(/[^.!?]+[.!?]*/g)?.map(f => f.trim()).filter(Boolean) || [];
const contarPal = t => (t.match(/[\p{L}\d]+(?:-[\p{L}\d]+)*/gu) || []).length;
// Quebra o texto como na folha: parágrafo com recuo e palavra inteira na linha.
function linhasFolha(t) {
  const l = [];
  for (const p of paragrafos(t)) { let a = '    ', novo = true; for (const w of p.split(/\s+/)) { if (!novo && a.length + 1 + w.length > POR_LINHA) { l.push(a); a = w; } else a += (novo || !a ? '' : ' ') + w; novo = false; } l.push(a); }
  return l;
}
// \b do JavaScript não entende letra com acento. Aqui, a borda da palavra vale para o português.
const BORDA = '(?:(?<=[\\p{L}\\d])(?![\\p{L}\\d])|(?<![\\p{L}\\d])(?=[\\p{L}\\d]))';
const REGRAS_U = REGRAS_RED.map(([r, x, s, n]) => [new RegExp(r.source.replaceAll('\\b', BORDA), r.flags.includes('u') ? r.flags : r.flags + 'u'), x, s, n]);
const CON_U = Object.entries(CONECTIVOS).map(([f, l]) => [f, new RegExp(BORDA + '(?:' + [...l].sort((a, b) => b.length - a.length).join('|') + ')' + BORDA, 'giu')]);
const COMUNS = new Set('para como mais mas pela pelo pelos pelas este esta esse essa isso isto aquele aquela eles elas quando onde sobre entre ainda tambem assim cada seus suas sua seu porque pois sem com dos das nos nas aos uma uns umas que nao ser sao foi era pode podem deve devem ter tem estar esta estao muito muitos muita muitas outro outra outros outras mesmo mesma todo toda todos todas alem disso forma parte vez vezes fazer sendo ate apos desde durante contra apenas bem qual quais quem cujo cuja'.split(' '));
const raiz = w => w.replace(/(oes|aes|ais|eis|ns|es|s)$/, '');
const achou = (lista, texto) => { const x = ' ' + semAc(texto) + ' '; return lista.some(k => x.includes(k[0] === ' ' ? k : k.length < 4 ? ' ' + k : k)); };
function analisarRed(txt, tm, max = 30) {
  const ps = paragrafos(txt), fr = ps.flatMap(frasesDe), pal = contarPal(txt), lin = linhasFolha(txt).length, marcas = { er: [], co: [], rp: [], lo: [] };
  for (const [r, x, s, n] of REGRAS_U) for (const m of txt.matchAll(r)) marcas.er.push([m.index, m.index + Math.max(1, m[0].length), x + ' ' + s, n]);
  const con = {};
  for (const [f, r] of CON_U) for (const m of txt.matchAll(r)) if (!(f === 'Condição' && m[0].length < 3) && !marcas.co.some(c => m.index < c[1] && m.index + m[0].length > c[0])) { marcas.co.push([m.index, m.index + m[0].length, `“${m[0]}” serve para: ${f.toLowerCase()}.`]); (con[f] ||= []).push(m[0].toLowerCase()); }
  const cont = {}; for (const m of txt.matchAll(/\p{L}{4,}/gu)) { const w = semAc(m[0]); if (!COMUNS.has(w)) (cont[raiz(w)] ||= []).push([m.index, m.index + m[0].length, m[0].toLowerCase()]); }
  const lim = Math.max(4, Math.round(pal / 55)), rep = Object.values(cont).filter(l => l.length >= lim).sort((a, b) => b.length - a.length).slice(0, 5);
  for (const l of rep) { const w = l[0][2], tr = TROCAS[semAc(w)]; for (const [a, b] of l) marcas.rp.push([a, b, `“${w}” aparece ${l.length} vezes.${tr ? ` Você pode variar com: ${tr}.` : ' Troque por um sinônimo ou por “ele”, “ela”, “isso”.'}`]); }
  let pos = 0; for (const f of fr) { const i = txt.indexOf(f, pos); if (i < 0) continue; pos = i + f.length; const n = contarPal(f); if (n > 38) marcas.lo.push([i, pos, `Frase com ${n} palavras. Quem lê se perde. Divida em duas.`]); }
  for (const k in marcas) marcas[k].sort((a, b) => a[0] - b[0]);
  const nCon = Object.values(con).flat(), varCon = new Set(nCon).size, grupos = tm?.ch || [], toca = grupos.map(g => achou(g, txt)), foraT = grupos.length ? ps.map((p, i) => [i + 1, grupos.some(g => achou(g, p))]).filter(x => !x[1]).map(x => x[0]) : [];
  const ini = ps[0] || '', fim = ps.at(-1) || '', posicao = /(dev[ea]|precis|necess|cabe |depende|exig|nao basta|so (?:acontece|se realiza|faz)|fundamental|essencial|urgente|no entanto|porem|contudo|mas )/.test(semAc(frasesDe(ini).slice(-2).join(' '))), fecha = CON_U.find(c => c[0] === 'Concluir')[1]; fecha.lastIndex = 0;
  const conclui = ps.length > 1 && (fecha.test(fim.slice(0, 90)) || /^(assim|dessa forma|desse modo|por isso|para isso)/.test(semAc(fim))); fecha.lastIndex = 0;
  const liga = ps.slice(1).filter(p => CON_U.some(c => { c[1].lastIndex = 0; const ok = c[1].test(p.slice(0, 70)); c[1].lastIndex = 0; return ok; })).length;
  const nome = meuNome().trim(), ident = [/\b(meu nome [ée]|me chamo|assinado|assinatura)\b/i.test(txt) && 'O texto parece trazer seu nome.', nome.length > 3 && semAc(txt).includes(semAc(nome)) && 'Seu nome aparece no texto.', /\b(escola (?:estadual|municipal) [A-ZÀ-Ú]|sou professora? d[aeo] [A-ZÀ-Ú]|trabalho n[ao] escola [A-ZÀ-Ú])/.test(txt) && 'Citar a escola em que você trabalha pode ser visto como identificação.'].filter(Boolean);
  const lista = txt.split('\n').filter(l => /^\s*(?:[-•*]|\d+[.)])\s/.test(l)).length >= 2, curtas = ps.length > 6 && lin / ps.length < 2.2;
  const exemplo = /\b(por exemplo|como quando|é o caso|a exemplo)/i.test(txt), repert = (tm?.rep || []).filter(r => achou([semAc(r[0]).replace(/^lei n[ºo°]? ?/, '').split(',')[0].split('/')[0]], txt)).length || /\b(lei|constituição|freire|vygotsky|piaget|bncc|base nacional|ldb|estatuto|decreto|pesquis|censo)\b/i.test(txt);
  return { ps, fr, pal, lin, max, marcas, con, nCon: nCon.length, varCon, toca, foraT, posicao, conclui, liga, ident, lista: lista || curtas, exemplo, repert, rep: rep.map(l => [l[0][2], l.length]), erros: marcas.er.filter(m => m[3] !== 'leve').length };
}
// Sugestão por critério, de 0 a 4. A máquina conta sinais, mas não julga a qualidade: por isso nunca sugere o nível mais alto nem o mais baixo de argumentos.
function sinaisRed(a, tm) {
  if (a.pal < 40) return null; const t = a.toca.filter(Boolean).length, n = a.toca.length, cem = a.erros / Math.max(1, a.pal) * 100, lim = v => Math.max(0, Math.min(3, v)), falta = tm?.ch ? tm.ch.filter((_, i) => !a.toca[i]).map(g => g[0].trim()) : [];
  return {
    a: !n ? [2, ['Tema livre: confira se todo parágrafo responde ao que você se propôs.']] : [lim(t === n ? (a.foraT.length ? 2 : 3) : t >= n - 1 ? 2 : t >= n / 2 ? 1 : 0), [t === n ? 'O texto toca em todas as ideias do tema.' : `O texto toca em ${t} das ${n} ideias do tema.`, ...(a.foraT.length ? [`${a.foraT.length === 1 ? `O ${a.foraT[0]}º parágrafo não traz` : `Os parágrafos ${juntar(a.foraT.map(x => x + 'º'))} não trazem`} nenhuma palavra do tema. Veja se não ${a.foraT.length === 1 ? 'fugiu' : 'fugiram'}.`] : [])]],
    b: [lim((a.ps.length >= 3 ? 1 : 0) + (a.posicao ? 1 : 0) + (a.conclui ? 1 : 0) + (a.ps.length >= 4 && a.ps.length <= 5 ? 1 : 0) - (a.lista ? 2 : 0)), [`${n1(a.ps.length, 'parágrafo', 'parágrafos')}. O mais comum é usar quatro ou cinco.`, a.posicao ? 'A introdução parece tomar uma posição.' : 'Não achei uma posição clara no fim da introdução. Escreva a sua tese ali.', a.conclui ? 'O último parágrafo se anuncia como conclusão.' : 'O último parágrafo não parece uma conclusão. Tente começar com “Portanto” ou “Diante disso”.', ...(a.lista ? ['O texto parece uma lista. O edital pede prosa.'] : [])]],
    c: [lim((a.varCon >= 8 ? 2 : a.varCon >= 4 ? 1 : 0) + (a.ps.length > 1 && a.liga >= a.ps.length - 2 ? 1 : 0) + (a.rep.length ? 0 : 1)), [`${n1(a.varCon, 'conectivo diferente', 'conectivos diferentes')} no texto.`, a.ps.length > 1 ? `${a.liga} de ${n1(a.ps.length - 1, 'parágrafo começa', 'parágrafos começam')} com ligação ao anterior.` : 'Com um parágrafo só, não há o que ligar.', ...(a.rep.length ? [`Repetições: ${a.rep.slice(0, 3).map(([w, k]) => `“${w}” ${k} vezes`).join(', ')}.`] : ['Sem repetição que canse.'])]],
    d: [Math.max(1, lim(1 + (a.exemplo ? 1 : 0) + (a.repert ? 1 : 0))), [a.repert ? 'Há repertório: lei, autor ou documento.' : 'Não achei lei, autor nem dado. Um repertório bem usado dá força.', a.exemplo ? 'Há exemplo anunciado.' : 'Não achei exemplo anunciado. Mostre uma situação ' + (atual() ? 'real, do Brasil ou do Amazonas.' : 'de sala de aula.'), 'Se o argumento convence, só quem lê pode dizer.']],
    e: [lim(cem < .4 ? 3 : cem < 1.3 ? 2 : cem < 3 ? 1 : 0), [a.erros ? `${n1(a.erros, 'possível problema', 'possíveis problemas')} para conferir.` : 'Nenhum problema da nossa lista. Ela é curta e não pega tudo.', ...(a.marcas.lo.length ? [`${n1(a.marcas.lo.length, 'frase muito longa', 'frases muito longas')}.`] : [])]],
  };
}

// ───────── gravação ─────────
const NOVA_RED = (tema, extra) => ({ ts: Date.now(), dt: hoje(), tema, et: 0, max: S.cfg.redcfg?.max || 30, seg: 0, txt: '', pl: {}, gd: {}, ...extra });
function guardarRd(ja) { if (!rd) return; clearTimeout(tRd); const f = () => { const { id, ...v } = rd; tRd = 0; if (S.cfg[id] !== undefined) salvar('cfg', id, { ...v, txt: v.txt.slice(0, 12000) }); const s = $('#rdsalvo'); if (s) s.textContent = 'Salvo'; }; if (ja) f(); else { const s = $('#rdsalvo'); if (s) s.textContent = 'Salvando…'; tRd = setTimeout(f, 1200); } }
function mudarRd(o, ja = true) { Object.assign(rd, o); guardarRd(ja); }
function relogioRd(liga) { clearInterval(tRel); tRel = 0; if (!rd) return; if (liga) { let u = Date.now(); tRel = setInterval(() => { const h = Date.now(); if (!rd || vista !== 'redacao' || rd.et !== 2 || !$('#rdtempo')) { clearInterval(tRel); tRel = 0; return guardarRd(true); } if (!document.hidden) rd.seg += Math.min(5, (h - u) / 1000); u = h; pintarTempo(); if (Math.floor(rd.seg) % 30 === 0) guardarRd(true); }, 1000); } const b = $('[data-a=rdrelogio]'); if (b) b.textContent = liga ? 'Pausar' : rd.seg ? 'Continuar' : 'Ligar'; }
const FASES = [[10, 'Entenda o tema e planeje'], [45, 'Escreva'], [60, 'Revise e passe a limpo']];
function pintarTempo() { const t = $('#rdtempo'); if (!t) return; const m = rd.seg / 60, f = FASES.find(x => m < x[0]); t.textContent = rel(Math.round(rd.seg)); $('#rdfase').textContent = f ? `${f[1]}, até ${f[0]} min` : 'Passou de 1 hora. Na prova, feche agora.'; $('#rdbar').style.width = Math.min(100, m / 60 * 100) + '%'; }
addEventListener('pagehide', () => { if (tRd) guardarRd(true); });

// ───────── desenho ─────────
const lapis = `<g stroke-linejoin="round"><path d="M12 92 88 16l16 16L28 108 6 114z" fill="#ffc63a"/><path d="M88 16l8-8a9 9 0 0 1 13 0l3 3a9 9 0 0 1 0 13l-8 8z" fill="#dc2b2b"/><path d="M12 92 6 114l22-6z" fill="#ffe9c2"/><path d="M9 104l-3 10 10-3z" fill="#1c1447"/></g>`;
// A folha e o guaraná: as linhas se escrevem conforme a pessoa avança.
const cenaRed = () => `<svg class="cenar" viewBox="0 0 300 220" aria-hidden="true" data-marca><g transform="rotate(-5 120 110)"><rect x="34" y="16" width="160" height="196" rx="8" fill="#fffef8"/><g stroke="#9fc4b4" stroke-width="2">${[52, 74, 96, 118, 140, 162, 184].map(y => `<path d="M50 ${y}H178"/>`).join('')}</g><path d="M60 16V212" stroke="#e9a0a0" stroke-width="2"/><g class="tinta" fill="none" stroke="#1c1447" stroke-width="4" stroke-linecap="round"><path pathLength="1" d="M78 48q6-9 12 0t12 0 12 0 12 0 12 0 12 0 12 0"/><path pathLength="1" d="M66 70q6-9 12 0t12 0 12 0 12 0 12 0 12 0 12 0 12 0"/><path pathLength="1" d="M66 92q6-9 12 0t12 0 12 0 12 0 12 0"/><path pathLength="1" d="M78 114q6-9 12 0t12 0 12 0 12 0 12 0 12 0"/></g></g>${fruta(226, 150, 2)}<g class="lapisr" transform="translate(150 56) scale(.72)">${lapis}</g></svg>`;
const fruteR = (n, on) => `<svg viewBox="0 0 64 64" aria-hidden="true">${on ? fruta(32, 34, 1.05) : '<circle cx="32" cy="34" r="24" fill="var(--broto)"/>'}</svg>`;
const notaRed = r => r.nt ? Object.values(r.nt).reduce((x, y) => x + y, 0) : null;
function ondeParou(r) { return r.nt ? `${notaRed(r)} de 100` : ['Entendendo o tema', 'No plano', 'Escrevendo', 'Na revisão'][r.et] || 'Começada'; }
function temaDaSemana() { const T = temasR(), f = new Set(redacoes().map(r => r.tema)), l = T.filter(t => !f.has(t.id)), n = Math.floor(entre('2027-01-04', segunda(hoje())) / 7); return (l.length ? l : T)[((n % (l.length || T.length)) + (l.length || T.length)) % (l.length || T.length)]; }
function vRedacao() {
  if (rd && !S.cfg[rd.id]) rd = null;
  if (rd) return `<div class="pg oficina">${[vEntender, vPlanejar, vEscrever, vRevisar][rd.et]()}</div>`.replace('<!--et-->', trilhoR());
  if (ui.redAba === 'modelos') return vModelos(); if (ui.redAba === 'treino') return vAquecer();
  const rs = redacoes(), ab = rs.find(r => !r.nt && r.et < 4), s = temaDaSemana(), gs = [...new Set(temasR().map(t => t.g))], feitos = new Map(rs.map(r => [r.tema, r]).reverse()), notas = rs.filter(r => r.nt).reverse();
  return `<div class="pg oficina"><section class="lousa"><div><h1>Redação</h1><p>Vale 100 pontos, e quem faz menos de 50 está fora. Aqui você aprende a planejar, escreve em uma folha pautada, como na prova, e descobre o que melhorar.</p>
${ab ? `<div class="gizr"><span>Continue de onde parou</span><b>${e(tituloRed(ab))}</b><div class="lb"><button class="b p" data-a="rdabrir" data-v="${e(ab.id)}">Continuar</button><span>${ondeParou(ab)}</span></div></div>` : `<div class="gizr"><span>Tema da semana</span><b>${e(s.t)}</b><div class="lb"><button class="b p" data-a="rdnova" data-v="${s.id}">Escrever sobre este tema</button></div></div>`}</div>${cenaRed()}</section>
<div class="portasr"><button data-a="rdaba" data-v="modelos"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 6h32v36H8z" fill="#fffef8"/><path d="M14 14h12" stroke="#dc2b2b"/><path d="M14 21h20" stroke="#4432d3"/><path d="M14 28h20" stroke="#0f7a4c"/><path d="M14 35h14" stroke="#c98a00"/></svg><b>Ver como se faz</b><span>Três modelos com cada parte explicada</span></button><button data-a="rdaba" data-v="treino"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19" fill="#ffc63a"/><path d="M24 12v13l8 5" stroke="#1c1447"/></svg><b>Aquecer em 2 minutos</b><span>Cinco perguntas rápidas de escrita</span></button><button data-a="rdfolha"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 6h28v36H10z" fill="#fffef8"/><path d="M15 15h18M15 22h18M15 29h18M15 36h18" stroke="#17905c" stroke-width="2"/></svg><b>Imprimir folha pautada</b><span>Para treinar à mão, com caneta preta</span></button></div>
${notas.length ? evolucaoR(notas) : ''}
<section class="sec"><div class="topo"><h2>Escolha um tema</h2><button class="b" data-a="rdlivre">Usar outro tema</button></div><p class="mut">${atual() ? 'O edital diz que, no seu cargo, o tema será ligado à atualidade.' : 'O edital diz que o tema será ligado à prática pedagógica ou aos desafios da educação.'} Estes ${temasR().length} foram criados para treino.</p>
<div class="chips" role="group" aria-label="Grupo de temas">${['', ...gs].map(g => `<button data-a="rdgrupo" data-v="${e(g)}" aria-pressed="${(ui.redg || '') === g}">${g || 'Todos'}</button>`).join('')}</div>
<ul class="temasr">${temasR().filter(t => !gs.includes(ui.redg) || t.g === ui.redg).map(t => { const f = feitos.get(t.id); return `<li><button data-a="${f && !f.nt ? 'rdabrir' : 'rdnova'}" data-v="${f && !f.nt ? e(f.id) : t.id}"><span class="mut peq">${t.g}</span><b>${e(t.t)}</b><span class="peq ${f ? 'fz' : 'mut'}">${f ? ondeParou(f) : e(t.q)}</span></button></li>`; }).join('')}</ul></section>
${rs.length ? `<section class="sec"><h2>Suas redações</h2><div>${rs.slice(0, 40).map(r => `<div class="linha redl"><strong class="num">${r.nt ? notaRed(r) : '…'}</strong><button class="cor" data-a="rdabrir" data-v="${e(r.id)}"><span class="as">${e(tituloRed(r))}</span><span class="mut peq">${cap(fmt(r.dt, { day: 'numeric', month: 'long' }))}. ${r.nt ? `${n1(linhasFolha(r.txt).length, 'linha', 'linhas')}, ${hm(Math.max(1, r.seg / 60))}${r.v > 1 ? `. ${r.v}ª versão` : ''}` : ondeParou(r)}</span></button><button class="b t" data-a="rdapagar" data-v="${e(r.id)}" aria-label="Apagar redação: ${e(tituloRed(r))}">Apagar</button></div>`).join('')}</div></section>` : ''}
<section class="sec zerosr"><h2>O que zera a redação</h2><ul>${ZEROS.map(z => `<li>${z}</li>`).join('')}</ul><p class="mut">Só são corrigidas as redações de quem passou na prova objetiva e ficou entre os mais bem colocados, até 6 por vaga. A nota da redação elimina, mas não soma na nota final.</p></section>
<p class="mut peq">Regras do Edital 01/2026, item 11. O edital não diz quantas linhas a folha terá nem quanto vale cada critério. Usamos ${S.cfg.redcfg?.max || 30} linhas e 20 pontos por critério, para treinar.</p></div>`;
}
function evolucaoR(l) {
  const n = l.slice(-8), W = 320, H = 130, x = i => n.length === 1 ? 190 : 92 + i * (W - 112) / (n.length - 1), y = v => 112 - v * .96, md = CRITR.map(([k, t]) => [t, soma(n, r => r.nt[k] || 0) / n.length]).sort((a, b) => a[1] - b[1]);
  return `<section class="sec evolr"><h2>Sua evolução</h2><div><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Notas: ${n.map(notaRed).join(', ')}. O mínimo é 50."><path d="M76 ${y(50)}H${W}" stroke="var(--no)" stroke-width="2" stroke-dasharray="5 5"/><text x="0" y="${y(50) + 4}" fill="var(--ink2)" font-size="12">Mínimo: 50</text>${n.length > 1 ? `<path d="M${n.map((r, i) => `${x(i)} ${y(notaRed(r))}`).join('L')}" fill="none" stroke="var(--cipo)" stroke-width="4" stroke-linejoin="round"/>` : ''}${n.map((r, i) => `<circle cx="${x(i)}" cy="${y(notaRed(r))}" r="7" fill="#dc2b2b"/><text x="${x(i)}" y="${y(notaRed(r)) - 12}" text-anchor="middle" fill="var(--ink)" font-size="14" font-weight="700">${notaRed(r)}</text>`).join('')}</svg>
<div><p>O que mais puxa sua nota para baixo é <b>${md[0][0].toLowerCase()}</b>.</p>${md.map(([t, v]) => `<div class="med"><div><span>${t}</span><strong class="num">${Math.round(v)} de 20</strong></div><div class="bar"><i style="width:${v * 5}%"></i></div></div>`).join('')}</div></div></section>`;
}
const trilhoR = () => `<div class="rdtopo"><button class="b" data-a="rdsair">Todas as redações</button><span class="mut peq" id="rdsalvo" role="status">Salvo</span></div><ol class="trilhor" aria-label="Etapas da redação">${ETR.map(([t, s], i) => `<li class="${i === rd.et ? 'at' : i < rd.et ? 'foi' : ''}"><button data-a="rdet" data-v="${i}" ${i === rd.et ? 'aria-current="step"' : ''}>${fruteR(i, i <= rd.et)}<span><b>${t}</b><small>${s}</small></span></button></li>`).join('')}</ol><h1 class="temar">${e(tituloRed(rd))}</h1>`;

// 1. Entender: achar as palavras que mandam no tema, virar o tema em pergunta e escolher o repertório.
function vEntender() {
  const t = temaDe(rd.tema), pal = tituloRed(rd).split(' '), certa = w => t.ch.some(g => achou(g, w.replace(/[^\p{L}-]/gu, ''))) && semAc(w).length > 2, m = new Set(rd.mk || []), conf = rd.cf;
  if (!t) return `<!--et--><section class="sec"><h2>Seu tema</h2><p>Antes de planejar, responda para você mesmo: o que este tema pergunta? Quem ele envolve? Onde ele aparece na vida real?</p><div class="lb"><button class="b p" data-a="rdet" data-v="1">Ir para o plano</button></div></section>`;
  const hits = pal.map((w, i) => certa(w) ? i : -1).filter(i => i >= 0), perdeu = hits.filter(i => !m.has(i));
  return `<!--et--><section class="sec"><p class="apoior">${e(t.p)}</p></section>
<section class="sec"><h2>Toque nas palavras que mandam no tema</h2><p class="mut">Se o texto esquecer uma delas, você pode perder pontos em adequação ao tema.</p><div class="palr" role="group" aria-label="Palavras do tema">${pal.map((w, i) => `<button data-a="rdpal" data-v="${i}" aria-pressed="${m.has(i)}" class="${conf ? (certa(w) ? 'sim' : m.has(i) ? 'nao' : '') : ''}">${e(w)}</button>`).join(' ')}</div>
<div class="lb"><button class="b ${conf ? '' : 'p'}" data-a="rdconf" ${m.size ? '' : 'disabled'}>Conferir</button>${conf ? `<p role="status">${perdeu.length ? `Faltou marcar: ${perdeu.map(i => `<b>${e(pal[i].replace(/[,.:?]$/, ''))}</b>`).join(', ')}.` : '<b>Isso mesmo.</b> Todas precisam aparecer no texto, com essas palavras ou com sinônimos.'}</p>` : ''}</div></section>
<section class="sec pergr"><h2>Agora vire o tema em pergunta</h2><p class="granr">${e(t.q)}</p><p>A sua resposta, em uma frase, é a tese.</p><label>Minha resposta<textarea data-rd="tese" rows="2" placeholder="Escreva como você falaria">${e(rd.pl.tese || '')}</textarea></label></section>
<section class="sec"><h2>Escolha o que vai usar</h2><p class="mut">Guarde uma ou duas opções. Elas aparecem no plano.</p><div class="repr">${t.rep.map(([a, b, tid], i) => `<div class="${rd.gd[i] ? 'tem' : ''}"><b>${e(a)}</b><p>${e(b)}</p><div class="lb"><button class="b" data-a="rdguarda" data-v="${i}" aria-pressed="${!!rd.gd[i]}">${rd.gd[i] ? 'Guardado' : 'Guardar'}</button>${tid && topico(tid) && RESUMOS[tid] ? `<button class="b t" data-a="ler" data-v="res:${tid}">Ler o resumo</button>` : ''}</div></div>`).join('')}</div>
<p class="cuir"><b>Cuidado.</b> ${e(t.cui)}</p><div class="lb"><button class="b p" data-a="rdet" data-v="1">Ir para o plano</button></div></section>`;
}
// 2. Planejar: cinco espaços curtos. Cada um preenchido abre um guaraná.
const CAMPOSR = [['tese', 'Sua tese', 'O que você defende, em uma frase.'], ['a1', 'Primeiro argumento', 'Um motivo que sustenta a tese.'], ['p1', 'Como você prova', 'Explique e dê um exemplo.'], ['a2', 'Segundo argumento', 'Outro motivo, diferente do primeiro.'], ['p2', 'Como você prova', 'Use uma lei, um autor ou uma situação.'], ['con', 'Como termina', 'Retome a tese e aponte um caminho possível.']];
const cipoR = () => `<svg class="cipor" viewBox="0 0 420 92" role="img" aria-label="${CAMPOSR.filter(c => rd.pl[c[0]]?.trim()).length} de 6 partes do plano preenchidas"><path d="M0 40C60 4 110 66 175 36S300 14 420 44" fill="none" stroke="var(--cipo)" stroke-width="5"/>${CAMPOSR.map(([k], i) => { const x = 36 + i * 69, y = [46, 50, 58, 46, 44, 48][i]; return rd.pl[k]?.trim() ? fruta(x, y, .86) : `<circle cx="${x}" cy="${y}" r="15" fill="var(--broto)"/>`; }).join('')}</svg>`;
function vPlanejar() {
  const t = temaDe(rd.tema), g = t ? t.rep.filter((_, i) => rd.gd[i]) : [];
  return `<!--et--><div class="planor"><section class="sec"><div class="topo"><h2>Seu plano</h2><p class="mut">Cinco minutos aqui poupam vinte depois.</p></div><div id="rdcipo">${cipoR()}</div>
${CAMPOSR.map(([k, r, d]) => `<div class="campor ${k[0] === 'p' ? 'filho' : ''}"><label><b>${r}</b><span class="mut">${d}</span><textarea data-rd="${k}" rows="2">${e(rd.pl[k] || '')}</textarea></label>${COMECOS[k] ? `<div class="chipsi" role="group" aria-label="Começos de frase">${COMECOS[k].map(c => `<button type="button" data-a="rdcomeco" data-v="${k}|${e(c)}">${e(c.trim())}</button>`).join('')}</div>` : ''}</div>`).join('')}
<div class="lb"><button class="b p" data-a="rdrasc">Começar a escrever</button></div></section>
<aside class="sec">${g.length ? `<h3>Você guardou</h3>${g.map(([a, b]) => `<p class="guar"><b>${e(a)}.</b> ${e(b)}</p>`).join('')}` : ''}${t ? `<details class="fontes"><summary>Sem ideias? Veja caminhos</summary><ul class="simplesl">${t.arg.map(a => `<li>${e(a)}</li>`).join('')}</ul><p class="mut peq">Use como ponto de partida e escreva com as suas palavras.</p></details>` : ''}<h3>Como dividir a folha</h3><ul class="divr"><li style="--n:5"><b>5 a 6 linhas</b> Introdução com a tese</li><li style="--n:8"><b>7 a 8 linhas</b> Primeiro argumento</li><li style="--n:8"><b>7 a 8 linhas</b> Segundo argumento</li><li style="--n:5"><b>5 a 6 linhas</b> Conclusão</li></ul></aside></div>`;
}
// 3. Escrever: folha pautada, com o plano, o tempo e os conectivos ao lado.
function vEscrever() {
  const g = temaDe(rd.tema)?.rep.filter((_, i) => rd.gd[i]) || [], pl = CAMPOSR.filter(c => rd.pl[c[0]]?.trim());
  return `<!--et--><div class="escrevr"><section><div class="papel"><textarea id="rdt" aria-label="Sua redação" data-v="${e(rd.id)}" spellcheck="true" lang="pt-BR" autocapitalize="sentences" placeholder="Comece pela introdução. Deixe uma linha entre um parágrafo e outro.">${e(rd.txt)}</textarea></div>
<div class="contar" id="rdconta" role="status"></div><div class="lb"><button class="b p" data-a="rdet" data-v="3">Revisar</button><button class="b" data-a="rdver">Ver na folha da prova</button></div></section>
<aside><div class="tempor"><div class="topo"><b id="rdtempo" role="timer">0:00</b><button class="b" data-a="rdrelogio">${tRel ? 'Pausar' : rd.seg ? 'Continuar' : 'Ligar'}</button></div><div class="bar"><i id="rdbar"></i></div><span id="rdfase"></span></div>
<details class="dobra" ${matchMedia('(min-width:1001px)').matches ? 'open' : ''}><summary>Parágrafos</summary><div id="rdpars"></div></details>
${pl.length || g.length ? `<details class="dobra" ${matchMedia('(min-width:1001px)').matches ? 'open' : ''}><summary>Meu plano</summary>${pl.map(([k, r]) => `<p><b>${r}.</b> ${e(rd.pl[k])}</p>`).join('')}${g.map(([a, b]) => `<p><b>${e(a)}.</b> ${e(b)}</p>`).join('')}</details>` : ''}
<details class="dobra"><summary>Conectivos</summary><p class="mut peq">Toque para colocar onde está o cursor.</p>${Object.entries(CONECTIVOS).filter(([f]) => f !== 'Condição').map(([f, l]) => `<div class="conr"><b>${f}</b><div class="chipsi">${l.filter(c => c !== 'nem' && c !== 'mas também').slice(0, 7).map(c => `<button type="button" data-a="rdcon" data-v="${e(c)}">${e(c)}</button>`).join('')}</div></div>`).join('')}</details></aside></div>`;
}
function pintarConta() {
  const el = $('#rdconta'); if (!el || !rd) return; const ps = paragrafos(rd.txt), n = linhasFolha(rd.txt).length, lin = ps.map(p => linhasFolha(p).length), sobra = rd.max - n;
  el.innerHTML = `<div class="bar ${n > rd.max ? 'passou' : ''}"><i style="width:${Math.min(100, n / rd.max * 100)}%"></i></div><p><b>${n1(n, 'linha', 'linhas')}</b> de ${rd.max}, ${n1(contarPal(rd.txt), 'palavra', 'palavras')}. ${!n ? '' : sobra < 0 ? `<b class="err">Passou ${n1(-sobra, 'linha', 'linhas')}. O que fica fora da folha não é corrigido.</b>` : n < rd.max * .65 ? 'Ainda está curto.' : 'Bom tamanho.'}</p>`;
  const NOMES = i => i === 0 ? 'Introdução' : i === ps.length - 1 && ps.length > 2 ? 'Conclusão' : `Argumento ${i}`;
  $('#rdpars').innerHTML = ps.length ? ps.map((p, i) => { const m = Math.max(...frasesDe(p).map(contarPal), 0), ideal = i === 0 || (i === ps.length - 1 && ps.length > 2) ? [3, 7] : [5, 10], dica = lin[i] < ideal[0] ? 'pode crescer' : lin[i] > ideal[1] ? 'divida ou corte' : m > 38 ? 'tem frase longa demais' : 'bom tamanho'; return `<div class="parr"><span><b>${NOMES(i)}</b> ${n1(lin[i], 'linha', 'linhas')}, ${dica}</span><i style="--n:${Math.min(12, lin[i])}" class="${dica === 'bom tamanho' ? 'bom' : ''}"></i></div>`; }).join('') : '<p class="mut">Os parágrafos aparecem aqui conforme você escreve.</p>';
}
// A folha da prova, com linhas numeradas e tinta preta. É a mesma em todos os temas.
function folhaR(txt, max, tit = '') {
  if (txt !== null && !document.getElementById('fonte-mao')) document.head.insertAdjacentHTML('beforeend', '<link id="fonte-mao" rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Patrick+Hand&display=swap">');
  if (txt) { const mao = () => document.fonts.load('20px "Patrick Hand"', 'aã').then(f => f.length && $('.folhap')?.classList.add('mao'), () => {}); $('#fonte-mao').addEventListener('load', mao); mao(); }      // sem internet, a folha usa a letra comum
  const l = txt ? linhasFolha(txt) : [], n = Math.max(max, l.length);
  return `<div class="folhap" style="--n:${n}"><div class="cabp"><b>Folha para a redação</b><span>${tit ? e(tit) : 'Tema:'}</span></div><ol>${Array.from({ length: n }, (_, i) => `<li class="${i >= max ? 'fora' : ''}"><span>${(l[i] || '').startsWith('    ') ? `<i></i>${e(l[i].trim())}` : e(l[i] || '')}</span></li>`).join('')}</ol><div class="cabp"><span>Não assine nem deixe marca que identifique você.</span></div></div>`;
}
// 4. Revisar: o texto com marcas, os sinais por critério e a nota.
const TIPOSR = { er: ['Para conferir', 'Pode ser erro. Toque para ver o motivo.'], rp: ['Repetições', 'Palavras que aparecem muito.'], lo: ['Frases longas', 'Mais de 38 palavras.'], co: ['Conectivos', 'O que liga as ideias.'] };
function marcado(txt, ms) { let h = '', p = 0; ms.forEach((m, i) => { if (m[0] < p) return; h += e(txt.slice(p, m[0])) + `<span role="button" tabindex="0" class="mr" data-a="rdmsg" data-v="${i}">${e(txt.slice(m[0], m[1])) || ' '}</span>`; p = m[1]; }); return h + e(txt.slice(p)); }
function vRevisar() {
  const t = temaDe(rd.tema), a = analisarRed(rd.txt, t, rd.max), s = sinaisRed(a, t), ms = a.marcas[rdMarca], total = notaRed(rd), riscos = [...a.ident, ...(a.lista ? ['O texto parece uma lista. O edital pede prosa.'] : []), ...(s && t && a.toca.filter(Boolean).length < a.toca.length / 2 ? ['O texto quase não fala do tema. Fugir do tema zera.'] : []), ...(a.lin > rd.max ? ['O texto passou do fim da folha.'] : [])];
  if (a.pal < 40) return `<!--et--><section class="sec"><h2>Escreva um pouco mais</h2><p>A revisão começa a ajudar a partir de 40 palavras. Por enquanto, o texto tem ${a.pal}.</p><div class="lb"><button class="b p" data-a="rdet" data-v="2">Voltar a escrever</button></div></section>${vMao()}`;
  return `<!--et-->${riscos.length ? `<div class="alerta riscor" role="alert"><span><strong>Risco de zerar ou de perder texto.</strong> ${riscos.map(e).join(' ')}</span></div>` : ''}
${rd.ant ? compararR(a, analisarRed(rd.ant, t, rd.max)) : ''}<div class="revr"><section class="sec"><h2>Leia como se fosse de outra pessoa</h2><div class="chips" role="group" aria-label="O que marcar no texto">${Object.entries(TIPOSR).map(([k, [n]]) => `<button data-a="rdmarca" data-v="${k}" aria-pressed="${rdMarca === k}">${n} (${a.marcas[k].length})</button>`).join('')}</div>
<p class="mut">${ms.length ? TIPOSR[rdMarca][1] : { er: 'Nada da nossa lista apareceu. Leia em voz alta mesmo assim: ela é curta e não pega tudo.', rp: 'Nenhuma palavra se repete demais.', lo: 'Nenhuma frase passou do limite.', co: 'Não achei conectivos. Ligue as ideias.' }[rdMarca]}</p><p class="msgr" id="rdmsg" role="status">${e(rdMsg)}</p><div class="textor t-${rdMarca}">${marcado(rd.txt, ms)}</div>
<div class="lb"><button class="b" data-a="rdet" data-v="2">Voltar e corrigir</button><button class="b" data-a="rdver">Ver na folha da prova</button></div></section>
<section class="sec"><h2>Peça uma correção</h2><p>O pedido vai pronto para o Claude, com o tema, o texto e os cinco critérios do edital. A conversa acontece na sua conta, e a gratuita serve.</p><div class="lb"><button class="b p" data-a="rdclaude">Corrigir com o meu Claude</button></div>${rd.fb ? `<details class="fontes" open><summary>Correção que você guardou</summary><div class="fbr">${e(rd.fb)}</div></details>` : ''}<p>Se preferir, peça a um colega ou a um professor de Língua Portuguesa que leia com esta tabela na mão.</p></section></div>
<section class="sec"><div class="topo"><h2>Dê a nota em cada critério</h2><p class="mut">Já vem uma sugestão, tirada de sinais que o computador consegue contar.</p></div>
<form data-f="rdnota" class="critr">${CRITR.map(([k, n, niv]) => { const v = rd.nt ? Math.round((rd.nt[k] || 0) / 5) : s[k][0]; return `<fieldset><legend>${n}</legend><ul>${s[k][1].map(x => `<li>${e(x)}</li>`).join('')}</ul><div class="nivr">${niv.map((x, i) => `<label><input type="radio" name="${k}" value="${i * 5}" ${i === v ? 'checked' : ''}><span><b>${i * 5}</b>${x}</span></label>`).join('')}</div></fieldset>`; }).join('')}
<div class="totr"><div><span>Sua nota</span><strong id="rdtot"></strong></div><div class="regua" aria-hidden="true"><i id="rdreg"></i><s><b>Mínimo: 50</b></s></div><p id="rdjul" role="status"></p><div class="lb"><button class="b p">${total === null ? 'Guardar a nota' : 'Guardar de novo'}</button>${rd.nt ? '<button type="button" class="b" data-a="rdreesc">Escrever outra versão</button>' : ''}</div></div></form>
<p class="mut peq">Esta nota é um treino, não a nota da banca. O computador conta sinais, mas não julga se o argumento convence.</p></section>`;
}
const vMao = () => `<section class="sec"><h2>Escreveu à mão?</h2><p>Tire uma foto da folha e mande para o Claude com o nosso pedido. Ele lê a letra e corrige pelos mesmos critérios.</p><div class="lb"><button class="b" data-a="rdclaude" data-v="foto">Preparar o pedido para a foto</button></div></section>`;
function compararR(a, b) {
  const l = [['Possíveis erros', b.erros, a.erros, -1], ['Conectivos diferentes', b.varCon, a.varCon, 1], ['Frases longas', b.marcas.lo.length, a.marcas.lo.length, -1], ['Palavras repetidas demais', b.rep.length, a.rep.length, -1], ['Linhas', b.lin, a.lin, 0]];
  return `<section class="sec compr"><h2>Antes e agora</h2><table><thead><tr><th scope="col"></th><th scope="col">Antes</th><th scope="col">Agora</th></tr></thead><tbody>${l.map(([n, x, y, d]) => `<tr><th scope="row">${n}</th><td class="num">${x}</td><td class="num"><b>${y}</b>${d && x !== y ? ((y - x) * d > 0 ? ' <span class="ok">melhorou</span>' : ' <span class="err">piorou</span>') : ''}</td></tr>`).join('')}</tbody></table></section>`;
}
function somarR() { const f = $('form.critr'); if (!f) return; const v = CRITR.map(([k]) => Number(f.elements[k].value)), t = soma(v, x => x); $('#rdtot').innerHTML = `${t}<small> de 100</small>`; $('#rdreg').style.width = t + '%'; f.classList.toggle('passa', t >= 50); $('#rdjul').textContent = t >= 70 ? 'Passaria com folga. Agora repita com outro tema.' : t >= 50 ? 'Passaria, mas perto do limite. Melhore o critério mais baixo.' : `Faltam ${50 - t} pontos para o mínimo. Comece pelo critério mais baixo.`; }

// ───────── modelos e aquecimento ─────────
function vModelos() {
  const i = ui.redm ?? (atual() ? 2 : 0), m = MODELOS[i], t = temaDe(m.tema), txt = m.ps.map(p => p.map(x => x[1]).join('')).join('\n');
  return `<div class="pg oficina"><div class="rdtopo"><button class="b" data-a="rdaba" data-v="">Voltar</button></div><h1>Como se faz</h1><p>Toque em um trecho para ver o papel dele no texto. O modelo mostra um jeito de fazer, não o único. Texto decorado costuma ficar fora do tema.</p>
<div class="chips" role="group" aria-label="Modelo">${MODELOS.map((x, k) => `<button data-a="rdmodelo" data-v="${k}" aria-pressed="${k === i}">${e(temaDe(x.tema).t)}</button>`).join('')}</div>
<div class="modr"><article class="textor"><h2>${e(t.t)}</h2>${m.ps.map((p, a) => `<p>${p.map(([f, x], b) => `<span role="button" tabindex="0" class="fn f-${f}" data-a="rdtrecho" data-v="${a}-${b}">${e(x)}</span>`).join('')}</p>`).join('')}<p class="mut peq">${n1(linhasFolha(txt).length, 'linha', 'linhas')} na folha da prova. Escrito por nós para treino.</p></article>
<aside><div class="exr" id="rdexp" role="status"><b>Toque em um trecho</b><p>A explicação aparece aqui.</p></div><ul class="legr">${Object.entries(FUNCOES).map(([f, n]) => `<li class="f-${f}"><i></i>${n}</li>`).join('')}</ul></aside></div>
<section class="sec"><h2>Quatro cuidados</h2><ul class="regras"><li><b>Tese no fim da introdução</b><span>Quem lê precisa saber cedo o que você defende.</span></li><li><b>Uma ideia por parágrafo</b><span>Diga a ideia, explique, prove e feche.</span></li><li><b>Repertório com função</b><span>Lei ou autor só entra para sustentar um argumento. Na dúvida sobre o número da lei, use o nome.</span></li><li><b>Não é o Enem</b><span>O edital não pede proposta de intervenção detalhada. Pede introdução, desenvolvimento e conclusão.</span></li></ul><div class="lb"><button class="b p" data-a="rdaba" data-v="">Escolher um tema</button></div></section></div>`;
}
function vAquecer() {
  tqRd ||= { l: TREINOS.map((_, i) => i).sort(() => Math.random() - .5).slice(0, 5), i: 0, ok: 0, r: null, o: [0, 1, 2].sort(() => Math.random() - .5) };
  const q = tqRd, topo = '<div class="rdtopo"><button class="b" data-a="rdaba" data-v="">Voltar</button></div>';
  if (q.i >= q.l.length) return `<div class="pg oficina">${topo}<section class="lousa fimaq"><div><h1>${q.ok} de ${q.l.length}</h1><p>${q.ok === q.l.length ? 'Mão aquecida. Use isso agora em um texto.' : q.ok >= 3 ? 'Bom começo. Releia as explicações do que errou na próxima rodada.' : 'Estas regras se aprendem usando. Faça outra rodada.'}</p><div class="lb"><button class="b p" data-a="rdaba" data-v="">Escolher um tema</button><button class="b" data-a="rdaquecer">Outra rodada</button></div></div>${cenaRed()}</section></div>`;
  const [p, a, x] = TREINOS[q.l[q.i]];
  return `<div class="pg oficina">${topo}<div class="aqr"><p class="mut">${q.i + 1} de ${q.l.length}</p><h1>${e(p)}</h1><div class="opr">${q.o.map(k => `<button data-a="rdresp" data-v="${k}" ${q.r !== null ? 'disabled' : ''} class="${q.r === null ? '' : k === 0 ? 'sim' : k === q.r ? 'nao' : ''}">${e(a[k])}</button>`).join('')}</div>${q.r !== null ? `<p role="status"><b>${q.r === 0 ? 'Certo.' : 'Ainda não.'}</b> ${e(x)}</p><div class="lb"><button class="b p" data-a="rdprox" id="rdprox">${q.i === q.l.length - 1 ? 'Ver resultado' : 'Próxima'}</button></div>` : ''}</div></div>`;
}
const cartaoRed = () => { const rs = redacoes(), ab = rs.find(r => !r.nt), sem = rs.filter(r => r.dt >= segunda(hoje()) && r.nt).length, t = temaDaSemana(); return `<section class="sec"><h2>Redação</h2>${ab ? `<p>Você começou: <b>${e(tituloRed(ab))}</b></p>` : sem ? '<p>A desta semana já está feita. Se sobrar tempo, faça outra.</p>' : `<p>Uma por semana já muda a sua escrita. O tema desta é: <b>${e(t.t)}</b></p>`}<div class="lb"><button class="b" data-a="${ab ? 'rdabrir' : 'rdnova'}" data-v="${ab ? e(ab.id) : t.id}">${ab ? 'Continuar' : sem ? 'Escrever outra' : 'Escrever'}</button></div></section>`; };

// ───────── pedido de correção ─────────
function pedidoRed(foto) {
  const t = temaDe(rd?.tema);
  return `Você é um corretor experiente de redações de concurso${atual() ? '' : ' para professor'}. Corrija ${foto ? 'a redação da foto que estou enviando' : 'a redação abaixo'} com rigor e gentileza.

PROVA: concurso da Seduc Amazonas, banca Cesgranrio, cargo de ${nomeCargo()}. Texto dissertativo-argumentativo, com introdução, desenvolvimento e conclusão, em até ${rd?.max || 30} linhas. Vale 100 pontos, e o mínimo é 50.${atual() ? ' Neste cargo, o edital pede tema ligado à atualidade.' : ''}
TEMA: ${rd ? tituloRed(rd) : 'o que está escrito no alto da folha'}
CRITÉRIOS (o edital não diz o peso, então use 20 pontos para cada um):
a) adequação ao tema
b) adequação ao tipo de texto
c) coesão: referenciação, sequenciação e demarcação das partes
d) seleção, organização e relação coerente dos argumentos
e) norma-padrão: vocabulário, ortografia, morfologia, concordância, regência e colocação

FAÇA ASSIM
1. Diga se algo faria a nota ser zero: fuga do tema, fuga do tipo de texto ou identificação do candidato.
2. Dê a nota de cada critério, com uma frase de motivo e um trecho do texto como prova.
3. Liste os erros de norma-padrão: trecho, correção e regra em poucas palavras.
4. Mostre as três mudanças que mais aumentariam a nota. Dê uma dica para cada uma, mas não reescreva o texto por mim.
5. Confira leis, autores e dados que usei. Se não tiver certeza de algo, avise.
Use português do Brasil e frases curtas. Termine com esta linha, exatamente neste formato:
RESULTADO a=0 b=0 c=0 d=0 e=0${foto ? '' : `

REDAÇÃO
${rd.txt.trim()}`}${t && !foto ? '' : ''}`;
}
const lerResultado = s => { const m = [...s.matchAll(/RESULTADO[^\n]*?a\s*=\s*(\d+)[^\n]*?b\s*=\s*(\d+)[^\n]*?c\s*=\s*(\d+)[^\n]*?d\s*=\s*(\d+)[^\n]*?e\s*=\s*(\d+)/gi)].at(-1); if (!m) return null; const v = m.slice(1, 6).map(Number); return v.every(x => x <= 20) ? Object.fromEntries('abcde'.split('').map((k, i) => [k, v[i]])) : null; };
function dClaudeRed(foto) {
  abrir(`<div class="f pcl"><h2 id="dlg-t">Corrigir com o meu Claude</h2><p>${foto ? 'Copie o pedido, abra o Claude e anexe a foto da folha.' : 'O pedido vai com o seu texto. A conversa abre em outra aba, na sua conta do Claude.'}</p><label>Pedido, que você pode mudar<textarea id="pctx" rows="6" spellcheck="false"></textarea></label>
<div class="lb"><button type="button" class="b p" data-a="rdclir">Copiar e abrir o Claude</button><button type="button" class="b" data-a="rdclcopia">Só copiar</button></div><p id="pcmsg" role="status" class="mut peq">Se o Claude abrir vazio, cole o pedido.</p>
${rd ? `<form data-f="rdfb"><label>Cole aqui a resposta dele<textarea name="x" rows="4" required placeholder="A última linha começa com RESULTADO"></textarea></label><p class="mut peq">As notas de cada critério são preenchidas sozinhas. O Claude pode errar: confira o que ele disser sobre leis e regras.</p><button class="b">Guardar a correção</button></form>` : ''}</div>`);
  $('#pctx').value = pedidoRed(foto);
}

// ───────── ações ─────────
const abrirRd = id => { const r = S.cfg[id]; if (!r) return; rd = { pl: {}, gd: {}, txt: '', seg: 0, max: 30, ...JSON.parse(JSON.stringify(r)), id }; rd.et = Math.min(3, rd.et || 0); rdMsg = ''; rdMarca = 'er'; ui.redAba = ''; if (vista !== 'redacao') ir('redacao'); else desenhar(); scrollTo(0, 0); };
const redNaTela = () => vista === 'redacao' && rd?.et === 2 && $('#rdt')?.dataset.v === rd.id && document.activeElement === $('#rdt');      // não redesenha enquanto a pessoa escreve
function pintarRed() { if (rd?.et === 2) { pintarConta(); pintarTempo(); const t = $('#rdt'); crescer(t); } if (rd?.et === 3) somarR(); if (ui.redAba === 'treino') $('#rdprox')?.focus({ preventScroll: true }); }
const crescer = t => { if (!t) return; const y = scrollY; t.style.height = 'auto'; t.style.height = Math.max(t.scrollHeight + 4, innerHeight * .5) + 'px'; if (scrollY !== y) scrollTo(0, y); };
const sairRd = () => { relogioRd(false); if (rd) guardarRd(true); rd = null; };
const A_RED = {
  rdnova(id) { sairRd(); const k = uid('red_'); salvar('cfg', k, NOVA_RED(id)); registrarLog('redacao', { a: temaDe(id).t.slice(0, 80) }); abrirRd(k); },
  rdlivre() { abrir('<form data-f="rdlivre"><h2 id="dlg-t">Usar outro tema</h2><label>Tema<textarea name="t" rows="3" maxlength="300" required></textarea></label><p class="mut peq">Cole o tema de uma prova ou escreva o seu. A conferência de adequação ao tema fica por sua conta.</p><div class="lb"><button class="b p">Começar</button><button type="button" class="b" data-a="fechar">Voltar</button></div></form>'); },
  rdabrir: abrirRd, rdsair() { sairRd(); desenhar(); scrollTo(0, 0); },
  rdaba(v) { ui.redAba = v; tqRd = null; desenhar(); scrollTo(0, 0); }, rdgrupo(v) { ui.redg = v; desenhar(); verFiltro(); }, rdmodelo(v) { ui.redm = Number(v); desenhar(); },
  rdet(v) { v = Number(v); if (!rd) return; relogioRd(false); if (v === 3) { rdMsg = ''; const a = analisarRed(rd.txt, temaDe(rd.tema), rd.max); if (a.pal >= 40) rdMarca = ['er', 'rp', 'lo', 'co'].find(k => a.marcas[k].length) || 'er'; } mudarRd({ et: v }); desenhar(); scrollTo(0, 0); },
  rdpal(i) { const m = new Set(rd.mk || []); i = Number(i); m.has(i) ? m.delete(i) : m.add(i); mudarRd({ mk: [...m], cf: 0 }); desenhar(); }, rdconf() { mudarRd({ cf: 1 }); desenhar(); },
  rdguarda(i) { mudarRd({ gd: { ...rd.gd, [i]: rd.gd[i] ? 0 : 1 } }); desenhar(); },
  rdcomeco(v) { const i = v.indexOf('|'), k = v.slice(0, i), c = v.slice(i + 1), t = $(`[data-rd="${k}"]`); if (!t) return; t.value = c + t.value; t.focus(); t.setSelectionRange(c.length, c.length); t.dispatchEvent(new Event('input', { bubbles: true })); },
  rdrasc() { const p = rd.pl, j = (...l) => l.map(k => (p[k] || '').trim()).filter(Boolean).map(x => /[.!?…]$/.test(x) ? x : x + '.').join(' '); if (!rd.txt.trim()) rd.txt = [j('tese'), j('a1', 'p1'), j('a2', 'p2'), j('con')].filter(Boolean).join('\n\n'); A_RED.rdet(2); relogioRd(true); if (rd.txt) aviso('Seu plano já está na folha. Agora desenvolva cada parte.'); },
  rdrelogio() { relogioRd(!tRel); guardarRd(true); },
  rdcon(c) { const t = $('#rdt'); if (!t) return; const a = t.selectionStart, ant = t.value.slice(0, a), novaF = !ant.trim() || /[.!?]\s*$/.test(ant) || /\n$/.test(ant), x = (ant && !/\s$/.test(ant) ? ' ' : '') + (novaF ? cap(c) : c) + ' '; t.setRangeText(x, a, t.selectionEnd, 'end'); t.focus(); t.dispatchEvent(new Event('input', { bubbles: true })); },
  rdver() { abrir(`<div class="f folhad"><h2 id="dlg-t">Assim ficaria na prova</h2>${folhaR(rd.txt, rd.max, tituloRed(rd))}<p class="mut peq">Calculado com ${POR_LINHA} letras por linha. A sua letra pode ocupar mais ou menos espaço.</p><div class="lb"><button class="b" data-a="rdimprimir">Imprimir</button><button class="b p" data-a="fechar">Entendi</button></div></div>`); },
  rdfolha() { const m = S.cfg.redcfg?.max || 30; abrir(`<div class="f folhad"><h2 id="dlg-t">Folha pautada</h2><p>Imprima, escreva com caneta preta e marque uma hora. Na prova não há corretor de texto.</p><div class="chipsi" role="group" aria-label="Linhas da folha">${[20, 25, 30, 35].map(n => `<button type="button" data-a="rdlinhas" data-v="${n}" aria-pressed="${n === m}">${n} linhas</button>`).join('')}</div>${folhaR(null, m)}<div class="lb"><button class="b p" data-a="rdimprimir">Imprimir</button><button class="b" data-a="rdclaude" data-v="foto">Corrigir uma foto</button></div></div>`); },
  rdlinhas(n) { salvar('cfg', 'redcfg', { max: Number(n) }); desenhar(); A_RED.rdfolha(); },
  rdimprimir() { document.body.classList.add('imprimefolha'); const v = () => { document.body.classList.remove('imprimefolha'); removeEventListener('afterprint', v); }; addEventListener('afterprint', v); print(); },
  rdmarca(k) { rdMarca = k; rdMsg = ''; desenhar(); }, rdmsg(i) { const m = analisarRed(rd.txt, temaDe(rd.tema), rd.max).marcas[rdMarca][i]; rdMsg = m ? m[2] : ''; $('#rdmsg').textContent = rdMsg; for (const b of document.querySelectorAll('.mr')) b.classList.toggle('at', b.dataset.v === String(i)); },
  rdtrecho(v) { const [a, b] = v.split('-').map(Number), [f, , x] = MODELOS[ui.redm ?? (atual() ? 2 : 0)].ps[a][b]; $('#rdexp').className = 'exr f-' + f; $('#rdexp').innerHTML = `<b>${FUNCOES[f]}</b><p>${e(x)}</p>`; for (const z of document.querySelectorAll('.fn')) z.classList.toggle('at', z.dataset.v === v); },
  rdaquecer() { tqRd = null; desenhar(); scrollTo(0, 0); }, rdresp(k) { tqRd.r = Number(k); if (!tqRd.r) tqRd.ok++; desenhar(); }, rdprox() { Object.assign(tqRd, { i: tqRd.i + 1, r: null, o: [0, 1, 2].sort(() => Math.random() - .5) }); desenhar(); },
  rdclaude(v) { dClaudeRed(v === 'foto'); }, rdclcopia() { $('#pcmsg').textContent = copiarCl($('#pctx').value) ? 'Pedido copiado.' : 'Se não copiou, segure o dedo no texto e escolha Copiar.'; },
  rdclir() { const t = $('#pctx').value; copiarCl(t); window.open(linkCl(t, 'https://claude.ai/new?q='), '_blank', 'noopener'); $('#pcmsg').textContent = 'Pedido copiado. Se a conversa abriu vazia, cole lá.'; },
  rdreesc() { const v = rd, k = uid('red_'); sairRd(); salvar('cfg', k, { ...NOVA_RED(v.tema, { et: 2, txt: v.txt, ant: v.txt, pl: v.pl, gd: v.gd, max: v.max, v: (v.v || 1) + 1, ...(v.tl && { tl: v.tl }) }) }); abrirRd(k); aviso('Nova versão aberta. A anterior continua guardada.'); },
  rdapagar(id) { const r = S.cfg[id]; if (!r) return; salvar('cfg', id, null); desenhar(); aviso('Redação apagada.', () => salvar('cfg', id, r)); },
};
const F_RED = {
  rdlivre(f, o) { const t = o.t.trim().replace(/\s+/g, ' '); if (!t) return; fechar(); sairRd(); const k = uid('red_'); salvar('cfg', k, NOVA_RED('', { tl: t.slice(0, 300), et: 1 })); abrirRd(k); },
  rdnota(f, o) { mudarRd({ nt: Object.fromEntries(CRITR.map(([k]) => [k, Number(o[k])])), na: hoje() }); registrarLog('redacao_nota', { n: notaRed(rd) }); desenhar(); aviso(`Nota guardada: ${notaRed(rd)} de 100.`); },
  rdfb(f, o) { const n = lerResultado(o.x); mudarRd({ fb: o.x.trim().slice(0, 8000), ...(n && { nt: n, na: hoje() }) }); fechar(); desenhar(); aviso(n ? `Correção guardada. Nota: ${notaRed(rd)} de 100.` : 'Correção guardada. Não achei a linha RESULTADO: marque as notas você mesmo.'); },
};
document.addEventListener('input', ev => {
  const t = ev.target; if (!rd) return;
  if (t.id === 'rdt') { rd.txt = t.value; guardarRd(); crescer(t); pintarConta(); if (!tRel && !rd.seg) relogioRd(true); }
  else if (t.dataset?.rd) { rd.pl[t.dataset.rd] = t.value.slice(0, 1200); guardarRd(); const c = $('#rdcipo'); if (c && c.dataset.n !== String(CAMPOSR.filter(x => rd.pl[x[0]]?.trim()).length)) { c.dataset.n = CAMPOSR.filter(x => rd.pl[x[0]]?.trim()).length; c.innerHTML = cipoR(); } }
});
document.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches?.('.mr,.fn')) { ev.preventDefault(); ev.target.click(); } });      // trecho no meio do texto não pode ser <button>, que quebra a linha
document.addEventListener('change', ev => { if (ev.target.closest?.('form.critr')) somarR(); });
