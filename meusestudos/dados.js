// Dados: tudo é salvo neste aparelho e também sincronizado: no claude.ai pelo banco da página, no site pelo Supabase, com login.
const COLS = ['topics', 'logs', 'exams', 'ia', 'cfg', 'run', 'pdfs'];
const LS = 'meus-estudos-1';
// B guarda tudo, de todos os cargos. S é a visão do cargo escolhido: S.topics.m1 pode ser B.topics.me_m1. Quem grava, envia e apaga usa B; as telas usam S.
const B = Object.fromEntries(COLS.map(c => [c, {}]));
const PREFS = ['me_', 'pe_', 'pi_', ...Object.keys(NOVAS).map(k => k + '_')], COMUM = new Set(['main', 'nome', 'concurso', 'avisos', 'horario']);   // os ajustes comuns valem para todos os cargos
let PREF = '';
const semPref = (c, id) => c === 'pdfs' || (c === 'cfg' && COMUM.has(id));
const bruto = (c, id) => semPref(c, id) ? id : PREF + id;
const limpo = (c, k, pf = PREF) => semPref(c, k) ? k : pf ? (k.startsWith(pf) ? k.slice(pf.length) : null) : PREFS.some(p => k.startsWith(p)) ? null : k;
const idsDe = c => Object.keys(B[c]).map(k => limpo(c, k)).filter(k => k !== null);
const S = {};   // S.topics.r8 = {...}
for (const c of COLS) {
  const tem = id => typeof id === 'string' && Object.hasOwn(B[c], bruto(c, id));
  const v = new Proxy({}, {
    get: (_, id) => tem(id) ? B[c][bruto(c, id)] : Reflect.get(Object.prototype, id), has: (_, id) => tem(id), ownKeys: () => idsDe(c),
    set(_, id, x) { B[c][bruto(c, id)] = x; if (c === 'cfg' && id === 'concurso') aplicarCargo(); return true; }, deleteProperty(_, id) { delete B[c][bruto(c, id)]; if (c === 'cfg' && id === 'concurso') aplicarCargo(); return true; },
    getOwnPropertyDescriptor: (_, id) => tem(id) ? { value: B[c][bruto(c, id)], enumerable: true, configurable: true, writable: true } : undefined,
  });
  Object.defineProperty(S, c, { enumerable: true, get: () => v, set(novo) { for (const id of idsDe(c)) delete B[c][bruto(c, id)]; for (const [id, x] of Object.entries(novo)) B[c][bruto(c, id)] = x; if (c === 'cfg') aplicarCargo(); } });
}
let pend = {};            // "colecao/id" que ainda não chegaram ao banco
let sinc = 'local';       // local | ligando | ok | erro | entrar | tabela
let db = null, enviando = false, tEnvio = 0;
let dono = '', cursor = '', maxTs = 0;   // conta dos dados deste aparelho, até onde já baixou, alteração mais nova vista

try {
  const j = JSON.parse(localStorage.getItem(LS) || '{}');
  for (const c of COLS) if (j[c]) B[c] = j[c];
  pend = j._pend || {}; dono = j._dono || ''; cursor = j._cur || ''; maxTs = j._ts || 0;
} catch { /* sem armazenamento local: segue em memória */ }

function guardarLocal() {
  try { localStorage.setItem(LS, JSON.stringify({ ...B, _pend: pend, _dono: dono, _cur: cursor, _ts: maxTs })); } catch { /* cheio ou bloqueado */ }
}
// Salva um documento (v = null apaga).
function salvar(c, id, v) {
  salvarBruto(c, bruto(c, id), v);
  if (c === 'cfg' && id === 'concurso') aplicarCargo();
}
function salvarBruto(c, k, v) {
  if (v === null) delete B[c][k]; else B[c][k] = v;
  pend[c + '/' + k] = Math.max(Date.now(), maxTs + 1) + Math.random();
  guardarLocal();
  agendarEnvio(500);
}
function agendarEnvio(ms) { if (db || sessao()) { clearTimeout(tEnvio); tEnvio = setTimeout(db ? enviar : sincronizar, ms); } }
async function enviar() {
  if (enviando || !db) return;
  enviando = true;
  let falhou = false;
  for (const k of Object.keys(pend)) {
    const marca = pend[k], [c, id] = k.split('/'), v = B[c]?.[id];
    try {
      if (v === undefined) await db.doc(k).delete(); else await db.doc(k).set(JSON.parse(JSON.stringify(v)));
      if (pend[k] === marca) delete pend[k];
    } catch (e) { console.warn('sincronização', k, e?.code); falhou = true; break; }
  }
  enviando = false;
  guardarLocal();
  sinc = falhou ? 'erro' : 'ok';
  aoSincronizar(false);
  if (Object.keys(pend).length) agendarEnvio(falhou ? 8000 : 300);
}
async function ligarBanco() {
  if (!window.claude?.use) return ligarConta();
  sinc = 'ligando'; aoSincronizar(false);
  db = await window.claude.use('db').catch(() => null);
  if (!db) { sinc = 'local'; aoSincronizar(false); return; }
  for (const c of COLS) {
    db.collection(c).onSnapshot(snap => {
      const novo = snap.metadata.fromCache ? { ...B[c] } : {};
      for (const d of snap.docs) novo[d.id] = JSON.parse(JSON.stringify(d.data()));
      for (const k of Object.keys(pend)) {          // o que ainda não foi enviado vale mais
        const [pc, id] = k.split('/');
        if (pc === c) { if (B[c][id] === undefined) delete novo[id]; else novo[id] = B[c][id]; }
      }
      const mudou = JSON.stringify(novo) !== JSON.stringify(B[c]);
      B[c] = novo; if (c === 'cfg') aplicarCargo();
      if (!snap.metadata.fromCache && sinc === 'ligando') sinc = 'ok';
      if (mudou) guardarLocal();
      aoSincronizar(mudou);
    }, () => { sinc = 'erro'; aoSincronizar(false); });
  }
  agendarEnvio(1500);
}

// ───────── conta e sincronização pelo Supabase ─────────
// A chave é a pública (anon). Quem protege os dados são as regras de supabase.sql: cada conta só alcança as próprias linhas.
const SUPA = 'https://prymfwgsbhoniyqvzpqh.supabase.co';
const SUPA_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InByeW1md2dzYmhvbml5cXZ6cHFoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg1OTg3ODQsImV4cCI6MjExNDE3NDc4NH0.AY9dUfYKUMChjbKGPVmG967lfjgbLBOYtbeD0sjLW2w';
// ID do cliente OAuth do Google (termina em .apps.googleusercontent.com). É público; a chave secreta nunca entra aqui. Vazio, o botão do Google não aparece.
const GOOGLE_ID = '420952173567-v17175eco30mf1b98vu6iartbvv97o0u.apps.googleusercontent.com';
const LSS = 'meus-estudos-sessao';
let tokenNovaSenha = '', recado = '', rodada = null;
function sessao() { try { return window.claude?.use ? null : JSON.parse(localStorage.getItem(LSS) || 'null'); } catch { return null; } }
function guardarSessao(j) {
  if (!j) return localStorage.removeItem(LSS);
  localStorage.setItem(LSS, JSON.stringify({ at: j.access_token, rt: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, uid: j.user.id, email: j.user.email }));
}
const falha = (code, status) => Object.assign(new Error(code), { code, status });
async function api(rota, { metodo = 'POST', corpo, token, cab } = {}) {
  let r;
  try {
    r = await fetch(SUPA + rota, { method: metodo, signal: AbortSignal.timeout(15000), headers: { apikey: SUPA_KEY, 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...cab }, body: corpo ? JSON.stringify(corpo) : undefined });
  } catch { throw falha('rede', 0); }
  const j = await r.json().catch(() => null);
  if (!r.ok) throw falha(j?.error_code || j?.code || 'http', r.status);
  return j;
}
async function token() {
  const renovar = async () => {
    const s = sessao(); if (!s) throw falha('sessao', 401);
    if (s.exp - 60000 > Date.now()) return s.at;
    try {
      const j = await api('/auth/v1/token?grant_type=refresh_token', { corpo: { refresh_token: s.rt } });
      if (sessao()?.uid !== s.uid) throw falha('mudou', 0);
      guardarSessao(j); return j.access_token;
    } catch (x) { if (x.status >= 400 && x.status < 500 && x.status !== 429) { guardarSessao(null); throw falha('sessao', 401); } throw x; }
  };
  return navigator.locks ? navigator.locks.request('meus-estudos-token', renovar) : renovar();   // duas abas não renovam ao mesmo tempo
}
// Compara sem depender da ordem das chaves, que o banco não preserva.
const igual = (a, b) => { const o = x => x && typeof x === 'object' ? (Array.isArray(x) ? x.map(o) : Object.fromEntries(Object.keys(x).sort().map(k => [k, o(x[k])]))) : x; return JSON.stringify(o(a)) === JSON.stringify(o(b)); };
function receber(l) {
  let mudou = false;
  for (const { col, id, v, ts } of l) {
    if (!COLS.includes(col) || !/^[\w-]+$/.test(id)) continue;
    const k = col + '/' + id; maxTs = Math.max(maxTs, ts);
    if (k in pend && Math.floor(pend[k]) >= ts) continue;      // a alteração daqui é mais nova
    delete pend[k];
    if (v === null ? B[col][id] === undefined || B[col][id] === null : igual(v, B[col][id])) continue;
    if (v === null) delete B[col][id]; else B[col][id] = v;
    mudou = true;
  }
  if (mudou) aplicarCargo();
  return mudou;
}
function sincronizar() { return rodada ||= rodar().finally(() => { rodada = null; }); }
async function rodar() {
  const uid = sessao()?.uid; let mudou = false;
  if (!uid || uid !== dono) return;
  const mesma = () => { if (sessao()?.uid !== uid || dono !== uid) throw falha('mudou', 0); };
  try {
    const desde = cursor ? '&up=gte.' + encodeURIComponent(new Date(Date.parse(cursor) - 10000).toISOString()) : '';
    for (let i = 0, n = 500; n === 500; i += n) {
      const t = await token(), l = await api(`/rest/v1/estudos_docs?select=col,id,v,ts,up&order=up,col,id&limit=500&offset=${i}${desde}`, { metodo: 'GET', token: t });
      mesma(); mudou = receber(l) || mudou; n = l.length;
      if (n) cursor = l.at(-1).up;
    }
    for (let ks; (ks = Object.keys(pend).slice(0, 200)).length;) {
      const marcas = ks.map(k => pend[k]);
      const corpo = ks.map((k, i) => { const [col, id] = k.split('/'); return { user_id: uid, col, id, v: B[col]?.[id] ?? null, ts: Math.floor(marcas[i]) }; });
      const t = await token(); mesma();
      await api('/rest/v1/estudos_docs?on_conflict=user_id,col,id', { corpo, token: t, cab: { Prefer: 'resolution=merge-duplicates,return=minimal' } });
      mesma(); ks.forEach((k, i) => { if (pend[k] === marcas[i]) delete pend[k]; });
    }
    sinc = 'ok';
  } catch (x) {
    if (x.code === 'mudou') return;
    console.warn('sincronização', x.code);
    sinc = x.code === 'sessao' || x.status === 401 ? 'entrar' : x.code === 'PGRST205' || x.code === '42P01' ? 'tabela' : 'erro';
  }
  guardarLocal(); aoSincronizar(false); if (mudou) aoSincronizar(true);
}
async function ligarConta() {
  const h = new URLSearchParams(location.hash.slice(1));      // volta dos links enviados por e-mail
  if (h.has('access_token') || h.has('error_code')) {
    if (h.get('type') === 'recovery') tokenNovaSenha = h.get('access_token');
    else recado = h.has('error_code') ? 'Esse link venceu ou já foi usado. Peça outro.' : 'E-mail confirmado. Agora é só entrar.';
    history.replaceState(null, '', location.pathname + location.search + '#hoje');
  }
  setInterval(() => { if (!document.hidden && sessao()) sincronizar(); }, 30000);
  addEventListener('online', () => sincronizar());
  if (!sessao()) { sinc = dono ? 'entrar' : 'local'; aoSincronizar(false); return; }
  sinc = 'ligando'; aoSincronizar(false);
  await sincronizar();
}
const entrar = async (email, senha) => assumir(await api('/auth/v1/token?grant_type=password', { corpo: { email, password: senha } }));
const entrarGoogle = async (id_token, nonce) => assumir(await api('/auth/v1/token?grant_type=id_token', { corpo: { provider: 'google', id_token, nonce } }));
function assumir(j) {
  if (dono && dono !== j.user.id) throw falha('outra_conta', 0);
  if (!dono) { dono = j.user.id; cursor = ''; for (const c of COLS) for (const id in B[c]) pend[c + '/' + id] ??= 1; }   // junta o que já havia neste aparelho
  guardarSessao(j); guardarLocal(); sinc = 'ligando'; aoSincronizar(false); depoisGuardar();
}
const VOLTA = () => '?redirect_to=' + encodeURIComponent(location.origin + location.pathname);
const criarConta = (email, senha) => api('/auth/v1/signup' + VOLTA(), { corpo: { email, password: senha } });
const pedirSenha = email => api('/auth/v1/recover' + VOLTA(), { corpo: { email } });
async function trocarSenha(senha) { await api('/auth/v1/user', { metodo: 'PUT', corpo: { password: senha }, token: tokenNovaSenha }); tokenNovaSenha = ''; }
// Sair tira os dados deste aparelho; eles continuam na conta.
function sair() {
  const s = sessao(); if (s) api('/auth/v1/logout?scope=local', { token: s.at }).catch(() => {});
  guardarSessao(null); clearTimeout(tEnvio);
  for (const c of COLS) B[c] = {}; aplicarCargo(); pend = {}; dono = cursor = ''; maxTs = 0; sinc = 'local'; guardarLocal();
  limparBaixados(true); Acesso = {}; aplicarConteudo([]); fo.l = fo.d = null; fo.id = ''; Object.assign(ad, { r: null, us: null, d: null, u: '', log: null, den: null }); ui.escolher = false; ui.cid = null; try { localStorage.removeItem(LSC); } catch { /* sem armazenamento */ }
}
// Recomeçar: apaga o progresso (aqui e na conta) e devolve uma função que desfaz. Só ficam a aparência, o nome nas salas, o horário de estudo e as apostilas anexadas.
const fica = (c, id) => c === 'pdfs' || (c === 'cfg' && ['nome', 'concurso', 'avisos', 'horario'].includes(id));
function zerar() {
  const antes = JSON.parse(JSON.stringify(B)), t = Math.max(Date.now(), maxTs + 1);
  for (const c of COLS) for (const id of Object.keys(B[c])) if (!fica(c, id)) { delete B[c][id]; pend[c + '/' + id] = t + Math.random(); }
  if (antes.cfg.main) { const { tema = 'suave', letra, tv = 0 } = antes.cfg.main; salvar('cfg', 'main', { tema, ...(letra && { letra }), tv, ed: 1 }); }
  guardarLocal(); agendarEnvio(500);
  return () => { for (const c of COLS) for (const id of Object.keys(B[c])) if (!fica(c, id) && !(id in antes[c])) salvarBruto(c, id, null);
    for (const c of COLS) for (const [id, v] of Object.entries(antes[c])) if (!fica(c, id)) salvarBruto(c, id, v); };
}
