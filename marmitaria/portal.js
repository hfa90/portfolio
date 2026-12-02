// =========================================================
// MARMITA CONTROL — portal.js (Portal do Cliente)
// Login: matrícula + CPF + PIN pessoal. Tudo passa pelas funções portal_*
// do Supabase (ver portal-cliente.sql): o navegador nunca vê
// CPF de ninguém, custo de produto, nem consegue mudar preço.
// =========================================================

const $ = (id) => document.getElementById(id);
const BRL = (v) => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const num = (v) => Number(v) || 0;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const K_TOKEN = 'portal_token', K_MAT = 'portal_matricula', K_FORMA = 'portal_forma';

const S = {
  token: localStorage.getItem(K_TOKEN),
  perfil: null, produtos: [], pedidos: [],
  carrinho: {}, forma: null, chave: null,
  cat: 'todas', busca: '', filtro: 'todos',
  pix: null, ultimoLoad: 0, enviando: false, login: null,
};

// ---------------------------------------------------------
// utilidades
// ---------------------------------------------------------
function toast(msg, erro = false) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.toggle('erro', erro);
  el.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), erro ? 4200 : 2600);
}
const pad = (n) => String(n).padStart(2, '0');
function dataLocalISO(d = new Date()) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
function parseISO(s) { const [a, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(a, m - 1, d); }
const dm = (s) => s ? `${String(s).slice(8, 10)}/${String(s).slice(5, 7)}` : '';
const diasAte = (s) => Math.round((parseISO(s) - parseISO(S.perfil?.hoje || dataLocalISO())) / 86400000);
const DIA_SEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const MES = (d, tipo = 'long') => d.toLocaleDateString('pt-BR', { month: tipo });
const plural = (n, s, p) => `${n} ${n === 1 ? s : (p || s + 's')}`;
function primeiroNome(nome) {
  const p = String(nome || '').trim().split(/\s+/)[0] || '';
  return p.charAt(0).toUpperCase() + p.slice(1).toLowerCase();
}
function iniciais(nome) {
  const p = String(nome || '').trim().split(/\s+/).filter((x) => x.length > 2 || /^[A-Z]/i.test(x));
  return ((p[0]?.[0] || '') + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase() || '··';
}
function uuid() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
function maskCPF(v) {
  const d = v.replace(/\D/g, '').slice(0, 11);
  return d.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})\.(\d{3})(\d)/, '$1.$2.$3').replace(/(\d{3})\.(\d{3})\.(\d{3})(\d)/, '$1.$2.$3-$4');
}
function cpfValido(c) {
  c = c.replace(/\D/g, '');
  if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false;
  for (const t of [9, 10]) {
    let s = 0;
    for (let i = 0; i < t; i++) s += Number(c[i]) * (t + 1 - i);
    if (((s * 10) % 11) % 10 !== Number(c[t])) return false;
  }
  return true;
}
function imgHTML(p, cls = 'prod-img') {
  return p?.imagem_url
    ? `<img class="${cls}" src="${esc(p.imagem_url)}" alt="" loading="lazy" onerror="this.outerHTML='<div class=&quot;${cls}&quot;>🍱</div>'">`
    : `<div class="${cls}">🍱</div>`;
}

// ---------------------------------------------------------
// banco (sempre via funções portal_*)
// ---------------------------------------------------------
async function rpc(fn, args = {}) {
  const { data, error } = await supabaseClient.rpc(fn, { p_token: S.token, ...args });
  if (error) {
    if (/sessao_expirada/.test(error.message || '')) {
      encerrarSessao();
      throw new Error('Sua sessão expirou. Entre de novo.');
    }
    if (semInternet(error)) throw new Error('Sem internet. Conecte e tente de novo.');
    throw new Error(error.message || 'Não foi possível falar com a loja. Tente de novo.');
  }
  return data;
}

async function carregarTudo(silencioso = false) {
  const [perfil, produtos, pedidos] = await Promise.all([
    rpc('portal_perfil'), rpc('portal_cardapio'), rpc('portal_historico'),
  ]);
  S.perfil = perfil; S.produtos = produtos || []; S.pedidos = pedidos || [];
  S.ultimoLoad = Date.now(); S.offline = false;
  lerCarrinho();
  renderTudo();
  if (!silencioso) mostrarApp();
  salvarCache();
  conferirAvisos();
  iniciarPush();
  conferirAvaliacao();
  if (typeof credCarregar === 'function') credCarregar().catch(() => {});
}
async function recarregarConta() {
  const [perfil, pedidos, produtos] = await Promise.all([rpc('portal_perfil'), rpc('portal_historico'), rpc('portal_cardapio')]);
  S.perfil = perfil; S.pedidos = pedidos || []; S.ultimoLoad = Date.now();
  // estoque mudou (alguém comprou a última, a loja marcou "acabou"): redesenha o cardápio
  const assinatura = (l) => (l || []).map((p) => `${p.id}:${p.restam}:${p.preco}`).join('|');
  const mudou = assinatura(produtos) !== assinatura(S.produtos);
  S.produtos = produtos || [];
  if (mudou) { ajustarCarrinhoAoEstoque(); renderChips(); renderProdutos(); atualizarCarrinho(); }
  renderTopo(); renderRepetir(); renderPedidos(); renderConta();
  salvarCache();
  conferirAvisos();
  if (typeof credCarregar === 'function') credCarregar().catch(() => {});
}

// cópia do último carregamento: abre o app mesmo sem internet
const K_CACHE = 'portal_cache';
function salvarCache() {
  try { localStorage.setItem(K_CACHE, JSON.stringify({ perfil: S.perfil, produtos: S.produtos, pedidos: S.pedidos, em: Date.now() })); }
  catch { /* sem espaço: segue sem cópia */ }
}
function abrirDoCache() {
  try {
    const c = JSON.parse(localStorage.getItem(K_CACHE) || 'null');
    if (!c?.perfil) return false;
    S.perfil = c.perfil; S.produtos = c.produtos || []; S.pedidos = c.pedidos || []; S.offline = true;
    lerCarrinho(); renderTudo(); mostrarApp(); atualizarOffline();
    return true;
  } catch { return false; }
}
const semInternet = (err) => !navigator.onLine || /failed to fetch|networkerror|load failed|network request|sem internet/i.test(String(err?.message || err));

// ---------------------------------------------------------
// LOGIN
// ---------------------------------------------------------
function mostrarLogin() {
  $('app').classList.add('hidden');
  $('telaLogin').classList.remove('hidden');
  voltarDoPin();
  const mat = localStorage.getItem(K_MAT);
  if (mat) { $('loginMatricula').value = mat; setTimeout(() => $('loginCpf').focus(), 50); }
  esconderLoader();
}
function mostrarApp() {
  $('telaLogin').classList.add('hidden');
  $('app').classList.remove('hidden');
  esconderLoader();
}
function esconderLoader() { $('loader').classList.add('out'); }

// um campo só: CPF (11 números) ou senha (a provisória do painel, ou a que o cliente criou)
const temLetra = (v) => /[A-Za-z]/.test(v);
const pareceCPF = (v) => !temLetra(v) && v.replace(/\D/g, '').length === 11;

async function entrar(e) {
  e.preventDefault();
  const mat = $('loginMatricula').value.trim();
  const cpf = $('loginCpf').value;
  const erro = (m) => {
    $('loginErro').textContent = m;
    const card = $('formLogin'); card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
  };
  if (!mat) return erro('Digite sua matrícula.');
  if (cpf.trim().length < 4) return erro('Digite o seu CPF ou a sua senha.');
  if (pareceCPF(cpf) && !cpfValido(cpf)) return erro('Confira o CPF: tem algum número errado.');

  const btn = $('btnEntrar');
  btn.disabled = true; btn.querySelector('span').textContent = 'Entrando…';
  $('loginErro').textContent = '';
  try {
    const { data, error } = await supabaseClient.rpc('portal_login', { p_matricula: mat, p_cpf: cpf });
    if (error) throw error;
    S.login = { mat, cpf };
    if (data?.pedir_pin) return mostrarPassoPin('entrar');
    if (!data?.ok) {
      erro(data?.erro + (data?.restam ? ` Restam ${plural(data.restam, 'tentativa')}.` : ''));
      return;
    }
    if (data.criar_pin) { S.login.token = data.token; S.login.trocarSenha = !!data.trocar_senha; return mostrarPassoPin('criar'); }
    await concluirLogin(data.token);
  } catch (err) {
    erro(err.message || 'Sem conexão. Tente de novo.');
  } finally {
    btn.disabled = false; btn.querySelector('span').textContent = 'Entrar';
  }
}

// ----- PIN (2º passo do login) -----
function pinFraco(pin, mat) {
  if (!/^\d{4,6}$/.test(pin)) return 'O PIN deve ter de 4 a 6 números.';
  if (/^(\d)\1+$/.test(pin)) return 'PIN fácil demais: não use números repetidos.';
  if ('01234567890'.includes(pin) || '09876543210'.includes(pin)) return 'PIN fácil demais: não use sequências como 1234.';
  if (String(mat || '').includes(pin)) return 'Não use números da sua matrícula no PIN.';
  return null;
}
function mostrarPassoPin(modo) {
  S.login.modo = modo;
  const criar = modo === 'criar';
  $('pinTitulo').textContent = criar ? 'Crie seu PIN' : 'Digite seu PIN';
  $('pinTexto').textContent = criar
    ? 'É o seu primeiro acesso. Crie um PIN para que só você consiga entrar, mesmo que alguém saiba seu CPF.'
    : 'O PIN que você criou no primeiro acesso.';
  $('pinLabel').textContent = criar ? 'Novo PIN' : 'PIN';
  $('pinConfirmaWrap').classList.toggle('hidden', !criar);
  const trocar = criar && S.login.trocarSenha;
  $('senhaNovaWrap').classList.toggle('hidden', !trocar);
  $('senhaNova').value = ''; $('senhaNova2').value = '';
  $('pinDicaUso').textContent = trocar ? 'Você vai usar o PIN junto com a sua senha nova para entrar' : 'Você vai usar o PIN junto com o CPF (ou a sua senha) para entrar';
  if (trocar) {
    $('pinTitulo').textContent = 'Crie sua senha e seu PIN';
    $('pinTexto').textContent = 'Você entrou com a senha provisória. Agora crie a sua senha (ela substitui a provisória) e um PIN de 4 a 6 números.';
  }
  $('pinDicas').classList.toggle('hidden', !criar);
  $('pinFoot').textContent = criar ? 'Guarde bem: ele vai ser pedido junto com o CPF.' : 'Esqueceu o PIN? Fale com a marmitaria para criar outro.';
  $('btnPin').querySelector('span').textContent = criar ? 'Criar PIN e entrar' : 'Entrar';
  $('pinValor').value = ''; $('pinConfirma').value = ''; $('pinErro').textContent = '';
  $('formLogin').classList.add('hidden');
  $('formPin').classList.remove('hidden');
  setTimeout(() => (trocar ? $('senhaNova') : $('pinValor')).focus(), 60);
}
function voltarDoPin() {
  S.login = null;
  $('formPin').classList.add('hidden');
  $('formLogin').classList.remove('hidden');
}
async function enviarPin(e) {
  e.preventDefault();
  if (!S.login) return voltarDoPin();
  const pin = $('pinValor').value.trim();
  const erro = (m) => {
    $('pinErro').textContent = m;
    const card = $('formPin'); card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
  };
  if (S.login.modo === 'criar') {
    if (S.login.trocarSenha) {
      const sn = $('senhaNova').value.trim();
      if (sn.length < 6) return erro('A senha precisa de pelo menos 6 caracteres.');
      if (sn !== $('senhaNova2').value.trim()) return erro('As duas senhas não são iguais.');
    }
    const fraco = pinFraco(pin, S.login.mat);
    if (fraco) return erro(fraco);
    if (pin !== $('pinConfirma').value.trim()) return erro('Os dois PINs não são iguais.');
  } else if (!/^\d{4,6}$/.test(pin)) return erro('Digite o seu PIN (4 a 6 números).');

  const btn = $('btnPin'), txt = btn.querySelector('span').textContent;
  btn.disabled = true; btn.querySelector('span').textContent = 'Entrando…';
  $('pinErro').textContent = '';
  try {
    if (S.login.modo === 'criar') {
      const args = { p_token: S.login.token, p_pin: pin };
      if (S.login.trocarSenha) args.p_senha = $('senhaNova').value.trim();
      const { data, error } = await supabaseClient.rpc('portal_definir_pin', args);
      if (error) {
        if (/sessao_expirada/.test(error.message || '')) {
          voltarDoPin(); $('loginErro').textContent = 'Demorou um pouco. Entre de novo com o CPF para criar o PIN.';
          return;
        }
        throw error;
      }
      if (!data?.ok) return erro(data?.erro || 'Não deu para criar o PIN.');
      const trocou = S.login.trocarSenha;
      if (trocou) $('loginCpf').value = '';
      await concluirLogin(S.login.token, trocou ? 'Senha e PIN criados! ' : 'PIN criado! ');
    } else {
      const { data, error } = await supabaseClient.rpc('portal_login', { p_matricula: S.login.mat, p_cpf: S.login.cpf, p_pin: pin });
      if (error) throw error;
      if (!data?.ok) {
        $('pinValor').value = '';
        return erro(data?.erro + (data?.restam ? ` Restam ${plural(data.restam, 'tentativa')}.` : ''));
      }
      await concluirLogin(data.token);
    }
  } catch (err) {
    erro(err.message || 'Sem conexão. Tente de novo.');
  } finally {
    btn.disabled = false; btn.querySelector('span').textContent = txt;
  }
}
async function concluirLogin(token, prefixo = '') {
  S.token = token;
  localStorage.setItem(K_TOKEN, token);
  if ($('loginLembrar').checked) localStorage.setItem(K_MAT, S.login.mat); else localStorage.removeItem(K_MAT);
  $('loginCpf').value = ''; $('pinValor').value = ''; $('pinConfirma').value = '';
  S.login = null;
  await carregarTudo();
  $('formPin').classList.add('hidden'); $('formLogin').classList.remove('hidden');
  toast(`${prefixo}Bem-vindo, ${primeiroNome(S.perfil.nome)}! 🍱`);
  voltarDoPagamento().catch(() => {});
}

// ----- trocar PIN (aba Conta) -----
function abrirTrocarPin() {
  ['pinAtual', 'pinNovo', 'pinNovo2'].forEach((id) => { $(id).value = ''; });
  $('trocarPinErro').textContent = '';
  abrirSheet('sheetPin');
  setTimeout(() => $('pinAtual').focus(), 250);
}
async function salvarPin(e) {
  e.preventDefault();
  const atual = $('pinAtual').value.trim(), novo = $('pinNovo').value.trim();
  const erro = (m) => { $('trocarPinErro').textContent = m; };
  if (!/^\d{4,6}$/.test(atual)) return erro('Digite o seu PIN atual.');
  const fraco = pinFraco(novo, S.perfil?.matricula);
  if (fraco) return erro(fraco);
  if (novo !== $('pinNovo2').value.trim()) return erro('Os dois PINs novos não são iguais.');
  if (novo === atual) return erro('O PIN novo é igual ao atual.');
  const btn = $('btnSalvarPin'); btn.disabled = true;
  try {
    const r = await rpc('portal_trocar_pin', { p_atual: atual, p_novo: novo });
    if (r?.ok) { fecharSheets(); toast('PIN trocado! 🔒'); return; }
    if (r?.restam == null && /bloquead/i.test(r?.erro || '')) { encerrarSessao(); toast(r.erro, true); return; }
    erro(r?.erro + (r?.restam ? ` Restam ${plural(r.restam, 'tentativa')}.` : ''));
  } catch (err) {
    erro(err.message);
  } finally {
    btn.disabled = false;
  }
}

function encerrarSessao() {
  S.token = null; S.perfil = null; S.carrinho = {}; S.avisos = [];
  if (typeof iniciarPush === 'function') iniciarPush.feito = false;
  localStorage.removeItem(K_TOKEN);
  localStorage.removeItem(K_CACHE);
  fecharSheets(true);
  $('cartBar').classList.add('hidden');
  mostrarLogin();
}
async function sair() {
  await desligarPush(true);   // este celular para de receber os avisos desta pessoa
  try { await supabaseClient.rpc('portal_sair', { p_token: S.token }); } catch { /* offline: sai mesmo assim */ }
  localStorage.removeItem(chaveCarrinho());
  encerrarSessao();
  toast('Você saiu. Até o próximo almoço! 👋');
}

// ---------------------------------------------------------
// RENDER — topo / quinzena
// ---------------------------------------------------------
function renderTudo() {
  document.querySelectorAll('[data-nome-loja]').forEach((el) => { el.textContent = S.perfil.loja.nome; });
  document.title = `${S.perfil.loja.nome} · Portal do Cliente`;
  renderTopo(); renderRepetir(); renderChips(); renderProdutos(); renderPedidos(); renderConta(); atualizarCarrinho();
}

function renderTopo() {
  const p = S.perfil, l = p.loja;
  const h = new Date().getHours();
  $('saudacao').textContent = h < 11 ? 'Bom dia! Já escolheu o almoço?' : h < 15 ? 'Hora do almoço 🤤' : h < 18 ? 'Boa tarde! Bateu a fome?' : 'Boa noite! Que tal um lanche?';
  $('nomeCliente').textContent = primeiroNome(p.nome);
  $('avatarIniciais').textContent = iniciais(p.nome);

  const aberto = num(p.saldo_aberto), venc = num(p.saldo_vencido), lim = p.limite == null ? null : num(p.limite);
  const q = p.quinzena;   // SQL antigo não manda: mostra como antes
  const d = diasAte(p.vencimento_hoje);
  $('qcLabel').textContent = q ? `Quinzena ${dm(q.inicio)} a ${dm(q.fecha)}` : 'Na sua quinzena';
  $('qcValor').textContent = BRL(q ? q.a_pagar : aberto);
  $('qcValorTxt').textContent = q ? (d <= 0 ? 'a pagar hoje, no fechamento' : `a pagar no fechamento, ${dm(q.fecha)}`) : '';
  const chip = $('qcChip');
  if (venc > 0) { chip.textContent = `${BRL(venc)} vencido`; chip.classList.add('late'); }
  else { chip.textContent = d <= 0 ? 'fecha hoje' : d === 1 ? 'fecha amanhã' : `fecha em ${d} dias`; chip.classList.remove('late'); }

  const uso = usoLimite();
  $('qcBarWrap').classList.toggle('hidden', !uso);
  if (uso) {
    $('qcBarWrap').classList.toggle('alto', uso.pct >= 80);
    requestAnimationFrame(() => { $('qcBar').style.width = Math.min(100, uso.pct) + '%'; });
  }
  const partes = [];
  if (q) partes.push(num(q.gasto) > 0 ? `Gastou ${BRL(q.gasto)} nesta quinzena` : 'Nada comprado nesta quinzena ainda');
  if (uso) partes.push(`livre ${BRL(uso.livre)} de ${BRL(lim)}`);
  else if (!q) partes.push(aberto === 0 ? 'Tudo em dia ✨ nada em aberto' : d <= 0 ? 'A quinzena fecha hoje' : `Fecha em ${dm(p.vencimento_hoje)} · ${plural(d, 'dia')}`);
  if (num(p.saldo_conferencia) > 0) partes.push(`${BRL(p.saldo_conferencia)} em conferência`);
  $('qcFoot').textContent = partes.join(' · ');
  if (!l.fiado_ativo) $('qcFoot').textContent = 'Compra na quinzena pausada pela loja';
  renderAlertaLimite();

  const aviso = $('avisoLoja');
  aviso.classList.toggle('hidden', !l.aviso);
  aviso.innerHTML = l.aviso ? `<span>📣</span><span>${esc(l.aviso)}</span>` : '';
  renderHorario();
}

// quanto do limite de fiado já foi usado (null = sem limite)
function usoLimite(extra = 0) {
  const p = S.perfil, lim = p?.limite == null ? null : num(p.limite);
  if (!lim || lim <= 0) return null;
  const livre = Math.max(0, num(p.disponivel) - extra);
  return { lim, livre, pct: Math.round(((lim - livre) / lim) * 100) };
}
// aviso a partir de 80% do limite: o cliente sabe antes de tentar e ser barrado
function renderAlertaLimite() {
  const el = $('alertaLimite'), uso = usoLimite(), l = S.perfil.loja;
  const mostrar = uso && uso.pct >= 80 && l.fiado_ativo;
  el.classList.toggle('hidden', !mostrar);
  if (!mostrar) return;
  const pagar = formasDisponiveis().pix;
  el.classList.toggle('cheio', uso.livre <= 0.009);
  el.innerHTML = uso.livre <= 0.009
    ? `<span>🚦</span><span><b>Seu limite da quinzena acabou.</b> ${pagar ? 'Pague o que está em aberto para liberar, ou peça pagando na hora.' : 'Ele libera quando a quinzena for paga.'}</span>`
    : `<span>⚠️</span><span><b>Você já usou ${uso.pct}% do limite.</b> Restam ${BRL(uso.livre)} até ${dm(S.perfil.vencimento_hoje)}.</span>`;
}

// ---------- folha "Sua quinzena": tudo que vai ser cobrado, sem surpresa ----------
function abrirQuinzena() {
  const p = S.perfil, q = p.quinzena;
  if (!q) return irTab('pedidos');
  const uso = usoLimite(), d = diasAte(q.fecha);
  const daQuinzena = S.pedidos.filter((x) => x.forma === 'quinzena' && x.data >= q.inicio && x.data <= q.fecha);
  const vencidos = S.pedidos.filter((x) => x.forma === 'quinzena' && saldoPedido(x) > 0 && !x.pix_informado && x.vencimento && x.vencimento < p.hoje);
  const aPagarIds = S.pedidos.filter((x) => x.forma === 'quinzena' && saldoPedido(x) > 0 && !x.pix_informado && x.vencimento && x.vencimento <= q.fecha);
  $('qzPeriodo').textContent = `${dm(q.inicio)} a ${dm(q.fecha)}`;
  $('qzValor').textContent = BRL(q.a_pagar);
  $('qzQuando').textContent = d <= 0 ? 'fecha hoje' : d === 1 ? 'fecha amanhã' : `fecha em ${d} dias (${DIA_SEM[parseISO(q.fecha).getDay()]}, ${dm(q.fecha)})`;
  $('qzLinhas').innerHTML = [
    ['Comprado nesta quinzena', `${BRL(q.gasto)} · ${plural(num(q.pedidos), 'pedido')}`],
    vencidos.length ? ['De quinzenas anteriores', `<b class="txt-vinho">${BRL(p.saldo_vencido)}</b>`] : null,
    num(p.saldo_conferencia) > 0 ? ['PIX em conferência', BRL(p.saldo_conferencia)] : null,
    num(p.loja.taxa_quinzena) > 0 ? ['Taxa por pedido', BRL(p.loja.taxa_quinzena)] : null,
    ['Limite', uso ? `${BRL(uso.livre)} livre de ${BRL(uso.lim)}` : 'sem limite'],
  ].filter(Boolean).map(([a, b]) => `<div class="det-linha"><span>${a}</span><span>${b}</span></div>`).join('');
  $('qzBarWrap').classList.toggle('hidden', !uso);
  if (uso) {
    $('qzBarWrap').classList.toggle('alto', uso.pct >= 80);
    $('qzBar').style.width = Math.min(100, uso.pct) + '%';
    $('qzBarTxt').textContent = `${uso.pct}% do limite usado`;
  }
  $('qzLista').innerHTML = daQuinzena.length ? daQuinzena.map((x) => {
    const dd = parseISO(x.data), st = statusPedido(x);
    return `<div class="qz-ped"><span class="qz-dia"><b>${dd.getDate()}</b>${DIA_SEM[dd.getDay()]}</span>
      <span class="qz-itens">${esc(x.itens.map((i) => `${num(i.quantidade)}× ${i.nome}`).join(', ') || 'Pedido')}</span>
      <span class="qz-dir"><b>${BRL(x.total)}</b><small class="pill ${st.cls}">${esc(st.txt)}</small></span></div>`;
  }).join('') : '<p class="muted qz-vazio">Nenhum pedido na quinzena ainda.</p>';
  const pode = formasDisponiveis().pix && aPagarIds.length > 0;
  $('btnQzPagar').classList.toggle('hidden', !pode);
  $('btnQzPagar').textContent = `Pagar ${BRL(aPagarIds.reduce((s, x) => s + saldoPedido(x), 0))} agora`;
  $('btnQzPagar').onclick = () => pagarPedidos(aPagarIds);
  abrirSheet('sheetQuinzena');
}

function renderHorario() {
  const l = S.perfil?.loja; if (!l) return;
  const el = $('avisoHorario');
  el.classList.remove('aviso-fechado', 'hidden');
  if (!l.pedidos_abertos) {
    el.classList.add('aviso-fechado');
    el.innerHTML = '<span>🔒</span><span>A loja não está recebendo pedidos agora.</span>';
    return;
  }
  if (!l.horario_limite) { el.classList.add('hidden'); return; }
  const [hh, mm] = l.horario_limite.split(':').map(Number);
  const agora = new Date(), lim = new Date(); lim.setHours(hh, mm, 0, 0);
  const min = Math.floor((lim - agora) / 60000);
  if (min < 0 || !l.aberta) {
    el.classList.add('aviso-fechado');
    el.innerHTML = `<span>⏰</span><span>Pedidos de hoje encerrados às ${l.horario_limite}. Volte amanhã!</span>`;
  } else {
    const falta = min >= 60 ? `${Math.floor(min / 60)}h${pad(min % 60)}` : `${min} min`;
    el.innerHTML = `<span>⏱️</span><span>Pedidos de hoje até <b>${l.horario_limite}</b> · faltam ${falta}</span>`;
  }
}
function lojaAceitaPedido() {
  const l = S.perfil?.loja; if (!l || !l.pedidos_abertos) return false;
  if (!l.horario_limite) return true;
  const [hh, mm] = l.horario_limite.split(':').map(Number);
  const lim = new Date(); lim.setHours(hh, mm, 59, 999);
  return l.aberta && new Date() <= lim;
}

// ---------------------------------------------------------
// RENDER — peça de novo
// ---------------------------------------------------------
function produtoPorId(id) { return S.produtos.find((p) => p.id === id); }
function sugestoesRepetir() {
  const vistos = new Set(), out = [];
  for (const ped of S.pedidos) {
    const itens = ped.itens.filter((i) => produtoPorId(i.produto_id));
    if (!itens.length) continue;
    const assinatura = itens.map((i) => `${i.produto_id}:${i.quantidade}`).sort().join('|');
    if (vistos.has(assinatura)) continue;
    vistos.add(assinatura); out.push(itens);
    if (out.length === 5) break;
  }
  return out;
}
function renderRepetir() {
  const sug = sugestoesRepetir();
  $('blocoRepetir').classList.toggle('hidden', !sug.length);
  $('listaRepetir').innerHTML = sug.map((itens, i) => {
    const total = itens.reduce((s, it) => s + num(produtoPorId(it.produto_id).preco) * num(it.quantidade), 0);
    const nome = itens.map((it) => `${num(it.quantidade)}× ${produtoPorId(it.produto_id).nome}`).join(' + ');
    return `<button class="repetir" data-repetir="${i}">
      <div class="repetir-imgs">${itens.slice(0, 4).map((it) => imgHTML(produtoPorId(it.produto_id), '')).join('')}</div>
      <div class="repetir-nome">${esc(nome)}</div>
      <div class="repetir-foot"><b>${BRL(total)}</b><span class="repetir-add">+ Adicionar</span></div>
    </button>`;
  }).join('');
  $('listaRepetir').querySelectorAll('[data-repetir]').forEach((b) => {
    b.onclick = () => adicionarVarios(sug[Number(b.dataset.repetir)]);
  });
}
function adicionarVarios(itens) {
  let n = 0; const faltou = [];
  itens.forEach((it) => {
    const pr = produtoPorId(it.produto_id);
    if (!pr) return;
    const r = restam(pr), atual = S.carrinho[it.produto_id] || 0;
    const nova = Math.min(50, r == null ? atual + num(it.quantidade) : Math.min(r, atual + num(it.quantidade)));
    if (nova <= atual) { faltou.push(pr.nome); return; }
    S.carrinho[it.produto_id] = nova;
    n++;
  });
  if (!n) return toast(faltou.length ? `Acabou por hoje: ${faltou.join(', ')}` : 'Esses itens não estão mais no cardápio', true);
  if (navigator.vibrate) navigator.vibrate(15);
  salvarCarrinho(); renderProdutos(); atualizarCarrinho(true);
  toast(faltou.length ? `Adicionado. Acabou por hoje: ${faltou.join(', ')}` : 'Adicionado ao carrinho ✓', !!faltou.length);
}

// ---------------------------------------------------------
// RENDER — cardápio
// ---------------------------------------------------------
const CAT_FAV = '__fav';
// prato principal primeiro; bebidas, sobremesas e extras depois (é a ordem em que a fome escolhe)
function pesoCategoria(c) {
  const n = normalizar(c);
  if (/bebida|refri|suco|agua|drink/.test(n)) return 3;
  if (/sobremesa|doce/.test(n)) return 2;
  if (/extra|adicional|acompanha/.test(n)) return 1;
  return 0;
}
function categorias() {
  return [...new Set(S.produtos.map((p) => p.categoria || 'Cardápio'))]
    .sort((a, b) => pesoCategoria(a) - pesoCategoria(b) || a.localeCompare(b));
}
function renderChips() {
  const cats = categorias();
  const temFav = S.produtos.some((p) => num(p.meus_pedidos) > 0);
  const chips = [['todas', 'Tudo'], ...(temFav ? [[CAT_FAV, '⭐ Seus favoritos']] : []), ...(cats.length > 1 ? cats.map((c) => [c, c]) : [])];
  $('chipsCategorias').innerHTML = chips.map(([v, t]) =>
    `<button class="chip ${S.cat === v ? 'active' : ''}" data-cat="${esc(v)}" role="tab">${esc(t)}</button>`).join('');
  $('chipsCategorias').querySelectorAll('[data-cat]').forEach((b) => {
    b.onclick = () => { S.cat = b.dataset.cat; renderChips(); renderProdutos(); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); };
  });
}
function normalizar(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }

function renderProdutos() {
  const q = normalizar(S.busca);
  let lista = S.produtos.filter((p) => !q || normalizar(`${p.nome} ${p.descricao || ''} ${p.categoria || ''}`).includes(q));
  const favIds = new Set([...S.produtos].filter((p) => num(p.meus_pedidos) > 0)
    .sort((a, b) => num(b.meus_pedidos) - num(a.meus_pedidos)).slice(0, 3).map((p) => p.id));
  const popIds = new Set([...S.produtos].filter((p) => num(p.popular) > 0)
    .sort((a, b) => num(b.popular) - num(a.popular)).slice(0, 3).map((p) => p.id));

  if (S.cat === CAT_FAV) lista = lista.filter((p) => num(p.meus_pedidos) > 0).sort((a, b) => num(b.meus_pedidos) - num(a.meus_pedidos));
  else if (S.cat !== 'todas') lista = lista.filter((p) => (p.categoria || 'Cardápio') === S.cat);

  $('semProdutos').classList.toggle('hidden', lista.length > 0);
  const card = (p) => `
    <article class="prod ${S.carrinho[p.id] ? 'no-carrinho' : ''} ${esgotado(p) ? 'esgotado' : ''}" data-prod="${p.id}">
      <div class="prod-foto">
        ${imgHTML(p)}
        ${esgotado(p) ? '<span class="selo selo-esgotado">Acabou hoje</span>'
          : popIds.has(p.id) ? '<span class="selo selo-pop">🔥 Mais pedido</span>' : favIds.has(p.id) ? '<span class="selo selo-fav">❤️ Você ama</span>' : ''}
      </div>
      <div class="prod-info">
        <h3 class="prod-nome">${esc(p.nome)}</h3>
        ${p.descricao ? `<p class="prod-desc">${esc(p.descricao)}</p>` : ''}
        ${estoqueHTML(p)}
        ${provaHTML(p)}
        <div class="prod-foot">
          ${precoHTML(p.preco)}
          <div data-ctl="${p.id}">${controleHTML(p.id)}</div>
        </div>
      </div>
    </article>`;

  // o campeão de vendas do mês, em destaque (só se ele realmente vende e ainda tem hoje)
  const top = [...S.produtos].filter((p) => !esgotado(p)).sort((a, b) => num(b.popular) - num(a.popular))[0];
  const destaque = S.cat === 'todas' && !q && top && num(top.popular) >= 3 ? `
    <article class="destaque" data-prod="${top.id}">
      ${imgHTML(top, 'destaque-img')}
      <div class="destaque-info">
        <span class="destaque-kicker">🔥 O queridinho do mês</span>
        <h2>${esc(top.nome)}</h2>
        <p>${plural(num(top.popular), 'pedido')} nos últimos 30 dias${aprovado(top) ? ` · 👍 ${top.aprovacao}% aprovam` : ''}</p>
        ${estoqueHTML(top)}
        <div class="destaque-foot">${precoHTML(top.preco, true)}<div data-ctl="${top.id}">${controleHTML(top.id)}</div></div>
      </div>
    </article>` : '';

  if (S.cat === 'todas' && !q && categorias().length > 1) {
    const grupos = {};
    lista.sort((a, b) => Number(esgotado(a)) - Number(esgotado(b)))
      .forEach((p) => { (grupos[p.categoria || 'Cardápio'] = grupos[p.categoria || 'Cardápio'] || []).push(p); });
    $('listaProdutos').innerHTML = destaque + Object.entries(grupos)
      .sort(([a], [b]) => pesoCategoria(a) - pesoCategoria(b) || a.localeCompare(b)).map(([c, ps]) =>
      `<h2 class="cat-titulo">${esc(c)}</h2><div class="grid">${ps.map(card).join('')}</div>`).join('');
  } else {
    $('listaProdutos').innerHTML = destaque + `<div class="grid">${lista.map(card).join('')}</div>`;
  }
  ligarControles($('listaProdutos'));
}

// estoque do dia: só aparece quando é verdade (a loja definiu quantas saem por dia)
const restam = (p) => (p?.restam == null ? null : num(p.restam));
const esgotado = (p) => restam(p) === 0;
function estoqueHTML(p) {
  const r = restam(p);
  if (r == null || r > 5) return '';
  if (r === 0) return '<p class="prod-estoque zero">Esgotou por hoje. Amanhã tem mais!</p>';
  return `<p class="prod-estoque">⏳ ${r === 1 ? 'Resta só 1 hoje!' : `Últimas ${r} de hoje`}</p>`;
}
// aprovação dos clientes (👍/👎 depois do almoço), só com 5 votos ou mais
const aprovado = (p) => num(p?.votos) >= 5 && p.aprovacao != null && num(p.aprovacao) >= 60;
function provaHTML(p) {
  const pop = num(p.popular) >= 3 ? `🔥 ${plural(num(p.popular), 'pedido')} no mês` : '';
  const apr = aprovado(p) ? `👍 ${p.aprovacao}% aprovam` : '';
  return pop || apr ? `<p class="prod-prova">${[apr, pop].filter(Boolean).join(' · ')}</p>` : '';
}
// tira da sacola o que acabou e baixa o que passou do que resta
function ajustarCarrinhoAoEstoque() {
  const mudou = [];
  Object.keys(S.carrinho).forEach((id) => {
    const p = produtoPorId(id), r = restam(p);
    if (!p) { delete S.carrinho[id]; return; }
    if (r != null && S.carrinho[id] > r) {
      mudou.push(p.nome);
      if (r > 0) S.carrinho[id] = r; else delete S.carrinho[id];
    }
  });
  if (mudou.length) { salvarCarrinho(); toast(`Estoque de hoje mudou: ajustamos ${mudou.join(', ')} na sacola`, true); }
}

// preço com "R$" pequeno e centavos sobrescritos: lê mais rápido e parece menor
function precoHTML(v, grande = false) {
  const [r, c] = num(v).toFixed(2).split('.');
  return `<span class="preco ${grande ? 'preco-g' : ''}"><small>R$</small>${Number(r).toLocaleString('pt-BR')}<sup>,${c}</sup></span>`;
}

function controleHTML(id, pequeno = false) {
  const q = S.carrinho[id] || 0;
  const r = restam(produtoPorId(id));
  if (!q && r === 0) return '<span class="add add-off" aria-label="Esgotado">✕</span>';
  if (!q) return `<button class="add" data-mais="${id}" aria-label="Adicionar"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></button>`;
  return `<div class="stepper ${pequeno ? 'stepper-sm' : ''}">
    <button data-menos="${id}" aria-label="Tirar um">${q === 1 && !pequeno ? '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>' : '−'}</button>
    <span>${q}</span>
    <button data-mais="${id}" aria-label="Mais um" ${r != null && q >= r ? 'disabled' : ''}>+</button></div>`;
}
function ligarControles(raiz) {
  raiz.querySelectorAll('[data-mais]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); voarParaSacola(b); mudarQtd(b.dataset.mais, 1); }; });
  raiz.querySelectorAll('[data-menos]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); mudarQtd(b.dataset.menos, -1); }; });
}
function voarParaSacola(origem) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = origem.getBoundingClientRect();
  const el = document.createElement('span');
  el.className = 'voa'; el.textContent = '+1';
  el.style.left = `${r.left + r.width / 2}px`; el.style.top = `${r.top}px`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 700);
}
function mudarQtd(id, delta) {
  const r = restam(produtoPorId(id));
  if (delta > 0 && r != null && (S.carrinho[id] || 0) + delta > r) {
    return toast(r === 0 ? 'Esse acabou por hoje 😕' : `Só ${r === 1 ? 'resta 1' : `restam ${r}`} hoje`, true);
  }
  const nova = Math.max(0, Math.min(50, (S.carrinho[id] || 0) + delta));
  if (nova) S.carrinho[id] = nova; else delete S.carrinho[id];
  if (navigator.vibrate) navigator.vibrate(8);
  salvarCarrinho();
  document.querySelectorAll(`[data-ctl="${id}"]`).forEach((el) => { el.innerHTML = controleHTML(id); ligarControles(el); });
  document.querySelectorAll(`[data-prod="${id}"]`).forEach((el) => el.classList.toggle('no-carrinho', nova > 0));
  atualizarCarrinho(delta > 0);
  if ($('sheetCarrinho').classList.contains('open')) {
    if (!qtdCarrinho()) fecharSheets(); else renderCheckout();
  }
}

// ---------------------------------------------------------
// CARRINHO
// ---------------------------------------------------------
function chaveCarrinho() { return `portal_cart_${S.perfil?.matricula || ''}`; }
function lerCarrinho() {
  try { S.carrinho = JSON.parse(localStorage.getItem(chaveCarrinho()) || '{}'); } catch { S.carrinho = {}; }
  Object.keys(S.carrinho).forEach((id) => { if (!produtoPorId(id) || !(S.carrinho[id] > 0)) delete S.carrinho[id]; });
  ajustarCarrinhoAoEstoque();
}
function salvarCarrinho() { try { localStorage.setItem(chaveCarrinho(), JSON.stringify(S.carrinho)); } catch { /* sem storage */ } }
const qtdCarrinho = () => Object.values(S.carrinho).reduce((s, q) => s + q, 0);
const totalItens = () => Object.entries(S.carrinho).reduce((s, [id, q]) => s + num(produtoPorId(id)?.preco) * q, 0);
const taxaAtual = () => (S.forma === 'quinzena' ? num(S.perfil.loja.taxa_quinzena) : 0);

function atualizarCarrinho(bump = false) {
  const n = qtdCarrinho(), bar = $('cartBar');
  const naAbaCardapio = !$('tab-cardapio').classList.contains('hidden');
  bar.classList.toggle('hidden', !n || !naAbaCardapio);
  $('cartQtd').textContent = n;
  $('cartTotal').textContent = BRL(totalItens());
  if (bump && n) { bar.classList.remove('bump'); void bar.offsetWidth; bar.classList.add('bump'); }
}

function formasDisponiveis() {
  const p = S.perfil, l = p.loja;
  const quinzena = l.fiado_ativo && !(l.bloquear_fiado_atrasado && num(p.saldo_vencido) > 0);
  return { quinzena, pix: !!l.chave_pix || !!l.pagamento_online };
}
// com a InfinitePay ligada, "PIX" vira pagamento online (PIX ou cartão, confirmado sozinho)
const pagaOnline = () => !!S.perfil?.loja?.pagamento_online;
function abrirCarrinho() {
  if (!qtdCarrinho()) return;
  const disp = formasDisponiveis();
  const salva = localStorage.getItem(K_FORMA);
  if (!S.forma || !disp[S.forma]) S.forma = disp[salva] ? salva : disp.quinzena ? 'quinzena' : disp.pix ? 'pix' : null;
  S.chave = S.chave || uuid();
  renderCheckout();
  abrirSheet('sheetCarrinho');
}
function renderCheckout() {
  const p = S.perfil, l = p.loja, disp = formasDisponiveis();
  $('carrinhoItens').innerHTML = Object.entries(S.carrinho).map(([id, q]) => {
    const pr = produtoPorId(id);
    return `<div class="c-item">${imgHTML(pr)}
      <div class="c-info"><div class="c-nome">${esc(pr.nome)}</div><div class="c-preco">${BRL(pr.preco)} · <b>${BRL(num(pr.preco) * q)}</b></div></div>
      <div data-ctl="${id}">${controleHTML(id, true)}</div></div>`;
  }).join('');
  $('carrinhoItens').querySelectorAll('[data-ctl]').forEach((el) => {
    el.innerHTML = controleHTML(el.dataset.ctl, true); ligarControles(el);
  });
  renderUpsell();

  // opções de pagamento
  const taxa = num(l.taxa_quinzena);
  $('pagQuinzenaInfo').textContent = !l.fiado_ativo ? 'pausado pela loja'
    : !disp.quinzena ? 'quite a quinzena vencida para liberar'
      : `paga até ${dm(p.vencimento_hoje)}${taxa ? ` · taxa ${BRL(taxa)}` : ''}`;
  $('pagPixTitulo').textContent = pagaOnline() ? 'Pagar agora' : 'PIX agora';
  $('pagPixInfo').textContent = !disp.pix ? 'indisponível no momento'
    : pagaOnline() ? 'PIX ou cartão · confirma na hora, sem comprovante' : 'QR code na hora, sem taxa';
  document.querySelectorAll('.pag-opt').forEach((b) => {
    b.disabled = !disp[b.dataset.forma];
    b.classList.toggle('active', b.dataset.forma === S.forma);
    b.setAttribute('aria-checked', b.dataset.forma === S.forma);
  });

  const itens = totalItens(), tx = taxaAtual(), total = itens + tx;
  $('resItens').textContent = BRL(itens);
  $('resTaxaRow').classList.toggle('hidden', !tx);
  $('resTaxa').textContent = BRL(tx);
  $('resTotal').textContent = BRL(total);

  // alertas / botão
  let alerta = '', info = '';
  if (S.forma === 'quinzena' && p.disponivel != null && total > num(p.disponivel)) {
    alerta = `Passa do seu limite. Disponível na quinzena: ${BRL(p.disponivel)}.${disp.pix ? ' Que tal pagar agora?' : ''}`;
  } else if (S.forma === 'quinzena') {
    const depois = usoLimite(total);
    if (depois && depois.pct >= 80) info = `Com este pedido você chega a ${depois.pct}% do limite (sobram ${BRL(depois.livre)} até ${dm(p.vencimento_hoje)}).`;
  }
  const faltando = Object.entries(S.carrinho).filter(([id, q]) => restam(produtoPorId(id)) != null && q > restam(produtoPorId(id)));
  if (faltando.length) alerta = `Estoque de hoje: ${faltando.map(([id]) => `${produtoPorId(id).nome} (${restam(produtoPorId(id)) ? `restam ${restam(produtoPorId(id))}` : 'acabou'})`).join(', ')}.`;
  $('pagAlerta').textContent = alerta;
  $('pagAlerta').classList.toggle('hidden', !alerta);
  $('pagInfo').textContent = info;
  $('pagInfo').classList.toggle('hidden', !info || !!alerta);

  const btn = $('btnConfirmar');
  const aberta = lojaAceitaPedido();
  btn.disabled = !S.forma || !!alerta || !aberta || S.enviando;
  btn.textContent = !aberta ? 'Loja fechada para pedidos'
    : S.enviando ? 'Enviando…'
      : !S.forma ? 'Escolha como pagar'
        : S.forma === 'pix' ? (pagaOnline() ? `Pedir e pagar ${BRL(total)}` : `Pagar ${BRL(total)} no PIX`) : `Pedir na quinzena · ${BRL(total)}`;
}

// "Pra acompanhar": itens de outra categoria (bebida, sobremesa…) que o cliente ainda não pôs na sacola
function renderUpsell() {
  const naSacola = new Set(Object.keys(S.carrinho));
  const catsSacola = new Set([...naSacola].map((id) => produtoPorId(id)?.categoria || ''));
  let sug = S.produtos.filter((p) => !naSacola.has(p.id) && !esgotado(p));
  const deOutraCat = sug.filter((p) => !catsSacola.has(p.categoria || ''));
  if (deOutraCat.length) sug = deOutraCat;
  sug = sug.sort((a, b) => num(b.meus_pedidos) - num(a.meus_pedidos) || num(b.popular) - num(a.popular) || num(a.preco) - num(b.preco)).slice(0, 6);
  $('upsell').classList.toggle('hidden', !sug.length);
  $('upsellLista').innerHTML = sug.map((p) => `
    <button class="up" data-up="${p.id}" type="button">
      ${imgHTML(p, 'up-img')}
      <span class="up-nome">${esc(p.nome)}</span>
      <span class="up-foot"><b>${BRL(p.preco)}</b><i>+</i></span>
    </button>`).join('');
  $('upsellLista').querySelectorAll('[data-up]').forEach((b) => {
    b.onclick = () => { voarParaSacola(b); mudarQtd(b.dataset.up, 1); toast(`${produtoPorId(b.dataset.up)?.nome} na sacola 😋`); };
  });
}

async function confirmarPedido() {
  if (S.enviando) return;
  S.enviando = true; renderCheckout();
  const itensPedido = Object.entries(S.carrinho).map(([id, q]) => ({ produto: produtoPorId(id), quantidade: q }));
  const obsDigitada = $('obsPedido').value.trim();
  try {
    const r = await rpc('portal_fazer_pedido', {
      p_itens: itensPedido.map((i) => ({ produto_id: i.produto.id, quantidade: i.quantidade })),
      p_forma: S.forma === 'pix' && pagaOnline() ? 'online' : S.forma,
      p_obs: obsDigitada || null,
      p_chave: S.chave,
    });
    localStorage.setItem(K_FORMA, S.forma);
    const usoDepois = r.forma === 'quinzena' ? usoLimite(num(r.valor_total)) : null;   // antes de recarregar o saldo
    S.carrinho = {}; S.chave = null; salvarCarrinho();
    $('obsPedido').value = '';
    renderProdutos(); atualizarCarrinho();
    fecharSheets(true);
    recarregarConta().catch(() => {});

    const resumo = { itens: itensPedido, total: num(r.valor_total), forma: r.forma, vencimento: r.vencimento,
      pedidoId: r.pedido_id, obs: obsDigitada, quando: new Date(), uso: usoDepois };
    if (r.forma === 'online') {
      resumo.forma = 'pix';
      await irParaPagamento([r.pedido_id], resumo);
    } else if (r.forma === 'pix') {
      abrirPix({ valor: num(r.valor_total), pedidos: [r.pedido_id], txid: 'PED' + r.pedido_id.replace(/-/g, '').slice(0, 12), resumo });
    } else {
      mostrarSucesso(resumo);
    }
  } catch (err) {
    toast(err.message, true);
    if (/limite|card[aá]pio|vencida|estoque/i.test(err.message)) recarregarConta().then(renderCheckout).catch(() => {});
  } finally {
    S.enviando = false;
    if ($('sheetCarrinho').classList.contains('open')) renderCheckout();
  }
}

// ---------------------------------------------------------
// PIX (BR Code / "copia e cola" padrão do Banco Central)
// ---------------------------------------------------------
function crc16(str) {
  let crc = 0xFFFF;
  for (const byte of new TextEncoder().encode(str)) {
    crc ^= byte << 8;
    for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}
function normalizarChavePix(k) {
  k = String(k || '').trim();
  if (k.includes('@')) return k.toLowerCase();
  if (k.startsWith('+')) return '+' + k.replace(/\D/g, '');
  if (/^\(?\d{2}\)?\s*9?\d{4}-?\d{4}$/.test(k) && /[()\s-]/.test(k)) return '+55' + k.replace(/\D/g, '');  // (92) 99999-9999
  if (/^[\d.\-/]+$/.test(k)) return k.replace(/\D/g, '');  // CPF/CNPJ com pontuação
  return k;  // chave aleatória
}
function pixPayload({ chave, nome, cidade, valor, txid }) {
  const f = (id, v) => id + String(v.length).padStart(2, '0') + v;
  const limpa = (s, max) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Za-z0-9 ]/g, '').toUpperCase().trim().slice(0, max);
  const conta = f('00', 'br.gov.bcb.pix') + f('01', normalizarChavePix(chave));
  let p = f('00', '01') + f('26', conta) + f('52', '0000') + f('53', '986')
    + (valor > 0 ? f('54', valor.toFixed(2)) : '') + f('58', 'BR')
    + f('59', limpa(nome, 25) || 'RECEBEDOR') + f('60', limpa(cidade, 15) || 'BRASIL')
    + f('62', f('05', String(txid || '***').replace(/[^A-Za-z0-9]/g, '').slice(0, 25) || '***'));
  p += '6304';
  return p + crc16(p);
}

function abrirPix(ctx) {
  const l = S.perfil.loja;
  if (!l.chave_pix) return toast('PIX indisponível no momento', true);
  S.pix = ctx;
  const codigo = pixPayload({ chave: l.chave_pix, nome: l.nome_recebedor || l.nome, cidade: l.cidade, valor: ctx.valor, txid: ctx.txid });
  ctx.codigo = codigo;
  $('pixValor').textContent = BRL(ctx.valor);
  $('pixPara').textContent = `para ${l.nome_recebedor || l.nome}`;
  $('pixCodigo').textContent = codigo;
  try {
    const qr = qrcode(0, 'M'); qr.addData(codigo); qr.make();
    $('pixQr').innerHTML = qr.createSvgTag({ cellSize: 6, margin: 0, scalable: true });
  } catch { $('pixQr').innerHTML = '<p class="muted">Use o código abaixo</p>'; }
  const w = whatsLink(`Oi! Segue o comprovante do PIX de ${BRL(ctx.valor)} — matrícula ${S.perfil.matricula} (${S.perfil.nome}).`);
  $('btnComprovante').classList.toggle('hidden', !w);
  if (w) $('btnComprovante').href = w;
  $('btnJaPaguei').disabled = false;
  abrirSheet('sheetPix');
}
async function copiarPix() {
  const t = S.pix?.codigo; if (!t) return;
  try { await navigator.clipboard.writeText(t); }
  catch {
    const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select();
    document.execCommand('copy'); ta.remove();
  }
  $('btnCopiarPix').textContent = 'Copiado ✓';
  setTimeout(() => { $('btnCopiarPix').textContent = 'Copiar código'; }, 2200);
}
async function jaPaguei() {
  const ctx = S.pix; if (!ctx) return;
  if (ctx.credParcelas && typeof credJaPaguei === 'function') return credJaPaguei(ctx);
  $('btnJaPaguei').disabled = true;
  try {
    await rpc('portal_informar_pix', { p_pedidos: ctx.pedidos });
    ctx.pago = true;
    fecharSheets(true);
    recarregarConta().catch(() => {});
    mostrarSucesso(ctx.resumo || { pixQuitacao: true, total: ctx.valor, pedidos: ctx.pedidos }, true);
  } catch (err) {
    toast(err.message, true); $('btnJaPaguei').disabled = false;
  }
}
// a mensagem que o cliente manda para o seu WhatsApp
const metodoTxt = (m) => (/pix/i.test(m || '') ? 'PIX' : /cred|deb|card|cart/i.test(m || '') ? 'cartão' : 'PIX/cartão');
function mensagemPedido(r, pixInformado, pixPendente, online) {
  const p = S.perfil, d = r.quando || new Date();
  const cod = r.pedidoId ? '#' + r.pedidoId.replace(/-/g, '').slice(0, 6).toUpperCase() : '';
  const linhas = [
    `🍱 *NOVO PEDIDO ${cod}*`,
    `👤 ${p.nome} · matrícula ${p.matricula}`,
    `🕐 ${DIA_SEM[d.getDay()]}, ${d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} às ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`,
    '',
    ...r.itens.map((i) => `▪️ ${i.quantidade}× ${i.produto.nome} — ${BRL(num(i.produto.preco) * i.quantidade)}`),
  ];
  const soItens = r.itens.reduce((s, i) => s + num(i.produto.preco) * i.quantidade, 0);
  const taxa = Math.round((r.total - soItens) * 100) / 100;
  if (taxa > 0) linhas.push(`▫️ Taxa da quinzena — ${BRL(taxa)}`);
  linhas.push('', `💰 *Total: ${BRL(r.total)}*`);
  linhas.push(r.forma === 'pix'
    ? (online ? `💳 Pagamento: *pago online* ✅ (${metodoTxt(online)}, confirmado pela InfinitePay)`
      : pixInformado ? '💠 Pagamento: *PIX pago* ✅ (mando o comprovante)' : pixPendente ? '💠 Pagamento: vou pagar pelo portal' : '💠 Pagamento: PIX')
    : `🗓️ Pagamento: *na quinzena*${r.vencimento ? ` (fecha ${dm(r.vencimento)})` : ''}`);
  if (r.obs) linhas.push(`📝 Obs: ${r.obs}`);
  linhas.push('', 'Pedido feito pelo portal 📱');
  return linhas.join('\n');
}
function mensagemQuitacao(r) {
  if (r.online) {
    return [`💳 *Pagamento online confirmado* — ${BRL(r.total)}`, `👤 ${S.perfil.nome} · matrícula ${S.perfil.matricula}`,
      `Paguei ${plural((r.pedidos || []).length || 1, 'pedido')} pelo portal (${metodoTxt(r.metodo)}, InfinitePay). Já aparece como pago ✅`].join('\n');
  }
  return [`💠 *PIX enviado* — ${BRL(r.total)}`, `👤 ${S.perfil.nome} · matrícula ${S.perfil.matricula}`,
    `Paguei ${plural((r.pedidos || []).length || 1, 'pedido')} em aberto pelo portal. Segue o comprovante 👇`].join('\n');
}
let zapTimer = null;
function prepararZap(link, auto) {
  clearInterval(zapTimer);
  const box = $('zapBox');
  box.classList.toggle('hidden', !link);
  if (!link) return;
  $('btnZap').href = link;
  $('btnZap').onclick = () => { clearInterval(zapTimer); $('zapConta').textContent = 'Depois de enviar, é só voltar aqui 😉'; };
  if (!auto) { $('btnZapTxt').textContent = 'Mandar comprovante no WhatsApp'; $('zapConta').textContent = ''; return; }
  $('btnZapTxt').textContent = 'Enviar pedido no WhatsApp';
  let n = 3;
  const tic = () => {
    $('zapConta').innerHTML = `Abrindo o WhatsApp em <b>${n}</b>… <button type="button" class="zap-parar" id="zapParar">não enviar agora</button>`;
    $('zapParar').onclick = () => { clearInterval(zapTimer); $('zapConta').textContent = 'Toque no botão verde quando quiser enviar.'; };
  };
  tic();
  zapTimer = setInterval(() => {
    n -= 1;
    if (n > 0) return tic();
    clearInterval(zapTimer);
    $('zapConta').textContent = 'Depois de enviar, é só voltar aqui 😉';
    location.href = link;   // abre o app do WhatsApp com a mensagem pronta
  }, 1000);
}

function whatsLink(texto) {
  let w = String(S.perfil?.loja?.whatsapp || '').replace(/\D/g, '');
  if (!w) return null;
  if (w.length <= 11) w = '55' + w;
  return `https://wa.me/${w}?text=${encodeURIComponent(texto)}`;
}

// ---------------------------------------------------------
// SUCESSO
// ---------------------------------------------------------
function mostrarSucesso(r, pixInformado = false, pixPendente = false, online = null) {
  const tela = $('telaSucesso');
  if (r.pixQuitacao) prepararZap(whatsLink(mensagemQuitacao(r)), false);
  else prepararZap(whatsLink(mensagemPedido(r, pixInformado, pixPendente, online)), true);
  if (r.pixQuitacao) {
    $('sucessoTitulo').textContent = r.online ? 'Pagamento confirmado!' : 'PIX enviado!';
    $('sucessoTexto').textContent = r.online
      ? 'Seus pedidos já estão como pagos. Não precisa mandar comprovante. Obrigado! 💚'
      : 'A marmitaria vai conferir e dar baixa nos seus pedidos. Obrigado! 💚';
    if (r.online) $('btnZapTxt').textContent = 'Avisar a loja no WhatsApp';
    $('sucessoTicket').innerHTML = `<div class="resumo-total"><span>Valor</span><span>${BRL(r.total)}</span></div>`;
  } else {
    $('sucessoTitulo').textContent = pixInformado ? 'Pedido pago! 😋' : 'Pedido feito! 😋';
    $('sucessoTexto').textContent = online
      ? `Pagamento confirmado na hora (${metodoTxt(online)}) ✅ Agora é só mandar no WhatsApp 👇`
      : pixInformado
      ? 'A loja confere o PIX e já começa a preparar. Agora é só mandar no WhatsApp 👇'
      : pixPendente ? 'Seu pedido está anotado. Pague em "Meus pedidos" quando quiser. Mande no WhatsApp 👇'
        : `Anotado na sua quinzena${r.vencimento ? `, que fecha em ${dm(r.vencimento)}` : ''}. Mande no WhatsApp para a loja 👇`;
    $('sucessoTicket').innerHTML = r.itens.map((i) =>
      `<div class="det-linha"><span>${i.quantidade}× ${esc(i.produto.nome)}</span><span>${BRL(num(i.produto.preco) * i.quantidade)}</span></div>`).join('')
      + (() => {
        const taxa = Math.round((r.total - r.itens.reduce((s, i) => s + num(i.produto.preco) * i.quantidade, 0)) * 100) / 100;
        return taxa > 0 ? `<div class="det-linha sub"><span>Taxa da quinzena</span><span>${BRL(taxa)}</span></div>` : '';
      })()
      + `<div class="resumo-total"><span>${r.forma === 'pix' ? (online ? 'Pago' : pixPendente ? 'A pagar' : 'PIX') : 'Na quinzena'}</span><span>${BRL(r.total)}</span></div>`;
    const uso = r.uso;
    if (uso && uso.pct >= 80) $('sucessoTicket').innerHTML += `<p class="sucesso-limite">⚠️ Você usou ${uso.pct}% do limite da quinzena · restam ${BRL(uso.livre)}</p>`;
  }
  tela.classList.remove('hidden');
  confete();
  if (navigator.vibrate) navigator.vibrate([20, 40, 20]);
}
function confete() {
  const box = $('confete'), cores = ['#E8361E', '#FFC93C', '#FF7A1A', '#1E9E57', '#FFFFFF'];
  box.innerHTML = Array.from({ length: 60 }, () => {
    const s = `left:${Math.random() * 100}%;background:${cores[Math.floor(Math.random() * cores.length)]};`
      + `animation-duration:${2 + Math.random() * 2.2}s;animation-delay:${Math.random() * .5}s;transform:rotate(${Math.random() * 360}deg)`;
    return `<i style="${s}"></i>`;
  }).join('');
}
function fecharSucesso(tab) {
  clearInterval(zapTimer);
  $('telaSucesso').classList.add('hidden'); $('confete').innerHTML = '';
  irTab(tab);
}

// ---------------------------------------------------------
// MEUS PEDIDOS
// ---------------------------------------------------------
function saldoPedido(p) { return p.status === 'pendente' ? Math.max(0, num(p.total) - num(p.pago)) : 0; }
function statusPedido(p) {
  if (p.status === 'pago') return { cls: 'pill-ok', txt: 'Pago' };
  if (p.status !== 'pendente') return { cls: 'pill-open', txt: p.status };
  if (p.pix_informado) return { cls: 'pill-pix', txt: 'PIX em conferência' };
  if (p.forma === 'quinzena') {
    if (p.vencimento && p.vencimento < S.perfil.hoje) return { cls: 'pill-late', txt: 'Vencido' };
    return { cls: 'pill-q', txt: `Quinzena · ${dm(p.vencimento)}` };
  }
  if (p.forma_recebimento === 'pix') return { cls: 'pill-open', txt: 'Aguardando PIX' };
  return { cls: 'pill-open', txt: num(p.pago) > 0 ? `Falta ${BRL(saldoPedido(p))}` : 'Em aberto' };
}
const FORMA_TXT = { quinzena: 'Quinzena', imediato: 'Na hora', mais_tarde: 'Pagar depois' };

function renderPedidos() {
  const peds = S.pedidos, hoje = S.perfil.hoje;
  const pendentes = peds.filter((p) => saldoPedido(p) > 0);
  const aPagar = pendentes.filter((p) => !p.pix_informado);
  const totalAberto = aPagar.reduce((s, p) => s + saldoPedido(p), 0);
  const vencido = aPagar.filter((p) => p.forma === 'quinzena' && p.vencimento && p.vencimento < hoje).reduce((s, p) => s + saldoPedido(p), 0);

  // cartão "em aberto"
  $('abertoCard').classList.toggle('hidden', totalAberto <= 0);
  $('abValor').textContent = BRL(totalAberto);
  const emConf = pendentes.filter((p) => p.pix_informado).reduce((s, p) => s + saldoPedido(p), 0);
  $('abSub').textContent = vencido > 0 ? `${BRL(vencido)} já venceu`
    : `${plural(aPagar.length, 'pedido')}${emConf ? ` · ${BRL(emConf)} em conferência` : ''}`;
  $('btnPagarTudo').classList.toggle('hidden', !formasDisponiveis().pix);
  $('btnPagarTudoTxt').textContent = pagaOnline() ? 'Pagar agora' : 'Pagar com PIX';
  $('navDot').classList.toggle('hidden', !(vencido > 0 || aPagar.some((p) => p.forma_recebimento === 'pix' && p.forma !== 'quinzena')));

  // números
  const mesAtual = hoje.slice(0, 7);
  const doMes = peds.filter((p) => String(p.data).startsWith(mesAtual));
  const gastoMes = doMes.reduce((s, p) => s + num(p.total), 0);
  const contagem = {};
  peds.forEach((p) => p.itens.forEach((i) => { contagem[i.nome] = (contagem[i.nome] || 0) + num(i.quantidade); }));
  const fav = Object.entries(contagem).sort((a, b) => b[1] - a[1])[0];
  $('stats').innerHTML = `
    <div class="stat"><small>Este mês</small><b>${BRL(gastoMes)}</b><i>${MES(parseISO(hoje))}</i></div>
    <div class="stat"><small>Pedidos</small><b>${doMes.length}</b><i>${plural(peds.length, 'no total', 'no total')}</i></div>
    <div class="stat"><small>Favorito</small><b>${fav ? esc(fav[0]) : '—'}</b><i>${fav ? plural(fav[1], 'vez', 'vezes') : 'peça e descubra'}</i></div>`;

  // gráfico últimos 6 meses
  const base = parseISO(hoje), meses = [];
  for (let i = 5; i >= 0; i--) { const d = new Date(base.getFullYear(), base.getMonth() - i, 1); meses.push({ k: `${d.getFullYear()}-${pad(d.getMonth() + 1)}`, d }); }
  const somas = meses.map((m) => peds.filter((p) => String(p.data).startsWith(m.k)).reduce((s, p) => s + num(p.total), 0));
  const max = Math.max(...somas, 1);
  $('graficoCard').classList.toggle('hidden', !peds.length);
  const media = somas.filter((x) => x > 0);
  $('graficoHint').textContent = media.length ? `média ${BRL(media.reduce((a, b) => a + b, 0) / media.length)}` : '';
  $('grafico').innerHTML = meses.map((m, i) => `
    <div class="g-col ${i === 5 ? 'atual' : ''}">
      <span class="g-val">${somas[i] ? BRL(somas[i]).replace(',00', '').replace('R$', '').trim() : ''}</span>
      <div class="g-bar" style="height:${Math.max(3, (somas[i] / max) * 100)}%;animation-delay:${i * 60}ms"></div>
      <span class="g-mes">${MES(m.d, 'short').replace('.', '')}</span>
    </div>`).join('');

  // lista
  document.querySelectorAll('#filtrosPedidos .chip').forEach((c) => c.classList.toggle('active', c.dataset.filtro === S.filtro));
  const lista = peds.filter((p) => S.filtro === 'todos' || (S.filtro === 'aberto' ? saldoPedido(p) > 0 : p.status === 'pago'));
  $('semPedidos').classList.toggle('hidden', peds.length > 0);
  if (!lista.length) {
    $('listaPedidos').innerHTML = peds.length ? `<div class="vazio"><span>${S.filtro === 'aberto' ? '🎉' : '🧾'}</span><p>${S.filtro === 'aberto' ? 'Nada em aberto. Tudo pago!' : 'Nenhum pedido aqui.'}</p></div>` : '';
    return;
  }
  const grupos = {};
  lista.forEach((p) => { const k = String(p.data).slice(0, 7); (grupos[k] = grupos[k] || []).push(p); });
  $('listaPedidos').innerHTML = Object.entries(grupos).map(([k, ps]) => {
    const d = parseISO(k + '-01');
    return `<div class="mes-titulo"><span>${MES(d)} ${d.getFullYear() !== base.getFullYear() ? d.getFullYear() : ''}</span><span>${BRL(ps.reduce((s, p) => s + num(p.total), 0))}</span></div>`
      + ps.map(pedidoHTML).join('');
  }).join('');

  $('listaPedidos').querySelectorAll('[data-abrir]').forEach((b) => {
    b.onclick = () => b.closest('.ped').classList.toggle('aberto');
  });
  $('listaPedidos').querySelectorAll('[data-repetir-ped]').forEach((b) => {
    b.onclick = () => {
      const ped = S.pedidos.find((p) => p.id === b.dataset.repetirPed);
      adicionarVarios(ped.itens); irTab('cardapio');
    };
  });
  $('listaPedidos').querySelectorAll('[data-pix-ped]').forEach((b) => {
    b.onclick = () => pagarPedidos([S.pedidos.find((p) => p.id === b.dataset.pixPed)]);
  });
}

function pedidoHTML(p) {
  const st = statusPedido(p), d = parseISO(p.data), saldo = saldoPedido(p);
  const itensTxt = p.itens.map((i) => `${num(i.quantidade)}× ${i.nome}`).join(', ') || 'Pedido';
  const origem = p.origem === 'portal' ? 'pelo app' : p.origem === 'loja' ? 'loja online' : 'no balcão';
  const podeRepetir = p.itens.some((i) => produtoPorId(i.produto_id));
  return `<article class="ped">
    <button class="ped-top" data-abrir>
      <div class="ped-data"><b>${d.getDate()}</b><small>${DIA_SEM[d.getDay()]}</small></div>
      <div class="ped-info">
        <div class="ped-itens">${esc(itensTxt)}</div>
        <div class="ped-meta"><span>${FORMA_TXT[p.forma] || esc(p.forma)}${p.forma_recebimento === 'pix' ? ' · PIX' : ''}</span><span>·</span><span>${origem}</span></div>
      </div>
      <div class="ped-dir"><span class="ped-total">${BRL(p.total)}</span><span class="pill ${st.cls}">${esc(st.txt)}</span></div>
    </button>
    <div class="ped-det">
      ${p.itens.map((i) => `<div class="det-linha"><span>${num(i.quantidade)}× ${esc(i.nome)}</span><span>${BRL(i.subtotal)}</span></div>`).join('')}
      ${num(p.taxa) > 0 ? `<div class="det-linha sub"><span>Taxa da quinzena</span><span>${BRL(p.taxa)}</span></div>` : ''}
      ${num(p.pago) > 0 && p.status === 'pendente' ? `<div class="det-linha sub"><span>Já pago</span><span>− ${BRL(p.pago)}</span></div>` : ''}
      ${p.status === 'pago' && p.data_pagamento ? `<div class="det-linha sub"><span>Pago em</span><span>${dm(p.data_pagamento)}/${String(p.data_pagamento).slice(0, 4)}</span></div>` : ''}
      ${p.status === 'pendente' && p.vencimento ? `<div class="det-linha sub"><span>Vence em</span><span>${dm(p.vencimento)}</span></div>` : ''}
      ${p.pix_informado ? `<div class="det-linha sub"><span>PIX informado</span><span>${new Date(p.pix_informado).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</span></div>` : ''}
      <div class="det-acoes">
        ${podeRepetir ? `<button class="btn btn-soft" data-repetir-ped="${p.id}">↻ Pedir de novo</button>` : ''}
        ${saldo > 0 && !p.pix_informado && formasDisponiveis().pix ? `<button class="btn btn-pix" data-pix-ped="${p.id}">Pagar ${BRL(saldo)}</button>` : ''}
      </div>
    </div>
  </article>`;
}

function pagarTudo() {
  pagarPedidos(S.pedidos.filter((p) => saldoPedido(p) > 0 && !p.pix_informado));
}
// paga uma lista de pedidos em aberto: online (InfinitePay) ou PIX copia e cola
function pagarPedidos(lista) {
  lista = (lista || []).filter((p) => p && saldoPedido(p) > 0);
  const total = Math.round(lista.reduce((s, p) => s + saldoPedido(p), 0) * 100) / 100;
  if (!total) return;
  const resumo = { pixQuitacao: true, total, pedidos: lista.map((p) => p.id) };
  if (pagaOnline()) return irParaPagamento(resumo.pedidos, resumo);
  const txid = lista.length === 1 ? 'PED' + lista[0].id.replace(/-/g, '').slice(0, 12) : `QZ${S.perfil.matricula}${S.perfil.hoje.replace(/-/g, '').slice(2)}`;
  abrirPix({ valor: total, pedidos: resumo.pedidos, txid, resumo });
}

// ---------------------------------------------------------
// PAGAMENTO ONLINE (InfinitePay): PIX ou cartão, a baixa é automática
// ---------------------------------------------------------
const K_PAG = 'portal_pagamento';
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
async function chamarPagamento(corpo) {
  const r = await fetch(`${SUPABASE_URL}/functions/v1/pagamento-online`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
    body: JSON.stringify({ token: S.token, ...corpo }),
  }).catch(() => { throw new Error('Sem internet. Conecte e tente de novo.'); });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || d.ok === false) {
    const m = d.erro || 'Não deu para abrir o pagamento agora. Tente de novo.';
    if (/sess[aã]o expirou/i.test(m)) encerrarSessao();
    throw new Error(m);
  }
  return d;
}
function mostrarProcessando(titulo, texto, cancelar) {
  $('procTitulo').textContent = titulo; $('procTexto').textContent = texto;
  $('btnProcCancelar').classList.toggle('hidden', !cancelar);
  $('btnProcCancelar').onclick = cancelar || null;
  $('telaProcessando').classList.remove('hidden');
}
const esconderProcessando = () => $('telaProcessando').classList.add('hidden');

async function irParaPagamento(ids, resumo) {
  mostrarProcessando('Abrindo o pagamento…', 'Você vai para a página segura da InfinitePay. Lá dá para pagar com PIX ou cartão.');
  try {
    const d = await chamarPagamento({ acao: 'criar', pedidos: ids });
    localStorage.setItem(K_PAG, JSON.stringify({ id: d.id, resumo, em: Date.now() }));
    location.href = d.url;
  } catch (err) {
    esconderProcessando();
    toast(err.message, true);
    recarregarConta().catch(() => {});
    if (resumo && !resumo.pixQuitacao) mostrarSucesso(resumo, false, true);   // o pedido já está anotado
  }
}

// voltou do checkout (?pagamento=ID&transaction_nsu=…&slug=…): confere e mostra o resultado
async function voltarDoPagamento() {
  const u = new URLSearchParams(location.search), id = u.get('pagamento');
  if (!id) return false;
  history.replaceState(null, '', location.pathname);
  let salvo = null;
  try { salvo = JSON.parse(localStorage.getItem(K_PAG) || 'null'); } catch { /* sem cópia */ }
  const nsu = u.get('transaction_nsu'), slug = u.get('slug') || u.get('invoice_slug');
  let parar = false, st = null;
  mostrarProcessando('Confirmando seu pagamento…', 'Só um instante: estamos conferindo com a InfinitePay.', () => { parar = true; });
  // com o número da transação confere na hora; sem ele (voltou sem pagar) espera só o aviso da InfinitePay
  const tentativas = nsu && slug ? 20 : 4;
  for (let i = 0; i < tentativas && !parar; i++) {
    try {
      st = await chamarPagamento({ acao: 'conferir', id, transaction_nsu: nsu, slug, receipt_url: u.get('receipt_url'), capture_method: u.get('capture_method') });
    } catch (err) {
      if (!S.token) { esconderProcessando(); return true; }
    }
    if (st?.status === 'pago') break;
    await espera(i < 5 ? 1500 : 3000);
  }
  esconderProcessando();
  await recarregarConta().catch(() => {});
  if (st?.status === 'pago') {
    localStorage.removeItem(K_PAG);
    const resumo = salvo?.id === id ? salvo.resumo : null;
    if (resumo && !resumo.pixQuitacao) { resumo.quando = new Date(resumo.quando || Date.now()); mostrarSucesso(resumo, true, false, st.metodo || 'online'); }
    else mostrarSucesso({ pixQuitacao: true, online: true, metodo: st.metodo, total: num(st.valor), pedidos: st.pedidos || [] }, true);
  } else {
    toast('O pagamento ainda não foi confirmado. Se você pagou, ele aparece como pago em "Meus pedidos" em instantes.', true);
    irTab('pedidos');
  }
  return true;
}

// ---------------------------------------------------------
// CONTA
// ---------------------------------------------------------
function renderConta() {
  const p = S.perfil;
  $('perfilIniciais').textContent = iniciais(p.nome);
  $('perfilNome').textContent = p.nome;
  $('perfilCargo').textContent = p.cargo || '';
  $('perfilMatricula').textContent = p.matricula;
  $('perfilLimite').textContent = p.limite == null ? 'Sem limite' : `${BRL(p.disponivel)} livre de ${BRL(p.limite)}`;
  $('perfilVenc').textContent = dm(p.vencimento_hoje);
  const w = whatsLink(`Oi! Aqui é ${primeiroNome(p.nome)} (matrícula ${p.matricula}).`);
  $('btnWhatsLoja').classList.toggle('hidden', !w);
  if (w) $('btnWhatsLoja').href = w;
}

// ---------------------------------------------------------
// NAVEGAÇÃO / SHEETS
// ---------------------------------------------------------
function irTab(tab) {
  ['cardapio', 'pedidos', 'credito', 'conta'].forEach((t) => $(`tab-${t}`).classList.toggle('hidden', t !== tab));
  document.querySelectorAll('.nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  window.scrollTo({ top: 0 });
  atualizarCarrinho();
  if (tab !== 'cardapio' && Date.now() - S.ultimoLoad > 30000) recarregarConta().catch(() => {});
  if (tab === 'credito' && typeof credAbrir === 'function') credAbrir();
}

let sheetHistorico = false;
function abrirSheet(id) {
  document.querySelectorAll('.sheet.open').forEach((s) => { if (s.id !== id) { s.classList.remove('open'); s.setAttribute('aria-hidden', 'true'); } });
  const s = $(id);
  s.classList.add('open'); s.setAttribute('aria-hidden', 'false'); s.style.transform = '';
  $('sheetBg').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  if (!sheetHistorico) { history.pushState({ sheet: 1 }, ''); sheetHistorico = true; }
}
function fecharSheets(semHistorico = false) {
  const pixAberto = $('sheetPix').classList.contains('open');
  document.querySelectorAll('.sheet.open').forEach((s) => { s.classList.remove('open'); s.setAttribute('aria-hidden', 'true'); s.style.transform = ''; });
  $('sheetBg').classList.add('hidden');
  document.body.style.overflow = '';
  if (sheetHistorico) { sheetHistorico = false; if (!semHistorico) history.back(); }
  if (pixAberto && S.pix?.resumo && !S.pix.resumo.pixQuitacao && !S.pix.pago) {
    mostrarSucesso(S.pix.resumo, false, true);
  }
  S.pix = null;
}
// arrastar a folha para baixo fecha
function ligarArraste(sheet) {
  let y0 = null, dy = 0;
  const alvo = sheet.querySelector('.sheet-grab').parentElement;
  alvo.addEventListener('touchstart', (e) => {
    if (e.target.closest('.sheet-body') && sheet.querySelector('.sheet-body').scrollTop > 0) return;
    if (!e.target.closest('.sheet-head, .sheet-grab')) return;
    y0 = e.touches[0].clientY; dy = 0; sheet.style.transition = 'none';
  }, { passive: true });
  alvo.addEventListener('touchmove', (e) => {
    if (y0 == null) return;
    dy = Math.max(0, e.touches[0].clientY - y0);
    sheet.style.transform = `translate(-50%, ${dy}px)`;
  }, { passive: true });
  alvo.addEventListener('touchend', () => {
    if (y0 == null) return;
    sheet.style.transition = '';
    if (dy > 110) fecharSheets(); else sheet.style.transform = '';
    y0 = null;
  });
}

// ---------------------------------------------------------
// INÍCIO
// ---------------------------------------------------------
document.addEventListener('DOMContentLoaded', async () => {
  // login
  $('formLogin').addEventListener('submit', entrar);
  // CPF ganha os pontos sozinho quando completa 11 números; senha com letras fica como foi digitada
  $('loginCpf').addEventListener('input', (e) => { if (pareceCPF(e.target.value)) e.target.value = maskCPF(e.target.value); });
  $('loginMatricula').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/[^\dA-Za-z]/g, ''); });
  $('btnOlho').onclick = () => {
    const i = $('loginCpf'), mostrar = i.type === 'password';
    i.type = mostrar ? 'text' : 'password'; $('btnOlho').classList.toggle('on', mostrar);
    $('btnOlho').setAttribute('aria-label', mostrar ? 'Esconder' : 'Mostrar');
  };
  $('formPin').addEventListener('submit', enviarPin);
  $('btnPinVoltar').onclick = () => { voltarDoPin(); $('loginCpf').focus(); };
  ['pinValor', 'pinConfirma', 'pinAtual', 'pinNovo', 'pinNovo2'].forEach((id) => {
    $(id).addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6); });
  });
  $('btnTrocarPin').onclick = abrirTrocarPin;
  $('formTrocarPin').addEventListener('submit', salvarPin);

  // navegação
  document.querySelectorAll('.nav-btn').forEach((b) => { b.onclick = () => irTab(b.dataset.tab); });
  document.querySelectorAll('[data-ir-tab]').forEach((b) => { b.onclick = () => irTab(b.dataset.irTab); });
  $('btnAvatar').onclick = () => irTab('conta');
  $('cardQuinzena').onclick = abrirQuinzena;
  $('btnQzPedidos').onclick = () => { fecharSheets(); irTab('pedidos'); };
  $('busca').addEventListener('input', (e) => { S.busca = e.target.value; renderProdutos(); });
  document.querySelectorAll('#filtrosPedidos .chip').forEach((c) => { c.onclick = () => { S.filtro = c.dataset.filtro; renderPedidos(); }; });

  // carrinho / pix
  $('cartBar').onclick = abrirCarrinho;
  document.querySelectorAll('.pag-opt').forEach((b) => { b.onclick = () => { S.forma = b.dataset.forma; renderCheckout(); }; });
  $('btnConfirmar').onclick = confirmarPedido;
  $('btnCopiarPix').onclick = copiarPix;
  $('btnJaPaguei').onclick = jaPaguei;
  $('btnPagarTudo').onclick = pagarTudo;
  $('sheetBg').onclick = () => fecharSheets();
  document.querySelectorAll('[data-fechar]').forEach((b) => { b.onclick = () => fecharSheets(); });
  document.querySelectorAll('.sheet').forEach(ligarArraste);
  window.addEventListener('popstate', () => { if (sheetHistorico) { sheetHistorico = false; fecharSheets(true); } });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.querySelector('.sheet.open')) fecharSheets(); });

  $('btnSucessoOk').onclick = () => fecharSucesso('pedidos');
  $('btnSucessoCardapio').onclick = () => fecharSucesso('cardapio');
  $('btnSair').onclick = sair;

  // atualiza ao voltar para o app (ex: a loja confirmou o PIX)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && S.token && S.perfil && Date.now() - S.ultimoLoad > 60000) {
      carregarTudo(true).catch(() => {});
    }
  });
  setInterval(renderHorario, 30000);

  // avisos, instalar, sem internet, puxar para atualizar
  $('btnAvisos').onclick = abrirAvisos;
  $('popOk').onclick = () => fecharPopupAviso();
  $('popCardapio').onclick = () => fecharPopupAviso(true);
  $('popAviso').addEventListener('click', (e) => { if (e.target.id === 'popAviso') fecharPopupAviso(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('popAviso').classList.contains('hidden')) fecharPopupAviso(); });
  $('avisoNovo').onclick = abrirAvisos;
  $('btnInstalar').onclick = instalarApp;
  $('btnInstalarConta').onclick = instalarApp;
  $('btnInstalarFechar').onclick = () => {
    localStorage.setItem(K_INSTALAR, String(Date.now()));
    $('cardInstalar').classList.add('hidden');
  };
  window.addEventListener('online', () => { atualizarOffline(); if (S.token && S.offline) carregarTudo(true).then(atualizarOffline).catch(() => {}); });
  window.addEventListener('offline', atualizarOffline);
  ligarPuxarParaAtualizar();
  // de minuto em minuto, com o app aberto: avisos novos, PIX confirmado…
  setInterval(() => {
    if (document.visibilityState === 'visible' && S.token && S.perfil && navigator.onLine) recarregarConta().catch(() => {});
  }, 60000);

  if (!S.token) return mostrarLogin();
  try {
    await carregarTudo();
    if (!(await voltarDoPagamento())) abrirAtalho();
  } catch (err) {
    if (S.token && semInternet(err) && abrirDoCache()) return;
    if (S.token) toast(semInternet(err) ? 'Sem internet. Conecte e tente de novo.' : err.message, true);
    mostrarLogin();
  }
});

// ---------------------------------------------------------
// AVALIAÇÃO: "como estava?" (1 toque por item, comentário opcional)
// ---------------------------------------------------------
async function conferirAvaliacao() {
  try { S.avaliar = await rpc('portal_avaliacao_pendente'); }
  catch { S.avaliar = null; }   // SQL antigo: sem avaliação, o resto funciona
  S.notas = {};
  renderAvaliacao();
}
function quandoFoi(iso) {
  const d = diasAte(iso);
  return d === 0 ? 'de hoje' : d === -1 ? 'de ontem' : `de ${DIA_SEM[parseISO(iso).getDay()]}`;
}
function renderAvaliacao() {
  const el = $('cardAvaliar'), a = S.avaliar;
  el.classList.toggle('hidden', !a);
  if (!a) return;
  const algum = Object.keys(S.notas).length > 0;
  el.innerHTML = `
    <div class="av-head"><span class="av-emoji">😋</span>
      <div><b>Como estava o pedido ${quandoFoi(a.data)}?</b><small>Sua opinião ajuda a cozinha a acertar sempre</small></div>
      <button class="x-mini" data-av-pular aria-label="Agora não">✕</button></div>
    <div class="av-itens">${(a.itens || []).map((i) => `
      <div class="av-item">${imgHTML(i, 'av-img')}<span class="av-nome">${esc(i.nome)}</span>
        <span class="av-botoes">
          <button class="av-b ${S.notas[i.produto_id] === 1 ? 'on-sim' : ''}" data-av="${i.produto_id}" data-nota="1" aria-label="Gostei">👍</button>
          <button class="av-b ${S.notas[i.produto_id] === -1 ? 'on-nao' : ''}" data-av="${i.produto_id}" data-nota="-1" aria-label="Não gostei">👎</button>
        </span></div>`).join('')}</div>
    <div class="av-mais ${algum ? '' : 'hidden'}">
      <input id="avComentario" maxlength="300" placeholder="${Object.values(S.notas).includes(-1) ? 'O que não ficou bom? (opcional)' : 'Quer deixar um recado? (opcional)'}" value="${esc(S.avComentario || '')}">
      <button class="btn btn-primary btn-sm" data-av-enviar>Enviar</button>
    </div>`;
  el.querySelectorAll('[data-av]').forEach((b) => {
    b.onclick = () => {
      const id = b.dataset.av, n = Number(b.dataset.nota);
      S.avComentario = $('avComentario')?.value || '';
      if (S.notas[id] === n) delete S.notas[id]; else S.notas[id] = n;
      if (navigator.vibrate) navigator.vibrate(10);
      renderAvaliacao();
    };
  });
  el.querySelector('[data-av-pular]').onclick = () => enviarAvaliacao(true);
  el.querySelector('[data-av-enviar]')?.addEventListener('click', () => enviarAvaliacao(false));
}
async function enviarAvaliacao(pulou) {
  const a = S.avaliar; if (!a) return;
  const comentario = pulou ? null : ($('avComentario')?.value || '').trim() || null;
  const el = $('cardAvaliar');
  try {
    await rpc('portal_avaliar', {
      p_pedido: a.pedido_id, p_pulou: pulou, p_comentario: comentario,
      p_notas: Object.entries(S.notas).map(([produto_id, nota]) => ({ produto_id, nota })),
    });
  } catch (err) { return toast(err.message, true); }
  S.avaliar = null; S.notas = {}; S.avComentario = '';
  if (pulou) { el.classList.add('hidden'); return; }
  el.innerHTML = '<div class="av-obrigado">💛 Obrigado! A cozinha vai ver sua opinião.</div>';
  setTimeout(() => { el.classList.add('hidden'); conferirAvaliacao(); }, 2600);
}

// ---------------------------------------------------------
// AVISOS DA LOJA
// ---------------------------------------------------------
async function conferirAvisos() {
  const n = num(S.perfil?.avisos_nao_lidos);
  const antes = S.naoLidos ?? null;
  S.naoLidos = n;
  renderSino();
  if (!n) { $('avisoNovo').classList.add('hidden'); return; }
  if (antes !== null && n <= antes && S.avisos) { renderAvisoNovo(); return abrirPopupAvisos(); }
  try {
    S.avisos = await rpc('portal_avisos') || [];
  } catch { return; }   // SQL antigo: sem avisos, o resto funciona
  renderAvisoNovo();
  abrirPopupAvisos();
}

// ---------- popup do aviso: aparece por cima de tudo até o cliente tocar em "Entendi" ----------
S.popVistos = new Set();
function abrirPopupAvisos() {
  if (!$('popAviso').classList.contains('hidden')) return;
  const ocupado = !$('telaSucesso').classList.contains('hidden') || !$('telaProcessando').classList.contains('hidden')
    || $('app').classList.contains('hidden') || document.querySelector('.sheet.open');
  if (ocupado) return;   // tenta de novo na próxima conferida (a cada minuto)
  S.popFila = (S.avisos || []).filter((a) => !a.lido && !S.popVistos.has(a.id)).slice(0, 5);
  if (!S.popFila.length) return;
  S.popPos = 0;
  renderPopupAviso();
  $('popAviso').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  if (navigator.vibrate) navigator.vibrate([80, 60, 80, 60, 160]);
  setTimeout(() => $('popOk').focus(), 350);
}
function renderPopupAviso() {
  const a = S.popFila[S.popPos], total = S.popFila.length, ultimo = S.popPos === total - 1;
  const card = $('popCard');
  card.classList.remove('entra'); void card.offsetWidth; card.classList.add('entra');
  $('popIco').textContent = a.so_para_voce ? '💬' : '📣';
  $('popKicker').textContent = a.so_para_voce ? 'Recado só para você' : 'Aviso da marmitaria';
  $('popConta').textContent = total > 1 ? `${S.popPos + 1} de ${total}` : '';
  $('popTitulo').textContent = a.titulo;
  $('popTexto').textContent = a.texto || '';
  $('popTexto').classList.toggle('hidden', !a.texto);
  $('popQuando').textContent = quandoTxt(a.criado);
  $('popOk').textContent = ultimo ? 'Entendi 👍' : 'Próximo aviso →';
  $('popPontos').innerHTML = total > 1 ? S.popFila.map((_, i) => `<i class="${i === S.popPos ? 'on' : ''}"></i>`).join('') : '';
  // aviso de cardápio/promoção: botão que leva direto ao cardápio
  $('popCardapio').classList.toggle('hidden', !/card[aá]pio|hoje tem|promo|feijoada|prato|marmita|lanche|novidade/i.test(`${a.titulo} ${a.texto || ''}`));
}
async function fecharPopupAviso(irCardapio = false) {
  const ids = (S.popFila || []).slice(0, S.popPos + 1).map((a) => a.id);
  ids.forEach((id) => S.popVistos.add(id));
  if (!irCardapio && S.popPos < S.popFila.length - 1) { S.popPos += 1; return renderPopupAviso(); }
  (S.popFila || []).forEach((a) => S.popVistos.add(a.id));
  const todos = (S.popFila || []).map((a) => a.id);
  $('popAviso').classList.add('hidden');
  document.body.style.overflow = '';
  if (irCardapio) { irTab('cardapio'); setTimeout(() => $('chipsCategorias').scrollIntoView({ behavior: 'smooth', block: 'start' }), 80); }
  try {
    await rpc('portal_ler_avisos', { p_ids: todos });
    (S.avisos || []).forEach((a) => { if (todos.includes(a.id)) a.lido = true; });
    S.naoLidos = Math.max(0, num(S.naoLidos) - todos.length);
    if (S.perfil) S.perfil.avisos_nao_lidos = S.naoLidos;
    renderSino(); renderAvisoNovo();
  } catch { /* marca como lido na próxima */ }
}
function renderSino() {
  const b = $('sinoBadge'), n = num(S.naoLidos);
  b.textContent = n > 9 ? '9+' : n;
  b.classList.toggle('hidden', !n);
  $('btnAvisos').classList.toggle('tem', n > 0);
  $('btnAvisos').setAttribute('aria-label', n ? `Avisos da loja: ${n} novo(s)` : 'Avisos da loja');
}
function renderAvisoNovo() {
  const a = (S.avisos || []).find((x) => !x.lido);
  const el = $('avisoNovo');
  el.classList.toggle('hidden', !a);
  if (!a) return;
  el.innerHTML = `<span class="an-ico">📣</span>
    <span class="an-txt"><b>${esc(a.titulo)}</b>${a.texto ? `<small>${esc(a.texto)}</small>` : ''}</span>
    ${num(S.naoLidos) > 1 ? `<span class="an-mais">+${num(S.naoLidos) - 1}</span>` : '<span class="an-seta">›</span>'}`;
}
function quandoTxt(iso) {
  const d = new Date(iso), min = Math.round((Date.now() - d) / 60000);
  if (min < 1) return 'agora';
  if (min < 60) return `há ${min} min`;
  if (min < 60 * 24 && d.getDate() === new Date().getDate()) return `hoje, ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
  return `${DIA_SEM[d.getDay()]}, ${d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}`;
}
async function abrirAvisos() {
  abrirSheet('sheetAvisos');
  const el = $('listaAvisos');
  if (!S.avisos?.length) el.innerHTML = '<div class="vazio"><span>⏳</span><p>Carregando…</p></div>';
  try { S.avisos = await rpc('portal_avisos') || []; } catch { /* mostra o que tiver */ }
  const lista = S.avisos || [];
  el.innerHTML = lista.length ? lista.map((a) => `
    <article class="aviso-item ${a.lido ? '' : 'novo'}">
      <span class="ai-ico">${a.so_para_voce ? '💬' : '📣'}</span>
      <div>
        <b>${esc(a.titulo)}</b>
        ${a.texto ? `<p>${esc(a.texto)}</p>` : ''}
        <small>${quandoTxt(a.criado)}${a.so_para_voce ? ' · só para você' : ''}</small>
      </div>
    </article>`).join('') : '<div class="vazio"><span>🔕</span><p>Nenhum aviso por enquanto.</p></div>';
  const ids = lista.filter((a) => !a.lido).map((a) => a.id);
  if (ids.length) {
    try {
      await rpc('portal_ler_avisos', { p_ids: ids });
      lista.forEach((a) => { a.lido = true; });
      S.naoLidos = 0; if (S.perfil) S.perfil.avisos_nao_lidos = 0;
      renderSino(); $('avisoNovo').classList.add('hidden');
    } catch { /* tenta de novo na próxima */ }
  }
}

// ---------------------------------------------------------
// APP (PWA): instalar, sem internet, atalhos, puxar para atualizar
// ---------------------------------------------------------
const K_INSTALAR = 'portal_instalar_dispensado';
const ehStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const ehIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let pedidoInstalacao = null;

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('portal-sw.js', { scope: './portal.html' }).catch(() => { /* funciona sem */ });
  });
}
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); pedidoInstalacao = e; atualizarInstalar(); });
window.addEventListener('appinstalled', () => { pedidoInstalacao = null; atualizarInstalar(); toast('App instalado! Procure o ícone 🍱 na tela de início.'); });
document.addEventListener('DOMContentLoaded', () => {
  if (ehStandalone()) document.documentElement.classList.add('standalone');
  atualizarInstalar();
});

function atualizarInstalar() {
  const pode = !ehStandalone() && (pedidoInstalacao || ehIOS());
  $('btnInstalarConta')?.classList.toggle('hidden', !pode);
  const dispensado = Number(localStorage.getItem(K_INSTALAR) || 0);
  const mostrarCard = pode && Date.now() - dispensado > 7 * 864e5;   // dispensou: volta a sugerir em 7 dias
  $('cardInstalar')?.classList.toggle('hidden', !mostrarCard);
}
async function instalarApp() {
  if (pedidoInstalacao) {
    pedidoInstalacao.prompt();
    const r = await pedidoInstalacao.userChoice.catch(() => null);
    pedidoInstalacao = null;
    if (r?.outcome !== 'accepted') localStorage.setItem(K_INSTALAR, String(Date.now()));
    atualizarInstalar();
  } else if (ehIOS()) {
    abrirSheet('sheetIOS');
  } else {
    toast('No Chrome: toque no menu ⋮ e em "Instalar app".');
  }
}

function atualizarOffline() {
  const off = !navigator.onLine || S.offline;
  $('offline').classList.toggle('hidden', !off || !S.perfil);
  document.documentElement.classList.toggle('sem-internet', !!off);
}

// atalhos do ícone (segurar o ícone do app): ?tab=pedidos
function abrirAtalho() {
  const tab = new URLSearchParams(location.search).get('tab');
  if (['cardapio', 'pedidos', 'conta'].includes(tab)) irTab(tab);
  if (tab === 'credito') S.abrirCredito = true;   // abre quando o crédito terminar de carregar
  if (tab === 'avisos') abrirAvisos();
  if (location.search) history.replaceState(null, '', location.pathname);
}

function ligarPuxarParaAtualizar() {
  const ind = $('ptr');
  let y0 = null, dy = 0, puxando = false;
  window.addEventListener('touchstart', (e) => {
    if (window.scrollY > 0 || document.querySelector('.sheet.open') || $('app').classList.contains('hidden')
        || !$('telaSucesso').classList.contains('hidden')) { y0 = null; return; }
    y0 = e.touches[0].clientY; dy = 0; puxando = false;
  }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (y0 == null) return;
    dy = e.touches[0].clientY - y0;
    if (dy > 10 && window.scrollY <= 0) {
      puxando = true;
      const d = Math.min(dy, 140);
      ind.style.transform = `translate(-50%, ${d * 0.6}px) rotate(${d * 2.6}deg)`;
      ind.style.opacity = Math.min(1, d / 80);
      ind.classList.toggle('pronto', d > 85);
    }
  }, { passive: true });
  window.addEventListener('touchend', async () => {
    if (y0 == null || !puxando) { y0 = null; return; }
    const ok = dy > 120;
    y0 = null;
    if (!ok) { ind.style.transform = ''; ind.style.opacity = 0; ind.classList.remove('pronto'); return; }
    ind.classList.add('girando');
    if (navigator.vibrate) navigator.vibrate(12);
    try { await carregarTudo(true); toast('Atualizado ✓'); }
    catch (err) { toast(semInternet(err) ? 'Sem internet.' : err.message, true); }
    finally { ind.classList.remove('girando', 'pronto'); ind.style.transform = ''; ind.style.opacity = 0; atualizarOffline(); }
  });
}

// ---------------------------------------------------------
// NOTIFICAÇÕES PUSH (avisos da loja com o app fechado)
// ---------------------------------------------------------
const pushSuportado = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
function chaveParaBytes(b64) {
  const s = (b64 + '='.repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
}
async function regPortal() {
  await navigator.serviceWorker.register('portal-sw.js', { scope: './portal.html' });
  return navigator.serviceWorker.ready;
}
async function estadoPush() {
  if (S.pushChave === undefined) {
    try { const { data } = await supabaseClient.rpc('portal_push_chave'); S.pushChave = data || null; }
    catch { S.pushChave = null; }
  }
  if (!S.pushChave) return 'off';                       // a loja ainda não configurou
  if (!pushSuportado()) return ehIOS() && !ehStandalone() ? 'ios' : 'nao';
  if (Notification.permission === 'denied') return 'negado';
  if (S.pushRecusado === 'default' && Notification.permission !== 'granted') return 'pendente';
  try {
    const reg = await regPortal();
    const sub = await reg.pushManager.getSubscription();
    if (sub && Notification.permission === 'granted') return 'ativo';
    return S.pushRecusado === 'default' ? 'pendente' : 'inativo';
  } catch { return 'nao'; }
}
const PUSH_HTML = {
  ativo: '<span class="pb-ico">🔔</span><div><b>Notificações ligadas</b><small>Você recebe os avisos da loja neste celular.</small></div><button class="pb-link" data-push-off>Desligar</button>',
  inativo: '<span class="pb-ico">🔕</span><div><b>Receba os avisos no celular</b><small>Cardápio do dia, promoções e lembrete da quinzena, mesmo com o app fechado.</small></div><button class="btn btn-primary btn-sm" data-push-on>Ativar</button>',
  ios: '<span class="pb-ico">📲</span><div><b>Quer receber avisos no iPhone?</b><small>Primeiro instale o app na tela de início e abra por lá.</small></div><button class="btn btn-soft btn-sm" data-push-ios>Como</button>',
  negado: () => `<span class="pb-ico">🔕</span><div><b>Notificações bloqueadas neste aparelho</b><small>${ajudaNotif()}</small></div><button class="btn btn-soft btn-sm" data-push-on>Tentar de novo</button>`,
  pendente: () => `<span class="pb-ico">🔕</span><div><b>O pedido de permissão não apareceu (ou foi fechado)</b><small>${ajudaNotif()}</small></div><button class="btn btn-primary btn-sm" data-push-on>Tentar de novo</button>`,
};
// onde liberar as notificações, conforme o aparelho
function ajudaNotif() {
  const ua = navigator.userAgent;
  if (ehIOS()) return 'No iPhone: Ajustes → Notificações → o app do portal → Permitir Notificações. Depois volte aqui.';
  if (/android/i.test(ua)) {
    return ehStandalone()
      ? 'Segure o ícone do app → Informações do app → Notificações → Permitir. Depois volte aqui.'
      : 'No Chrome: toque no cadeado (ou ⓘ) ao lado do endereço → Permissões → Notificações → Permitir. Depois volte aqui.';
  }
  return 'Clique no cadeado (ou no 🔔 riscado) ao lado do endereço do site → Notificações → Permitir. No Windows, confira também em Configurações → Sistema → Notificações se o navegador pode mostrar notificações.';
}
async function renderPush() {
  const est = await estadoPush();
  document.querySelectorAll('[data-push]').forEach((el) => {
    const html = typeof PUSH_HTML[est] === 'function' ? PUSH_HTML[est]() : PUSH_HTML[est];
    el.classList.toggle('hidden', !html);
    el.innerHTML = html || '';
    el.querySelector('[data-push-on]')?.addEventListener('click', ativarPush);
    el.querySelector('[data-push-off]')?.addEventListener('click', () => desligarPush());
    el.querySelector('[data-push-ios]')?.addEventListener('click', () => abrirSheet('sheetIOS'));
  });
  return est;
}
async function ativarPush() {
  try {
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') {
      S.pushRecusado = perm;   // 'denied' = bloqueado; 'default' = o pedido nem apareceu ou foi fechado
      toast(perm === 'denied' ? 'O navegador bloqueou as notificações. Veja abaixo como liberar.' : 'A permissão não foi dada. Veja abaixo como liberar.', true);
      return renderPush();
    }
    S.pushRecusado = null;
    const reg = await regPortal();
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: chaveParaBytes(S.pushChave) });
    await rpc('portal_push_inscrever', { p_sub: sub.toJSON() });
    toast('Pronto! Você vai receber os avisos neste celular 🔔');
    if (navigator.vibrate) navigator.vibrate([40, 40, 40]);
  } catch (err) {
    toast(err.message?.includes('push service') ? 'O navegador não conseguiu ativar. Tente pelo Chrome.' : (err.message || 'Não deu para ativar.'), true);
  }
  renderPush();
}
async function desligarPush(silencioso = false) {
  try {
    if (!pushSuportado()) return;
    const reg = await navigator.serviceWorker.getRegistration('portal.html');
    const sub = await reg?.pushManager.getSubscription();
    if (!sub) return;
    try { await supabaseClient.rpc('portal_push_cancelar', { p_endpoint: sub.endpoint }); } catch { /* offline: desliga só aqui */ }
    await sub.unsubscribe();
    if (!silencioso) toast('Notificações desligadas neste celular.');
  } catch { /* segue */ }
  if (!silencioso) renderPush();
}
// a cada login: confirma que este celular continua inscrito para esta pessoa
async function iniciarPush() {
  if (iniciarPush.feito) return;
  iniciarPush.feito = true;
  const est = await renderPush();
  if (est === 'ativo') {
    try {
      const sub = await (await regPortal()).pushManager.getSubscription();
      if (sub) await rpc('portal_push_inscrever', { p_sub: sub.toJSON() });
    } catch { /* tenta na próxima */ }
  }
}
// aviso chegou com o app aberto: atualiza na hora
navigator.serviceWorker?.addEventListener('message', (e) => {
  if (e.data?.tipo === 'push' && S.token && S.perfil) recarregarConta().catch(() => {});
});
