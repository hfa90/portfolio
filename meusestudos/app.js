// ───────── utilidades ─────────
const $ = s => document.querySelector(s);
const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MAT = { pt: 'Língua Portuguesa', rl: 'Raciocínio Lógico-Matemático', geo: 'Geo-história do Amazonas', inf: 'Noções de Informática', leg: 'Legislação', ce: 'Conhecimentos Específicos' };
const SIGLA = { pt: 'Port.', rl: 'Lógica', geo: 'Geo', inf: 'Inform.', leg: 'Leis', ce: 'Espec.' };
// Pontos de quebra invisíveis entre sílabas, para palavras longas caberem no dia do calendário.
const silabas = s => s.replace(/[a-zà-ú]{7,}/gi, w => w.replace(/([aeiouáéíóúâêôãõà])(?=[bcdfgjlmnpqrstvxzç][lrh]?[aeiouáéíóúâêôãõà])/gi, '$1\u00AD').replace(/([nmrsl])(?=[bcdfgjlmnpqrstvxzç][lrh]?[aeiouáéíóúâêôãõà])|([cpbdt])(?=[bcdfgjmnpqstvxzç][lrh]?[aeiouáéíóúâêôãõà])/gi, '$&\u00AD').replace(/^(.)\u00AD/, '$1').replace(/\u00AD(.)$/, '$1'));
const NOME = m => MAT[m] || 'Simulados';
const DS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dt = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
const mais = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return iso(d); };
const hoje = () => iso(new Date());
const entre = (a, b) => Math.round((dt(b) - dt(a)) / 864e5);
const segunda = s => mais(s, -((dt(s).getDay() + 6) % 7));
const fmt = (s, o) => dt(s).toLocaleDateString('pt-BR', o);
const curta = s => fmt(s, { day: 'numeric', month: 'short' }).replace('.', '');
const longa = s => fmt(s, { day: 'numeric', month: 'long' });
const cap = s => s[0].toUpperCase() + s.slice(1);
const hm = min => { min = Math.round(min); const h = Math.floor(min / 60), m = min % 60; return h ? (m ? `${h}h${String(m).padStart(2, '0')}` : `${h}h`) : `${m} min`; };
const rel = s => { s = Math.max(0, Math.floor(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return (h ? h + ':' : '') + String(m).padStart(2, '0') + ':' + String(x).padStart(2, '0'); };
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const n1 = (n, s, p) => `${n} ${n === 1 ? s : p}`;
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const soma = (a, f) => a.reduce((x, y) => x + f(y), 0);

// Prova de Assistente Técnico, item 10 dos Editais 01 e 02/2026 da SEDUC/AM.
const EDITAL = { prova: '2027-03-21', fmt: { pt: 8, rl: 4, geo: 3, inf: 3, leg: 2, ce: 20 }, tempo: 210 };
const PESO = { pt: 1, rl: 1, geo: 1, inf: 1, leg: 1, ped: 2, ce: 2 };
const PADRAO = { meta: 12, h: 2, tema: 'suave', letra: 'n', ...EDITAL };
const ESTIMATIVA = { pt: 10, rl: 10, geo: 5, inf: 5, leg: 10, ce: 20 };   // formato usado antes do edital
function cfg() {
  const c = { ...PADRAO, ...S.cfg.main };
  if (S.cfg.main && !S.cfg.main.ed) {      // ajustes salvos antes do edital: troca só o que ainda era o padrão antigo
    if (!c.prova) c.prova = EDITAL.prova;
    if (Object.keys(MAT).every(m => Number(c.fmt[m]) === ESTIMATIVA[m])) c.fmt = EDITAL.fmt;
    if (Number(c.tempo) === 240) c.tempo = EDITAL.tempo;
  }
  if (PREF) { for (const k of DOCARGO) c[k] = PADRAO[k]; Object.assign(c, S.cfg.alvo); }      // formato, meta e horas são de cada cargo
  if (c.tema === 'auto' && !c.tv) c.tema = PADRAO.tema;      // “auto” era o padrão antigo; só vale quando a pessoa escolhe
  return c;
}
let vista = 'hoje';
function setCfg(o) {
  const n = { ...cfg(), ...o, ed: 1 }, main = S.cfg.main || {};
  if (!main.letra && !o.letra) delete n.letra;                 // o tamanho padrão muda com o cargo: só grava o que a pessoa escolheu
  if (PREF) { if (DOCARGO.some(k => k in o)) salvar('cfg', 'alvo', Object.fromEntries(DOCARGO.map(k => [k, n[k]]))); for (const k of DOCARGO) k in main ? n[k] = main[k] : delete n[k]; }
  salvar('cfg', 'main', n); tema();
}
// A última aparência também fica no aparelho: a página já abre com ela, antes de entrar na conta.
const LST = 'me-tema', temaAqui = () => { try { return JSON.parse(localStorage.getItem(LST)) || {}; } catch { return {}; } };
const guardarTema = o => { try { localStorage.setItem(LST, JSON.stringify(o)); } catch { /* sem armazenamento */ } };
function tema() {
  const fora = trancado(), g = temaAqui(), c = fora ? { tema: TEMAS[g.tema] ? g.tema : PADRAO.tema, letra: ['g', 'gg'].includes(g.letra) ? g.letra : 'n' } : cfg(), r = document.documentElement;
  if (!fora && !g.porta) guardarTema({ tema: c.tema, letra: c.letra });
  c.tema === 'auto' ? r.removeAttribute('data-tema') : r.setAttribute('data-tema', c.tema);
  r.setAttribute('data-letra', c.letra); barraCor();
}
// Cor da barra de status do celular: acompanha o topo da tela.
function barraCor() { botaoAjuda(); const v = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim(); $('meta[name=theme-color]').content = document.body.classList.contains('fora') || document.body.classList.contains('emescolha') ? v('--her') : v(vista === 'hoje' ? '--her' : '--bg'); }

// ───────── modelo ─────────
const base = Object.fromEntries(PLANO.map(p => [p.id, p]));
function topicos() {
  const ids = new Set([...Object.keys(base), ...Object.keys(S.topics)]), { h } = cfg();
  return [...ids].map(id => ({ h, ...base[id], ...S.topics[id], id })).filter(t => !t.del && t.d && MAT[t.m]).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
}
const topico = id => topicos().find(t => t.id === id);
const mudarTopico = (id, o) => salvar('topics', id, { ...S.topics[id], ...o });
const registros = () => Object.entries(S.logs).map(([id, l]) => ({ ...l, id }));
const minDe = f => soma(registros().filter(f), l => l.min);
const REV = [1, 7, 30];
const proxRev = t => { const n = (t.rev || []).length; return t.st && n < 3 ? mais(t.st, REV[n]) : null; };

// Questões: id → {id, r, m, q, a[5] (a[0] é a correta), x, t, ia}
const fixas = Object.fromEntries(QUESTOES.map(q => [q[0], { id: q[0], r: q[1], m: q[0].replace(/\d+$/, ''), q: q[2], a: q[3], x: q[4], t: q[5], ...(q[6] ? { nv: q[6], pq: q[7] } : {}) }]).concat(OFICIAIS.map(q => [q.id, q])));
const questao = id => fixas[id] || UNIAO[id] || (S.ia[id] && { ...S.ia[id], id, ia: true });
const todas = () => [...Object.values(fixas).filter(q => !oculto.has('q:' + q.id)), ...Object.keys(S.ia).filter(i => !S.ia[i].fora).map(questao)];
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
// Ordem das alternativas: números em ordem crescente (como na prova); o resto, embaralhado de forma fixa por questão.
function ordem(q) {
  if (q.certa >= 0) { const o = [1, 2, 3, 4]; o.splice(q.certa, 0, 0); return o; }      // prova real: a ordem do caderno
  const v = q.a.map(s => /^(R\$ )?−?[\d.]+(,\d+)?( ?%| (dias|meses|anos))?$/.test(s) ? parseFloat(s.replace('−', '-').replace(/[^\d,-]/g, '').replace(',', '.')) : NaN);
  const o = [0, 1, 2, 3, 4];
  if (v.every(n => !isNaN(n))) return o.sort((a, b) => v[a] - v[b]);
  let h = hash(q.id + q.a[0]);
  for (let i = 4; i > 0; i--) { h = Math.imul(h ^ (h >>> 13), 1540483477) >>> 0; const j = h % (i + 1); [o[i], o[j]] = [o[j], o[i]]; }
  return o;
}
const provas = () => Object.entries(S.exams).map(([id, x]) => ({ ...x, id })).sort((a, b) => a.ts - b.ts);
// Situação de cada questão, refeita a partir do histórico.
function dominio() {
  const s = {};
  for (const p of provas()) for (const id of p.qs) {
    const a = s[id] ||= { v: 0, ok: 0, erro: false, seq: 0, ts: 0 };
    const c = p.r[id] === 0;
    a.v++; a.ts = p.ts; if (c) { a.ok++; a.seq++; if (a.seq >= 2) a.erro = false; } else { a.seq = 0; a.erro = true; }
  }
  return s;
}
const caderno = () => { const s = dominio(); return Object.keys(s).filter(i => s[i].erro && questao(i) && !S.ia[i]?.fora); };
// Questões que apareceram na tela. O que foi visto sem resposta fica em cfg/vistasq, para não voltar como novidade.
const apareceram = x => !x ? [] : [...new Set([...Object.keys(x.vi || { [x.pos]: 1 }).map(i => x.qs[i]), ...Object.keys(x.r)])].filter(Boolean);
function guardarVistas(x) { const l = apareceram(x), m = Math.round(Date.now() / 6e4); if (l.length) salvar('cfg', 'vistasq', { ...S.cfg.vistasq, ...Object.fromEntries(l.map(i => [i, m])) }); }
// 0: nunca vista. Depois, na ordem em que podem voltar: vista sem resposta, errada, certa; em cada grupo, a mais antiga primeiro.
function notas() {
  const s = dominio(), v = S.cfg.vistasq || {}, ja = new Set([...apareceram(S.run.exam), ...apareceram(S.run.sim)]);
  return q => s[q.id] ? (s[q.id].erro ? 2 : 3) + s[q.id].ts / 1e14 : v[q.id] ? 1 + v[q.id] / 1e10 : ja.has(q.id) ? 1.9 : 0;
}
const naoVista = () => { const n = notas(); return q => n(q) === 0; };
// Na prova, cada 8 questões da matéria trazem um texto de apoio com até 4 perguntas; o resto é avulso, como faz a banca.
function sortearProva(m, n) {
  let l = todas().filter(q => q.m === m); const nota = notas(), g = {}, r = [], novas = l.filter(q => nota(q) === 0), basta = novas.length >= n; if (basta) l = novas;      // enquanto houver novas, só elas entram
  for (const q of l) if (q.t) (g[q.t] ||= []).push(q);
  const ts = Object.values(g).map(a => [basta ? -Math.min(4, a.length) : soma(a, nota) / a.length, Math.random(), a]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  for (const [, , a] of ts.slice(0, Math.round(n / 8))) r.push(...sortear(a, Math.min(4, n - r.length)));
  r.push(...sortear(l.filter(q => !q.t), n - r.length));
  if (r.length < n) r.push(...sortear(l.filter(q => !r.includes(q)), n - r.length));
  return r;
}
// As de prova real têm três vezes mais chance de sair do que as inéditas.
function sortear(cands, n) {
  const nota = notas();
  return cands.map(q => [nota(q), -(Math.random() ** (q.of ? 1 / 3 : 1)), q]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, n).map(x => x[2]);
}
const agrupar = qs => [...qs].sort((a, b) => Object.keys(MAT).indexOf(a.m) - Object.keys(MAT).indexOf(b.m) || (a.t || 'zz').localeCompare(b.t || 'zz'));

// ───────── avisos e diálogos ─────────
let tAviso, desfazer = null;
function aviso(t, volta, bt = 'Desfazer') {
  desfazer = volta || null;
  $('#aviso').innerHTML = `<div><span>${e(t)}</span>${volta ? `<button class="b" data-a="desfazer">${bt}</button>` : ''}</div>`;
  $('#aviso').hidePopover?.(); $('#aviso').showPopover?.();      // por cima de qualquer janela
  clearTimeout(tAviso); tAviso = setTimeout(() => { $('#aviso').innerHTML = ''; $('#aviso').hidePopover?.(); }, volta ? 8000 : 4500);
}
function abrir(html) { const d = $('#dlg'); d.innerHTML = html + `<button type="button" class="fx" data-a="fechar" aria-label="Fechar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`; if (!d.open) d.showModal(); const h = $('#dlg-t'); if (h) { h.tabIndex = -1; h.focus(); } }
const verFiltro = () => { const b = $('.chips [aria-pressed=true]'), f = b?.parentElement; if (f && f.scrollWidth > f.clientWidth) f.scrollLeft = b.offsetLeft - f.offsetLeft - (f.clientWidth - b.offsetWidth) / 2; };      // deixa o filtro escolhido à vista no celular
const fechar = () => $('#dlg').open && $('#dlg').close();
// Clique fora fecha qualquer janela. Só vale se o toque também começou fora, para não fechar ao selecionar texto.
const foraDe = (d, ev) => { const r = d.getBoundingClientRect(); return ev.target === d && (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom); };
const mexeu = d => [...d.querySelectorAll('input:not([type=file]),textarea,select')].some(i => i.type === 'checkbox' ? i.checked !== i.defaultChecked : i.tagName === 'SELECT' ? [...i.options].some(o => o.selected !== o.defaultSelected) && !(i.selectedIndex === 0 && ![...i.options].some(o => o.defaultSelected)) : i.value !== i.defaultValue);
for (const d of document.querySelectorAll('dialog')) {
  let fora = false; d.addEventListener('pointerdown', ev => { fora = foraDe(d, ev); });
  d.addEventListener('click', ev => { if (fora && foraDe(d, ev)) dispensar(d); fora = false; });
  d.addEventListener('cancel', ev => { if (ev.target === d) { ev.preventDefault(); dispensar(d); } });
}
function dispensar(d) {
  const nos = mexeu(d) && d.id === 'dlg' ? [...d.childNodes] : null; d.close();
  if (nos) aviso('Fechado sem salvar.', () => { d.replaceChildren(...nos); d.showModal(); }, 'Reabrir');
}
let simFn = null;
function perguntar(t, p, bt, fn) {
  simFn = fn;
  abrir(`<div class="f"><h2 id="dlg-t">${e(t)}</h2><p>${e(p)}</p><div class="lb"><button class="b p" data-a="sim">${e(bt)}</button><button class="b" data-a="fechar">Voltar</button></div></div>`);
}

// ───────── navegação ─────────
const IC = {
  redacao: '<path d="M4 21h16M5 17l1-4L16 3l4 4L10 17z"/><path d="M13 6l4 4"/>',
  pratica: '<path d="M4 11h16v6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3zM2 11h20M8 7c-2-2 2-2 0-4M13 7c-2-2 2-2 0-4"/>', hoje: '<path d="M3 11l9-7 9 7v9H3z"/><path d="M9 20v-6h6v6"/>', cronograma: '<rect x="3" y="5" width="18" height="16" rx="1"/><path d="M3 10h18M8 2v5M16 2v5"/>',
  apostila: '<path d="M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14"/>',
  videos: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.200l5 2.800-5 2.800z"/>',
  salas: '<circle cx="8.5" cy="8" r="3.6"/><path d="M2 20c0-4 2.7-6.5 6.5-6.5S15 16 15 20"/><path d="M15.500 4.800a3.600 3.600 0 0 1 0 6.400M17.500 14c2.800.8 4.500 3 4.500 6"/>',
  foco: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>', simulados: '<path d="M5 3h14v18H5zM9 8h6M9 12h6M9 16h3"/>',
  chances: '<path d="M2 20c5 0 5-14 10-14s5 14 10 14z"/><path d="M17 3v17"/>',
  desempenho: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', ajustes: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  mapa: '<circle cx="12" cy="12" r="3"/><circle cx="4" cy="5" r="2"/><circle cx="20" cy="5" r="2"/><circle cx="4" cy="19" r="2"/><circle cx="20" cy="19" r="2"/><path d="M5.500 6.500l4 3.500M18.500 6.500l-4 3.500M5.500 17.500l4-3.500M18.500 17.500l-4-3.500"/>', forum: '<path d="M4 4h16v12h-9l-5 4v-4H4z"/><path d="M8.500 8.500h7M8.500 11.800h4.500"/>',
  admin: '<path d="M12 3l8 3v6c0 4.500-3.200 7.800-8 9-4.800-1.200-8-4.500-8-9V6z"/><path d="M8.500 12l2.500 2.500 4.500-5"/>', trocar: '<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/>',
  mais: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>', tema: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18a9 9 0 0 0 0-18z" fill="currentColor"/>',
  sair: '<path d="M10 4H4v16h6"/><path class="seta" d="M9 12h11M16 8l4 4-4 4"/>', zerar: '<path d="M4 12a8 8 0 1 0 2.5-5.8"/><path d="M4 3v5h5"/>', nuvem: '<path d="M7 19a5 5 0 1 1 .6-9.9A6 6 0 0 1 19 11a4 4 0 0 1-1 8z"/>', copia: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>'
};
const ic = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const VIS = { hoje: 'Hoje', cronograma: 'Cronograma', pratica: 'Prova prática', redacao: 'Redação', mapa: 'Mapa', apostila: 'Apostila', videos: 'Videoaulas', foco: 'Foco', simulados: 'Simulados', forum: 'Fórum', salas: 'Salas', chances: 'Chances', desempenho: 'Desempenho', admin: 'Administração', mais: 'Mais' };
const ui = { modo: 'lista', busca: '', mat: '', sit: '', mes: null, res: null, resFiltro: 'erradas', iaMsg: '', dispo: '', amat: null, abusca: '', chNota: '', chTeste: null, porta: ['entrar', '', ''] };
const SINC = { local: 'Salvo só neste aparelho', ligando: 'Conectando…', ok: 'Sincronizado', erro: 'Sem conexão. Salvo aqui, envio depois.', entrar: 'Entre de novo para sincronizar', tabela: 'Falta criar a tabela no Supabase' };
const NUVEM = !window.claude?.use;   // no claude.ai a sincronização é da própria página, sem login
function nav() {
  $('#itens').innerHTML = Object.entries(VIS).filter(([k]) => k === 'admin' ? Acesso.admin : k === 'pratica' ? CARGO === 'me' : k === 'redacao' ? temRedacao() : !['salas', 'forum'].includes(k) || NUVEM).map(([k, v]) => `<a href="#${k}" class="n-${k} ${k === 'mais' && ['pratica', 'redacao', 'videos', 'foco', 'mapa', 'forum', 'salas', 'chances', 'desempenho', 'admin'].includes(vista) ? 'par' : ''}" ${vista === k ? 'aria-current="page"' : ''}>${ic(k)}<span>${k === 'chances' && !temCorte() ? 'Minha nota' : v}</span></a>`).join('') +
    `<div class="pes">${NUVEM && concurso() ? `<button data-a="trocarconc" title="Trocar concurso ou cargo">${ic('trocar')}Trocar cargo</button>` : ''}<button data-a="ajustes">${ic('ajustes')}Ajustes</button>${sessao() ? `<button class="vai" data-a="sair">${ic('sair')}Sair</button>` : ''}</div>`;
  $('#faixa .sinc').textContent = SINC[sinc];
}
function rota() {
  const h = location.hash.slice(1), nova = VIS[h] && (h !== 'pratica' || CARGO === 'me') && (h !== 'redacao' || temRedacao()) ? h : 'hoje';
  if (conviteDe(h)) return entrarPorConvite(conviteDe(h));
  if (nova !== vista) { ui.res = null; scrollTo(0, 0); registrarLog('tela', { v: nova }); }
  vista = nova; desenhar();
}
const ir = v => { if (vista !== v) { ui.res = null; scrollTo(0, 0); registrarLog('tela', { v }); } vista = v; location.hash = v; desenhar(); };

// Sem conta, o conteúdo não aparece: só a página de entrada. No claude.ai a própria página já identifica a pessoa.
let livre = false;            // os testes locais ligam isto para rodar sem conta
const trancado = () => NUVEM && !livre && (!sessao() || !!tokenNovaSenha);
function desenhar() { if ((vista === 'pratica' && CARGO !== 'me') || (vista === 'redacao' && !temRedacao())) vista = 'hoje';
  if (P && (vista !== 'videos' || ui.vid !== P.x.id || trancado())) soltarV();
  const fora = trancado(); document.body.classList.toggle('fora', fora); document.body.classList.remove('capa'); $('#porta').hidden = !fora;
  if (fora) { $('#main').innerHTML = ''; barraCor(); return porta(); }
  $('#porta').innerHTML = '';
  const esc = escolhendo(), soConc = !esc && !temConteudo() && ['hoje', 'cronograma', 'pratica', 'redacao', 'mapa', 'apostila', 'videos', 'foco', 'simulados', 'chances', 'desempenho'].includes(vista);
  document.body.classList.toggle('emescolha', esc); document.body.classList.toggle('semconteudo', !esc && !temConteudo());
  if (esc) { $('#barra').hidden = true; document.body.classList.remove('emprova', 'emsala'); $('#main').innerHTML = vEscolha(); return barraCor(); }
  if (baixando) { $('#barra').hidden = true; document.body.classList.remove('emprova', 'emsala'); $('#main').innerHTML = vBaixando(); nav(); return barraCor(); }
  nav(); document.body.classList.toggle('capa', soConc || vista === 'hoje');
  const f = document.activeElement, chave = f?.closest?.('#main') && (f.id ? '#' + f.id : f.dataset.a && `[data-a="${f.dataset.a}"]` + (f.dataset.v ? `[data-v="${CSS.escape(f.dataset.v)}"]` : ''));
  const sel = f?.id && f.type === 'search' ? f.selectionStart : null;
  const naProva = !soConc && vista === 'simulados' && S.run.exam && !ui.res;
  document.body.classList.toggle('emprova', !!naProva); document.body.classList.toggle('emsala', vista === 'salas' && !!Sala);
  if (vista === 'salas' && salaNaTela()) return pintarSala();
  if (!soConc && redNaTela()) { pulso(); return barraCor(); }
  if (!soConc && aulaNaTela()) { pintarAula(); pulso(); return barraCor(); }
  $('#main').innerHTML = soConc ? vConcurso() : { hoje: vHoje, pratica: vPratica, redacao: vRedacao, mapa: vMapa, forum: vForum, admin: vAdmin, cronograma: vCronograma, apostila: vApostila, videos: vVideos, foco: vFoco, simulados: vSimulados, salas: vSalas, chances: vChances, desempenho: vDesempenho, mais: vMais }[vista]();
  if (chave) { const n = $('#main ' + chave); n?.focus({ preventScroll: true }); if (sel !== null && n) n.setSelectionRange(sel, sel); }
  if (soConc) { pulso(); return barraCor(); }
  if (vista === 'hoje') cipo();
  if (vista === 'mapa') pintarMapa(false); if (vista === 'pratica' && fimP) tocarP(); if (vista === 'redacao') pintarRed();
  if (vista === 'chances') chSaida();
  if (vista === 'salas') pintarSala();
  pintarRecs(); pintarExpl(); pintarAulas(); pulso(); barraCor();
}
let tSinc;
function aoSincronizar(mudou) {
  if (!mudou) { document.querySelectorAll('.sinc,.sinc2').forEach(s => { s.textContent = SINC[sinc]; }); return; }
  clearTimeout(tSinc);
  tSinc = setTimeout(function tentar() {
    temaDaPorta();
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) && document.activeElement.closest('#main')) { tSinc = setTimeout(tentar, 1500); return; }
    tema(); desenhar();
  }, 150);
}

// ───────── Hoje ─────────
const mat = m => `<span class="mat m-${m}">${e(NOME(m))}</span>`;
function linha(t, extra) {
  const h = hoje(), atras = !t.st && t.d < h;
  return `<div class="linha m-${t.m} ${t.st ? 'feito' : ''} ${t.d === h ? 'hj' : ''}"><div class="dia"><b>${dt(t.d).getDate()}</b><span>${DS[dt(t.d).getDay()]}</span></div>
<button class="cor" data-a="abrir" data-v="${e(t.id)}"><span class="mat">${e(NOME(t.m))}</span><span class="as">${e(t.a)}</span><span class="mut peq">${extra || (t.st ? 'Concluído em ' + curta(t.st) + (t.av && !t.av.bom ? '. Precisa repetir' : '') : atras ? 'Atrasado, era para ' + curta(t.d) : hm(t.h * 60) + ' previstas')}</span></button>
<button class="ck" data-a="feito" data-v="${e(t.id)}" aria-pressed="${!!t.st}" aria-label="${t.st ? 'Reabrir' : 'Concluir'}: ${e(t.a)}"><i></i></button></div>`;
}
function vHoje() {
  const h = hoje(), ts = topicos(), feitos = ts.filter(t => t.st).length, c = cfg();
  const doDia = ts.filter(t => t.d === h), prox = ts.filter(t => t.d > h && !t.st), atr = ts.filter(t => t.d < h && !t.st);
  const revs = ts.filter(t => { const r = proxRev(t); return r && r <= h; });
  const seg = segunda(h), dias = [0, 1, 2, 3, 4, 5, 6].map(i => { const d = mais(seg, i); return [d, minDe(l => l.dt === d)]; });
  const tot = soma(dias, d => d[1]), mx = Math.max(120, ...dias.map(d => d[1]));
  const fim = ts.length ? ts.at(-1).d : null, fp = c.prova && entre(h, c.prova);
  const nova = naoVista();
  const cartoes = (doDia.length ? doDia : prox.slice(0, 1)).map(t => {
    const doT = questoesDe(t.id), nq = doT.length, nn = doT.filter(nova).length, min = minDe(l => l.tid === t.id);
    return `<article class="hoje m-${t.m} ${t.st ? 'ok' : ''}"><div class="lb" style="justify-content:space-between">${mat(t.m)}<span class="mut">${t.d === h ? '' : cap(fmt(t.d, { weekday: 'long' })) + ', ' + longa(t.d) + '. '}${min ? hm(min) + ' de ' : ''}${hm(t.h * 60)}</span></div>
<p class="as">${e(t.a)}</p><div class="lb">${t.st ? '<strong>Concluído.</strong>' : `<button class="b p" data-a="estudar" data-v="${e(t.id)}">Começar a estudar</button>`}
<button class="b" data-a="praticar" data-v="${e(t.id)}">${nn ? 'Praticar ' + n1(nn, 'questão nova', 'questões novas') : nq ? 'Praticar de novo' : 'Criar questões'}</button>
<button class="b" data-a="apostila" data-v="${e(t.id)}">Abrir apostila</button>
<button class="b t" data-a="abrir" data-v="${e(t.id)}">Ver detalhes</button></div></article>`;
  }).join('');
  return `<header class="rio"><div class="tx"><div class="lg" data-marca>${marcaSvg()}<b>Meus estudos</b></div>${NUVEM && concurso() ? `<button class="meucargo" data-a="trocarconc"><span>${e(concurso().orgao)}</span><b>${e(cargoAtual()?.n || '')}</b><u>Trocar</u></button>` : ''}<h1>${cap(fmt(h, { weekday: 'long', day: 'numeric', month: 'long' }))}</h1>
<p>${feitos} de ${ts.length} assuntos concluídos.${fim ? ` O cronograma vai até ${longa(fim)}.` : ''}${c.prova && fp >= 0 ? ` ${fp ? (fp === 1 ? 'Falta 1 dia' : `Faltam ${fp} dias`) + ' para a prova.' : 'A prova é hoje.'}` : ''}</p></div><svg id="rio" role="img" aria-label="Progresso: ${pct(feitos, ts.length)}% do cronograma"></svg><p class="leg">Cada fruta é um assunto. Ela se abre quando você conclui.</p></header>
<div class="pg"><div class="duas"><div class="col">
${avisosAdm()}${avisoRotina()}${atr.length ? `<div class="alerta"><span><strong>${n1(atr.length, 'assunto ficou', 'assuntos ficaram')} para trás.</strong> Dá para reorganizar as datas sem refazer tudo.</span><button class="b" data-a="replanejar">Reorganizar</button></div>` : ''}
<section class="sec" id="estudo"><div class="topo"><h2>${guiado() ? 'Seu plano de hoje' : doDia.length ? 'Estudo de hoje' : prox.length ? 'Hoje está livre. O próximo estudo é este' : 'Cronograma concluído'}</h2>${chaveModo()}</div>${guiado() ? vGuia() : cartoes || '<p>Aproveite para revisar com os simulados e o caderno de erros.</p>'}</section>
<section class="sec"><div class="topo"><h2>A seguir</h2><a class="b t" href="#cronograma">Ver cronograma</a></div><div>${prox.slice(doDia.length ? 0 : 1, doDia.length ? 5 : 6).map(t => linha(t)).join('') || '<p class="mut">Nada marcado para os próximos dias.</p>'}</div></section></div>
<div class="col">${vEvolucao()}<section class="sec"><h2>${hm(tot)} nesta semana</h2><div class="dias">${dias.map(([d, m]) => `<div class="${d === h ? 'hj' : ''}" title="${hm(m)}"><span>${m ? hm(m).replace(' min', 'm') : ''}</span><i style="height:${Math.round(m / mx * 78)}px"></i>${DS[dt(d).getDay()]}</div>`).join('')}</div>
<div class="med"><div><span>Meta de ${c.meta}h</span><strong>${pct(tot, c.meta * 60)}%</strong></div><div class="bar"><i style="width:${Math.min(100, pct(tot, c.meta * 60))}%"></i></div></div></section>
${vHorario()}${CARGO === 'me' ? '<section class="sec"><h2>Prova prática</h2><p>Depois da prova escrita, tem a cozinha: uma receita em 30 minutos.</p><div class="lb"><button class="b" data-a="irpratica">Ver como se preparar</button></div></section>' : ''}${temRedacao() ? cartaoRed() : ''}<section class="sec"><h2>Revisões</h2>${revs.length ? `<div>${revs.map(t => `<div class="linha m-${t.m}" style="grid-template-columns:minmax(0,1fr) auto"><button class="cor" data-a="abrir" data-v="${e(t.id)}"><span class="mat">${e(NOME(t.m))}</span><span class="as">${e(t.a)}</span><span class="mut peq">${(t.rev || []).length + 1}ª revisão</span></button><button class="b" data-a="revisei" data-v="${e(t.id)}">Revisei</button></div>`).join('')}</div>` : '<p class="mut">Nenhuma para hoje. Cada assunto concluído volta para revisão depois de 1, 7 e 30 dias.</p>'}</section>
<section class="sec"><h2>Caderno de erros</h2>${caderno().length ? `<p>${n1(caderno().length, 'questão espera', 'questões esperam')} por você.</p><div><button class="b" data-a="erros">Refazer erradas</button></div>` : '<p class="mut">As questões que você errar ficam aqui até você acertá-las duas vezes seguidas.</p>'}</section></div></div></div>`;
}
// O cipó: cada fruta é um assunto do cronograma, na ordem das datas. Concluído, ela se abre.
function cipo() {
  const s = $('#rio'); if (!s) return;
  const W = s.clientWidth; if (!W) return;
  const ts = topicos(), h = hoje(), prox = (ts.find(t => t.d >= h && !t.st) || {}).id, vao = W < 560 ? 27 : 38, passo = vao + 8, n = Math.max(1, Math.floor((W - 24) / vao)), g = (W - 24) / n, rows = Math.ceil(ts.length / n) || 1, H = rows * passo + 14;
  const pos = i => { const l = Math.floor(i / n), c = i % n, x = 12 + g * ((l % 2 ? n - 1 - c : c) + .5); return [x, 10 + passo * (l + .5) + Math.sin(x / 46 + l) * 4]; };
  let d = ''; for (let i = 0; i < ts.length; i++) { const [x, y] = pos(i); d += !i ? `M${x},${y}` : i % n ? `L${x},${y}` : `C${l1(i)}`; }
  function l1(i) { const [a, b] = pos(i - 1), [x, y] = pos(i), k = Math.floor(i / n) % 2 ? g * .9 : -g * .9; return `${a + k},${b} ${x + k},${y} ${x},${y}`; }
  s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.style.height = H + 'px';
  const r = vao * .33;
  s.innerHTML = `<path d="${d}" fill="none" stroke="var(--cipo)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>` + ts.map((t, i) => { const [x, y] = pos(i), at = t.id === prox; return `<g class="gr" data-a="abrir" data-v="${e(t.id)}"><title>${e(curta(t.d) + ': ' + t.a)}</title>${at ? `<circle cx="${x}" cy="${y}" r="${r + 5}" fill="none" stroke="var(--her-ink)" stroke-width="3"/>` : ''}${t.st ? fruta(x, y, r / 25 * 1.12) : `<circle cx="${x}" cy="${y}" r="${at ? r : r * .74}" fill="${at ? '#dc2b2b' : 'var(--broto)'}"/>`}</g>`; }).join('');
}

// ───────── Cronograma ─────────
const filtrados = () => {
  const h = hoje(), b = ui.busca.toLowerCase();
  return topicos().filter(t => (!ui.mat || t.m === ui.mat) && (!b || (t.a + ' ' + (t.nota || '')).toLowerCase().includes(b)) &&
    (!ui.sit || (ui.sit === 'feito' ? t.st : ui.sit === 'atrasado' ? !t.st && t.d < h : !t.st)));
};
const opMat = (v, todasTxt) => (todasTxt ? `<option value="">${todasTxt}</option>` : '') + Object.entries(MAT).map(([k, n]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${n}</option>`).join('');
function vCronograma() {
  const ts = filtrados(), h = hoje(); let corpo = '';
  if (ui.modo === 'lista') {
    let sem = '';
    for (const t of ts) {
      const s = segunda(t.d);
      if (s !== sem) { corpo += (sem ? '</div></section>' : '') + '<section>'; sem = s; const da = ts.filter(x => segunda(x.d) === s); corpo += `<div class="sem"><h2>${s === segunda(h) ? 'Esta semana' : curta(s) + ' a ' + curta(mais(s, 6))}</h2><span class="mut num">${da.filter(x => x.st).length} de ${da.length}</span></div><div>`; }
      corpo += ui.ed ? linhaEd(t) : linha(t);
    }
    if (sem) corpo += '</div></section>';
    corpo = `${ui.ed ? barraSel() : ''}<div class="${ui.ed ? 'edl' : ''}">${corpo || (topicos().length ? '<p>Nenhum assunto com esses filtros. Mude a busca ou a situação para ver mais.</p>' : '<div class="vazio"><p><strong>Seu cronograma está vazio.</strong></p><p class="mut">Crie o primeiro assunto ou traga de volta o cronograma do edital.</p><div class="lb"><button class="b p" data-a="novo">Novo assunto</button><button class="b" data-a="original">Usar o cronograma do edital</button></div></div>')}</div>`;
  } else {
    const mes = ui.mes ||= h.slice(0, 7), pri = mes + '-01', ini = segunda(pri);
    corpo = `<div class="lb nm"><button class="b" data-a="mes" data-v="-1" aria-label="Mês anterior">‹</button><h2>${cap(fmt(pri, { month: 'long', year: 'numeric' }))}</h2><button class="b" data-a="mes" data-v="1" aria-label="Próximo mês">›</button></div>
<div class="mes">${['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'].map(d => `<div class="cab">${d}</div>`).join('')}${Array.from({ length: 42 }, (_, i) => mais(ini, i)).filter((d, i) => i < 35 || d.slice(0, 7) === mes || mais(ini, 35).slice(0, 7) === mes).map(d => `<div class="${d.slice(0, 7) !== mes ? 'fora' : ''} ${d === h ? 'hj' : ''}" data-dia="${d}" data-a="dia" data-v="${d}"><button class="nd" data-a="dia" data-v="${d}" aria-label="${longa(d)}: ver, adicionar ou mover assuntos">${dt(d).getDate()}</button>${ts.filter(t => t.d === d).map(t => `<button draggable="true" data-arr class="m-${t.m} ${t.st ? 'feito' : ''}" data-a="abrir" data-v="${e(t.id)}" aria-label="${e(NOME(t.m) + ': ' + t.a)}"><b class="sig">${SIGLA[t.m]}</b><span>${silabas(e(t.a))}</span></button>`).join('')}</div>`).join('')}</div><p class="mut peq dica">Toque em um assunto para estudar. Toque no número do dia para adicionar, mover ou excluir.${TOQUE.matches ? '' : ' Também dá para arrastar um assunto para outro dia.'}</p>`;
  }
  return `<div class="pg"><div class="topo"><h1>Cronograma</h1><div class="lb"><button class="b" data-a="organizar">Organizar</button><button class="b" data-a="editarcron" aria-pressed="${!!ui.ed}">${ui.ed ? 'Sair da edição' : 'Editar'}</button><button class="b p" data-a="novo">Novo assunto</button></div></div>
<div class="filtros"><label>Buscar<input type="search" id="busca" data-c="busca" value="${e(ui.busca)}" placeholder="Buscar assunto"></label><label>Matéria<select id="fmat" data-c="mat">${opMat(ui.mat, 'Todas')}</select></label>
<label>Situação<select id="fsit" data-c="sit">${[['', 'Todas'], ['pendente', 'Pendentes'], ['atrasado', 'Atrasados'], ['feito', 'Concluídos']].map(([k, n]) => `<option value="${k}" ${k === ui.sit ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
<div class="seg">${[['lista', 'Lista'], ['mes', 'Mês']].map(([k, n]) => `<button data-a="modo" data-v="${k}" aria-pressed="${ui.modo === k}">${n}</button>`).join('')}</div></div>${corpo}</div>`;
}
// Janela do assunto: o que é, em que etapa está e o botão para estudar.
function dTopico(id) {
  const t = topico(id); if (!t) return; const h = hoje(), x = est(id), [s, ds] = sitDe(t), min = minDe(l => l.tid === id), p = S.exams[x.sim], hist = deEstudo(id); let v = 0, ok = 0;
  { const d = dominio(); for (const q of questoesDe(id)) if (d[q.id]) { v += d[q.id].v; ok += d[q.id].ok; } }
  const et = [['Leitura', x.lido ? `Feita em ${hm(Math.max(1, gasto(x) / 60))}` : x.ks?.length ? 'Começada' : RESUMOS[id] ? `Resumo de ${minRes(id)} min e outros materiais` : 'Apostilas do assunto', !!x.lido], ['Simulado', p ? `${pct(p.qs.filter(i => p.r[i] === 0).length, p.qs.length)}% de acerto` : '5 a 10 questões do assunto', !!p], ['Conclusão', t.st ? `Em ${curta(t.st)}${t.av && !t.av.bom ? ', com pendência' : ''}` : 'Com a avaliação do seu estudo', !!t.st]];
  abrir(`<div class="f dass m-${t.m}"><div class="cabass">${mat(t.m)}<h2 id="dlg-t">${e(t.a)}</h2><p class="mut">${cap(fmt(t.d, { weekday: 'long', day: 'numeric', month: 'long' }))}, ${hm(t.h * 60)} previstas.${s === 'depois' ? '' : ` <b class="s-${s}">${ds}.</b>`}</p></div>
<ol class="passos">${et.map(([a, b, f], i) => `<li class="${f ? 'ok' : ''}"><i aria-hidden="true">${f ? '✓' : i + 1}</i><span><strong>${a}</strong><span class="mut">${b}</span></span></li>`).join('')}</ol>
<button class="b p grande" data-a="estudar" data-v="${e(id)}">${T()?.tid === id ? 'Voltar ao estudo' : t.st ? 'Estudar de novo' : x.ks?.length || x.lido ? 'Continuar de onde parei' : 'Estudar'}</button>
<p class="mut peq">${min ? hm(min) + ' estudadas' : 'Sem tempo registrado'}. ${v ? `${ok} de ${v} respostas certas.` : 'Nenhuma questão respondida.'}${hist.length > 1 ? ` Simulados deste assunto: ${hist.slice(-5).map(p => pct(p.qs.filter(i => p.r[i] === 0).length, p.qs.length) + '%').join(', depois ')}.` : ''}${t.st && proxRev(t) ? ` Próxima revisão em ${curta(proxRev(t))}.` : ''}</p>
${(t.nota || '').trim() ? `<div class="notaass"><strong>Suas anotações</strong><p class="ler">${e(t.nota)}</p></div>` : ''}
<form data-f="ideia" data-v="${e(id)}" class="ideias"><label for="ideia">Suas palavras-chave, que aparecem no mapa</label>${(t.ideias || []).length ? `<div class="chipsi">${t.ideias.map((i, k) => `<button type="button" data-a="tiraideia" data-v="${e(id)}|${k}" aria-label="Tirar ${e(i)}">${e(i)}<span aria-hidden="true">✕</span></button>`).join('')}</div>` : ''}<div class="lin3"><input id="ideia" name="i" maxlength="60" placeholder="Ex.: LIMPE" autocomplete="off"><button class="b">Adicionar</button></div></form>
<div class="lb"><button class="b" data-a="editar" data-v="${e(id)}">Editar</button><button class="b" data-a="apostila" data-v="${e(id)}">Apostila</button>${videosDo(id).length ? `<button class="b" data-a="aula" data-v="${e(videosDo(id)[0].id)}">Videoaula</button>` : ''}<button class="b" data-a="praticar" data-v="${e(id)}">Treinar questões</button>${NUVEM && sessao() ? `<button class="b" data-a="duvidade" data-v="${e(id)}">Tirar dúvida</button>` : ''}${t.st ? `<button class="b" data-a="feito" data-v="${e(id)}">Reabrir</button>` : ''}<button class="b t x" data-a="excluir" data-v="${e(id)}">Excluir</button></div></div>`);
}
// Reorganização: devolve [[id, novaData], ...]
function plano(tipo, h = hoje()) {
  const pen = topicos().filter(t => !t.st), atr = pen.filter(t => t.d < h); if (!atr.length) return [];
  if (tipo === 'livres') {
    const oc = new Set(topicos().filter(t => t.d >= h).map(t => t.d)); let d = h;
    return atr.map(t => { while (oc.has(d)) d = mais(d, 1); oc.add(d); return [t.id, d]; });
  }
  const datas = pen.filter(t => t.d >= h).map(t => t.d); let d = datas.at(-1) || mais(h, -1);
  while (datas.length < pen.length) { d = mais(d, 1); if (dt(d).getDay()) datas.push(d); }
  return pen.map((t, i) => [t.id, datas[i]]);
}
// Cronograma recomeçado hoje: mantém a ordem e as folgas, sem domingos, e termina antes da prova. Sem dias para todos, junta assuntos no mesmo dia.
function recomeco(h = hoje(), ids) {      // ids: só estes assuntos
  const ts = topicos().filter(t => !ids || ids.has(t.id)), n = ts.length, prova = cfg().prova; if (!ts.some(t => t.d < h)) return [];
  const livres = []; for (let d = h; d < prova; d = mais(d, 1)) if (dt(d).getDay()) livres.push(d);
  if (!livres.length) return plano('empurrar', h);
  if (livres.length < n) return ts.map((t, i) => [t.id, livres[Math.floor(i * livres.length / n)]]);
  const datas = new Set(ts.map(t => t.d).filter(d => livres.includes(d)));
  for (let i = livres.length; datas.size < n;) datas.add(livres[--i]);
  const l = [...datas].sort(); return ts.map((t, i) => [t.id, l[i]]);
}
function dReplanejar() {
  const a = plano('livres'), b = plano('empurrar'), fim = p => longa(p.reduce((m, x) => x[1] > m ? x[1] : m, topicos().at(-1).d));
  abrir(`<div class="f"><h2 id="dlg-t">Reorganizar datas</h2>${a.length ? `<p>${n1(a.length, 'assunto atrasado', 'assuntos atrasados')}. Escolha como encaixar:</p>
<div class="opc"><button data-a="aplicar" data-v="livres"><h3>Usar os dias livres</h3><span class="mut">Cada atrasado vai para o próximo dia sem estudo, domingos incluídos. O restante não muda. Termina em ${fim(a)}.</span></button>
<button data-a="aplicar" data-v="empurrar"><h3>Empurrar o cronograma</h3><span class="mut">Mantém a ordem dos assuntos, um por dia, e avança as datas. Termina em ${fim(b)}.</span></button></div>` : '<p>Nada está atrasado. Para mudar uma data, abra o assunto no cronograma.</p>'}<div><button class="b" data-a="fechar">Voltar</button></div></div>`);
}

// ───────── Apostila ─────────
const codigos = l => (l || '').split(' ').filter(k => MATERIAIS[k] && !oculto.has('mat:' + k));
const materiais = l => codigos(l).map(k => MATERIAIS[k]);
const simples = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const TIPO = { pagina: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M6.5 6.6h.01M9.5 6.6h.01"/>', lei: '<path d="M12 4v16M8 20h8M5 7h14M5 7l-3 7a3.2 3.2 0 0 0 6 0zM19 7l-3 7a3.2 3.2 0 0 0 6 0z"/>', jornal: '<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 12.5h7M7 16h4"/>', livro: '<path d="M5 4h13v16H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h11"/>' };
const SELO = '<svg class="pdf" viewBox="0 0 30 36" aria-hidden="true"><path d="M4 0h15l11 11v21a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4z" fill="#fff"/><path d="M19 0v8a3 3 0 0 0 3 3h8z" fill="#e3b0b0"/><rect y="17" width="30" height="13" fill="#d3202a"/><text x="15" y="27.4" text-anchor="middle" font-family="Arial,sans-serif" font-size="10.5" font-weight="700" fill="#fff">PDF</text></svg>';
// Capa: a primeira página do PDF ou, para páginas da internet e leis, uma capa desenhada na cor da matéria.
function capa(k, m) {
  const [t, de, tipo, u] = MATERIAIS[k], p = PDFS[k], l = lidos()[k], aqui = abreAqui(k);
  const tp = /lei|norma/i.test(tipo) ? 'lei' : /Report|Artigo/.test(tipo) ? 'jornal' : /Livro|Curso|livros/.test(tipo) ? 'livro' : 'pagina';
  const dentro = `<span class="ca">${p ? `<img src="apostilas/capas/${k}.webp" alt="" loading="lazy" decoding="async">${SELO}${l ? `<span class="li"><i style="width:${Math.max(3, pct(l.p, l.n))}%"></i></span>` : ''}` : `<span class="arte"><svg viewBox="0 0 24 24" aria-hidden="true">${TIPO[tp]}</svg><b>${silabas(e(t))}</b></span>`}</span>${p ? `<span class="tt">${e(t)}</span>` : ''}<span class="mut">${l ? `Página ${l.p} de ${l.n}` : p ? n1(p[0], 'página', 'páginas') + (aqui ? '' : ', abre fora daqui') : e(de)}</span>${OFICIAL.has(k) ? seloEdital() : ''}`;
  return aqui || temBaixado(k) ? `<div class="cpm"><button class="cp m-${m}" data-a="ler" data-v="${k}">${dentro}</button>${botaoBx(k, t)}</div>` : `<a class="cp m-${m}" data-k="${k}" ${p ? `data-a="lafora" data-v="${k}" ` : ''}href="${e(u)}" target="_blank" rel="noopener noreferrer">${dentro}<span class="so"> (abre em outra aba)</span></a>`;
}
const estante = (ks, m, antes = '') => `<div class="prat">${antes}${[...ks].sort((a, b) => !!PDFS[b] - !!PDFS[a]).map(k => capa(k, m)).join('')}</div>`;
function vApostila() {
  const h = hoje(), ts = topicos(), b = simples(ui.abusca.trim());
  ui.amat ??= (ts.find(t => t.d >= h && !t.st) || ts[0])?.m || '';
  const acha = ks => ks.some(k => simples(MATERIAIS[k][0] + ' ' + MATERIAIS[k][1]).includes(b));
  const meus = minhas(), achaMeu = x => simples(x.t).includes(b);
  const secoes = Object.keys(MAT).filter(m => !ui.amat || m === ui.amat).map(m => {
    const l = ts.filter(t => t.m === m).map(t => [t, codigos(AP_ASSUNTO[t.id]), meus.filter(x => x.tid === t.id)]).filter(([t, ks, mx]) => !b || simples(t.a).includes(b) || acha(ks) || mx.some(achaMeu));
    const ga = apostilasAdm(m).filter(x => !b || achaMeu(x.dados)), g = codigos(AP_MAT[m]).filter(k => !b || acha([k])), mg = meus.filter(x => x.m === m && !topico(x.tid) && (!b || achaMeu(x)));
    return !l.length && !g.length && !mg.length && !ga.length ? '' : `<section class="sec m-${m}">${g.length || mg.length || ga.length ? `<div class="geral"><h2>${NOME(m)}</h2><p>Para a matéria inteira</p>${estante(g, m, mg.map(capaMinha).join('') + ga.map(capaAdm).join(''))}${b ? '' : vBiblio(m)}</div>` : `<h2>${NOME(m)}</h2>`}<div>${l.map(([t, ks, mx]) => `<article class="assunto" id="ap-${e(t.id)}" tabindex="-1"><div><h3>${e(t.a)}</h3><p class="mut peq">${t.st ? 'Concluído em ' + curta(t.st) : t.d === h ? 'Estudo de hoje' : 'Marcado para ' + curta(t.d)}</p></div>${ks.length || mx.length || RESUMOS[t.id] ? estante(ks, m, capaResumo(t) + mx.map(capaMinha).join('')) : '<p class="mut">Sem material próprio. Use os da matéria inteira.</p>'}<div class="lb"><button class="b" data-a="estudar" data-v="${e(t.id)}">Estudar com cronômetro</button><button class="b t" data-a="abrir" data-v="${e(t.id)}">Anotações</button></div></article>`).join('')}</div></section>`;
  }).join('');
  const meio = b ? [] : Object.entries(lidos()).filter(([k]) => !k.startsWith('sala:') && ficha(k)).sort((x, y) => y[1].ts - x[1].ts).slice(0, 8).map(x => x[0]);
  return `<div class="pg"><div class="topo"><h1>Apostila</h1>${podeAnexar() ? '<button class="b p" data-a="anexar">Anexar apostila</button>' : ''}</div><div class="sec"><input type="search" id="abusca" data-c="abusca" value="${e(ui.abusca)}" placeholder="Buscar assunto, livro ou lei" aria-label="Buscar na apostila">
<p class="legselo">${seloEdital()} <span class="mut">marca as obras que o próprio edital manda estudar.</span></p><div class="chips" role="group" aria-label="Matéria">${[['', 'Todas'], ...Object.entries(MAT)].map(([k, n]) => `<button class="${k ? 'm-' + k : ''}" data-a="amat" data-v="${k}" aria-pressed="${ui.amat === k}">${n}</button>`).join('')}</div></div>
${vFaixaBx()}${meio.length ? `<section class="sec"><h2>Continuar lendo</h2><div class="prat">${meio.map(k => k.startsWith('meu:') ? capaMinha({ ...S.pdfs[k.slice(4)], id: k.slice(4) }) : capa(k, 'sim')).join('')}</div></section>` : ''}
${secoes || '<p>Nenhum material com essa busca. Tente outra palavra ou escolha “Todas”.</p>'}</div>`;
}

// ───────── Foco ─────────
const T = () => S.run.timer;
const decorrido = t => t.acc + (t.since ? (Date.now() - t.since) / 1000 : 0);
function iniciarFoco(tid, m, foco, pausa, et) {
  salvar('run', 'timer', { k: uid('t'), n: 0, tid: tid || '', m, foco, pausa, acc: 0, since: Date.now(), desc: 0, ...(et ? { et: 1 } : {}) }); fechar(); ir('foco'); desenhar();
}
function registrar(id, min, t) { if (min >= 1) salvar('logs', id, { dt: hoje(), min: Math.round(min), tid: t.tid || '', m: t.m, ts: Date.now() }); }
let audio;
function sino() { try { audio ||= new AudioContext(); [0, .35, .7].forEach((q, i) => { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = [523, 659, 784][i]; o.connect(g).connect(audio.destination); const a = audio.currentTime + q; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(.16, a + .03); g.gain.exponentialRampToValueAtTime(.001, a + .9); o.start(a); o.stop(a + 1); }); } catch { /* som indisponível */ } }
let sonoAviso = 0;
function pulso() {
  if (trancado()) return; rotina();
  const t = T(), b = $('#barra'), x = S.run.exam;
  if (t && !t.desc && t.foco && decorrido(t) >= t.foco * 60 && !(t.et && S.run.sim)) {      // no meio de um simulado do assunto, o descanso espera
    registrar(t.k + '-' + t.n, t.et ? Math.min(decorrido(t) / 60, t.foco + 60) : t.foco, t);
    salvar('run', 'timer', { ...t, n: t.n + 1, tt: tot(t), acc: 0, since: null, desc: Date.now() + t.pausa * 6e4 });
    sino(); aviso(`Bloco de ${t.foco} minutos registrado. Hora de descansar.`); return desenhar();
  }
  if (t?.desc && t.desc <= Date.now() && sonoAviso !== t.desc) { if (Date.now() - t.desc < 5000) sino(); sonoAviso = t.desc; if (vista === 'foco') return desenhar(); }
  const seg = !t ? 0 : t.desc ? (t.desc - Date.now()) / 1000 : t.foco && !t.et ? t.foco * 60 - decorrido(t) : decorrido(t);
  { const r = $('#rel2'); if (r && t) r.textContent = rel(decorrido(t)); }
  const el = $('#rel'); if (el && t) { el.textContent = rel(seg); const a = $('.agua'); if (a) a.style.height = (t.desc ? 100 : t.foco ? decorrido(t) / (t.foco * 60) * 100 : Math.min(100, decorrido(t) / 72)) + '%'; }
  b.hidden = !t || vista === 'foco' || (vista === 'simulados' && !!x);
  if (!b.hidden) { const txt = rel(seg), st = t.desc ? 'Descanso' : t.since ? 'Estudando' : 'Pausado'; if (!b.firstChild || b.dataset.s !== st) { b.dataset.s = st; b.innerHTML = `<a href="#foco"><b></b><span>${st}</span></a>${t.desc ? '' : `<button class="b" data-a="pausar">${t.since ? 'Pausar' : 'Continuar'}</button>`}`; } b.querySelector('b').textContent = txt; }
  document.title = t?.since ? rel(seg) + ' Meus estudos' : 'Meus estudos';
  const r = $('#exrel'); pulsoRivais(x);
  if (r && x) { const u = x.acc + (x.since ? (Date.now() - x.since) / 1000 : 0); r.textContent = rel(x.lim ? x.lim - u : u); if (x.lim && u >= x.lim) { aviso('Tempo esgotado. A prova foi entregue.'); entregar(); } }
}
setInterval(pulso, 1000);
function vFoco() {
  if (emEstudo()) return vEstudo();
  const t = T(), h = hoje(), ts = topicos(); let topo;
  if (t) {
    const tp = t.tid && topico(t.tid), fimD = t.desc && t.desc <= Date.now();
    topo = `<section class="relogio"><div class="agua" style="height:0"></div><p class="as">${tp ? e(NOME(tp.m)) + ': ' + e(tp.a) : e(NOME(t.m))}</p><div class="t" id="rel" role="timer">00:00</div>
<p>${t.desc ? (fimD ? 'Descanso terminado.' : 'Descanso. Levante, beba água e olhe para longe.') : t.since ? (t.foco ? `Bloco ${t.n + 1}, ${t.foco} minutos` : 'Tempo livre') : 'Pausado'}</p>
<div class="lb" style="justify-content:center">${t.desc ? '<button class="b p" data-a="voltarfoco">Começar o próximo bloco</button>' : `<button class="b p" data-a="pausar">${t.since ? 'Pausar' : 'Continuar'}</button>`}<button class="b" data-a="encerrar">Encerrar</button></div></section>`;
  } else {
    const op = ts.filter(x => !x.st || x.d === h), at = (op.find(x => x.d === h) || op.find(x => x.d > h) || op[0])?.id;
    topo = `<form class="sec" data-f="foco" style="max-width:46rem"><label>O que você vai estudar?<select name="tid" id="ftid">${op.map(x => `<option value="${e(x.id)}" ${x.id === at ? 'selected' : ''}>${x.d === h ? 'Hoje' : curta(x.d)}: ${e(x.a)}</option>`).join('')}${Object.entries(MAT).map(([k, n]) => `<option value="m:${k}">${n} (assunto livre)</option>`).join('')}</select></label>
<label>Ritmo<select name="r" id="fr"><option value="25-5">25 min de foco, 5 de descanso</option><option value="50-10" selected>50 min de foco, 10 de descanso</option><option value="0-0">Contagem livre, sem alarme</option></select></label>
<div class="lb"><button class="b p">Iniciar cronômetro</button><button type="button" class="b" data-a="manual">Registrar tempo já estudado</button></div></form>`;
  }
  const ls = registros().sort((a, b) => b.ts - a.ts).slice(0, 12);
  return `<div class="pg"><h1>Foco</h1>${topo}<section class="sec"><div class="topo"><h2>Tempo registrado</h2><span class="mut">Hoje: ${hm(minDe(l => l.dt === h))}</span></div><div>${ls.map(l => `<div class="linha m-${l.m}" style="grid-template-columns:4.2rem minmax(0,1fr) auto"><strong class="num">${hm(l.min)}</strong><div>${mat(l.m)}<div class="mut peq">${curta(l.dt)}${l.tid && topico(l.tid) ? '. ' + e(topico(l.tid).a) : ''}</div></div><button class="b t x" data-a="apagalog" data-v="${e(l.id)}">Apagar</button></div>`).join('') || '<p class="mut">Seu primeiro bloco aparece aqui assim que terminar.</p>'}</div></section></div>`;
}
function dTempo(min, tid, m, fim) {
  abrir(`<form data-f="tempo" data-v="${fim ? 'fim' : ''}"><h2 id="dlg-t">${fim ? 'Encerrar estudo' : 'Registrar tempo'}</h2><label>Assunto<select name="tid" id="xt">${topicos().map(t => `<option value="${e(t.id)}" ${t.id === tid ? 'selected' : ''}>${curta(t.d)}: ${e(t.a)}</option>`).join('')}${Object.entries(MAT).map(([k, n]) => `<option value="m:${k}" ${!tid && k === m ? 'selected' : ''}>${n} (assunto livre)</option>`).join('')}</select></label>
<div class="cam"><label>Minutos<input type="number" name="min" id="xm" min="${fim ? 0 : 1}" max="900" value="${min}" required></label><label>Data<input type="date" name="dt" id="xd" value="${hoje()}" max="${hoje()}" required></label></div>
<div class="lb"><button class="b p">Salvar tempo</button>${fim ? '<button type="button" class="b t x" data-a="descartar">Descartar</button>' : ''}<button type="button" class="b" data-a="fechar">Voltar</button></div></form>`);
}

// ───────── Simulados ─────────
function comecar(tit, qs, o = {}) {
  if (!qs.length) return aviso('Não há questões para essa escolha.'); conferirSimulado(tit, qs, o.n);
  const nota = notas(), ja = o.erros ? [] : qs.filter(q => nota(q) > 0).map(q => q.id);
  const vai = () => { ui.res = null; guardarVistas(S.run.exam); salvar('run', 'exam', { id: uid('x'), tit, qs: qs.map(q => q.id), r: {}, mk: {}, cut: {}, pos: 0, vi: { 0: 1 }, ja, lim: o.lim || 0, treino: !!o.treino, edital: !!o.edital, ...(o.edital && rivaisOn() && { riv: escalar(), rit: { t: 0, u: 0, v: 1 / (qs.length * 90), e: {} } }), acc: 0, since: Date.now(), ini: Date.now() }); registrarLog('simulado_comecou', { tit: tit.slice(0, 80), n: qs.length }); fechar(); ir('simulados'); desenhar(); scrollTo(0, 0); const av = o.aviso || (ja.length && !o.refazer ? `Você já viu quase tudo daqui: ${n1(ja.length, 'questão é repetida', 'questões são repetidas')}.` : ''); if (av) aviso(av); };
  if (S.run.exam) perguntar('Há um simulado em andamento', `“${S.run.exam.tit}” será descartado, sem contar no seu desempenho. O próximo traz outras questões.`, 'Descartar e começar', vai); else vai();
}
// Treino só com questões que a pessoa ainda não viu. Com menos de 5, completa com novas da mesma matéria; sem nenhuma, pergunta o que fazer.
function treinar(tit, cands, n, o = {}) {
  const nova = naoVista(), novas = cands.filter(nova), ms = new Set(cands.map(q => q.m)), l = sortear(novas, n), min = Math.min(5, n);
  const outras = todas().filter(q => ms.has(q.m) && !q.t && nova(q) && !cands.includes(q));
  if (!cands.length) return aviso('Não há questões para essa escolha.');
  if (!l.length) return dEsgotou(tit, cands, n, outras, ms, o);
  const mais5 = l.length < min ? sortear(outras, min - l.length) : [];
  comecar(tit, agrupar([...l, ...mais5]), { ...o, aviso: mais5.length ? `Só ${n1(l.length, 'questão nova', 'questões novas')} deste assunto. ${n1(mais5.length, 'outra vem', 'outras vêm')} da mesma matéria.` : l.length < n && o.pediu ? `Restam ${n1(l.length, 'questão nova', 'questões novas')} para essa escolha.` : '' });
}
let esgotou = null;
function dEsgotou(tit, cands, n, outras, ms, o) {
  const nova = naoVista(), resto = outras.length ? outras : todas().filter(q => !q.t && nova(q)), nome = outras.length && ms.size === 1 ? NOME([...ms][0]) : 'outras matérias'; esgotou = { tit, cands, n, resto, nome, o };
  abrir(`<div class="f"><h2 id="dlg-t">Você já viu todas as questões daqui</h2><p class="as">${e(tit)}</p><p>${cands.length === 1 ? 'Era 1 questão, e você já passou por ela.' : `Eram ${cands.length} questões, e você já passou por todas.`} O que você quer fazer agora?</p><div class="lb">${resto.length ? `<button class="b p" data-a="esgnovas">Questões novas de ${e(nome)}</button>` : ''}<button class="b" data-a="esgrefazer">Refazer estas</button><button class="b" data-a="fechar">Voltar</button></div></div>`);
}
const setEx = o => { const x = marcarRitmo({ ...S.run.exam, ...o }); salvar('run', 'exam', { ...x, vi: { ...x.vi, [x.pos]: 1 } }); desenhar(); };
function entregar() {
  const x = S.run.exam; if (!x) return;
  const qs = x.treino ? x.qs.filter(i => i in x.r) : x.qs, used = Math.round(x.acc + (x.since ? (Date.now() - x.since) / 1000 : 0));
  if (x.treino) guardarVistas({ ...x, r: {} }); salvar('run', 'exam', null); fechar();
  if (!qs.length) { ui.res = null; return desenhar(); }
  salvar('exams', x.id, { ts: Date.now(), dt: hoje(), tit: x.tit, qs, r: x.r, used: x.lim ? Math.min(used, x.lim) : used, lim: x.lim, treino: x.treino, edital: !!x.edital, ...(x.riv && { riv: resumoRivais(x) }) });
  { const ok = qs.filter(i => x.r[i] === 0).length; registrarLog('simulado_entregou', { tit: x.tit.slice(0, 80), n: qs.length, ok, br: qs.filter(i => !(i in x.r)).length, seg: used }); }
  if (used >= 60) salvar('logs', 'l' + x.id, { dt: hoje(), min: Math.round((x.lim ? Math.min(used, x.lim) : used) / 60), tid: '', m: 'sim', ts: Date.now() });
  ui.res = x.id; ui.resFiltro = 'erradas'; desenhar(); scrollTo(0, 0);
}
function blocoQ(q, r, aberto, cut = {}, pre = '') {      // aberto: mostra gabarito; pre: de quem são os botões
  const o = ordem(q), gab = q.rec && !aberto;
  return `${seloQ(q)}${!q.t ? '' : RECORTES[q.t] ? `<details class="fontes apoiorec" open><summary>Texto de apoio</summary><p class="mut peq">${e(TEXTOS[q.t])}</p>${recorte(q.t)}</details>` : `<div class="apoio ler" tabindex="0" aria-label="Texto de apoio">${e(TEXTOS[q.t])}</div>`}${q.rec ? recorte(q.rec) : `<p class="ler">${e(q.q)}</p>`}<div class="alts ${q.rec ? 'letras' : ''}">${o.map((k, i) => {
    const L = 'ABCDE'[i], c = aberto ? (k === 0 ? 'certa' : k === r ? 'errada' : '') : k === r ? 'sel' : '', cc = !aberto && cut[k];
    return `<div class="alt ${c} ${cc ? 'cut' : ''} ${pre === 'fo' ? 'semr' : ''}"><button data-a="${pre}resp" data-v="${k}" ${aberto ? 'disabled' : ''} aria-pressed="${k === r}" ${gab ? `aria-label="Alternativa ${L}"` : ''}><u>${L}</u><span>${q.rec ? '' : e(q.a[k])}${aberto && k === 0 ? ' <strong class="peq">(gabarito)</strong>' : aberto && k === r ? ' <strong class="peq">(sua resposta)</strong>' : ''}</span></button>${aberto || pre === 'fo' ? '' : `<button class="risco" data-a="${pre}cortar" data-v="${k}" aria-pressed="${!!cc}" aria-label="Eliminar alternativa ${L}" title="Eliminar alternativa">${cc ? '↺' : '✕'}</button>`}</div>`;
  }).join('')}</div>`;
}
function vProva() {
  const x = S.run.exam, qs = x.qs.map(questao), q = qs[x.pos], n = qs.length, resp = Object.keys(x.r).length;
  if (!q) return `<div class="pg"><h1>Questão indisponível</h1><div><button class="b p" data-a="passo" data-v="1">Próxima questão</button> <button class="b" data-a="entregar">Encerrar</button></div></div>`;
  const ab = x.treino && q.id in x.r;
  return `<div class="ex-topo"><div><strong>${e(x.tit)}</strong><div class="mut peq">${resp} de ${n} respondidas</div></div><div class="lb"><span class="t" id="exrel" role="timer"></span><button class="b" data-a="pausaex">${x.since ? 'Pausar' : 'Continuar'}</button><button class="b p" data-a="entregar">${x.treino ? 'Encerrar treino' : 'Entregar prova'}</button></div></div>
<div class="pg">${salaProva(x)}${!x.since ? '<div class="sec"><h1>Prova pausada</h1><p>As questões ficam escondidas até você continuar. O tempo está parado.</p><div><button class="b p" data-a="pausaex">Continuar</button></div></div>' : `<div class="ex"><article class="folha"><div class="topo"><h2>Questão ${x.pos + 1} de ${n}</h2>${mat(q.m)}</div>${x.ja?.includes(q.id) ? '<p class="mut peq">Você já viu esta questão.</p>' : ''}${blocoQ(q, x.r[q.id], ab, x.cut[q.id])}${ab ? coment(q, false, x.r[q.id]) : ''}
<div class="lb passo"><button class="b" data-a="passo" data-v="-1" ${x.pos ? '' : 'disabled'}>Anterior</button><button class="b" data-a="marcar" aria-pressed="${!!x.mk[q.id]}">${x.mk[q.id] ? 'Desmarcar' : 'Rever depois'}</button><button class="b p" data-a="${x.pos < n - 1 ? 'passo' : 'entregar'}" data-v="1">${x.pos < n - 1 ? 'Próxima' : x.treino ? 'Encerrar' : 'Entregar'}</button></div></article>
<aside class="mapa"><h3>Cartão de respostas</h3><div>${qs.map((k, i) => { const id = x.qs[i], r = x.r[id]; return `<button class="${id in x.r ? (x.treino ? (r === 0 ? 'c' : 'e') : 'r') : ''} ${x.mk[id] ? 'k' : ''} ${i === x.pos ? 'a' : ''}" data-a="irq" data-v="${i}" aria-label="Questão ${i + 1}${id in x.r ? ', respondida' : ''}${x.mk[id] ? ', marcada para rever' : ''}">${i + 1}</button>`; }).join('')}</div><p class="mut peq">Borda tracejada: rever depois. No teclado, use A a E para responder e as setas para mudar de questão.</p></aside></div>`}</div>`;
}
// Nota com os pesos do edital: aprova com metade dos pontos e sem zerar nenhum bloco (gerais e específicos).
function notaEdital(p) {
  const l = p.qs.map(i => [questao(i)?.m, p.r[i] === 0]).filter(([m]) => PESO[m]);
  const pts = f => soma(l.filter(f), ([m]) => PESO[m]), total = pts(() => true), feitos = pts(([, ok]) => ok);
  const zerou = [['Conhecimentos Gerais', ([m]) => m !== 'ce' && m !== 'ped'], ['Conhecimentos Pedagógicos', ([m]) => m === 'ped'], ['Conhecimentos Específicos', ([m]) => m === 'ce']].filter(([, f]) => l.some(f) && !l.some(x => f(x) && x[1])).map(x => x[0]);
  return { feitos, total, min: total / 2, zerou, passou: total > 0 && feitos >= total / 2 && !zerou.length };
}
function vResultado(id) {
  const p = S.exams[id]; if (!p) { ui.res = null; return vSimulados(); }
  const qs = p.qs.map(questao).filter(Boolean), ok = p.qs.filter(i => p.r[i] === 0).length, br = p.qs.filter(i => !(i in p.r)).length;
  const lista = qs.filter(q => ui.resFiltro === 'todas' || p.r[q.id] !== 0), ne = p.edital && notaEdital(p);
  return `<div class="pg"><div class="topo"><h1>${e(p.tit)}</h1><button class="b" data-a="lista">Voltar aos simulados</button></div><div class="res"><div><div class="nota">${pct(ok, p.qs.length)}%</div><p>${ok} de ${p.qs.length} certas${br ? `, ${br} em branco` : ''}. Tempo: ${hm(Math.max(1, p.used / 60))}, cerca de ${Math.round(p.used / p.qs.length)} segundos por questão.</p>${ne ? `<p><strong>${n1(ne.feitos, 'ponto', 'pontos')} de ${ne.total}. ${ne.passou ? 'Atingiu o mínimo do edital.' : 'Ainda não atingiu o mínimo do edital.'}</strong></p><p class="mut peq">O mínimo é ${String(ne.min).replace('.', ',')} pontos, sem zerar ${semZerar()}.${ne.zerou.length ? ` Você zerou ${ne.zerou.join(' e ')}.` : ''} ${pesoDois()}</p><div><button class="b p" data-a="verchances" data-v="${e(id)}">${temCorte() ? 'Ver minhas chances com esta nota' : 'Ver o que falta para passar'}</button> <button class="b" data-a="usarguia">Montar meu estudo guiado</button></div>` : ''}</div>
<div class="sec">${Object.keys(MAT).map(m => { const a = qs.filter(q => q.m === m), c = a.filter(q => p.r[q.id] === 0).length; return a.length ? `<div class="med m-${m}"><div><span>${NOME(m)}</span><strong class="num">${c} de ${a.length}</strong></div><div class="bar"><i style="width:${pct(c, a.length)}%"></i></div></div>` : ''; }).join('')}</div></div>${vDisputa(p)}
<section><div class="topo"><h2>Correção</h2><div class="seg">${[['erradas', 'Para corrigir'], ['todas', 'Todas']].map(([k, n]) => `<button data-a="rfil" data-v="${k}" aria-pressed="${ui.resFiltro === k}">${n}</button>`).join('')}</div></div>
${lista.map(q => `<article class="quest"><div class="lb" style="justify-content:space-between"><h3>Questão ${p.qs.indexOf(q.id) + 1}${q.id in p.r ? '' : ' (em branco)'}</h3>${mat(q.m)}</div>${blocoQ(q, p.r[q.id], true)}${coment(q, false, p.r[q.id])}</article>`).join('') || '<p style="padding:1.5rem 0">Você acertou todas. Abra “Todas” para ler os comentários.</p>'}</section></div>`;
}
function vSimulados() {
  if (ui.res) return vResultado(ui.res);
  if (S.run.exam) return vProva();
  const c = cfg(), n = soma(Object.values(c.fmt), Number), err = caderno().length, ps = provas().reverse(), est = new Set(topicos().filter(t => t.st).map(t => t.id)), ne = todas().filter(q => q.r.some(r => est.has(r))).length;
  const nova = naoVista(), tds = todas(), reais = tds.filter(q => q.of), novas = tds.filter(nova), cabem = Math.min(...Object.keys(MAT).filter(m => Number(c.fmt[m])).map(m => Math.floor(novas.filter(q => q.m === m).length / c.fmt[m])));
  return `<div class="pg"><div class="topo"><h1>Simulados</h1><span class="mut">${tds.length} questões: ${reais.length} de provas reais e ${tds.length - reais.length} inéditas</span></div><div class="modos"><section class="prova"><div class="sec"><h2>Prova completa</h2><p>${n} questões, 5 alternativas, ${hm(c.tempo)}. O gabarito só aparece depois da entrega.</p><p>${cabem > 0 ? `As questões são sempre novas para você: ainda cabem ${n1(cabem, 'prova', 'provas')} sem repetir.` : 'Você já viu quase todas. A prova traz primeiro as novas que restam e, depois, as que você errou.'}</p><dl>${Object.keys(MAT).map(m => `<div><dt>${NOME(m)}</dt><dd>${Number(c.fmt[m]) || 0}</dd></div>`).join('')}</dl><p class="peq">Formato de ${nomeCargo()} nos editais da SEDUC/AM de 2026. ${pesoDois()} Para passar, faça pelo menos metade dos pontos, sem zerar ${semZerar()}.</p>${temRedacao() ? '<p class="peq">No dia, você tem 4 horas para as questões e a redação. Aqui, a prova dura 3 horas, para você treinar com 1 hora guardada para escrever. <a href="#redacao">Treinar a redação</a></p>' : ''}</div>${cartaoRivais()}<div class="lb"><button class="b p" data-a="completa">Começar a prova</button><button class="b t" data-a="ajustes">Ajustar formato</button></div></section>
<div class="opc"><button data-a="rapido"><h3>Treino rápido</h3><span class="mut">10 questões que você ainda não viu, com comentário na hora.</span></button><button data-a="reais" class="oreal"><h3>${SELO_OF}Só provas reais</h3><span class="mut">Questões ${CARGO === 'me' ? 'da prova de Merendeiro de 2018' : 'da Cesgranrio e da Seduc/AM'}. ${n1(reais.filter(nova).length, 'nova', 'novas')} para você.</span></button><button data-a="montar"><h3>Montar por matéria</h3><span class="mut">Escolha a matéria, a quantidade e o tempo.</span></button>
<button data-a="estudados" ${ne ? '' : 'disabled'}><h3>Só o que já estudei</h3><span class="mut">${ne ? `Até 20 questões de ${n1(est.size, "assunto concluído", "assuntos concluídos")}.` : 'Libera quando você concluir um assunto.'}</span></button><button data-a="erros" ${err ? '' : 'disabled'}><h3>Caderno de erros</h3><span class="mut">${err ? n1(err, 'questão para refazer.', 'questões para refazer.') : 'Vazio por enquanto.'}</span></button>
<button data-a="criar"><h3>Criar questões novas</h3><span class="mut">O Claude escreve questões inéditas sobre o assunto que você escolher.</span></button></div></div>
${cadernos() ? `<section class="sec"><h2>Cadernos completos da Cesgranrio</h2><p class="mut">Provas e gabaritos oficiais do Concurso Nacional de 2024, para ler inteiros.</p>${estante(codigos(cadernos()), 'sim')}</section>` : ''}
<section class="sec"><h2>Provas feitas</h2><div>${ps.slice(0, 30).map(p => { const ok = p.qs.filter(i => p.r[i] === 0).length; return `<div class="linha" style="grid-template-columns:4rem minmax(0,1fr) auto"><strong class="num" style="font-size:1.25rem">${pct(ok, p.qs.length)}%</strong><div>${e(p.tit)}<div class="mut peq">${curta(p.dt)}. ${ok} de ${p.qs.length} certas em ${hm(Math.max(1, p.used / 60))}</div></div><button class="b" data-a="verprova" data-v="${e(p.id)}">Ver correção</button></div>`; }).join('') || '<p class="mut">Comece por um treino rápido para medir seu ponto de partida.</p>'}</div></section></div>`;
}
function dMontar() {
  abrir(`<form data-f="montar"><h2 id="dlg-t">Montar simulado</h2><label>Matéria<select name="m" id="mm">${opMat('', 'Todas as matérias')}</select></label><div class="cam"><label>Questões<input type="number" name="n" id="mn" min="1" max="60" value="10" required></label><label>Tempo em minutos<input type="number" name="min" id="mt" min="0" max="300" value="0"></label></div><p class="mut peq">Com tempo 0, não há limite.</p>
<label class="lin"><input type="checkbox" name="tr" id="mr" checked> Mostrar o comentário após cada resposta</label><div class="lb"><button class="b p">Começar</button><button type="button" class="b" data-a="fechar">Voltar</button></div></form>`);
}
function praticar(id) {
  const t = topico(id), c = todas().filter(q => q.r.includes(id));
  if (!t) return; if (!c.length) return dCriar(id);
  treinar(cap(t.a.length > 60 ? t.a.slice(0, 57) + '…' : t.a), c, 10, { treino: true });
}

// ───────── questões criadas pelo Claude ─────────
let ias = null, baixar = null, gerando = false;
function dCriar(id) {
  if (!ias) return abrir(`<div class="f"><h2 id="dlg-t">Criar questões novas</h2><p>${id ? 'Este assunto ainda não tem questões no banco. ' : ''}A criação de questões funciona quando você abre a plataforma pelo link do claude.ai, com a sua conta conectada.</p><div><button class="b" data-a="fechar">Voltar</button></div></div>`);
  const h = hoje(), at = id || topicos().find(t => t.d >= h)?.id;
  abrir(`<form data-f="criar"><h2 id="dlg-t">Criar questões novas</h2><label>Assunto<select name="tid" id="ct">${Object.keys(MAT).map(m => `<optgroup label="${NOME(m)}">${topicos().filter(t => t.m === m).map(t => `<option value="${e(t.id)}" ${t.id === at ? 'selected' : ''}>${e(t.a)}</option>`).join('')}</optgroup>`).join('')}</select></label>
<div class="cam"><label>Quantidade<select name="n" id="cn"><option>5</option><option>8</option><option>10</option></select></label><label>Dificuldade<select name="dif" id="cd"><option>média</option><option>fácil</option><option>difícil</option></select></label></div><p class="mut peq">Leva um ou dois minutos e usa o limite do seu plano do Claude. As questões ficam guardadas no seu banco.</p><p id="cmsg" role="status"></p><div class="lb"><button class="b p" id="cgo">Criar questões</button><button type="button" class="b" data-a="fechar">Voltar</button></div></form>`);
}
async function criar(tid, n, dif) {
  if (gerando) return; const t = topico(tid); if (!t) return;
  gerando = true; const msg = s => { const x = $('#cmsg'); if (x) x.textContent = s; }; const bt = $('#cgo'); if (bt) bt.disabled = true;
  msg('Escrevendo as questões. Pode deixar esta janela aberta.');
  try {
    const lim = await ias.limits?.().catch(() => null), busca = !!lim?.webSearch && (t.m === 'leg' || t.m === 'geo');
    const ja = todas().filter(q => q.r.includes(tid)).map(q => '- ' + q.q.slice(0, 160)).join('\n');
    const arr = await ias.json(`Você elabora questões inéditas no estilo da banca CESGRANRIO para ${CARGO === 'me' ? 'nível fundamental incompleto, com frases curtas e palavras do dia a dia'  : temRedacao() ? (cargoAtual()?.g === 'ap' ? 'nível superior, com situações da profissão no serviço público' : 'nível superior, com situações da prática pedagógica') : 'nível médio'}, cargo ${nomeCargo()} da SEDUC/AM.
Matéria: ${NOME(t.m)}. Assunto: ${t.a}. Dificuldade: ${dif}. Quantidade: ${n}.
Regras: enunciado objetivo, muitas vezes com uma situação prática; exatamente 5 alternativas de tamanho parecido, plausíveis e sem repetição; apenas uma correta e indiscutível; nada de "todas as anteriores"; português do Brasil na norma-padrão. Inclua no enunciado qualquer texto necessário. Refaça cada conta e confira cada artigo de lei. Se não tiver certeza de um prazo, número de artigo ou data, não o use: faça outra questão. Se não conhecer bem o texto da norma, devolva menos questões.${busca ? ' Pesquise o texto oficial da norma ou fonte confiável antes de escrever.' : ''}
O comentário explica por que a correta está certa e o erro das principais, sem citar letras de alternativas.
${ja ? 'Não repita estas:\n' + ja : ''}
Responda só com JSON: [{"q":"enunciado","a":["alternativa CORRETA primeiro","errada","errada","errada","errada"],"x":"comentário"}]`, { modelTier: 'complex', cache: false, ...(busca ? { webSearch: true } : {}) });
    const bons = (Array.isArray(arr) ? arr : arr?.questoes || []).filter(q => q && typeof q.q === 'string' && typeof q.x === 'string' && Array.isArray(q.a) && q.a.length === 5 && q.a.every(a => ['string', 'number'].includes(typeof a)) && new Set(q.a.map(String)).size === 5).slice(0, 10);
    if (!bons.length) throw { code: 'vazio' };
    const ids = bons.map(q => { const id = uid('ia'); salvar('ia', id, { q: q.q, a: q.a.map(String), x: q.x, m: t.m, r: [tid], ts: Date.now() }); return id; });
    if ($('#cmsg')) comecar('Questões novas: ' + NOME(t.m), ids.map(questao), { treino: true });
    else { aviso(`${n1(ids.length, 'questão nova', 'questões novas')} no seu banco.`); desenhar(); }
  } catch (er) {
    const m = { rate_limited: 'O limite de uso do Claude foi atingido. Tente de novo mais tarde.', not_granted: 'A permissão para usar o Claude não foi concedida.', vazio: 'O Claude não conseguiu escrever questões confiáveis sobre este assunto. Tente outro.' }[er?.code] || 'Não foi possível criar as questões agora. Tente de novo.';
    if ($('#cmsg')) msg(m); else aviso(m);
  } finally { gerando = false; const b = $('#cgo'); if (b) b.disabled = false; }
}
async function explicar(id) {
  const q = questao(id), alvo = () => document.getElementById('xp-' + id); if (!q || !ias || !alvo()) return;
  alvo().textContent = 'Pensando em outro jeito de explicar…';
  try {
    await ias(`Explique de forma simples, em português do Brasil, com um exemplo do dia a dia e um macete para lembrar, em até 150 palavras, sem markdown e sem citar letras de alternativas.\n${q.t ? 'Texto de apoio: ' + TEXTOS[q.t] + '\n' : ''}Questão: ${q.q}\nResposta correta: ${q.a[0]}\nOutras alternativas: ${q.a.slice(1).join(' | ')}\nComentário atual: ${q.x}`, { onText: ({ text }) => { const a = alvo(); if (a) a.textContent = text; } });
  } catch { const a = alvo(); if (a) a.textContent = 'Não foi possível explicar agora. Tente de novo em instantes.'; }
}

// ───────── Desempenho ─────────
function vDesempenho() {
  const h = hoje(), ts = topicos(), s = dominio(), ls = registros(), tot = soma(ls, l => l.min);
  let seq = 0, d = h; const dias = new Set(ls.map(l => l.dt)); if (!dias.has(d)) d = mais(d, -1); while (dias.has(d)) { seq++; d = mais(d, -1); }
  let v = 0, ok = 0; for (const a of Object.values(s)) { v += a.v; ok += a.ok; }
  const sm = Array.from({ length: 8 }, (_, i) => mais(segunda(h), (i - 7) * 7)).map(x => [x, minDe(l => l.dt >= x && l.dt <= mais(x, 6))]), mx = Math.max(cfg().meta * 60, ...sm.map(x => x[1]));
  const porM = Object.keys(MAT).map(m => { const prev = soma(ts.filter(t => t.m === m), t => t.h * 60), f = minDe(l => l.m === m); let a = 0, b = 0; for (const [id, x] of Object.entries(s)) if (questao(id)?.m === m) { a += x.v; b += x.ok; } return { m, prev, f, a, b }; });
  const fr = ts.map(t => { let a = 0, b = 0; for (const [id, x] of Object.entries(s)) if (questao(id)?.r.includes(t.id)) { a += x.v; b += x.ok; } return { t, a, b }; }).filter(x => x.a >= 1 && x.b / x.a < .7).sort((x, y) => x.b / x.a - y.b / y.a).slice(0, 6);
  return `<div class="pg"><div class="topo"><h1>Desempenho</h1>${abas('desempenho')}</div><div class="numeros"><div><b>${hm(tot)}</b>estudadas no total</div><div><b>${v ? pct(ok, v) + '%' : 'Sem dados'}</b>${v ? `de acerto em ${n1(v, "resposta", "respostas")}` : 'de acerto ainda'}</div><div><b>${n1(seq, 'dia', 'dias')}</b>seguidos de estudo</div></div>
${vEvolucao(true)}
<section class="sec"><h2>Horas por semana</h2><div class="semanas">${sm.map(([x, m]) => `<div><strong>${m ? hm(m).replace(' min', 'm') : ''}</strong><i style="height:${Math.round(m / mx * 135)}px"></i><span>${curta(x)}</span></div>`).join('')}</div><p class="mut peq">Cada barra começa na segunda-feira indicada. Sua meta é de ${cfg().meta}h por semana.</p></section>
<div class="gd"><section class="sec"><h2>Horas por matéria</h2>${porM.map(x => `<div class="med m-${x.m}"><div><span>${NOME(x.m)}</span><span class="num">${hm(x.f)} de ${hm(x.prev)}</span></div><div class="bar"><i style="width:${Math.min(100, pct(x.f, x.prev))}%"></i></div></div>`).join('')}</section>
<section class="sec"><h2>Acertos por matéria</h2>${porM.map(x => `<div class="med m-${x.m}"><div><span>${NOME(x.m)}</span><span class="num">${x.a ? `${pct(x.b, x.a)}% de ${x.a}` : 'sem respostas'}</span></div><div class="bar"><i style="width:${pct(x.b, x.a)}%"></i></div></div>`).join('')}</section></div>
<section class="sec"><h2>Onde reforçar</h2><div>${fr.map(({ t, a, b }) => `<div class="linha m-${t.m}" style="grid-template-columns:4rem minmax(0,1fr) auto"><strong class="num">${pct(b, a)}%</strong><div>${mat(t.m)}<div>${e(t.a)}</div></div><button class="b" data-a="praticar" data-v="${e(t.id)}">Praticar</button></div>`).join('') || '<p class="mut">Assuntos com menos de 70% de acerto aparecem aqui depois dos simulados.</p>'}</div></section></div>`;
}

// ───────── Ajustes ─────────
function dAjustes() {
  const c = cfg();
  abrir(`<form data-f="ajustes"><h2 id="dlg-t">Ajustes</h2>
<div class="cam"><label>Data da prova<input type="date" name="prova" id="ap" value="${e(c.prova)}"></label><label>Meta semanal (horas)<input type="number" name="meta" id="am" min="1" max="100" value="${c.meta}" required></label><label>Horas por assunto<input type="number" name="h" id="ah" min="0.25" max="12" step="0.25" value="${c.h}" required></label></div>
<h3>Formato da prova completa</h3><div class="cam">${Object.keys(MAT).map(m => `<label>${NOME(m)}<input type="number" name="f_${m}" id="af${m}" min="0" max="60" value="${Number(c.fmt[m]) || 0}" required></label>`).join('')}<label>Tempo (minutos)<input type="number" name="tempo" id="at" min="10" max="360" value="${c.tempo}" required></label></div>
<div class="lb"><button class="b p">Salvar ajustes</button><button type="button" class="b" data-a="fechar">Voltar</button></div>
${NUVEM ? `<h3>Conta</h3><p class="mut peq">${sessao() ? `Você entrou como ${e(sessao().email)}. ${SINC[sinc]}.` : 'Você ainda não entrou.'}</p><div class="lb"><button type="button" class="b" data-a="conta">${sessao() ? 'Ver conta' : 'Entrar ou criar conta'}</button>${sessao() ? '<button type="button" class="b" data-a="sair">Sair</button>' : ''}</div>` : ''}
<h3>Cópia de segurança</h3><p class="mut peq">${SINC[sinc]}. A cópia guarda cronograma, horas, anotações e simulados.</p><div class="lb"><button type="button" class="b" data-a="exportar">Salvar cópia</button><label class="b" style="display:inline-grid;place-items:center;color:inherit;cursor:pointer">Restaurar cópia<input type="file" id="imp" accept=".json,application/json" style="position:absolute;width:1px;height:1px;min-height:0;opacity:0;padding:0"></label></div>
<h3>Conhecer a plataforma</h3><p class="mut peq">Um vídeo de ${TOUR.dur} mostra cada tela.</p><div><button type="button" class="b" data-a="tour">Ver o vídeo</button></div>
<h3>Começar do zero</h3><p class="mut peq">Apaga seu progresso e recomeça o cronograma a partir de hoje.</p><div><button type="button" class="b x" data-a="zerar">Zerar meus estudos</button></div></form>`);
}
// Aparência: vale na hora, sem precisar salvar.
const TEMAS = { suave: ['Papel', 'Tons mornos, sem brilho', '#ece3cf', '#372e22'], claro: ['Clara', 'Amarelo vivo', '#ffc63a', '#1c1447'], noite: ['Noturna', 'Para estudar à noite', '#2b2063', '#fff'], contraste: ['Alto contraste', 'Preto, branco e amarelo', '#000', '#ffd52e'], auto: ['Automática', 'Clara de dia, noturna à noite, como o aparelho', 'linear-gradient(105deg,#ffc63a 50%,#2b2063 50%)', '#fff'] };
function temaDaPorta() { const { porta, ...g } = temaAqui(); if (!porta || trancado() || sinc !== 'ok') return; guardarTema(g); setCfg({ ...(TEMAS[g.tema] ? { tema: g.tema, tv: 1 } : {}), ...(g.letra ? { letra: g.letra } : {}) }); }
function dTema() {
  const c = trancado() ? { ...PADRAO, ...temaAqui() } : cfg();
  abrir(`<div class="f"><h2 id="dlg-t">Aparência</h2><p class="mut">A página passa a abrir sempre com a que você escolher.</p><div class="temas" role="group" aria-label="Tema">${Object.entries(TEMAS).map(([k, [n, d, fundo, cor]]) => `<button data-a="poetema" data-v="${k}" aria-pressed="${c.tema === k}"><i style="background:${fundo};color:${cor}" aria-hidden="true">${marcaSvg()}<span>Aa</span></i><span>${n}<small>${d}</small></span></button>`).join('')}</div>
<h3>Tamanho da letra</h3><div class="seg" role="group" aria-label="Tamanho da letra">${[['n', 'Normal'], ['g', 'Grande'], ['gg', 'Maior']].map(([k, n]) => `<button data-a="poeletra" data-v="${k}" aria-pressed="${c.letra === k}">${n}</button>`).join('')}</div><div class="lb"><button class="b p" data-a="fechar">Pronto</button></div></div>`);
}
// Antes de entrar, a escolha fica só no aparelho e passa para a conta depois que ela termina de carregar.
function escolher(campo, v, acao) { if (trancado()) { guardarTema({ ...temaAqui(), [campo]: v, porta: 1 }); tema(); } else { setCfg({ [campo]: v, ...(campo === 'tema' ? { tv: 1 } : {}) }); desenhar(); } document.querySelectorAll(`#dlg [data-a="${acao}"]`).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); }
let zSalas = [];      // salas mostradas no aviso: só elas são apagadas
async function salasDoZerar() {
  const z = $('#zsalas'), b = $('#dlg [data-a=zerarja]'); b.disabled = true; z.innerHTML = '<p class="mut">Conferindo as salas que você criou…</p>';
  try {
    const l = await minhasSalas(); if (!z.isConnected) return; zSalas = l; b.disabled = false;
    z.innerHTML = l.length ? `<p><strong>${l.length === 1 ? 'A sala que você criou também será apagada' : `As ${l.length} salas que você criou também serão apagadas`}: ${l.map(s => e(s.nome)).join(', ')}.</strong> A conversa, os áudios, as apostilas e as anotações somem para todos que participam. Isso não dá para desfazer.</p>` : '';
  } catch { if (z.isConnected) z.innerHTML = '<p>Sem conexão para conferir as suas salas. <button class="b" data-a="zerar">Tentar de novo</button></p>'; }
}
function dZerar() {
  const ts = topicos(), notas = ts.filter(t => (t.nota || '').trim()).length, feitos = ts.filter(t => t.st).length, min = soma(registros(), l => l.min), np = provas().length, ia = Object.keys(S.ia).length, nl = Object.keys(lidos()).length;
  const l = [['Assuntos concluídos', feitos], ['Tempo de estudo', min ? hm(min) : 0], ['Simulados e correções', np], ['Questões no caderno de erros', caderno().length], ['Assuntos com anotações', notas], ['PDFs em leitura', nl], ['Videoaulas começadas', Object.keys(vistas()).length], ['Questões criadas', ia], ['Redações', redacoes().length]].filter(x => x[1]);
  const dele = k => ['topics', 'exams', 'logs'].some(c => Object.keys(B[c]).some(x => limpo(c, x, k === 'at' ? '' : k + '_') !== null)), outro = Object.entries(CARGOS['seduc-am']).filter(([k]) => k !== CARGO && dele(k)).map(([, x]) => x.n);
  abrir(`<div class="f"><h2 id="dlg-t">Zerar meus estudos?</h2><p><strong>Você vai perder tudo o que estudou até agora</strong>${sessao() ? ', em todos os aparelhos desta conta' : ''}.</p>${l.length ? `<ul class="perde">${l.map(([n, v]) => `<li><span>${n}</span><strong>${v}</strong></li>`).join('')}</ul>` : `<p class="mut">Ainda não há progresso registrado${outro.length ? ' neste cargo' : ''}.</p>`}${outro.length ? `<p><strong>O que você estudou para ${outro.join(' e ')} também será apagado.</strong></p>` : ''}<p class="mut">O cronograma recomeça a partir de hoje, sem nada atrasado. Os assuntos que você criou somem, e a meta, a data da prova, o formato do simulado e a cidade voltam ao padrão. Só continuam a aparência${meuHorario() ? ', o horário de estudo' : ''}${minhas().length ? ', suas apostilas anexadas' : ''} e as salas criadas por outras pessoas.</p><div id="zsalas" role="status"></div>
<div class="lb"><button class="b p" data-a="fechar">Manter meus estudos</button><button class="b" data-a="exportar">Salvar uma cópia</button><button class="b perigo" data-a="zerarja">Apagar e recomeçar</button></div></div>`);
  zSalas = []; if (sessao()) salasDoZerar();
}
// ───────── Mais (só no celular) ─────────
function vMais() {
  const it = (a, v, k, cor, t, sub = '', no = '') => `<${a === 'href' ? `a href="#${v}"` : `button data-a="${a}"`} class="item ${no}"><span class="q" style="--q:${cor}">${ic(k)}</span><span>${t}${sub ? `<span class="mut peq" style="display:block">${sub}</span>` : ''}</span></${a === 'href' ? 'a' : 'button'}>`, s = sessao();
  return `<div class="pg"><h1>Mais</h1>${s ? `<div class="cartaom eu" data-marca>${marcaSvg()}<div><strong>${e(s.email)}</strong><span class="mut peq sinc2">${SINC[sinc]}</span></div></div>` : ''}
${Acesso.admin ? `<div class="cartaom">${it('href', 'admin', 'admin', '#1c1447', 'Administração', 'Contas, conteúdo e registros')}</div>` : ''}<div class="cartaom">${CARGO === 'me' ? it('href', 'pratica', 'pratica', '#dc6a12', 'Prova prática', 'O que a banca avalia e como treinar') : ''}${temRedacao() ? it('href', 'redacao', 'redacao', '#0f7a4c', 'Redação', 'Planeje, escreva e revise') : ''}${it('href', 'mapa', 'mapa', '#0e7c86', 'Mapa da prova', 'O que fazer agora, do seu jeito')}${it('href', 'videos', 'videos', '#dc2b2b', 'Videoaulas', 'Aulas em vídeo por matéria')}${NUVEM ? it('href', 'forum', 'forum', '#d9591c', 'Fórum', 'Dúvidas sobre as questões') : ''}${NUVEM ? it('href', 'salas', 'salas', '#b81d72', 'Salas de estudo', 'Conversa, materiais e vídeo com amigos') : ''}${it('href', 'foco', 'foco', '#c2410c', 'Foco', 'Cronômetro e tempo estudado')}${it('href', 'chances', 'chances', '#4432d3', ...(temCorte() ? ['Chances', 'Sua nota contra o corte'] : ['Minha nota', 'O que falta para passar']))}${it('href', 'desempenho', 'desempenho', '#0f7a4c', 'Desempenho', 'Horas e acertos')}</div>
<div class="cartaom">${NUVEM && concurso() ? it('trocarconc', '', 'trocar', '#0f7a4c', 'Trocar concurso ou cargo', e(concurso().orgao + (cargoAtual() ? ', ' + cargoAtual().n : ''))) : ''}${it('tour', '', 'videos', '#8a2f8f', 'Conhecer a plataforma', `Vídeo de ${TOUR.dur}`)}${NUVEM && s ? it(meuHorario() ? 'lembretes' : 'horario', '', 'foco', '#c2410c', 'Horário de estudo', meuHorario() ? fraseHorario(meuHorario()) : 'Escolha a hora e receba avisos') : ''}${podeBaixar() ? it('baixadas', '', 'apostila', '#0f766e', 'Apostilas baixadas', Object.keys(Baix).length ? `${Object.keys(Baix).length} neste aparelho, ${tam(totalBx())}` : 'Para ler sem internet') : ''}${it('ajustes', '', 'ajustes', '#52525b', 'Ajustes', 'Prova, metas e cópia de segurança')}${NUVEM ? it('conta', '', 'nuvem', '#1f62c9', 'Conta', 'Sincronizar agora') : ''}</div>
<div class="cartaom">${s ? it('sair', '', 'sair', '#1c1447', 'Sair') : ''}${it('zerar', '', 'zerar', '#b91d4b', 'Zerar meus estudos', '', 'no')}</div></div>`;
}
// ───────── Conta ─────────
const ERRO = { user_banned: 'O acesso desta conta está suspenso. Fale com quem administra a plataforma.', rede: 'Sem conexão. Tente de novo.', invalid_credentials: 'E-mail ou senha incorretos.', email_not_confirmed: 'Falta confirmar seu e-mail. Abra o link que enviamos e olhe também no spam. Para receber outro, use Criar conta de novo com o mesmo e-mail.', user_already_exists: 'Já existe uma conta com esse e-mail. Use Entrar.', email_exists: 'Já existe uma conta com esse e-mail. Use Entrar.', weak_password: 'Escolha uma senha mais forte.', same_password: 'A senha nova precisa ser diferente da atual.', over_email_send_rate_limit: 'Muitos e-mails enviados. Espere uma hora e tente de novo.', over_request_rate_limit: 'Muitas tentativas. Espere alguns minutos.', email_address_not_authorized: 'O link por e-mail ainda não funciona para esse endereço. Fale com quem te passou o site.', email_address_invalid: 'Esse e-mail não é válido.', validation_failed: 'Confira o e-mail e a senha.', signup_disabled: 'A criação de contas está fechada.', outra_conta: 'Este aparelho tem dados de outra conta. Entre com ela, ou use Sair e limpar este aparelho.' };
const MODO = { entrar: ['Entrar na sua conta', 'Entrar'], criar: ['Criar conta', 'Criar conta'], esqueci: ['Recuperar senha', 'Enviar link'], nova: ['Escolher nova senha', 'Salvar senha'] };
function dConta(modo = 'entrar', msg = '', email = '') {
  const s = sessao(), limpar = `<button type="button" class="b x" data-a="sair">Sair</button>`;
  if (s && modo !== 'nova') return abrir(`<div class="f"><h2 id="dlg-t">Sua conta</h2><p>Você entrou como <strong>${e(s.email)}</strong>.</p><p class="mut">${SINC[sinc]}. ${n1(Object.keys(pend).length, 'alteração espera', 'alterações esperam')} envio.</p><div class="lb"><button class="b p" data-a="sincagora">Sincronizar agora</button><button class="b" data-a="fechar">Voltar</button>${limpar}</div></div>`);
  ui.porta = [modo, msg, email]; fechar(); $('#porta').innerHTML = ''; desenhar();
}
const GBT = '<div id="entrag" hidden><p class="mut peq">Ou use sua conta do Google. Se for a primeira vez, sua conta é criada na hora, e quem administra a plataforma vê seu e-mail, seus acessos e seu desempenho.</p><div id="gbt"></div></div>';
function porta() {
  const el = $('#porta'), [m0, msg, email] = ui.porta, modo = tokenNovaSenha ? 'nova' : m0; if (el.firstChild) return;      // não redesenha enquanto a pessoa digita
  const [t, bt] = MODO[modo], link = (m, r) => `<button type="button" class="b t" data-a="conta" data-v="${m}">${r}</button>`, falta = entre(hoje(), EDITAL.prova); scrollTo(0, 0);
  el.innerHTML = `<div class="palco">${cacho()}<div class="chamada"><h1>Estude o que cai. Veja sua chance crescer.</h1><p>Para ${prontosTxt()} da Seduc Amazonas: cronograma dia a dia, ${Object.keys(UNIAO).length + (INDICE.total || 0)} questões comentadas, com ${Object.values(UNIAO).filter(q => q.of).length} de provas reais, apostilas e provas no formato do edital.${falta > 0 ? ` ${falta === 1 ? 'Falta 1 dia' : `Faltam ${falta} dias`} para a prova.` : ''}</p>${modo === 'entrar' || modo === 'criar' ? btTour() + btApp() : ''}</div></div>
<div class="entrada"><div class="cartao"><div class="lgp" data-marca>${marcaSvg()}<b>Meus estudos</b></div><form data-f="conta" data-v="${modo}"><div><h2>${t}</h2><p class="mut">${{ entrar: dono ? 'Sua sessão terminou. Entre de novo para continuar de onde parou.' : 'Entre para abrir seu cronograma, as questões e as apostilas.', criar: 'É grátis. Enviamos um link para confirmar que o e-mail é seu, e depois é só entrar. Quem administra a plataforma vê seu e-mail, seus acessos e seu desempenho, para dar suporte. Suas anotações não aparecem para ninguém.', esqueci: 'Enviamos um link para você escolher outra senha.', nova: 'Depois é só entrar com ela.' }[modo]}</p></div>
${modo === 'nova' ? '' : `<label>E-mail<input type="email" name="email" id="ce" autocomplete="username" value="${e(email)}" required></label>`}
${modo === 'esqueci' ? '' : `<label for="cs">Senha</label><div class="senha"><input type="password" name="senha" id="cs" autocomplete="${modo === 'entrar' ? 'current-password' : 'new-password'}" ${modo === 'entrar' ? '' : 'minlength="8" placeholder="Pelo menos 8 caracteres"'} required><button type="button" data-a="versenha" aria-pressed="false">Mostrar</button></div>`}
<p id="cmsg" role="alert" ${msg ? '' : 'hidden'}>${e(msg)}</p><button class="b p grande">${bt}</button>
${modo === 'entrar' ? `<div class="lb">${link('esqueci', 'Esqueci a senha')}</div>${GBT}<p class="ou">Ainda não tem conta?</p><button type="button" class="b grande" data-a="conta" data-v="criar">Criar conta grátis</button>` : `${modo === 'criar' ? GBT : ''}<div class="lb">${link('entrar', 'Já tenho conta')}</div>`}${dono && !sessao() ? `<div class="lb"><button type="button" class="b t x" data-a="sair">Sair e limpar este aparelho</button></div>` : ''}<p class="mut peq"><a href="privacidade.html">Política de privacidade</a></p></form></div></div>${modo === 'entrar' || modo === 'criar' ? vApp() : ''}`;
  botaoGoogle();
}
// Botão oficial do Google. Só aparece com GOOGLE_ID preenchido e se o arquivo do Google carregar; sem ele, e-mail e senha seguem iguais.
let gsi = null;
const comGoogle = () => !!GOOGLE_ID && /^https?:$/.test(location.protocol) && !!window.crypto?.subtle && !/Instagram|FBAN|FBAV|; wv\)/.test(navigator.userAgent);      // o Google recusa o login nos navegadores de dentro de outros apps
async function botaoGoogle() {
  const cx = $('#entrag'); if (!cx || !comGoogle()) return;
  try {
    await (gsi ||= new Promise((ok, ruim) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = ok; s.onerror = () => { s.remove(); gsi = null; ruim(new Error('gsi')); }; document.head.append(s); }));
    const hexa = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
    const nonce = hexa(crypto.getRandomValues(new Uint8Array(24))), resumo = hexa(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(nonce)));      // o Google assina o resumo e o Supabase confere com o original
    if (!cx.isConnected) return;
    google.accounts.id.initialize({ client_id: GOOGLE_ID, nonce: resumo, callback: r => contaGoogle(r.credential, nonce) });
    cx.hidden = false;
    let larg = 0; const pintar = () => {      // o botão do Google tem largura fixa: refaz quando a tela muda
      const w = Math.min(400, Math.floor(cx.clientWidth)); if (!cx.isConnected || !w || w === larg) return;
      larg = w; const g = cx.querySelector('#gbt'); g.innerHTML = '';
      google.accounts.id.renderButton(g, { type: 'standard', theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', logo_alignment: 'center', locale: 'pt-BR', width: w });
    };
    pintar(); let espera; new ResizeObserver(() => { clearTimeout(espera); espera = setTimeout(pintar, 200); }).observe(cx);
  } catch (x) { console.warn('google', x.message); cx.hidden = true; }
}
async function contaGoogle(credencial, nonce) {
  const m = $('#cmsg'); if (!m || sessao()) return;
  m.textContent = 'Entrando com o Google…'; m.hidden = false;
  try { await entrarGoogle(credencial, nonce); await depoisDeEntrar(); }
  catch (x) { console.warn('google', x.code); m.textContent = { validation_failed: '', invalid_credentials: '', provider_disabled: 'O login com Google ainda não foi ativado. Entre com e-mail e senha.' }[x.code] ?? ERRO[x.code] ?? ''; m.textContent ||= 'O login com Google não deu certo. Tente de novo ou entre com e-mail e senha.'; m.hidden = false; }
}
async function depoisDeEntrar() {
  fechar();
  await carregar(sincronizar(), 'Buscando seus dados');
  temaDaPorta(); tema(); ligarRegistro(); desenhar(); aviso(sinc === 'ok' ? 'Tudo sincronizado.' : SINC[sinc]); aoEntrar();
}
async function conta(f, modo, o) {
  const bt = f.querySelector('.b.p'), m = $('#cmsg'), email = (o.email || '').trim();
  bt.disabled = true; m.hidden = true;
  try {
    if (modo === 'criar') { const j = await criarConta(email, o.senha), u = j?.user || j; if (u?.identities && !u.identities.length) return dConta('entrar', 'Já existe uma conta com esse e-mail. Entre com a senha, com o Google ou use Esqueci a senha.', email);      // com a confirmação ligada, o Supabase não devolve erro
      if (!j?.access_token) return dConta('entrar', 'Falta um passo: abra o link que enviamos para ' + email + ' e depois entre aqui. Se não achar, olhe no spam.', email); }
    if (modo === 'esqueci') { await pedirSenha(email); return dConta('entrar', 'Se houver uma conta com esse e-mail, o link chega em alguns minutos.', email); }
    if (modo === 'nova') { await trocarSenha(o.senha); return dConta('entrar', 'Senha trocada. Agora é só entrar.'); }
    await entrar(email, o.senha); await depoisDeEntrar();
  } catch (x) { m.textContent = ERRO[x.code] || 'Não deu certo agora. Tente de novo em alguns minutos.'; m.hidden = false; }
  finally { bt.disabled = false; }
}
async function exportar() {
  const data = JSON.stringify({ app: 'meus-estudos', v: 1, em: hoje(), dados: B }, null, 1), nome = `meus-estudos-${hoje()}.json`;
  try {
    if (baixar) await baixar.save({ filename: nome, data });
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
    aviso('Cópia pronta: ' + nome);
  } catch { aviso('A cópia não foi salva.'); }
}
async function importar(f) {
  try {
    const j = JSON.parse(await f.text()); if (j.app !== 'meus-estudos' || !j.dados) throw 0;
    perguntar('Restaurar esta cópia?', `Os itens da cópia de ${j.em ? longa(j.em) : 'data desconhecida'} substituem os que têm o mesmo registro aqui. O que só existe aqui é mantido.`, 'Restaurar', () => {
      for (const c of COLS) if (c !== 'run' && c !== 'pdfs') for (const [id, v] of Object.entries(j.dados[c] || {})) if (/^[\w-]+$/.test(id) && v && typeof v === 'object') salvarBruto(c, id, v);
      aplicarCargo(); fechar(); tema(); desenhar(); aviso('Cópia restaurada.');
    });
  } catch { aviso('Esse arquivo não é uma cópia desta plataforma.'); }
}

// ───────── ações ─────────
const A = {
  conta: v => dConta(v, '', $('#ce')?.value || ''), ir: v => ir(v),
  versenha() { const i = $('#cs'), b = $('[data-a="versenha"]'), m = i.type === 'password'; i.type = m ? 'text' : 'password'; b.textContent = m ? 'Esconder' : 'Mostrar'; b.setAttribute('aria-pressed', m); i.focus(); cochilar(); },
  cenario(v) { setCfg({ cen: v, insc: 0 }); desenhar(); }, minhanota() { ui.chTeste = null; desenhar(); }, verchances(id) { ui.chNota = id; ui.chTeste = null; ir('chances'); },
  async sincagora() { fechar(); await carregar(sincronizar(), 'Sincronizando', 900); aviso(SINC[sinc]); },
  sair() {
    if (!sessao()) return A.sairja();
    abrir(`<div class="f saida"><div data-marca>${marcaSvg()}</div><h2 id="dlg-t">Já vai?</h2><p>Seu progresso fica guardado na conta. Para continuar, é só entrar de novo.</p><div class="lb"><button class="b p" data-a="fechar">Ficar mais um pouco</button><button class="b" data-a="sairja">Sair</button></div></div>`);
  },
  async sairja() {
    fechar(); if (sessao()) { registrarLog('saiu'); enviarLog(); $('#carga').classList.add('tchau'); await carregar(Promise.all([sincronizar(), desligarAvisos().catch(() => {})]), 'Guardando seu progresso. Até logo!', 1900); renovou = ''; $('#carga').classList.remove('tchau'); }
    const n = Object.keys(pend).length, fn = () => { fecharSala(); salasL = null; sair(); fechar(); vista = 'hoje'; ui.res = null; history.replaceState(null, '', location.pathname + location.search); ui.porta = ['entrar', '', '']; tema(); desenhar(); aviso('Você saiu. Este aparelho ficou sem dados.'); };
    if (n) perguntar('Sair sem enviar tudo?', `${n1(n, 'alteração ainda não foi enviada e será perdida', 'alterações ainda não foram enviadas e serão perdidas')}. Se quiser guardar, volte e use Salvar cópia em Ajustes.`, 'Sair e perder', fn); else fn();
  },
  tema: dTema, poetema: v => escolher('tema', v, 'poetema'), poeletra: v => escolher('letra', v, 'poeletra'), zerar: dZerar,
  async zerarja() {
    const l = zSalas, n = l.length;
    if (n) {
      const z = $('#zsalas'), b = $('#dlg [data-a=zerarja]'); b.disabled = true; b.textContent = 'Apagando…';
      try { while (l.length) { await apagarSalaToda(l[0].id); l.shift(); } }
      catch (x) { console.warn('zerar salas', x.code); if (z.isConnected) { b.disabled = false; b.textContent = 'Apagar e recomeçar'; z.innerHTML = `<p role="alert"><strong>Não deu para apagar ${l.length === 1 ? 'a sala' : 'as salas'} ${l.map(s => e(s.nome)).join(', ')}.</strong> Seus estudos continuam aqui. Confira a conexão e tente de novo.</p>`; } else aviso('Não deu para apagar as salas. Seus estudos continuam aqui.'); return; }
    }
    registrarLog('zerou', {}, 'aviso'); const volta = zerar(); salvar('cfg', 'inicio', { d: hoje() }); recomeco().forEach(([id, d]) => mudarTopico(id, { d })); ui.res = null; ui.chNota = ''; ui.chTeste = null; $('#barra').innerHTML = ''; fechar(); ir('hoje'); tema(); scrollTo(0, 0); aviso(n ? 'Tudo zerado. Desfazer traz os estudos de volta, mas não ' + (n === 1 ? 'a sala.' : 'as salas.') : 'Tudo zerado. Bons estudos!', volta);
  },
  ler: k => ler(k), lafora: k => dLaFora(k), fecharlivro() { $('#leitor').close(); },
  amat(v) { ui.amat = v; desenhar(); verFiltro(); },
  fechar, ajustes: dAjustes, exportar, montar: dMontar, criar: () => dCriar(), explicar, praticar, replanejar: dReplanejar,
  desfazer() { const f = desfazer; $('#aviso').innerHTML = ''; desfazer = null; f?.(); desenhar(); },
  sim() { const f = simFn; fechar(); f?.(); },
  abrir: id => dTopico(id),
  feito(id) {
    const t = topico(id), antes = S.topics[id]; if (!t) return;
    if (!t.st) return prontoConcluir(id) ? dConcluir(id) : dFalta(id);
    mudarTopico(id, { st: null, rev: [] }); fechar(); desenhar();
    aviso('Assunto reaberto.', () => salvar('topics', id, antes ? { ...antes } : { st: null }));
  },
  revisei(id) { const t = topico(id), antes = S.topics[id]; mudarTopico(id, { rev: [...(t.rev || []), hoje()] }); desenhar(); const p = proxRev(topico(id)); aviso(p ? `Próxima revisão em ${longa(p)}.` : 'Revisões deste assunto concluídas.', () => salvar('topics', id, antes)); },
  aplicar(tipo) { const p = plano(tipo), antes = p.map(([id]) => [id, topico(id).d]); p.forEach(([id, d]) => { if (topico(id).d !== d) mudarTopico(id, { d }); }); fechar(); desenhar(); aviso('Datas reorganizadas.', () => antes.forEach(([id, d]) => mudarTopico(id, { d }))); },
  apostila(id) { const t = topico(id); if (!t) return; ui.amat = t.m; ui.abusca = ''; fechar(); ir('apostila'); const el = document.getElementById('ap-' + id); el?.scrollIntoView({ block: 'start' }); el?.focus({ preventScroll: true }); },
  modo(v) { ui.modo = v; desenhar(); },
  mes(v) { const d = dt(ui.mes + '-01'); d.setMonth(d.getMonth() + Number(v)); ui.mes = iso(d).slice(0, 7); desenhar(); },
  pausar() { const t = T(); if (!t) return; salvar('run', 'timer', t.since ? { ...t, acc: decorrido(t), since: null } : { ...t, since: Date.now() }); $('#barra').innerHTML = ''; desenhar(); },
  voltarfoco() { salvar('run', 'timer', { ...T(), desc: 0, acc: 0, since: Date.now() }); desenhar(); },
  encerrar() { const t = T(); if (!t) return; if (t.desc || decorrido(t) < 30) { guardarEtapas(); salvar('run', 'timer', null); desenhar(); return aviso(t.n ? 'Estudo encerrado. Os blocos completos já foram registrados.' : 'Cronômetro encerrado.'); } if (t.since) salvar('run', 'timer', { ...t, acc: decorrido(t), since: null }); desenhar(); dTempo(Math.max(1, Math.round(t.acc / 60 + (t.since ? (Date.now() - t.since) / 6e4 : 0))), t.tid, t.m, true); },
  descartar() { guardarEtapas(); salvar('run', 'timer', null); fechar(); desenhar(); },
  manual: () => dTempo(60, topicos().find(t => t.d === hoje())?.id, 'pt'),
  apagalog(id) { const l = S.logs[id]; salvar('logs', id, null); desenhar(); aviso('Registro apagado.', () => salvar('logs', id, l)); },
  completa() { const c = cfg(), qs = [], falta = []; for (const m of Object.keys(MAT)) { const q = sortearProva(m, Number(c.fmt[m]) || 0); if (q.length < c.fmt[m]) falta.push(NOME(m)); qs.push(...q); } comecar('Prova completa', agrupar(qs), { lim: c.tempo * 60, edital: true, n: soma(Object.values(c.fmt), Number) }); if (falta.length) aviso('Faltaram questões em ' + falta.join(', ') + '. A prova ficou menor.'); },
  rapido: () => treinar('Treino rápido', todas(), 10, { treino: true }),
  reais: () => treinar('Provas reais', todas().filter(q => q.of), 10, { treino: true }),
  esgnovas() { const x = esgotou; fechar(); if (x) comecar(cap(x.nome), agrupar(sortear(x.resto, x.n)), x.o); },
  esgrefazer() { const x = esgotou; fechar(); if (x) comecar(x.tit, agrupar(sortear(x.cands, x.n)), { ...x.o, refazer: true }); },
  denovorec(id) { recs.delete(id); desenhar(); },
  estudados() { const s = new Set(topicos().filter(t => t.st).map(t => t.id)); treinar('Assuntos estudados', todas().filter(q => q.r.some(r => s.has(r))), 20, { treino: true }); },
  erros: () => comecar('Caderno de erros', agrupar(caderno().map(questao)).slice(0, 30), { treino: true, erros: true }),
  resp(k) { const x = S.run.exam; if (!x || !x.since) return; const id = x.qs[x.pos], r = { ...x.r }; k = Number(k); if (x.treino && id in r) return; if (r[id] === k) delete r[id]; else r[id] = k; setEx({ r }); },
  cortar(k) { const x = S.run.exam, id = x.qs[x.pos], c = { ...x.cut[id] }; c[k] ? delete c[k] : c[k] = 1; setEx({ cut: { ...x.cut, [id]: c } }); },
  marcar() { const x = S.run.exam, id = x.qs[x.pos], mk = { ...x.mk }; mk[id] ? delete mk[id] : mk[id] = 1; setEx({ mk }); },
  irq(i) { setEx({ pos: Number(i) }); if (innerWidth <= 1000) scrollTo(0, 0); },
  passo(n) { const x = S.run.exam, p = x.pos + Number(n); if (p >= 0 && p < x.qs.length) { setEx({ pos: p }); scrollTo(0, 0); } },
  pausaex() { const x = S.run.exam; setEx(x.since ? { acc: x.acc + (Date.now() - x.since) / 1000, since: null } : { since: Date.now() }); },
  entregar() { const x = S.run.exam, f = x.qs.length - Object.keys(x.r).length; if (x.treino) return entregar(); perguntar('Entregar a prova?', (f ? `${n1(f, 'questão está', 'questões estão')} em branco e ${f === 1 ? 'contará' : 'contarão'} como erro.` : 'Todas as questões foram respondidas.') + (x.riv ? ' Os robôs entregam junto com você.' : ''), 'Entregar prova', entregar); },
  lista() { ui.res = null; desenhar(); scrollTo(0, 0); }, verprova(id) { ui.res = id; ui.resFiltro = 'erradas'; desenhar(); scrollTo(0, 0); }, rfil(v) { ui.resFiltro = v; desenhar(); },
  foraia(id) { salvar('ia', id, { ...S.ia[id], fora: true }); aviso('A questão não aparecerá mais.', () => salvar('ia', id, { ...S.ia[id], fora: false })); }
};
document.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (b && !b.disabled) { ev.preventDefault(); if (b.dataset.a === 'zoom') { if (L?.dentro) zoom(L, L.z * (b.getAttribute('aria-label') === 'Aumentar' ? 1.25 : .8)); return; } A[b.dataset.a]?.(b.dataset.v); } });
Object.assign(A, A_GUIA, A_TOUR, A_MINHAS, A_SALAS, A_CHAMADA, A_CONC, A_AGENDA, A_REG, A_OFF, A_HORARIO, A_APP, A_ESTUDO, A_MAPA, A_FORUM, A_ADMIN, A_VIDEOS, A_CARGO, A_TRILHA, A_RIVAIS, A_CLAUDE, A_RED);
const alvoTempo = v => v.startsWith('m:') ? { tid: '', m: v.slice(2) } : { tid: v, m: topico(v)?.m || 'pt' };
document.addEventListener('submit', ev => {
  ev.preventDefault(); const f = ev.target, o = Object.fromEntries(new FormData(f)), v = f.dataset.v;
  ({
    topico() { const id = v || uid('n'); if (!o.a.trim()) return; mudarTopico(id, { a: o.a.trim(), m: o.m, d: o.d, h: Number(o.h), nota: o.nota }); fechar(); desenhar(); aviso('Assunto salvo.'); },
    foco() { const [a, b] = o.r.split('-').map(Number), x = alvoTempo(o.tid); if (x.tid) { estudar(x.tid); salvar('run', 'timer', { ...T(), foco: a, pausa: b }); desenhar(); } else iniciarFoco('', x.m, a, b); },
    tempo() { const x = alvoTempo(o.tid), min = Number(o.min); if (min > 0) salvar('logs', uid('l'), { dt: o.dt, min, ...x, ts: Date.now() }); if (v === 'fim') { guardarEtapas(); salvar('run', 'timer', null); } fechar(); desenhar(); aviso('Tempo salvo.'); },
    montar() { const l = todas().filter(q => !o.m || q.m === o.m); treinar(o.m ? NOME(o.m) : 'Simulado misto', l, Number(o.n), { pediu: true, treino: !!o.tr, lim: Number(o.min) * 60 }); },
    criar() { criar(o.tid, Number(o.n), o.dif); }, anexar() { anexar(f, v, o); },
    ...Object.fromEntries(Object.entries({ ...F_SALAS, ...F_CHAMADA, ...F_AGENDA, ...F_REG, ...F_HORARIO, ...F_MAPA, ...F_FORUM, ...F_ADMIN, ...F_VIDEOS, ...F_CARGO, ...F_RED }).map(([k, fn]) => [k, () => fn(f, o, v)])),
    conta() { conta(f, v, o); },
    ajustes() { setCfg({ prova: o.prova, meta: Number(o.meta), h: Number(o.h), tempo: Number(o.tempo), fmt: Object.fromEntries(Object.keys(MAT).map(m => [m, Number(o['f_' + m])])) }); fechar(); desenhar(); aviso('Ajustes salvos.'); }
  })[f.dataset.f]?.();
});
document.addEventListener('input', ev => { const c = ev.target.dataset?.c; if (c) { ui[c] = ev.target.value; desenhar(); } });
document.addEventListener('change', ev => { if (ev.target.id === 'imp' && ev.target.files[0]) importar(ev.target.files[0]); });
document.addEventListener('keydown', ev => {
  if (trancado() || vista !== 'simulados' || !S.run.exam || ui.res || $('#dlg').open || $('#leitor').open || ev.ctrlKey || ev.metaKey || ev.altKey) return;
  const x = S.run.exam, i = 'abcde'.indexOf(ev.key.toLowerCase()), q = questao(x.qs[x.pos]);
  if (ev.key.length === 1 && i >= 0 && q) A.resp(ordem(q)[i]);
  else if (ev.key === 'ArrowRight') A.passo(1); else if (ev.key === 'ArrowLeft') A.passo(-1);
});
for (const n of ['gesturestart', 'gesturechange']) document.addEventListener(n, ev => ev.preventDefault(), { passive: false });      // iPhone ignora a trava de zoom da página
addEventListener('hashchange', rota);
addEventListener('resize', () => { if (vista === 'hoje') cipo(); if (vista === 'chances') chSaida(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { mexeuEm = Date.now(); if (sessao() && !Acesso.falta) { presenca(); buscarConteudo(); } pulso(); agendarEnvio(100); } });
let diaAtual = hoje(); setInterval(() => { if (hoje() !== diaAtual) { diaAtual = hoje(); if (!$('#dlg').open) desenhar(); } }, 30000);

aplicarCargo(); tema(); const ligado = ligarBanco(); ligarRegistro(); rota(); abrirOffline();
{
  let primeira = true; try { primeira = !sessionStorage.getItem('me-abriu'); sessionStorage.setItem('me-abriu', 1); } catch { /* sem armazenamento */ }
  const depois = () => { if (tokenNovaSenha) dConta('nova'); else if (recado) dConta('entrar', recado); else aoEntrar(); };
  if (primeira) carregar(Promise.all([ligado, document.fonts?.ready]), sessao() ? 'Buscando seus dados' : 'Abrindo').then(depois); else depois();
}
if (window.claude?.use) {
  claude.use('sample').then(s => { ias = s; }).catch(() => {});
  claude.use('downloads').then(d => { baixar = d; }).catch(() => {});
}
