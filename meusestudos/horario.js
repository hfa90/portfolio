// Horário de estudo: dias e hora, evento no calendário e avisos em cada aparelho. Quem conta os 3 minutos e o limite de 5 é o banco (supabase.sql).
const DSL = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'], ORDEM = [1, 2, 3, 4, 5, 6, 0];
let avAqui = null, renovou = '';      // avisos ligados neste aparelho: null enquanto não se sabe
const meuHorario = () => { const h = S.cfg.horario; return h?.dias?.length && h.hora ? h : null; };
const temAviso = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
let eIphone = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const fraseDias = ds => { const l = ORDEM.filter(d => ds.includes(d)); return l.length === 7 ? 'Todos os dias' : l.join() === '1,2,3,4,5' ? 'De segunda a sexta' : cap(l.length === 1 ? DSL[l[0]] : l.slice(0, -1).map(d => DS[d]).join(', ') + ' e ' + DS[l.at(-1)]); };
const relogioDe = h => `Pelo horário de ${h.fuso === 'America/Sao_Paulo' ? 'Brasília' : h.fuso.split('/').pop().replaceAll('_', ' ')}, o mesmo do aparelho em que você salvou.`;
const fraseHorario = h => `${fraseDias(h.dias)}, às ${h.hora}`;
// Próximo dia marcado, contando hoje se a hora ainda não passou.
function proximoEstudo(h, agora = new Date()) { const hm1 = String(agora.getHours()).padStart(2, '0') + ':' + String(agora.getMinutes()).padStart(2, '0'); let d = hoje(); if (h.hora <= hm1) d = mais(d, 1); while (!h.dias.includes(dt(d).getDay())) d = mais(d, 1); return d; }
function linkGoogle(h) {
  const d = proximoEstudo(h).replaceAll('-', ''), [a, b] = h.hora.split(':').map(Number), fim = a < 23 ? `${d}T${String(a + 1).padStart(2, '0')}${h.hora.slice(3)}00` : `${d}T235900`, SG = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  return 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: 'Hora de estudar', details: 'Seu guaraná está esperando: https://haydenfernandes.com.br/meusestudos/', dates: `${d}T${h.hora.replace(':', '')}00/${fim}`, ctz: h.fuso, recur: 'RRULE:FREQ=WEEKLY;BYDAY=' + ORDEM.filter(x => h.dias.includes(x)).map(x => SG[x]).join(',') });
}
const linkCalendario = h => `${SUPA}/functions/v1/avisos?dias=${h.dias.join()}&hora=${h.hora.replace(':', '')}&ini=${proximoEstudo(h).replaceAll('-', '')}`;

function vHorario() {
  if (!NUVEM || !sessao()) return '';
  const h = meuHorario(), falta = h && temAviso() && avAqui === false;
  return `<section class="sec"><h2>Horário de estudo</h2>${h ? `<p><strong>${fraseHorario(h)}.</strong> ${avAqui ? 'Os avisos estão ligados neste aparelho.' : falta ? 'Falta ligar os avisos neste aparelho.' : ''}</p><div class="lb"><button class="b ${falta ? 'p' : ''}" data-a="lembretes">${falta ? 'Ligar avisos' : 'Calendário e avisos'}</button><button class="b t" data-a="horario">Mudar</button></div>` : '<p>Escolha os dias e a hora. Seu guaraná te chama quando chegar o momento.</p><div class="lb"><button class="b" data-a="horario">Escolher horário</button></div>'}</section>`;
}
function dHorario() {
  const h = meuHorario() || { dias: [1, 2, 3, 4, 5], hora: '19:00' };
  abrir(`<form data-f="horario"><h2 id="dlg-t">Quando você vai estudar?</h2><fieldset class="semana"><legend>Dias</legend><div>${ORDEM.map(d => `<label><input type="checkbox" value="${d}" ${h.dias.includes(d) ? 'checked' : ''} aria-label="${DSL[d]}"><span aria-hidden="true">${DS[d]}</span></label>`).join('')}</div></fieldset>
<label>Horário<input type="time" name="hora" value="${h.hora}" required></label><p id="hmsg" role="alert" hidden></p><div class="lb"><button class="b p">Salvar horário</button><button type="button" class="b" data-a="fechar">Cancelar</button>${meuHorario() ? '<button type="button" class="b t x" data-a="tirarhorario">Tirar horário</button>' : ''}</div></form>`);
}
function vAvisosAqui() {
  if (avAqui) return `<p>Ligados neste aparelho. Um a cada 3 minutos, no máximo 5 por horário. Eles param quando você abre a plataforma.</p><div class="lb"><button class="b" data-a="avisoteste">Mandar um teste</button><button class="b t" data-a="desligaravisos">Desligar aqui</button></div>`;
  if (!temAviso()) return eIphone() ? '<p>No iPhone, os avisos só chegam com o site na tela de início:</p><ol><li>Abra este site no Safari.</li><li>Toque em Compartilhar e em <strong>Adicionar à Tela de Início</strong>.</li><li>Abra pelo ícone novo e volte a esta tela.</li></ol>' : '<p>Este navegador não recebe avisos. Abra o site direto no Chrome, no Edge ou no Firefox.</p>';
  if (Notification.permission === 'denied') return '<p>Os avisos deste site estão bloqueados no aparelho. ' + (dentroDoApp ? 'Libere em Configurações do Android, Apps, Meus estudos, Notificações,' : 'Libere as notificações nas configurações do navegador, ou do aplicativo Estudos no iPhone,') + ' e volte aqui.</p>';
  return '<p>Um aviso na hora marcada e outro a cada 3 minutos, no máximo 5. Eles param quando você abre a plataforma. Faça isto em cada aparelho que você usa.</p><div class="lb"><button class="b p" data-a="ligaravisos">Ligar avisos neste aparelho</button></div>';
}
function dLembretes() {
  const h = meuHorario(); if (!h) return dHorario();
  abrir(`<div class="f lembra"><h2 id="dlg-t">${fraseHorario(h)}</h2><p class="mut">${e(relogioDe(h))}</p><section><h3>Avisos</h3><div id="avaqui">${vAvisosAqui()}</div><p id="hmsg" role="alert" hidden></p></section>
<section><h3>Calendário</h3><p>O evento se repete toda semana e toca na hora. Se você mudar o horário depois, apague o evento antigo.</p><div class="lb"><a class="b" href="${e(linkGoogle(h))}" target="_blank" rel="noopener">Google Agenda</a><a class="b" href="${e(linkCalendario(h))}" target="_blank" rel="noopener">iPhone, Outlook e outros</a></div></section>${vRelogio(h)}<div class="lb"><button class="b" data-a="fechar">Pronto</button><button class="b t" data-a="horario">Mudar horário</button></div></div>`);
}
const hErro = t => { const m = $('#hmsg'); if (m) { m.textContent = t; m.hidden = false; } else aviso(t); };
const ERROH = x => x?.code === 'rede' ? 'Sem conexão. Tente de novo.' : 'Não deu certo agora. Tente de novo em alguns minutos.';
function pintarAvisos() { const b = $('#avaqui'); if (b) b.innerHTML = vAvisosAqui(); if (vista === 'hoje' && !trancado()) desenhar(); }

const inscricao = async () => (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription() ?? null;
const mandarAparelho = i => { const { endpoint, keys } = i.toJSON(); return rpc('estudos_aparelho_ligar', { p_endereco: endpoint, p_p256dh: keys.p256dh, p_auth: keys.auth }); };
async function ligarAvisos() {
  if (await Notification.requestPermission() !== 'granted') return false;
  const chave = await rpc('estudos_avisos_publica', {}); if (!chave) throw { code: 'preparando' };
  await navigator.serviceWorker.register('sw.js?k=' + SUPA_KEY); const r = await navigator.serviceWorker.ready;
  const bytes = Uint8Array.from(atob(chave.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  let i = await r.pushManager.getSubscription(); const dela = i?.options?.applicationServerKey;
  if (i && dela && String(new Uint8Array(dela)) !== String(bytes)) { await i.unsubscribe(); i = null; }
  i ||= await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes });
  await mandarAparelho(i); return true;
}
async function desligarAvisos() { if (!temAviso()) return; const i = await inscricao(); if (!i) return; const { endpoint } = i; await i.unsubscribe().catch(() => {}); avAqui = false; await rpc('estudos_aparelho_desligar', { p_endereco: endpoint }); }
// Ao entrar: confere se este aparelho está ligado e renova o endereço, que o navegador pode ter trocado.
async function renovarAvisos() {
  const u = sessao()?.uid; if (!NUVEM || !u || renovou === u) return; renovou = u;
  try { const i = temAviso() && Notification.permission === 'granted' ? await inscricao() : null; if (i) await mandarAparelho(i); if (sessao()?.uid === u) { avAqui = !!i; pintarAvisos(); } } catch { renovou = ''; }
}
// Chegou por um aviso sem botões: as opções aparecem aqui.
const avisoPend = () => { const p = new URLSearchParams(location.search), f = p.get('aviso'); if (!f) return ''; p.delete('aviso'); history.replaceState(null, '', location.pathname + (p.size ? '?' + p : '') + location.hash); return /^[0-9a-f-]{36}$/.test(f) ? f : ''; };
function dAvisoHora(f) { abrir(`<div class="f saida"><div data-marca>${marcaSvg()}</div><h2 id="dlg-t">Chegou a sua hora</h2><p>Bora estudar agora?</p><div class="lb"><button class="b p" data-a="fechar">Estudar agora</button><button class="b" data-a="avisodepois" data-v="${e(f)}">Daqui a 30 min</button><button class="b t" data-a="avisonao" data-v="${e(f)}">Hoje não</button></div></div>`); }
async function responderAviso(f, acao, ok) { fechar(); try { aviso(await rpc('estudos_aviso_responder', { p_ficha: f, p_acao: acao }) ? ok : 'Esse aviso já passou.'); } catch (x) { aviso(ERROH(x)); } }
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', ev => { if (ev.data?.aviso && !trancado() && !$('#dlg').open && !$('#leitor').open && !S.run.exam) dAvisoHora(ev.data.aviso); });

const A_HORARIO = {
  horario: dHorario, lembretes: dLembretes, avisodepois: f => responderAviso(f, 'depois', 'Combinado. Seu guaraná volta em 30 minutos.'), avisonao: f => responderAviso(f, 'nao', 'Tudo bem. Sem mais avisos hoje.'),
  async ligaravisos() {
    const b = $('[data-a="ligaravisos"]'); b.disabled = true; b.textContent = 'Ligando…';
    try { avAqui = await ligarAvisos(); pintarAvisos(); if (avAqui) { registrarLog('avisos_ligou'); aviso('Avisos ligados neste aparelho.'); } else if (Notification.permission !== 'denied') hErro('Para ligar, toque em Permitir quando o aparelho perguntar.'); }
    catch (x) { pintarAvisos(); hErro(x?.name === 'AbortError' ? 'O navegador não conseguiu ligar os avisos. No Brave, ative o serviço de mensagens do Google nas configurações de privacidade.' : ERROH(x)); }
  },
  async desligaravisos() { try { await desligarAvisos(); aviso('Avisos desligados neste aparelho.'); } catch { /* o endereço antigo some sozinho no próximo envio */ } pintarAvisos(); },
  async avisoteste() { try { const n = await rpc('estudos_aviso_teste', {}); aviso(n ? 'Teste enviado. Ele chega em alguns segundos.' : 'Nenhum aparelho ligado ainda.'); } catch (x) { hErro(x?.code === 'rede' ? ERROH(x) : 'Espere um minuto para mandar outro teste.'); } },
  async tirarhorario() { try { await rpc('estudos_horario_tirar', {}); salvar('cfg', 'horario', null); fechar(); desenhar(); aviso('Horário tirado. O evento do calendário continua lá até você apagar.'); } catch (x) { hErro(ERROH(x)); } }
};
const F_HORARIO = {
  async horario(f, o) {
    const dias = [...f.querySelectorAll('.semana input:checked')].map(i => +i.value).sort(); if (!dias.length) return hErro('Escolha pelo menos um dia.');
    const h = { dias, hora: o.hora.slice(0, 5), fuso: Intl.DateTimeFormat().resolvedOptions().timeZone }, b = f.querySelector('.b.p'); b.disabled = true;
    try { await rpc('estudos_horario_salvar', { p_dias: h.dias, p_hora: h.hora, p_fuso: h.fuso }); salvar('cfg', 'horario', h); registrarLog('horario', { h: fraseHorario(h) }); desenhar(); dLembretes(); }
    catch (x) { b.disabled = false; hErro(ERROH(x)); }
  }
};
