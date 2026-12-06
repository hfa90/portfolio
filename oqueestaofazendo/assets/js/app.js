/* O que estão Fazendo? — SPA sem build (vanilla JS) */
(() => {
'use strict';

/* =========================================================
   Config & constantes
   ========================================================= */
const CFG = window.OQEF_CONFIG || {};
const sb = (window.supabase && CFG.SUPABASE_URL)
  ? window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, { auth: { persistSession: true, detectSessionInUrl: true } })
  : null;

const SENADO = 'https://legis.senado.leg.br/dadosabertos';
const CAMARA = 'https://dadosabertos.camara.leg.br/api/v2';
const IBGE   = 'https://servicodados.ibge.gov.br/api/v1/localidades';
const LEG_START = '2023-02-01';
const BASE = location.origin + location.pathname.replace(/index\.html$/, '');

const UFS = [
  ['AC','Acre','N'],['AL','Alagoas','NE'],['AP','Amapá','N'],['AM','Amazonas','N'],['BA','Bahia','NE'],
  ['CE','Ceará','NE'],['DF','Distrito Federal','CO'],['ES','Espírito Santo','SE'],['GO','Goiás','CO'],
  ['MA','Maranhão','NE'],['MT','Mato Grosso','CO'],['MS','Mato Grosso do Sul','CO'],['MG','Minas Gerais','SE'],
  ['PA','Pará','N'],['PB','Paraíba','NE'],['PR','Paraná','S'],['PE','Pernambuco','NE'],['PI','Piauí','NE'],
  ['RJ','Rio de Janeiro','SE'],['RN','Rio Grande do Norte','NE'],['RS','Rio Grande do Sul','S'],
  ['RO','Rondônia','N'],['RR','Roraima','N'],['SC','Santa Catarina','S'],['SP','São Paulo','SE'],
  ['SE','Sergipe','NE'],['TO','Tocantins','N']
].map(([sigla, nome, regiao]) => ({ sigla, nome, regiao }));
const UF = Object.fromEntries(UFS.map(u => [u.sigla, u]));
const REGIAO = { N: 'Norte', NE: 'Nordeste', CO: 'Centro-Oeste', SE: 'Sudeste', S: 'Sul' };

// mapa estilizado em grade (linha, coluna)
const TILES = {
  RR:[0,1], AP:[0,3],
  AM:[1,1], PA:[1,2], MA:[1,3], CE:[1,4], RN:[1,5],
  AC:[2,0], RO:[2,1], TO:[2,2], PI:[2,3], PE:[2,4], PB:[2,5],
  MT:[3,1], GO:[3,2], DF:[3,3], BA:[3,4], AL:[3,5],
  MS:[4,1], MG:[4,2], ES:[4,3], SE:[4,4],
  PR:[5,1], SP:[5,2], RJ:[5,3],
  SC:[6,1], RS:[7,1]
};

const ASSEMBLEIAS = {
  AC:'https://www.al.ac.leg.br', AL:'https://www.al.al.leg.br', AP:'https://www.al.ap.leg.br', AM:'https://www.aleam.gov.br',
  BA:'https://www.al.ba.gov.br', CE:'https://www.al.ce.gov.br', DF:'https://www.cl.df.gov.br', ES:'https://www.al.es.gov.br',
  GO:'https://portal.al.go.leg.br', MA:'https://www.al.ma.leg.br', MT:'https://www.al.mt.gov.br', MS:'https://www.al.ms.gov.br',
  MG:'https://www.almg.gov.br', PA:'https://www.alepa.pa.gov.br', PB:'https://www.al.pb.leg.br', PR:'https://www.assembleia.pr.leg.br',
  PE:'https://www.alepe.pe.gov.br', PI:'https://www.al.pi.leg.br', RJ:'https://www.alerj.rj.gov.br', RN:'https://www.al.rn.leg.br',
  RS:'https://ww4.al.rs.gov.br', RO:'https://www.al.ro.leg.br', RR:'https://www.al.rr.leg.br', SC:'https://www.alesc.sc.gov.br',
  SP:'https://www.al.sp.gov.br', SE:'https://www.al.se.leg.br', TO:'https://www.al.to.leg.br'
};

const SENADO_TIPOS_RELEVANTES = /Projeto de Lei|Proposta de Emenda|Medida Provis|Decreto Legislativo|Projeto de Resolu/i;

const PROVOCA = [
  'Eles foram eleitos por você. Agora é a sua vez de olhar.',
  'Quem não é visto, não é lembrado. E quem não é fiscalizado…',
  'Seu voto foi em outubro. A fiscalização é todo dia.',
  'Spoiler: eles leem os comentários.'
];

/* =========================================================
   Utilitários
   ========================================================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const https = u => u ? String(u).replace(/^http:\/\//, 'https://') : '';
const initials = n => String(n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const money = v => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const isoDaysAgo = d => new Date(Date.now() - d * 864e5).toISOString().slice(0, 10);
const pick = a => a[Math.floor(Math.random() * a.length)];
function fmtDate(d) {
  if (!d) return '';
  const x = new Date(String(d).length === 10 ? d + 'T12:00:00' : d);
  return isNaN(x) ? d : x.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}
function ago(d) {
  const s = (Date.now() - new Date(d).getTime()) / 1000;
  if (s < 60) return 'agora';
  if (s < 3600) return `há ${Math.floor(s / 60)} min`;
  if (s < 86400) return `há ${Math.floor(s / 3600)} h`;
  if (s < 86400 * 7) return `há ${Math.floor(s / 86400)} d`;
  return fmtDate(d);
}
function toast(msg, ms = 2600) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), ms);
}
const withTimeout = (p, ms = 9000) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('timeout')), ms))]);
const ICON = {
  chat: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="currentColor" d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8l-4 4V6a2 2 0 0 1 2-2Z" opacity=".9"/></svg>',
  share: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M18 16a3 3 0 0 0-2.4 1.2l-6.7-3.4a3 3 0 0 0 0-1.6l6.7-3.4A3 3 0 1 0 15 7l-6.7 3.4a3 3 0 1 0 0 3.2L15 17a3 3 0 1 0 3-1Z"/></svg>',
  heart: '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M12 21s-7.5-4.6-9.5-9.2C1 8.3 3.2 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.8 0 6 3.8 4.5 7.3C19.5 16.4 12 21 12 21Z"/></svg>',
  ext: '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M14 3h7v7h-2V6.4l-9.3 9.3-1.4-1.4L17.6 5H14V3ZM5 5h6v2H5v12h12v-6h2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7Zm0 4.5A2.5 2.5 0 1 0 12 11.5 2.5 2.5 0 0 0 12 6.5Z"/></svg>',
};

/* ---------- cache de requisições ---------- */
// muda a ordem dos parâmetros (outra chave de cache na CDN, mesmo resultado)
function rotateParams(url, n) {
  const [base, qs] = url.split('?'); if (!qs) return url;
  const parts = qs.split('&'); for (let k = 0; k < n % parts.length; k++) parts.push(parts.shift());
  return base + '?' + parts.join('&');
}
const mem = new Map();
async function getJSON(url, ttl = 300) {
  const k = 'c:' + url, now = Date.now();
  const m = mem.get(k); if (m && m.t > now) return m.v;
  try { const s = sessionStorage.getItem(k); if (s) { const o = JSON.parse(s); if (o.t > now) { mem.set(k, o); return o.v; } } } catch {}
  // a CDN da Câmara às vezes responde sem cabeçalho CORS: tenta de novo algumas vezes
  let v, lastErr;
  for (let i = 0; i < 4; i++) {
    try {
      const r = await withTimeout(fetch(i ? rotateParams(url, i) : url, { headers: { Accept: 'application/json' } }), 15000);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      v = await r.json(); lastErr = null; break;
    } catch (e) { lastErr = e; if (/HTTP 4\d\d/.test(e.message)) break; await new Promise(res => setTimeout(res, 350 * (i + 1))); }
  }
  if (lastErr) throw lastErr;
  const o = { t: now + ttl * 1000, v };
  mem.set(k, o);
  try { sessionStorage.setItem(k, JSON.stringify(o)); } catch {}
  return v;
}

/* =========================================================
   Camada de dados (APIs oficiais + Supabase)
   ========================================================= */
async function senadores() {
  const d = await getJSON(`${SENADO}/senador/lista/atual.json`, 3600);
  return [].concat(d?.ListaParlamentarEmExercicio?.Parlamentares?.Parlamentar || []).map(p => {
    const i = p.IdentificacaoParlamentar;
    return { casa: 'senado', id: i.CodigoParlamentar, nome: i.NomeParlamentar, nomeCompleto: i.NomeCompletoParlamentar,
      partido: i.SiglaPartidoParlamentar, uf: i.UfParlamentar, foto: https(i.UrlFotoParlamentar),
      url: https(i.UrlPaginaParlamentar), email: i.EmailParlamentar, cargo: i.SexoParlamentar === 'Feminino' ? 'Senadora' : 'Senador' };
  }).sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
}
const camDep = p => ({ casa: 'camara', id: p.id, nome: p.nome, partido: p.siglaPartido, uf: p.siglaUf, foto: p.urlFoto, email: p.email, cargo: 'Deputado(a) Federal' });
async function deputadosFederais(uf) {
  const d = await getJSON(`${CAMARA}/deputados?siglaUf=${uf}&itens=100&ordem=ASC&ordenarPor=nome`, 3600);
  return d.dados.map(camDep);
}
async function todosDeputados() {
  const d = await getJSON(`${CAMARA}/deputados?ordenarPor=nome&ordem=ASC&itens=600`, 3600);
  return d.dados.map(camDep);
}
async function municipios(uf) {
  const d = await getJSON(`${IBGE}/estados/${uf}/municipios?orderBy=nome`, 86400);
  return d.map(m => ({ id: m.id, nome: m.nome }));
}
async function locais(filter) {
  if (!sb) return [];
  let q = sb.from('parlamentares_locais').select('*').eq('ativo', true).order('nome');
  for (const [k, v] of Object.entries(filter)) q = q.eq(k, v);
  const { data, error } = await withTimeout(q);
  if (error) throw error;
  return (data || []).map(localParl);
}
function localParl(x) {
  return { casa: 'local', id: x.id, nome: x.nome, partido: x.partido, uf: x.uf, foto: x.foto_url, email: x.email, url: x.url_oficial,
    municipio: x.municipio_nome, municipioId: x.municipio_ibge, tipo: x.casa,
    cargo: x.casa === 'assembleia' ? (x.uf === 'DF' ? 'Deputado(a) Distrital' : 'Deputado(a) Estadual') : 'Vereador(a)' };
}

async function getParl(casa, id) {
  if (casa === 'senado') {
    const p = (await senadores()).find(x => String(x.id) === String(id));
    if (p) return p;
    const d = await getJSON(`${SENADO}/senador/${id}.json`, 3600);
    const i = d?.DetalheParlamentar?.Parlamentar?.IdentificacaoParlamentar;
    if (!i) throw new Error('não encontrado');
    return { casa, id, nome: i.NomeParlamentar, nomeCompleto: i.NomeCompletoParlamentar, partido: i.SiglaPartidoParlamentar,
      uf: i.UfParlamentar, foto: https(i.UrlFotoParlamentar), url: https(i.UrlPaginaParlamentar), email: i.EmailParlamentar, cargo: 'Senador(a)', exercicio: false };
  }
  if (casa === 'camara') {
    let d;
    try { d = (await getJSON(`${CAMARA}/deputados/${id}`, 3600)).dados; }
    catch {
      // o endpoint de detalhe às vezes vem sem CORS: cai para a listagem (que sempre tem)
      let l = (await getJSON(`${CAMARA}/deputados?id=${id}`, 3600)).dados;
      if (!l.length) l = (await getJSON(`${CAMARA}/deputados?id=${id}&idLegislatura=57`, 3600)).dados;
      if (!l.length) throw new Error('Deputado não encontrado');
      return { ...camDep(l[0]), url: `https://www.camara.leg.br/deputados/${id}` };
    }
    const s = d.ultimoStatus || {};
    return { casa, id, nome: s.nomeEleitoral || s.nome, nomeCompleto: d.nomeCivil, partido: s.siglaPartido, uf: s.siglaUf,
      foto: s.urlFoto, email: s.email || s.gabinete?.email, url: `https://www.camara.leg.br/deputados/${id}`,
      cargo: 'Deputado(a) Federal', situacao: s.situacao };
  }
  if (!sb) throw new Error('Supabase indisponível');
  const { data, error } = await withTimeout(sb.from('parlamentares_locais').select('*').eq('id', id).single());
  if (error) throw error;
  return localParl(data);
}

const senProc = x => ({ casa: 'senado', id: x.id, sigla: x.identificacao, tipo: x.tipoDocumento, ementa: x.ementa,
  data: x.dataApresentacao, situacao: x.situacaoAtual, autoria: x.autoria, url: x.urlDocumento });
const camProp = x => ({ casa: 'camara', id: x.id, sigla: `${x.siglaTipo} ${x.numero}/${x.ano}`, tipo: x.siglaTipo, ementa: x.ementa, data: x.dataApresentacao });
const locProp = x => ({ casa: 'local', id: x.id, sigla: x.sigla, tipo: x.tipo, ementa: x.ementa, data: x.data_apresentacao, situacao: x.situacao, url: x.url });

async function materiasDe(p) {
  if (p.casa === 'senado') {
    const d = await getJSON(`${SENADO}/processo?codigoParlamentarAutor=${p.id}&dataInicioApresentacao=${LEG_START}`, 900);
    return d.map(senProc).sort((a, b) => String(b.data).localeCompare(String(a.data)) || b.id - a.id).slice(0, 60);
  }
  if (p.casa === 'camara') {
    const q = `${CAMARA}/proposicoes?idDeputadoAutor=${p.id}&dataApresentacaoInicio=${LEG_START}&ordem=DESC&ordenarPor=id`;
    const [all, leis] = await Promise.all([getJSON(`${q}&itens=60`, 900), getJSON(`${q}&itens=60&siglaTipo=PL,PLP,PEC,PDL,MPV`, 900).catch(() => ({ dados: [] }))]);
    const seen = new Set();
    return [...all.dados, ...leis.dados].filter(x => !seen.has(x.id) && seen.add(x.id)).sort((a, b) => b.id - a.id).map(camProp);
  }
  if (!sb) return [];
  const { data } = await withTimeout(sb.from('proposicoes_locais').select('*').eq('parlamentar_id', p.id).order('data_apresentacao', { ascending: false }).limit(60));
  return (data || []).map(locProp);
}

async function getMateria(casa, id) {
  if (casa === 'camara') {
    const [d, au, tr] = await Promise.all([
      getJSON(`${CAMARA}/proposicoes/${id}`, 900),
      getJSON(`${CAMARA}/proposicoes/${id}/autores`, 3600).catch(() => ({ dados: [] })),
      getJSON(`${CAMARA}/proposicoes/${id}/tramitacoes`, 900).catch(() => ({ dados: [] }))
    ]);
    const x = d.dados, st = x.statusProposicao || {};
    return {
      casa, id, sigla: `${x.siglaTipo} ${x.numero}/${x.ano}`, tipo: x.descricaoTipo || x.siglaTipo, ementa: x.ementa,
      detalhe: x.ementaDetalhada, data: x.dataApresentacao, situacao: st.descricaoSituacao || st.descricaoTramitacao,
      local: st.siglaOrgao, ultima: st.dataHora, despacho: st.despacho, url: x.urlInteiroTeor,
      pagina: `https://www.camara.leg.br/proposicoesWeb/fichadetramitacao?idProposicao=${id}`,
      autores: (au.dados || []).map(a => {
        const m = /deputados\/(\d+)/.exec(a.uri || '');
        return { nome: a.nome, tipo: a.tipoAutor, link: m ? `#/p/camara/${m[1]}` : null };
      }),
      tramitacoes: (tr.dados || []).slice().sort((a, b) => String(b.dataHora).localeCompare(String(a.dataHora))).slice(0, 8)
        .map(t => ({ data: t.dataHora, titulo: t.descricaoTramitacao, texto: t.despacho, orgao: t.siglaOrgao }))
    };
  }
  if (casa === 'senado') {
    const x = await getJSON(`${SENADO}/processo/${id}`, 900);
    const doc = x.documento || {};
    return {
      casa, id, sigla: x.identificacao, tipo: x.descricaoSigla || doc.tipo, ementa: x.conteudo?.ementa, data: doc.dataApresentacao || x.dataInicioEfetivo,
      situacao: x.situacaoAtual, tramitando: x.tramitando, url: doc.url,
      pagina: x.codigoMateria ? `https://www25.senado.leg.br/web/atividade/materias/-/materia/${x.codigoMateria}` : null,
      autores: (doc.autoria || []).map(a => ({
        nome: `${a.autor}${a.siglaPartido ? ` (${a.siglaPartido}/${a.uf})` : ''}`, tipo: a.descricaoTipo,
        link: a.codigoParlamentar && a.siglaTipo === 'SENADOR' ? `#/p/senado/${a.codigoParlamentar}` : null
      })),
      tramitacoes: []
    };
  }
  if (!sb) throw new Error('Supabase indisponível');
  const { data, error } = await withTimeout(sb.from('proposicoes_locais').select('*, parlamentares_locais(id,nome,partido,uf)').eq('id', id).single());
  if (error) throw error;
  const p = data.parlamentares_locais;
  return { ...locProp(data), autores: p ? [{ nome: `${p.nome}${p.partido ? ` (${p.partido}/${p.uf})` : ''}`, link: `#/p/local/${p.id}` }] : [], tramitacoes: [] };
}

async function feedNacional() {
  const [c, s] = await Promise.allSettled([
    getJSON(`${CAMARA}/proposicoes?siglaTipo=PL,PEC,PLP,MPV,PDL&ordem=DESC&ordenarPor=id&itens=20`, 120),
    getJSON(`${SENADO}/processo?dataInicioApresentacao=${isoDaysAgo(12)}`, 120)
  ]);
  const cam = c.status === 'fulfilled' ? c.value.dados.map(camProp) : [];
  const sen = s.status === 'fulfilled'
    ? s.value.filter(x => SENADO_TIPOS_RELEVANTES.test(x.tipoDocumento || '')).map(senProc)
        .sort((a, b) => String(b.data).localeCompare(String(a.data)) || b.id - a.id).slice(0, 20)
    : [];
  return { cam, sen, ok: c.status === 'fulfilled' || s.status === 'fulfilled' };
}

/* =========================================================
   Estado de autenticação
   ========================================================= */
let session = null, profile = null;
async function loadProfile() {
  profile = null;
  if (!sb || !session) return;
  const { data } = await sb.from('profiles').select('display_name,uf').eq('id', session.user.id).maybeSingle();
  profile = data || { display_name: session.user.user_metadata?.display_name || session.user.email.split('@')[0] };
}
function renderAuthSlot() {
  const slot = $('#authSlot');
  if (session) {
    const n = profile?.display_name || session.user.email;
    slot.innerHTML = `<button class="btn btn-ghost btn-sm" id="meBtn" title="Sair da conta"><span class="avatar" style="width:24px;height:24px;font-size:11px">${esc(initials(n))}</span>${esc(n.split(' ')[0])}</button>`;
    $('#meBtn').onclick = async () => { if (confirm('Sair da sua conta?')) { await sb.auth.signOut(); toast('Até logo! Continue de olho 👀'); } };
  } else {
    slot.innerHTML = `<button class="btn btn-dark btn-sm" id="loginBtn">Entrar</button>`;
    $('#loginBtn').onclick = () => openAuth();
  }
}
const authListeners = new Set();
if (sb) {
  sb.auth.onAuthStateChange(async (_e, s) => {
    session = s; await loadProfile(); renderAuthSlot();
    authListeners.forEach(fn => { try { fn(); } catch {} });
  });
}
function requireAuth(reason) {
  if (session) return true;
  openAuth(reason); return false;
}

/* =========================================================
   Modal genérico
   ========================================================= */
const modal = $('#modal');
let lastFocus = null;
function openModal(html, cls = '') {
  lastFocus = document.activeElement;
  modal.innerHTML = `<div class="sheet ${cls}" role="dialog" aria-modal="true">${html}</div>`;
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  const f = modal.querySelector('input,textarea,button:not(.x)'); f && setTimeout(() => f.focus(), 30);
  $$('.x', modal).forEach(b => b.onclick = closeModal);
  return modal.firstElementChild;
}
function closeModal() {
  modal.hidden = true; modal.innerHTML = ''; document.body.style.overflow = '';
  lastFocus && lastFocus.focus && lastFocus.focus();
}
modal.addEventListener('mousedown', e => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !modal.hidden) closeModal();
  if ((e.key === '/' || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) && modal.hidden && !/input|textarea/i.test(document.activeElement.tagName)) {
    e.preventDefault(); openSearch();
  }
});

/* ---------- Cadastro / login ---------- */
function openAuth(reason) {
  if (!sb) return toast('Comentários indisponíveis no momento.');
  let mode = 'signup';
  const sheet = openModal(`
    <div class="sheet-h"><h3>Bora participar 🗣️</h3><button class="x" aria-label="Fechar">×</button></div>
    <div class="sheet-b">
      <p class="muted" style="margin:0 0 14px">${esc(reason || 'Pra comentar e votar no termômetro, é só um cadastro rapidinho. Ver tudo continua livre.')}</p>
      <div class="seg"><button data-m="signup" class="on">Criar conta</button><button data-m="login">Já tenho conta</button></div>
      <form id="authForm" novalidate>
        <div class="field" data-only="signup"><label for="fName">Como quer aparecer?</label><input class="input" id="fName" maxlength="40" placeholder="Ex.: Maria de Campinas" autocomplete="nickname"></div>
        <div class="field"><label for="fEmail">E-mail</label><input class="input" id="fEmail" type="email" required placeholder="voce@email.com" autocomplete="email"></div>
        <div class="field"><label for="fPass">Senha</label><input class="input" id="fPass" type="password" minlength="6" required placeholder="mínimo 6 caracteres" autocomplete="new-password"></div>
        <div class="err" id="authErr"></div>
        <button class="btn btn-dark" style="width:100%" id="authGo">Criar conta e comentar</button>
        <p class="fine center"><button type="button" class="linkbtn" id="magic">Prefiro receber um link mágico por e-mail</button></p>
        <p class="fine">Ao continuar você concorda em comentar com respeito. Ataques pessoais, discurso de ódio e fake news são removidos.</p>
      </form>
    </div>`);
  const setMode = m => {
    mode = m;
    $$('.seg button', sheet).forEach(b => b.classList.toggle('on', b.dataset.m === m));
    $$('[data-only="signup"]', sheet).forEach(el => el.hidden = m !== 'signup');
    $('#authGo').textContent = m === 'signup' ? 'Criar conta e comentar' : 'Entrar';
    $('#fPass').autocomplete = m === 'signup' ? 'new-password' : 'current-password';
    $('#authErr').textContent = '';
  };
  $$('.seg button', sheet).forEach(b => b.onclick = () => setMode(b.dataset.m));
  const err = msg => { $('#authErr').textContent = msg; };
  const translate = m => /registered|already/i.test(m) ? 'Esse e-mail já tem conta. Toque em "Já tenho conta".'
    : /Invalid login/i.test(m) ? 'E-mail ou senha incorretos.'
    : /not confirmed/i.test(m) ? 'Confirme seu e-mail pelo link que enviamos.'
    : /rate|seconds/i.test(m) ? 'Muitas tentativas. Espere um pouco e tente de novo.' : m;
  $('#magic').onclick = async () => {
    const email = $('#fEmail').value.trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) return err('Digite seu e-mail acima primeiro.');
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: BASE + location.hash, data: { display_name: $('#fName').value.trim() || undefined } } });
    if (error) return err(translate(error.message));
    closeModal(); toast('Link enviado! Abra seu e-mail 📬', 4000);
  };
  $('#authForm').onsubmit = async e => {
    e.preventDefault();
    const email = $('#fEmail').value.trim(), password = $('#fPass').value, name = $('#fName').value.trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) return err('E-mail inválido.');
    if (password.length < 6) return err('Senha precisa de pelo menos 6 caracteres.');
    if (mode === 'signup' && name.length < 2) return err('Diga como quer aparecer (mín. 2 letras).');
    const btn = $('#authGo'); btn.disabled = true; err('');
    try {
      if (mode === 'signup') {
        const { data, error } = await sb.auth.signUp({ email, password, options: { data: { display_name: name, uf: localStorage.getItem('oqef:uf') || '' }, emailRedirectTo: BASE + location.hash } });
        if (error) throw error;
        closeModal();
        toast(data.session ? `Bem-vindo(a), ${name.split(' ')[0]}! Agora pode soltar o verbo.` : 'Quase lá! Confirme pelo link que enviamos ao seu e-mail 📬', 4500);
      } else {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
        closeModal(); toast('Bem-vindo(a) de volta! 👀');
      }
    } catch (ex) { err(translate(ex.message || String(ex))); }
    finally { btn.disabled = false; }
  };
}

/* =========================================================
   Busca rápida (command palette)
   ========================================================= */
let searchIndex = null, searchPartial = false;
async function buildSearchIndex() {
  if (searchIndex && !searchPartial) return searchIndex;
  const [s, d] = await Promise.allSettled([senadores(), todosDeputados()]);
  searchPartial = s.status === 'rejected' || d.status === 'rejected'; // tenta completar na próxima busca
  searchIndex = [...(s.value || []), ...(d.value || [])].map(p => ({ ...p, k: norm(`${p.nome} ${p.nomeCompleto || ''} ${p.partido} ${p.uf}`) }));
  return searchIndex;
}
function openSearch() {
  const sheet = openModal(`
    <div class="palette-in">
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M10 2a8 8 0 0 1 6.32 12.9l5.39 5.4-1.42 1.4-5.39-5.38A8 8 0 1 1 10 2Zm0 2a6 6 0 1 0 0 12 6 6 0 0 0 0-12Z"/></svg>
      <input id="q" placeholder="Digite um estado, sigla, partido ou nome…" autocomplete="off" aria-label="Buscar">
      <button class="x" aria-label="Fechar">×</button>
    </div>
    <button class="btn btn-ghost geo" id="geoBtn">${ICON.pin} Usar minha localização</button>
    <div class="results" id="results" role="listbox"></div>`, 'palette');
  const input = $('#q', sheet), box = $('#results', sheet);
  let active = 0;
  const draw = () => {
    const q = norm(input.value);
    const ufs = UFS.filter(u => !q || norm(u.nome).includes(q) || u.sigla.toLowerCase() === q || norm(REGIAO[u.regiao]).includes(q)).slice(0, q ? 8 : 27);
    let ppl = [];
    if (q.length >= 2 && searchIndex) ppl = searchIndex.filter(p => q.split(/\s+/).every(t => p.k.includes(t))).slice(0, 12);
    let html = '';
    if (ufs.length) html += `<div class="res-g">Estados</div>` + ufs.map(u =>
      `<a class="res" href="#/uf/${u.sigla}"><span class="ufb r-${u.regiao}">${u.sigla}</span><span><b>${esc(u.nome)}</b><small>${REGIAO[u.regiao]}</small></span></a>`).join('');
    if (ppl.length) html += `<div class="res-g">Políticos</div>` + ppl.map(p =>
      `<a class="res" href="#/p/${p.casa}/${p.id}"><img src="${esc(p.foto)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><span><b>${esc(p.nome)}</b><small>${esc(p.cargo)} · ${esc(p.partido)}-${esc(p.uf)}</small></span></a>`).join('');
    if (q.length >= 2 && !searchIndex) html += `<div class="res-g">Carregando políticos…</div>`;
    if (!html) html = `<div class="empty"><div class="big">🤷</div>Nada encontrado. Tente o nome do estado ou do político.</div>`;
    box.innerHTML = html; active = 0; mark();
  };
  const mark = () => $$('.res', box).forEach((r, i) => r.classList.toggle('act', i === active));
  input.addEventListener('input', draw);
  input.addEventListener('keydown', e => {
    const items = $$('.res', box);
    if (e.key === 'ArrowDown') { active = Math.min(items.length - 1, active + 1); mark(); items[active]?.scrollIntoView({ block: 'nearest' }); e.preventDefault(); }
    if (e.key === 'ArrowUp') { active = Math.max(0, active - 1); mark(); items[active]?.scrollIntoView({ block: 'nearest' }); e.preventDefault(); }
    if (e.key === 'Enter' && items[active]) { location.hash = items[active].getAttribute('href'); closeModal(); }
  });
  box.addEventListener('click', e => { if (e.target.closest('.res')) closeModal(); });
  $('#geoBtn', sheet).onclick = () => locateMe();
  draw();
  buildSearchIndex().then(() => { if (!modal.hidden && $('#q')) draw(); }).catch(() => {});
}
$('#openSearch').onclick = openSearch;

function locateMe() {
  if (!navigator.geolocation) return toast('Seu navegador não suporta localização.');
  toast('Procurando você no mapa… 📍');
  navigator.geolocation.getCurrentPosition(async pos => {
    try {
      const { latitude, longitude } = pos.coords;
      const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=pt`);
      const d = await r.json();
      const uf = String(d.principalSubdivisionCode || '').replace('BR-', '');
      if (!UF[uf]) throw new Error();
      localStorage.setItem('oqef:uf', uf);
      closeModal(); location.hash = `#/uf/${uf}`;
      toast(`Achamos você: ${d.city || UF[uf].nome} 👋`);
    } catch { toast('Não deu pra identificar seu estado. Escolha no mapa.'); }
  }, () => toast('Permissão de localização negada. Escolha no mapa.'), { timeout: 10000 });
}

/* =========================================================
   Links curtos & compartilhamento
   ========================================================= */
const CODE_CHARS = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const randCode = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => CODE_CHARS[b % CODE_CHARS.length]).join('');
async function shortUrl(path) {
  const full = BASE + path;
  if (!sb) return full;
  const ck = 'oqef:sl:' + path;
  const cached = localStorage.getItem(ck);
  if (cached) return `${BASE}?s=${cached}`;
  try {
    const { data } = await withTimeout(sb.from('short_links').select('code').eq('path', path).maybeSingle(), 5000);
    if (data?.code) { localStorage.setItem(ck, data.code); return `${BASE}?s=${data.code}`; }
    for (let i = 0; i < 3; i++) {
      const code = randCode(6);
      const { error } = await withTimeout(sb.from('short_links').insert({ code, path }), 5000);
      if (!error) { localStorage.setItem(ck, code); return `${BASE}?s=${code}`; }
      if (!/duplicate|unique/i.test(error.message)) break;
    }
  } catch {}
  return full;
}
async function resolveShortLink() {
  const code = new URLSearchParams(location.search).get('s');
  if (!code) return;
  let path = null;
  if (sb && /^[A-Za-z0-9]{5,10}$/.test(code)) {
    try { const { data } = await withTimeout(sb.rpc('resolve_short', { p_code: code }), 6000); path = data; } catch {}
  }
  history.replaceState(null, '', BASE + (path || location.hash || '#/'));
}

const SVG = {
  wa: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.6 14.2c-.2.7-1.4 1.3-2 1.4-.5 0-1.1.2-3.6-.8-3-1.2-5-4.3-5.1-4.5-.2-.2-1.2-1.6-1.2-3s.8-2.2 1-2.5c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5l.9 2.1c0 .2.1.4 0 .6l-.4.6-.4.5c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.5.1.7-.1l1-1.2c.2-.3.4-.3.7-.2l2 1c.3.1.5.2.5.3.1.1.1.7-.1 1.4Z"/></svg>',
  fb: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v7h4v-7h3l.5-4h-3.5V8.8c0-.5.3-.8.5-.8Z"/></svg>',
  ig: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 7.3a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4Zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0ZM21 8c0-1.8-.5-3.4-1.8-4.7C17.9 2 16.3 1.6 14.5 1.5h-5C7.7 1.6 6.1 2 4.8 3.3 3.5 4.6 3.1 6.2 3 8v8c.1 1.8.5 3.4 1.8 4.7 1.3 1.3 2.9 1.7 4.7 1.8h5c1.8-.1 3.4-.5 4.7-1.8 1.3-1.3 1.7-2.9 1.8-4.7V8Zm-2.2 9.9a3 3 0 0 1-1.7 1.7c-1.2.5-4 .4-5.1.4s-4 .1-5.1-.4a3 3 0 0 1-1.7-1.7c-.5-1.2-.4-4-.4-5.1s-.1-4 .4-5.1A3 3 0 0 1 6.9 6c1.2-.5 4-.4 5.1-.4s4-.1 5.1.4a3 3 0 0 1 1.7 1.7c.5 1.2.4 4 .4 5.1s.1 4-.4 5.1Z"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M17.8 3h3.1l-6.8 7.7 8 10.3h-6.2l-4.9-6.3L5.4 21H2.3l7.2-8.2L1.8 3h6.4l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.5l11.2 14.5Z"/></svg>',
  tg: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M21.5 3.5 2.8 10.7c-1.3.5-1.3 1.2-.2 1.5l4.8 1.5 1.8 5.6c.2.6.1.9.8.9.5 0 .7-.2 1-.5l2.4-2.3 4.9 3.6c.9.5 1.5.2 1.8-.8l3.3-15.4c.3-1.3-.5-1.9-1.4-1.5Zm-4 3.6-8.6 7.8-.3 3.6-1.6-5 10.2-6.4c.5-.3.9 0 .3 0Z"/></svg>',
  more: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M6 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm6 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm6 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z"/></svg>'
};
async function openShare(path, title, hook) {
  const sheet = openModal(`
    <div class="sheet-h"><h3>Espalha isso! 📣</h3><button class="x" aria-label="Fechar">×</button></div>
    <div class="sheet-b">
      <p class="muted" style="margin:0 0 12px">${esc(title)}</p>
      <div class="share-url"><input id="sUrl" readonly value="gerando link curto…" aria-label="Link curto"><button class="btn btn-dark btn-sm" id="sCopy" disabled>Copiar</button></div>
      <div class="share-grid" id="sGrid"></div>
    </div>`);
  const url = await shortUrl(path);
  if (modal.hidden || !sheet.isConnected) return;
  const text = `${hook || '👀 O que estão fazendo?'}\n${title}\n`;
  const enc = encodeURIComponent;
  $('#sUrl', sheet).value = url;
  const copy = async (msg = 'Link copiado! ✂️') => {
    try { await navigator.clipboard.writeText(url); } catch { $('#sUrl', sheet).select(); document.execCommand('copy'); }
    toast(msg, 3500);
  };
  $('#sCopy', sheet).disabled = false;
  $('#sCopy', sheet).onclick = () => copy();
  $('#sGrid', sheet).innerHTML = `
    <a class="sbtn s-wa" target="_blank" rel="noopener" href="https://wa.me/?text=${enc(text + url)}">${SVG.wa}WhatsApp</a>
    <a class="sbtn s-fb" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${enc(url)}&quote=${enc(text)}">${SVG.fb}Facebook</a>
    <button class="sbtn s-ig" id="sIg">${SVG.ig}Instagram</button>
    <a class="sbtn s-x" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=${enc(text)}&url=${enc(url)}">${SVG.x}X</a>
    <a class="sbtn s-tg hide-m" target="_blank" rel="noopener" href="https://t.me/share/url?url=${enc(url)}&text=${enc(text)}">${SVG.tg}Telegram</a>
    ${navigator.share ? `<button class="sbtn s-more" id="sMore">${SVG.more}Mais</button>` : ''}`;
  $('#sIg', sheet).onclick = async () => {
    if (navigator.share && /Android|iPhone|iPad/i.test(navigator.userAgent)) {
      try { await navigator.share({ title, text, url }); return; } catch {}
    }
    await copy('Link copiado! Cole no Story (figurinha "Link"), na bio ou na DM do Instagram 📸');
  };
  const more = $('#sMore', sheet);
  if (more) more.onclick = () => navigator.share({ title, text, url }).catch(() => {});
}

/* =========================================================
   Componentes
   ========================================================= */
const casaBadge = c => c === 'camara' ? '<span class="badge camara">Câmara</span>' : c === 'senado' ? '<span class="badge senado">Senado</span>' : '<span class="badge local">Local</span>';
const skItems = n => Array.from({ length: n }, () => '<div class="sk sk-item"></div>').join('');
const skPeople = n => Array.from({ length: n }, () => '<div class="sk sk-p"></div>').join('');
const photo = (p, cls = '') => p.foto
  ? `<img class="${cls}" src="${esc(p.foto)}" alt="Foto de ${esc(p.nome)}" loading="lazy" onerror="this.outerHTML='<div class=\\'ph ${cls}\\'>${esc(initials(p.nome))}</div>'">`
  : `<div class="ph ${cls}">${esc(initials(p.nome))}</div>`;

function itemCard(m, opts = {}) {
  const target = `m:${m.casa}:${m.id}`;
  return `<a class="card item" href="#/m/${m.casa}/${m.id}">
    <div class="item-top">${casaBadge(m.casa)}<span class="badge">${esc(m.sigla)}</span>${m.situacao ? `<span class="badge yellow">${esc(m.situacao)}</span>` : ''}<span class="when">${esc(fmtDate(m.data))}</span></div>
    <p>${esc(m.ementa || 'Sem ementa informada.')}</p>
    <div class="item-foot">${m.autoria && !opts.noAuthor ? `<span class="auth">${esc(m.autoria.length > 90 ? m.autoria.slice(0, 90) + '…' : m.autoria)}</span>` : ''}<span class="ccount" data-cc="${esc(target)}">${ICON.chat}<span>–</span></span></div>
  </a>`;
}
function parlCard(p) {
  return `<a class="card pcard" href="#/p/${p.casa}/${p.id}">${photo(p)}<span><b>${esc(p.nome)}</b><small>${esc(p.partido || 'Sem partido')} · ${esc(p.uf || '')}${p.municipio ? ` · ${esc(p.municipio)}` : ''}</small></span></a>`;
}
async function fillCommentCounts(root) {
  if (!sb) return;
  const els = $$('[data-cc]', root); if (!els.length) return;
  const targets = [...new Set(els.map(e => e.dataset.cc))];
  try {
    const { data, error } = await withTimeout(sb.from('comments').select('target').in('target', targets).limit(5000), 6000);
    if (error) throw error;
    const n = {}; (data || []).forEach(r => n[r.target] = (n[r.target] || 0) + 1);
    els.forEach(e => { e.lastElementChild.textContent = n[e.dataset.cc] ? `${n[e.dataset.cc]} comentário${n[e.dataset.cc] > 1 ? 's' : ''}` : 'Seja o primeiro a comentar'; });
  } catch { els.forEach(e => e.remove()); }
}
function errorBox(msg, retry) {
  return `<div class="card empty"><div class="big">🙈</div><h3>Ops, a fonte oficial não respondeu</h3><p>${esc(msg || 'Os servidores do governo às vezes dão uma cochilada. Tente de novo em instantes.')}</p>${retry ? '<button class="btn btn-dark" data-retry>Tentar de novo</button>' : ''}</div>`;
}

/* ---------- Termômetro ---------- */
async function mountThermo(el, target, label, question) {
  if (!sb) { el.remove(); return; }
  const draw = async () => {
    let up = 0, down = 0, mine = 0;
    try {
      const { data, error } = await withTimeout(sb.from('reactions').select('value,user_id').eq('target', target).limit(10000), 6000);
      if (error) throw error;
      (data || []).forEach(r => { r.value > 0 ? up++ : down++; if (session && r.user_id === session.user.id) mine = r.value; });
    } catch { el.innerHTML = ''; return; }
    const tot = up + down, pct = tot ? Math.round(up / tot * 100) : 50;
    el.innerHTML = `<div class="card pad thermo">
      <h3>🌡️ Termômetro do povo</h3><p>${esc(question)}</p>
      <div class="thermo-bar" aria-label="${pct}% aprovam"><span style="width:${tot ? pct : 50}%"></span></div>
      <div class="thermo-n"><span class="a">👍 ${tot ? pct : 0}% aprovam (${up})</span><span class="r">(${down}) ${tot ? 100 - pct : 0}% reprovam 👎</span></div>
      <div class="thermo-b"><button class="vote up ${mine > 0 ? 'on' : ''}" data-v="1">👍 Aprovo</button><button class="vote down ${mine < 0 ? 'on' : ''}" data-v="-1">👎 Reprovo</button></div>
    </div>`;
    $$('.vote', el).forEach(b => b.onclick = async () => {
      if (!requireAuth('Crie sua conta em segundos para votar no termômetro.')) return;
      const v = Number(b.dataset.v);
      const q = mine === v
        ? sb.from('reactions').delete().eq('target', target).eq('user_id', session.user.id)
        : sb.from('reactions').upsert({ target, value: v, user_id: session.user.id });
      const { error } = await q;
      if (error) return toast('Não foi possível registrar seu voto.');
      toast(mine === v ? 'Voto retirado.' : v > 0 ? 'Aprovado por você 👍' : 'Reprovado por você 👎');
      draw();
    });
  };
  await draw();
  const ch = sb.channel('r:' + target + ':' + Math.random().toString(36).slice(2))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'reactions', filter: `target=eq.${target}` }, () => draw()).subscribe();
  onLeave(() => sb.removeChannel(ch));
  authListeners.add(draw); onLeave(() => authListeners.delete(draw));
}

/* ---------- Comentários ---------- */
async function mountComments(el, target, label) {
  if (!sb) { el.innerHTML = `<div class="card pad empty">Comentários indisponíveis no momento.</div>`; return; }
  let rows = [], replyTo = null;
  const load = async () => {
    try {
      const { data, error } = await withTimeout(sb.from('comments')
        .select('id,body,created_at,parent_id,user_id,profiles(display_name,uf),comment_likes(user_id)')
        .eq('target', target).order('created_at', { ascending: false }).limit(300), 8000);
      if (error) throw error;
      rows = data || [];
    } catch (e) {
      el.innerHTML = `<div class="card pad comments"><h3>💬 O que o povo está dizendo</h3><div class="empty">Não foi possível carregar os comentários agora.</div></div>`;
      return;
    }
    draw();
  };
  const one = c => {
    const n = c.profiles?.display_name || 'Cidadão';
    const likes = c.comment_likes?.length || 0;
    const liked = session && c.comment_likes?.some(l => l.user_id === session.user.id);
    const mine = session && c.user_id === session.user.id;
    return `<div class="cmt" data-id="${c.id}">
      <span class="avatar">${esc(initials(n))}</span>
      <div class="cmt-b">
        <div class="cmt-h"><b>${esc(n)}</b>${c.profiles?.uf ? `<span class="badge">${esc(c.profiles.uf)}</span>` : ''}<small>${esc(ago(c.created_at))}</small></div>
        <div class="cmt-t">${esc(c.body)}</div>
        <div class="cmt-a">
          <button data-like class="${liked ? 'on' : ''}">${ICON.heart} ${likes || ''} Curtir</button>
          ${c.parent_id ? '' : '<button data-reply>↩ Responder</button>'}
          ${mine ? '<button data-del>Apagar</button>' : ''}
        </div>
        ${replyTo === c.id ? `<form class="reply-box composer" data-reply-form><textarea class="input" maxlength="1000" placeholder="Responder a ${esc(n)}…" required></textarea><div class="row"><small></small><span class="row"><button type="button" class="btn btn-ghost btn-sm" data-cancel>Cancelar</button><button class="btn btn-dark btn-sm">Responder</button></span></div></form>` : ''}
      </div></div>`;
  };
  const draw = () => {
    const top = rows.filter(r => !r.parent_id);
    const kids = id => rows.filter(r => r.parent_id === id).sort((a, b) => a.created_at.localeCompare(b.created_at));
    const name = profile?.display_name || '';
    el.innerHTML = `<div class="card pad comments" id="comentarios">
      <div class="sec-h" style="margin:0"><h3>💬 O que o povo está dizendo <span class="muted" style="font-size:16px">(${rows.length})</span></h3></div>
      ${session ? `<form class="composer" id="cForm">
          <textarea class="input" id="cBody" maxlength="1000" placeholder="Comentando como ${esc(name)}. O que você acha disso?" required></textarea>
          <div class="row"><small><span id="cLen">0</span>/1000 · seja firme, mas respeitoso</small><button class="btn btn-dark">Publicar</button></div>
        </form>`
        : `<div class="gate"><span><b>Tem algo a dizer sobre isso?</b>Cadastro em 20 segundos. Ver continua livre.</span><button class="btn btn-dark" id="cGate">Quero comentar</button></div>`}
      <div id="cList">${top.length ? top.map(c => one(c) + (kids(c.id).length ? `<div class="replies">${kids(c.id).map(one).join('')}</div>` : '')).join('')
        : `<div class="empty"><div class="big">🦗</div><h3>Silêncio no plenário…</h3><p>Ninguém comentou ainda. Seja a primeira voz.</p></div>`}</div>
    </div>`;
    const gate = $('#cGate', el); if (gate) gate.onclick = () => openAuth('Cadastro rapidinho para comentar e interagir com outras pessoas.');
    const form = $('#cForm', el);
    if (form) {
      const ta = $('#cBody', el);
      ta.oninput = () => $('#cLen', el).textContent = ta.value.length;
      form.onsubmit = async e => {
        e.preventDefault();
        const body = ta.value.trim(); if (!body) return;
        const btn = form.querySelector('button'); btn.disabled = true;
        const { error } = await sb.from('comments').insert({ target, target_label: String(label).slice(0, 160), body, user_id: session.user.id });
        btn.disabled = false;
        if (error) return toast('Não foi possível publicar. Tente de novo.');
        ta.value = ''; toast('Comentário publicado! 🗣️'); load();
      };
    }
    $$('.cmt', el).forEach(node => {
      const id = node.dataset.id;
      const b = sel => node.querySelector(`:scope > .cmt-b > .cmt-a [${sel}]`);
      b('data-like') && (b('data-like').onclick = async () => {
        if (!requireAuth('Cadastre-se para curtir comentários.')) return;
        const c = rows.find(r => r.id === id);
        const liked = c.comment_likes?.some(l => l.user_id === session.user.id);
        const { error } = liked
          ? await sb.from('comment_likes').delete().eq('comment_id', id).eq('user_id', session.user.id)
          : await sb.from('comment_likes').insert({ comment_id: id, user_id: session.user.id });
        if (error) return toast('Não deu certo, tente novamente.');
        load();
      });
      b('data-reply') && (b('data-reply').onclick = () => {
        if (!requireAuth('Cadastre-se para responder outras pessoas.')) return;
        replyTo = id; draw(); $(`.cmt[data-id="${id}"] textarea`, el)?.focus();
      });
      b('data-del') && (b('data-del').onclick = async () => {
        if (!confirm('Apagar este comentário?')) return;
        const { error } = await sb.from('comments').delete().eq('id', id);
        if (error) return toast('Não foi possível apagar.');
        load();
      });
      const rf = node.querySelector(':scope > .cmt-b > [data-reply-form]');
      if (rf) {
        rf.querySelector('[data-cancel]').onclick = () => { replyTo = null; draw(); };
        rf.onsubmit = async e => {
          e.preventDefault();
          const body = rf.querySelector('textarea').value.trim(); if (!body) return;
          const { error } = await sb.from('comments').insert({ target, target_label: String(label).slice(0, 160), body, parent_id: id, user_id: session.user.id });
          if (error) return toast('Não foi possível responder.');
          replyTo = null; toast('Resposta enviada!'); load();
        };
      }
    });
  };
  el.innerHTML = `<div class="sk" style="height:220px;border-radius:18px"></div>`;
  await load();
  const ch = sb.channel('c:' + target + ':' + Math.random().toString(36).slice(2))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'comments', filter: `target=eq.${target}` }, () => { if (!$('textarea:focus', el)) load(); })
    .subscribe();
  onLeave(() => sb.removeChannel(ch));
  authListeners.add(load); onLeave(() => authListeners.delete(load));
}

/* =========================================================
   Roteador
   ========================================================= */
let leaveFns = [];
const onLeave = fn => leaveFns.push(fn);
function leave() { leaveFns.forEach(f => { try { f(); } catch {} }); leaveFns = []; }

const routes = [
  [/^#?\/?$/, viewHome],
  [/^#\/uf\/([A-Z]{2})(?:\/(senado|camara|estadual|vereadores))?(?:\/(\d+))?$/, viewState],
  [/^#\/p\/(senado|camara|local)\/([\w-]+)$/, viewParl],
  [/^#\/m\/(senado|camara|local)\/([\w-]+)$/, viewMateria],
  [/^#\/sobre$/, viewSobre]
];
let renderSeq = 0;
async function router() {
  leave();
  const h = location.hash || '#/';
  const seq = ++renderSeq;
  $$('.topnav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === h || (h === '#/' && a.dataset.nav === 'home')));
  for (const [re, fn] of routes) {
    const m = h.match(re);
    if (m) {
      if (!modal.hidden) closeModal();
      window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
      try { await fn(seq, ...m.slice(1)); } catch (e) { console.error(e); if (seq === renderSeq) app.innerHTML = `<div class="wrap section">${errorBox(e.message)}</div>`; }
      return;
    }
  }
  app.innerHTML = `<div class="wrap section"><div class="card empty"><div class="big">🕵️</div><h3>Essa página sumiu</h3><p>Igual a promessa de campanha.</p><a class="btn btn-dark" href="#/">Voltar ao início</a></div></div>`;
}
const stale = seq => seq !== renderSeq;
const setTitle = t => document.title = t ? `${t} · O que estão Fazendo?` : 'O que estão Fazendo? — Fiscalize seus políticos';

/* ---------- Home ---------- */
async function viewHome(seq) {
  setTitle();
  const my = localStorage.getItem('oqef:uf');
  const tiles = UFS.map(u => {
    const [r, c] = TILES[u.sigla];
    return `<button class="tile r-${u.regiao} ${my === u.sigla ? 'me' : ''}" style="grid-row:${r + 1};grid-column:${c + 1}" data-uf="${u.sigla}" title="${esc(u.nome)}" aria-label="${esc(u.nome)}">${u.sigla}</button>`;
  }).join('');
  app.innerHTML = `
  <section class="hero"><div class="wrap hero-grid">
    <div>
      <span class="eyebrow"><span class="live"></span> Ao vivo do Congresso</span>
      <h1>Você votou.<br>Agora <mark>vigia</mark>.<br><span class="muted" style="font-size:.62em">O que estão fazendo<span class="q">?</span></span></h1>
      <p class="lead">${esc(pick(PROVOCA))} Veja projetos, leis e gastos de senadores, deputados e vereadores do seu estado — e diga o que você pensa.</p>
      <div class="hero-cta">
        <button class="btn btn-yellow" id="heroFind">${ICON.pin} Achar meu estado</button>
        <button class="btn btn-ghost" id="heroSearch">Buscar político</button>
        ${my ? `<a class="chip" href="#/uf/${my}">Seu estado: <b>${esc(UF[my].nome)}</b> →</a>` : ''}
      </div>
    </div>
    <div class="mapcard">
      <div class="mapcard-h"><h3>Toque no seu estado</h3><div class="legend">${Object.entries(REGIAO).map(([k, v]) => `<span><i class="r-${k}"></i>${v}</span>`).join('')}</div></div>
      <div class="tiles" id="tiles">${tiles}</div>
    </div>
  </div></section>

  <section class="section"><div class="wrap">
    <div class="sec-h"><div><h2>Acabou de chegar no Congresso</h2><p>Projetos de lei, PECs e MPs apresentados agora. Atualiza sozinho a cada 2 minutos.</p></div>
      <div class="row" id="feedTabs"><button class="chip on" data-f="all">Tudo</button><button class="chip" data-f="camara">Câmara</button><button class="chip" data-f="senado">Senado</button></div></div>
    <div class="grid g2" style="grid-template-columns:1fr;gap:20px">
      <div class="layout" style="margin:0">
        <div class="feed" id="feed">${skItems(5)}</div>
        <aside class="side"><div id="trending"></div>
          <div class="card pad"><h3 style="font-size:18px;margin-bottom:6px">Como funciona</h3>
            <p class="muted" style="margin:0;font-size:14px">1. Escolha seu estado.<br>2. Veja quem te representa e o que propôs.<br>3. Comente, vote no termômetro e compartilhe com link curto.</p></div>
        </aside>
      </div>
    </div>
  </div></section>`;
  $('#tiles').onclick = e => { const b = e.target.closest('[data-uf]'); if (b) { localStorage.setItem('oqef:uf', b.dataset.uf); location.hash = `#/uf/${b.dataset.uf}`; } };
  $('#heroFind').onclick = locateMe;
  $('#heroSearch').onclick = openSearch;

  let filter = 'all', data = null;
  const drawFeed = () => {
    if (!data) return;
    let list = filter === 'camara' ? data.cam : filter === 'senado' ? data.sen : interleave(data.cam, data.sen);
    $('#feed').innerHTML = list.length ? list.slice(0, 24).map(itemCard).join('') : errorBox(null, true);
    const r = $('#feed [data-retry]'); if (r) r.onclick = loadFeed;
    fillCommentCounts($('#feed'));
  };
  const loadFeed = async () => {
    try { data = await feedNacional(); } catch { data = { cam: [], sen: [] }; }
    if (stale(seq)) return; drawFeed();
  };
  $('#feedTabs').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; filter = b.dataset.f; $$('#feedTabs .chip').forEach(c => c.classList.toggle('on', c === b)); drawFeed(); };
  loadFeed();
  const iv = setInterval(loadFeed, 120000); onLeave(() => clearInterval(iv));
  loadTrending(seq);
}
function interleave(a, b) { const out = []; for (let i = 0; i < Math.max(a.length, b.length); i++) { a[i] && out.push(a[i]); b[i] && out.push(b[i]); } return out; }
async function loadTrending(seq) {
  if (!sb) return;
  try {
    const { data, error } = await withTimeout(sb.from('trending').select('*'), 6000);
    if (error || stale(seq) || !data?.length) return;
    $('#trending').innerHTML = `<div class="card"><div class="pad" style="padding-bottom:6px"><h3 style="font-size:18px">🔥 Mais comentados da semana</h3></div>
      ${data.map((t, i) => { const [k, casa, id] = t.target.split(':'); return `<a class="trend" href="#/${k}/${casa}/${id}"><span class="pos">${i + 1}</span><span>${esc(t.label || t.target)}</span><span class="badge">${t.total} 💬</span></a>`; }).join('')}</div>`;
  } catch {}
}

/* ---------- Estado ---------- */
async function viewState(seq, uf, tab = 'senado', munId) {
  const u = UF[uf]; if (!u) { location.hash = '#/'; return; }
  localStorage.setItem('oqef:uf', uf);
  setTitle(u.nome);
  const isDF = uf === 'DF';
  const tabs = [['senado', 'Senadores'], ['camara', 'Deputados federais'], ['estadual', isDF ? 'Deputados distritais' : 'Deputados estaduais'], ...(isDF ? [] : [['vereadores', 'Vereadores']])];
  app.innerHTML = `<div class="wrap">
    <nav class="crumbs"><a href="#/">Início</a> / <span>${esc(u.nome)}</span></nav>
    <div class="statehero" data-uf="${uf}">
      <div><span class="badge yellow">${REGIAO[u.regiao]}</span><h1 style="margin-top:10px">${esc(u.nome)}</h1><p>Quem representa ${esc(u.nome)} e o que essa turma anda fazendo.</p></div>
      <div class="row"><button class="chip" id="swapUf">Trocar estado</button><button class="chip" id="shareUf">${ICON.share} Compartilhar</button></div>
    </div>
    <div class="tabs" role="tablist">${tabs.map(([k, v]) => `<a role="tab" class="tab ${k === tab ? 'on' : ''}" href="#/uf/${uf}/${k}">${v}<span class="n" data-n="${k}"></span></a>`).join('')}</div>
    <div id="pane"></div>
  </div>`;
  $('#swapUf').onclick = openSearch;
  $('#shareUf').onclick = () => openShare(`#/uf/${uf}/${tab}`, `Quem representa ${u.nome} e o que estão fazendo`, `👀 Você sabe o que os políticos de ${u.nome} estão fazendo?`);
  const pane = $('#pane');
  const people = async (loader, label) => {
    pane.innerHTML = `<div class="grid gcards">${skPeople(9)}</div>`;
    let list;
    try { list = await loader(); } catch (e) { if (!stale(seq)) { pane.innerHTML = errorBox(null, true); $('[data-retry]', pane).onclick = () => people(loader, label); } return; }
    if (stale(seq)) return;
    $(`[data-n="${tab}"]`).textContent = list.length;
    const parties = [...new Set(list.map(p => p.partido).filter(Boolean))].sort();
    pane.innerHTML = `<div class="toolbar"><input class="input" id="flt" placeholder="Filtrar ${esc(label)} por nome…" aria-label="Filtrar">
      <div class="row">${parties.length > 1 ? `<button class="chip on" data-p="">Todos</button>` + parties.map(p => `<button class="chip" data-p="${esc(p)}">${esc(p)}</button>`).join('') : ''}</div></div>
      <div class="grid gcards" id="plist"></div>`;
    let party = '';
    const draw = () => {
      const q = norm($('#flt').value);
      const f = list.filter(p => (!party || p.partido === party) && (!q || norm(p.nome).includes(q)));
      $('#plist').innerHTML = f.length ? f.map(parlCard).join('') : `<div class="muted">Ninguém com esse filtro.</div>`;
    };
    $('#flt').oninput = draw;
    $$('[data-p]', pane).forEach(b => b.onclick = () => { party = b.dataset.p; $$('[data-p]', pane).forEach(x => x.classList.toggle('on', x === b)); draw(); });
    draw();
  };
  if (tab === 'senado') return people(async () => (await senadores()).filter(p => p.uf === uf), 'senadores');
  if (tab === 'camara') return people(() => deputadosFederais(uf), 'deputados');
  if (tab === 'estadual') {
    let list = [];
    try { list = await locais({ uf, casa: 'assembleia' }); } catch {}
    if (stale(seq)) return;
    if (list.length) return people(async () => list, 'deputados');
    pane.innerHTML = `<div class="card empty"><div class="big">🏛️</div>
      <h3>A Assembleia de ${esc(u.nome)} ainda não abriu os dados pra gente</h3>
      <p>Cada Assembleia Legislativa publica seus dados de um jeito diferente (quando publica). Estamos integrando uma a uma. Enquanto isso, fiscalize direto na fonte:</p>
      <div class="row" style="justify-content:center"><a class="btn btn-dark" target="_blank" rel="noopener" href="${ASSEMBLEIAS[uf]}">Site oficial da Assembleia ${ICON.ext}</a>
      <button class="btn btn-ghost" id="cobra">${ICON.share} Cobrar transparência</button></div></div>`;
    $('#cobra').onclick = () => openShare(`#/uf/${uf}/estadual`, `Assembleia de ${u.nome}: cadê os dados abertos?`, `📢 Por que é tão difícil saber o que os deputados estaduais de ${u.nome} fazem?`);
    return;
  }
  // vereadores
  pane.innerHTML = `<div class="card pad"><div class="field" style="margin:0"><label for="cityQ">Qual é a sua cidade?</label>
    <input class="input" id="cityQ" placeholder="Digite o nome da cidade…" autocomplete="off" list="cities"><datalist id="cities"></datalist></div><div id="cityRes" class="mt"></div></div>`;
  let cities = [];
  try { cities = await municipios(uf); } catch {}
  if (stale(seq)) return;
  $('#cities').innerHTML = cities.map(c => `<option value="${esc(c.nome)}">`).join('');
  const go = () => { const c = cities.find(c => norm(c.nome) === norm($('#cityQ').value)); if (c) location.hash = `#/uf/${uf}/vereadores/${c.id}`; };
  $('#cityQ').addEventListener('change', go);
  $('#cityQ').addEventListener('keydown', e => e.key === 'Enter' && go());
  if (!munId) {
    $('#cityRes').innerHTML = `<p class="muted" style="margin:0">${cities.length} municípios em ${esc(u.nome)}. Escolha o seu pra ver os vereadores.</p>`;
    return;
  }
  const city = cities.find(c => String(c.id) === String(munId));
  if (city) $('#cityQ').value = city.nome;
  $('#cityRes').innerHTML = `<div class="grid gcards">${skPeople(6)}</div>`;
  let vers = [];
  try { vers = await locais({ municipio_ibge: Number(munId) }); } catch {}
  if (stale(seq)) return;
  if (vers.length) { $('#cityRes').innerHTML = `<div class="grid gcards">${vers.map(parlCard).join('')}</div>`; return; }
  const cn = city ? city.nome : 'sua cidade';
  $('#cityRes').innerHTML = `<div class="empty"><div class="big">🏘️</div><h3>Ainda não temos os vereadores de ${esc(cn)}</h3>
    <p>Não existe uma base nacional de Câmaras Municipais — cada cidade publica do seu jeito. Enquanto integramos, procure direto no portal da Câmara Municipal:</p>
    <a class="btn btn-dark" target="_blank" rel="noopener" href="https://www.google.com/search?q=${encodeURIComponent(`Câmara Municipal de ${cn} ${uf} vereadores`)}">Encontrar a Câmara de ${esc(cn)} ${ICON.ext}</a></div>`;
}

/* ---------- Político ---------- */
async function viewParl(seq, casa, id) {
  app.innerHTML = `<div class="wrap"><div class="sk" style="height:170px;border-radius:18px;margin-top:22px"></div><div class="feed mt">${skItems(4)}</div></div>`;
  const p = await getParl(casa, id);
  if (stale(seq)) return;
  setTitle(p.nome);
  const target = `p:${casa}:${id}`;
  const label = `${p.nome} (${p.partido || 's/ partido'}-${p.uf})`;
  const u = UF[p.uf];
  const tabs = [['props', 'Projetos e propostas'], ...(casa === 'camara' ? [['gastos', 'Gastos (cota)']] : [])];
  app.innerHTML = `<div class="wrap">
    <nav class="crumbs"><a href="#/">Início</a> / ${u ? `<a href="#/uf/${p.uf}/${casa === 'senado' ? 'senado' : casa === 'camara' ? 'camara' : (p.tipo === 'assembleia' ? 'estadual' : 'vereadores')}">${esc(u.nome)}</a> / ` : ''}<span>${esc(p.nome)}</span></nav>
    <div class="card profile">
      ${photo(p)}
      <div><span class="badge">${esc(p.cargo)}</span>
        <h1 style="margin-top:8px">${esc(p.nome)}</h1>
        ${p.nomeCompleto && p.nomeCompleto !== p.nome ? `<div class="muted">${esc(p.nomeCompleto)}</div>` : ''}
        <div class="meta">${casaBadge(casa)}<span class="badge">${esc(p.partido || 'Sem partido')}</span>${u ? `<span class="badge">${esc(u.nome)}</span>` : ''}${p.municipio ? `<span class="badge">${esc(p.municipio)}</span>` : ''}${p.situacao && p.situacao !== 'Exercício' ? `<span class="badge yellow">${esc(p.situacao)}</span>` : ''}</div>
      </div>
      <div class="acts">
        <button class="btn btn-yellow" id="shareP">${ICON.share} Compartilhar</button>
        ${p.email ? `<a class="btn btn-ghost" href="mailto:${esc(p.email)}">✉️ Cobrar por e-mail</a>` : ''}
        ${p.url ? `<a class="btn btn-ghost" target="_blank" rel="noopener" href="${esc(p.url)}">Perfil oficial ${ICON.ext}</a>` : ''}
      </div>
    </div>
    <div class="layout">
      <div>
        <div class="tabs" style="margin-top:0">${tabs.map(([k, v], i) => `<button class="tab ${i ? '' : 'on'}" data-t="${k}">${v}</button>`).join('')}</div>
        <div id="ptab"></div>
        <div id="cmts" class="mt"></div>
      </div>
      <aside class="side"><div id="thermo"></div><div id="stats"></div></aside>
    </div></div>`;
  $('#shareP').onclick = () => openShare(`#/p/${casa}/${id}`, label, `👀 Você sabe o que ${p.nome} está fazendo com o seu voto?`);
  mountThermo($('#thermo'), target, label, `Você aprova a atuação de ${p.nome}?`);
  mountComments($('#cmts'), target, label);

  let props = null;
  const showProps = async () => {
    const el = $('#ptab');
    el.innerHTML = `<div class="feed">${skItems(4)}</div>`;
    try { props = props || await materiasDe(p); } catch { if (!stale(seq)) { el.innerHTML = errorBox(null, true); $('[data-retry]', el).onclick = () => { props = null; showProps(); }; } return; }
    if (stale(seq)) return;
    const tipos = {}; props.forEach(m => tipos[m.tipo] = (tipos[m.tipo] || 0) + 1);
    $('#stats').innerHTML = `<div class="card pad"><h3 style="font-size:18px">📊 Na legislatura atual</h3>
      <div class="bigmoney">${props.length}${props.length >= 60 ? '+' : ''}</div><p class="muted" style="margin:0 0 10px;font-size:13px">propostas de autoria apresentadas desde fev/2023</p>
      <div class="row">${Object.entries(tipos).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([t, n]) => `<span class="badge">${esc(t)} · ${n}</span>`).join('')}</div></div>`;
    const LEIS = /^(PL|PLP|PEC|PDL|MPV|PRS|PLS|PLC)|Projeto de Lei|Emenda|Decreto Legislativo|Medida Provis/i;
    const nLeis = props.filter(m => LEIS.test(m.tipo || m.sigla)).length;
    const drawList = only => {
      const list = only ? props.filter(m => LEIS.test(m.tipo || m.sigla)) : props;
      $('#plist2').innerHTML = list.length ? list.map(m => itemCard(m, { noAuthor: true })).join('') : '<div class="card empty">Nenhum projeto de lei nesse período.</div>';
      fillCommentCounts($('#plist2'));
    };
    if (props.length) {
      el.innerHTML = `<div class="row" style="margin-bottom:12px"><button class="chip on" data-k="1">Só projetos de lei e PECs (${nLeis})</button><button class="chip" data-k="">Tudo, até requerimento (${props.length})</button></div><div class="feed" id="plist2"></div>`;
      $$('[data-k]', el).forEach(b => b.onclick = () => { $$('[data-k]', el).forEach(x => x.classList.toggle('on', x === b)); drawList(!!b.dataset.k); });
      if (!nLeis) $$('[data-k]', el)[1].click(); else drawList(true);
      return;
    }
    el.innerHTML = props.length
      ? ''
      : `<div class="card empty"><div class="big">😴</div><h3>Nenhuma proposta encontrada</h3><p>Pelo menos não com a autoria de ${esc(p.nome)} desde fevereiro de 2023. Que tal perguntar o motivo?</p></div>`;
    fillCommentCounts(el);
  };
  const showGastos = async () => {
    const el = $('#ptab');
    el.innerHTML = `<div class="sk" style="height:300px;border-radius:18px"></div>`;
    try {
      const year = new Date().getFullYear();
      let d = await getJSON(`${CAMARA}/deputados/${id}/despesas?ano=${year}&ordem=DESC&ordenarPor=dataDocumento&itens=100`, 1800);
      let yr = year;
      if (!d.dados.length) { yr = year - 1; d = await getJSON(`${CAMARA}/deputados/${id}/despesas?ano=${yr}&ordem=DESC&ordenarPor=dataDocumento&itens=100`, 1800); }
      if (stale(seq)) return;
      const val = x => Math.abs(x.valorLiquido || x.valorDocumento || 0); // a API às vezes devolve o líquido com sinal negativo
      const tot = d.dados.reduce((s, x) => s + val(x), 0);
      const byType = {}; d.dados.forEach(x => byType[x.tipoDespesa] = (byType[x.tipoDespesa] || 0) + val(x));
      el.innerHTML = `<div class="card pad">
        <small class="muted">Últimas ${d.dados.length} despesas da cota parlamentar em ${yr}</small>
        <div class="bigmoney">${money(tot)}</div>
        <div class="row" style="margin:8px 0 14px">${Object.entries(byType).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([t, v]) => `<span class="badge">${esc(t.toLowerCase())} · ${money(v)}</span>`).join('')}</div>
        ${d.dados.slice(0, 30).map(x => `<div class="exp"><span>${esc(x.tipoDespesa)}<small>${esc(x.nomeFornecedor || '')} · ${esc(fmtDate(x.dataDocumento))}</small></span><b>${x.urlDocumento ? `<a href="${esc(x.urlDocumento)}" target="_blank" rel="noopener">${money(val(x))}</a>` : money(val(x))}</b></div>`).join('') || '<p class="muted">Sem despesas registradas.</p>'}
        <p class="fine">Fonte: Câmara dos Deputados — Cota para o Exercício da Atividade Parlamentar.</p></div>`;
    } catch { if (!stale(seq)) el.innerHTML = errorBox(); }
  };
  $$('.tabs [data-t]').forEach(b => b.onclick = () => { $$('.tabs [data-t]').forEach(x => x.classList.toggle('on', x === b)); b.dataset.t === 'gastos' ? showGastos() : showProps(); });
  showProps();
}

/* ---------- Matéria ---------- */
async function viewMateria(seq, casa, id) {
  app.innerHTML = `<div class="wrap"><div class="sk" style="height:260px;border-radius:18px;margin-top:22px"></div></div>`;
  const m = await getMateria(casa, id);
  if (stale(seq)) return;
  setTitle(m.sigla);
  const target = `m:${casa}:${id}`;
  const label = `${m.sigla} — ${String(m.ementa || '').slice(0, 110)}`;
  const casaNome = casa === 'camara' ? 'Câmara dos Deputados' : casa === 'senado' ? 'Senado Federal' : 'Casa legislativa local';
  app.innerHTML = `<div class="wrap">
    <nav class="crumbs"><a href="#/">Início</a> / <span>${esc(casaNome)}</span> / <span>${esc(m.sigla)}</span></nav>
    <div class="layout" style="margin-top:0">
      <div>
        <div class="card mhead">
          <div class="row">${casaBadge(casa)}<span class="badge">${esc(m.tipo || '')}</span>${m.tramitando === 'Sim' ? '<span class="badge yellow">Em tramitação</span>' : ''}</div>
          <h1>${esc(m.sigla)}</h1>
          <p class="ementa">${esc(m.ementa || 'Sem ementa informada.')}</p>
          ${m.detalhe ? `<p class="muted" style="font-size:14px">${esc(m.detalhe)}</p>` : ''}
          <div class="facts">
            <div class="fact"><small>Apresentado em</small><b>${esc(fmtDate(m.data) || '—')}</b></div>
            <div class="fact"><small>Situação atual</small><b>${esc(m.situacao || '—')}</b></div>
            ${m.local ? `<div class="fact"><small>Onde está</small><b>${esc(m.local)}</b></div>` : ''}
            ${m.ultima ? `<div class="fact"><small>Última movimentação</small><b>${esc(fmtDate(m.ultima))}</b></div>` : ''}
          </div>
          ${m.autores?.length ? `<div class="mt"><small class="muted" style="font-weight:700">AUTORIA</small><div class="row" style="margin-top:6px">${m.autores.slice(0, 12).map(a => a.link ? `<a class="chip" href="${a.link}">${esc(a.nome)}</a>` : `<span class="chip">${esc(a.nome)}</span>`).join('')}${m.autores.length > 12 ? `<span class="chip">+${m.autores.length - 12}</span>` : ''}</div></div>` : ''}
          <div class="row mt">
            <button class="btn btn-yellow" id="shareM">${ICON.share} Compartilhar</button>
            ${m.url ? `<a class="btn btn-dark" target="_blank" rel="noopener" href="${esc(m.url)}">Ler o texto completo ${ICON.ext}</a>` : ''}
            ${m.pagina ? `<a class="btn btn-ghost" target="_blank" rel="noopener" href="${esc(m.pagina)}">Ver no site oficial ${ICON.ext}</a>` : ''}
          </div>
        </div>
        ${m.despacho ? `<div class="card pad mt"><h3 style="font-size:18px;margin-bottom:6px">Último despacho</h3><p style="margin:0">${esc(m.despacho)}</p></div>` : ''}
        ${m.tramitacoes?.length ? `<div class="card pad mt"><h3 style="font-size:18px;margin-bottom:14px">🧭 Por onde andou</h3><ol class="timeline">${m.tramitacoes.map(t => `<li><small>${esc(fmtDate(t.data))} · ${esc(t.orgao || '')}</small><p><b>${esc(t.titulo || '')}</b></p>${t.texto ? `<p class="muted">${esc(t.texto)}</p>` : ''}</li>`).join('')}</ol></div>` : ''}
        <div id="cmts" class="mt"></div>
      </div>
      <aside class="side"><div id="thermo"></div>
        <div class="card pad"><h3 style="font-size:18px;margin-bottom:6px">Faça barulho 📣</h3><p class="muted" style="margin:0 0 12px;font-size:14px">Política muda quando muita gente presta atenção ao mesmo tempo. Mande pra quem precisa saber.</p>
        <button class="btn btn-dark" style="width:100%" id="shareM2">${ICON.share} Gerar link curto</button></div>
      </aside>
    </div></div>`;
  const sh = () => openShare(`#/m/${casa}/${id}`, label, `👀 Olha o que estão fazendo: ${m.sigla}`);
  $('#shareM').onclick = sh; $('#shareM2').onclick = sh;
  mountThermo($('#thermo'), target, label, 'Você apoia esta proposta?');
  mountComments($('#cmts'), target, label);
}

/* ---------- Sobre ---------- */
function viewSobre() {
  setTitle('Sobre');
  app.innerHTML = `<div class="wrap section prose">
    <img src="assets/img/logo.png" alt="O que estão Fazendo?" style="max-width:420px;width:100%;margin-bottom:18px">
    <h2>Por que isso existe</h2>
    <p>Porque a eleição dura um dia e o mandato dura quatro anos. O <b>O que estão Fazendo?</b> junta, num lugar só e sem juridiquês, o que os seus representantes apresentam, onde os projetos estão e quanto gastam — direto das fontes oficiais.</p>
    <h2>De onde vêm os dados</h2>
    <ul>
      <li><b>Senado Federal</b> — API de Dados Abertos (senadores em exercício e processos legislativos).</li>
      <li><b>Câmara dos Deputados</b> — API de Dados Abertos v2 (deputados, proposições, tramitações e cota parlamentar).</li>
      <li><b>IBGE</b> — lista oficial de estados e municípios.</li>
      <li><b>Assembleias e Câmaras Municipais</b> — integradas aos poucos, porque não existe uma base nacional. Enquanto isso, mostramos o caminho para o site oficial.</li>
    </ul>
    <p>As informações são consultadas em tempo real; comentários e votos do termômetro aparecem ao vivo para todo mundo.</p>
    <h2>Regras da casa</h2>
    <p>Ver tudo é livre e não precisa de conta. Para comentar, curtir e votar, basta um cadastro rápido. Crítica dura é bem-vinda; ataques pessoais, discurso de ódio e desinformação não. A plataforma é apartidária: o olho arregalado é pra todo mundo.</p>
  </div>`;
}

/* =========================================================
   Boot
   ========================================================= */
(async () => {
  renderAuthSlot();
  await resolveShortLink();
  if (sb) {
    try { const { data } = await withTimeout(sb.auth.getSession(), 5000); session = data.session; await loadProfile(); } catch {}
    renderAuthSlot();
  }
  window.addEventListener('hashchange', router);
  router();
})();
})();
