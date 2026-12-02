// =========================================================
// MARMITA CONTROL — portal-credito.js (aba "Crédito" do portal)
//  • Empréstimo: simulação ao vivo (valor, forma de pagamento,
//    parcelas), pedido confirmado com o PIN, acompanhamento das
//    parcelas e pagamento por PIX.
//  • Vender VA: quanto passa no cartão × quanto cai no PIX.
// As contas daqui são uma prévia: o valor que vale é o que o
// servidor calcula (credito.sql), e ele é mostrado antes de
// o cliente confirmar.
// Usa as utilidades do portal.js ($, BRL, rpc, abrirSheet…).
// =========================================================

const CR = {
  d: null, em: 0, semSql: false, aba: 'emprestimo',
  valor: 0, mod: null, n: null, verDatas: false,
  vaValor: 0, vaBandeira: null,
  chave: null, enviando: false, fin: null, ligado: false,
};
const MOD = {
  diaria:    { nome: 'Diária',    ico: '☀️', per: 'dia',      ao: 'ao dia',       cada: 'todo dia',        dica: 'um pouquinho por dia' },
  quinzenal: { nome: 'Quinzenal', ico: '🗓️', per: 'quinzena', ao: 'por quinzena', cada: 'a cada quinzena', dica: 'junto com o pagamento' },
  mensal:    { nome: 'Mensal',    ico: '📅', per: 'mês',      ao: 'ao mês',       cada: 'uma vez por mês', dica: 'menos parcelas' },
};
const N_PADRAO = { diaria: 10, quinzenal: 2, mensal: 2 };
const FINALIDADES = ['Contas', 'Mercado', 'Saúde', 'Emergência', 'Outro'];
const K_CR_PROMO = 'portal_cr_promo_fechado';

const r2 = (x) => Math.round((Number(x) + Number.EPSILON) * 100) / 100;
const pct = (x, casas = 2) => `${(Number(x) || 0).toLocaleString('pt-BR', { maximumFractionDigits: casas })}%`;
const inteiro = (v) => (Number(v) || 0).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
function addDias(s, n) { const d = parseISO(s); d.setDate(d.getDate() + n); return dataLocalISO(d); }
const diaSem = (s) => DIA_SEM[parseISO(s).getDay()];
const dataBonita = (s) => `${dm(s)} (${diaSem(s)})`;
const hojeCr = () => CR.d?.hoje || dataLocalISO();
const vibrar = () => { try { navigator.vibrate?.(8); } catch { /* sem vibração */ } };
// "Já paguei" ainda valendo: o servidor dá 48 h para a marmitaria conferir; depois volta a contar como atraso
const crInformado = (p) => !!p?.informado_em && p.informado_valido !== false;

// ---------------------------------------------------------
// contas (iguais às do credito.sql)
// ---------------------------------------------------------
function crCalc(valor, n, taxa, regras = CR.d.regras) {
  const i = num(taxa) / 100, base = num(valor) + num(regras.tarifa);
  let parcela, total;
  if (regras.calculo === 'price' && i > 0) {
    parcela = r2(base * i / (1 - Math.pow(1 + i, -n)));
    total = r2(parcela * n);
  } else {
    total = r2(base * (1 + i * n));
    parcela = r2(total / n);
  }
  return { parcela, total, ultima: r2(total - parcela * (n - 1)) };
}
// mesmo fechamento de quinzena do portal (_portal_vencimento)
function crVencQuinzena(s, d1, d2) {
  const d = parseISO(s), a = d.getFullYear(), m = d.getMonth(), dia = d.getDate();
  const ult = new Date(a, m + 1, 0).getDate();
  if (dia <= Math.min(d1, ult)) return dataLocalISO(new Date(a, m, Math.min(d1, ult)));
  if (dia <= Math.min(d2, ult)) return dataLocalISO(new Date(a, m, Math.min(d2, ult)));
  const ultProx = new Date(a, m + 2, 0).getDate();
  return dataLocalISO(new Date(a, m + 1, Math.min(d1, ultProx)));
}
function crDatas(mod, n, inicio = hojeCr(), regras = CR.d.regras) {
  const out = []; let d = inicio;
  for (let i = 1; i <= n; i++) {
    if (mod === 'diaria') {
      d = addDias(d, 1);
      if (regras.pular_domingo && parseISO(d).getDay() === 0) d = addDias(d, 1);
    } else if (mod === 'quinzenal') {
      d = crVencQuinzena(i === 1 ? addDias(inicio, num(regras.quinzenal_carencia)) : addDias(d, 1),
        num(regras.quinzena_dia1) || 15, num(regras.quinzena_dia2) || 30);
    } else {
      const b = parseISO(inicio), mo = b.getMonth() + i, ult = new Date(b.getFullYear(), mo + 1, 0).getDate();
      d = dataLocalISO(new Date(b.getFullYear(), mo, Math.min(b.getDate(), ult)));
    }
    out.push(d);
  }
  return out;
}
// custo efetivo ao mês (taxa interna de retorno das datas reais): o número honesto para comparar
function crCustoMes(valor, valores, datas, hoje = hojeCr()) {
  const t = datas.map((d) => Math.max(1, (parseISO(d) - parseISO(hoje)) / 86400000));
  const f = (r) => valores.reduce((s, p, k) => s + p / Math.pow(1 + r, t[k]), 0) - valor;
  if (f(0) <= 0.005) return 0;
  let lo = 0, hi = 0.01;
  while (f(hi) > 0 && hi < 5) hi *= 2;
  for (let k = 0; k < 80; k++) { const mid = (lo + hi) / 2; if (f(mid) > 0) lo = mid; else hi = mid; }
  return (Math.pow(1 + (lo + hi) / 2, 30) - 1) * 100;
}
function crSimular(valor = CR.valor, mod = CR.mod, n = CR.n) {
  const m = crModalidade(mod); if (!m) return null;
  const c = crCalc(valor, n, m.taxa);
  const datas = crDatas(mod, n);
  const valores = datas.map((_, k) => (k === n - 1 ? c.ultima : c.parcela));
  return { ...c, datas, juros: r2(c.total - valor - num(CR.d.regras.tarifa)), custoMes: crCustoMes(valor, valores, datas) };
}
const crModalidades = () => (CR.d?.regras?.modalidades || []).filter((m) => m.ativa);
const crModalidade = (id) => crModalidades().find((m) => m.id === id);
const vaDesconto = (v, r = CR.d.regras) => (r.va_tipo === 'percentual' ? r2(v * num(r.va_valor) / 100) : num(r.va_valor));

// ---------------------------------------------------------
// carregar
// ---------------------------------------------------------
async function credCarregar() {
  if (!S.token || CR.semSql) return;
  try {
    CR.d = await rpc('portal_credito');
    CR.em = Date.now();
  } catch (err) {
    // credito.sql ainda não foi rodado: a aba simplesmente não aparece
    if (/portal_credito|PGRST202|could not find|does not exist/i.test(String(err?.message))) CR.semSql = true;
    return;
  }
  credRender();
}
function credAbrir() {
  if (CR.d) credRender();
  if (Date.now() - CR.em > 15000) credCarregar().catch(() => {});
}

// ---------------------------------------------------------
// desenhar tudo
// ---------------------------------------------------------
function credRender() {
  const d = CR.d; if (!d) return;
  const r = d.regras, temEmprestimos = d.emprestimos.length > 0, temVendas = d.vendas_va.length > 0;
  const mostraEmp = r.emprestimo_ativo || temEmprestimos, mostraVa = r.va_ativo || temVendas;
  CR.ligado = mostraEmp || mostraVa;
  $('navCredito').classList.toggle('hidden', !CR.ligado);
  if (!CR.ligado && !$('tab-credito').classList.contains('hidden')) irTab('cardapio');
  if (S.abrirCredito) { S.abrirCredito = false; if (CR.ligado) irTab('credito'); }

  if (CR.aba === 'va' && !mostraVa) CR.aba = 'emprestimo';
  if (CR.aba === 'emprestimo' && !mostraEmp) CR.aba = 'va';
  $('crSeg').classList.toggle('hidden', !(mostraEmp && mostraVa));
  document.querySelectorAll('.cr-seg-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.cr === CR.aba);
    b.setAttribute('aria-selected', b.dataset.cr === CR.aba);
  });
  $('crPaneEmprestimo').classList.toggle('hidden', CR.aba !== 'emprestimo');
  $('crPaneVa').classList.toggle('hidden', CR.aba !== 'va');

  credRenderEmprestimo();
  credRenderVa();
  credRenderPromo();
  // bolinha no menu: parcela vencendo hoje / atrasada
  const alerta = credParcelasAbertas().some((p) => p.vencimento <= hojeCr() && !crInformado(p));
  $('navCreditoDot').classList.toggle('hidden', !alerta);
}

function credAviso(ico, titulo, texto, acao = '', tom = '') {
  return `<div class="cr-alerta ${tom}"><span class="cr-alerta-ico">${ico}</span>
    <div><b>${esc(titulo)}</b>${texto ? `<p>${esc(texto)}</p>` : ''}${acao}</div></div>`;
}

// ---------------------------------------------------------
// EMPRÉSTIMO
// ---------------------------------------------------------
function credRenderEmprestimo() {
  const d = CR.d, r = d.regras, s = d.situacao;
  const min = num(r.valor_min), disp = num(s.disponivel), passo = num(r.passo) || 10;
  const pode = r.emprestimo_ativo && disp >= min && crModalidades().length > 0;
  const naAba = CR.aba === 'emprestimo';

  $('crHero').classList.toggle('hidden', !naAba || !pode);
  $('crSimulador').classList.toggle('hidden', !pode);
  $('crTopChip').textContent = naAba
    ? (r.emprestimo_ativo ? `Disponível ${BRL(disp)}` : '')
    : (r.va_ativo && s.va_limite_mes != null ? `Livre no mês ${BRL(s.va_disponivel)}` : '');
  $('crTopChip').classList.toggle('hidden', !$('crTopChip').textContent);

  // avisos (por que não dá para pedir agora)
  let aviso = '';
  if (!r.emprestimo_ativo) {
    aviso = credAviso('🕐', 'Empréstimo indisponível no momento', 'Assim que a marmitaria liberar, ele aparece aqui.');
  } else if (s.bloqueio) {
    const atrasada = credParcelasAbertas().find((p) => p.vencimento < hojeCr() && !crInformado(p));
    aviso = credAviso(atrasada ? '⚠️' : 'ℹ️', s.bloqueio, '',
      atrasada ? `<button class="btn btn-sm btn-primary cr-alerta-btn" type="button" data-pagar-emp="${atrasada.emp.id}">Pagar agora</button>` : '',
      atrasada ? 'tom-late' : '');
  }
  $('crAviso').innerHTML = aviso;

  if (pode) {
    // valor dentro dos limites e no "passo"
    if (!CR.valor || CR.valor > disp || CR.valor < min) {
      const sugerido = Math.round((disp * 0.5) / passo) * passo;
      CR.valor = Math.min(disp, Math.max(min, sugerido));
    }
    const range = $('crRange');
    range.min = min; range.max = disp; range.step = passo; range.value = CR.valor;
    range.disabled = disp <= min;
    $('crRangeMin').textContent = BRL(min);
    $('crRangeMax').textContent = `até ${BRL(disp)}`;
    const rapidos = [...new Set([100, 200, 300, 500, 1000, 2000].filter((v) => v >= min && v < disp).slice(-3).concat(disp))];
    $('crRapidos').innerHTML = rapidos.map((v) =>
      `<button type="button" class="cr-rapido" data-v="${v}">${v === disp ? 'Máx ' : ''}${BRL(v).replace(',00', '')}</button>`).join('');

    if (!crModalidade(CR.mod)) CR.mod = (crModalidade('quinzenal') || crModalidades()[0]).id;
    credRenderModalidades();
    credAjustarN();
    credRenderParcelas();
    credAtualizarSimulacao();

    const g = [
      ['🔒', 'Confirma com o seu PIN, sem papelada'],
      r.aprovacao_auto_ate != null ? ['⚡', `Até ${BRL(r.aprovacao_auto_ate)}: aprovado na hora`] : ['💬', 'A marmitaria responde aqui no app'],
      ['💸', 'O dinheiro cai na sua chave PIX'],
      ['📌', `Se atrasar: multa de ${pct(r.multa_atraso)} + ${pct(r.mora_dia, 3)} ao dia`],
    ];
    $('crGarantias').innerHTML = g.map(([i, t]) => `<li><span>${i}</span>${esc(t)}</li>`).join('');
  }

  const lista = d.emprestimos;
  $('crListaHead').classList.toggle('hidden', !lista.length);
  $('crLista').innerHTML = lista.map(credCardHTML).join('');
}

function credRenderModalidades() {
  $('crMods').innerHTML = crModalidades().map((m) => {
    const info = MOD[m.id];
    return `<button type="button" class="cr-mod ${m.id === CR.mod ? 'on' : ''}" data-mod="${m.id}" role="radio" aria-checked="${m.id === CR.mod}">
      <span class="cr-mod-ico">${info.ico}</span>
      <b>${info.nome}</b>
      <small>${m.min === m.max ? `${m.max}x` : `${m.min} a ${m.max}x`} · ${pct(m.taxa)} ${info.ao}</small>
      <em class="cr-mod-vl" data-mod-vl="${m.id}"></em>
    </button>`;
  }).join('');
}
function credAjustarN() {
  const m = crModalidade(CR.mod);
  if (!CR.n || CR.n < m.min || CR.n > m.max) CR.n = Math.min(m.max, Math.max(m.min, N_PADRAO[m.id] || m.min));
}
function credRenderParcelas() {
  const m = crModalidade(CR.mod), ns = [];
  for (let n = m.min; n <= m.max; n++) ns.push(n);
  $('crParcelas').innerHTML = ns.map((n) =>
    `<button type="button" class="cr-pc ${n === CR.n ? 'on' : ''}" data-n="${n}" role="radio" aria-checked="${n === CR.n}">
      <b>${n}x</b><small data-pc-vl="${n}"></small></button>`).join('');
  $('crNHint').textContent = MOD[m.id].dica;
  const sel = $('crParcelas').querySelector('.cr-pc.on');
  const fita = $('crParcelas');
  if (sel) requestAnimationFrame(() => fita.scrollTo({ left: sel.offsetLeft - (fita.clientWidth - sel.offsetWidth) / 2, behavior: 'smooth' }));
}

// tudo que muda quando o valor, a forma ou as parcelas mudam (sem redesenhar a tela)
function credAtualizarSimulacao() {
  const d = CR.d, r = d.regras, s = d.situacao;
  const sim = crSimular(); if (!sim) return;
  const m = crModalidade(CR.mod), info = MOD[CR.mod];

  $('crValorInput').value = inteiro(CR.valor);
  $('crRange').value = CR.valor;
  const pctRange = (num(CR.valor) - num($('crRange').min)) / Math.max(1, num($('crRange').max) - num($('crRange').min)) * 100;
  $('crRange').style.setProperty('--p', `${pctRange}%`);
  document.querySelectorAll('#crRapidos .cr-rapido').forEach((b) => b.classList.toggle('on', num(b.dataset.v) === CR.valor));

  // menor parcela de cada forma de pagamento
  crModalidades().forEach((mm) => {
    const el = document.querySelector(`[data-mod-vl="${mm.id}"]`);
    if (el) el.textContent = `${mm.max}x de ${BRL(crCalc(CR.valor, mm.max, mm.taxa).parcela)}`;
  });
  document.querySelectorAll('[data-pc-vl]').forEach((el) => {
    el.textContent = BRL(crCalc(CR.valor, num(el.dataset.pcVl), m.taxa).parcela);
  });

  $('crRecebe').textContent = BRL(CR.valor);
  $('crResN').textContent = `${CR.n}x de`;
  $('crResParcela').textContent = BRL(sim.parcela);
  $('crResQuando').textContent = CR.mod === 'diaria' && r.pular_domingo ? 'todo dia, menos domingo' : info.cada;
  $('crRes1').textContent = dataBonita(sim.datas[0]);
  $('crResUlt').textContent = dataBonita(sim.datas[sim.datas.length - 1]);
  $('crResJuros').textContent = sim.juros > 0 ? `${BRL(sim.juros)} · ${pct(m.taxa)} ${info.ao}` : 'Sem juros';
  $('crResTarifaRow').classList.toggle('hidden', !num(r.tarifa));
  $('crResTarifa').textContent = BRL(r.tarifa);
  $('crResTotal').textContent = BRL(sim.total);
  $('crCet').textContent = sim.custoMes > 0.005
    ? `Custo efetivo ≈ ${pct(sim.custoMes, 1)} ao mês (juros + tarifa, nas datas reais)`
    : 'Você devolve exatamente o que recebeu 🎉';
  if (sim.ultima !== sim.parcela) $('crResParcela').title = `última: ${BRL(sim.ultima)}`;

  $('crDatas').innerHTML = sim.datas.map((dt, k) =>
    `<li><span class="cr-dt-n">${k + 1}ª</span><span>${dataBonita(dt)}</span><b>${BRL(k === sim.datas.length - 1 ? sim.ultima : sim.parcela)}</b></li>`).join('');
  $('crDatas').classList.toggle('hidden', !CR.verDatas);
  $('crVerDatas').setAttribute('aria-expanded', CR.verDatas);
  $('crVerDatas').textContent = CR.verDatas ? 'Esconder as datas' : `Ver a data de cada parcela (${CR.n})`;

  const btn = $('crPedir');
  btn.disabled = !!s.bloqueio;
  btn.innerHTML = s.bloqueio ? 'Indisponível agora'
    : `Pedir ${BRL(CR.valor)} <small>${CR.n}x de ${BRL(sim.parcela)}</small>`;
}

function credMudarValor(v, { snap = true } = {}) {
  const r = CR.d.regras, min = num(r.valor_min), max = num(CR.d.situacao.disponivel), passo = num(r.passo) || 10;
  let x = num(v);
  if (snap) x = Math.round(x / passo) * passo;
  CR.valor = Math.min(max, Math.max(min, x));
  credAtualizarSimulacao();
}

// ---------- cartão de cada empréstimo ----------
function credParcelasAbertas() {
  return (CR.d?.emprestimos || []).filter((e) => e.status === 'ativo')
    .flatMap((e) => (e.parcelas_lista || []).filter((p) => num(p.saldo) > 0).map((p) => ({ ...p, emp: e })))
    .sort((a, b) => a.vencimento.localeCompare(b.vencimento));
}
function credStatus(e) {
  const abertas = (e.parcelas_lista || []).filter((p) => num(p.saldo) > 0);
  const atrasada = abertas.some((p) => p.vencimento < hojeCr() && !crInformado(p));
  const hoje = abertas.some((p) => p.vencimento === hojeCr() && !crInformado(p));
  return {
    analise: ['Em análise', 'st-wait'], aprovado: ['Aprovado · PIX a caminho', 'st-ok'],
    ativo: atrasada ? ['Atrasado', 'st-late'] : hoje ? ['Vence hoje', 'st-hoje'] : ['Em dia', 'st-ok'],
    quitado: ['Quitado 🎉', 'st-done'], recusado: ['Não aprovado', 'st-off'], cancelado: ['Cancelado', 'st-off'],
  }[e.status] || [e.status, ''];
}
const quandoCr = (iso) => {
  const d = new Date(iso);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} às ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
function credCardHTML(e) {
  const [st, cls] = credStatus(e), info = MOD[e.modalidade] || { nome: e.modalidade };
  const pl = e.parcelas_lista || [];
  const pago = pl.reduce((s, p) => s + num(p.pago), 0);
  const pagas = pl.filter((p) => num(p.saldo) <= 0).length;
  const prox = pl.find((p) => num(p.saldo) > 0);
  let corpo = '';
  if (e.status === 'analise') {
    corpo = `<p class="cr-card-txt">Pedido enviado em ${quandoCr(e.criado_em)}. A marmitaria vai analisar e você recebe um aviso aqui.</p>
      <button class="cr-link" type="button" data-cancelar-emp="${e.id}">Cancelar pedido</button>`;
  } else if (e.status === 'aprovado') {
    corpo = `<p class="cr-card-txt">Aprovado! O PIX de <b>${BRL(e.valor)}</b> vai para a chave <b>${esc(e.chave_pix || '')}</b>.
      As parcelas começam a contar quando o dinheiro sair.</p>`;
  } else if (e.status === 'ativo') {
    const enc = num(prox?.encargo);
    corpo = `<div class="cr-prog" aria-hidden="true"><span style="width:${Math.min(100, (pago / Math.max(1, num(e.total))) * 100)}%"></span></div>
      <div class="cr-card-meta"><span>Pago ${BRL(pago)} de ${BRL(e.total)}</span><span>${pagas} de ${pl.length} parcelas</span></div>
      ${prox ? `<div class="cr-prox ${prox.vencimento < hojeCr() && !crInformado(prox) ? 'late' : ''}">
        <div><small>${crInformado(prox) ? 'PIX informado · aguardando confirmação' : prox.vencimento < hojeCr()
          ? `Venceu ${dataBonita(prox.vencimento)} · ${plural(num(prox.dias_atraso), 'dia')} de atraso`
          : prox.vencimento === hojeCr() ? 'Vence hoje' : `Próxima · ${dataBonita(prox.vencimento)}`}</small>
        <b>${BRL(num(prox.saldo) + enc)}</b>${enc ? `<small class="cr-enc">inclui ${BRL(enc)} de atraso</small>` : ''}</div>
        ${crInformado(prox) ? '' : `<button class="btn btn-pix btn-sm" type="button" data-pagar-emp="${e.id}">Pagar</button>`}
      </div>` : ''}`;
  } else if (e.status === 'quitado') {
    corpo = `<p class="cr-card-txt">Tudo pago${e.quitado_em ? ` em ${dm(e.quitado_em.slice(0, 10))}` : ''}. Obrigado! 💛</p>`;
  } else if (e.status === 'recusado') {
    corpo = `<p class="cr-card-txt">${esc(e.motivo || 'Desta vez não foi possível aprovar.')}</p>`;
  }
  return `<article class="cr-card ${cls}" data-ver-emp="${e.id}" tabindex="0">
    <div class="cr-card-top">
      <div><b>${BRL(e.valor)}</b><small>#${e.numero} · ${e.parcelas}x ${info.nome.toLowerCase()} de ${BRL(e.valor_parcela)}</small></div>
      <span class="cr-pill">${st}</span>
    </div>
    ${corpo}
  </article>`;
}

// ---------- detalhe de um empréstimo (parcelas, pagar) ----------
function credVerEmprestimo(id) {
  const e = CR.d.emprestimos.find((x) => x.id === id); if (!e) return;
  const [st, cls] = credStatus(e), info = MOD[e.modalidade] || { nome: e.modalidade, per: '', ao: '' };
  const pl = e.parcelas_lista || [];
  const abertas = pl.filter((p) => num(p.saldo) > 0 && !crInformado(p));
  const totalAberto = abertas.reduce((s, p) => s + num(p.saldo) + num(p.encargo), 0);
  const custo = pl.length ? crCustoMes(num(e.valor), pl.map((p) => num(p.valor)), pl.map((p) => p.vencimento), e.liberado_em || hojeCr()) : 0;
  const orig = e.pedido_original;
  $('credSheetTitulo').textContent = `Empréstimo #${e.numero}`;
  $('credSheetCorpo').innerHTML = `
    <div class="cr-det-topo ${cls}"><span class="cr-pill">${st}</span><strong>${BRL(e.valor)}</strong>
      <small>${e.parcelas}x ${info.nome.toLowerCase()} de ${BRL(e.valor_parcela)} · total ${BRL(e.total)}</small></div>
    ${orig ? `<p class="cr-nota-ajuste">Você pediu ${BRL(orig.valor)} em ${orig.parcelas}x ${(MOD[orig.modalidade]?.nome || '').toLowerCase()}.
      A marmitaria aprovou com ajuste.</p>` : ''}
    <div class="det-linha"><span>Juros</span><span>${pct(e.taxa)} ${info.ao}</span></div>
    ${num(e.tarifa) ? `<div class="det-linha"><span>Tarifa</span><span>${BRL(e.tarifa)}</span></div>` : ''}
    ${custo > 0.005 ? `<div class="det-linha"><span>Custo efetivo</span><span>≈ ${pct(custo, 1)} ao mês</span></div>` : ''}
    <div class="det-linha"><span>Recebe na chave PIX</span><span>${esc(e.chave_pix || '—')}</span></div>
    ${e.liberado_em ? `<div class="det-linha"><span>Dinheiro enviado</span><span>${dataBonita(e.liberado_em)}</span></div>` : ''}
    ${pl.length ? `<h3 class="sheet-sub">Parcelas</h3><ol class="cr-timeline">${pl.map((p) => {
      const saldo = num(p.saldo), late = saldo > 0 && p.vencimento < hojeCr() && !crInformado(p);
      const estado = saldo <= 0 ? `Paga${p.pago_em ? ` em ${dm(p.pago_em)}` : ''} ✓`
        : crInformado(p) ? 'PIX informado · conferindo'
        : late ? `${plural(num(p.dias_atraso), 'dia')} de atraso · +${BRL(p.encargo)}${p.informado_em ? ' · PIX informado não confirmado: se já pagou, mande o comprovante' : ''}`
        : p.vencimento === hojeCr() ? 'Vence hoje' : num(p.pago) > 0 ? `Falta ${BRL(saldo)}` : 'Em aberto';
      return `<li class="${saldo <= 0 ? 'paga' : late ? 'late' : crInformado(p) ? 'info' : ''}">
        <span class="cr-tl-dot"></span>
        <div><b>${p.numero}ª · ${dataBonita(p.vencimento)}</b><small>${estado}</small></div>
        <strong>${BRL(saldo > 0 ? saldo + num(p.encargo) : num(p.valor))}</strong></li>`;
    }).join('')}</ol>` : ''}`;
  const prox = abertas[0];
  $('credSheetPe').innerHTML = e.status === 'ativo' && prox ? `
      <button class="btn btn-pix btn-lg btn-block" type="button" id="credPagarProx">Pagar ${prox.numero}ª parcela · ${BRL(num(prox.saldo) + num(prox.encargo))}</button>
      ${abertas.length > 1 ? `<button class="btn btn-ghost btn-block" type="button" id="credPagarTudo">Quitar tudo · ${BRL(totalAberto)}</button>` : ''}`
    : e.status === 'analise' ? `<button class="btn btn-ghost btn-block" type="button" id="credCancelarDet">Cancelar pedido</button>`
    : '';
  abrirSheet('sheetCred');
  $('credPagarProx')?.addEventListener('click', () => credPagar(e, [prox]));
  $('credPagarTudo')?.addEventListener('click', () => credPagar(e, abertas));
  $('credCancelarDet')?.addEventListener('click', () => credCancelar(e.id));
}
function credPagar(e, parcelas) {
  if (!S.perfil?.loja?.chave_pix) {
    toast('PIX indisponível agora. Pague direto na marmitaria.', true); return;
  }
  const valor = r2(parcelas.reduce((s, p) => s + num(p.saldo) + num(p.encargo), 0));
  abrirPix({ valor, txid: `EMP${e.numero}P${parcelas[0].numero}`, credParcelas: parcelas.map((p) => p.id) });
}
function credPagarPorId(id) {
  const e = CR.d.emprestimos.find((x) => x.id === id); if (!e) return;
  const abertas = (e.parcelas_lista || []).filter((p) => num(p.saldo) > 0 && !crInformado(p));
  // atrasadas primeiro: paga todas as vencidas de uma vez
  const vencidas = abertas.filter((p) => p.vencimento <= hojeCr());
  if (abertas.length) credPagar(e, vencidas.length ? vencidas : [abertas[0]]);
}
async function credJaPaguei(ctx) {
  $('btnJaPaguei').disabled = true;
  try {
    await rpc('portal_credito_informar', { p_parcelas: ctx.credParcelas });
    ctx.pago = true;
    fecharSheets(true);
    toast('Pronto! A marmitaria vai conferir o PIX 👍');
    credCarregar().catch(() => {});
  } catch (err) {
    toast(err.message, true); $('btnJaPaguei').disabled = false;
  }
}
async function credCancelar(id) {
  if (!confirm('Cancelar este pedido de empréstimo?')) return;
  try {
    const r = await rpc('portal_credito_cancelar', { p_id: id });
    if (!r?.ok) return toast(r?.erro || 'Não deu para cancelar.', true);
    fecharSheets(); toast('Pedido cancelado');
    await credCarregar();
  } catch (err) { toast(err.message, true); }
}

// ---------- confirmar o pedido ----------
async function credConfirmar() {
  const s = CR.d.situacao; if (s.bloqueio || CR.enviando) return;
  CR.chave = uuid(); CR.fin = null;
  $('credSheetTitulo').textContent = 'Confirmar empréstimo';
  $('credSheetCorpo').innerHTML = '<div class="cr-carregando"><span class="proc-spin"></span><p>Conferindo as condições…</p></div>';
  $('credSheetPe').innerHTML = '';
  abrirSheet('sheetCred');
  let sim;
  try {
    sim = await rpc('portal_credito_simular', { p_valor: CR.valor, p_modalidade: CR.mod, p_parcelas: CR.n });
  } catch (err) { fecharSheets(); return toast(err.message, true); }
  if (!sim?.ok) { fecharSheets(); toast(sim?.erro || 'Não foi possível simular.', true); return credCarregar(); }
  const r = CR.d.regras, info = MOD[sim.modalidade];
  const valores = sim.datas.map((_, k) => (k === sim.datas.length - 1 ? num(sim.ultima) : num(sim.valor_parcela)));
  const custo = crCustoMes(num(sim.valor), valores, sim.datas);
  const juros = r2(num(sim.total) - num(sim.valor) - num(sim.tarifa));
  const auto = r.aprovacao_auto_ate != null && num(sim.valor) <= num(r.aprovacao_auto_ate);
  CR.conf = sim;

  $('credSheetCorpo').innerHTML = `
    <div class="cr-conf-topo">
      <div><span>Você recebe</span><strong>${BRL(sim.valor)}</strong></div>
      <div><span>Você paga</span><strong>${sim.parcelas}x ${BRL(sim.valor_parcela)}</strong></div>
    </div>
    <div class="det-linha"><span>Forma</span><span>${info.nome} · ${pct(sim.taxa)} ${info.ao}</span></div>
    <div class="det-linha"><span>1º pagamento</span><span>${dataBonita(sim.datas[0])}</span></div>
    <div class="det-linha"><span>Último pagamento</span><span>${dataBonita(sim.datas[sim.datas.length - 1])}</span></div>
    ${num(sim.tarifa) ? `<div class="det-linha"><span>Tarifa</span><span>${BRL(sim.tarifa)}</span></div>` : ''}
    <div class="det-linha"><span>Juros</span><span>${BRL(juros)}</span></div>
    <div class="det-linha cr-det-total"><span>Total a pagar</span><span>${BRL(sim.total)}</span></div>
    ${custo > 0.005 ? `<div class="det-linha sub"><span>Custo efetivo</span><span>≈ ${pct(custo, 1)} ao mês</span></div>` : ''}

    <label class="field"><span class="label">Chave PIX para receber</span>
      <input id="credPix" maxlength="120" autocomplete="off" autocapitalize="off" spellcheck="false"
             placeholder="CPF, celular, e-mail ou chave aleatória" value="${esc(CR.d.ultima_chave_pix || '')}">
      <small class="cr-hint">Use uma chave no seu nome.</small></label>

    <div class="field"><span class="label">Para que é? <span class="label-hint">opcional</span></span>
      <div class="cr-fins">${FINALIDADES.map((f) => `<button type="button" class="chip" data-fin="${f}">${f}</button>`).join('')}</div></div>

    <label class="cr-termo"><input type="checkbox" id="credAceite">
      <span>Concordo em pagar <b>${sim.parcelas}x de ${BRL(sim.valor_parcela)}</b> (total ${BRL(sim.total)}) nas datas acima.
      Se atrasar, há multa de ${pct(r.multa_atraso)} e juros de ${pct(r.mora_dia, 3)} por dia sobre a parcela.</span></label>
    ${r.termos ? `<details class="cr-termos"><summary>Condições da marmitaria</summary><p>${esc(r.termos).replace(/\n/g, '<br>')}</p></details>` : ''}

    <label class="field"><span class="label">Seu PIN</span>
      <input id="credPin" class="pin-input" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" placeholder="••••" autocomplete="off"></label>
    <p class="login-erro" id="credErro" role="alert"></p>`;
  $('credSheetPe').innerHTML = `<button class="btn btn-primary btn-lg btn-block" id="credEnviar" type="button" disabled>
    ${auto ? 'Confirmar e receber' : 'Enviar pedido'}</button>`;
  credLigarConfirmacao(credEnviarEmprestimo);
}
function credLigarConfirmacao(enviar) {
  const valida = () => {
    const ok = $('credAceite').checked && /^\d{4,6}$/.test($('credPin').value) && $('credPix').value.trim().length >= 5;
    $('credEnviar').disabled = !ok || CR.enviando;
  };
  $('credPin').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6); $('credErro').textContent = ''; valida(); });
  $('credPix').addEventListener('input', valida);
  $('credAceite').addEventListener('change', valida);
  document.querySelectorAll('#credSheetCorpo [data-fin]').forEach((b) => {
    b.onclick = () => {
      CR.fin = CR.fin === b.dataset.fin ? null : b.dataset.fin;
      document.querySelectorAll('#credSheetCorpo [data-fin]').forEach((x) => x.classList.toggle('active', x.dataset.fin === CR.fin));
    };
  });
  $('credEnviar').onclick = enviar;
  $('credPin').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !$('credEnviar').disabled) enviar(); });
  valida();
}
async function credEnviarEmprestimo() {
  if (CR.enviando) return;
  const sim = CR.conf;
  CR.enviando = true; $('credEnviar').disabled = true; $('credEnviar').textContent = 'Enviando…';
  try {
    const r = await rpc('portal_credito_pedir', {
      p_valor: sim.valor, p_modalidade: sim.modalidade, p_parcelas: sim.parcelas,
      p_chave_pix: $('credPix').value.trim(), p_finalidade: CR.fin, p_pin: $('credPin').value, p_chave: CR.chave,
    });
    if (!r?.ok) {
      $('credErro').textContent = (r?.erro || 'Não foi possível enviar.') + (r?.restam ? ` Restam ${plural(r.restam, 'tentativa')}.` : '');
      $('credPin').value = ''; $('credPin').focus();
      return;
    }
    fecharSheets(true);
    const e = r.emprestimo;
    credSucesso({
      titulo: e.status === 'aprovado' ? 'Aprovado! 🎉' : 'Pedido enviado!',
      texto: e.status === 'aprovado'
        ? `Em breve o PIX de ${BRL(e.valor)} cai na sua chave.`
        : 'A marmitaria vai analisar. Você recebe um aviso aqui assim que ela responder.',
      linhas: [['Pedido', `#${e.numero}`], ['Você recebe', BRL(e.valor)], ['Parcelas', `${e.parcelas}x de ${BRL(e.valor_parcela)}`],
        ['Forma', MOD[e.modalidade].nome], ['Total', BRL(e.total)]],
      zap: `Oi! Aqui é ${primeiroNome(S.perfil.nome)} (matrícula ${S.perfil.matricula}). Acabei de pedir um empréstimo pelo app: `
        + `#${e.numero}, ${BRL(e.valor)} em ${e.parcelas}x de ${BRL(e.valor_parcela)} (${MOD[e.modalidade].nome.toLowerCase()}). `
        + `Chave PIX: ${e.chave_pix}`,
    });
    CR.valor = 0;
    credCarregar().catch(() => {});
  } catch (err) {
    $('credErro').textContent = err.message;
  } finally {
    CR.enviando = false;
    const b = $('credEnviar');
    if (b) { b.textContent = 'Tentar de novo'; b.disabled = false; }
  }
}

// ---------------------------------------------------------
// VENDER VA
// ---------------------------------------------------------
function credRenderVa() {
  const d = CR.d, r = d.regras, s = d.situacao;
  const min = num(r.va_min), disp = num(s.va_disponivel), passo = 10;
  const pode = r.va_ativo && !s.va_bloqueio && disp >= min;
  const naAba = CR.aba === 'va';
  $('vaHero').classList.toggle('hidden', !naAba || !pode);
  $('vaSimulador').classList.toggle('hidden', !pode);

  $('vaAviso').innerHTML = !r.va_ativo
    ? credAviso('🕐', 'Venda de VA indisponível no momento', 'Assim que a marmitaria liberar, ela aparece aqui.')
    : s.va_bloqueio ? credAviso('ℹ️', s.va_bloqueio, '') : '';

  if (pode) {
    if (!CR.vaValor || CR.vaValor > disp || CR.vaValor < min) CR.vaValor = Math.min(disp, Math.max(min, Math.round(disp * 0.4 / passo) * passo));
    const range = $('vaRange');
    range.min = min; range.max = disp; range.step = passo; range.value = CR.vaValor; range.disabled = disp <= min;
    $('vaRangeMin').textContent = BRL(min);
    $('vaRangeMax').textContent = `até ${BRL(disp)}`;
    const rap = [...new Set([50, 100, 200, 300, 500].filter((v) => v >= min && v < disp).slice(-3).concat(disp))];
    $('vaRapidos').innerHTML = rap.map((v) => `<button type="button" class="cr-rapido" data-va-v="${v}">${v === disp ? 'Máx ' : ''}${BRL(v).replace(',00', '')}</button>`).join('');
    const bands = r.va_bandeiras || [];
    if (!bands.includes(CR.vaBandeira)) CR.vaBandeira = null;
    $('vaBandeiras').innerHTML = bands.map((b) =>
      `<button type="button" class="chip ${b === CR.vaBandeira ? 'active' : ''}" data-band="${esc(b)}" role="radio" aria-checked="${b === CR.vaBandeira}">${esc(b)}</button>`).join('');
    $('vaPrazo').textContent = r.va_prazo ? `cai ${r.va_prazo}` : '';
    $('vaPassoPrazo').textContent = r.va_prazo || '';
    $('vaResTaxaTxt').textContent = r.va_tipo === 'percentual' ? `Taxa da marmitaria (${pct(r.va_valor)})` : 'Taxa fixa da marmitaria';
    const lim = s.va_limite_mes;
    $('vaLimite').innerHTML = lim == null ? '' : `
      <div class="cr-va-lim-txt"><span>Seu limite no mês</span><span>${BRL(Math.max(0, num(lim) - num(s.va_usado_mes)))} livre de ${BRL(lim)}</span></div>
      <div class="cr-prog"><span style="width:${Math.min(100, num(s.va_usado_mes) / Math.max(1, num(lim)) * 100)}%"></span></div>`;
    credAtualizarVa();
  }
  $('vaListaHead').classList.toggle('hidden', !d.vendas_va.length);
  $('vaLista').innerHTML = d.vendas_va.map(credVaCardHTML).join('');
}
function credAtualizarVa() {
  const v = CR.vaValor, des = vaDesconto(v), liq = r2(v - des);
  $('vaValorInput').value = inteiro(v);
  $('vaRange').value = v;
  const p = (v - num($('vaRange').min)) / Math.max(1, num($('vaRange').max) - num($('vaRange').min)) * 100;
  $('vaRange').style.setProperty('--p', `${p}%`);
  document.querySelectorAll('#vaRapidos .cr-rapido').forEach((b) => b.classList.toggle('on', num(b.dataset.vaV) === v));
  $('vaResValor').textContent = BRL(v);
  $('vaResTaxa').textContent = `− ${BRL(des)}`;
  $('vaRecebe').textContent = BRL(Math.max(0, liq));
  const b = $('vaPedir');
  b.disabled = liq <= 0;
  b.innerHTML = CR.vaBandeira ? `Vender ${BRL(v)} <small>e receber ${BRL(liq)}</small>` : 'Escolha o seu cartão';
  b.classList.toggle('cr-cta-espera', !CR.vaBandeira);
}
function credMudarVa(v, snap = true) {
  const r = CR.d.regras, min = num(r.va_min), max = num(CR.d.situacao.va_disponivel);
  let x = num(v); if (snap) x = Math.round(x / 10) * 10;
  CR.vaValor = Math.min(max, Math.max(min, x));
  credAtualizarVa();
}
function credVaCardHTML(v) {
  const st = { solicitado: ['Aguardando o cartão', 'st-wait'], concluido: ['PIX enviado ✓', 'st-done'],
    recusado: ['Não concluída', 'st-off'], cancelado: ['Cancelada', 'st-off'] }[v.status] || [v.status, ''];
  return `<article class="cr-card ${st[1]}">
    <div class="cr-card-top">
      <div><b>${BRL(v.liquido)}</b><small>#${v.numero} · ${BRL(v.valor)} no ${esc(v.bandeira)} · ${dm(String(v.criado_em).slice(0, 10))}</small></div>
      <span class="cr-pill">${st[0]}</span>
    </div>
    ${v.status === 'solicitado' ? `<p class="cr-card-txt">Passe <b>${BRL(v.valor)}</b> no cartão ${esc(v.bandeira)} no caixa da marmitaria.
       O PIX vai para <b>${esc(v.chave_pix || '')}</b>.</p>
       <button class="cr-link" type="button" data-cancelar-va="${v.id}">Cancelar</button>` : ''}
    ${v.status === 'recusado' && v.motivo ? `<p class="cr-card-txt">${esc(v.motivo)}</p>` : ''}
  </article>`;
}
function credConfirmarVa() {
  if (!CR.vaBandeira) {
    toast('Escolha a bandeira do seu cartão'); $('vaBandeiras').classList.add('cr-chama');
    setTimeout(() => $('vaBandeiras').classList.remove('cr-chama'), 900);
    rolarAte($('vaBandeiras'), 200);
    return;
  }
  const r = CR.d.regras, v = CR.vaValor, des = vaDesconto(v), liq = r2(v - des);
  CR.chave = uuid();
  $('credSheetTitulo').textContent = 'Confirmar venda do VA';
  $('credSheetCorpo').innerHTML = `
    <div class="cr-conf-topo cr-conf-va">
      <div><span>Passa no cartão</span><strong>${BRL(v)}</strong></div>
      <div><span>Você recebe</span><strong>${BRL(liq)}</strong></div>
    </div>
    <div class="det-linha"><span>Cartão</span><span>${esc(CR.vaBandeira)}</span></div>
    <div class="det-linha"><span>${r.va_tipo === 'percentual' ? `Taxa (${pct(r.va_valor)})` : 'Taxa fixa'}</span><span>− ${BRL(des)}</span></div>
    ${r.va_prazo ? `<div class="det-linha"><span>Quando cai</span><span>${esc(r.va_prazo)}</span></div>` : ''}
    <label class="field"><span class="label">Chave PIX para receber</span>
      <input id="credPix" maxlength="120" autocomplete="off" autocapitalize="off" spellcheck="false"
             placeholder="CPF, celular, e-mail ou chave aleatória" value="${esc(CR.d.ultima_chave_pix || '')}">
      <small class="cr-hint">Use uma chave no seu nome.</small></label>
    <label class="cr-termo"><input type="checkbox" id="credAceite">
      <span>Vou passar <b>${BRL(v)}</b> no meu cartão ${esc(CR.vaBandeira)} no caixa da marmitaria e receber <b>${BRL(liq)}</b> no PIX.</span></label>
    ${r.va_termos ? `<details class="cr-termos"><summary>Condições da marmitaria</summary><p>${esc(r.va_termos).replace(/\n/g, '<br>')}</p></details>` : ''}
    <label class="field"><span class="label">Seu PIN</span>
      <input id="credPin" class="pin-input" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" placeholder="••••" autocomplete="off"></label>
    <p class="login-erro" id="credErro" role="alert"></p>`;
  $('credSheetPe').innerHTML = '<button class="btn btn-primary btn-lg btn-block" id="credEnviar" type="button" disabled>Confirmar venda</button>';
  abrirSheet('sheetCred');
  credLigarConfirmacao(credEnviarVa);
}
async function credEnviarVa() {
  if (CR.enviando) return;
  CR.enviando = true; $('credEnviar').disabled = true; $('credEnviar').textContent = 'Enviando…';
  const v = CR.vaValor, band = CR.vaBandeira;
  try {
    const r = await rpc('portal_va_pedir', {
      p_bandeira: band, p_valor: v, p_chave_pix: $('credPix').value.trim(), p_pin: $('credPin').value, p_chave: CR.chave,
    });
    if (!r?.ok) {
      $('credErro').textContent = (r?.erro || 'Não foi possível enviar.') + (r?.restam ? ` Restam ${plural(r.restam, 'tentativa')}.` : '');
      $('credPin').value = ''; $('credPin').focus();
      return;
    }
    fecharSheets(true);
    credSucesso({
      titulo: 'Venda pedida!',
      texto: `Agora é só passar ${BRL(v)} no cartão ${band} no caixa da marmitaria.`,
      linhas: [['Pedido', `#${r.numero}`], ['No cartão', BRL(v)], ['Você recebe', BRL(r.liquido)]],
      zap: `Oi! Aqui é ${primeiroNome(S.perfil.nome)} (matrícula ${S.perfil.matricula}). Pedi pelo app a venda de ${BRL(v)} `
        + `no VA ${band} (pedido #${r.numero}, recebo ${BRL(r.liquido)}). Quando posso passar o cartão?`,
    });
    CR.vaValor = 0;
    credCarregar().catch(() => {});
  } catch (err) {
    $('credErro').textContent = err.message;
  } finally {
    CR.enviando = false;
    const b = $('credEnviar');
    if (b) { b.textContent = 'Tentar de novo'; b.disabled = false; }
  }
}
async function credCancelarVa(id) {
  if (!confirm('Cancelar esta venda do VA?')) return;
  try {
    const r = await rpc('portal_va_cancelar', { p_id: id });
    if (!r?.ok) return toast(r?.erro || 'Não deu para cancelar.', true);
    toast('Venda cancelada');
    await credCarregar();
  } catch (err) { toast(err.message, true); }
}

// ---------------------------------------------------------
// sucesso + chamada no cardápio
// ---------------------------------------------------------
function credSucesso({ titulo, texto, linhas, zap }) {
  $('credSucessoTitulo').textContent = titulo;
  $('credSucessoTexto').textContent = texto;
  $('credSucessoTicket').innerHTML = linhas.map(([a, b]) => `<div class="det-linha"><span>${esc(a)}</span><span>${esc(b)}</span></div>`).join('');
  const link = whatsLink(zap);
  $('credSucessoZap').classList.toggle('hidden', !link);
  if (link) $('credSucessoZap').href = link;
  $('credSucesso').classList.remove('hidden');
  try { navigator.vibrate?.([30, 40, 30]); } catch { /* ok */ }
}
function credRenderPromo() {
  const el = $('crPromo'), d = CR.d, r = d.regras, s = d.situacao;
  const abertas = credParcelasAbertas().filter((p) => !crInformado(p));
  const atrasada = abertas.find((p) => p.vencimento < hojeCr());
  const hoje = abertas.find((p) => p.vencimento === hojeCr());
  let html = '', tipo = '';
  if (atrasada) {
    tipo = 'late';
    html = `<span class="cr-promo-ico">⚠️</span><span><b>Parcela do empréstimo atrasada</b>
      <small>${BRL(num(atrasada.saldo) + num(atrasada.encargo))} · toque para pagar no PIX</small></span>`;
  } else if (hoje) {
    tipo = 'hoje';
    html = `<span class="cr-promo-ico">📅</span><span><b>Parcela de ${BRL(hoje.saldo)} vence hoje</b><small>Toque para pagar no PIX</small></span>`;
  } else if (r.emprestimo_ativo && !s.bloqueio && num(s.disponivel) >= num(r.valor_min)) {
    const fechado = num(localStorage.getItem(K_CR_PROMO));
    if (Date.now() - fechado > 3 * 86400000) {
      tipo = 'promo';
      const maxN = Math.max(...crModalidades().map((m) => m.max));
      html = `<span class="cr-promo-ico">💸</span><span><b>Precisando de um dinheiro extra?</b>
        <small>Até ${BRL(s.disponivel)} no seu PIX, em até ${maxN}x. Simule em segundos.</small></span>
        <i class="cr-promo-x" role="button" aria-label="Agora não" data-promo-x>✕</i>`;
    }
  }
  el.className = `cr-promo ${tipo}`;
  el.classList.toggle('hidden', !html);
  el.innerHTML = html;
  el.dataset.tipo = tipo;
  el.dataset.emp = (atrasada || hoje)?.emp.id || '';
}

// ---------------------------------------------------------
// eventos
// ---------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  if (!$('tab-credito')) return;
  document.querySelectorAll('.cr-seg-btn').forEach((b) => {
    b.onclick = () => { CR.aba = b.dataset.cr; vibrar(); credRender(); window.scrollTo({ top: 0 }); };
  });

  // valor do empréstimo: arrastar, digitar, +/− (segurar repete), atalhos
  $('crRange').addEventListener('input', (e) => { CR.valor = num(e.target.value); credAtualizarSimulacao(); });
  $('crValorInput').addEventListener('input', (e) => {
    const v = num(e.target.value.replace(/\D/g, ''));
    e.target.value = v ? inteiro(v) : '';
    const max = num(CR.d.situacao.disponivel);
    if (v >= num(CR.d.regras.valor_min) && v <= max) { CR.valor = v; credAtualizarSimulacao(); e.target.value = inteiro(v); }
  });
  $('crValorInput').addEventListener('change', (e) => credMudarValor(e.target.value.replace(/\D/g, '')));
  $('crValorInput').addEventListener('focus', (e) => setTimeout(() => e.target.select(), 0));
  $('crRapidos').addEventListener('click', (e) => {
    const b = e.target.closest('[data-v]'); if (!b) return;
    vibrar(); credMudarValor(num(b.dataset.v), { snap: false });
  });
  ligarPassos('[data-step]', (dir) => credMudarValor(CR.valor + dir * (num(CR.d.regras.passo) || 10)), 'step');
  $('crMods').addEventListener('click', (e) => {
    const b = e.target.closest('[data-mod]'); if (!b || b.dataset.mod === CR.mod) return;
    vibrar(); CR.mod = b.dataset.mod; CR.n = null;
    credRenderModalidades(); credAjustarN(); credRenderParcelas(); credAtualizarSimulacao();
  });
  $('crParcelas').addEventListener('click', (e) => {
    const b = e.target.closest('[data-n]'); if (!b) return;
    vibrar(); CR.n = num(b.dataset.n);
    document.querySelectorAll('#crParcelas .cr-pc').forEach((x) => {
      const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on);
    });
    credAtualizarSimulacao();
  });
  $('crVerDatas').onclick = () => { CR.verDatas = !CR.verDatas; credAtualizarSimulacao(); };
  $('crPedir').onclick = credConfirmar;

  // VA
  $('vaRange').addEventListener('input', (e) => { CR.vaValor = num(e.target.value); credAtualizarVa(); });
  $('vaValorInput').addEventListener('input', (e) => {
    const v = num(e.target.value.replace(/\D/g, ''));
    e.target.value = v ? inteiro(v) : '';
    if (v >= num(CR.d.regras.va_min) && v <= num(CR.d.situacao.va_disponivel)) { CR.vaValor = v; credAtualizarVa(); e.target.value = inteiro(v); }
  });
  $('vaValorInput').addEventListener('change', (e) => credMudarVa(e.target.value.replace(/\D/g, ''), false));
  $('vaValorInput').addEventListener('focus', (e) => setTimeout(() => e.target.select(), 0));
  $('vaRapidos').addEventListener('click', (e) => {
    const b = e.target.closest('[data-va-v]'); if (!b) return;
    vibrar(); credMudarVa(num(b.dataset.vaV), false);
  });
  ligarPassos('[data-va-step]', (dir) => credMudarVa(CR.vaValor + dir * 10), 'vaStep');
  $('vaBandeiras').addEventListener('click', (e) => {
    const b = e.target.closest('[data-band]'); if (!b) return;
    vibrar(); CR.vaBandeira = b.dataset.band;
    document.querySelectorAll('#vaBandeiras .chip').forEach((x) => {
      const on = x === b; x.classList.toggle('active', on); x.setAttribute('aria-checked', on);
    });
    credAtualizarVa();
  });
  $('vaPedir').onclick = credConfirmarVa;

  // listas (cartões montados depois)
  const lista = (e) => {
    const pagar = e.target.closest('[data-pagar-emp]');
    if (pagar) { e.stopPropagation(); return credPagarPorId(pagar.dataset.pagarEmp); }
    const canc = e.target.closest('[data-cancelar-emp]');
    if (canc) { e.stopPropagation(); return credCancelar(canc.dataset.cancelarEmp); }
    const cancVa = e.target.closest('[data-cancelar-va]');
    if (cancVa) { e.stopPropagation(); return credCancelarVa(cancVa.dataset.cancelarVa); }
    const card = e.target.closest('[data-ver-emp]');
    if (card) credVerEmprestimo(card.dataset.verEmp);
  };
  ['crLista', 'vaLista', 'crAviso'].forEach((id) => $(id).addEventListener('click', lista));
  $('crLista').addEventListener('keydown', (e) => { if (e.key === 'Enter') lista(e); });

  // sucesso
  $('credSucessoOk').onclick = () => {
    $('credSucesso').classList.add('hidden');
    irTab('credito');
    setTimeout(() => rolarAte(CR.aba === 'va' ? $('vaListaHead') : $('crListaHead')), 80);
  };

  // chamada no cardápio
  $('crPromo').addEventListener('click', (e) => {
    if (e.target.closest('[data-promo-x]')) {
      e.stopPropagation();
      localStorage.setItem(K_CR_PROMO, String(Date.now()));
      $('crPromo').classList.add('hidden');
      return;
    }
    const el = $('crPromo');
    if (el.dataset.emp) { credPagarPorId(el.dataset.emp); return; }
    CR.aba = 'emprestimo'; irTab('credito');
  });
});

// rola só a página, na vertical (scrollIntoView também empurra para o lado)
function rolarAte(el, folga = 12) {
  if (!el) return;
  window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - folga, left: 0, behavior: 'smooth' });
}

// botões −/+ : um toque muda um passo; segurar vai repetindo cada vez mais rápido
function ligarPassos(seletor, mudar, chave) {
  document.querySelectorAll(seletor).forEach((b) => {
    let t = null, rep = 0;
    const dir = () => num(b.dataset[chave]);
    const parar = () => { clearTimeout(t); t = null; };
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault(); rep = 0; mudar(dir()); vibrar();
      const loop = () => { rep++; mudar(dir()); t = setTimeout(loop, Math.max(45, 180 - rep * 12)); };
      t = setTimeout(loop, 420);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, parar));
    b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mudar(dir()); } });
  });
}
