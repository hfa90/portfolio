// Salas de estudo: conversa, materiais, anotações e áudios. As mensagens ficam no banco; o tempo real só avisa que há novidade, e cada aparelho busca o que tem permissão de ler.
let Sala = null, salasL = null, buscandoSalas = false, som = null, grav = null;
const EU = Math.random().toString(36).slice(2, 12);      // esta aba, para a presença e a chamada
const meuUid = () => sessao()?.uid;
const meuNome = () => S.cfg.nome?.v || '';
const guardarNome = v => { if (v !== meuNome()) salvar('cfg', 'nome', { v }); };
const rest = async (rota, o = {}) => api('/rest/v1/' + rota, { metodo: 'GET', ...o, token: await token() });
const rpc = (f, corpo) => rest('rpc/' + f, { metodo: 'POST', corpo: semPed(corpo) });
const ERROSALA = { rede: 'Sem conexão. Tente de novo.', sessao: 'Entre de novo na sua conta.', PGRST205: 'tabela', PGRST202: 'tabela', '42P01': 'tabela' };
const FALTASQL = 'As salas ainda não foram ativadas. Falta rodar o supabase.sql no Supabase.';
async function apiMsg(p) { try { return await p; } catch (x) { const m = ERROSALA[x.code]; throw Object.assign(x, { diz: m === 'tabela' ? FALTASQL : m || (x.code === 'P0001' ? 'Convite inválido ou sala cheia. Confira o código com quem convidou.' : 'Não deu certo agora. Tente de novo em instantes.') }); } }

// Cada pessoa é um guaraná de uma cor.
const CASCA = [['#dc2b2b', '#b51c30'], ['#1f62c9', '#174b9c'], ['#17905c', '#0f6b43'], ['#7a35c9', '#5c249c'], ['#d9591c', '#ae4212'], ['#c42a80', '#961c60'], ['#0e7c86', '#095a62'], ['#8a5a12', '#68430b']];
const ordemDe = id => Math.max(0, Object.keys(Sala?.membros || {}).indexOf(id));
const pessoa = id => { const [a, b] = CASCA[ordemDe(id) % CASCA.length]; return marcaSvg().replaceAll('#dc2b2b', a).replaceAll('#b51c30', b); };
const nomeDe = id => Sala?.membros[id]?.nome || 'Quem já saiu';
const presentes = () => { const v = {}; for (const m of Object.values(Sala?.on || {})) if (Sala.membros[m.uid]) v[m.uid] = v[m.uid] || m.cham; return v; };
const naChamada = () => Object.entries(Sala?.on || {}).filter(([, m]) => m.cham && Sala.membros[m.uid]);

// ───────── lista e convites ─────────
async function buscarSalas() {
  if (buscandoSalas || !sessao()) return; buscandoSalas = true;
  try { const [s, m] = await apiMsg(Promise.all([rest('estudos_salas?select=*&order=criada.desc'), rest('estudos_membros?select=sala,user_id,nome&order=desde')])); salasL = s.map(x => ({ ...x, gente: m.filter(y => y.sala === x.id).map(y => y.nome) })); }
  catch (x) { salasL = { erro: x.diz }; } finally { buscandoSalas = false; }
  if (vista === 'salas' && !Sala) desenhar();
}
// Apaga a sala inteira: primeiro os arquivos, depois a sala, que leva junto a conversa e as anotações.
async function apagarSalaToda(id) {
  for (let l; (l = await rest(`estudos_itens?select=id,dados&limit=100&apagado=eq.false&tipo=in.(pdf,audio)&sala=eq.${id}`)).length;) { await apagarArq(l.map(x => x.dados.p).filter(Boolean)); for (const x of l) await rest('estudos_itens?id=eq.' + x.id, { metodo: 'PATCH', corpo: { apagado: true }, cab: { Prefer: 'return=minimal' } }); }
  await rest('estudos_salas?id=eq.' + id, { metodo: 'DELETE' }); salasL = null;
  if (Sala?.id === id) { Sala.linha?.avisa('sala'); fecharSala(); }
}
const minhasSalas = async () => { if (!sessao()) return []; try { return await rest('estudos_salas?select=id,nome&order=criada&dono=eq.' + meuUid()); } catch (x) { if (ERROSALA[x.code] === 'tabela') return []; throw x; } };
const conviteDe = h => (/^sala=([A-Z0-9]{10})$/i.exec(h) || [])[1]?.toUpperCase();
let pronto = false;
const convitePend = v => { try { if (v === undefined) return sessionStorage.getItem('me-convite'); v ? sessionStorage.setItem('me-convite', v) : sessionStorage.removeItem('me-convite'); } catch { /* sem armazenamento */ } return null; };
function entrarPorConvite(c) {
  convitePend(c); history.replaceState(null, '', location.pathname + location.search + '#salas'); vista = 'salas';
  if (trancado()) { ui.porta = ['criar', 'Crie sua conta grátis, ou entre na sua, para participar da sala.', '']; $('#porta').innerHTML = ''; }
  desenhar(); if (pronto) aoEntrar();
}
function aoEntrar() { pronto = true; if (chegouPeloQr() || trancado()) return; const c = convitePend(), f = avisoPend(); if (f) dAvisoHora(f); else if (c) { convitePend(''); ir('salas'); dEntrarSala(c); } else dicaEntrada(); }
const campoNome = () => `<label>Seu nome nas salas<input name="eu" maxlength="30" value="${e(meuNome())}" autocomplete="nickname" placeholder="Como seus amigos te chamam" required></label>`;
function dCriarSala() {
  abrir(`<form data-f="criarsala"><h2 id="dlg-t">Criar sala de estudos</h2><label>Nome da sala<input name="nome" maxlength="60" placeholder="Ex.: Turma da Seduc" required></label><label>Matéria<select name="m">${opMat('', 'Todas as matérias')}</select></label>${campoNome()}<p id="smsg" role="alert" hidden></p><div class="lb"><button class="b p">Criar sala</button><button type="button" class="b" data-a="fechar">Voltar</button></div></form>`);
}
function dEntrarSala(c = '') {
  abrir(`<form data-f="entrarsala"><h2 id="dlg-t">Entrar com convite</h2><label>Código do convite<input name="c" class="codigo" maxlength="10" value="${e(c)}" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="10 letras e números" required></label>${campoNome()}<p class="mut peq">Quem está na sala vê o seu nome e o que você enviar lá. Seu progresso de estudo não aparece para eles.</p><p id="smsg" role="alert" hidden></p><div class="lb"><button class="b p">Entrar na sala</button><button type="button" class="b" data-a="fechar">Voltar</button></div></form>`);
}
async function comErro(f, fn) { const bt = f.querySelector('.b.p'), m = f.querySelector('#smsg'); bt.disabled = true; m.hidden = true; try { await apiMsg(fn()); } catch (x) { console.warn('sala', x.code || x); m.textContent = x.diz || 'Não deu certo agora.'; m.hidden = false; } finally { bt.disabled = false; } }
const linkConvite = s => location.origin + location.pathname + '#sala=' + s.convite;
function dConvite() {
  if (!Sala) return;
  abrir(`<div class="f"><h2 id="dlg-t">Convidar para a sala</h2><p>Envie o link. Quem abrir cria a conta, se ainda não tiver, e já cai aqui.</p><div class="convite"><strong>${e(Sala.convite)}</strong><span class="mut peq">Código, para digitar em Entrar com convite</span></div><div class="lb">${navigator.share ? '<button class="b p" data-a="enviarconvite">Enviar convite</button>' : ''}<button class="b ${navigator.share ? '' : 'p'}" data-a="copiarconvite">Copiar link</button></div><p class="mut peq">Cabem até 20 pessoas na sala e 6 na chamada de vídeo. Quem tem o link consegue entrar, então mande só para quem você quer aqui.</p></div>`);
}
function dPessoas() {
  if (!Sala) return; const on = presentes(), dona = Sala.dono === meuUid();
  abrir(`<div class="f"><h2 id="dlg-t">Pessoas na sala</h2><div class="gente">${Object.entries(Sala.membros).map(([id, m]) => `<div>${pessoa(id)}<span><strong>${e(m.nome)}${id === meuUid() ? ' (você)' : ''}</strong><span class="mut peq">${id === Sala.dono ? 'Criou a sala. ' : ''}${on[id] ? 'Na chamada' : id in on ? 'Aqui agora' : 'Ausente'}</span></span>${dona && id !== meuUid() ? `<button class="b t x" data-a="tirar" data-v="${e(id)}">Retirar</button>` : ''}</div>`).join('')}</div>
<div class="lb"><button class="b p" data-a="convidar">Convidar</button><button class="b" data-a="sairsala">Sair da sala</button>${dona ? '<button class="b x" data-a="apagarsala">Apagar sala</button>' : ''}</div></div>`);
}

// ───────── a sala aberta ─────────
async function abrirSala(id) {
  if (Sala?.id === id) return desenhar(); if (C) return aviso('Saia da chamada antes de trocar de sala.');
  fecharSala(); const s = Sala = { id, membros: {}, itens: new Map(), on: {}, cur: '', aba: 'conversa', rasc: '', nome: '' };
  try { await apiMsg(metaSala(s)); } catch (x) { if (Sala === s) Sala = null; desenhar(); return aviso(x.diz); }
  if (Sala !== s) return; desenhar();
  s.linha = ligarCanal(s); s.t = setInterval(() => { if (!document.hidden && navigator.onLine) buscarItens(s, true); }, 20000); buscarItens(s);
}
function fecharSala() { if (!Sala) return; sairChamada(true); cancelarGrav(); som?.el.pause(); som = null; clearInterval(Sala.t); Sala.linha?.fechar(); Sala = null; }
async function metaSala(s) {
  const [l, m] = await Promise.all([rest('estudos_salas?select=*&id=eq.' + s.id), rest('estudos_membros?select=user_id,nome&order=desde&sala=eq.' + s.id)]);
  if (!l.length) throw falha('fora', 0);
  const canal = s.canal; Object.assign(s, l[0]); s.membros = Object.fromEntries(m.map(x => [x.user_id, { nome: x.nome }]));
  if (canal && canal !== s.canal && s.linha) { s.linha.fechar(); s.on = {}; s.linha = ligarCanal(s); }
}
async function buscarItens(s, meta) {
  if (s.busca) { s.denovo = true; return; } s.busca = true;
  try {
    if (meta) await metaSala(s);
    const filtro = s.cur ? '&up=gte.' + encodeURIComponent(new Date(Date.parse(s.cur) - 10000).toISOString()) : '', c = '&sala=eq.' + s.id;
    const l = s.cur ? await rest(`estudos_itens?select=*&order=up&limit=500${c}${filtro}`) : (await Promise.all([rest(`estudos_itens?select=*&order=up.desc&limit=300${c}`), rest(`estudos_itens?select=*&order=up.desc&limit=300&tipo=in.(pdf,link,nota)${c}`)])).flat();
    if (Sala !== s) return;
    for (const x of l) { s.itens.set(x.id, x); if (x.up > s.cur) s.cur = x.up; } s.carregada = true; s.erro = '';
  } catch (x) {
    if (Sala !== s) return;
    if (x.code === 'fora') { fecharSala(); salasL = null; fechar(); if (vista === 'salas') desenhar(); return aviso('Você não participa mais desta sala.'); }
    s.erro = 'Sem conexão. Tentando de novo…';
  } finally { s.busca = false; }
  if (vista === 'salas') pintarSala(); if (C) acertarPares();
  if (s.denovo) { s.denovo = false; buscarItens(s); }
}
// Cliente mínimo do Supabase Realtime (canal privado).
function ligarCanal(s) {
  let w = null, ref = 0, jr = '', bate = 0, espera = 0, tent = 0, fim = false, tk = '', viva = true; const topo = 'realtime:sala:' + s.canal;
  const manda = (event, payload, topic = topo) => { if (w?.readyState !== 1) return false; w.send(JSON.stringify({ topic, event, payload, ref: String(++ref), join_ref: topic === topo ? jr : undefined })); return true; };
  const denovo = () => { if (fim) return; clearTimeout(espera); espera = setTimeout(abre, Math.min(30000, 1000 * 2 ** tent++) + Math.random() * 500); };
  const ondeEstou = () => manda('presence', { type: 'presence', event: 'track', payload: { uid: meuUid(), ...estadoChamada() } });
  async function abre() {
    if (fim) return; try { tk = await token(); } catch (x) { return x.code === 'sessao' ? 0 : denovo(); } if (fim) return;
    const eu = w = new WebSocket(SUPA.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + SUPA_KEY + '&vsn=1.0.0');
    eu.onopen = () => { jr = String(ref + 1); viva = true; manda('phx_join', { config: { broadcast: { ack: false, self: false }, presence: { key: EU, enabled: true }, private: true }, access_token: tk });
      clearInterval(bate); bate = setInterval(async () => { if (!viva) return eu.close(); viva = false; manda('heartbeat', {}, 'phoenix'); try { const n = await token(); if (n !== tk && w === eu) { tk = n; manda('access_token', { access_token: n }); } } catch { /* tenta na próxima batida */ } }, 25000); };
    eu.onmessage = ev => {
      if (w !== eu || fim) return; const { event, payload: p, topic, ref: r } = JSON.parse(ev.data); viva = true; if (topic !== topo) return;
      if (event === 'phx_reply' && r === jr) { if (p.status === 'ok') { tent = 0; s.viva = true; ondeEstou(); buscarItens(s); } else { console.warn('tempo real', p.response?.reason); tent = Math.max(tent, 3); eu.close(); buscarItens(s, true); } }
      else if (event === 'phx_close' || event === 'phx_error') eu.close();
      else if (event === 'presence_state') { s.on = {}; for (const [k, x] of Object.entries(p)) s.on[k] = x.metas.at(-1); mudouGente(s); }
      else if (event === 'presence_diff') { for (const [k, x] of Object.entries(p.leaves)) if (s.on[k] && x.metas.some(m => m.phx_ref === s.on[k].phx_ref)) delete s.on[k]; for (const [k, x] of Object.entries(p.joins)) s.on[k] = x.metas.at(-1); mudouGente(s); }
      else if (event === 'broadcast') { if (p.event === 'novo') buscarItens(s); else if (p.event === 'sala') buscarItens(s, true); else if (p.event === 'sinal') receberSinal(p.payload); }
    };
    eu.onclose = () => { if (w !== eu) return; clearInterval(bate); s.viva = false; if (!C) s.on = {}; if (vista === 'salas') pintarSala(); denovo(); };
  }
  abre();
  return { avisa: (event, payload = {}) => manda('broadcast', { type: 'broadcast', event, payload }), ondeEstou, fechar() { fim = true; clearTimeout(espera); clearInterval(bate); manda('phx_leave', {}); const x = w; w = null; x?.close(); } };
}
function mudouGente(s) { if (Object.values(s.on).some(m => m.uid && !s.membros[m.uid])) buscarItens(s, true); if (vista === 'salas') pintarSala(); acertarPares(); }

// ───────── enviar ─────────
async function enviarItem(tipo, texto, dados = {}, id = idArq()) {
  const s = Sala; if (!s) return;
  s.itens.set(id, { id, sala: s.id, user_id: meuUid(), tipo, texto, dados, criado: new Date().toISOString(), indo: true }); pintarSala(true);
  try { const [x] = await rest('estudos_itens', { metodo: 'POST', corpo: { id, sala: s.id, user_id: meuUid(), tipo, texto, dados }, cab: { Prefer: 'return=representation' } }); s.itens.set(id, x); s.linha?.avisa('novo'); }
  catch (x) { console.warn('mensagem', x.code); s.itens.set(id, { ...s.itens.get(id), indo: false, falhou: true }); }
  if (Sala === s) pintarSala();
}
async function mudarItem(id, corpo) { const [x] = await rest('estudos_itens?id=eq.' + id, { metodo: 'PATCH', corpo, cab: { Prefer: 'return=representation' } }); if (!x) throw falha('http', 0); Sala?.itens.set(id, x); Sala?.linha?.avisa('novo'); pintarSala(); }
const endereco = t => { try { const u = new URL(t); return /^https?:$/.test(u.protocol) ? u : null; } catch { return null; } };
function enviarTexto() {
  const c = $('#msgt'), t = c.value.trim(); if (!t || !Sala) return; c.value = Sala.rasc = ''; altura(c); const u = !/\s/.test(t) && endereco(t);
  u ? enviarItem('link', u.hostname.replace(/^www\./, ''), { u: u.href }) : enviarItem('msg', t.slice(0, 8000)); if (!TOQUE.matches) c.focus();
}
const altura = c => { c.style.height = 'auto'; c.style.height = Math.min(c.scrollHeight + 2, 150) + 'px'; $('#compor')?.classList.toggle('tem', !!c.value.trim()); };
function dPdfSala() {
  const m = minhas();
  abrir(`<form data-f="pdfsala"><h2 id="dlg-t">Compartilhar apostila</h2>${m.length ? `<label>De onde<select name="de" id="sde"><option value="">Um PDF deste aparelho</option>${m.map(x => `<option value="${e(x.id)}">Minha apostila: ${e(x.t)}</option>`).join('')}</select></label>` : ''}<div id="snovo" class="col1">${campoPdf}<label>Nome<input name="t" maxlength="120" placeholder="Como vai aparecer na sala"></label><label>Matéria<select name="m">${opMat(Sala.m || 'pt')}</select></label></div>
<p class="mut peq">Todos da sala podem ler. Envie só o que você tem direito de compartilhar.</p><div class="bar envio" hidden><i style="width:0"></i></div><p role="status" hidden></p><div class="lb"><button class="b p">Compartilhar</button><button type="button" class="b" data-a="fechar">Voltar</button></div></form>`);
}
function dLink() { abrir(`<form data-f="linksala"><h2 id="dlg-t">Compartilhar link</h2><label>Endereço<input type="url" name="u" inputmode="url" placeholder="https://" required></label><label>O que é<input name="t" maxlength="120" placeholder="Ex.: Aula sobre crase" required></label><div class="lb"><button class="b p">Compartilhar</button><button type="button" class="b" data-a="fechar">Voltar</button></div></form>`); }
function dNota(id = '') { const x = id && Sala.itens.get(id); abrir(`<form data-f="notasala" data-v="${e(id)}"><h2 id="dlg-t">${id ? 'Editar anotação' : 'Nova anotação'}</h2><label>Título<input name="t" maxlength="100" value="${e(x?.dados?.t)}" required></label><label>Anotação<textarea name="x" rows="9" maxlength="8000" required>${e(x?.texto)}</textarea></label><p id="smsg" role="alert" hidden></p><div class="lb"><button class="b p">Salvar anotação</button><button type="button" class="b" data-a="fechar">Voltar</button></div></form>`); }
const F_SALAS = {
  criarsala: (f, o) => comErro(f, async () => { const id = await rpc('estudos_sala_criar', { p_nome: o.nome.trim(), p_m: o.m, p_eu: o.eu.trim() }); guardarNome(o.eu.trim()); fechar(); salasL = null; await abrirSala(id); dConvite(); }),
  entrarsala: (f, o) => comErro(f, async () => { const c = conviteDe('sala=' + o.c.trim()); if (!c) throw falha('P0001', 0); const id = await rpc('estudos_sala_entrar', { p_convite: c, p_eu: o.eu.trim() }); guardarNome(o.eu.trim()); fechar(); salasL = null; await abrirSala(id); Sala?.linha?.avisa('sala'); }),
  mensagem: enviarTexto,
  linksala(f, o) { const u = endereco(o.u.trim()); if (!u) return; fechar(); enviarItem('link', o.t.trim(), { u: u.href }); },
  notasala: (f, o, id) => id ? comErro(f, async () => { await mudarItem(id, { texto: o.x.trim(), dados: { t: o.t.trim() } }); fechar(); }) : (fechar(), abaSala('notas'), enviarItem('nota', o.x.trim(), { t: o.t.trim() })),
  async pdfsala(f, o) {
    const s = Sala, minha = o.de && S.pdfs[o.de], id = idArq(), cam = `s/${s.id}/${meuUid()}/${id}.pdf`;
    await comAndamento(f, async p => {
      const x = minha ? { n: minha.n, c: minha.c } : await fichaPdf(o.arq); if (minha) await copiarArq(minha.p, cam); else await subir(cam, o.arq, 'application/pdf', p);
      if (Sala !== s) throw falha('http', 0); enviarItem('pdf', (minha?.t || o.t.trim() || o.arq.name.replace(/\.pdf$/i, '')).slice(0, 120), { p: cam, n: x.n, c: x.c, m: semPed({ p_m: minha?.m || o.m }).p_m, tam: minha?.tam || o.arq.size }, id);
    });
  },
};
document.addEventListener('change', ev => { if (ev.target.id === 'sde') { const n = $('#snovo'); n.hidden = !!ev.target.value; for (const i of n.querySelectorAll('input,select')) i.disabled = n.hidden; } });
document.addEventListener('input', ev => { if (ev.target.id === 'msgt') { if (Sala) Sala.rasc = ev.target.value; altura(ev.target); } });
document.addEventListener('keydown', ev => { if (ev.target.id === 'msgt' && ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing && !TOQUE.matches) { ev.preventDefault(); enviarTexto(); } });

// ───────── áudio ─────────
async function gravar() {
  if (grav || !Sala) return; if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return aviso('Este navegador não grava áudio.');
  let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (x) { return aviso(erroMidia(x, 'o microfone')); }
  const tipo = ['audio/mp4;codecs=mp4a.40.2', 'audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg'].find(t => MediaRecorder.isTypeSupported(t)), r = new MediaRecorder(st, tipo ? { mimeType: tipo, audioBitsPerSecond: 48000 } : {}), g = grav = { r, st, l: [], ini: Date.now(), sala: Sala };
  r.ondataavailable = ev => ev.data.size && g.l.push(ev.data);
  r.onstop = async () => {
    st.getTracks().forEach(t => t.stop()); clearInterval(g.t); if (grav === g) grav = null; pintarSala(); if (!g.vai || Sala !== g.sala) return;
    const mt = (r.mimeType || tipo || 'audio/webm').split(';')[0], id = idArq(), cam = `s/${g.sala.id}/${meuUid()}/${id}.${mt.split('/')[1]}`, b = new Blob(g.l, { type: mt });
    aviso('Enviando o áudio…'); try { await subir(cam, b, mt); if (Sala === g.sala) enviarItem('audio', '', { p: cam, dur: g.dur }, id); aviso('Áudio enviado.'); } catch (x) { aviso(erroArq(x)); }
  };
  r.start(1000); g.t = setInterval(() => { const n = (Date.now() - g.ini) / 1000, el = $('#gtempo'); if (el) el.textContent = rel(n); if (n >= 600) enviarGrav(); }, 500); pintarSala();
}
function enviarGrav() { const g = grav; if (!g) return; g.dur = Math.max(1, Math.round((Date.now() - g.ini) / 1000)); g.vai = true; g.r.stop(); }
function cancelarGrav() { grav?.r.state !== 'inactive' && grav?.r.stop(); }
async function tocar(id) {
  if (som?.id === id) { som.el.paused ? som.el.play().catch(() => {}) : som.el.pause(); return; } som?.el.pause(); const x = Sala?.itens.get(id); if (!x?.dados.p) return;
  const el = new Audio(), eu = som = { id, el }, f = () => { const n = document.getElementById('au-' + id); if (!n || som !== eu) return; const p = Math.min(1, el.currentTime / (x.dados.dur || el.duration || 1)); n.classList.toggle('toca', !el.paused); n.querySelector('i i').style.width = p * 100 + '%'; n.querySelector('time').textContent = rel(el.currentTime || x.dados.dur || 0); };
  for (const n of ['timeupdate', 'play', 'pause']) el.addEventListener(n, f); el.addEventListener('ended', () => { el.currentTime = 0; f(); });
  try { el.src = await assinar(x.dados.p); if (som === eu) await el.play(); } catch (er) { if (som === eu) som = null; if (er.name !== 'AbortError') aviso('Este áudio não tocou aqui. Tente de novo.'); }
}

// ───────── telas ─────────
const ICS = { pdf: '<path d="M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h5"/>', link: '<path d="M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-5.700-5.700l-1.500 1.500M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 5.700 5.700l1.500-1.500"/>', nota: '<path d="M4 20l1-4L16 5l3 3L8 19zM13 8l3 3"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', micno: '<path d="M9 9v2a3 3 0 0 0 4.500 2.600M15 10V6a3 3 0 0 0-5.800-1M5 11a7 7 0 0 0 10.500 6M19 11a7 7 0 0 1-.6 2.800M12 18v3M4 4l16 16"/>', cam: '<rect x="3" y="6" width="12" height="12" rx="3"/><path d="M15 11l6-3.500v9L15 13"/>', camno: '<path d="M7 6h5a3 3 0 0 1 3 3v2l6-3.500v9L17.500 14.500M15 16a3 3 0 0 1-3 2H6a3 3 0 0 1-3-3V9c0-1 .5-1.900 1.300-2.500M3 3l18 18"/>', tela: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 13V8M9.500 10L12 7.500 14.500 10"/>', enviar: '<path d="M12 20V5M5.500 11L12 4.500 18.500 11"/>', toca: '<path class="t1" d="M8 5l11 7-11 7z"/><path class="t2" d="M8 5v14M16 5v14"/>', volta: '<path d="M15 5l-7 7 7 7"/>', fone: '<path d="M3 14c5-5 13-5 18 0l-2.500 3-4-1.500V13a9 9 0 0 0-5 0v2.500L5.500 17z"/>', chat: '<path d="M4 5h16v11H11l-5 4v-4H4z"/>', abrir: '<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>', lixo: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', gente: '<circle cx="9" cy="8" r="3.600"/><path d="M2.500 20c0-4 2.700-6.500 6.500-6.500s6.500 2.500 6.500 6.500M18 8v6M15 11h6"/>' };
const is = k => `<svg class="is" viewBox="0 0 24 24" aria-hidden="true">${ICS[k]}</svg>`;
const bi = (a, k, r, cls = 'ib', v = '') => `<button type="button" class="${cls}" data-a="${a}" ${v ? `data-v="${e(v)}"` : ''} aria-label="${r}" title="${r}">${is(k)}</button>`;
const salaNaTela = () => !!Sala && $('#sala')?.dataset.id === Sala.id;
function vSalas() {
  if (Sala) return `<div class="sala" id="sala" data-id="${e(Sala.id)}" data-aba="${Sala.aba}"><header>${bi('listasalas', 'volta', 'Voltar às salas')}<button class="quem" data-a="pessoas"><h1></h1><span class="mut peq" id="s-on"></span></button><div class="lb">${bi('convidar', 'gente', 'Convidar')}<button class="b p" data-a="chamada" id="s-cham">${is('cam')}<span></span></button></div></header>
<div class="seg" role="group" aria-label="Partes da sala">${[['conversa', 'Conversa'], ['materiais', 'Materiais'], ['notas', 'Anotações']].map(([k, n]) => `<button data-a="abasala" data-v="${k}" class="ab-${k}">${n}</button>`).join('')}</div>
<section class="conversa" aria-label="Conversa"><div id="s-chat" tabindex="0" role="log" aria-label="Mensagens"></div><form data-f="mensagem" id="compor"><button type="button" class="ib" data-a="anexos" aria-label="Anexar" aria-expanded="false" id="s-mais"><svg viewBox="0 0 24 24" aria-hidden="true">${IB.mais}</svg></button><textarea id="msgt" rows="1" maxlength="8000" placeholder="Mensagem" aria-label="Mensagem">${e(Sala.rasc)}</textarea>${bi('gravar', 'mic', 'Gravar áudio', 'ib so-vazio')}<button class="ib vai" aria-label="Enviar">${is('enviar')}</button>
<div class="menuan" id="s-an" hidden><button type="button" data-a="pdfsala">${is('pdf')}Apostila em PDF</button><button type="button" data-a="linksala">${is('link')}Link</button><button type="button" data-a="notasala">${is('nota')}Anotação</button></div><div class="gravando" id="s-grav" hidden><i></i><span id="gtempo" role="timer">00:00</span><span>Gravando</span><button type="button" class="b" data-a="cancelagrav">Cancelar</button><button type="button" class="ib vai" data-a="enviagrav" aria-label="Enviar áudio">${is('enviar')}</button></div></form></section>
<section class="lado" id="s-lado"></section></div>`;
  if (!salasL) { buscarSalas(); }
  const l = Array.isArray(salasL) ? salasL : null;
  return `<div class="pg"><div class="topo"><h1>Salas de estudo</h1><div class="lb"><button class="b" data-a="entrarsala">Entrar com convite</button><button class="b p" data-a="criarsala">Criar sala</button></div></div>${!salasL ? '<p class="mut">Buscando suas salas…</p>' : salasL.erro ? `<div class="alerta"><span>${e(salasL.erro)}</span><button class="b" data-a="recarregasalas">Tentar de novo</button></div>` : l.length ? `<div class="salas">${l.map(s => `<button class="cartsala m-${s.m || 'sim'}" data-a="abrirsala" data-v="${e(s.id)}"><span class="frutas" aria-hidden="true">${s.gente.slice(0, 5).map((_, i) => { const [a, b] = CASCA[i]; return marcaSvg().replaceAll('#dc2b2b', a).replaceAll('#b51c30', b); }).join('')}</span><h2>${e(s.nome)}</h2><span class="mat">${s.m ? NOME(s.m) : 'Todas as matérias'}</span><span class="mut peq">${e(s.gente.slice(0, 3).join(', '))}${s.gente.length > 3 ? ` e mais ${s.gente.length - 3}` : ''}</span></button>`).join('')}</div>`
    : `<section class="vaziosala" data-marca>${cacho()}<div><h2>Estude com quem está no mesmo barco</h2><p>Crie uma sala, mande o convite e troquem mensagens, áudios, apostilas e anotações. Quando quiserem, abram uma chamada de vídeo ali mesmo.</p></div></section>`}</div>`;
}
const hora = s => new Date(s).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const comLinks = t => e(t).replace(/https?:\/\/[^\s<]+?(?=[.,;:!?)]*(?:\s|$))/g, u => `<a href="${u}" target="_blank" rel="noopener noreferrer nofollow">${u}</a>`);
const podeApagar = x => !x.indo && (x.user_id === meuUid() || Sala.dono === meuUid());
const apagador = x => podeApagar(x) ? bi('apagaitem', 'lixo', 'Apagar', 'lx', x.id) : '';
function corpoItem(x) {
  if (x.tipo === 'msg') return `<p>${comLinks(x.texto)}</p>`;
  if (x.tipo === 'link') { const u = endereco(x.dados.u); return u ? `<a class="anexo" href="${e(u.href)}" target="_blank" rel="noopener noreferrer nofollow">${is('link')}<span><b>${e(x.texto)}</b><small>${e(u.hostname.replace(/^www\./, ''))}</small></span></a>` : ''; }
  if (x.tipo === 'pdf') return `<button class="anexo" data-a="ler" data-v="sala:${e(x.id)}">${imgSegura(x.dados.c) ? `<img src="${imgSegura(x.dados.c)}" alt="">` : is('pdf')}<span><b>${e(x.texto)}</b><small>PDF, ${n1(Number(x.dados.n) || 1, 'página', 'páginas')}</small></span></button>`;
  if (x.tipo === 'nota') return `<button class="anexo" data-a="vernota" data-v="${e(x.id)}">${is('nota')}<span><b>${e(x.dados.t)}</b><small>Anotação</small></span></button>`;
  const d = Number(x.dados.dur) || 0, t = som?.id === x.id ? som.el : null; return `<div class="audio ${t && !t.paused ? 'toca' : ''}" id="au-${e(x.id)}"><button class="ib" data-a="tocar" data-v="${e(x.id)}" aria-label="Tocar ou pausar o áudio de ${e(nomeDe(x.user_id))}">${is('toca')}</button><i><i style="width:${t ? Math.min(100, t.currentTime / (d || 1) * 100) : 0}%"></i></i><time>${rel(t?.currentTime || d)}</time></div>`;
}
function ladoSala() {
  const s = Sala, l = [...s.itens.values()].filter(x => !x.apagado).sort((a, b) => a.criado < b.criado ? 1 : -1);
  if (s.aba === 'notas') { const ns = l.filter(x => x.tipo === 'nota'); return `<div class="topo"><h2>Anotações</h2><button class="b" data-a="notasala">Nova anotação</button></div>${ns.map(x => `<article class="notac" id="nt-${e(x.id)}" tabindex="-1"><h3>${e(x.dados.t)}</h3><p class="ler">${comLinks(x.texto)}</p><div class="lb"><span class="mut peq">${e(nomeDe(x.user_id))}, ${curta(iso(new Date(x.criado)))}</span>${x.user_id === meuUid() && !x.indo ? `<button class="b t" data-a="notasala" data-v="${e(x.id)}">Editar</button>` : ''}${apagador(x)}</div></article>`).join('') || '<p class="mut">Resumos, macetes e dúvidas do grupo ficam aqui, separados da conversa.</p>'}`; }
  const ps = l.filter(x => x.tipo === 'pdf'), ks = l.filter(x => x.tipo === 'link'), ms = Object.keys(MAT).filter(m => ps.some(x => x.dados.m === m));
  return `<div class="topo"><h2>Materiais</h2><div class="lb"><button class="b" data-a="pdfsala">Apostila</button><button class="b" data-a="linksala">Link</button></div></div>${ms.map(m => `<div class="m-${m} gm"><h3 class="mat">${NOME(m)}</h3>${ps.filter(x => x.dados.m === m).map(x => `<div class="linm">${corpoItem(x)}<span class="mut peq">${e(nomeDe(x.user_id))}</span>${apagador(x)}</div>`).join('')}</div>`).join('')}${ks.length ? `<div class="gm"><h3>Links</h3>${ks.map(x => `<div class="linm">${corpoItem(x)}<span class="mut peq">${e(nomeDe(x.user_id))}</span>${apagador(x)}</div>`).join('')}</div>` : ''}${!ms.length && !ks.length ? '<p class="mut">As apostilas e os links que vocês compartilharem ficam guardados aqui, por matéria.</p>' : ''}`;
}
function pintarSala(fim) {
  const s = Sala; if (!salaNaTela()) return; const raiz = $('#sala'), on = Object.keys(presentes()), nc = new Set(naChamada().map(([, m]) => m.uid)).size, n = Object.keys(s.membros).length;
  raiz.dataset.aba = s.aba; raiz.querySelector('h1').textContent = s.nome; $('#s-on').textContent = s.erro || (s.viva ? on.length > 1 ? on.length + ' aqui agora' : n > 1 ? 'Só você agora' : 'Ninguém mais entrou ainda' : 'Conectando…');
  { const r = C ? 'Na chamada' : nc ? `Entrar, ${nc} na chamada` : 'Chamada'; $('#s-cham span').textContent = nc && !C && innerWidth <= 760 ? 'Entrar' : r; $('#s-cham').setAttribute('aria-label', r); } $('#s-cham').classList.toggle('ativa', !C && nc > 0);
  for (const b of raiz.querySelectorAll('.seg button')) b.setAttribute('aria-pressed', b.dataset.v === s.aba);
  const c = $('#s-chat'), perto = fim || !c.firstChild || c.scrollHeight - c.scrollTop - c.clientHeight < 90, l = [...s.itens.values()].filter(x => !x.apagado).sort((a, b) => a.criado < b.criado ? -1 : 1);
  let dia = '', quem = '', ult = 0; const h = l.map(x => {
    const d = iso(new Date(x.criado)), t = Date.parse(x.criado), novo = d !== dia, junto = !novo && quem === x.user_id && t - ult < 3e5, eu = x.user_id === meuUid(); dia = d; quem = x.user_id; ult = t;
    return `${novo ? `<p class="dias2"><span>${d === hoje() ? 'Hoje' : d === mais(hoje(), -1) ? 'Ontem' : longa(d)}</span></p>` : ''}<div class="msg ${eu ? 'minha' : ''} ${junto ? 'junto' : ''}">${eu ? '' : `<span class="av">${junto ? '' : pessoa(x.user_id)}</span>`}<div class="bl t-${x.tipo}">${!eu && !junto ? `<b class="de">${e(nomeDe(x.user_id))}</b>` : ''}${corpoItem(x)}<small class="hr">${x.falhou ? `Não enviada. <button data-a="reenviar" data-v="${e(x.id)}">Tentar de novo</button>` : x.indo ? 'Enviando' : hora(x.criado)}</small></div>${x.falhou ? '' : apagador(x)}</div>`;
  }).join('') || (s.carregada ? `<div class="vazioc" data-marca>${marcaSvg()}<p>A sala está pronta. Mande a primeira mensagem ou convide alguém.</p><button class="b" data-a="convidar">Convidar</button></div>` : '<p class="mut" style="margin:auto">Buscando a conversa…</p>');
  if (c.dataset.h !== String(hash(h))) { c.innerHTML = h; c.dataset.h = hash(h); if (perto) c.scrollTop = c.scrollHeight; }
  const ld = ladoSala(), el = $('#s-lado'); if (el.dataset.h !== String(hash(ld))) { el.innerHTML = ld; el.dataset.h = hash(ld); }
  $('#s-grav').hidden = !grav; $('#compor').classList.toggle('tem', !!$('#msgt').value.trim());
}
function abaSala(v) { if (!Sala) return; Sala.aba = v; $('#s-lado')?.scrollTo(0, 0); pintarSala(); }
const A_SALAS = {
  criarsala: dCriarSala, entrarsala: () => dEntrarSala(), abrirsala: abrirSala, recarregasalas() { salasL = null; desenhar(); }, convidar: dConvite, pessoas: dPessoas, abasala: abaSala, pdfsala: dPdfSala, linksala: dLink, notasala: id => dNota(id), tocar, gravar, enviagrav: enviarGrav, cancelagrav: cancelarGrav,
  listasalas() { if (C) { minimizar(true); return ir('hoje'); } fecharSala(); salasL = null; desenhar(); },
  anexos() { const m = $('#s-an'); m.hidden = !m.hidden; $('#s-mais').setAttribute('aria-expanded', !m.hidden); },
  enviarconvite() { navigator.share({ title: Sala.nome, text: `${meuNome()} convidou você para estudar na sala “${Sala.nome}”.`, url: linkConvite(Sala) }).catch(() => {}); },
  async copiarconvite() { try { await navigator.clipboard.writeText(linkConvite(Sala)); aviso('Link copiado.'); } catch { aviso('Não deu para copiar. Use o código ' + Sala.convite + '.'); } },
  vernota(id) { abaSala('notas'); const n = document.getElementById('nt-' + id); n?.scrollIntoView({ block: 'nearest' }); n?.focus({ preventScroll: true }); },
  reenviar(id) { const x = Sala.itens.get(id); if (x) enviarItem(x.tipo, x.texto, x.dados, id); },
  apagaitem(id) { const x = Sala?.itens.get(id); if (!x) return; perguntar('Apagar para todos?', { msg: 'A mensagem some', link: 'O link some', nota: 'A anotação some', pdf: 'A apostila some', audio: 'O áudio some' }[x.tipo] + ' da sala, e não dá para desfazer.', 'Apagar', async () => { try { if (x.dados.p) await apagarArq([x.dados.p]); await mudarItem(id, { apagado: true }); } catch { aviso('Não deu para apagar agora. Tente de novo.'); } }); },
  tirar(id) { const s = Sala, n = nomeDe(id); perguntar(`Retirar ${n} da sala?`, 'O convite atual deixa de valer. O que a pessoa enviou continua aqui.', 'Retirar', async () => { try { await rpc('estudos_sala_tirar', { p_sala: s.id, p_user: id }); s.linha?.avisa('sala'); await buscarItens(s, true); aviso(n + ' não participa mais da sala.'); } catch { aviso('Não deu certo agora. Tente de novo.'); } }); },
  sairsala() { const s = Sala, so = Object.keys(s.membros).length === 1; if (so) return A.apagarsala(); perguntar('Sair desta sala?', s.dono === meuUid() ? 'Quem está há mais tempo passa a cuidar da sala. Para voltar, você precisa de um convite.' : 'Para voltar, você precisa de um convite.', 'Sair da sala', async () => { try { s.linha?.avisa('sala'); await rpc('estudos_sala_sair', { p_sala: s.id }); s.linha?.avisa('sala'); fecharSala(); salasL = null; desenhar(); aviso('Você saiu da sala.'); } catch { aviso('Não deu certo agora. Tente de novo.'); } }); },
  apagarsala() { const s = Sala; perguntar(`Apagar a sala “${s.nome}”?`, 'A conversa, os áudios, as apostilas e as anotações somem para todos, e não dá para desfazer.', 'Apagar sala', async () => {
    try { await apagarSalaToda(s.id); desenhar(); aviso('Sala apagada.'); } catch (x) { console.warn('apagar sala', x.code); aviso('Não deu para apagar tudo agora. Tente de novo.'); } }); },
};
document.addEventListener('click', ev => { const m = $('#s-an'); if (m && !m.hidden && !ev.target.closest('#s-mais')) { m.hidden = true; $('#s-mais').setAttribute('aria-expanded', 'false'); } });
// O teclado do iPhone cobre a página: a sala acompanha a altura que sobra.
{ const v = window.visualViewport, f = () => { document.documentElement.style.setProperty('--alt', Math.round(v.height) + 'px'); if (document.body.classList.contains('emsala') && v.height < innerHeight - 100) scrollTo(0, 0); }; if (v) { v.addEventListener('resize', f); f(); } }
document.addEventListener('visibilitychange', () => { if (!document.hidden && Sala) buscarItens(Sala, true); });
