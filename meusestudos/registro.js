// Presença, registros de uso e conteúdo publicado pela administração. Sem o supabase.sql novo, tudo aqui fica quieto e o resto do app segue igual.
let Acesso = {}, fila = [], tFila = 0, semRegistro = false, tPres = 0;
const LSL = 'meus-estudos-log', LSC = 'meus-estudos-conteudo', FALTASQL2 = 'Esta parte ainda não foi ativada. Falta rodar o supabase.sql novo no Supabase.';
try { fila = JSON.parse(localStorage.getItem(LSL) || '[]'); } catch { /* sem armazenamento */ }
const guardarFila = () => { try { localStorage.setItem(LSL, JSON.stringify(fila.slice(-200))); } catch { /* cheio */ } };
// Guarda o que aconteceu, nunca o texto que a pessoa escreveu.
function registrarLog(t, d = {}, n = 'info') {
  if (!sessao() || semRegistro) return;
  fila.push({ u: sessao().uid, t, d: { ...d, w: innerWidth }, n, q: Date.now() }); if (fila.length > 200) fila.shift(); guardarFila();
  clearTimeout(tFila); tFila = setTimeout(enviarLog, n === 'erro' ? 1500 : 12000);
}
async function enviarLog() {
  const u = sessao()?.uid; if (!u) return; fila = fila.filter(x => x.u === u); const l = fila.slice(0, 50); if (!l.length) return;
  try { await rpc('estudos_registrar', { p: l.map(({ t, d, n, q }) => ({ t, d, n, q })) }); fila = fila.filter(x => !l.includes(x)); guardarFila(); if (fila.length) tFila = setTimeout(enviarLog, 2000); }
  catch (x) { if (ERROSALA[x.code] === 'tabela') { semRegistro = true; fila = []; guardarFila(); } }
}
const vistos = new Set();
function anotarErro(tipo, msg, onde = '') { const k = tipo + msg; if (vistos.has(k) || vistos.size > 20) return; vistos.add(k); registrarLog(tipo, { msg: String(msg).slice(0, 300), onde: String(onde).slice(0, 160), tela: vista }, 'erro'); }
addEventListener('error', ev => { if (ev.message) anotarErro('erro_app', ev.message, (ev.filename || '').split('/').pop() + ':' + ev.lineno); });
addEventListener('unhandledrejection', ev => { const x = ev.reason; if (x?.code === 'rede' || x?.name === 'AbortError') return; anotarErro('erro_app', x?.message || x, String(x?.stack || '').split('\n')[1] || ''); });
const aparelho = () => { const u = navigator.userAgent; return `${/iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? (/Mobile/.test(u) ? 'Celular Android' : 'Tablet Android') : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'Mac' : /Linux/.test(u) ? 'Linux' : 'Outro'}, ${/Edg\//.test(u) ? 'Edge' : /OPR\//.test(u) ? 'Opera' : /Firefox/.test(u) ? 'Firefox' : /Chrome/.test(u) ? 'Chrome' : /Safari/.test(u) ? 'Safari' : 'outro navegador'}`; };
// Aba aberta e esquecida não conta como presença: senão os avisos de estudo nunca chegariam no celular.
let mexeuEm = Date.now(); for (const n of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchmove']) addEventListener(n, () => { mexeuEm = Date.now(); }, { passive: true, capture: true });
const porAqui = () => Date.now() - mexeuEm < 6e5 || !!S.run.timer || !!P;
async function presenca(entrou) {
  const u = sessao()?.uid; if (!u) return; clearTimeout(tPres); tPres = setTimeout(() => presenca(), 3e5); if ((document.hidden || !porAqui()) && !entrou) return;
  try {
    const a = await rpc('estudos_presenca', { p_aparelho: aparelho() }); if (sessao()?.uid !== u) return;
    const mudou = !!a.admin !== !!Acesso.admin; Acesso = a;
    if (a.bloqueado) { const motivo = a.motivo; sair(); fechar(); $('#leitor').close(); ui.porta = ['entrar', 'O acesso desta conta foi suspenso.' + (motivo ? ' Motivo: ' + motivo : '') + ' Fale com quem administra a plataforma.', '']; $('#porta').innerHTML = ''; return desenhar(); }
    if (entrou) { registrarLog('entrou', { aparelho: aparelho() }); renovarAvisos(); }
    if (a.trocar) dSenhaNova(); if (mudou) desenhar();
  } catch (x) { if (ERROSALA[x.code] === 'tabela') { Acesso = { falta: true }; clearTimeout(tPres); } else if (x.code === 'user_banned') sair(); }
}
function dSenhaNova() {
  if ($('#dlg').open) return void setTimeout(() => Acesso.trocar && dSenhaNova(), 20000);
  abrir(`<form data-f="senhanova"><h2 id="dlg-t">Escolha a sua senha</h2><p>Você entrou com uma senha provisória. Crie a sua, que só você conhece.</p><label>Senha nova<input type="password" name="s1" minlength="8" maxlength="72" autocomplete="new-password" required></label><label>Repita a senha<input type="password" name="s2" minlength="8" maxlength="72" autocomplete="new-password" required></label><p id="smsg" role="alert" hidden></p><div class="lb"><button class="b p">Salvar senha</button></div></form>`);
}
const F_REG = { async senhanova(f, o) {
  const m = f.querySelector('#smsg'), bt = f.querySelector('.b.p'), diz = t => { m.textContent = t; m.hidden = false; }; if (o.s1 !== o.s2) return diz('As duas senhas estão diferentes.');
  bt.disabled = true; try { await api('/auth/v1/user', { metodo: 'PUT', corpo: { password: o.s1 }, token: await token() }); await rpc('estudos_senha_trocada', {}); Acesso.trocar = false; registrarLog('senha_trocada'); fechar(); aviso('Senha salva.'); } catch (x) { diz(ERRO[x.code] || 'Não deu certo agora. Tente de novo.'); bt.disabled = false; }
} };
addEventListener('pagehide', () => { if (fila.length) enviarLog(); });

// ───────── conteúdo da administração ─────────
let Cont = []; const oculto = new Set(), extraBase = new Set(), extraConc = new Set(), PRONTAS = new Set(Object.keys(CONCURSOS));
const deTipo = t => Cont.filter(x => x.tipo === t && x.publicado);
const idAdm = x => 'adm' + x.id.replace(/-/g, '');
const txt = (v, n) => String(v ?? '').slice(0, n);
function aplicarConteudo(l) {
  Cont = (Array.isArray(l) ? l : []).filter(x => x && x.dados && typeof x.dados === 'object' && typeof x.id === 'string');
  oculto.clear(); deTipo('ocultar').forEach(x => oculto.add(x.dados.k));
  extraBase.forEach(k => { delete base[k]; }); extraBase.clear(); extraConc.forEach(k => { delete CONCURSOS[k]; }); extraConc.clear();
  for (const id in fixas) if (id.startsWith('adm')) delete fixas[id];
  for (const x of deTipo('questao').filter(deCargo)) { const d = x.dados; if (MAT[d.m] && Array.isArray(d.a) && d.a.length === 5 && d.q) fixas[idAdm(x)] = { id: idAdm(x), r: d.tid ? [txt(d.tid, 64)] : [], m: d.m, q: txt(d.q, 6000), a: d.a.map(a => txt(a, 1000)), x: txt(d.x, 4000) }; }
  for (const x of deTipo('assunto').filter(deCargo)) { const d = x.dados; if (MAT[d.m] && /^\d{4}-\d\d-\d\d$/.test(d.d) && d.a) { base[idAdm(x)] = { id: idAdm(x), a: txt(d.a, 300), m: d.m, d: d.d, h: Number(d.h) || 2 }; extraBase.add(idAdm(x)); } }
  for (const x of deTipo('concurso')) { const d = x.dados; if (UFS[d.uf] && d.orgao && [d.ini, d.fim, d.prova].every(z => /^\d{4}-\d\d-\d\d$/.test(z)) && linkSeguro(d.edital)) { CONCURSOS[idAdm(x)] = { ...d, estado: NOMEUF[d.uf], conteudo: false, cor: ['#1f62c9', '#d8e6ff'] }; extraConc.add(idAdm(x)); } }
}
const apostilasAdm = (m, tid) => deTipo('apostila').filter(x => deCargo(x) && x.dados.m === m && (tid === undefined || (x.dados.tid || '') === tid));
function capaAdm(x) {
  const d = x.dados, k = 'adm:' + x.id, l = lidos()[k], im = imgSegura(d.c), dentro = `<span class="ca">${im ? `<img src="${im}" alt="">` : `<span class="arte"><svg viewBox="0 0 24 24" aria-hidden="true">${TIPO.livro}</svg><b>${silabas(e(d.t))}</b></span>`}${d.p ? SELO : ''}${l ? `<span class="li"><i style="width:${Math.max(3, pct(l.p, l.n))}%"></i></span>` : ''}</span><span class="tt">${e(d.t)}</span><span class="mut">${l ? `Página ${l.p} de ${l.n}` : d.n ? n1(d.n, 'página', 'páginas') : 'Abre em outra aba'}</span>`;
  return d.p ? `<div class="cpm"><button class="cp m-${d.m}" data-a="ler" data-v="${e(k)}">${dentro}</button>${botaoBx(k, d.t)}</div>` : /^https:\/\//.test(d.u || '') ? `<a class="cp m-${d.m}" data-k="${e(k)}" href="${e(d.u)}" target="_blank" rel="noopener noreferrer">${dentro}</a>` : '';
}
async function buscarConteudo() {
  if (!sessao()) return;
  try { const l = await rest('estudos_conteudo?select=id,tipo,dados,publicado,criado&order=criado&limit=1000'); const mudou = JSON.stringify(l) !== JSON.stringify(Cont); if (!mudou) return; aplicarConteudo(l); try { localStorage.setItem(LSC, JSON.stringify(l.filter(x => x.publicado))); } catch { /* cheio */ } aoSincronizar(true); }
  catch (x) { if (ERROSALA[x.code] !== 'tabela') console.warn('conteúdo', x.code); }
}
const avisosAdm = () => deTipo('aviso').filter(x => (!x.dados.ate || x.dados.ate >= hoje()) && !(S.cfg.avisos?.l || []).includes(x.id)).slice(-3).map(x => `<div class="alerta calmo recado"><span><strong>${e(x.dados.t)}</strong>${x.dados.x ? '<br>' + e(x.dados.x) : ''}</span><button class="b" data-a="avisolido" data-v="${e(x.id)}">Entendi</button></div>`).join('');
const A_REG = { avisolido(id) { salvar('cfg', 'avisos', { l: [...(S.cfg.avisos?.l || []), id].slice(-60) }); desenhar(); } };
function ligarRegistro() { try { aplicarConteudo(JSON.parse(localStorage.getItem(LSC) || '[]')); } catch { /* nada guardado */ } if (sessao()) { presenca(true); buscarConteudo(); } }
