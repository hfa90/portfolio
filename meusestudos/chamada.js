// Chamada de vídeo da sala: ligação direta entre os aparelhos (WebRTC), com os avisos passando pelo canal da sala. Nada é gravado.
let C = null;
const MAXC = 6;
// STUN descobre o caminho entre os aparelhos. Em redes muito fechadas só um servidor TURN resolve: acrescente aqui, se um dia houver um.
const REDE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
const erroMidia = (x, q) => x?.name === 'NotAllowedError' ? `Libere ${q} nas permissões do navegador e tente de novo.` : x?.name === 'NotFoundError' ? `Não encontrei ${q} neste aparelho.` : x?.name === 'NotReadableError' ? `Outro programa está usando ${q}.` : `Não consegui ligar ${q}.`;
const estadoChamada = () => C ? { cham: true, mic: !!C.mic, cam: !!C.cam, tela: !!C.tela } : { cham: false };
const VIDEO = { width: { ideal: 640 }, height: { ideal: 360 }, frameRate: { ideal: 24, max: 30 }, facingMode: 'user' };
const AUDIO = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };

function dChamada() {
  if (!Sala) return; if (C) return minimizar(false); const ps = [...new Set(naChamada().map(([, m]) => m.uid))];
  if (!navigator.mediaDevices || !window.RTCPeerConnection) return aviso('Este navegador não faz chamadas de vídeo.');
  if (!Sala.viva) return aviso('Ainda conectando à sala. Tente de novo em instantes.');
  if (naChamada().length >= MAXC) return aviso(`A chamada já está com ${MAXC} pessoas, que é o limite.`);
  abrir(`<form class="antes" data-f="entrarchamada"><h2 id="dlg-t">Entrar na chamada</h2><div class="fila">${ps.map(pessoa).join('') || pessoa(meuUid())}</div><p>${ps.length ? `${e(ps.map(nomeDe).join(', '))} já ${ps.length === 1 ? 'está' : 'estão'} lá.` : 'Você será a primeira pessoa. Quem abrir a sala vê que a chamada começou.'}</p>
<label class="lin"><input type="checkbox" name="mic" checked> Entrar com o microfone ligado</label><label class="lin"><input type="checkbox" name="cam"> Entrar com a câmera ligada</label><p class="mut peq">O vídeo vai direto de um aparelho para o outro e não é gravado.</p><div class="lb"><button class="b p">Entrar</button><button type="button" class="b" data-a="fechar">Voltar</button></div></form>`);
}
async function entrarChamada(mic, cam) {
  fechar(); const c = C = { sala: Sala, pares: new Map(), mic: null, cam: null, tela: null, ini: Date.now(), min: false }; desenhar(); montarChamada();
  try { c.ac = new AudioContext(); c.ac.resume?.(); } catch { /* sem medidor de voz */ }
  if (mic || cam) {
    let st = null; try { st = await navigator.mediaDevices.getUserMedia({ audio: mic && AUDIO, video: cam && VIDEO }); }
    catch (x) { if (mic && cam) st = await navigator.mediaDevices.getUserMedia({ audio: AUDIO }).catch(() => null); aviso(st ? erroMidia(x, 'a câmera') : erroMidia(x, mic && cam ? 'a câmera e o microfone' : mic ? 'o microfone' : 'a câmera') + ' Você entrou só para ouvir.'); }
    if (C !== c) return st?.getTracks().forEach(t => t.stop());
    if (st) { c.mic = st.getAudioTracks()[0] || null; c.cam = st.getVideoTracks()[0] || null; }
  }
  c.pronta = true; vigiar(c.mic, 'mic'); vigiar(c.cam, 'cam'); if (c.mic) ouvirNivel(c, EU, new MediaStream([c.mic]));
  c.t = setInterval(() => pulsoChamada(c), 140); navigator.wakeLock?.request('screen').then(w => { if (C === c) c.acesa = w; else w.release(); }).catch(() => {});
  c.sala.linha.ondeEstou(); acertarPares(); pintarChamada(); pintarSala();
}
const vigiar = (t, k) => { if (t) t.onended = () => { if (C && C[k] === t) { C[k] = null; trocar(); } }; };
function sairChamada(quieto) {
  const c = C; if (!c) return; C = null; c.sala.linha?.avisa('sinal', { de: EU, para: '*', t: 'tchau' });
  for (const k of [...c.pares.keys()]) soltar(c, k); for (const t of [c.mic, c.cam, c.tela]) t?.stop(); clearInterval(c.t); c.ac?.close().catch(() => {}); c.acesa?.release().catch(() => {});
  c.sala.linha?.ondeEstou(); const el = $('#chamada'); el.hidden = true; el.innerHTML = ''; document.body.classList.remove('emcham', 'mincham'); if (!quieto) desenhar();
}
function soltar(c, k) { const p = c.pares.get(k); if (!p) return; c.pares.delete(k); clearTimeout(p.fora); clearTimeout(p.demora); p.pc.onconnectionstatechange = p.pc.onicecandidate = p.pc.ontrack = null; p.pc.close(); document.getElementById('par-' + k)?.remove(); }

// ───────── ligações ─────────
// Entre dois aparelhos, quem tem o código maior faz a oferta. Assim os dois nunca chamam ao mesmo tempo.
function acertarPares() {
  const c = C; if (!c?.pronta) return; const la = Object.fromEntries(naChamada().filter(([k]) => k !== EU));
  for (const [k, m] of Object.entries(la)) { const p = c.pares.get(k); if (p) { p.m = m; clearTimeout(p.fora); p.fora = 0; } else if (c.pares.size < MAXC - 1) { novoPar(c, k, m); if (EU > k) ofertar(c, k); } }
  for (const [k, p] of c.pares) if (!la[k]) { if (!c.sala.membros[p.m.uid]) soltar(c, k); else p.fora ||= setTimeout(() => { if (c.sala.viva) soltar(c, k); else p.fora = 0; pintarChamada(); }, 9000); }
  pintarChamada();
}
function novoPar(c, k, m) {
  const pc = new RTCPeerConnection({ iceServers: REDE, bundlePolicy: 'max-bundle' }), p = { pc, m, midia: new MediaStream(), gelo: [], meu: [], st: 'new', voltas: 0 }; c.pares.set(k, p);
  pc.onicecandidate = ev => { if (!ev.candidate) return; p.meu.push(ev.candidate.toJSON()); p.tg ||= setTimeout(() => { p.tg = 0; sinal(k, 'gelo', p.meu.splice(0)); }, 120); };
  pc.ontrack = ev => { p.midia.getTracks().filter(t => t.kind === ev.track.kind).forEach(t => p.midia.removeTrack(t)); p.midia.addTrack(ev.track); if (ev.track.kind === 'audio') ouvirNivel(c, k, new MediaStream([ev.track])); ev.track.onunmute = pintarChamada; pintarChamada(); };
  pc.onconnectionstatechange = () => { p.st = pc.connectionState; if (p.st === 'connected') { p.voltas = 0; p.lento = false; clearTimeout(p.demora); limitar(p); } if (p.st === 'failed') religar(c, k); pintarChamada(); };
  p.demora = setTimeout(() => { if (p.st !== 'connected') { p.lento = true; pintarChamada(); } }, 20000);
  return p;
}
const religar = (c, k) => { const p = c.pares.get(k); if (!p || ++p.voltas > 4) { if (p) p.lento = true; return; } if (EU > k) setTimeout(() => c.pares.get(k) === p && ofertar(c, k, true), 700 * p.voltas); else sinal(k, 'refaz'); };
const sinal = (para, t, d) => Sala?.linha?.avisa('sinal', { de: EU, para, t, d });
async function ofertar(c, k, denovo) {
  const p = c.pares.get(k); try {
    if (!p.pc.getTransceivers().length) { p.pc.addTransceiver('audio', { direction: 'sendrecv' }); p.pc.addTransceiver('video', { direction: 'sendrecv' }); await porFaixas(c, p); }
    await p.pc.setLocalDescription(await p.pc.createOffer(denovo ? { iceRestart: true } : {})); sinal(k, 'oferta', p.pc.localDescription.sdp);
  } catch (x) { console.warn('oferta', x?.name); }
}
const porFaixas = (c, p) => Promise.all(p.pc.getTransceivers().map(t => t.sender.replaceTrack((t.receiver.track.kind === 'audio' ? c.mic : c.tela || c.cam) || null)));
// Um sinal por vez, na ordem em que chegou.
function receberSinal(s) { const c = C; if (!c || !s || (s.para !== EU && s.para !== '*') || typeof s.de !== 'string') return; c.fila = (c.fila || Promise.resolve()).then(() => C === c && tratarSinal(c, s)).catch(x => console.warn('sinal', s.t, x?.name || x)); }
async function tratarSinal(c, { de, t, d }) {
  if (t === 'tchau') { soltar(c, de); return pintarChamada(); }
  let p = c.pares.get(de); if (!p) { const m = Sala.on[de]; if (t !== 'oferta' || !m || !Sala.membros[m.uid] || !c.pronta || c.pares.size >= MAXC - 1) return; p = novoPar(c, de, m); }
  if (t === 'oferta' && EU < de) {
    if (p.pc.signalingState !== 'stable') await p.pc.setLocalDescription({ type: 'rollback' }); await p.pc.setRemoteDescription({ type: 'offer', sdp: d });
    for (const x of p.pc.getTransceivers()) x.direction = 'sendrecv'; await porFaixas(c, p); await p.pc.setLocalDescription(await p.pc.createAnswer()); sinal(de, 'resposta', p.pc.localDescription.sdp); await derreter(p);
  } else if (t === 'resposta' && p.pc.signalingState === 'have-local-offer') { await p.pc.setRemoteDescription({ type: 'answer', sdp: d }); await derreter(p); }
  else if (t === 'gelo') { p.gelo.push(...[].concat(d)); if (p.pc.remoteDescription) await derreter(p); }
  else if (t === 'refaz' && EU > de) religar(c, de);
}
const derreter = async p => { for (const g of p.gelo.splice(0)) await p.pc.addIceCandidate(g).catch(() => {}); };
// Com mais gente, cada vídeo usa menos internet.
function limitar(p) { const s = p.pc.getSenders().find(x => x.track?.kind === 'video'); if (!s || !C) return; const q = s.getParameters(); if (!q.encodings?.length) return; q.encodings[0].maxBitrate = C.tela ? 1200000 : [700000, 700000, 500000, 400000, 300000, 250000][C.pares.size] || 250000; s.setParameters(q).catch(() => {}); }
async function trocar() { const c = C; if (!c) return; await Promise.all([...c.pares.values()].map(p => p.pc.getTransceivers().length && porFaixas(c, p).then(() => limitar(p)))).catch(() => {}); c.sala.linha?.ondeEstou(); pintarChamada(); }

// ───────── voz: a semente reage a quem fala ─────────
function ouvirNivel(c, k, st) { if (!c.ac) return; try { const a = c.ac.createAnalyser(); a.fftSize = 512; c.ac.createMediaStreamSource(st).connect(a); (c.niveis ||= {})[k] = { a, b: new Uint8Array(512), v: 0 }; } catch { /* sem medidor */ } }
function pulsoChamada(c) {
  for (const [k, n] of Object.entries(c.niveis || {})) { n.a.getByteTimeDomainData(n.b); let s = 0; for (const x of n.b) s += (x - 128) ** 2; n.v = Math.max(Math.sqrt(s / 512) / 128, n.v * .7); const el = document.getElementById('par-' + k); if (el) { const mudo = el.classList.contains('mudo'); el.classList.toggle('fala', !mudo && n.v > .025); el.style.setProperty('--voz', mudo ? 0 : Math.min(1, n.v * 7).toFixed(2)); } }
  const t = $('#ctempo'); if (t) t.textContent = rel((Date.now() - c.ini) / 1000);
}

// ───────── tela ─────────
const TELHA = 'getDisplayMedia' in (navigator.mediaDevices || {});
function montarChamada() {
  const el = $('#chamada'); el.hidden = false;
  el.innerHTML = `<header><div><strong>${e(C.sala.nome)}</strong><span id="ctempo" role="timer">00:00</span></div>${bi('minimizar', 'chat', 'Voltar à conversa', 'ib so-cel')}</header>
<svg class="ramo" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 22C160-6 300 50 480 24S820 2 960 26s180 10 260-6" fill="none" stroke="#17905c" stroke-width="9" vector-effect="non-scaling-stroke"/></svg>
<div class="telas" id="ctelas"></div><footer>${bi('cmic', 'mic', 'Microfone', 'ctl')}${bi('ccam', 'cam', 'Câmera', 'ctl')}${TELHA && !TOQUE.matches ? bi('ctela', 'tela', 'Mostrar a tela', 'ctl') : ''}${bi('sairchamada', 'fone', 'Sair da chamada', 'ctl fora')}</footer>
<button class="reabre" data-a="maximizar" aria-label="Abrir a chamada">${is('abrir')}<span></span></button>`;
  minimizar(false);
}
function pintarChamada() {
  const c = C, cx = $('#ctelas'); if (!c || !cx) return;
  const um = (k, m, midia, st) => {
    let el = document.getElementById('par-' + k); const eu = k === EU;
    if (!el) { el = document.createElement('div'); el.id = 'par-' + k; el.className = 'pess'; el.innerHTML = `<svg class="cabo" viewBox="0 0 60 40" aria-hidden="true"><path d="M30 0V40" stroke="#17905c" stroke-width="6"/><path d="M31 24C36 6 50 4 60 8 56 22 44 28 31 24Z" fill="#17905c"/></svg><div class="casca"><video playsinline autoplay ${eu ? 'muted' : ''}></video><div class="fruta">${pessoa(m.uid)}</div><p class="nomep"><span></span></p><p class="est"></p></div>`; cx.append(el); }
    const v = el.querySelector('video'), img = !!(m.cam || m.tela), n = el.querySelector('.nomep'); if (v.srcObject !== midia) { v.srcObject = midia; if (!eu) v.play?.().catch(() => { if (C === c && !c.mudoAviso) { c.mudoAviso = true; aviso('Toque para ouvir a chamada.', tocarTudo, 'Ouvir'); } }); }
    el.classList.toggle('video', img); el.classList.toggle('mudo', !m.mic); el.classList.toggle('tela', !!m.tela); el.classList.toggle('minha', eu && !m.tela); el.querySelector('.fr').classList.toggle('dorme', !m.mic);
    n.innerHTML = (m.mic ? '' : is('micno')) + `<span>${e(eu ? 'Você' : nomeDe(m.uid))}${m.tela ? ', mostrando a tela' : ''}</span>`; el.querySelector('.est').textContent = eu || st.st === 'connected' ? '' : st.lento ? 'A ligação direta não fechou. Tentem outra rede, como o Wi-Fi.' : st.voltas ? 'Reconectando…' : 'Conectando…';
  };
  const vt = c.tela || c.cam; if (c.vt !== vt) { c.vt = vt; c.meu = vt ? new MediaStream([vt]) : null; }
  um(EU, { uid: meuUid(), ...estadoChamada() }, c.meu || null, {}); for (const [k, p] of c.pares) um(k, p.m, p.midia, p);
  cx.dataset.n = cx.children.length; cx.style.setProperty('--o', Math.max(1, cx.children.length - 1)); cx.classList.toggle('comtela', !!cx.querySelector('.tela'));
  for (const [a, k, on, sim, nao] of [['cmic', 'mic', c.mic, 'Desligar o microfone', 'Ligar o microfone'], ['ccam', 'cam', c.cam, 'Desligar a câmera', 'Ligar a câmera'], ['ctela', 'tela', !c.tela, 'Mostrar a tela', 'Parar de mostrar a tela']]) { const b = $(`#chamada [data-a="${a}"]`); if (!b) continue; const r = on ? sim : nao; b.classList.toggle('off', !on); b.setAttribute('aria-label', r); b.title = r; b.innerHTML = is(k === 'tela' ? 'tela' : on ? k : k + 'no'); }
  $('#chamada .reabre span').textContent = `Chamada, ${n1(c.pares.size + 1, 'pessoa', 'pessoas')}`;
}
const tocarTudo = () => { C?.ac?.resume?.(); document.querySelectorAll('#ctelas video').forEach(v => v.play().catch(() => {})); };
function minimizar(v) { if (!C) return; C.min = v; const cl = document.body.classList; cl.toggle('emcham', !v); cl.toggle('mincham', v); if (!v && vista !== 'salas') ir('salas'); const c = $('#s-chat'); if (c) c.scrollTop = c.scrollHeight; }
const F_CHAMADA = { entrarchamada: (f, o) => entrarChamada(!!o.mic, !!o.cam) };
async function alternar(k, pede, q) {
  const c = C; if (!c?.pronta) return; if (c[k]) { const t = c[k]; c[k] = null; t.onended = null; t.stop(); if (k === 'mic' && c.niveis) delete c.niveis[EU]; return trocar(); }
  try { const st = await pede(), t = st.getTracks()[0]; if (C !== c || c[k]) return st.getTracks().forEach(x => x.stop()); c[k] = t; vigiar(t, k); if (k === 'mic') ouvirNivel(c, EU, st); trocar(); } catch (x) { if (k !== 'tela' || x?.name !== 'NotAllowedError') aviso(erroMidia(x, q)); }
}
const A_CHAMADA = {
  chamada: dChamada, sairchamada: () => sairChamada(), minimizar: () => { minimizar(true); }, maximizar: () => minimizar(false),
  cmic: () => alternar('mic', () => navigator.mediaDevices.getUserMedia({ audio: AUDIO }), 'o microfone'), ccam: () => alternar('cam', () => navigator.mediaDevices.getUserMedia({ video: VIDEO }), 'a câmera'), ctela: () => alternar('tela', () => navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 12 }, audio: false }), 'o compartilhamento de tela'),
};
addEventListener('pagehide', () => { if (C) sairChamada(true); });
addEventListener('hashchange', () => { if (C && vista !== 'salas') minimizar(true); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && C) { tocarTudo(); navigator.wakeLock?.request('screen').then(w => { if (C) C.acesa = w; }).catch(() => {}); } });
