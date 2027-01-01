// Videoaulas do YouTube, publicadas pela administração. O vídeo toca dentro da página, com os controles da plataforma embaixo dele.
// A conversa com o player usa só mensagens entre as janelas (postMessage), sem carregar script do YouTube.
const YT = 'https://www.youtube-nocookie.com', VELS = [1, 1.25, 1.5, 1.75, 2, .75];
function yid(s) {
  s = String(s ?? '').trim(); const vale = v => /^[\w-]{11}$/.test(v || '') ? v : ''; if (vale(s)) return s;
  try {
    const u = new URL(/^https?:\/\//i.test(s) ? s : 'https://' + s), h = u.hostname.replace(/^(www|m|music)\./, ''), p = u.pathname.split('/').filter(Boolean);
    if (h === 'youtu.be') return vale(p[0]);
    return ['youtube.com', 'youtube-nocookie.com'].includes(h) ? vale(u.searchParams.get('v') || (['embed', 'shorts', 'live', 'v'].includes(p[0]) ? p[1] : '')) : '';
  } catch { return ''; }
}
const ordM = () => Object.keys(MAT), ordemV = x => Number.isFinite(x.dados.o) ? x.dados.o : 1e9;
// Vídeo ligado a um assunto aparece em todo cargo que tem esse assunto. Quando o assunto tem outro código no outro cargo, vale a ligação daqui.
const MESMOASS = { r4: 'r12' };      // artigo 37: no Assistente é Conhecimentos Específicos; nos outros, Legislação (CF, arts. 37 a 41)
function emprestado(x) { const d = x.dados, t = base[d.tid] || base[MESMOASS[d.tid]]; return t && { ...x, dados: { ...d, m: t.m, tid: t.id } }; }
// todos: só o painel usa, com os rascunhos e apenas os vídeos do próprio cargo.
function doCargo(todos) {
  const l = Cont.filter(x => x.tipo === 'video' && !x.dados.tela), meus = l.filter(deCargo); if (todos) return meus;
  const tem = new Set(meus.filter(x => x.publicado).map(x => x.dados.y)); return [...meus, ...l.filter(x => !deCargo(x) && x.publicado && !tem.has(x.dados.y) && tem.add(x.dados.y)).map(emprestado).filter(Boolean)];
}
const videos = (todos, m) => doCargo(todos).filter(x => (todos || x.publicado) && MAT[x.dados.m] && yid(x.dados.y) && (!m || x.dados.m === m)).sort((a, b) => ordM().indexOf(a.dados.m) - ordM().indexOf(b.dados.m) || ordemV(a) - ordemV(b) || String(a.criado || '').localeCompare(String(b.criado || '')));
const videosDo = tid => videos().filter(x => x.dados.tid === tid);
const modulosDe = l => { const r = new Map(); for (const x of l) { const s = String(x.dados.s || ''); r.set(s, [...(r.get(s) || []), x]); } return [...r]; };      // na ordem em que aparecem
const emOrdem = () => Object.keys(MAT).flatMap(m => modulosDe(videos(false, m)).flatMap(([, l]) => l));
const vistas = () => S.cfg.videos || {}, vista1 = id => vistas()[id] || {};
const marcarVista = (id, o) => salvar('cfg', 'videos', { ...vistas(), [id]: { ...vista1(id), ...o, ts: Date.now() } });
const relogioV = s => { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
const capaV = (x, cls = '') => { const v = vista1(x.id), p = v.ok ? 100 : v.d ? Math.min(100, v.p / v.d * 100) : 0; return `<span class="cav ${cls}"><img src="https://i.ytimg.com/vi/${yid(x.dados.y)}/hqdefault.jpg" alt="" loading="lazy" referrerpolicy="no-referrer"><svg class="pl" viewBox="-30 -36 60 66" aria-hidden="true">${FOLHA}<circle r="25" fill="#dc2b2b"/><path fill="#b51c30" d="M17-18.3A25 25 0 1 1-20 15 27 27 0 0 0 17-18.3Z"/><path fill="#fff" d="M-7-11 12 0-7 11Z" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></svg>${p ? `<span class="pv"><i style="width:${Math.max(3, p)}%"></i></span>` : ''}</span>`; };
const situV = x => { const v = vista1(x.id); return v.ok ? 'Assistida' : v.p > 10 ? `Parou em ${relogioV(v.p)}` : v.d ? relogioV(v.d) : ''; };
// Continua a que ficou no meio; se não houver, a primeira ainda não vista depois da última.
function proximaV() {
  const l = emOrdem(), meio = l.filter(x => !vista1(x.id).ok && vista1(x.id).p > 10).sort((a, b) => vista1(b.id).ts - vista1(a.id).ts)[0]; if (meio) return ['Continue de onde parou', meio];
  const ult = l.filter(x => vista1(x.id).ok).sort((a, b) => vista1(b.id).ts - vista1(a.id).ts)[0], i = ult ? l.indexOf(ult) : -1, n = l.slice(i + 1).find(x => !vista1(x.id).ok) || l.find(x => !vista1(x.id).ok);
  return n ? [ult ? 'Próxima aula' : 'Comece por aqui', n] : null;
}
const cartaoV = x => `<button class="aula m-${x.dados.m} ${vista1(x.id).ok ? 'ok' : ''}" data-a="aula" data-v="${e(x.id)}">${capaV(x)}<b>${e(x.dados.t)}</b><span class="mut peq">${situV(x)}</span></button>`;
function vVideos() {
  const x = ui.vid && videos().find(y => y.id === ui.vid); if (x) return vAula(x); ui.vid = '';
  const l = videos(), ms = ordM().filter(m => l.some(y => y.dados.m === m)), pr = proximaV(); if (ui.vmat && !ms.includes(ui.vmat)) ui.vmat = '';
  const org = Acesso.admin ? '<button class="b p" data-a="orgvideos">Organizar vídeos</button>' : '';
  if (!l.length) return `<div class="pg"><div class="topo"><h1>Videoaulas</h1>${org}</div><div class="vazio"><h2>Nenhuma aula publicada ainda</h2><p>${Acesso.admin ? 'Adicione o primeiro vídeo pelo painel. Ele aparece aqui para todas as contas.' : 'Quando a primeira aula entrar, ela aparece aqui, separada por matéria.'}</p></div></div>`;
  return `<div class="pg"><div class="topo"><h1>Videoaulas</h1>${org}</div>
${semRede() ? `<div class="faixabx off"><svg viewBox="0 0 24 24" aria-hidden="true">${BXNUVEM}</svg><p><b>Você está sem internet.</b> As videoaulas voltam quando a conexão voltar.</p></div>` : ''}${pr && !ui.vmat ? `<button class="destv m-${pr[1].dados.m}" data-a="aula" data-v="${e(pr[1].id)}">${capaV(pr[1], 'gde')}<span class="tx"><span class="q">${pr[0]}</span><strong>${e(pr[1].dados.t)}</strong><span>${NOME(pr[1].dados.m)}${situV(pr[1]) ? '. ' + situV(pr[1]) : ''}</span></span></button>` : ''}
${ms.length > 1 ? `<div class="chips" role="group" aria-label="Matéria">${[['', 'Todas'], ...ms.map(m => [m, MAT[m]])].map(([k, n]) => `<button class="${k ? 'm-' + k : ''}" data-a="vmat" data-v="${k}" aria-pressed="${(ui.vmat || '') === k}">${n}</button>`).join('')}</div>` : ''}
${ms.filter(m => !ui.vmat || m === ui.vmat).map(m => { const lm = videos(false, m), ok = lm.filter(y => vista1(y.id).ok).length; return `<section class="sec m-${m}"><div class="topo"><h2>${NOME(m)}</h2><span class="mut">${ok} de ${n1(lm.length, 'aula assistida', 'aulas assistidas')}</span></div>${modulosDe(lm).map(([s, a]) => `<div class="modv">${s ? `<h3>${e(s)}</h3>` : ''}<div class="aulas">${a.map(cartaoV).join('')}</div></div>`).join('')}</section>`; }).join('')}</div>`;
}
const ICV = { play: '<path d="M7 4.500v15l12-7.500z" fill="currentColor"/>', pausa: '<path d="M8 5v14M16 5v14"/>', volta: '<path d="M5 12a7.500 7.500 0 1 0 2.500-5.600"/><path d="M7.500 2.500v4.200h4.200"/>', vai: '<path d="M19 12a7.500 7.500 0 1 1-2.500-5.600"/><path d="M16.500 2.500v4.200h-4.200"/>', som: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', mudo: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>', cheia: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', leg: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 14.500h5M14.500 14.500H17M7 11h2.500M12 11h5"/>' };
const icv = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICV[k]}</svg>`, btv = (a, k, r, v = '') => `<button type="button" class="bv ${a}" data-a="${a}" data-v="${v}" aria-label="${r}" title="${r}">${icv(k)}</button>`;
function vAula(x) {
  const d = x.dados;
  return `<div class="pg aulapg m-${d.m}"><div><button class="b" data-a="todasaulas">Todas as aulas</button>${emEstudo() ? ' <button class="b p" data-a="ir" data-v="foco">Voltar ao estudo</button>' : ''}</div><div class="cine"><div class="telav" id="tocador" data-v="${e(x.id)}"><div class="tv">${capaTocar(x)}</div>
<div class="ctv" hidden><input type="range" class="cipov" id="cipov" min="0" max="1000" value="0" step="1" aria-label="Posição do vídeo"><div class="bts">${btv('vplay', 'play', 'Tocar')}${btv('vpula', 'volta', 'Voltar 10 segundos', '-10')}${btv('vpula', 'vai', 'Avançar 10 segundos', '10')}<span class="tpv" id="tpv">0:00</span><span class="fl"></span><button type="button" class="bv vleg" data-a="vleg" aria-pressed="false" aria-label="Legendas" title="Legendas" hidden>${icv('leg')}</button><button type="button" class="bv vvel" data-a="vvel" aria-label="Velocidade normal" title="Velocidade">1×</button>${btv('vsom', 'som', 'Tirar o som')}${btv('vcheia', 'cheia', 'Tela cheia')}</div></div></div><p id="msgv" class="alerta" role="alert" hidden></p>
<header class="sec"><span class="mat">${e(NOME(d.m))}${d.s ? ', ' + e(d.s) : ''}</span><h1>${e(d.t)}</h1>${d.x ? `<p class="ler descv">${e(d.x)}</p>` : ''}<div class="lb" id="acoesv">${acoesV(x)}</div></header><section class="sec apv" id="apv" aria-label="Apostilas desta aula">${apostilasV(x)}</section></div>
<aside class="filav" id="filav" aria-label="Aulas desta matéria">${filaV(x)}</aside></div>`;
}
// Assunto da aula: o que a administração marcou ou, sem marca, o mais parecido pelo nome do módulo e do vídeo, na mesma matéria.
const palavras = s => new Set(simples(s).split(/[^a-z0-9]+/).filter(w => w.length > 3 && !/^(aula|para|como|sobre|parte|curso|entre|pela|pelo|mais|outros|outras|nocoes|geral|seus|suas|questoes|concurso|concursos|prova|provas|exercicios|resumo|completo|completa|estado|amazonas|publico|publica|basico|basica)$/.test(w)).map(w => w.replace(/(oes|ao|aes)$/, 'a').replace(/s$/, '')));
function assuntoV(x) {
  const t = x.dados.tid && topico(x.dados.tid); if (t) return [t, true];
  const ts = topicos().filter(y => y.m === x.dados.m).map(y => [y, palavras(y.a)]), tem = {}; for (const [, w] of ts) for (const k of w) tem[k] = (tem[k] || 0) + 1;
  const tit = palavras(x.dados.t), md = palavras(x.dados.s || ''); let melhor = null, nt = .3;
  for (const [y, w] of ts) { let s = 0; for (const k of w) s += ((tit.has(k) ? 2 : 0) + (md.has(k) ? 1 : 0)) / tem[k]; if (s > nt) { nt = s; melhor = y; } }
  return melhor ? [melhor, false] : null;
}
function apostilasV(x) {
  const a = assuntoV(x), m = x.dados.m; if (a) { const [doAss, geral] = materialDe(a[0]); return `<h2>Apostilas desta aula</h2><p class="mut">${a[1] ? '' : 'Assunto mais próximo desta aula: '}${e(a[0].a)}</p>${doAss}${geral.includes('class="cp') ? `<details class="fontes" ${doAss ? '' : 'open'}><summary>Livros de ${e(NOME(m))}</summary>${geral}</details>` : ''}${a[1] ? '' : `<div class="lb"><button class="b" data-a="praticar" data-v="${e(a[0].id)}">Fazer questões deste assunto</button></div>`}`; }
  return `<h2>Apostilas de ${e(NOME(m))}</h2>${estante(codigos(AP_MAT[m]), m, [...minhas().filter(y => y.m === m && !y.tid).map(capaMinha), ...apostilasAdm(m, '').map(capaAdm)].join(''))}<div class="lb"><button class="b" data-a="abreapmat" data-v="${m}">Ver todas as apostilas da matéria</button></div>`;
}
const capaTocar = x => `<button type="button" class="tocar" data-a="vtoca" data-v="${e(x.id)}" aria-label="Tocar: ${e(x.dados.t)}">${capaV(x, 'gde')}</button>`;
const acoesV = x => { const ok = vista1(x.id).ok, t = x.dados.tid && topico(x.dados.tid); return `<button class="b ${ok ? 'feita' : 'p'}" data-a="vok" data-v="${e(x.id)}" aria-pressed="${!!ok}">${ok ? 'Assistida' : 'Marcar como assistida'}</button>${t ? `<button class="b" data-a="praticar" data-v="${e(t.id)}">Fazer questões do assunto</button><button class="b" data-a="apostila" data-v="${e(t.id)}">Abrir apostila</button>` : ''}`; };
const filaV = x => modulosDe(videos(false, x.dados.m)).map(([s, a]) => `<div><h2>${e(s || NOME(x.dados.m))}</h2><ol>${a.map(y => `<li><button data-a="aula" data-v="${e(y.id)}" class="${vista1(y.id).ok ? 'ok' : ''}" ${y.id === x.id ? 'aria-current="true"' : ''}>${capaV(y, 'pq')}<span><b>${e(y.dados.t)}</b><small>${y.id === x.id ? 'Nesta tela' : situV(y)}</small></span></button></li>`).join('')}</ol></div>`).join('');
const seguinteV = x => { const l = emOrdem(), i = l.findIndex(y => y.id === x.id), n = l[i + 1]; return n?.dados.m === x.dados.m ? n : null; };
// A tela é redesenhada a cada sincronização; com a aula aberta, só as laterais mudam, para o vídeo não parar.
const aulaNaTela = () => vista === 'videos' && ui.vid && $('#tocador')?.dataset.v === ui.vid && videos().some(x => x.id === ui.vid);
function pintarAula() { const x = videos().find(y => y.id === ui.vid), p = (s, h) => { const n = $(s); if (n && n.innerHTML !== h && n.dataset.h !== h) { const f = n.contains(document.activeElement) && document.activeElement.dataset; n.innerHTML = n.dataset.h = h; if (f?.a) n.querySelector(`[data-a="${f.a}"][data-v="${CSS.escape(f.v || '')}"]`)?.focus({ preventScroll: true }); } }; p('#acoesv', acoesV(x)); p('#apv', apostilasV(x)); p('#filav', filaV(x)); }

// ───────── player ─────────
let P = null;      // { x, f, t, d, st, vel, mudo, leg, faixas, nativo, vivo, salvo }
const mandaV = o => P?.f.contentWindow?.postMessage(JSON.stringify({ ...o, id: 'tocador', channel: 'widget' }), YT), cmdV = (func, ...args) => mandaV({ event: 'command', func, args });
function tocarV(id, nativo) {
  soltarV(); const x = videos().find(y => y.id === id), tv = $('#tocador .tv'); if (!x || !tv) return; const v = vista1(id), ini = v.ok || !(v.p > 10) || (v.d && v.p > v.d - 15) ? 0 : v.p;
  nativo ||= !document.fullscreenEnabled;      // no iPhone, a tela cheia só existe nos controles do próprio YouTube
  const f = document.createElement('iframe'), q = new URLSearchParams({ enablejsapi: 1, autoplay: 1, controls: nativo ? 1 : 0, rel: 0, playsinline: 1, iv_load_policy: 3, hl: 'pt-BR', cc_lang_pref: 'pt', start: Math.floor(ini), origin: location.origin });
  f.title = x.dados.t; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.src = `${YT}/embed/${yid(x.dados.y)}?${q}`;
  P = { x, f, t: ini, d: v.d || 0, st: -1, vel: 1, mudo: false, leg: false, faixas: [], nativo, vivo: false, salvo: Date.now(), n: 0 }; const eu = P;
  tv.replaceChildren(f); $('#msgv').hidden = true; $('#tocador .ctv').hidden = !!nativo; pintarV(); registrarLog('video_abriu', { a: txt(x.dados.t, 80), id });
  f.onload = () => { clearInterval(eu.tm); eu.tm = setInterval(() => { if (P !== eu || eu.vivo) return clearInterval(eu.tm); mandaV({ event: 'listening' }); for (const n of ['onStateChange', 'onError']) cmdV('addEventListener', n); if (++eu.n > 16) { clearInterval(eu.tm); if (!eu.nativo) tocarV(id, true); } }, 500); };      // sem resposta em 8 s, usa os controles do YouTube
}
function guardarV() { if (P && P.t > 3) { const v = vista1(P.x.id), fim = P.d && P.t / P.d >= .9; if (fim && !v.ok) registrarLog('video_assistiu', { a: txt(P.x.dados.t, 80), id: P.x.id }); marcarVista(P.x.id, { p: Math.floor(P.t), d: Math.floor(P.d), ...(fim ? { ok: 1 } : {}) }); P.salvo = Date.now(); if (aulaNaTela()) pintarAula(); } }
function soltarV() { if (!P) return; if (P.st !== 0 && (P.st === 1 || Date.now() - P.salvo > 1500)) guardarV(); clearInterval(P.tm); P.f.remove(); P = null; }
function pintarV() {
  const c = $('#tocador .ctv'); if (!P || !c || P.nativo) return; const toca = P.st === 1 || P.st === 3, b = c.querySelector('.vplay'), por = (n, k, r) => { if (n.dataset.k !== k) { n.dataset.k = k; n.innerHTML = icv(k); n.title = r; n.setAttribute('aria-label', r); } };
  por(b, toca ? 'pausa' : 'play', toca ? 'Pausar' : 'Tocar'); por(c.querySelector('.vsom'), P.mudo ? 'mudo' : 'som', P.mudo ? 'Ligar o som' : 'Tirar o som');
  const r = $('#cipov'), pc = P.d ? P.t / P.d * 100 : 0; if (!P.arr) { r.value = pc * 10; r.style.setProperty('--p', pc + '%'); } r.setAttribute('aria-valuetext', `${relogioV(P.t)} de ${relogioV(P.d)}`); $('#tpv').textContent = P.d ? `${relogioV(P.t)} de ${relogioV(P.d)}` : relogioV(P.t);
  const vv = c.querySelector('.vvel'); vv.textContent = String(P.vel).replace('.', ',') + '×'; vv.setAttribute('aria-label', `Velocidade ${String(P.vel).replace('.', ',')}`); const lg = c.querySelector('.vleg'); lg.hidden = !P.faixas.length; lg.setAttribute('aria-pressed', P.leg);
}
const ERROV = { 100: 'Este vídeo foi apagado ou ficou privado no YouTube.', 101: 'Este vídeo saiu do ar ou o dono não permite assistir fora do YouTube.', 150: 'Este vídeo saiu do ar ou o dono não permite assistir fora do YouTube.', 153: 'O YouTube não reconheceu esta página. Recarregue e tente de novo.' };
function erroV(n) { const m = $('#msgv'); if (!P || !m) return; m.textContent = (ERROV[n] || 'O vídeo não abriu agora. Tente de novo em instantes.') + (Acesso.admin && [100, 101, 150].includes(n) ? ' Troque o link no painel.' : ' Avise quem administra a plataforma, se continuar.'); m.hidden = false; anotarErro('erro_video', `Erro ${n} no vídeo ${P.x.dados.y}`, txt(P.x.dados.t, 80)); }
function fimV() {
  const x = P.x; P.t = P.d || P.t; guardarV(); if (!vista1(x.id).ok) marcarVista(x.id, { ok: 1 }); const n = seguinteV(x); clearInterval(P.tm); P.f.remove(); P = null; if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  if (!aulaNaTela()) return; $('#tocador .ctv').hidden = true;
  $('#tocador .tv').innerHTML = `<div class="fimv"><div class="festa" aria-hidden="true">${cachoFesta()}</div><strong>${n ? 'Aula concluída' : 'Você terminou as aulas desta matéria'}</strong>${n ? `<span>A próxima é “${e(n.dados.t)}”.</span>` : ''}<div class="lb">${n ? `<button class="b p" data-a="aula" data-v="${e(n.id)}">Próxima aula</button>` : ''}<button class="b" data-a="vtoca" data-v="${e(x.id)}">Ver de novo</button></div></div>`; pintarAula();
}
addEventListener('message', ev => {
  if (!P || ev.origin !== YT || ev.source !== P.f.contentWindow) return; let j; try { j = typeof ev.data === 'string' ? JSON.parse(ev.data) : ev.data; } catch { return; } if (!j || typeof j !== 'object') return;
  P.vivo = true; const i = j.info;
  if (j.event === 'onError') return erroV(Number(i));
  if (j.event === 'apiInfoDelivery') { const l = i?.captions?.tracklist; if (Array.isArray(l) && l.length) { P.faixas = l; pintarV(); } return; }
  if (j.event === 'onStateChange' && i === 0) return fimV();
  if (!i || typeof i !== 'object') return;
  if (Number.isFinite(i.duration) && i.duration > 0) P.d = i.duration; if (Number.isFinite(i.currentTime) && !P.arr && !(P.st === -1 && !i.currentTime)) P.t = i.currentTime; if (typeof i.muted === 'boolean') P.mudo = i.muted; if (Number.isFinite(i.playbackRate)) P.vel = i.playbackRate;
  if (Number.isFinite(i.playerState) && i.playerState !== P.st) { const antes = P.st; P.st = i.playerState; if (P.st === 0) return fimV(); if (P.st === 2 && antes === 1) guardarV(); }
  if (P.st === 1 && Date.now() - P.salvo > 20000) guardarV(); pintarV();
});
addEventListener('pagehide', () => { if (P) guardarV(); });
document.addEventListener('input', ev => { if (ev.target.id !== 'cipov' || !P) return; P.arr = true; P.t = ev.target.value / 1000 * P.d; ev.target.style.setProperty('--p', ev.target.value / 10 + '%'); $('#tpv').textContent = `${relogioV(P.t)} de ${relogioV(P.d)}`; cmdV('seekTo', P.t, false); });
document.addEventListener('change', ev => { if (ev.target.id === 'cipov' && P) { cmdV('seekTo', P.t, true); setTimeout(() => { if (P) P.arr = false; }, 400); } });
document.addEventListener('click', ev => { if (ev.target.closest('#nav a[href="#videos"]') && ui.vid) { ui.vid = ''; if (vista === 'videos') desenhar(); } });

// ───────── painel: adicionar e organizar ─────────
let tOrg = 0, orgPend = null;
const segV = () => `<div class="seg" role="group" aria-label="Tipo de vídeo">${[['', 'Aulas'], ['telas', 'Como usar as telas']].map(([k, n]) => `<button data-a="vparte" data-v="${k}" aria-pressed="${(ad.vp || '') === k}">${n}</button>`).join('')}</div>`;
const vAdVideos = () => segV() + (ad.vp === 'telas' ? vAdTelas() : vAdAulas());
// Um vídeo curto por tela, igual para todos os cargos.
function vAdTelas() {
  const tem = ajudasV();
  return `<p class="mut">Poste o vídeo no YouTube como público ou não listado e cole o link aqui. O botão “Como usar” fica flutuando no canto da tela, para todos os cargos, e a pessoa pode minimizar. Tela sem vídeo não mostra o botão.</p>
<section class="telasv">${Object.keys(VIS).filter(k => !['admin', 'mais'].includes(k)).map(k => { const x = tem.find(z => z.dados.tela === k), n = e(nomeTela(k)); return `<div class="orgv">${x ? `<span class="cav pq"><img src="https://i.ytimg.com/vi/${yid(x.dados.y)}/hqdefault.jpg" alt="" loading="lazy" referrerpolicy="no-referrer"></span>` : `<span class="cav pq semv">${ic(k)}</span>`}<div class="cor"><span class="as">${n}</span><span class="mut peq">${x ? e(x.dados.t) + (x.publicado ? '' : '. Rascunho') : 'Sem vídeo'}</span></div><div class="lb">${x ? `<button class="b" data-a="vtela" data-v="${k}" aria-label="Trocar o vídeo da tela ${n}">Trocar</button><button class="b" data-a="adpub" data-v="${e(x.id)}">${x.publicado ? 'Despublicar' : 'Publicar'}</button>${icb('adapaga', x.id, LIXO, 'Apagar o vídeo da tela ' + nomeTela(k), 'x')}` : `<button class="b" data-a="vtela" data-v="${k}" aria-label="Adicionar vídeo da tela ${n}">Adicionar vídeo</button>`}</div></div>`; }).join('')}</section>`;
}
function dTelaV(k) {
  const x = ajudasV().find(z => z.dados.tela === k), d = x?.dados || {};
  abrir(`<form data-f="vtela" data-v="${e(k)}"><h2 id="dlg-t">Vídeo da tela ${e(nomeTela(k))}</h2><label>Link do YouTube<input name="y" id="vlink" required autocomplete="off" placeholder="https://www.youtube.com/watch?v=" value="${d.y ? 'https://youtu.be/' + e(d.y) : ''}"></label><div id="vprev" role="status">${d.y ? prevV([[d.y, { t: d.t }]]) : ''}</div>${fimC(x)}</form>`);
}
function vAdAulas() {
  const l = videos(true), m = ad.vm ||= l[0]?.dados.m || 'pt', lm = videos(true, m), mods = modulosDe(lm);
  return `<div class="topo"><p class="mut">Os vídeos aparecem na tela Videoaulas, nesta mesma ordem. Arraste ou use as setas para mudar. Vídeo com assunto do cronograma marcado aparece também nos outros cargos que têm o mesmo assunto.</p><button class="b p" data-a="vnovo">Adicionar vídeos</button></div>
<div class="chips" role="group" aria-label="Matéria">${ordM().map(k => { const n = l.filter(x => x.dados.m === k).length; return `<button class="m-${k}" data-a="vadm" data-v="${k}" aria-pressed="${m === k}">${MAT[k]}${n ? ` (${n})` : ''}</button>`; }).join('')}</div><p id="orgst" class="mut peq" role="status">${ad.vst || ''}</p>
${mods.map(([s, a], i) => `<section class="orgm m-${m}" data-mod="${e(s)}"><div class="topo"><h2>${e(s || 'Sem módulo')}</h2><div class="lb"><button class="b" data-a="vmodnome" data-v="${e(s)}">${s ? 'Renomear' : 'Dar um nome'}</button>${mods.length > 1 ? icb('vmodmove', '-1|' + s, SOBE, 'Subir o módulo ' + s, i ? '' : 'nada') + icb('vmodmove', '1|' + s, DESCE, 'Descer o módulo ' + s, i < mods.length - 1 ? '' : 'nada') : ''}</div></div>
${a.map((x, j) => `<div class="orgv" draggable="true" data-id="${e(x.id)}"><span class="alca" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/></svg></span>${capaV(x, 'pq')}<button class="cor" data-a="vedita" data-v="${e(x.id)}"><span class="as">${e(x.dados.t)}</span><span class="mut peq">${x.dados.tid && topico(x.dados.tid) ? e(trecho(topico(x.dados.tid).a, 80)) : 'Matéria inteira'}${x.publicado ? '' : '. Rascunho'}</span></button><div class="lb">${icb('vmove', '-1|' + x.id, SOBE, 'Subir', i || j ? '' : 'nada')}${icb('vmove', '1|' + x.id, DESCE, 'Descer', i < mods.length - 1 || j < a.length - 1 ? '' : 'nada')}<button class="b" data-a="adpub" data-v="${e(x.id)}">${x.publicado ? 'Despublicar' : 'Publicar'}</button>${icb('adapaga', x.id, LIXO, 'Apagar', 'x')}</div></div>`).join('')}</section>`).join('') || `<div class="vazio"><h2>Nenhum vídeo de ${NOME(m)}</h2><p>Cole o link de uma aula do YouTube. Dá para juntar as aulas em módulos, como “Crase” ou “Aula 1 a 5”.</p></div>`}`;
}
const SOBE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>', DESCE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
// Recebe a matéria inteira na ordem nova, como [[módulo, [ids]]], muda na tela e grava logo depois do último movimento.
function organizar(m, mods) {
  let o = 0; const p = []; for (const [s, ids] of mods) for (const id of ids) { const x = Cont.find(y => y.id === id); if (!x) continue; x.dados = { ...x.dados, o: ++o, s }; p.push({ id, o, s }); }
  orgPend = { ...orgPend, [m]: p }; ad.vst = 'Salvando a ordem…'; desenhar(); clearTimeout(tOrg); tOrg = setTimeout(enviarOrdem, 700);
}
async function enviarOrdem() {
  const p = Object.values(orgPend || {}).flat(); orgPend = null; if (!p.length) return;
  try { await pedir('estudos_adm_videos_organizar', { p }); ad.vst = 'Ordem salva.'; } catch (x) { ad.vst = ''; aviso('A ordem não foi salva. ' + (x.diz || '')); }
  if (!orgPend) { await buscarConteudo(); if (vista === 'admin' && ad.aba === 'videos') desenhar(); }
}
const modsIds = m => modulosDe(videos(true, m)).map(([s, a]) => [s, a.map(x => x.id)]);
function moverV(id, para, antes) {      // leva o vídeo para o módulo "para", antes do vídeo "antes" (ou no fim)
  const m = ad.vm, l = modsIds(m).map(([s, a]) => [s, a.filter(i => i !== id)]), d = l.find(x => x[0] === para); if (!d) return; const i = antes ? d[1].indexOf(antes) : -1; i < 0 ? d[1].push(id) : d[1].splice(i, 0, id); organizar(m, l.filter(x => x[1].length));
}
document.addEventListener('dragstart', ev => { const n = ev.target.closest?.('.orgv'); if (n) { ev.dataTransfer.setData('text/x-video', n.dataset.id); ev.dataTransfer.effectAllowed = 'move'; n.classList.add('saindo'); } });
document.addEventListener('dragover', ev => { if (![...(ev.dataTransfer?.types || [])].includes('text/x-video')) return; const n = ev.target.closest?.('.orgv,.orgm'); document.querySelectorAll('.cai').forEach(x => x !== n && x.classList.remove('cai')); if (n) { ev.preventDefault(); n.classList.add('cai'); } });
document.addEventListener('dragend', () => document.querySelectorAll('.orgv.saindo,.cai').forEach(x => x.classList.remove('saindo', 'cai')));
document.addEventListener('drop', ev => { const id = ev.dataTransfer?.getData('text/x-video'), mo = id && ev.target.closest?.('.orgm'); if (!mo) return; ev.preventDefault(); const n = ev.target.closest('.orgv'); if (n?.dataset.id === id) return; const meio = n && n.getBoundingClientRect(), dep = n && ev.clientY > meio.top + meio.height / 2; moverV(id, mo.dataset.mod, dep ? (n.nextElementSibling?.dataset.id === id ? n.nextElementSibling.nextElementSibling : n.nextElementSibling)?.dataset.id : n?.dataset.id); });
// Título e situação do vídeo, perguntados ao próprio YouTube.
async function fichaV(y) {
  let r; try { r = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + y), { signal: AbortSignal.timeout(8000), referrerPolicy: 'no-referrer' }); } catch { return {}; }
  if (r.ok) { const j = await r.json().catch(() => ({})); return { t: txt(j.title, 140) }; } return ![400, 401, 403, 404].includes(r.status) ? {} : { erro: r.status === 401 || r.status === 403 ? 'O dono não permite assistir a este vídeo fora do YouTube.' : 'O YouTube não achou este vídeo. Ele pode ser privado ou ter sido apagado.' };
}
const fichas = new Map(), fichaDe = async y => { if (fichas.has(y)) return fichas.get(y); const f = await fichaV(y); if (f.t || f.erro) fichas.set(y, f); return f; };      // falha de rede não fica guardada
function dVideo(id) {
  const x = Cont.find(y => y.id === id), d = x?.dados || {}, m = d.m || ad.vm || 'pt', mods = [...new Set(videos(true).map(y => y.dados.s).filter(Boolean))];
  abrir(`<form data-f="advideo" data-v="${e(id || '')}"><h2 id="dlg-t">${id ? 'Editar vídeo' : 'Adicionar vídeos'}</h2><label>${id ? 'Link do YouTube' : 'Link do YouTube, um por linha'}<textarea name="y" id="vlink" rows="${id ? 1 : 2}" required placeholder="https://www.youtube.com/watch?v=">${d.y ? 'https://youtu.be/' + e(d.y) : ''}</textarea></label><div id="vprev" role="status">${d.y ? prevV([[d.y, {}]]) : ''}</div>
<label id="vtit">Título<input name="t" value="${e(d.t)}" maxlength="140" placeholder="Em branco, usa o título do YouTube"></label><label>Matéria<select name="m" id="adm-m">${opMat(m)}</select></label><label>Assunto do cronograma<select name="tid" id="adm-tid">${opTid(m, d.tid)}</select></label>
<label>Módulo<input name="s" value="${e(d.s)}" maxlength="80" list="vmods" placeholder="Ex.: Crase"></label><datalist id="vmods">${mods.map(s => `<option value="${e(s)}">`).join('')}</datalist><label>Descrição<textarea name="x" rows="2" maxlength="1500" placeholder="O que a aula ensina">${e(d.x)}</textarea></label>${fimC(x)}</form>`);
}
const linhasV = s => [...new Set(String(s).split(/[\s,]+/).filter(Boolean))];
const prevV = l => l.map(([y, f]) => `<div class="prevv"><span class="cav pq"><img src="https://i.ytimg.com/vi/${y}/hqdefault.jpg" alt="" referrerpolicy="no-referrer"></span><span>${f.erro ? `<strong class="errov">${f.erro}</strong>` : e(f.t || '')}</span></div>`).join('');
let tPrev = 0;
document.addEventListener('input', ev => {
  if (ev.target.id !== 'vlink') return; clearTimeout(tPrev); const er = $('#smsg'); if (er) er.hidden = true; const c = ev.target; tPrev = setTimeout(async () => {
    const l = linhasV(c.value), ys = l.map(yid), bons = ys.filter(Boolean).slice(0, 30); if ($('#vtit')) $('#vtit').hidden = l.length > 1; if (l.length && !bons.length) { $('#vprev').innerHTML = '<p class="errov">Esse link não é de um vídeo do YouTube.</p>'; return; }
    const fs = await Promise.all(bons.map(fichaDe)); if (!c.isConnected || linhasV(c.value).join() !== l.join()) return;
    $('#vprev').innerHTML = prevV(bons.map((y, i) => [y, fs[i]])) + (bons.length < l.length ? `<p class="errov">${n1(l.length - bons.length, 'link não foi reconhecido', 'links não foram reconhecidos')}.</p>` : '');
  }, 350);
});
const A_VIDEOS = {
  comousar: () => dAjuda(vista), ajmin() { ajGuarda({ ...ajPref(), m: true }); $('#ajudaf button')?.focus({ preventScroll: true }); }, ajvolta() { ajGuarda({ m: false, v: ajPref().v.filter(k => k !== vista) }); $('#ajudaf button')?.focus({ preventScroll: true }); }, vparte(v) { ad.vp = v; desenhar(); }, vtela: k => dTelaV(k),
  abreapmat(m) { ui.amat = m; ui.abusca = ''; ir('apostila'); desenhar(); scrollTo(0, 0); },
  aula(id) { fechar(); const x = videos().find(y => y.id === id); if (!x) return aviso('Esta aula saiu do ar.'); if (emEstudo()?.id === x.dados.tid) abriuMaterial('vid:' + id); soltarV(); if (vista !== 'videos') ir('videos'); ui.vid = id; $('#main').innerHTML = ''; desenhar(); scrollTo(0, 0); tocarV(id); },
  todasaulas() { ui.vid = ''; desenhar(); scrollTo(0, 0); }, vmat(v) { ui.vmat = v; desenhar(); verFiltro(); }, vtoca: id => tocarV(id),
  vok(id) { const ok = vista1(id).ok; marcarVista(id, { ok: ok ? 0 : 1, ...(ok ? { p: 0 } : {}) }); desenhar(); },
  vplay() { if (P) cmdV(P.st === 1 || P.st === 3 ? 'pauseVideo' : 'playVideo'); }, vpula(n) { if (!P) return; P.t = Math.max(0, Math.min((P.d || 1e9) - 1, P.t + Number(n))); cmdV('seekTo', P.t, true); pintarV(); },
  vvel() { if (P) { P.vel = VELS[(VELS.indexOf(P.vel) + 1) % VELS.length]; cmdV('setPlaybackRate', P.vel); pintarV(); } }, vsom() { if (P) { cmdV(P.mudo ? 'unMute' : 'mute'); P.mudo = !P.mudo; pintarV(); } },
  vleg() { if (!P) return; P.leg = !P.leg; const f = P.faixas.find(x => /^pt/.test(x.languageCode)) || P.faixas[0]; cmdV('setOption', 'captions', 'track', P.leg ? { languageCode: f.languageCode } : {}); pintarV(); },
  vcheia() { document.fullscreenElement ? document.exitFullscreen() : $('#tocador')?.requestFullscreen().catch(() => aviso('A tela cheia não abriu neste navegador.')); },
  orgvideos() { ad.aba = 'videos'; ad.vp = ''; ad.vm = ui.vmat || ad.vm; ui.vid = ''; ir('admin'); }, vadm(v) { ad.vm = v; ad.vst = ''; desenhar(); verFiltro(); }, vnovo: () => dVideo(), vedita: id => dVideo(id),
  vmove(v) { const [n, id] = v.split('|'), l = modsIds(ad.vm), k = l.findIndex(x => x[1].includes(id)), i = l[k]?.[1].indexOf(id); if (k < 0) return; if (n === '-1') { if (i) moverV(id, l[k][0], l[k][1][i - 1]); else if (k) moverV(id, l[k - 1][0]); } else if (i < l[k][1].length - 1) moverV(id, l[k][0], l[k][1][i + 2]); else if (l[k + 1]) moverV(id, l[k + 1][0], l[k + 1][1][0]); document.querySelector(`[data-a=vmove][data-v="${CSS.escape(v)}"]`)?.focus(); },
  vmodmove(v) { const i = v.indexOf('|'), n = Number(v.slice(0, i)), s = v.slice(i + 1), l = modsIds(ad.vm), k = l.findIndex(x => x[0] === s); if (k < 0 || !l[k + n]) return; [l[k], l[k + n]] = [l[k + n], l[k]]; organizar(ad.vm, l); },
  vmodnome(s) { abrir(`<form data-f="vmodnome" data-v="${e(s)}"><h2 id="dlg-t">Nome do módulo</h2><label>Nome<input name="n" value="${e(s)}" maxlength="80" required></label><p id="smsg" role="alert" hidden></p><div class="lb"><button class="b p">Salvar nome</button><button type="button" class="b" data-a="fechar">Voltar</button></div></form>`); },
};
const F_VIDEOS = {
  async vtela(f, o, k) {
    const m = f.querySelector('#smsg'), y = yid(o.y.trim()), x = ajudasV().find(z => z.dados.tela === k); if (!y) { m.textContent = 'Cole o link de um vídeo do YouTube.'; m.hidden = false; return; }
    if (await comEnvio(f, async () => { const fi = await fichaDe(y); if (fi.erro) throw { diz: fi.erro }; await salvarConteudo(x?.id || '', 'video', { y, tela: k, t: fi.t || 'Como usar: ' + nomeTela(k) }, !!o.pub); })) { fechar(); desenhar(); aviso(o.pub ? 'Vídeo publicado.' : 'Vídeo salvo como rascunho.'); }
  },
  vmodnome(f, o, s) { const n = o.n.trim(); if (!n) return; fechar(); const l = modsIds(ad.vm), a = l.find(x => x[0] === s), b = n !== s && l.find(x => x[0] === n); if (!a) return; if (b) { b[1].push(...a[1]); l.splice(l.indexOf(a), 1); } else a[0] = n; organizar(ad.vm, l); },
  async advideo(f, o, id) {
    const m = f.querySelector('#smsg'), diz = s => { m.textContent = s; m.hidden = false; }, l = linhasV(o.y), ys = [...new Set(l.map(yid))]; if (!l.length || ys.some(y => !y)) return diz(l.length > 1 ? 'Um dos links não é de um vídeo do YouTube. Confira linha por linha.' : 'Cole o link de um vídeo do YouTube.'); if (id && ys.length > 1) return diz('Para editar, deixe um link só.');
    const x = Cont.find(y => y.id === id), ja = ys.find(y => Cont.some(z => z.tipo === 'video' && !z.dados.tela && deCargo(z) && z.dados.y === y && z.id !== id)); if (ja) return diz(`“${Cont.find(z => z.tipo === 'video' && !z.dados.tela && z.dados.y === ja).dados.t}” já está na plataforma.`);
    let feitos = 0; const deu = await comEnvio(f, async () => {
      for (const y of ys) {
        const fi = await fichaDe(y); if (fi.erro) throw { diz: fi.erro + (feitos ? ` Os ${feitos} anteriores foram salvos.` : '') };
        const lm = videos(true, o.m), d = { y, t: (ys.length === 1 && o.t.trim()) || fi.t || 'Aula ' + (lm.length + 1), m: o.m, tid: o.tid, s: o.s.trim(), x: o.x.trim(), o: x && x.dados.m === o.m && Number.isFinite(x.dados.o) ? x.dados.o : Math.max(0, ...lm.map(z => z.dados.o || 0)) + 1 };
        try { await salvarConteudo(id, 'video', d, !!o.pub); } catch (er) { if (er.code === '23514') er.diz = FALTASQL2; throw er; } feitos++;
      }
    });
    if (deu) { ad.vm = o.m; ad.vst = ''; fechar(); desenhar(); aviso(id ? 'Vídeo salvo.' : feitos > 1 ? `${feitos} vídeos adicionados.` : o.pub ? 'Vídeo publicado.' : 'Vídeo salvo como rascunho.'); }
  },
};
