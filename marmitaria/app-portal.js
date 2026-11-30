// =========================================================
// MARMITA CONTROL — tela "Portal do cliente" no painel
//  • Alerta de compra: sino + tela piscando + notificação quando
//    alguém compra pelo portal (ou pela loja online)
//  • Avisos: mensagens que aparecem no portal dos clientes
//  • Históricos: junta os cadastros antigos do painel à matrícula
// Tudo pelas funções portal_admin_* (ver portal-cliente.sql).
// =========================================================

const PA = {
  iniciado: false, semSql: false,
  desde: null, vistos: new Set(), timer: null, ultimaOk: null, falhas: 0,
  fila: [], tocando: null, piscar: null, tituloOriginal: document.title,
  acessos: [], avisos: [], aba: 'alertas', wake: null,
};
const PA_CFG_KEY = 'marmita_alerta_cfg';
const PA_IGNORAR_KEY = 'marmita_portal_ignorar';
function paIgnorados() {
  try { const v = JSON.parse(localStorage.getItem(PA_IGNORAR_KEY) || '[]'); return Array.isArray(v) ? v : []; }
  catch { return []; }
}
PA.cfg = Object.assign({ som: true, notif: true, vibrar: true, tela: false }, lerLocal(PA_CFG_KEY, {}));

// ---------------------------------------------------------
// som (gerado na hora: não precisa de arquivo de áudio)
// ---------------------------------------------------------
let paAudio = null;
function paCtx() {
  if (!paAudio) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    paAudio = new C();
  }
  return paAudio;
}
function paSomLiberado() { return !!paAudio && paAudio.state === 'running'; }
async function paLiberarSom() {
  const c = paCtx(); if (!c) return;
  try { await c.resume(); } catch { /* navegador ainda bloqueando */ }
  paAtualizarBotaoSom();
}
function paAtualizarBotaoSom() {
  const precisa = PA.cfg.som && !PA.semSql && !paSomLiberado();
  $('paAtivarSom')?.classList.toggle('hidden', !precisa);
}
// sino "din-don-din" bem audível
function paTocarSino() {
  const c = paCtx(); if (!c || c.state !== 'running') return;
  const t = c.currentTime;
  const mestre = c.createGain(); mestre.gain.value = 0.9; mestre.connect(c.destination);
  [[1318.5, 0], [987.8, 0.28], [1318.5, 0.56], [1568, 0.84]].forEach(([f, d]) => {
    [[f, 'triangle', 0.7], [f * 2.01, 'sine', 0.18], [f * 3.02, 'sine', 0.08]].forEach(([freq, tipo, vol]) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = tipo; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t + d);
      g.gain.exponentialRampToValueAtTime(vol, t + d + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.9);
      o.connect(g); g.connect(mestre);
      o.start(t + d); o.stop(t + d + 0.95);
    });
  });
}

// ---------------------------------------------------------
// procurar compras novas (a cada poucos segundos)
// ---------------------------------------------------------
async function paVerificar() {
  if (PA.semSql || paVerificar.rodando || !supabaseClient) return;
  paVerificar.rodando = true;
  try {
    // olha 2 min para trás (pedido salvo enquanto a pergunta anterior viajava) e ignora o que já avisou
    const desde = PA.desde ? new Date(new Date(PA.desde).getTime() - 120000).toISOString() : null;
    const { data, error } = await supabaseClient.rpc('portal_admin_novos_pedidos', { p_desde: desde });
    if (error) throw error;
    const lista = data?.pedidos || [];
    if (!PA.desde) {
      lista.forEach((p) => PA.vistos.add(p.id));
      PA.desde = data.agora;
    } else {
      const novos = lista.filter((p) => !PA.vistos.has(p.id));
      novos.forEach((p) => PA.vistos.add(p.id));
      if (lista.length) PA.desde = lista[lista.length - 1].criado > PA.desde ? lista[lista.length - 1].criado : PA.desde;
      if (novos.length) {
        paAlertar(novos);
        if (typeof recarregarPedidos === 'function') recarregarPedidos().then(paRenderHoje).catch(() => {});
      }
    }
    PA.ultimaOk = new Date(); PA.falhas = 0;
  } catch (err) {
    const m = String(err?.message || '') + ' ' + String(err?.code || '');
    if (/portal_admin_novos_pedidos|PGRST202|42883|does not exist|could not find/i.test(m)) {
      PA.semSql = true;
      $('paSemSql')?.classList.remove('hidden');
    }
    PA.falhas++;
  } finally {
    paVerificar.rodando = false;
    paRenderStatus();
    paAgendar();
  }
}
function paAgendar() {
  clearTimeout(PA.timer);
  if (PA.semSql) return;
  PA.timer = setTimeout(paVerificar, document.visibilityState === 'visible' ? 8000 : 20000);
}

// ---------------------------------------------------------
// o alerta (tela cheia + som + notificação + vibração)
// ---------------------------------------------------------
function paFormaTxt(p) {
  if (p.forma === 'quinzena') return 'na quinzena';
  if (/^Pago online/.test(p.observacoes || '')) return 'pago online';
  if (/^Pagamento online/.test(p.observacoes || '')) return 'pagando online';
  if (p.forma_recebimento === 'pix') return 'PIX';
  return p.forma === 'imediato' ? 'na hora' : (p.forma || '');
}
function paAlertar(novos) {
  PA.fila.push(...novos);
  paMostrarAlerta();
  if (PA.cfg.som) {
    paTocarSino();
    clearInterval(PA.tocando);
    let n = 0;
    PA.tocando = setInterval(() => { if (++n > 60) return paSilenciar(); paTocarSino(); }, 2600); // até ~2,5 min
  }
  if (PA.cfg.vibrar && navigator.vibrate) navigator.vibrate([400, 150, 400, 150, 800]);
  clearInterval(PA.piscar);
  let lig = false;
  PA.piscar = setInterval(() => {
    lig = !lig;
    document.title = lig ? `🔔 ${PA.fila.length > 1 ? PA.fila.length + ' COMPRAS' : 'NOVA COMPRA'}!` : PA.tituloOriginal;
  }, 900);
  if (PA.cfg.notif && 'Notification' in window && Notification.permission === 'granted') {
    novos.forEach((p) => paNotificar(p));
  }
  const b = $('navBadgePortal');
  if (b) { b.textContent = PA.fila.length; b.classList.remove('hidden'); }
}
async function paNotificar(p) {
  const titulo = `🛎️ ${p.cliente || 'Cliente'} comprou ${BRL(p.total)}`;
  const opts = {
    body: `${p.itens || ''}${p.itens ? ' · ' : ''}${paFormaTxt(p)}${p.observacoes ? '\n' + p.observacoes : ''}`,
    tag: 'compra-' + p.id, renotify: true, requireInteraction: true,
    icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', vibrate: [300, 100, 300],
  };
  try {
    const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
    if (reg) return await reg.showNotification(titulo, opts);
  } catch { /* cai para a notificação simples */ }
  try { const n = new Notification(titulo, opts); n.onclick = () => { window.focus(); paVi(); switchView('pedidos'); }; } catch { /* sem suporte */ }
}
function paMostrarAlerta() {
  const p = PA.fila[PA.fila.length - 1];
  if (!p) return;
  $('paAlertaKicker').textContent = p.origem === 'loja' ? 'Nova compra na loja!' : 'Nova compra no portal!';
  $('paAlertaNome').textContent = p.cliente || 'Cliente';
  $('paAlertaItens').textContent = p.itens || '';
  $('paAlertaValor').textContent = BRL(p.total);
  $('paAlertaForma').textContent = paFormaTxt(p);
  $('paAlertaForma').className = 'pa-alerta-forma ' + (p.forma === 'quinzena' ? 'f-quinzena' : 'f-pix');
  const obs = String(p.observacoes || '').replace(/^PIX pelo portal: confirmar recebimento( — )?/, '');
  $('paAlertaObs').textContent = obs ? '📝 ' + obs : '';
  $('paAlertaObs').classList.toggle('hidden', !obs);
  const outros = PA.fila.slice(0, -1);
  $('paAlertaMais').textContent = outros.length
    ? `+ ${plural(outros.length, 'outra compra', 'outras compras')}: ${outros.map((x) => `${x.cliente || 'Cliente'} (${BRL(x.total)})`).join(', ')}`
    : '';
  $('paAlertaMais').classList.toggle('hidden', !outros.length);
  const el = $('paAlerta');
  el.classList.remove('hidden');
  el.classList.remove('pa-entra'); void el.offsetWidth; el.classList.add('pa-entra');
  setTimeout(() => $('paVi').focus(), 50);
}
function paSilenciar() {
  clearInterval(PA.tocando); PA.tocando = null;
  clearInterval(PA.piscar); PA.piscar = null;
  document.title = PA.tituloOriginal;
  if (navigator.vibrate) navigator.vibrate(0);
}
function paVi() {
  paSilenciar();
  PA.fila = [];
  $('paAlerta').classList.add('hidden');
  $('navBadgePortal')?.classList.add('hidden');
  navigator.serviceWorker?.getRegistration?.().then((reg) => reg?.getNotifications?.())
    .then((ns) => (ns || []).forEach((n) => /^compra-/.test(n.tag) && n.close())).catch(() => {});
}

// ---------------------------------------------------------
// manter a tela ligada (modo balcão)
// ---------------------------------------------------------
async function paWakeLock() {
  if (!PA.cfg.tela || !('wakeLock' in navigator) || document.visibilityState !== 'visible') return;
  try { PA.wake = await navigator.wakeLock.request('screen'); PA.wake.addEventListener('release', () => { PA.wake = null; }); }
  catch { /* sem suporte ou bateria fraca */ }
}

// ---------------------------------------------------------
// INÍCIO (chamado pelo init() do painel depois do login)
// ---------------------------------------------------------
function setupPortalAdmin() {
  if (PA.iniciado) return;
  PA.iniciado = true;

  // qualquer toque libera o som (os navegadores exigem um toque antes de tocar áudio)
  const liberar = () => { if (PA.cfg.som) paLiberarSom(); };
  document.addEventListener('pointerdown', liberar, { passive: true });
  document.addEventListener('keydown', liberar);
  $('paAtivarSom').onclick = async () => { await paLiberarSom(); paTocarSino(); toast('Som das compras ligado 🔔'); };

  $('paVi').onclick = paVi;
  $('paVerPedidos').onclick = () => { paVi(); switchView('pedidos'); };
  document.addEventListener('keydown', (e) => {
    if (!$('paAlerta').classList.contains('hidden') && (e.key === 'Escape' || e.key === 'Enter')) { e.preventDefault(); paVi(); }
  });

  document.querySelectorAll('#portalAbas .chip').forEach((b) => { b.onclick = () => paIrAba(b.dataset.pa); });

  // opções do alerta
  const liga = (id, k, depois) => {
    const el = $(id); el.checked = !!PA.cfg[k];
    el.onchange = async () => { PA.cfg[k] = el.checked; salvarLocal(PA_CFG_KEY, PA.cfg); if (depois) await depois(el.checked); paRenderStatus(); };
  };
  liga('paOptSom', 'som', (on) => { if (on) paLiberarSom(); else paSilenciar(); paAtualizarBotaoSom(); });
  liga('paOptNotif', 'notif', async (on) => {
    if (!on || !('Notification' in window)) return;
    if (Notification.permission === 'default') await Notification.requestPermission();
    if (Notification.permission === 'denied') {
      toast('O navegador bloqueou as notificações. Libere nas configurações do site.', true);
      PA.cfg.notif = false; $('paOptNotif').checked = false; salvarLocal(PA_CFG_KEY, PA.cfg);
    }
  });
  liga('paOptVibrar', 'vibrar');
  liga('paOptTela', 'tela', (on) => { if (on) paWakeLock(); else PA.wake?.release?.(); });
  if (!('Notification' in window)) { $('paOptNotif').disabled = true; $('paNotifTxt').textContent = 'Este navegador não mostra notificações'; }
  if (!('wakeLock' in navigator)) $('paOptTela').closest('.pa-opt').classList.add('hidden');

  $('paTestar').onclick = async () => {
    await paLiberarSom();
    if (PA.cfg.notif && 'Notification' in window && Notification.permission === 'default') await Notification.requestPermission();
    paAlertar([{ id: 'teste-' + Date.now(), cliente: 'Cliente de teste', total: 23.5, forma: 'imediato', forma_recebimento: 'pix',
      itens: '1× Marmita grande, 1× Refrigerante lata', observacoes: 'Isto é só um teste 🙂', origem: 'portal' }]);
  };

  // avisos
  paMontarModelos();
  $('paFormAviso').addEventListener('submit', paEnviarAviso);
  ['paTitulo', 'paTexto', 'paPara'].forEach((id) => $(id).addEventListener('input', paPrevia));

  // acessos ao portal
  $('formAcesso').addEventListener('submit', paSalvarAcesso);
  $('paAccNovo').onclick = () => paAbrirAcesso();
  $('paAccBusca').addEventListener('input', paRenderAcessos);
  $('paAccFiltros').addEventListener('click', (e) => {
    const b = e.target.closest('[data-acc]'); if (!b) return;
    PA.accFiltro = b.dataset.acc;
    $('paAccFiltros').querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === b));
    paRenderAcessos();
  });
  $('accMatricula').addEventListener('input', (e) => { if (!e.target.readOnly) e.target.value = e.target.value.replace(/[^A-Za-z0-9]/g, ''); });

  // avaliações / pagamento online
  $('paAvDias').addEventListener('click', (e) => {
    const b = e.target.closest('[data-dias]'); if (!b) return;
    PA.avDias = Number(b.dataset.dias);
    $('paAvDias').querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === b));
    paCarregarAvaliacoes();
  });
  $('paTagSalvar').onclick = () => paSalvarTag($('paTag').value);
  $('paTagDesligar').onclick = () => { if (confirm('Desligar o pagamento online? O portal volta a mostrar o PIX copia e cola.')) paSalvarTag(''); };
  // estoque: a cada 30 s com a aba aberta (as vendas do dia mudam o "restam")
  setInterval(() => {
    if (PA.aba === 'estoque' && state.view === 'portal' && document.visibilityState === 'visible') paCarregarEstoque(true);
  }, 30000);

  // históricos
  $('paJuntarCertas').onclick = paJuntarCerteiras;
  $('paManJuntar').onclick = paJuntarManual;

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') { paVerificar(); paWakeLock(); }
  });
  window.addEventListener('online', paVerificar);

  // push: alerta com o painel fechado
  $('paOptPush').onchange = (e) => paPushLigar(e.target.checked);
  navigator.serviceWorker?.addEventListener('message', (e) => { if (e.data?.tipo === 'push') paVerificar(); });

  paAtualizarBotaoSom();
  paVerificar();
  paWakeLock();
  paPushRender();
}

// ---------------------------------------------------------
// PUSH no painel (Edge Function "enviar-push" manda quando entra compra)
// ---------------------------------------------------------
const paPushOk = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
function paBytes(b64) {
  const s = (b64 + '='.repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
}
async function paRegPainel() {
  await navigator.serviceWorker.register('sw.js').catch(() => null);
  return navigator.serviceWorker.ready;
}
async function paPushRender() {
  const chk = $('paOptPush'), txt = $('paPushTxt');
  if (!chk) return;
  const pronto = (msg, on, desabilita) => { txt.innerHTML = msg; chk.checked = !!on; chk.disabled = !!desabilita; };
  if (!paPushOk()) {
    return pronto(ehIOS?.() && !ehStandalone?.() ? 'No iPhone: instale o painel na tela de início e abra por lá para ligar' : 'Este navegador não recebe notificações push', false, true);
  }
  let st = null;
  try { st = await paRpc('portal_admin_push_status'); } catch { return pronto('Rode o portal-cliente.sql novo para usar', false, true); }
  if (!st?.configurado) return pronto('Falta configurar no Supabase (veja <b>LEIA-ME-PORTAL.md → Notificações push</b>)', false, true);
  if (!st.pg_net) return pronto('Falta ligar o pg_net (rode o <b>privado/push-config.sql</b>)', false, true);
  if (Notification.permission === 'denied') return pronto('Notificações bloqueadas no navegador: libere nas configurações do site', false, true);
  let sub = null;
  try { sub = await (await paRegPainel()).pushManager.getSubscription(); } catch { /* sem SW */ }
  const ligado = !!sub && Notification.permission === 'granted';
  if (ligado) paRpc('portal_admin_push_inscrever', { p_sub: sub.toJSON() }).catch(() => {});   // reconfirma
  pronto(ligado
    ? `Ligado neste aparelho ✓ · ${plural(st.aparelhos_admin, 'aparelho seu', 'aparelhos seus')} · ${plural(st.clientes, 'cliente recebe', 'clientes recebem')} avisos`
    : 'Notificação no celular/computador mesmo sem o painel aberto', ligado, false);
}
async function paPushLigar(on) {
  const chk = $('paOptPush'); chk.disabled = true;
  try {
    const reg = await paRegPainel();
    if (on) {
      if (await Notification.requestPermission() !== 'granted') throw new Error('Sem permissão para notificações.');
      const chave = await paRpc('portal_push_chave');
      if (!chave) throw new Error('Push ainda não configurado no Supabase.');
      let sub = await reg.pushManager.getSubscription();
      if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: paBytes(chave) });
      await paRpc('portal_admin_push_inscrever', { p_sub: sub.toJSON() });
      toast('Pronto! Compras novas chegam neste aparelho mesmo com o painel fechado 🔔');
    } else {
      const sub = await reg.pushManager.getSubscription();
      if (sub) { await paRpc('portal_push_cancelar', { p_endpoint: sub.endpoint }).catch(() => {}); await sub.unsubscribe(); }
      toast('Alerta com o painel fechado desligado neste aparelho.');
    }
  } catch (err) { toast(err.message || 'Não deu para mudar.', true); }
  chk.disabled = false;
  paPushRender();
}

function abrirPortalAdmin() {
  paIrAba(PA.aba);
  paCarregarAcessos();
  paPushRender();
}
function paIrAba(aba) {
  PA.aba = aba;
  document.querySelectorAll('#portalAbas .chip').forEach((b) => b.classList.toggle('active', b.dataset.pa === aba));
  document.querySelectorAll('.pa-aba').forEach((el) => el.classList.toggle('hidden', el.id !== 'pa-' + aba));
  if (aba === 'alertas') { paRenderStatus(); paRenderHoje(); }
  if (aba === 'avisos') { paPrevia(); paCarregarAvisos(); }
  if (aba === 'historicos') paRenderHistoricos();
  if (aba === 'acessos') { paRenderAcessos(); paCarregarAcessos(); }
  if (aba === 'estoque') paCarregarEstoque();
  if (aba === 'avaliacoes') paCarregarAvaliacoes();
  if (aba === 'online') paCarregarOnline();
}

async function paRpc(fn, args = {}) {
  const { data, error } = await supabaseClient.rpc(fn, args);
  if (error) {
    if (/PGRST202|42883|could not find|does not exist/i.test((error.message || '') + (error.code || ''))) {
      PA.semSql = true; $('paSemSql').classList.remove('hidden');
    }
    throw new Error(error.message || 'Erro ao falar com o banco.');
  }
  return data;
}
async function paCarregarAcessos() {
  try {
    PA.acessos = await paRpc('portal_admin_acessos') || [];
    $('paListaFunc').innerHTML = PA.acessos.filter((a) => a.ativo)
      .map((a) => `<option value="${esc(paNomeBonito(a.nome))} · ${esc(a.matricula)}"></option>`).join('');
    if (PA.aba === 'historicos') paRenderHistoricos();
    if (PA.aba === 'acessos') paRenderAcessos();
  } catch { /* aviso já aparece em paSemSql */ }
}
const paNomeBonito = (n) => String(n || '').toLowerCase().replace(/(^|\s)(\S)/g, (m, s, c) => s + c.toUpperCase())
  .replace(/\b(Da|De|Do|Dos|Das|E)\b/g, (m) => m.toLowerCase());
function paAcessoDoTexto(txt) {
  const v = String(txt || '').trim();
  if (!v) return null;
  const mat = (v.match(/(\d{4,})\s*$/) || [])[1];
  if (mat) return PA.acessos.find((a) => a.matricula === mat) || null;
  const n = normalize(v);
  const achados = PA.acessos.filter((a) => normalize(a.nome) === n || normalize(a.nome).startsWith(n));
  return achados.length === 1 ? achados[0] : null;
}

// ---------------------------------------------------------
// ALERTAS: status + compras de hoje
// ---------------------------------------------------------
function paRenderStatus() {
  const el = $('paStatus'); if (!el) return;
  paAtualizarBotaoSom();
  if (PA.semSql) { el.innerHTML = ''; return; }
  const ok = PA.ultimaOk && PA.falhas < 3;
  const somOk = !PA.cfg.som || paSomLiberado();
  const notifOk = !PA.cfg.notif || !('Notification' in window) || Notification.permission === 'granted';
  el.className = 'pa-status ' + (ok && somOk ? 'pa-status-ok' : 'pa-status-alerta');
  el.innerHTML = `
    <span class="pa-pulso" aria-hidden="true"></span>
    <div>
      <b>${ok ? 'Vigiando compras do portal' : 'Sem conexão com o banco — tentando de novo…'}</b>
      <small>${ok ? `Confere a cada poucos segundos · última vez às ${PA.ultimaOk.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}` : 'Verifique a internet'}
      ${!somOk ? ' · <strong>o som ainda está bloqueado: toque em "Testar alerta"</strong>' : ''}
      ${PA.cfg.notif && !notifOk ? ' · <strong>notificações não liberadas</strong>' : ''}</small>
    </div>`;
}
function paRenderHoje() {
  const el = $('paHoje'); if (!el) return;
  const hoje = hojeISO();
  const lista = (state.pedidos || []).filter((p) => p.data_pedido === hoje && (p.origem === 'portal' || p.origem === 'loja'));
  $('paHojeTotal').textContent = lista.length ? `${lista.length} · ${BRL(lista.reduce((s, p) => s + num(p.valor_total), 0))}` : '';
  el.innerHTML = lista.length ? lista.map((p) => ticketHTML(p)).join('') : emptyMsg('Nenhuma compra pelo portal hoje ainda.');
}

// ---------------------------------------------------------
// AVISOS
// ---------------------------------------------------------
const PA_MODELOS = [
  ['🍲 Cardápio do dia', 'Hoje tem: ', 'Peça pelo portal até as 10h30.'],
  ['📅 Quinzena', 'Sua quinzena fecha amanhã', 'Confira o valor em "Meus pedidos" e pague pelo PIX direto no portal.'],
  ['🔒 Fechado', 'Hoje não teremos marmita', 'Voltamos amanhã. Obrigado pela compreensão!'],
  ['🎉 Promoção', 'Promoção de hoje!', ''],
  ['⏰ Últimas', 'Últimas marmitas do dia!', 'Corre que está acabando.'],
];
function paMontarModelos() {
  $('paModelos').innerHTML = PA_MODELOS.map((m, i) => `<button type="button" class="chip" data-modelo="${i}">${esc(m[0])}</button>`).join('');
  $('paModelos').querySelectorAll('[data-modelo]').forEach((b) => {
    b.onclick = () => {
      const m = PA_MODELOS[b.dataset.modelo];
      $('paTitulo').value = m[1]; $('paTexto').value = m[2];
      paPrevia(); $('paTitulo').focus();
      const f = $('paTitulo'); f.setSelectionRange(f.value.length, f.value.length);
    };
  });
}
function paPrevia() {
  $('paPrevTitulo').textContent = $('paTitulo').value.trim() || 'Título do aviso';
  $('paPrevTexto').textContent = $('paTexto').value.trim();
  const para = $('paPara').value.trim();
  const a = paAcessoDoTexto(para);
  $('paPrevPara').textContent = !para ? 'Para todos os clientes' : a ? `Só para ${paNomeBonito(a.nome)}` : 'Escolha um nome da lista';
  $('paPrevPara').classList.toggle('pa-erro', !!para && !a);
}
async function paEnviarAviso(e) {
  e.preventDefault();
  const titulo = $('paTitulo').value.trim(), texto = $('paTexto').value.trim(), para = $('paPara').value.trim();
  if (!titulo) { toast('Escreva um título para o aviso.', true); $('paTitulo').focus(); return; }
  let mat = null;
  if (para) {
    const a = paAcessoDoTexto(para);
    if (!a) { toast('Não achei esse funcionário. Escolha um nome da lista.', true); $('paPara').focus(); return; }
    mat = a.matricula;
  }
  const quem = mat ? paNomeBonito(PA.acessos.find((a) => a.matricula === mat).nome) : 'todos os clientes';
  if (!confirm(`Enviar o aviso "${titulo}" para ${quem}?`)) return;
  const btn = $('paEnviar'); btn.disabled = true;
  try {
    await paRpc('portal_admin_enviar_aviso', { p_titulo: titulo, p_texto: texto || null, p_matricula: mat });
    $('paTitulo').value = ''; $('paTexto').value = ''; $('paPara').value = '';
    paPrevia();
    toast(`Aviso enviado para ${quem} 📣`);
    paCarregarAvisos();
  } catch (err) { toast(err.message, true); }
  finally { btn.disabled = false; }
}
async function paCarregarAvisos() {
  try { PA.avisos = await paRpc('portal_admin_avisos') || []; } catch { return; }
  const el = $('paAvisosLista');
  el.innerHTML = PA.avisos.length ? PA.avisos.map((a) => {
    const pct = a.publico ? Math.round(100 * a.lidos / a.publico) : 0;
    const quando = new Date(a.criado);
    return `<div class="card pa-aviso">
      <div class="pa-aviso-top">
        <div><b>${esc(a.titulo)}</b>${a.texto ? `<p>${esc(a.texto)}</p>` : ''}</div>
        <button class="btn btn-sm btn-ghost" data-apagar="${a.id}" aria-label="Apagar aviso">Apagar</button>
      </div>
      <div class="pa-aviso-meta">
        <span>${a.matricula ? '👤 ' + esc(paNomeBonito(a.para)) : '👥 Todos'}</span>
        <span>${quando.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} ${quando.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
        <span class="pa-lidos"><i style="width:${pct}%"></i></span>
        <span>visto por ${a.lidos} de ${a.publico}</span>
      </div>
    </div>`;
  }).join('') : emptyMsg('Nenhum aviso enviado ainda.');
  el.querySelectorAll('[data-apagar]').forEach((b) => {
    b.onclick = async () => {
      if (!confirm('Apagar este aviso? Ele some do portal de todos.')) return;
      try { await paRpc('portal_admin_apagar_aviso', { p_id: b.dataset.apagar }); toast('Aviso apagado'); paCarregarAvisos(); }
      catch (err) { toast(err.message, true); }
    };
  });
}

// ---------------------------------------------------------
// HISTÓRICOS: sugestões para juntar cadastros antigos
// ---------------------------------------------------------
const PA_RUIDO = new Set(('da de do dos das e supervisor supervisora coordenador coordenadora noite dia manha tarde transporte ' +
  'pcp rd segupro bombeiro carreteiro producao servico servicos gerais filha filho seu dona sr sra super gerente lider ' +
  'motorista saude adm administrativo portaria recepcao').split(' '));
function paTokens(nome) {
  return normalize(nome).replace(/\(.*?(\)|$)/g, ' ').replace(/[^a-z\s]/g, ' ').split(/\s+/)
    .filter((t) => t.length > 1 && !PA_RUIDO.has(t));
}
function paLev(a, b) {
  if (Math.abs(a.length - b.length) > 1) return 9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  }
  return d[a.length][b.length];
}
// uma letra de diferença só em nome de 6+ letras (Kamille/Kamilly, Suellen/Sullen), nunca Maria/Mario ou Breno/Bruno
const paParecido = (a, b) => a === b || (Math.min(a.length, b.length) >= 5 && Math.max(a.length, b.length) >= 6 && paLev(a, b) <= 1);

function paMapaJuntados() {
  const m = new Map(); // cliente_id -> acesso
  PA.acessos.forEach((a) => {
    if (a.cliente_id) m.set(a.cliente_id, a);
    (a.vinculos || []).forEach((id) => m.set(id, a));
  });
  return m;
}
function paInfoClientes() {
  const info = new Map();
  (state.pedidos || []).forEach((p) => {
    const x = info.get(p.cliente_id) || { n: 0, ultimo: '', aberto: 0 };
    x.n++; if (p.data_pedido > x.ultimo) x.ultimo = p.data_pedido;
    if (p.status_pagamento !== 'pago') x.aberto += saldoPedido(p);
    info.set(p.cliente_id, x);
  });
  return info;
}
function paSugerir(cliente) {
  const ct = paTokens(cliente.nome);
  if (!ct.length) return null;
  const cands = [];
  for (const a of PA.acessos) {
    if (!a.ativo) continue;
    const et = paTokens(a.nome);
    if (!et.length || !paParecido(ct[0], et[0])) continue;
    const resto = et.slice(1);
    let bate = 0, falta = 0;
    ct.slice(1).forEach((t) => { if (resto.some((e) => paParecido(e, t))) bate++; else falta++; });
    if (falta) continue;
    cands.push({ a, bate, exato: ct[0] === et[0] });
  }
  if (!cands.length) return null;
  cands.sort((x, y) => y.bate - x.bate || y.exato - x.exato);
  const top = cands.filter((c) => c.bate === cands[0].bate);
  const nivel = top.length > 1 ? 'escolher' : (top[0].bate > 0 && top[0].exato ? 'alta' : 'media');
  return { nivel, cands: top.map((c) => c.a) };
}
function paSugestoes() {
  const juntados = paMapaJuntados(), info = paInfoClientes();
  const ignorar = new Set(paIgnorados());
  const out = [];
  (state.clientes || []).forEach((c) => {
    if (juntados.has(c.id) || ignorar.has(c.id)) return;
    const i = info.get(c.id);
    if (!i || !i.n) return;
    const s = paSugerir(c);
    if (s) out.push({ c, i, ...s });
  });
  const ordem = { alta: 0, media: 1, escolher: 2 };
  return out.sort((x, y) => ordem[x.nivel] - ordem[y.nivel] || y.i.n - x.i.n);
}

function paRenderHistoricos() {
  if (!PA.acessos.length) { $('paHistResumo').innerHTML = emptyMsg(PA.semSql ? '' : 'Carregando funcionários…'); return; }
  const juntados = paMapaJuntados(), info = paInfoClientes();
  const comHist = PA.acessos.filter((a) => a.ativo && [a.cliente_id, ...(a.vinculos || [])].some((id) => id && info.get(id)?.n));
  const soltos = (state.clientes || []).filter((c) => !juntados.has(c.id) && info.get(c.id)?.n);
  const pedSoltos = soltos.reduce((s, c) => s + info.get(c.id).n, 0);
  const ativos = PA.acessos.filter((a) => a.ativo).length;
  $('paHistResumo').innerHTML = `
    <div class="pa-kpi"><b>${comHist.length}<small> de ${ativos}</small></b><span>funcionários já veem histórico no portal</span></div>
    <div class="pa-kpi"><b>${soltos.length}</b><span>clientes do painel ainda soltos (${pedSoltos} pedidos)</span></div>
    <div class="pa-kpi"><b>${PA.acessos.filter((a) => a.tem_pin).length}</b><span>já entraram e criaram PIN</span></div>`;

  // sugestões
  const sug = paSugestoes();
  PA.sugestoes = sug;
  const certas = sug.filter((s) => s.nivel === 'alta');
  $('paJuntarCertas').textContent = `Juntar as ${certas.length} certeiras`;
  $('paJuntarCertas').classList.toggle('hidden', certas.length < 2);
  const rotulo = { alta: ['certeira', 'tag-ok'], media: ['só o 1º nome', 'tag-media'], escolher: ['escolha quem', 'tag-due'] };
  $('paSugestoes').innerHTML = sug.length ? sug.map((s, k) => `
    <div class="card pa-sug" data-k="${k}">
      <div class="pa-sug-de">
        <span class="avatar">${esc(iniciais(s.c.nome))}</span>
        <div><b>${esc(s.c.nome)}</b><small>${plural(s.i.n, 'pedido', 'pedidos')} · último ${fmtDataCurta(s.i.ultimo)}${s.i.aberto > 0 ? ` · <span class="due">${BRL(s.i.aberto)} em aberto</span>` : ''}</small></div>
      </div>
      <span class="pa-seta" aria-hidden="true">→</span>
      <div class="pa-sug-para">
        ${s.cands.length === 1
          ? `<b>${esc(paNomeBonito(s.cands[0].nome))}</b><small>${esc(s.cands[0].cargo || '')} · mat. ${esc(s.cands[0].matricula)}</small>`
          : `<select data-escolha aria-label="Escolha o funcionário">${s.cands.map((a) => `<option value="${esc(a.matricula)}">${esc(paNomeBonito(a.nome))} · ${esc(a.cargo || '')}</option>`).join('')}</select>`}
      </div>
      <span class="tag ${rotulo[s.nivel][1]}">${rotulo[s.nivel][0]}</span>
      <div class="pa-sug-acoes">
        <button class="btn btn-sm btn-primary" data-juntar>Juntar</button>
        <button class="btn btn-sm btn-ghost" data-ignorar>Não é</button>
      </div>
    </div>`).join('') : emptyMsg('Nenhuma sugestão pendente. 🎉');
  $('paSugestoes').querySelectorAll('.pa-sug').forEach((row) => {
    const s = sug[row.dataset.k];
    row.querySelector('[data-juntar]').onclick = async (ev) => {
      const sel = row.querySelector('[data-escolha]');
      const mat = sel ? sel.value : s.cands[0].matricula;
      ev.target.disabled = true;
      await paJuntar(s.c.id, mat, true);
    };
    row.querySelector('[data-ignorar]').onclick = () => {
      const ig = paIgnorados(); ig.push(s.c.id); salvarLocal(PA_IGNORAR_KEY, ig);
      row.remove(); paRenderHistoricos();
    };
  });

  // juntar manualmente: lista de clientes soltos
  $('paListaCli').innerHTML = (state.clientes || []).filter((c) => !juntados.has(c.id))
    .map((c) => `<option value="${esc(c.nome)}">${info.get(c.id)?.n || 0} pedidos</option>`).join('');

  // já juntados
  const porAcesso = PA.acessos.filter((a) => (a.vinculos || []).length || (a.cliente_id && info.get(a.cliente_id)?.n))
    .sort((x, y) => x.nome.localeCompare(y.nome));
  $('paJuntadosTotal').textContent = porAcesso.length || '';
  $('paJuntados').innerHTML = porAcesso.length ? porAcesso.map((a) => {
    const ids = [...new Set([a.cliente_id, ...(a.vinculos || [])].filter(Boolean))];
    return `<div class="card pa-junto">
      <div><b>${esc(paNomeBonito(a.nome))}</b><small>mat. ${esc(a.matricula)}${a.tem_pin ? ' · já usa o portal' : ''}</small></div>
      <div class="pa-junto-cli">${ids.map((id) => {
        const c = clientePorId(id); const n = info.get(id)?.n || 0;
        return `<span class="pa-pilula">${esc(c?.nome || 'Cadastro')}${id === a.cliente_id ? ' <em>principal</em>' : ''} · ${n}
          ${(a.vinculos || []).includes(id) ? `<button data-desfazer="${id}" aria-label="Desfazer">✕</button>` : ''}</span>`;
      }).join('')}</div>
    </div>`;
  }).join('') : emptyMsg('Ninguém juntado ainda.');
  $('paJuntados').querySelectorAll('[data-desfazer]').forEach((b) => {
    b.onclick = async () => {
      const c = clientePorId(b.dataset.desfazer);
      if (!confirm(`Separar "${c?.nome || 'cadastro'}" deste funcionário? O histórico dele some do portal da pessoa (nada é apagado).`)) return;
      try { await paRpc('portal_admin_desvincular', { p_cliente: b.dataset.desfazer }); toast('Separado'); await paCarregarAcessos(); }
      catch (err) { toast(err.message, true); }
    };
  });
}
async function paJuntar(clienteId, matricula, silencioso = false) {
  try {
    await paRpc('portal_admin_vincular', { p_matricula: matricula, p_cliente: clienteId });
    if (!silencioso) toast('Histórico juntado ✓');
    else toast(`${clientePorId(clienteId)?.nome || 'Cliente'} juntado ✓`);
    await paCarregarAcessos();
    return true;
  } catch (err) { toast(err.message, true); paRenderHistoricos(); return false; }
}
async function paJuntarCerteiras() {
  const certas = (PA.sugestoes || []).filter((s) => s.nivel === 'alta');
  if (!certas.length) return;
  const lista = certas.slice(0, 12).map((s) => `• ${s.c.nome} → ${paNomeBonito(s.cands[0].nome)}`).join('\n');
  if (!confirm(`Juntar ${certas.length} cadastros que batem nome e sobrenome?\n\n${lista}${certas.length > 12 ? '\n…' : ''}`)) return;
  const btn = $('paJuntarCertas'); btn.disabled = true;
  let ok = 0;
  for (const s of certas) {
    try { await paRpc('portal_admin_vincular', { p_matricula: s.cands[0].matricula, p_cliente: s.c.id }); ok++; }
    catch { /* segue com os outros */ }
  }
  btn.disabled = false;
  toast(`${ok} de ${certas.length} juntados ✓`, ok < certas.length);
  await paCarregarAcessos();
}
async function paJuntarManual() {
  const nomeCli = $('paManCliente').value.trim();
  const cli = (state.clientes || []).find((c) => c.nome === nomeCli) ||
    (state.clientes || []).find((c) => normalize(c.nome) === normalize(nomeCli));
  if (!cli) { toast('Escolha o cliente do painel na lista.', true); $('paManCliente').focus(); return; }
  const a = paAcessoDoTexto($('paManFunc').value);
  if (!a) { toast('Escolha o funcionário na lista.', true); $('paManFunc').focus(); return; }
  if (!confirm(`Juntar "${cli.nome}" a ${paNomeBonito(a.nome)} (mat. ${a.matricula})?`)) return;
  if (await paJuntar(cli.id, a.matricula)) { $('paManCliente').value = ''; $('paManFunc').value = ''; }
}


// ---------------------------------------------------------
// ESTOQUE DO DIA
// ---------------------------------------------------------
async function paCarregarEstoque(silencioso = false) {
  const el = $('paEstoque');
  if (!silencioso && !PA.estoque) el.innerHTML = emptyMsg('Carregando…');
  try { PA.estoque = await paRpc('portal_admin_estoque') || []; }
  catch (err) { if (!silencioso) el.innerHTML = emptyMsg(PA.semSql ? 'Rode o portal-cliente.sql novo.' : err.message); return; }
  if (silencioso && el.contains(document.activeElement)) return;   // não atrapalha quem está digitando
  paRenderEstoque();
}
function paRenderEstoque() {
  const lista = PA.estoque || [];
  const controlados = lista.filter((p) => p.estoque_diario != null || p.esgotado_hoje);
  const acabaram = lista.filter((p) => p.restam === 0);
  const vendidos = lista.reduce((s, p) => s + num(p.vendidos_hoje), 0);
  $('paEstResumo').innerHTML = `
    <div class="pa-kpi"><b>${vendidos}</b><span>itens vendidos hoje</span></div>
    <div class="pa-kpi"><b>${controlados.length}</b><span>com limite por dia</span></div>
    <div class="pa-kpi ${acabaram.length ? 'pa-kpi-alerta' : ''}"><b>${acabaram.length}</b><span>esgotados agora</span></div>`;
  const grupos = {};
  lista.forEach((p) => { (grupos[p.categoria || 'Sem categoria'] = grupos[p.categoria || 'Sem categoria'] || []).push(p); });
  $('paEstoque').innerHTML = Object.entries(grupos).map(([cat, ps]) => `
    <div class="section-head"><h2>${esc(cat)}</h2></div>
    <div class="card simple-list">${ps.map((p) => {
      const r = p.restam;
      const pill = r == null ? '<span class="tag">sem limite</span>'
        : r === 0 ? '<span class="tag tag-due">esgotado</span>'
        : r <= 5 ? `<span class="tag tag-mid">restam ${r}</span>` : `<span class="tag tag-ok">restam ${r}</span>`;
      return `<div class="produto-row est-row ${r === 0 ? 'is-archived' : ''}">
        ${p.imagem_url ? `<img class="thumb" src="${esc(p.imagem_url)}" alt="" loading="lazy" onerror="this.remove()">` : '<span class="thumb thumb-empty" aria-hidden="true">🍱</span>'}
        <div class="row-main">
          <span class="row-title">${esc(p.nome)} ${pill}</span>
          <span class="row-sub">${num(p.vendidos_hoje) ? `${p.vendidos_hoje} vendidos hoje` : 'nenhum vendido hoje'}${p.esgotado_hoje ? ' · marcado como "acabou"' : ''}</span>
        </div>
        <label class="est-qtd"><span>por dia</span>
          <input type="number" min="0" max="9999" inputmode="numeric" placeholder="∞" value="${p.estoque_diario ?? ''}" data-est-qtd="${p.id}"></label>
        <button class="btn btn-sm ${p.esgotado_hoje ? 'btn-primary' : 'btn-ghost'}" data-est-acabou="${p.id}" type="button">${p.esgotado_hoje ? 'Voltou' : 'Acabou'}</button>
      </div>`;
    }).join('')}</div>`).join('') || emptyMsg('Nenhum produto ativo.');

  $('paEstoque').querySelectorAll('[data-est-qtd]').forEach((inp) => {
    inp.onchange = () => {
      const p = PA.estoque.find((x) => x.id === inp.dataset.estQtd);
      const v = inp.value.trim() === '' ? null : Math.max(0, Math.min(9999, Math.round(Number(inp.value))));
      paSalvarEstoque(p, v, p.esgotado_hoje, v == null ? `${p.nome}: sem limite` : `${p.nome}: ${v} por dia ✓`);
    };
    inp.onkeydown = (e) => { if (e.key === 'Enter') inp.blur(); };
  });
  $('paEstoque').querySelectorAll('[data-est-acabou]').forEach((b) => {
    b.onclick = () => {
      const p = PA.estoque.find((x) => x.id === b.dataset.estAcabou);
      paSalvarEstoque(p, p.estoque_diario, !p.esgotado_hoje, p.esgotado_hoje ? `${p.nome} voltou ao cardápio ✓` : `${p.nome} marcado como esgotado hoje`);
    };
  });
}
async function paSalvarEstoque(p, qtd, esgotado, msg) {
  try {
    await paRpc('portal_admin_estoque_definir', { p_produto: p.id, p_estoque: qtd, p_esgotado: esgotado });
    toast(msg);
    PA.estoque = await paRpc('portal_admin_estoque') || [];
  } catch (err) { toast('Erro: ' + err.message, true); }
  paRenderEstoque();
}

// ---------------------------------------------------------
// AVALIAÇÕES
// ---------------------------------------------------------
async function paCarregarAvaliacoes() {
  const dias = PA.avDias || 30;
  $('paAvProdutos').innerHTML = emptyMsg('Carregando…');
  let d;
  try { d = await paRpc('portal_admin_avaliacoes', { p_dias: dias }); }
  catch (err) { $('paAvProdutos').innerHTML = emptyMsg(PA.semSql ? 'Rode o portal-cliente.sql novo.' : err.message); return; }
  const prods = d?.produtos || [], coms = d?.comentarios || [];
  const votos = prods.reduce((s, p) => s + num(p.votos), 0), gostei = prods.reduce((s, p) => s + num(p.gostei), 0);
  const resp = num(d?.respostas), pulos = num(d?.pulos);
  $('paAvResumo').innerHTML = `
    <div class="pa-kpi"><b>${votos ? Math.round(gostei / votos * 100) + '%' : '—'}</b><span>de 👍 em ${dias} dias</span></div>
    <div class="pa-kpi"><b>${resp}</b><span>pedidos avaliados</span></div>
    <div class="pa-kpi"><b>${resp + pulos ? Math.round(resp / (resp + pulos) * 100) + '%' : '—'}</b><span>dos clientes respondem</span></div>`;
  $('paAvProdutos').innerHTML = prods.length ? `<div class="card simple-list">${prods.map((p) => {
    const pct = Math.round(num(p.gostei) / Math.max(1, num(p.votos)) * 100);
    const nivel = num(p.votos) < 5 ? '' : pct >= 85 ? 'ok' : pct >= 65 ? 'mid' : 'due';
    return `<div class="produto-row">
      ${p.imagem_url ? `<img class="thumb" src="${esc(p.imagem_url)}" alt="" loading="lazy" onerror="this.remove()">` : '<span class="thumb thumb-empty" aria-hidden="true">🍱</span>'}
      <div class="row-main">
        <span class="row-title">${esc(p.nome)}</span>
        <span class="av-barra"><i style="width:${pct}%"></i></span>
        <span class="row-sub">👍 ${num(p.gostei)} · 👎 ${num(p.nao_gostei)}${num(p.votos) < 5 ? ' · poucos votos ainda' : ''}</span>
      </div>
      <span class="margem-pill ${nivel}">${pct}%</span>
    </div>`;
  }).join('')}</div>` : emptyMsg('Ainda sem avaliações. Elas aparecem no portal algumas horas depois de cada pedido.');
  $('paAvComentarios').innerHTML = coms.length ? `<div class="card simple-list">${coms.map((c) => `
    <div class="av-com">
      <div class="av-com-top"><b>${esc(paNomeBonito(c.nome))}</b><small>${new Date(c.criado).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</small></div>
      ${c.comentario ? `<p>“${esc(c.comentario)}”</p>` : ''}
      <div class="av-com-notas">${(c.notas || []).map((n) => `<span class="tag ${n.nota > 0 ? 'tag-ok' : 'tag-due'}">${n.nota > 0 ? '👍' : '👎'} ${esc(n.nome)}</span>`).join('')}</div>
    </div>`).join('')}</div>` : emptyMsg('Nenhum recado nem 👎 no período. 🎉');
}

// ---------------------------------------------------------
// PAGAMENTO ONLINE (InfinitePay)
// ---------------------------------------------------------
async function paCarregarOnline() {
  let d;
  try { d = await paRpc('portal_admin_pagamento_online'); }
  catch (err) { $('paOnlineStatus').textContent = PA.semSql ? 'Rode o portal-cliente.sql novo.' : err.message; return; }
  const ligado = !!(d?.tag);
  if (document.activeElement !== $('paTag')) $('paTag').value = d?.tag || '';
  $('paTagDesligar').classList.toggle('hidden', !ligado);
  $('paOnlineStatus').className = 'pa-status ' + (ligado ? 'pa-status-ok' : 'pa-status-alerta');
  $('paOnlineStatus').innerHTML = ligado
    ? `<span class="pa-pulso" aria-hidden="true"></span><div><b>Ligado: $${esc(d.tag)}</b><small>No portal, o botão de pagar abre o checkout da InfinitePay (PIX ou cartão). O pedido vira "pago" sozinho.</small></div>`
    : '<span class="pa-pulso" aria-hidden="true"></span><div><b>Desligado</b><small>O portal mostra o PIX copia e cola e você confere o comprovante.</small></div>';
  $('paOnlineHoje').textContent = num(d?.hoje) ? `hoje ${BRL(d.hoje)}` : '';
  const ult = d?.ultimos || [];
  $('paOnlineLista').innerHTML = ult.length ? `<div class="card simple-list">${ult.map((p) => {
    const pix = /pix/i.test(p.metodo || '');
    return `<div class="produto-row">
      <span class="thumb thumb-empty" aria-hidden="true">${pix ? '💠' : '💳'}</span>
      <div class="row-main">
        <span class="row-title">${esc(paNomeBonito(p.nome) || 'Cliente')} <span class="tag tag-ok">${pix ? 'PIX' : 'cartão'}</span></span>
        <span class="row-sub">${new Date(p.pago_em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}${p.recibo_url && /^https:\/\//.test(p.recibo_url) ? ` · <a href="${esc(p.recibo_url)}" target="_blank" rel="noopener">comprovante</a>` : ''}</span>
      </div>
      <strong class="num">${BRL(p.valor)}</strong>
    </div>`;
  }).join('')}</div>` : emptyMsg('Nenhum pagamento online ainda.');
}
async function paSalvarTag(tag) {
  tag = String(tag || '').trim().replace(/^\$/, '');
  if (tag && !/^[A-Za-z0-9._-]{2,40}$/.test(tag)) return toast('Confira a InfiniteTag: só letras, números, ponto, traço ou _.', true);
  try {
    await paRpc('portal_admin_pagamento_tag', { p_tag: tag });
    toast(tag ? 'Pagamento online ligado ✓' : 'Pagamento online desligado');
    paCarregarOnline();
  } catch (err) { toast('Erro: ' + err.message, true); }
}


// ---------------------------------------------------------
// ACESSOS AO PORTAL: criar, editar, senha provisória, desativar, excluir
// ---------------------------------------------------------
PA.accFiltro = 'todos';
function paStatusAcesso(a) {
  const tags = [];
  if (!a.ativo) tags.push('<span class="tag tag-due">desativado</span>');
  if (a.bloqueado) tags.push('<span class="tag tag-due">bloqueado</span>');
  if (a.senha_provisoria) {
    const venceu = a.senha_expira_em && new Date(a.senha_expira_em) < new Date();
    tags.push(venceu ? '<span class="tag tag-due">senha provisória vencida</span>'
      : `<span class="tag tag-mid">senha provisória até ${new Date(a.senha_expira_em).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}</span>`);
  } else if (!a.tem_pin) tags.push('<span class="tag">nunca entrou</span>');
  else tags.push('<span class="tag tag-ok">ativo</span>');
  return tags.join(' ');
}
function paRenderAcessos() {
  const el = $('paAccLista'); if (!el) return;
  if (PA.semSql) { el.innerHTML = emptyMsg('Rode o portal-cliente.sql novo.'); return; }
  const q = normalize($('paAccBusca').value.trim());
  const f = PA.accFiltro;
  const lista = (PA.acessos || []).filter((a) => {
    if (q && !normalize(`${a.nome} ${a.matricula} ${a.cargo || ''} ${a.cliente_nome || ''}`).includes(q)) return false;
    if (f === 'provisoria') return a.senha_provisoria;
    if (f === 'sempin') return !a.tem_pin && a.ativo;
    if (f === 'bloqueados') return a.bloqueado;
    if (f === 'desativados') return !a.ativo;
    return true;
  });
  el.innerHTML = lista.length ? `<div class="card simple-list">${lista.slice(0, 300).map((a) => `
    <div class="produto-row acc-row ${a.ativo ? '' : 'is-archived'}">
      <span class="thumb thumb-empty acc-ini" aria-hidden="true">${esc(iniciaisAcc(a.nome))}</span>
      <div class="row-main">
        <span class="row-title">${esc(paNomeBonito(a.nome))} ${paStatusAcesso(a)}</span>
        <span class="row-sub">matrícula <b>${esc(a.matricula)}</b>${a.cargo ? ' · ' + esc(a.cargo) : ''}${a.cliente_nome ? ' · cliente: ' + esc(a.cliente_nome) : ''}</span>
        <span class="row-sub">${a.ultimo_acesso ? 'último acesso ' + new Date(a.ultimo_acesso).toLocaleDateString('pt-BR') : 'ainda não entrou'}</span>
      </div>
      <details class="menu">
        <summary class="btn btn-ghost btn-sm">Ações</summary>
        <div class="menu-pop">
          <button data-acc-edit="${esc(a.matricula)}">Editar</button>
          <button data-acc-senha="${esc(a.matricula)}">Gerar senha provisória</button>
          ${a.tem_pin ? `<button data-acc-pin="${esc(a.matricula)}">Apagar PIN (cria outro)</button>` : ''}
          ${a.bloqueado ? `<button data-acc-desbloq="${esc(a.matricula)}">Desbloquear</button>` : ''}
          ${a.ativo ? `<button data-acc-off="${esc(a.matricula)}">Desativar</button>` : `<button data-acc-on="${esc(a.matricula)}">Reativar</button>`}
          <button class="danger" data-acc-del="${esc(a.matricula)}">Excluir acesso</button>
        </div>
      </details>
    </div>`).join('')}</div>${lista.length > 300 ? `<p class="hint">Mostrando 300 de ${lista.length}. Use a busca.</p>` : ''}`
    : emptyMsg(PA.acessos?.length ? 'Ninguém com esse filtro.' : 'Nenhum acesso ainda. Toque em "+ Novo acesso".');

  const acc = (m) => PA.acessos.find((x) => x.matricula === m);
  el.querySelectorAll('[data-acc-edit]').forEach((b) => { b.onclick = () => paAbrirAcesso(acc(b.dataset.accEdit)); });
  el.querySelectorAll('[data-acc-senha]').forEach((b) => { b.onclick = () => paGerarSenha(acc(b.dataset.accSenha)); });
  el.querySelectorAll('[data-acc-pin]').forEach((b) => {
    b.onclick = () => paAcaoAcesso('portal_admin_resetar_pin', { p_matricula: b.dataset.accPin },
      'PIN apagado: no próximo acesso a pessoa cria outro ✓', `Apagar o PIN de ${paNomeBonito(acc(b.dataset.accPin).nome)}? Ela entra com a senha de sempre e cria um PIN novo.`);
  });
  el.querySelectorAll('[data-acc-desbloq]').forEach((b) => { b.onclick = () => paAcaoAcesso('portal_admin_desbloquear', { p_matricula: b.dataset.accDesbloq }, 'Desbloqueado ✓'); });
  el.querySelectorAll('[data-acc-off]').forEach((b) => {
    b.onclick = () => paAcaoAcesso('portal_admin_acesso_ativo', { p_matricula: b.dataset.accOff, p_ativo: false },
      'Acesso desativado', `Desativar o acesso de ${paNomeBonito(acc(b.dataset.accOff).nome)}? A pessoa sai de todos os aparelhos. Dá para reativar depois.`);
  });
  el.querySelectorAll('[data-acc-on]').forEach((b) => { b.onclick = () => paAcaoAcesso('portal_admin_acesso_ativo', { p_matricula: b.dataset.accOn, p_ativo: true }, 'Acesso reativado ✓'); });
  el.querySelectorAll('[data-acc-del]').forEach((b) => {
    const a = acc(b.dataset.accDel);
    b.onclick = () => paAcaoAcesso('portal_admin_acesso_excluir', { p_matricula: a.matricula }, 'Acesso excluído',
      `Excluir o acesso de ${paNomeBonito(a.nome)} (matrícula ${a.matricula})?\n\nEla não consegue mais entrar no portal. O cliente, os pedidos e o fiado continuam no painel.\nIsso não dá para desfazer (mas dá para criar um acesso novo depois).`);
  });
}
const iniciaisAcc = (n) => String(n || '').trim().split(/\s+/).filter((x) => x.length > 2).slice(0, 2).map((x) => x[0]).join('').toUpperCase() || '··';

async function paAcaoAcesso(fn, args, ok, pergunta) {
  if (pergunta && !confirm(pergunta)) return;
  try { await paRpc(fn, args); toast(ok); }
  catch (err) { toast('Erro: ' + err.message, true); }
  await paCarregarAcessos();
  paRenderAcessos();
  if (!$('clienteOverlay').classList.contains('hidden')) clRenderAcesso();
}

// formulário novo / editar
function paAbrirAcesso(a = null, sugestao = {}) {
  PA.accEditando = a ? a.matricula : null;
  $('accTitulo').textContent = a ? 'Editar acesso' : 'Novo acesso ao portal';
  $('accMatricula').value = a ? a.matricula : (sugestao.matricula || '');
  $('accMatricula').readOnly = !!a;
  $('accMatHint').textContent = a ? 'A matrícula não muda. Para trocar, exclua e crie de novo.' : 'É o que a pessoa digita para entrar. Sem espaço.';
  $('accNome').value = a ? paNomeBonito(a.nome) : (sugestao.nome || '');
  $('accCargo').value = a?.cargo || sugestao.cargo || '';
  const cli = (state.clientes || []).find((c) => c.id === (a?.cliente_id || sugestao.cliente));
  $('accCliente').value = cli ? cli.nome : '';
  $('accListaCli').innerHTML = (state.clientes || []).filter((c) => c.ativo !== false)
    .map((c) => `<option value="${esc(c.nome)}">`).join('');
  $('accNota').classList.toggle('hidden', !!a);
  $('accSalvar').textContent = a ? 'Salvar' : 'Criar acesso';
  openSheet('acessoOverlay');
}
function paClienteDoTexto(txt) {
  const v = normalize(String(txt || '').trim());
  if (!v) return null;
  const achados = (state.clientes || []).filter((c) => normalize(c.nome) === v);
  return achados.length === 1 ? achados[0] : undefined;   // undefined = digitou mas não achou um só
}
async function paSalvarAcesso(e) {
  e.preventDefault();
  const novo = !PA.accEditando;
  const mat = $('accMatricula').value.replace(/\s/g, '');
  const nome = $('accNome').value.trim();
  if (!/^[A-Za-z0-9]{3,20}$/.test(mat)) return toast('Matrícula/usuário: de 3 a 20 letras ou números, sem espaço nem ponto.', true);
  if (!nome) return toast('Escreva o nome.', true);
  const cli = paClienteDoTexto($('accCliente').value);
  if (cli === undefined) return toast('Não achei esse cliente. Escolha um da lista ou deixe vazio.', true);
  const btn = $('accSalvar'); btn.disabled = true;
  try {
    const r = await paRpc('portal_admin_acesso_salvar', { p_matricula: mat, p_nome: nome, p_cargo: $('accCargo').value.trim() || null, p_cliente: cli?.id || null, p_novo: novo });
    closeSheet('acessoOverlay');
    if (novo) paMostrarSenha(r, cli?.whatsapp);
    else toast('Acesso atualizado ✓');
    await paCarregarAcessos();
    paRenderAcessos();
  } catch (err) {
    toast(err.message.replace(/^.*?ERROR:\s*/, ''), true);
  } finally { btn.disabled = false; }
}
async function paGerarSenha(a) {
  if (!a) return;
  if (!confirm(`Gerar uma senha provisória para ${paNomeBonito(a.nome)}?\n\nA senha e o PIN atuais deixam de valer e ela sai de todos os aparelhos. No próximo acesso ela cria senha e PIN novos.`)) return;
  try {
    const r = await paRpc('portal_admin_senha_provisoria', { p_matricula: a.matricula });
    const cli = (state.clientes || []).find((c) => c.id === a.cliente_id);
    paMostrarSenha(r, cli?.whatsapp);
    await paCarregarAcessos();
    paRenderAcessos();
    if (!$('clienteOverlay').classList.contains('hidden')) clRenderAcesso();
  } catch (err) { toast('Erro: ' + err.message, true); }
}
function paMostrarSenha(r, whatsapp) {
  const validade = new Date(r.expira).toLocaleDateString('pt-BR');
  const link = new URL('portal.html', location.href).href;
  const msg = `Olá! Seu acesso ao portal da marmitaria está pronto 🍱\n\n👉 ${link}\n\n1. Toque em "Recebi uma senha da marmitaria"\n2. Matrícula: ${r.matricula}\n3. Senha provisória: ${r.senha}\n\nDepois você cria a sua senha e um PIN. A senha provisória vale até ${validade}.`;
  $('spMatricula').textContent = r.matricula;
  $('spSenha').textContent = r.senha;
  $('spValidade').textContent = validade;
  $('spCopiar').onclick = async () => {
    try { await navigator.clipboard.writeText(msg); toast('Mensagem copiada ✓'); } catch { toast('Não deu para copiar. Anote a senha.', true); }
  };
  $('spWhats').classList.toggle('hidden', !whatsapp);
  if (whatsapp) $('spWhats').href = linkWhats(whatsapp, msg);
  openSheet('senhaOverlay');
}

// ---------- bloco "Acesso ao portal" na ficha do cliente ----------
function clRenderAcesso() {
  const box = $('clAcesso'); if (!box) return;
  if (PA.semSql) { box.classList.add('hidden'); return; }
  box.classList.remove('hidden');
  const id = state.editClienteId;
  const a = id ? (PA.acessos || []).find((x) => x.cliente_id === id || (x.vinculos || []).includes(id)) : null;
  if (a) {
    box.innerHTML = `<div class="cl-acesso-head"><b>Acesso ao portal</b> ${paStatusAcesso(a)}</div>
      <p class="hint">Matrícula <b>${esc(a.matricula)}</b>${a.cargo ? ' · ' + esc(a.cargo) : ''}${a.ultimo_acesso ? ' · último acesso ' + new Date(a.ultimo_acesso).toLocaleDateString('pt-BR') : ''}</p>
      <div class="cl-acesso-acoes">
        <button type="button" class="btn btn-ghost btn-sm" id="clAccSenha">🔑 Gerar senha provisória</button>
        <button type="button" class="btn btn-ghost btn-sm" id="clAccEditar">Editar acesso</button>
      </div>`;
    $('clAccSenha').onclick = () => paGerarSenha(a);
    $('clAccEditar').onclick = () => paAbrirAcesso(a);
    return;
  }
  const marcado = $('clAccCriar')?.checked || false;
  box.innerHTML = `<label class="cl-acesso-check"><input type="checkbox" id="clAccCriar" ${marcado ? 'checked' : ''}>
      <span><b>Criar acesso ao portal</b><small>Gera uma senha provisória para a pessoa pedir pelo celular</small></span></label>
    <div class="two-cols ${marcado ? '' : 'hidden'}" id="clAccCampos">
      <div class="field"><label for="clAccMat">Matrícula / usuário *</label><input type="text" id="clAccMat" maxlength="20" autocomplete="off" spellcheck="false" placeholder="Ex.: 3387123"></div>
      <div class="field"><label for="clAccCargo">Cargo / setor <span class="hint-inline">opcional</span></label><input type="text" id="clAccCargo" maxlength="60" autocomplete="off"></div>
    </div>`;
  $('clAccCriar').onchange = (e) => { $('clAccCampos').classList.toggle('hidden', !e.target.checked); if (e.target.checked) $('clAccMat').focus(); };
}
// chamado por salvarCliente depois de gravar o cliente
async function clCriarAcessoSePedido(clienteId, nome, whatsapp) {
  if (!$('clAccCriar')?.checked) return;
  const mat = ($('clAccMat').value || '').replace(/\s/g, '');
  try {
    const r = await paRpc('portal_admin_acesso_salvar', { p_matricula: mat, p_nome: nome, p_cargo: $('clAccCargo').value.trim() || null, p_cliente: clienteId, p_novo: true });
    paMostrarSenha(r, whatsapp);
    paCarregarAcessos();
  } catch (err) {
    toast('Cliente salvo, mas o acesso não foi criado: ' + err.message.replace(/^.*?ERROR:\s*/, ''), true);
  }
}
function clValidarAcesso() {
  if (!$('clAccCriar')?.checked) return true;
  const mat = ($('clAccMat').value || '').replace(/\s/g, '');
  if (!/^[A-Za-z0-9]{3,20}$/.test(mat)) { toast('Matrícula/usuário do portal: de 3 a 20 letras ou números, sem espaço.', true); return false; }
  if ((PA.acessos || []).some((a) => a.matricula === mat)) { toast(`Já existe um acesso com a matrícula ${mat}.`, true); return false; }
  return true;
}
