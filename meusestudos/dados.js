// Dados: tudo é salvo neste aparelho e, quando a página roda no claude.ai, também sincronizado entre aparelhos.
const COLS = ['topics', 'logs', 'exams', 'ia', 'cfg', 'run'];
const LS = 'meus-estudos-1';
const S = Object.fromEntries(COLS.map(c => [c, {}]));   // S.topics.r8 = {...}
let pend = {};            // "colecao/id" que ainda não chegaram ao banco
let sinc = 'local';       // local | ligando | ok | erro
let db = null, enviando = false, tEnvio = 0;

try {
  const j = JSON.parse(localStorage.getItem(LS) || '{}');
  for (const c of COLS) if (j[c]) S[c] = j[c];
  pend = j._pend || {};
} catch { /* sem armazenamento local: segue em memória */ }

function guardarLocal() {
  try { localStorage.setItem(LS, JSON.stringify({ ...S, _pend: pend })); } catch { /* cheio ou bloqueado */ }
}
// Salva um documento (v = null apaga).
function salvar(c, id, v) {
  if (v === null) delete S[c][id]; else S[c][id] = v;
  pend[c + '/' + id] = Date.now() + Math.random();
  guardarLocal();
  agendarEnvio(500);
}
function agendarEnvio(ms) { if (db) { clearTimeout(tEnvio); tEnvio = setTimeout(enviar, ms); } }
async function enviar() {
  if (enviando || !db) return;
  enviando = true;
  let falhou = false;
  for (const k of Object.keys(pend)) {
    const marca = pend[k], [c, id] = k.split('/'), v = S[c]?.[id];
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
  if (!window.claude?.use) return;
  sinc = 'ligando'; aoSincronizar(false);
  db = await window.claude.use('db').catch(() => null);
  if (!db) { sinc = 'local'; aoSincronizar(false); return; }
  for (const c of COLS) {
    db.collection(c).onSnapshot(snap => {
      const novo = snap.metadata.fromCache ? { ...S[c] } : {};
      for (const d of snap.docs) novo[d.id] = JSON.parse(JSON.stringify(d.data()));
      for (const k of Object.keys(pend)) {          // o que ainda não foi enviado vale mais
        const [pc, id] = k.split('/');
        if (pc === c) { if (S[c][id] === undefined) delete novo[id]; else novo[id] = S[c][id]; }
      }
      const mudou = JSON.stringify(novo) !== JSON.stringify(S[c]);
      S[c] = novo;
      if (!snap.metadata.fromCache && sinc === 'ligando') sinc = 'ok';
      if (mudou) guardarLocal();
      aoSincronizar(mudou);
    }, () => { sinc = 'erro'; aoSincronizar(false); });
  }
  agendarEnvio(1500);
}
