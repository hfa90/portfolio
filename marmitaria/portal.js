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
}
async function recarregarConta() {
  const [perfil, pedidos] = await Promise.all([rpc('portal_perfil'), rpc('portal_historico')]);
  S.perfil = perfil; S.pedidos = pedidos || []; S.ultimoLoad = Date.now();
  renderTopo(); renderRepetir(); renderPedidos(); renderConta();
  salvarCache();
  conferirAvisos();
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

async function entrar(e) {
  e.preventDefault();
  const mat = $('loginMatricula').value.trim();
  const cpf = $('loginCpf').value;
  const erro = (m) => {
    $('loginErro').textContent = m;
    const card = $('formLogin'); card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
  };
  if (!mat) return erro('Digite sua matrícula.');
  if (!cpfValido(cpf)) return erro('Confira o CPF: faltam números ou tem algum errado.');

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
    if (data.criar_pin) { S.login.token = data.token; return mostrarPassoPin('criar'); }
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
  $('pinDicas').classList.toggle('hidden', !criar);
  $('pinFoot').textContent = criar ? 'Guarde bem: ele vai ser pedido junto com o CPF.' : 'Esqueceu o PIN? Fale com a marmitaria para criar outro.';
  $('btnPin').querySelector('span').textContent = criar ? 'Criar PIN e entrar' : 'Entrar';
  $('pinValor').value = ''; $('pinConfirma').value = ''; $('pinErro').textContent = '';
  $('formLogin').classList.add('hidden');
  $('formPin').classList.remove('hidden');
  setTimeout(() => $('pinValor').focus(), 60);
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
    const fraco = pinFraco(pin, S.login.mat);
    if (fraco) return erro(fraco);
    if (pin !== $('pinConfirma').value.trim()) return erro('Os dois PINs não são iguais.');
  } else if (!/^\d{4,6}$/.test(pin)) return erro('Digite o seu PIN (4 a 6 números).');

  const btn = $('btnPin'), txt = btn.querySelector('span').textContent;
  btn.disabled = true; btn.querySelector('span').textContent = 'Entrando…';
  $('pinErro').textContent = '';
  try {
    if (S.login.modo === 'criar') {
      const { data, error } = await supabaseClient.rpc('portal_definir_pin', { p_token: S.login.token, p_pin: pin });
      if (error) {
        if (/sessao_expirada/.test(error.message || '')) {
          voltarDoPin(); $('loginErro').textContent = 'Demorou um pouco. Entre de novo com o CPF para criar o PIN.';
          return;
        }
        throw error;
      }
      if (!data?.ok) return erro(data?.erro || 'Não deu para criar o PIN.');
      await concluirLogin(S.login.token, 'PIN criado! ');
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
  $('qcValor').textContent = BRL(aberto);
  const chip = $('qcChip');
  if (venc > 0) { chip.textContent = `${BRL(venc)} vencido`; chip.classList.add('late'); }
  else { const d = diasAte(p.vencimento_hoje); chip.textContent = d <= 0 ? 'fecha hoje' : `fecha ${dm(p.vencimento_hoje)}`; chip.classList.remove('late'); }

  if (lim != null && lim > 0) {
    const pct = Math.min(100, ((lim - num(p.disponivel)) / lim) * 100);
    $('qcBarWrap').classList.remove('hidden');
    $('qcBarWrap').classList.toggle('alto', pct >= 85);
    requestAnimationFrame(() => { $('qcBar').style.width = pct + '%'; });
    $('qcFoot').textContent = `Disponível ${BRL(p.disponivel)} de ${BRL(lim)}`
      + (num(p.saldo_conferencia) > 0 ? ` · ${BRL(p.saldo_conferencia)} em conferência` : '');
  } else {
    $('qcBarWrap').classList.add('hidden');
    const d = diasAte(p.vencimento_hoje);
    $('qcFoot').textContent = aberto === 0
      ? 'Tudo em dia ✨ nada em aberto'
      : d <= 0 ? 'A quinzena fecha hoje' : `Fecha em ${dm(p.vencimento_hoje)} · ${plural(d, 'dia')}`;
  }
  if (!l.fiado_ativo) $('qcFoot').textContent = 'Compra na quinzena pausada pela loja';

  const aviso = $('avisoLoja');
  aviso.classList.toggle('hidden', !l.aviso);
  aviso.innerHTML = l.aviso ? `<span>📣</span><span>${esc(l.aviso)}</span>` : '';
  renderHorario();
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
  let n = 0;
  itens.forEach((it) => {
    if (!produtoPorId(it.produto_id)) return;
    S.carrinho[it.produto_id] = Math.min(50, (S.carrinho[it.produto_id] || 0) + num(it.quantidade));
    n++;
  });
  if (!n) return toast('Esses itens não estão mais no cardápio', true);
  if (navigator.vibrate) navigator.vibrate(15);
  salvarCarrinho(); renderProdutos(); atualizarCarrinho(true);
  toast('Adicionado ao carrinho ✓');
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
    <article class="prod ${S.carrinho[p.id] ? 'no-carrinho' : ''}" data-prod="${p.id}">
      <div class="prod-foto">
        ${imgHTML(p)}
        ${popIds.has(p.id) ? '<span class="selo selo-pop">🔥 Mais pedido</span>' : favIds.has(p.id) ? '<span class="selo selo-fav">❤️ Você ama</span>' : ''}
      </div>
      <div class="prod-info">
        <h3 class="prod-nome">${esc(p.nome)}</h3>
        ${p.descricao ? `<p class="prod-desc">${esc(p.descricao)}</p>` : ''}
        ${num(p.popular) >= 3 ? `<p class="prod-prova">🔥 ${plural(num(p.popular), 'pedido')} no último mês</p>` : ''}
        <div class="prod-foot">
          ${precoHTML(p.preco)}
          <div data-ctl="${p.id}">${controleHTML(p.id)}</div>
        </div>
      </div>
    </article>`;

  // o campeão de vendas do mês, em destaque (só se ele realmente vende)
  const top = [...S.produtos].sort((a, b) => num(b.popular) - num(a.popular))[0];
  const destaque = S.cat === 'todas' && !q && top && num(top.popular) >= 3 ? `
    <article class="destaque" data-prod="${top.id}">
      ${imgHTML(top, 'destaque-img')}
      <div class="destaque-info">
        <span class="destaque-kicker">🔥 O queridinho do mês</span>
        <h2>${esc(top.nome)}</h2>
        <p>${plural(num(top.popular), 'pedido')} nos últimos 30 dias</p>
        <div class="destaque-foot">${precoHTML(top.preco, true)}<div data-ctl="${top.id}">${controleHTML(top.id)}</div></div>
      </div>
    </article>` : '';

  if (S.cat === 'todas' && !q && categorias().length > 1) {
    const grupos = {};
    lista.forEach((p) => { (grupos[p.categoria || 'Cardápio'] = grupos[p.categoria || 'Cardápio'] || []).push(p); });
    $('listaProdutos').innerHTML = destaque + Object.entries(grupos)
      .sort(([a], [b]) => pesoCategoria(a) - pesoCategoria(b) || a.localeCompare(b)).map(([c, ps]) =>
      `<h2 class="cat-titulo">${esc(c)}</h2><div class="grid">${ps.map(card).join('')}</div>`).join('');
  } else {
    $('listaProdutos').innerHTML = destaque + `<div class="grid">${lista.map(card).join('')}</div>`;
  }
  ligarControles($('listaProdutos'));
}

// preço com "R$" pequeno e centavos sobrescritos: lê mais rápido e parece menor
function precoHTML(v, grande = false) {
  const [r, c] = num(v).toFixed(2).split('.');
  return `<span class="preco ${grande ? 'preco-g' : ''}"><small>R$</small>${Number(r).toLocaleString('pt-BR')}<sup>,${c}</sup></span>`;
}

function controleHTML(id, pequeno = false) {
  const q = S.carrinho[id] || 0;
  if (!q) return `<button class="add" data-mais="${id}" aria-label="Adicionar"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></button>`;
  return `<div class="stepper ${pequeno ? 'stepper-sm' : ''}">
    <button data-menos="${id}" aria-label="Tirar um">${q === 1 && !pequeno ? '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>' : '−'}</button>
    <span>${q}</span>
    <button data-mais="${id}" aria-label="Mais um">+</button></div>`;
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
  return { quinzena, pix: !!l.chave_pix };
}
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
  $('pagPixInfo').textContent = disp.pix ? 'QR code na hora, sem taxa' : 'indisponível no momento';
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
  let alerta = '';
  if (S.forma === 'quinzena' && p.disponivel != null && total > num(p.disponivel)) {
    alerta = `Passa do seu limite. Disponível na quinzena: ${BRL(p.disponivel)}.${disp.pix ? ' Que tal pagar no PIX?' : ''}`;
  }
  $('pagAlerta').textContent = alerta;
  $('pagAlerta').classList.toggle('hidden', !alerta);

  const btn = $('btnConfirmar');
  const aberta = lojaAceitaPedido();
  btn.disabled = !S.forma || !!alerta || !aberta || S.enviando;
  btn.textContent = !aberta ? 'Loja fechada para pedidos'
    : S.enviando ? 'Enviando…'
      : !S.forma ? 'Escolha como pagar'
        : S.forma === 'pix' ? `Pagar ${BRL(total)} no PIX` : `Pedir na quinzena · ${BRL(total)}`;
}

// "Pra acompanhar": itens de outra categoria (bebida, sobremesa…) que o cliente ainda não pôs na sacola
function renderUpsell() {
  const naSacola = new Set(Object.keys(S.carrinho));
  const catsSacola = new Set([...naSacola].map((id) => produtoPorId(id)?.categoria || ''));
  let sug = S.produtos.filter((p) => !naSacola.has(p.id));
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
      p_forma: S.forma,
      p_obs: obsDigitada || null,
      p_chave: S.chave,
    });
    localStorage.setItem(K_FORMA, S.forma);
    S.carrinho = {}; S.chave = null; salvarCarrinho();
    $('obsPedido').value = '';
    renderProdutos(); atualizarCarrinho();
    fecharSheets(true);
    recarregarConta().catch(() => {});

    const resumo = { itens: itensPedido, total: num(r.valor_total), forma: r.forma, vencimento: r.vencimento,
      pedidoId: r.pedido_id, obs: obsDigitada, quando: new Date() };
    if (r.forma === 'pix') {
      abrirPix({ valor: num(r.valor_total), pedidos: [r.pedido_id], txid: 'PED' + r.pedido_id.replace(/-/g, '').slice(0, 12), resumo });
    } else {
      mostrarSucesso(resumo);
    }
  } catch (err) {
    toast(err.message, true);
    if (/limite|card[aá]pio|vencida/i.test(err.message)) recarregarConta().then(renderCheckout).catch(() => {});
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
function mensagemPedido(r, pixInformado, pixPendente) {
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
    ? (pixInformado ? '💠 Pagamento: *PIX pago* ✅ (mando o comprovante)' : pixPendente ? '💠 Pagamento: PIX (vou pagar pelo portal)' : '💠 Pagamento: PIX')
    : `🗓️ Pagamento: *na quinzena*${r.vencimento ? ` (fecha ${dm(r.vencimento)})` : ''}`);
  if (r.obs) linhas.push(`📝 Obs: ${r.obs}`);
  linhas.push('', 'Pedido feito pelo portal 📱');
  return linhas.join('\n');
}
function mensagemQuitacao(r) {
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
function mostrarSucesso(r, pixInformado = false, pixPendente = false) {
  const tela = $('telaSucesso');
  if (r.pixQuitacao) prepararZap(whatsLink(mensagemQuitacao(r)), false);
  else prepararZap(whatsLink(mensagemPedido(r, pixInformado, pixPendente)), true);
  if (r.pixQuitacao) {
    $('sucessoTitulo').textContent = 'PIX enviado!';
    $('sucessoTexto').textContent = 'A marmitaria vai conferir e dar baixa nos seus pedidos. Obrigado! 💚';
    $('sucessoTicket').innerHTML = `<div class="resumo-total"><span>Valor</span><span>${BRL(r.total)}</span></div>`;
  } else {
    $('sucessoTitulo').textContent = pixInformado ? 'Pedido pago! 😋' : 'Pedido feito! 😋';
    $('sucessoTexto').textContent = pixInformado
      ? 'A loja confere o PIX e já começa a preparar. Agora é só mandar no WhatsApp 👇'
      : pixPendente ? 'Seu pedido está anotado. Pague o PIX em "Meus pedidos" quando quiser. Mande no WhatsApp 👇'
        : `Anotado na sua quinzena${r.vencimento ? `, que fecha em ${dm(r.vencimento)}` : ''}. Mande no WhatsApp para a loja 👇`;
    $('sucessoTicket').innerHTML = r.itens.map((i) =>
      `<div class="det-linha"><span>${i.quantidade}× ${esc(i.produto.nome)}</span><span>${BRL(num(i.produto.preco) * i.quantidade)}</span></div>`).join('')
      + (() => {
        const taxa = Math.round((r.total - r.itens.reduce((s, i) => s + num(i.produto.preco) * i.quantidade, 0)) * 100) / 100;
        return taxa > 0 ? `<div class="det-linha sub"><span>Taxa da quinzena</span><span>${BRL(taxa)}</span></div>` : '';
      })()
      + `<div class="resumo-total"><span>${r.forma === 'pix' ? (pixPendente ? 'PIX a pagar' : 'PIX') : 'Na quinzena'}</span><span>${BRL(r.total)}</span></div>`;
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
  $('btnPagarTudo').classList.toggle('hidden', !S.perfil.loja.chave_pix);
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
    b.onclick = () => {
      const ped = S.pedidos.find((p) => p.id === b.dataset.pixPed);
      abrirPix({ valor: saldoPedido(ped), pedidos: [ped.id], txid: 'PED' + ped.id.replace(/-/g, '').slice(0, 12), resumo: { pixQuitacao: true, total: saldoPedido(ped) } });
    };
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
        ${saldo > 0 && !p.pix_informado && S.perfil.loja.chave_pix ? `<button class="btn btn-pix" data-pix-ped="${p.id}">Pagar ${BRL(saldo)}</button>` : ''}
      </div>
    </div>
  </article>`;
}

function pagarTudo() {
  const hoje = S.perfil.hoje;
  const aPagar = S.pedidos.filter((p) => saldoPedido(p) > 0 && !p.pix_informado);
  const total = Math.round(aPagar.reduce((s, p) => s + saldoPedido(p), 0) * 100) / 100;
  if (!total) return;
  abrirPix({ valor: total, pedidos: aPagar.map((p) => p.id), txid: `QZ${S.perfil.matricula}${hoje.replace(/-/g, '').slice(2)}`, resumo: { pixQuitacao: true, total } });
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
  ['cardapio', 'pedidos', 'conta'].forEach((t) => $(`tab-${t}`).classList.toggle('hidden', t !== tab));
  document.querySelectorAll('.nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  window.scrollTo({ top: 0 });
  atualizarCarrinho();
  if (tab !== 'cardapio' && Date.now() - S.ultimoLoad > 30000) recarregarConta().catch(() => {});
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
  $('loginCpf').addEventListener('input', (e) => { e.target.value = maskCPF(e.target.value); });
  $('loginMatricula').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/[^\dA-Za-z]/g, ''); });
  $('btnOlho').onclick = () => {
    const i = $('loginCpf'), mostrar = i.type === 'password';
    i.type = mostrar ? 'text' : 'password'; $('btnOlho').classList.toggle('on', mostrar);
    $('btnOlho').setAttribute('aria-label', mostrar ? 'Esconder CPF' : 'Mostrar CPF');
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
  $('cardQuinzena').onclick = () => irTab('pedidos');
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
    abrirAtalho();
  } catch (err) {
    if (S.token && semInternet(err) && abrirDoCache()) return;
    if (S.token) toast(semInternet(err) ? 'Sem internet. Conecte e tente de novo.' : err.message, true);
    mostrarLogin();
  }
});

// ---------------------------------------------------------
// AVISOS DA LOJA
// ---------------------------------------------------------
async function conferirAvisos() {
  const n = num(S.perfil?.avisos_nao_lidos);
  const antes = S.naoLidos ?? null;
  S.naoLidos = n;
  renderSino();
  if (!n) { $('avisoNovo').classList.add('hidden'); return; }
  if (antes !== null && n <= antes && S.avisos) return renderAvisoNovo();
  try {
    S.avisos = await rpc('portal_avisos') || [];
  } catch { return; }   // SQL antigo: sem avisos, o resto funciona
  renderAvisoNovo();
  if (antes !== null && n > antes) {   // chegou com o app aberto
    toast('📣 Novo aviso da loja');
    if (navigator.vibrate) navigator.vibrate([60, 60, 60]);
  }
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
  try {
    const reg = await regPortal();
    const sub = await reg.pushManager.getSubscription();
    return sub && Notification.permission === 'granted' ? 'ativo' : 'inativo';
  } catch { return 'nao'; }
}
const PUSH_HTML = {
  ativo: '<span class="pb-ico">🔔</span><div><b>Notificações ligadas</b><small>Você recebe os avisos da loja neste celular.</small></div><button class="pb-link" data-push-off>Desligar</button>',
  inativo: '<span class="pb-ico">🔕</span><div><b>Receba os avisos no celular</b><small>Cardápio do dia, promoções e lembrete da quinzena, mesmo com o app fechado.</small></div><button class="btn btn-primary btn-sm" data-push-on>Ativar</button>',
  ios: '<span class="pb-ico">📲</span><div><b>Quer receber avisos no iPhone?</b><small>Primeiro instale o app na tela de início e abra por lá.</small></div><button class="btn btn-soft btn-sm" data-push-ios>Como</button>',
  negado: '<span class="pb-ico">🔕</span><div><b>Notificações bloqueadas</b><small>Libere nas configurações do navegador (site → Notificações → Permitir).</small></div>',
};
async function renderPush() {
  const est = await estadoPush();
  document.querySelectorAll('[data-push]').forEach((el) => {
    el.classList.toggle('hidden', !PUSH_HTML[est]);
    el.innerHTML = PUSH_HTML[est] || '';
    el.querySelector('[data-push-on]')?.addEventListener('click', ativarPush);
    el.querySelector('[data-push-off]')?.addEventListener('click', () => desligarPush());
    el.querySelector('[data-push-ios]')?.addEventListener('click', () => abrirSheet('sheetIOS'));
  });
  return est;
}
async function ativarPush() {
  try {
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') { toast('Sem permissão: as notificações ficaram desligadas.', true); return renderPush(); }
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
