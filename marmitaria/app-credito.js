// =========================================================
// MARMITA CONTROL — tela "Crédito" no painel
//  • Pedidos: empréstimos para analisar (aprova como veio ou
//    ajusta valor/parcelas/taxa), PIX a enviar, PIX informados
//    pelos clientes e vendas de VA esperando.
//  • Carteira: cada empréstimo, parcelas, receber, desfazer,
//    mudar vencimento, dar baixa, cobrar no WhatsApp.
//  • Vale-alimentação, limites por cliente e todas as regras.
// Tudo pelas funções credito_admin_* (ver credito.sql).
// =========================================================

const CA = {
  d: null, aba: 'pedidos', cartF: 'ativos', vaF: 'solicitado', cliF: 'todos',
  vistos: null, timer: null, semSql: false, iniciado: false, carregando: false,
};
const CA_MOD = {
  diaria: { nome: 'Diária', per: 'dia', ao: 'ao dia' },
  quinzenal: { nome: 'Quinzenal', per: 'quinzena', ao: 'por quinzena' },
  mensal: { nome: 'Mensal', per: 'mês', ao: 'ao mês' },
};
const caR2 = (x) => Math.round((Number(x) + Number.EPSILON) * 100) / 100;
const caPct = (x, c = 2) => `${(Number(x) || 0).toLocaleString('pt-BR', { maximumFractionDigits: c })}%`;
const caNome = (n) => String(n || '').toLowerCase().replace(/(^|\s)(\S)/g, (m, s, c) => s + c.toUpperCase());
const caHoje = () => CA.d?.hoje || hojeISO();
function caParse(s) { const [a, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(a, m - 1, d); }
const caIso = (d) => isoFromDate(d);
function caAddDias(s, n) { const d = caParse(s); d.setDate(d.getDate() + n); return caIso(d); }
const CA_DSEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const caData = (s) => (s ? `${fmtDataCurta(s)} (${CA_DSEM[caParse(s).getDay()]})` : '—');
const caQuando = (iso) => {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

// ---------------------------------------------------------
// contas (iguais às do credito.sql / portal)
// ---------------------------------------------------------
function caCalc(valor, n, taxa, cfg) {
  const i = num(taxa) / 100, base = num(valor) + num(cfg.tarifa);
  let parcela, total;
  if (cfg.calculo === 'price' && i > 0) { parcela = caR2(base * i / (1 - Math.pow(1 + i, -n))); total = caR2(parcela * n); }
  else { total = caR2(base * (1 + i * n)); parcela = caR2(total / n); }
  return { parcela, total, ultima: caR2(total - parcela * (n - 1)) };
}
function caVencQ(s, d1, d2) {
  const d = caParse(s), a = d.getFullYear(), m = d.getMonth(), dia = d.getDate(), ult = new Date(a, m + 1, 0).getDate();
  if (dia <= Math.min(d1, ult)) return caIso(new Date(a, m, Math.min(d1, ult)));
  if (dia <= Math.min(d2, ult)) return caIso(new Date(a, m, Math.min(d2, ult)));
  return caIso(new Date(a, m + 1, Math.min(d1, new Date(a, m + 2, 0).getDate())));
}
function caDatas(mod, n, inicio, cfg) {
  const q = CA.d?.quinzena || { dia1: 15, dia2: 30 }, out = []; let d = inicio;
  for (let i = 1; i <= n; i++) {
    if (mod === 'diaria') { d = caAddDias(d, 1); if (cfg.pular_domingo && caParse(d).getDay() === 0) d = caAddDias(d, 1); }
    else if (mod === 'quinzenal') d = caVencQ(i === 1 ? caAddDias(inicio, num(cfg.quinzenal_carencia)) : caAddDias(d, 1), q.dia1, q.dia2);
    else { const b = caParse(inicio), mo = b.getMonth() + i; d = caIso(new Date(b.getFullYear(), mo, Math.min(b.getDate(), new Date(b.getFullYear(), mo + 1, 0).getDate()))); }
    out.push(d);
  }
  return out;
}
function caCustoMes(valor, valores, datas, hoje) {
  const t = datas.map((d) => Math.max(1, (caParse(d) - caParse(hoje)) / 86400000));
  const f = (r) => valores.reduce((s, p, k) => s + p / Math.pow(1 + r, t[k]), 0) - valor;
  if (!valor || f(0) <= 0.005) return 0;
  let lo = 0, hi = 0.01;
  while (f(hi) > 0 && hi < 5) hi *= 2;
  for (let k = 0; k < 80; k++) { const mid = (lo + hi) / 2; if (f(mid) > 0) lo = mid; else hi = mid; }
  return (Math.pow(1 + (lo + hi) / 2, 30) - 1) * 100;
}
function caSimular(valor, mod, n, taxa, cfg, inicio = caHoje()) {
  const c = caCalc(valor, n, taxa, cfg), datas = caDatas(mod, n, inicio, cfg);
  const valores = datas.map((_, k) => (k === n - 1 ? c.ultima : c.parcela));
  return { ...c, datas, juros: caR2(c.total - valor), custo: caCustoMes(valor, valores, datas, inicio) };
}

// ---------------------------------------------------------
// carregar / avisar de pedido novo
// ---------------------------------------------------------
async function caRpc(fn, args = {}) {
  const { data, error } = await supabaseClient.rpc(fn, args);
  if (error) {
    if (/PGRST202|42883|could not find|does not exist/i.test((error.message || '') + (error.code || ''))) {
      CA.semSql = true; $('caSemSql')?.classList.remove('hidden');
    }
    throw new Error(error.message || 'Erro ao falar com o banco.');
  }
  return data;
}
async function caCarregar() {
  if (CA.carregando) return;
  CA.carregando = true;
  try {
    CA.d = await caRpc('credito_admin_dados');
    $('caSemSql').classList.add('hidden');
    caRender();
  } catch (err) {
    if (!CA.semSql) toast(err.message, true);
  } finally { CA.carregando = false; }
}
function setupCreditoAdmin() {
  if (CA.iniciado) return;
  CA.iniciado = true;
  document.querySelectorAll('#caAbas .chip').forEach((b) => { b.onclick = () => caIrAba(b.dataset.ca); });
  const filtro = (id, k, render) => document.querySelectorAll(`#${id} .chip`).forEach((b) => {
    b.onclick = () => { CA[k] = b.dataset.f; document.querySelectorAll(`#${id} .chip`).forEach((x) => x.classList.toggle('active', x === b)); render(); };
  });
  filtro('caCartFiltros', 'cartF', caRenderCarteira);
  filtro('caVaFiltros', 'vaF', caRenderVa);
  filtro('caCliFiltros', 'cliF', caRenderClientes);
  $('caCartBusca').addEventListener('input', caRenderCarteira);
  $('caCliBusca').addEventListener('input', caRenderClientes);
  $('caCliForm').addEventListener('submit', caSalvarCliente);
  caVerificar();
  CA.timer = setInterval(caVerificar, 30000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') caVerificar(); });
}
function abrirCreditoAdmin() {
  caIrAba(CA.aba);
  caCarregar();
}
function caIrAba(aba) {
  CA.aba = aba;
  document.querySelectorAll('#caAbas .chip').forEach((b) => b.classList.toggle('active', b.dataset.ca === aba));
  document.querySelectorAll('.ca-aba').forEach((el) => el.classList.toggle('hidden', el.id !== 'ca-' + aba));
  if (CA.d) caRenderAba();
}
// pergunta leve a cada 30 s: pedidos novos tocam o sino e acendem o número no menu
async function caVerificar() {
  if (CA.semSql || !supabaseClient) return;
  let p;
  try { p = await caRpc('credito_admin_pendentes'); } catch { return; }
  const n = num(p.analise) + num(p.liberar) + num(p.va) + num(p.informados);
  ['navBadgeCredito', 'maisBadgeCredito'].forEach((id) => { const b = $(id); if (b) { b.textContent = n; b.classList.toggle('hidden', !n); } });
  const novos = (p.novos || []).filter((x) => CA.vistos && !CA.vistos.has(x.id));
  CA.vistos = new Set((p.novos || []).map((x) => x.id).concat(CA.vistos ? [...CA.vistos] : []));
  if (novos.length) {
    const x = novos[novos.length - 1];
    const txt = x.tipo === 'va' ? `🍽️ Venda de VA: ${caNome(x.nome)} · ${BRL(x.valor)}`
      : x.tipo === 'pix' ? `💬 ${caNome(x.nome)} disse que pagou uma parcela · ${BRL(x.valor)}`
      : `💸 Pedido de empréstimo: ${caNome(x.nome)} · ${BRL(x.valor)}`;
    toast(novos.length > 1 ? `${txt} (+${novos.length - 1})` : txt);
    if (typeof paTocarSino === 'function' && (typeof PA === 'undefined' || PA.cfg?.som)) paTocarSino();
    try { navigator.vibrate?.([200, 80, 200]); } catch { /* ok */ }
    if ('Notification' in window && Notification.permission === 'granted' && document.visibilityState !== 'visible') {
      try { new Notification(txt, { body: 'Abra o painel → Crédito', tag: 'credito-' + x.id, icon: 'icons/icon-192.png' }); } catch { /* ok */ }
    }
    if (state.view === 'credito') caCarregar();
  }
}

// ---------------------------------------------------------
// desenhar
// ---------------------------------------------------------
const caEmps = () => CA.d?.emprestimos || [];
const caCfg = () => CA.d?.config || {};
const caAbertas = (e) => (e.parcelas_lista || []).filter((p) => num(p.saldo) > 0);
const caAtrasado = (e) => e.status === 'ativo' && caAbertas(e).some((p) => p.vencimento < caHoje());
const caVenceHoje = (e) => e.status === 'ativo' && caAbertas(e).some((p) => p.vencimento === caHoje());
const caCliente = (mat) => (CA.d?.clientes || []).find((c) => c.matricula === mat);

function caRender() {
  const d = CA.d, k = d.kpis, cfg = d.config;
  $('caKpis').innerHTML = `
    <div class="kpi"><span class="kpi-label">Dinheiro na rua</span><span class="kpi-value">${BRL(k.na_rua)}</span>
      <span class="kpi-sub">${k.caixa_livre == null ? 'sem teto de caixa' : `${BRL(Math.max(0, k.caixa_livre))} livre do seu caixa`}</span></div>
    <div class="kpi"><span class="kpi-label">A receber</span><span class="kpi-value">${BRL(k.a_receber)}</span>
      <span class="kpi-sub">${BRL(k.ganho_previsto)} disso é ganho</span></div>
    <button class="kpi kpi-fiado" type="button" data-ca-atalho="atrasados"><span class="kpi-label">Atrasado</span><span class="kpi-value">${BRL(k.atrasado)}</span>
      <span class="kpi-sub">${k.atrasados_clientes ? plural(k.atrasados_clientes, 'cliente') : 'ninguém atrasado 👏'}${num(k.vence_hoje) ? ` · ${BRL(k.vence_hoje)} vence hoje` : ''}</span></button>
    <div class="kpi kpi-ok"><span class="kpi-label">Ganho no mês</span><span class="kpi-value">${BRL(num(k.ganho_mes) + num(k.va_mes_ganho))}</span>
      <span class="kpi-sub">juros ${BRL(k.ganho_mes)} · VA ${BRL(k.va_mes_ganho)}</span></div>`;
  $('caKpis').querySelector('[data-ca-atalho]').onclick = () => {
    CA.cartF = 'atrasados';
    document.querySelectorAll('#caCartFiltros .chip').forEach((x) => x.classList.toggle('active', x.dataset.f === 'atrasados'));
    caIrAba('carteira');
  };
  $('caStatus').innerHTML = `
    <span class="ca-sw ${cfg.emprestimo_ativo ? 'on' : ''}">💸 Empréstimo ${cfg.emprestimo_ativo ? 'ligado' : 'desligado'}</span>
    <span class="ca-sw ${cfg.va_ativo ? 'on' : ''}">🍽️ Venda de VA ${cfg.va_ativo ? 'ligada' : 'desligada'}</span>
    <button class="link-btn" type="button" id="caIrRegras">mudar regras</button>`;
  $('caIrRegras').onclick = () => caIrAba('regras');
  const nPed = caEmps().filter((e) => ['analise', 'aprovado'].includes(e.status)).length
    + (d.vendas_va || []).filter((v) => v.status === 'solicitado').length + caInformadas().length;
  $('caNPedidos').textContent = nPed; $('caNPedidos').classList.toggle('hidden', !nPed);
  caRenderAba();
}
function caRenderAba() {
  ({ pedidos: caRenderPedidos, carteira: caRenderCarteira, va: caRenderVa, clientes: caRenderClientes, regras: caRenderRegras })[CA.aba]?.();
}

// ---------- pedidos ----------
// PIX que o cliente disse que pagou, juntando as parcelas informadas no mesmo toque
function caInformadas() {
  const g = {};
  caEmps().filter((e) => e.status === 'ativo').forEach((e) => caAbertas(e).filter((p) => p.informado_em).forEach((p) => {
    const k = e.id + p.informado_em;
    (g[k] = g[k] || { e, ps: [] }).ps.push(p);
  }));
  return Object.values(g).sort((a, b) => a.ps[0].informado_em.localeCompare(b.ps[0].informado_em));
}
// valor do informe: atraso contado só até o dia em que o cliente disse que pagou (igual ao servidor)
function caInfoValor(ps) {
  const enc = caR2(ps.reduce((s, p) => s + num(p.encargo_informado ?? p.encargo), 0));
  return { enc, total: caR2(ps.reduce((s, p) => s + num(p.saldo), 0) + enc) };
}
function caInfoBotoes(e, ps) {
  return `<button class="btn btn-ok btn-sm" type="button" data-conf-parc="${ps[0].id}" data-emp="${e.id}" data-valor="${caInfoValor(ps).total}">Caiu ✓</button>
    <button class="btn btn-ghost btn-sm" type="button" data-nao-caiu="${ps[0].id}" data-emp="${e.id}">Não caiu</button>`;
}
function caInfoAlertas(ps) {
  const vezes = Math.max(...ps.map((p) => num(p.informes)));
  return `${ps[0].informado_valido === false ? '<span class="row-sub ca-ruim">Mais de 48 h sem confirmar: para o cliente, já voltou a contar como atrasada.</span>' : ''}
    ${vezes > 1 ? `<span class="row-sub ca-ruim">É a ${vezes}ª vez que ele informa ${ps.length > 1 ? 'essas parcelas' : 'esta parcela'}.</span>` : ''}`;
}
function caHistoricoTxt(mat) {
  const c = caCliente(mat); if (!c) return '';
  const lim = c.limite ?? caCfg().limite_padrao;
  const partes = [
    c.quitados ? `${plural(c.quitados, 'empréstimo quitado', 'empréstimos quitados')}` : 'primeiro empréstimo',
    c.atrasos ? `<b class="ca-ruim">${plural(c.atrasos, 'parcela atrasada', 'parcelas atrasadas')} na história</b>` : 'nunca atrasou',
    `limite ${BRL(lim)}${c.limite != null ? ' (próprio)' : ''}`,
  ];
  if (num(c.fiado_vencido)) partes.push(`<b class="ca-ruim">fiado vencido ${BRL(c.fiado_vencido)}</b>`);
  if (c.bloqueado) partes.push('<b class="ca-ruim">empréstimo pausado</b>');
  return partes.join(' · ');
}
function caPixBtn(chave) {
  return chave ? `<button type="button" class="ca-pix" data-copiar="${esc(chave)}" title="Copiar chave PIX">PIX: <b>${esc(chave)}</b> <span>copiar</span></button>` : '';
}
function caRenderPedidos() {
  const el = $('ca-pedidos'), emps = caEmps(), cfg = caCfg();
  const analise = emps.filter((e) => e.status === 'analise').sort((a, b) => a.criado_em.localeCompare(b.criado_em));
  const liberar = emps.filter((e) => e.status === 'aprovado');
  const informadas = caInformadas();
  const va = (CA.d.vendas_va || []).filter((v) => v.status === 'solicitado');
  const tit = (t, n, dica = '') => `<div class="section-head"><h2>${t}</h2><span class="tag">${n}</span></div>${dica ? `<p class="hint">${dica}</p>` : ''}`;
  let h = '';
  if (!cfg.emprestimo_ativo && !cfg.va_ativo && !emps.length) {
    h += `<div class="card ca-vazio"><b>Empréstimo e venda de VA estão desligados.</b>
      <p class="hint">Defina as taxas e os limites e ligue em <b>Regras e taxas</b>. Depois disso a aba <b>Crédito</b> aparece no portal dos clientes.</p>
      <button class="btn btn-primary" type="button" data-ca-ir="regras">Configurar agora</button></div>`;
  }
  if (analise.length) {
    h += tit('Para analisar', analise.length);
    h += analise.map((e) => `<div class="card ca-ped">
      <div class="ca-ped-top"><div><b>${esc(caNome(e.nome))}</b><small>matrícula ${esc(e.matricula)} · pediu ${caQuando(e.criado_em)}</small></div>
        <strong>${BRL(e.valor)}</strong></div>
      <p class="ca-ped-cond">${e.parcelas}x ${CA_MOD[e.modalidade].nome.toLowerCase()} de <b>${BRL(e.valor_parcela)}</b> · total ${BRL(e.total)} · ${caPct(e.taxa)} ${CA_MOD[e.modalidade].ao}
        ${e.finalidade ? ` · para <i>${esc(e.finalidade)}</i>` : ''}</p>
      <p class="ca-ped-hist">${caHistoricoTxt(e.matricula)}</p>
      <div class="ca-acoes">
        <button class="btn btn-primary btn-sm" type="button" data-analisar="${e.id}">Analisar e aprovar</button>
        <button class="btn btn-ghost btn-sm" type="button" data-recusar="${e.id}">Recusar</button>
      </div></div>`).join('');
  }
  if (liberar.length) {
    h += tit('Aprovados: falta mandar o PIX', liberar.length, 'Mande o PIX e toque em <b>Já mandei</b>. As parcelas começam a contar a partir daí.');
    h += liberar.map((e) => `<div class="card ca-ped ca-ped-ok">
      <div class="ca-ped-top"><div><b>${esc(caNome(e.nome))}</b><small>${e.parcelas}x ${CA_MOD[e.modalidade].nome.toLowerCase()} de ${BRL(e.valor_parcela)}</small></div>
        <strong>${BRL(e.valor)}</strong></div>
      ${caPixBtn(e.chave_pix)}
      <div class="ca-acoes">
        <button class="btn btn-ok btn-sm" type="button" data-liberar="${e.id}">✓ Já mandei o PIX</button>
        <button class="btn btn-ghost btn-sm" type="button" data-analisar="${e.id}">Mudar condições</button>
        <button class="btn btn-ghost btn-sm" type="button" data-encerrar="${e.id}">Cancelar</button>
      </div></div>`).join('');
  }
  if (informadas.length) {
    h += tit('Clientes que disseram que pagaram', informadas.length,
      'Confira no banco. <b>Caiu ✓</b> dá baixa com o atraso contado só até o dia em que o cliente pagou. <b>Não caiu</b> avisa o cliente e a parcela volta a contar como atrasada. Sem resposta em 48 h, ela volta sozinha.');
    h += `<div class="card simple-list">${informadas.map(({ e, ps }) => {
      const p = ps[0], { enc, total } = caInfoValor(ps);
      return `<div class="produto-row">
      <div class="row-main"><span class="row-title">${esc(caNome(e.nome))} · ${ps.map((x) => x.numero + 'ª').join(', ')} parcela${ps.length > 1 ? 's' : ''}</span>
        <span class="row-sub">venceu ${caData(p.vencimento)} · informou ${caQuando(p.informado_em)}${enc ? ` · atraso até esse dia ${BRL(enc)}` : ''}</span>
        ${caInfoAlertas(ps)}</div>
      <b class="num">${BRL(total)}</b>
      ${caInfoBotoes(e, ps)}
      <button class="btn btn-ghost btn-sm" type="button" data-ver="${e.id}">Ver</button></div>`;
    }).join('')}</div>`;
  }
  if (va.length) {
    h += tit('Vendas de VA esperando', va.length, 'Passe o valor no cartão do cliente, mande o PIX do valor líquido e conclua.');
    h += va.map((v) => caVaCard(v)).join('');
  }
  if (!h) h = emptyMsg('Nada esperando você agora 🎉. Pedidos novos tocam o sino e aparecem aqui.');
  el.innerHTML = h;
  caLigarAcoes(el);
}
function caVaCard(v) {
  const st = { solicitado: ['Aguardando', 'tag-media'], concluido: ['Concluída', 'tag-ok'], recusado: ['Recusada', 'tag-due'], cancelado: ['Cancelada pelo cliente', ''] }[v.status] || [v.status, ''];
  return `<div class="card ca-ped ${v.status === 'solicitado' ? '' : 'ca-ped-fim'}">
    <div class="ca-ped-top"><div><b>${esc(caNome(v.nome))}</b><small>#${v.numero} · ${esc(v.bandeira)} · ${caQuando(v.criado_em)} <span class="tag ${st[1]}">${st[0]}</span></small></div>
      <div class="ca-va-vals"><span>passa ${BRL(v.valor)}</span><strong>paga ${BRL(v.liquido)}</strong><small>fica ${BRL(v.desconto)}</small></div></div>
    ${v.status === 'solicitado' ? `${caPixBtn(v.chave_pix)}
    <div class="ca-acoes">
      <button class="btn btn-ok btn-sm" type="button" data-va-ok="${v.id}">✓ Passei o cartão e paguei</button>
      <button class="btn btn-ghost btn-sm" type="button" data-va-no="${v.id}">Recusar</button>
    </div>` : v.motivo ? `<p class="hint">${esc(v.motivo)}</p>` : ''}
    ${['concluido', 'recusado'].includes(v.status) ? `<button class="link-btn" type="button" data-va-reabrir="${v.id}">reabrir</button>` : ''}
  </div>`;
}
function caLigarAcoes(el) {
  el.querySelectorAll('[data-copiar]').forEach((b) => {
    b.onclick = async () => {
      try { await navigator.clipboard.writeText(b.dataset.copiar); toast('Chave PIX copiada ✓'); }
      catch { prompt('Copie a chave:', b.dataset.copiar); }
    };
  });
  el.querySelectorAll('[data-ca-ir]').forEach((b) => { b.onclick = () => caIrAba(b.dataset.caIr); });
  el.querySelectorAll('[data-analisar]').forEach((b) => { b.onclick = () => caAnalisar(b.dataset.analisar); });
  el.querySelectorAll('[data-ver]').forEach((b) => { b.onclick = () => caVerEmp(b.dataset.ver); });
  el.querySelectorAll('[data-recusar]').forEach((b) => { b.onclick = () => caRecusar(b.dataset.recusar); });
  el.querySelectorAll('[data-liberar]').forEach((b) => {
    b.onclick = async () => {
      const e = caEmps().find((x) => x.id === b.dataset.liberar);
      if (!confirm(`Confirma que mandou ${BRL(e.valor)} para ${caNome(e.nome)} (${e.chave_pix || 'sem chave'})?\n\nAs parcelas começam a contar hoje e o cliente recebe um aviso.`)) return;
      await caAcao('credito_admin_liberar', { p_id: e.id }, 'PIX registrado. Parcelas criadas ✓');
    };
  });
  el.querySelectorAll('[data-encerrar]').forEach((b) => { b.onclick = () => caEncerrar(b.dataset.encerrar); });
  // dentro do detalhe de um empréstimo, redesenha o detalhe depois da ação
  const noDetalhe = (empId) => { if (el.id === 'caEmpCorpo') caVerEmp(empId); };
  el.querySelectorAll('[data-conf-parc]').forEach((b) => {
    b.onclick = async () => {
      b.disabled = true;
      const r = await caAcao('credito_admin_confirmar_informado', { p_parcela: b.dataset.confParc }, `Recebido ${BRL(b.dataset.valor)} ✓`);
      b.disabled = false;
      if (r) noDetalhe(b.dataset.emp);
    };
  });
  el.querySelectorAll('[data-nao-caiu]').forEach((b) => {
    b.onclick = async () => {
      const motivo = prompt('O PIX não caiu?\n\nA parcela volta a contar como atrasada e o cliente recebe um aviso.\nMensagem para o cliente (pode deixar vazio):', '');
      if (motivo === null) return;
      if (await caAcao('credito_admin_nao_caiu', { p_parcela: b.dataset.naoCaiu, p_motivo: motivo }, 'Pronto. O cliente foi avisado.')) noDetalhe(b.dataset.emp);
    };
  });
  el.querySelectorAll('[data-va-ok]').forEach((b) => {
    b.onclick = async () => {
      const v = CA.d.vendas_va.find((x) => x.id === b.dataset.vaOk);
      if (!confirm(`Concluir a venda de ${caNome(v.nome)}?\n\nPassou ${BRL(v.valor)} no ${v.bandeira} e mandou ${BRL(v.liquido)} no PIX.`)) return;
      await caAcao('credito_admin_va', { p_id: v.id, p_acao: 'concluir', p_motivo: null, p_forma: 'pix' }, 'Venda concluída ✓');
    };
  });
  el.querySelectorAll('[data-va-no]').forEach((b) => {
    b.onclick = async () => {
      const motivo = prompt('Motivo (o cliente vê). Pode deixar vazio:', '');
      if (motivo === null) return;
      await caAcao('credito_admin_va', { p_id: b.dataset.vaNo, p_acao: 'recusar', p_motivo: motivo, p_forma: null }, 'Venda recusada');
    };
  });
  el.querySelectorAll('[data-va-reabrir]').forEach((b) => {
    b.onclick = async () => {
      if (!confirm('Voltar esta venda para "aguardando"?')) return;
      await caAcao('credito_admin_va', { p_id: b.dataset.vaReabrir, p_acao: 'reabrir', p_motivo: null, p_forma: null }, 'Venda reaberta');
    };
  });
}
async function caAcao(fn, args, ok) {
  try {
    const r = await caRpc(fn, args);
    if (ok) toast(ok);
    await caCarregar();
    caVerificar();
    return r ?? true;
  } catch (err) { toast(err.message, true); return null; }
}
async function caRecusar(id) {
  const e = caEmps().find((x) => x.id === id);
  const motivo = prompt(`Recusar o pedido de ${caNome(e.nome)} (${BRL(e.valor)})?\n\nMotivo (o cliente vê). Pode deixar vazio:`, '');
  if (motivo === null) return;
  if (await caAcao('credito_admin_recusar', { p_id: id, p_motivo: motivo }, 'Pedido recusado. O cliente foi avisado.')) closeSheet('caEmpOverlay');
}
async function caEncerrar(id) {
  const e = caEmps().find((x) => x.id === id);
  const ativo = e.status === 'ativo';
  const falta = caAbertas(e).reduce((s, p) => s + num(p.saldo), 0);
  const obs = prompt(ativo
    ? `Dar baixa no empréstimo de ${caNome(e.nome)}?\n\nFaltam ${BRL(falta)}. Ele vira "quitado" sem receber o resto (perdão / acordo).\nEscreva o motivo:`
    : `Cancelar o empréstimo de ${caNome(e.nome)} (${BRL(e.valor)})? Motivo (opcional):`, '');
  if (obs === null) return;
  if (await caAcao('credito_admin_encerrar', { p_id: id, p_obs: obs }, ativo ? 'Baixa registrada' : 'Empréstimo cancelado')) closeSheet('caEmpOverlay');
}

// ---------- analisar (aprovar como veio ou ajustar) ----------
function caAnalisar(id) {
  const e = caEmps().find((x) => x.id === id), cfg = caCfg();
  $('caEmpTitulo').textContent = `Analisar pedido #${e.numero}`;
  $('caEmpCorpo').innerHTML = `
    <div class="ca-cli-box"><b>${esc(caNome(e.nome))}</b><small>matrícula ${esc(e.matricula)}${e.finalidade ? ` · para ${esc(e.finalidade)}` : ''}</small>
      <p>${caHistoricoTxt(e.matricula)}</p>${caPixBtn(e.chave_pix)}</div>
    <p class="hint">O cliente pediu <b>${BRL((e.pedido_original || e).valor)}</b> em ${(e.pedido_original || e).parcelas}x ${CA_MOD[(e.pedido_original || e).modalidade].nome.toLowerCase()}.
      Pode aprovar assim ou mudar abaixo: o cliente vê as condições novas.</p>
    <div class="ca-grid4">
      <div class="field"><label for="caAValor">Valor (R$)</label><input type="number" id="caAValor" min="1" step="10" inputmode="decimal" value="${e.valor}"></div>
      <div class="field"><label for="caAMod">Forma</label><select id="caAMod">
        ${Object.entries(CA_MOD).map(([k, m]) => `<option value="${k}" ${k === e.modalidade ? 'selected' : ''}>${m.nome}</option>`).join('')}</select></div>
      <div class="field"><label for="caAN">Parcelas</label><input type="number" id="caAN" min="1" max="120" inputmode="numeric" value="${e.parcelas}"></div>
      <div class="field"><label for="caATaxa">Juros (% por período)</label><input type="number" id="caATaxa" min="0" max="100" step="0.1" inputmode="decimal" value="${e.taxa}"></div>
    </div>
    <div class="ca-prev" id="caAPrev"></div>
    <div class="field"><label for="caAObs">Anotação (só você vê)</label><input type="text" id="caAObs" maxlength="200" value="${esc(e.obs_admin || '')}"></div>
    <div class="ca-acoes ca-acoes-lg">
      <button class="btn btn-ok" type="button" id="caAprovarLiberar">✓ Aprovar e já mandei o PIX</button>
      <button class="btn btn-primary" type="button" id="caAprovar">${e.status === 'aprovado' ? 'Salvar condições' : 'Aprovar (mando o PIX depois)'}</button>
      <button class="btn btn-ghost" type="button" id="caARecusar">Recusar</button>
    </div>`;
  const ler = () => ({ v: num($('caAValor').value), m: $('caAMod').value, n: Math.round(num($('caAN').value)), t: num($('caATaxa').value) });
  const prev = () => {
    const { v, m, n, t } = ler();
    if (!v || n < 1 || n > 120) { $('caAPrev').innerHTML = '<p class="hint">Confira valor e parcelas.</p>'; return; }
    const s = caSimular(v, m, n, t, { ...cfg, tarifa: e.tarifa, calculo: e.calculo });
    $('caAPrev').innerHTML = `<div class="ca-prev-grid">
      <div><small>Cliente recebe</small><b>${BRL(v)}</b></div>
      <div><small>Parcela</small><b>${n}x ${BRL(s.parcela)}</b></div>
      <div><small>Total</small><b>${BRL(s.total)}</b></div>
      <div><small>Seu ganho</small><b class="ca-bom">${BRL(s.juros)}</b></div></div>
      <p class="hint">1ª ${caData(s.datas[0])} · última ${caData(s.datas[s.datas.length - 1])} (se mandar o PIX hoje)
      · custo efetivo ≈ ${caPct(s.custo, 1)} ao mês</p>`;
  };
  ['caAValor', 'caAMod', 'caAN', 'caATaxa'].forEach((i) => $(i).addEventListener('input', prev));
  $('caAMod').addEventListener('change', () => {
    const m = $('caAMod').value;
    $('caATaxa').value = cfg[`${m}_taxa`];
    $('caAN').value = Math.min(cfg[`${m}_max`], Math.max(cfg[`${m}_min`], num($('caAN').value)));
    prev();
  });
  prev();
  const aprovar = async (liberar) => {
    const { v, m, n, t } = ler();
    if (liberar && !confirm(`Confirma que mandou ${BRL(v)} para ${caNome(e.nome)} (${e.chave_pix || 'sem chave'})?`)) return;
    const r = await caAcao('credito_admin_aprovar', {
      p_id: e.id, p_valor: v, p_modalidade: m, p_parcelas: n, p_taxa: t, p_liberar: liberar, p_data: null, p_obs: $('caAObs').value,
    }, liberar ? 'Aprovado e PIX registrado ✓' : 'Aprovado ✓ O cliente foi avisado.');
    if (r) closeSheet('caEmpOverlay');
  };
  $('caAprovar').onclick = () => aprovar(false);
  $('caAprovarLiberar').onclick = () => aprovar(true);
  $('caARecusar').onclick = () => caRecusar(e.id);
  caLigarAcoes($('caEmpCorpo'));
  openSheet('caEmpOverlay');
}

// ---------- carteira ----------
function caStatusTag(e) {
  if (e.status === 'ativo') return caAtrasado(e) ? '<span class="tag tag-due">atrasado</span>'
    : caVenceHoje(e) ? '<span class="tag tag-media">vence hoje</span>' : '<span class="tag tag-ok">em dia</span>';
  return {
    analise: '<span class="tag tag-media">em análise</span>', aprovado: '<span class="tag tag-media">mandar PIX</span>',
    quitado: '<span class="tag tag-ok">quitado</span>', recusado: '<span class="tag">recusado</span>', cancelado: '<span class="tag">cancelado</span>',
  }[e.status] || '';
}
function caRenderCarteira() {
  if (!CA.d) return;
  const q = normalize($('caCartBusca').value.trim()), f = CA.cartF;
  const lista = caEmps().filter((e) => {
    if (q && !normalize(`${e.nome} ${e.matricula} #${e.numero}`).includes(q)) return false;
    if (f === 'ativos') return ['ativo', 'aprovado', 'analise'].includes(e.status);
    if (f === 'atrasados') return caAtrasado(e);
    if (f === 'hoje') return caVenceHoje(e);
    if (f === 'quitados') return e.status === 'quitado';
    if (f === 'outros') return ['recusado', 'cancelado'].includes(e.status);
    return true;
  }).sort((a, b) => (caAtrasado(b) - caAtrasado(a)) || b.criado_em.localeCompare(a.criado_em));
  $('caCartLista').innerHTML = lista.length ? `<div class="card simple-list">${lista.map((e) => {
    const pl = e.parcelas_lista || [], pago = pl.reduce((s, p) => s + num(p.pago), 0), prox = caAbertas(e)[0];
    return `<button class="produto-row ca-row" type="button" data-ver="${e.id}">
      <div class="row-main"><span class="row-title">${esc(caNome(e.nome))} ${caStatusTag(e)}</span>
        <span class="row-sub">#${e.numero} · ${e.parcelas}x ${CA_MOD[e.modalidade].nome.toLowerCase()} de ${BRL(e.valor_parcela)}
          ${e.liberado_em ? ` · desde ${fmtDataCurta(e.liberado_em)}` : ''}</span>
        ${e.status === 'ativo' ? `<span class="ca-mini-prog"><i style="width:${Math.min(100, pago / Math.max(1, num(e.total)) * 100)}%"></i></span>
        <span class="row-sub">pago ${BRL(pago)} de ${BRL(e.total)}${prox ? ` · próxima ${caData(prox.vencimento)} ${BRL(num(prox.saldo) + num(prox.encargo))}` : ''}</span>` : ''}
      </div>
      <b class="num">${BRL(e.valor)}</b></button>`;
  }).join('')}</div>` : emptyMsg('Nenhum empréstimo com esse filtro.');
  caLigarAcoes($('caCartLista'));

  // agenda: o que entra nos próximos 14 dias
  const fim = caAddDias(caHoje(), 14), dias = {};
  caEmps().filter((e) => e.status === 'ativo').forEach((e) => caAbertas(e).forEach((p) => {
    const d = p.vencimento < caHoje() ? caHoje() : p.vencimento;
    if (d > fim) return;
    (dias[d] = dias[d] || []).push({ e, p, atras: p.vencimento < caHoje() });
  }));
  const chaves = Object.keys(dias).sort();
  const total = chaves.reduce((s, d) => s + dias[d].reduce((x, i) => x + num(i.p.saldo) + num(i.p.encargo), 0), 0);
  $('caAgendaTotal').textContent = total ? BRL(total) : '';
  $('caAgenda').innerHTML = chaves.length ? chaves.map((d) => `<div class="ca-ag-dia"><span class="ca-ag-data">${d === caHoje() ? 'Hoje' : caData(d)}</span>
      <div>${dias[d].map(({ e, p, atras }) => `<button type="button" data-ver="${e.id}" class="ca-ag-item ${atras ? 'atras' : ''}">
        ${esc(caNome(e.nome).split(' ')[0])} <b>${BRL(num(p.saldo) + num(p.encargo))}</b>${atras ? ' ⚠️' : ''}${p.informado_em ? ' 💬' : ''}</button>`).join('')}</div></div>`).join('')
    : emptyMsg('Nada para receber nos próximos 14 dias.');
  caLigarAcoes($('caAgenda'));
}

// ---------- um empréstimo: parcelas, receber, desfazer ----------
function caVerEmp(id) {
  const e = caEmps().find((x) => x.id === id); if (!e) return;
  if (['analise'].includes(e.status)) return caAnalisar(id);
  const pl = e.parcelas_lista || [], abertas = caAbertas(e);
  const devido = caR2(abertas.reduce((s, p) => s + num(p.saldo) + num(p.encargo), 0));
  const prox = abertas[0];
  const c = caCliente(e.matricula);
  const atrasadas = abertas.filter((p) => p.vencimento < caHoje());
  const msgCobra = atrasadas.length
    ? `Oi, ${caNome(e.nome).split(' ')[0]}! Tudo bem? A ${atrasadas.map((p) => p.numero + 'ª').join(', ')} parcela do seu empréstimo (#${e.numero}) está em aberto: `
      + `${BRL(atrasadas.reduce((s, p) => s + num(p.saldo) + num(p.encargo), 0))}. Dá para pagar pelo app, em Crédito → Pagar. Obrigado!`
    : '';
  const zap = c?.whatsapp && msgCobra ? linkWhats(c.whatsapp, msgCobra) : '';
  $('caEmpTitulo').textContent = `Empréstimo #${e.numero} · ${caNome(e.nome)}`;
  $('caEmpCorpo').innerHTML = `
    <div class="ca-prev-grid">
      <div><small>Emprestado</small><b>${BRL(e.valor)}</b></div>
      <div><small>Total</small><b>${BRL(e.total)}</b></div>
      <div><small>Falta</small><b>${BRL(devido)}</b></div>
      <div><small>Situação</small><b>${caStatusTag(e)}</b></div></div>
    <p class="hint">${e.parcelas}x ${CA_MOD[e.modalidade].nome.toLowerCase()} de ${BRL(e.valor_parcela)} · ${caPct(e.taxa)} ${CA_MOD[e.modalidade].ao}
      ${num(e.tarifa) ? ` · tarifa ${BRL(e.tarifa)}` : ''} · PIX ${esc(e.chave_pix || '—')}${e.liberado_em ? ` · enviado ${fmtData(e.liberado_em)}` : ''}
      ${e.pedido_original ? ` · <i>pediu ${BRL(e.pedido_original.valor)} em ${e.pedido_original.parcelas}x</i>` : ''}
      ${e.obs_admin ? `<br>📝 ${esc(e.obs_admin)}` : ''}</p>
    ${e.status === 'aprovado' ? `<div class="aviso">Aprovado, mas o PIX ainda não foi marcado como enviado.</div>
      <div class="ca-acoes"><button class="btn btn-ok btn-sm" data-liberar="${e.id}">✓ Já mandei o PIX</button>
      <button class="btn btn-ghost btn-sm" data-analisar="${e.id}">Mudar condições</button></div>` : ''}
    ${caInformadas().filter((g) => g.e.id === e.id).map(({ ps }) => `<div class="aviso">
      💬 O cliente disse que pagou a ${ps.map((x) => x.numero + 'ª').join(', ')} parcela em ${caQuando(ps[0].informado_em)}: <b>${BRL(caInfoValor(ps).total)}</b>
      ${caInfoAlertas(ps)}
      <div class="ca-acoes">${caInfoBotoes(e, ps)}</div></div>`).join('')}
    ${pl.length ? `<table class="ca-tab"><thead><tr><th>#</th><th>Vence</th><th>Valor</th><th>Pago</th><th>Situação</th><th></th></tr></thead><tbody>
      ${pl.map((p) => {
        const s = num(p.saldo), late = s > 0 && p.vencimento < caHoje();
        return `<tr class="${s <= 0 ? 'ok' : late ? 'late' : ''}"><td>${p.numero}</td><td>${caData(p.vencimento)}</td><td class="num">${BRL(p.valor)}</td>
          <td class="num">${num(p.pago) ? BRL(p.pago) : '—'}${num(p.encargos_pagos) ? `<small> +${BRL(p.encargos_pagos)}</small>` : ''}</td>
          <td>${s <= 0 ? `paga ${p.pago_em ? fmtDataCurta(p.pago_em) : ''} ✓` : late ? `${plural(num(p.dias_atraso), 'dia')} · +${BRL(p.encargo)}` : p.vencimento === caHoje() ? 'vence hoje' : 'aberta'}
            ${p.informado_em && s > 0 ? '<br><small>💬 cliente disse que pagou</small>' : ''}</td>
          <td>${s > 0 ? `<button class="link-btn" data-data="${p.id}" data-venc="${p.vencimento}">mudar data</button>` : ''}</td></tr>`;
      }).join('')}</tbody></table>` : ''}
    ${e.status === 'ativo' ? `<form class="card form-card ca-receber" id="caRecForm" novalidate>
      <h3 class="card-title">Receber</h3>
      <div class="two-cols">
        <div class="field"><label for="caRecValor">Valor recebido (R$)</label>
          <input type="number" id="caRecValor" min="0.01" step="0.01" inputmode="decimal" value="${prox ? caR2(num(prox.saldo) + num(prox.encargo)) : ''}"></div>
        <div class="field"><label for="caRecData">Data</label><input type="date" id="caRecData" value="${caHoje()}"></div>
      </div>
      <div class="chips chips-tight" id="caRecAtalhos">
        ${prox ? `<button type="button" class="chip" data-v="${caR2(num(prox.saldo) + num(prox.encargo))}">Próxima parcela</button>` : ''}
        ${atrasadas.length > 1 ? `<button type="button" class="chip" data-v="${caR2(atrasadas.reduce((s, p) => s + num(p.saldo) + num(p.encargo), 0))}">Todas as atrasadas</button>` : ''}
        <button type="button" class="chip" data-v="${devido}">Quitar tudo (${BRL(devido)})</button>
      </div>
      <div class="chips chips-tight" id="caRecFormas">
        ${['pix', 'dinheiro', 'cartao', 'desconto'].map((f, i) => `<button type="button" class="chip ${i ? '' : 'active'}" data-forma="${f}">${{ pix: 'PIX', dinheiro: 'Dinheiro', cartao: 'Cartão', desconto: 'Desconto em folha' }[f]}</button>`).join('')}
      </div>
      ${abertas.some((p) => num(p.encargo) > 0) ? `<label class="check-inline"><input type="checkbox" id="caRecPerdoar"> Perdoar multa e juros de atraso</label>` : ''}
      <p class="hint">O valor abate das parcelas mais antigas (primeiro o atraso, depois a parcela). Dá para receber parte.</p>
      <button class="btn btn-ok" type="submit">Confirmar recebimento</button>
    </form>` : ''}
    ${(e.recebimentos || []).length ? `<div class="section-head"><h2>Recebimentos</h2></div><div class="card simple-list">
      ${e.recebimentos.map((r) => `<div class="produto-row"><div class="row-main"><span class="row-title">${BRL(r.valor)}
        <span class="row-sub">${fmtData(r.data)} · ${esc(r.forma || '')}${num(r.encargos) ? ` · ${BRL(r.encargos)} de atraso` : ''}</span></span></div>
        <button class="link-btn" data-desfazer="${r.id}">desfazer</button></div>`).join('')}</div>` : ''}
    <div class="ca-acoes">
      ${zap ? `<a class="btn btn-whats btn-sm" href="${zap}" target="_blank" rel="noopener">Cobrar no WhatsApp</a>` : ''}
      ${['ativo', 'aprovado'].includes(e.status) ? `<button class="btn btn-ghost btn-sm" data-encerrar="${e.id}">${e.status === 'ativo' ? 'Dar baixa (perdão/acordo)' : 'Cancelar'}</button>` : ''}
    </div>`;
  const corpo = $('caEmpCorpo');
  caLigarAcoes(corpo);
  let forma = 'pix';
  corpo.querySelectorAll('#caRecFormas .chip').forEach((b) => {
    b.onclick = () => { forma = b.dataset.forma; corpo.querySelectorAll('#caRecFormas .chip').forEach((x) => x.classList.toggle('active', x === b)); };
  });
  corpo.querySelectorAll('#caRecAtalhos .chip').forEach((b) => { b.onclick = () => { $('caRecValor').value = b.dataset.v; }; });
  $('caRecPerdoar')?.addEventListener('change', (ev) => {
    if (!prox) return;
    $('caRecValor').value = ev.target.checked ? caR2(num(prox.saldo)) : caR2(num(prox.saldo) + num(prox.encargo));
  });
  $('caRecForm')?.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const v = num($('caRecValor').value);
    if (v <= 0) return toast('Digite o valor recebido', true);
    const r = await caAcao('credito_admin_receber', {
      p_id: e.id, p_valor: v, p_forma: forma, p_perdoar: !!$('caRecPerdoar')?.checked, p_data: $('caRecData').value || null,
    }, `Recebido ${BRL(v)} ✓`);
    if (r) caVerEmp(e.id);
  });
  corpo.querySelectorAll('[data-desfazer]').forEach((b) => {
    b.onclick = async () => {
      if (!confirm('Desfazer este recebimento? As parcelas voltam a ficar em aberto.')) return;
      if (await caAcao('credito_admin_desfazer_recebimento', { p_rec: b.dataset.desfazer }, 'Recebimento desfeito')) caVerEmp(e.id);
    };
  });
  corpo.querySelectorAll('[data-data]').forEach((b) => {
    b.onclick = async () => {
      const nova = prompt('Nova data de vencimento (dd/mm/aaaa):', fmtData(b.dataset.venc));
      if (!nova) return;
      const m = nova.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      if (!m) return toast('Use o formato dd/mm/aaaa', true);
      const iso = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
      if (await caAcao('credito_admin_parcela_data', { p_parcela: b.dataset.data, p_data: iso }, 'Data alterada ✓')) caVerEmp(e.id);
    };
  });
  openSheet('caEmpOverlay');
}

// ---------- VA ----------
function caRenderVa() {
  if (!CA.d) return;
  const k = CA.d.kpis, f = CA.vaF;
  const lista = (CA.d.vendas_va || []).filter((v) => (f === 'todos') || (f === 'outros' ? ['recusado', 'cancelado'].includes(v.status) : v.status === f));
  $('caVaLista').innerHTML = `<div class="pa-resumo">
      <div class="kpi"><span class="kpi-label">Vendas no mês</span><span class="kpi-value">${k.va_mes_qtd}</span></div>
      <div class="kpi"><span class="kpi-label">Passou nos cartões</span><span class="kpi-value">${BRL(k.va_mes_valor)}</span></div>
      <div class="kpi kpi-ok"><span class="kpi-label">Ficou com você</span><span class="kpi-value">${BRL(k.va_mes_ganho)}</span></div>
    </div>${lista.length ? lista.map(caVaCard).join('') : emptyMsg('Nenhuma venda com esse filtro.')}`;
  caLigarAcoes($('caVaLista'));
}

// ---------- clientes ----------
function caRenderClientes() {
  if (!CA.d) return;
  const q = normalize($('caCliBusca').value.trim()), f = CA.cliF, cfg = caCfg();
  const lista = (CA.d.clientes || []).filter((c) => {
    if (q && !normalize(`${c.nome} ${c.matricula} ${c.cargo || ''}`).includes(q)) return false;
    if (f === 'usando') return num(c.abertos) > 0;
    if (f === 'atraso') return num(c.atrasos) > 0;
    if (f === 'personalizado') return c.limite != null || c.va_limite != null;
    if (f === 'bloqueados') return c.bloqueado || c.va_bloqueado;
    return true;
  });
  $('caCliLista').innerHTML = lista.length ? `<div class="card simple-list">${lista.slice(0, 300).map((c) => {
    const lim = c.limite ?? cfg.limite_padrao;
    return `<button class="produto-row ca-row" type="button" data-cli="${esc(c.matricula)}">
      <div class="row-main"><span class="row-title">${esc(caNome(c.nome))}
        ${c.bloqueado ? '<span class="tag tag-due">empréstimo pausado</span>' : ''}${c.va_bloqueado ? '<span class="tag tag-due">VA pausado</span>' : ''}
        ${num(c.atrasos) ? `<span class="tag tag-media">${plural(c.atrasos, 'atraso')}</span>` : ''}</span>
        <span class="row-sub">matrícula ${esc(c.matricula)}${c.cargo ? ' · ' + esc(c.cargo) : ''} · ${plural(num(c.quitados), 'quitado')}${num(c.fiado_vencido) ? ` · fiado vencido ${BRL(c.fiado_vencido)}` : ''}</span>
        <span class="ca-mini-prog"><i style="width:${lim ? Math.min(100, num(c.em_uso) / lim * 100) : 0}%"></i></span>
        <span class="row-sub">em uso ${BRL(c.em_uso)} de ${BRL(lim)}${c.limite != null ? ' <b>(limite próprio)</b>' : ''}${c.obs ? ` · 📝 ${esc(c.obs)}` : ''}</span>
      </div><span class="ca-edit">editar</span></button>`;
  }).join('')}</div>` : emptyMsg('Ninguém com esse filtro.');
  $('caCliLista').querySelectorAll('[data-cli]').forEach((b) => { b.onclick = () => caAbrirCliente(b.dataset.cli); });
}
function caAbrirCliente(mat) {
  const c = caCliente(mat), cfg = caCfg();
  CA.cliEditando = mat;
  $('caCliTitulo').textContent = caNome(c.nome);
  $('caCliResumo').innerHTML = `matrícula ${esc(c.matricula)} · ${caHistoricoTxt(mat)}`;
  $('caCliLimite').value = c.limite ?? '';
  $('caCliVaLimite').value = c.va_limite ?? '';
  $('caCliLimiteHint').textContent = `Vazio = padrão (${BRL(cfg.limite_padrao)})`;
  $('caCliVaHint').textContent = `Vazio = padrão (${cfg.va_limite_mensal == null ? 'sem limite' : BRL(cfg.va_limite_mensal)})`;
  $('caCliBloq').checked = !!c.bloqueado;
  $('caCliVaBloq').checked = !!c.va_bloqueado;
  $('caCliObs').value = c.obs || '';
  openSheet('caCliOverlay');
}
async function caSalvarCliente(ev) {
  ev.preventDefault();
  const v = (id) => ($(id).value === '' ? null : num($(id).value));
  const r = await caAcao('credito_admin_cliente', {
    p_matricula: CA.cliEditando, p_limite: v('caCliLimite'), p_va_limite: v('caCliVaLimite'),
    p_bloqueado: $('caCliBloq').checked, p_va_bloqueado: $('caCliVaBloq').checked, p_obs: $('caCliObs').value,
  }, 'Cliente atualizado ✓');
  if (r) closeSheet('caCliOverlay');
}

// ---------- regras e taxas ----------
function caCampo(id, rot, val, { tipo = 'number', passo = '0.01', min = 0, dica = '', ph = '' } = {}) {
  return `<div class="field"><label for="cr_${id}">${rot}${dica ? ` <span class="hint-inline">${dica}</span>` : ''}</label>
    <input type="${tipo}" id="cr_${id}" data-cfg="${id}" step="${passo}" min="${min}" inputmode="decimal" value="${val ?? ''}" placeholder="${ph}"></div>`;
}
function caSwitch(id, rot, sub, val) {
  return `<div class="pa-opt"><span><b>${rot}</b>${sub ? `<small>${sub}</small>` : ''}</span>
    <label class="switch"><input type="checkbox" id="cr_${id}" data-cfg="${id}" ${val ? 'checked' : ''}><span></span></label></div>`;
}
function caRenderRegras() {
  const c = caCfg(), el = $('ca-regras');
  const mod = (m, extra = '') => `<div class="ca-mod-card">
      ${caSwitch(`${m}_ativa`, CA_MOD[m].nome, { diaria: 'paga um pouco todo dia', quinzenal: 'vence nos fechamentos da quinzena da loja', mensal: 'mesmo dia, mês a mês' }[m], c[`${m}_ativa`])}
      <div class="ca-grid3">
        ${caCampo(`${m}_taxa`, `Juros % ${CA_MOD[m].ao}`, c[`${m}_taxa`], { passo: '0.01' })}
        ${caCampo(`${m}_min`, 'Mín. parcelas', c[`${m}_min`], { passo: '1', min: 1 })}
        ${caCampo(`${m}_max`, 'Máx. parcelas', c[`${m}_max`], { passo: '1', min: 1 })}
      </div>${extra}</div>`;
  el.innerHTML = `
    <div class="ca-regras-grid">
    <div>
      <div class="card form-card">
        <h3 class="card-title">💸 Empréstimo</h3>
        ${caSwitch('emprestimo_ativo', 'Empréstimo ligado', 'Aparece no portal: o cliente simula e pede', c.emprestimo_ativo)}
        <div class="two-cols">
          ${caCampo('valor_min', 'Valor mínimo (R$)', c.valor_min, { passo: '10' })}
          ${caCampo('valor_max', 'Valor máximo por pedido (R$)', c.valor_max, { passo: '10' })}
        </div>
        <div class="two-cols">
          ${caCampo('limite_padrao', 'Limite padrão por cliente (R$)', c.limite_padrao, { passo: '10', dica: 'em aberto ao mesmo tempo' })}
          ${caCampo('teto_carteira', 'Seu caixa para emprestar (R$)', c.teto_carteira, { passo: '50', dica: 'vazio = sem teto', ph: 'Sem teto' })}
        </div>
        <div class="two-cols">
          ${caCampo('passo', 'Escolha de quanto em quanto (R$)', c.passo, { passo: '1', min: 1 })}
          ${caCampo('max_abertos', 'Empréstimos ao mesmo tempo', c.max_abertos, { passo: '1', min: 1 })}
        </div>
        <div class="two-cols">
          <div class="field"><label for="cr_calculo">Como calcular os juros</label>
            <select id="cr_calculo" data-cfg="calculo">
              <option value="price" ${c.calculo === 'price' ? 'selected' : ''}>Parcelas iguais, juros compostos (Price)</option>
              <option value="simples" ${c.calculo === 'simples' ? 'selected' : ''}>Juros simples sobre o valor</option>
            </select></div>
          ${caCampo('tarifa', 'Tarifa fixa por empréstimo (R$)', c.tarifa, { passo: '1' })}
        </div>
        ${caCampo('aprovacao_auto_ate', 'Aprovar sozinho até (R$)', c.aprovacao_auto_ate, { passo: '10', dica: 'vazio = você analisa todos', ph: 'Sempre analiso' })}
        ${caSwitch('exigir_em_dia', 'Só para quem está em dia', 'Quem tem parcela ou quinzena do fiado vencida não consegue pedir', c.exigir_em_dia)}
      </div>

      <div class="card form-card">
        <h3 class="card-title">Formas de pagamento</h3>
        ${mod('diaria', caSwitch('pular_domingo', 'Pular domingo', '', c.pular_domingo))}
        ${mod('quinzenal', caCampo('quinzenal_carencia', 'Dias mínimos até a 1ª parcela', c.quinzenal_carencia, { passo: '1' }))}
        ${mod('mensal')}
      </div>

      <div class="card form-card">
        <h3 class="card-title">Atraso</h3>
        <div class="two-cols">
          ${caCampo('multa_atraso', 'Multa (% uma vez)', c.multa_atraso, { passo: '0.1' })}
          ${caCampo('mora_dia', 'Juros por dia de atraso (%)', c.mora_dia, { passo: '0.001' })}
        </div>
        <div class="field"><label for="cr_termos">Condições que o cliente aceita <span class="hint-inline">opcional</span></label>
          <textarea id="cr_termos" data-cfg="termos" rows="3" maxlength="2000" placeholder="Ex.: O valor das parcelas pode ser descontado…">${esc(c.termos || '')}</textarea></div>
      </div>

      <div class="card form-card">
        <h3 class="card-title">🍽️ Venda de vale-alimentação</h3>
        ${caSwitch('va_ativo', 'Venda de VA ligada', 'O cliente simula quanto recebe e pede pelo portal', c.va_ativo)}
        <div class="field"><label>O que fica com você</label>
          <div class="chips chips-tight" id="caVaTipo">
            <button type="button" class="chip ${c.va_tipo === 'percentual' ? 'active' : ''}" data-tipo="percentual">Porcentagem (%)</button>
            <button type="button" class="chip ${c.va_tipo === 'fixo' ? 'active' : ''}" data-tipo="fixo">Valor fixo (R$)</button>
          </div></div>
        <div class="two-cols">
          ${caCampo('va_valor', c.va_tipo === 'fixo' ? 'Taxa fixa (R$ por venda)' : 'Taxa (%)', c.va_valor, { passo: '0.5' })}
          ${caCampo('va_limite_mensal', 'Limite por cliente no mês (R$)', c.va_limite_mensal, { passo: '10', ph: 'Sem limite' })}
        </div>
        <div class="two-cols">
          ${caCampo('va_min', 'Venda mínima (R$)', c.va_min, { passo: '10' })}
          ${caCampo('va_max', 'Venda máxima (R$)', c.va_max, { passo: '10' })}
        </div>
        ${caCampo('va_prazo', 'Quando o PIX cai (o cliente vê)', c.va_prazo, { tipo: 'text', ph: 'no mesmo dia' })}
        <div class="field"><label for="cr_va_bandeiras">Cartões aceitos <span class="hint-inline">separe por vírgula</span></label>
          <input type="text" id="cr_va_bandeiras" value="${esc((c.va_bandeiras || []).join(', '))}"></div>
        <div class="field"><label for="cr_va_termos">Condições da venda <span class="hint-inline">opcional</span></label>
          <textarea id="cr_va_termos" data-cfg="va_termos" rows="2" maxlength="2000">${esc(c.va_termos || '')}</textarea></div>
      </div>
    </div>

    <div class="ca-regras-lado">
      <div class="card form-card ca-previa">
        <h3 class="card-title">Como o cliente vê</h3>
        <div class="field"><label for="caPrevValor">Exemplo de valor (R$)</label>
          <input type="number" id="caPrevValor" value="${Math.min(num(c.valor_max), Math.max(num(c.valor_min), 300))}" step="10" inputmode="decimal"></div>
        <div id="caPrevTabela"></div>
        <div id="caPrevVa"></div>
        <p class="hint">"Custo efetivo" junta juros e tarifa nas datas reais e mostra quanto dá por mês. É o número que o cliente vê na simulação.</p>
      </div>
      <div class="ca-salvar">
        <button class="btn btn-primary btn-lg btn-block" type="submit" id="caRegrasSalvar">Salvar regras</button>
        <p class="hint" id="caRegrasMsg"></p>
      </div>
    </div>
    </div>`;
  let vaTipo = c.va_tipo;
  el.querySelectorAll('#caVaTipo .chip').forEach((b) => {
    b.onclick = () => {
      vaTipo = b.dataset.tipo;
      el.querySelectorAll('#caVaTipo .chip').forEach((x) => x.classList.toggle('active', x === b));
      el.querySelector('label[for="cr_va_valor"]').textContent = vaTipo === 'fixo' ? 'Taxa fixa (R$ por venda)' : 'Taxa (%)';
      caPrevia();
    };
  });
  const lerCfg = () => {
    const o = {};
    el.querySelectorAll('[data-cfg]').forEach((i) => {
      const k = i.dataset.cfg;
      if (i.type === 'checkbox') o[k] = i.checked;
      else if (i.type === 'number') o[k] = i.value === '' ? null : num(i.value);
      else o[k] = i.value.trim() === '' ? null : i.value.trim();
    });
    o.va_tipo = vaTipo;
    o.va_bandeiras = $('cr_va_bandeiras').value.split(',').map((s) => s.trim()).filter(Boolean);
    return o;
  };
  const caPrevia = () => {
    const o = { ...c, ...lerCfg() }, v = num($('caPrevValor').value);
    const linhas = ['diaria', 'quinzenal', 'mensal'].filter((m) => o[`${m}_ativa`]).map((m) => {
      const ns = [...new Set([o[`${m}_min`], o[`${m}_max`]])].filter((n) => n >= 1);
      return ns.map((n) => {
        const s = caSimular(v, m, n, o[`${m}_taxa`], o);
        return `<tr><td>${CA_MOD[m].nome}</td><td>${n}x ${BRL(s.parcela)}</td><td class="num">${BRL(s.total)}</td>
          <td class="num ca-bom">${BRL(s.total - v)}</td><td class="num">${caPct(s.custo, 1)}</td></tr>`;
      }).join('');
    }).join('');
    $('caPrevTabela').innerHTML = linhas ? `<table class="ca-tab"><thead><tr><th>Forma</th><th>Parcelas</th><th>Total</th><th>Ganho</th><th>Custo/mês</th></tr></thead>
      <tbody>${linhas}</tbody></table>` : '<p class="hint">Ligue pelo menos uma forma de pagamento.</p>';
    const vv = Math.min(num(o.va_max), Math.max(num(o.va_min), 200));
    const des = o.va_tipo === 'percentual' ? caR2(vv * num(o.va_valor) / 100) : num(o.va_valor);
    $('caPrevVa').innerHTML = `<div class="aviso aviso-info">🍽️ VA: o cliente passa <b>${BRL(vv)}</b>, recebe <b>${BRL(vv - des)}</b> e fica <b class="ca-bom">${BRL(des)}</b> com você.</div>`;
  };
  el.oninput = (ev) => { if (ev.target.id !== 'caRegrasSalvar') caPrevia(); };
  el.onchange = caPrevia;
  caPrevia();
  el.onsubmit = async (ev) => {
    ev.preventDefault();
    const o = lerCfg();
    const erro = (() => {
      if (!o.valor_min || !o.valor_max || o.valor_min > o.valor_max) return 'Valor mínimo precisa ser menor que o máximo.';
      for (const m of ['diaria', 'quinzenal', 'mensal']) {
        if (!(o[`${m}_min`] >= 1) || !(o[`${m}_max`] >= o[`${m}_min`])) return `${CA_MOD[m].nome}: confira o mínimo e o máximo de parcelas.`;
        if (o[`${m}_taxa`] == null || o[`${m}_taxa`] < 0 || o[`${m}_taxa`] > 100) return `${CA_MOD[m].nome}: juros entre 0 e 100%.`;
      }
      if (o.emprestimo_ativo && !o.diaria_ativa && !o.quinzenal_ativa && !o.mensal_ativa) return 'Ligue pelo menos uma forma de pagamento.';
      if (!o.va_min || !o.va_max || o.va_min > o.va_max) return 'VA: venda mínima precisa ser menor que a máxima.';
      if (o.va_tipo === 'percentual' && !(o.va_valor >= 0 && o.va_valor < 100)) return 'VA: a porcentagem vai de 0 a 99.';
      if (o.va_tipo === 'fixo' && o.va_valor >= o.va_min) return 'VA: a taxa fixa precisa ser menor que a venda mínima.';
      if (o.va_ativo && !o.va_bandeiras.length) return 'VA: informe pelo menos um cartão aceito.';
      if (o.passo == null || o.passo <= 0) o.passo = 10;
      if (o.max_abertos == null) o.max_abertos = 1;
      return null;
    })();
    if (erro) { $('caRegrasMsg').textContent = erro; return toast(erro, true); }
    o.multa_atraso = o.multa_atraso ?? 0; o.mora_dia = o.mora_dia ?? 0; o.tarifa = o.tarifa ?? 0;
    o.quinzenal_carencia = o.quinzenal_carencia ?? 0; o.va_prazo = o.va_prazo || 'no mesmo dia';
    o.atualizado_em = new Date().toISOString();
    $('caRegrasSalvar').disabled = true;
    const { error } = await supabaseClient.from('credito_config').update(o).eq('id', 1);
    $('caRegrasSalvar').disabled = false;
    if (error) { $('caRegrasMsg').textContent = error.message; return toast('Não salvou: ' + error.message, true); }
    toast('Regras salvas ✓');
    await caCarregar();
    if ($('caRegrasMsg')) $('caRegrasMsg').textContent = `Salvo às ${new Date().toLocaleTimeString('pt-BR').slice(0, 5)}. Vale para os próximos pedidos.`;
  };
}
