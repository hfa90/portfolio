/* O que estão Fazendo? — SPA sem build (vanilla JS) */
(() => {
'use strict';

/* =========================================================
   Config & constantes
   ========================================================= */
const CFG = window.OQEF_CONFIG || {};
// Captura o retorno dos links de e-mail (#access_token=...&type=signup | #error_code=otp_expired)
// ANTES do Supabase limpar a URL, para mostrar uma página temática.
const AUTH_RETURN = (() => {
  const h = location.hash || '';
  if (!/access_token=|error_code=|error_description=/.test(h)) return null;
  const q = new URLSearchParams(h.replace(/^#\/?/, ''));
  return { type: q.get('type') || '', error: q.get('error_code') || q.get('error') || '', desc: q.get('error_description') || '' };
})();
const sb = (window.supabase && CFG.SUPABASE_URL)
  ? window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, { auth: { persistSession: true, detectSessionInUrl: true, flowType: 'implicit' } })
  : null;

const SENADO = 'https://legis.senado.leg.br/dadosabertos';
const CAMARA = 'https://dadosabertos.camara.leg.br/api/v2';
const IBGE   = 'https://servicodados.ibge.gov.br/api/v1/localidades';
const LEG_START = '2023-02-01';
const BASE = location.origin + location.pathname.replace(/index\.html$/, '');
const SHARE_BASE = (CFG.SHARE_BASE || BASE).replace(/\/?$/, '/');
const shortOf = code => `${SHARE_BASE}s/${code}/`;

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
const CARGO_LABEL = {
  'PREFEITO': 'Prefeito(a)', 'VICE-PREFEITO': 'Vice-prefeito(a)', 'VEREADOR': 'Vereador(a)',
  'DEPUTADO ESTADUAL': 'Deputado(a) Estadual', 'DEPUTADO DISTRITAL': 'Deputado(a) Distrital',
  'GOVERNADOR': 'Governador(a)', 'VICE-GOVERNADOR': 'Vice-governador(a)', 'SENADOR': 'Senador(a)', 'DEPUTADO FEDERAL': 'Deputado(a) Federal'
};
async function eleitos(filter, cargos) {
  if (!sb) return [];
  let q = sb.from('eleitos').select('*').order('nome').limit(3000);
  for (const [k, v] of Object.entries(filter)) q = q.eq(k, v);
  if (cargos) q = q.in('cargo', cargos);
  const { data, error } = await withTimeout(q);
  if (error && error.code === 'PGRST205') return []; // tabela ainda não criada/importada
  if (error) throw error;
  return (data || []).map(localParl);
}
function localParl(x) {
  return { casa: 'local', id: x.id, nome: x.nome, nomeCompleto: x.nome_completo, partido: x.partido, uf: x.uf, foto: null,
    municipio: x.municipio_nome, municipioId: x.municipio_ibge, cargoTSE: x.cargo, cargo: CARGO_LABEL[x.cargo] || x.cargo,
    ano: x.ano, eleicao: x.situacao, numero: x.numero, ocupacao: x.ocupacao, instrucao: x.grau_instrucao, tse: x };
}
// liga senador/deputado federal ao registro dele no TSE (mesmo nome de urna + UF)
async function tseDe(p) {
  if (p.tse) return p.tse;
  if (!sb) return null;
  if (p._tse) return p._tse;
  const cargo = p.casa === 'senado' ? 'SENADOR' : 'DEPUTADO FEDERAL';
  p._tse = withTimeout(sb.from('eleitos').select('*').eq('uf', p.uf).eq('cargo', cargo).eq('nome_norm', norm(p.nome)).order('ano', { ascending: false }), 6000)
    .then(({ data }) => {
      const l = data || [];
      const atual = l.find(x => x.ano <= 2022) || l[0] || null;
      if (atual) atual.reeleito2026 = l.some(x => x.ano === 2026);
      return atual;
    }).catch(() => null);
  return p._tse;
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
  const { data, error } = await withTimeout(sb.from('eleitos').select('*').eq('id', id).single());
  if (error) throw new Error('Não encontramos esse político na base do TSE.');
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
  const { data } = await withTimeout(sb.from('proposicoes_locais').select('*').eq('eleito_id', p.id).order('data_apresentacao', { ascending: false }).limit(60));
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
  const { data, error } = await withTimeout(sb.from('proposicoes_locais').select('*, eleitos(id,nome,partido,uf)').eq('id', id).single());
  if (error) throw error;
  const p = data.eleitos;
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
let isAdmin = false;
async function loadProfile() {
  profile = null; isAdmin = false;
  if (sb && session) sb.rpc('is_admin').then(({ data }) => { isAdmin = !!data; }).catch(() => {});
  if (!sb || !session) { meuOficial = null; return; }
  loadMeuOficial();
  const { data } = await sb.from('profiles').select('display_name,uf,resumo_semanal').eq('id', session.user.id).maybeSingle();
  profile = data || { display_name: session.user.user_metadata?.display_name || session.user.email.split('@')[0] };
}
function renderAuthSlot() {
  const slot = $('#authSlot');
  if (session) {
    const n = profile?.display_name || session.user.email;
    slot.innerHTML = `<button class="btn btn-ghost btn-sm" id="meBtn" aria-haspopup="menu" aria-expanded="false"><span class="avatar" style="width:24px;height:24px;font-size:11px">${esc(initials(n))}</span>${esc(n.split(' ')[0])} <span aria-hidden="true">▾</span></button>`;
    $('#meBtn').onclick = e => { e.stopPropagation(); toggleUserMenu(); };
  } else {
    slot.innerHTML = `<button class="btn btn-dark btn-sm" id="loginBtn">Entrar</button>`;
    $('#loginBtn').onclick = () => openAuth();
  }
}
function toggleUserMenu() {
  const old = $('#userMenu'); if (old) { old.remove(); $('#meBtn')?.setAttribute('aria-expanded', 'false'); return; }
  const n = profile?.display_name || session.user.email;
  const r = $('#meBtn').getBoundingClientRect();
  const m = document.createElement('div');
  m.id = 'userMenu'; m.className = 'menu'; m.setAttribute('role', 'menu');
  m.style.top = (r.bottom + 8 + window.scrollY) + 'px';
  m.style.right = Math.max(12, document.documentElement.clientWidth - r.right) + 'px';
  m.innerHTML = `<div class="menu-h"><span class="avatar">${esc(initials(n))}</span><span><b>${esc(n)}</b><small>${esc(session.user.email)}</small></span></div>
    <a role="menuitem" href="#/perfil">👤 Meu perfil</a>
    <a role="menuitem" href="#/perfil/favoritos">⭐ Meus favoritos</a>
    <a role="menuitem" href="#/perfil/comentarios">💬 Meus comentários</a>
    ${isAdmin ? '<a role="menuitem" href="#/admin">🛡️ Moderação</a>' : ''}
    <button role="menuitem" id="mLogout">🚪 Sair</button>`;
  document.body.appendChild(m);
  $('#meBtn').setAttribute('aria-expanded', 'true');
  m.querySelector('a').focus();
  m.addEventListener('click', e => { if (e.target.closest('a')) m.remove(); });
  $('#mLogout', m).onclick = async () => {
    m.remove();
    if (await uiConfirm({ icon: '🚪', title: 'Vai sair?', text: 'Você continua podendo ver tudo, só não vai poder comentar até entrar de novo.', ok: 'Sair', cancel: 'Ficar de olho' })) {
      await sb.auth.signOut(); toast('Até logo! Continue de olho 👀');
      if (location.hash.startsWith('#/perfil')) location.hash = '#/';
    }
  };
}
document.addEventListener('click', e => { const m = $('#userMenu'); if (m && !m.contains(e.target)) m.remove(); });
window.addEventListener('hashchange', () => $('#userMenu')?.remove());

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

// Substitui confirm()/alert() nativos por diálogos com a cara do site
function uiConfirm({ icon = '🤔', title, text = '', ok = 'Confirmar', cancel = 'Cancelar', danger = true } = {}) {
  return new Promise(resolve => {
    let done = false;
    const finish = v => { if (done) return; done = true; obs.disconnect(); closeModal(); resolve(v); };
    const sheet = openModal(`<div class="dialog">
      <div class="dialog-ico">${icon}</div><h3>${esc(title)}</h3>${text ? `<p>${esc(text)}</p>` : ''}
      <div class="dialog-b">${cancel ? `<button class="btn btn-ghost" data-v="0">${esc(cancel)}</button>` : ''}<button class="btn ${danger ? 'btn-red' : 'btn-dark'}" data-v="1">${esc(ok)}</button></div>
    </div>`, 'sheet-sm');
    $$('[data-v]', sheet).forEach(b => b.onclick = () => finish(b.dataset.v === '1'));
    setTimeout(() => sheet.querySelector('[data-v="1"]').focus(), 40);
    const obs = new MutationObserver(() => { if (modal.hidden && !done) { done = true; obs.disconnect(); resolve(false); } });
    obs.observe(modal, { attributes: true, attributeFilter: ['hidden'] });
  });
}
const uiAlert = (o) => uiConfirm({ cancel: null, danger: false, ok: 'Beleza', ...o });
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
        <label class="check" data-only="signup"><input type="checkbox" id="fTerms"> <span>Li e aceito os <a href="#/termos" target="_blank">Termos de uso</a> e a <a href="#/privacidade" target="_blank">Política de privacidade</a>.</span></label>
        <div class="err" id="authErr"></div>
        <button class="btn btn-dark" style="width:100%" id="authGo">Criar conta e comentar</button>
        <p class="fine center"><button type="button" class="linkbtn" id="magic">Prefiro receber um link mágico por e-mail</button>
          <span data-only="login" hidden> · <button type="button" class="linkbtn" id="forgot">Esqueci minha senha</button></span></p>
        <p class="fine">Ao continuar você concorda em comentar com respeito. Ataques pessoais, discurso de ódio e fake news são removidos.</p>
      </form>
    </div>`);
  const setMode = m => {
    mode = m;
    $$('.seg button', sheet).forEach(b => b.classList.toggle('on', b.dataset.m === m));
    $$('[data-only="signup"]', sheet).forEach(el => el.hidden = m !== 'signup');
    $$('[data-only="login"]', sheet).forEach(el => el.hidden = m !== 'login');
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
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: BASE, data: { display_name: $('#fName').value.trim() || undefined } } });
    if (error) return err(translate(error.message));
    closeModal(); uiAlert({ icon: '✨', title: 'Link mágico enviado', text: `Abra o e-mail que mandamos para ${email} e clique no link para entrar.` });
  };
  $('#forgot').onclick = async () => {
    const email = $('#fEmail').value.trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) return err('Digite seu e-mail acima primeiro.');
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: BASE });
    if (error) return err(translate(error.message));
    closeModal(); uiAlert({ icon: '📬', title: 'Confira seu e-mail', text: `Mandamos um link para ${email} criar uma senha nova.` });
  };
  $('#authForm').onsubmit = async e => {
    e.preventDefault();
    const email = $('#fEmail').value.trim(), password = $('#fPass').value, name = $('#fName').value.trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) return err('E-mail inválido.');
    if (password.length < 6) return err('Senha precisa de pelo menos 6 caracteres.');
    if (mode === 'signup' && name.length < 2) return err('Diga como quer aparecer (mín. 2 letras).');
    if (mode === 'signup' && !$('#fTerms').checked) return err('Para criar a conta, aceite os Termos e a Política de privacidade.');
    const btn = $('#authGo'); btn.disabled = true; err('');
    try {
      if (mode === 'signup') {
        const { data, error } = await sb.auth.signUp({ email, password, options: { data: { display_name: name, uf: localStorage.getItem('oqef:uf') || '', aceite_termos: 'true' }, emailRedirectTo: BASE } });
        if (error) throw error;
        closeModal();
        if (data.session) toast(`Bem-vindo(a), ${name.split(' ')[0]}! Agora pode soltar o verbo.`, 4500);
        else uiAlert({ icon: '📬', title: 'Falta só um clique!', text: `Mandamos um link de confirmação para ${email}. Abra o e-mail (olhe o spam também) e clique em "Confirmar".` });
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
      <input id="q" placeholder="Estado, cidade, partido ou nome de político…" autocomplete="off" aria-label="Buscar">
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
    html += `<div id="resLocal"></div>`;
    if (!html) html = `<div class="empty"><div class="big">🤷</div>Nada encontrado. Tente o nome do estado ou do político.</div>`;
    box.innerHTML = html; active = 0; mark();
  };
  const mark = () => $$('.res', box).forEach((r, i) => r.classList.toggle('act', i === active));
  let lt;
  const drawLocal = () => {
    clearTimeout(lt);
    const q = norm(input.value);
    if (!sb || q.length < 3) return;
    lt = setTimeout(async () => {
      const like = `%${q.replace(/[%_,()]/g, ' ')}%`;
      const [c, p] = await Promise.allSettled([
        withTimeout(sb.from('eleitos').select('municipio_ibge,municipio_nome,uf,nome,partido').eq('cargo', 'PREFEITO').ilike('municipio_norm', like).limit(6), 6000),
        withTimeout(sb.from('eleitos').select('id,nome,partido,uf,cargo,municipio_nome').in('cargo', ['PREFEITO', 'VEREADOR', 'DEPUTADO ESTADUAL', 'DEPUTADO DISTRITAL', 'GOVERNADOR']).ilike('nome_norm', like).limit(8), 6000)
      ]);
      const box2 = $('#resLocal', box); if (!box2 || norm(input.value) !== q) return;
      const cs = c.value?.data || [], ps = p.value?.data || [];
      let h = '';
      if (cs.length) h += `<div class="res-g">Cidades</div>` + cs.map(x => `<a class="res" href="#/uf/${x.uf}/cidade/${x.municipio_ibge}"><span class="ufb r-${UF[x.uf]?.regiao}">🏙️</span><span><b>${esc(x.municipio_nome)} - ${x.uf}</b><small>Prefeito(a): ${esc(x.nome)} (${esc(x.partido)})</small></span></a>`).join('');
      if (ps.length) h += `<div class="res-g">Prefeitos, vereadores e deputados estaduais</div>` + ps.map(x => `<a class="res" href="#/p/local/${x.id}"><span class="ufb">${esc(initials(x.nome))}</span><span><b>${esc(x.nome)}</b><small>${esc(CARGO_LABEL[x.cargo] || x.cargo)} · ${esc(x.partido)}-${x.uf}${x.municipio_nome ? ' · ' + esc(x.municipio_nome) : ''}</small></span></a>`).join('');
      box2.innerHTML = h;
      const empty = $('.empty', box); if (h && empty) empty.remove();
      mark();
    }, 250);
  };
  input.addEventListener('input', draw);
  input.addEventListener('input', drawLocal);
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

// devolve { uf, city } pela localização do aparelho (ou lança erro com mensagem amigável)
function ufByGeo() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('Seu navegador não suporta localização.'));
    navigator.geolocation.getCurrentPosition(async pos => {
      try {
        const { latitude, longitude } = pos.coords;
        const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=pt`);
        const d = await r.json();
        const uf = String(d.principalSubdivisionCode || '').replace('BR-', '');
        if (!UF[uf]) throw new Error();
        localStorage.setItem('oqef:uf', uf);
        resolve({ uf, city: d.city || UF[uf].nome });
      } catch { reject(new Error('Não deu pra identificar seu estado. Escolha na lista.')); }
    }, () => reject(new Error('Permissão de localização negada. Escolha na lista.')), { timeout: 10000 });
  });
}
function locateMe() {
  toast('Procurando você no mapa… 📍');
  ufByGeo().then(({ uf, city }) => { closeModal(); location.hash = `#/uf/${uf}`; toast(`Achamos você: ${city} 👋`); })
    .catch(e => toast(e.message));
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
  if (cached) return shortOf(cached);
  try {
    const { data } = await withTimeout(sb.from('short_links').select('code').eq('path', path).maybeSingle(), 5000);
    if (data?.code) { localStorage.setItem(ck, data.code); return shortOf(data.code); }
    for (let i = 0; i < 3; i++) {
      const code = randCode(6);
      const { error } = await withTimeout(sb.from('short_links').insert({ code, path }), 5000);
      if (!error) { localStorage.setItem(ck, code); return shortOf(code); }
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
async function openShare(path, title, hook, extra = {}) {
  const sheet = openModal(`
    <div class="sheet-h"><h3>Espalha isso! 📣</h3><button class="x" aria-label="Fechar">×</button></div>
    <div class="sheet-b">
      <p class="muted" style="margin:0 0 12px">${esc(title)}</p>
      <div class="share-url"><input id="sUrl" readonly value="gerando link curto…" aria-label="Link curto"><button class="btn btn-dark btn-sm" id="sCopy" disabled>Copiar</button></div>
      <button class="btn btn-yellow share-card" id="sCard">📸 Compartilhar com imagem <small>WhatsApp, Instagram, Facebook</small></button>
      <div class="share-grid" id="sGrid"></div>
    </div>`);
  const card = extra.card || { kicker: '👀 Fiscalize', title, body: extra.resumo || '', foot: hook ? hook.replace(title, '').replace(/[:\s—-]+$/, '') : '' };
  const url = await shortUrl(path);
  if (modal.hidden || !sheet.isConnected) return;
  const resumo = extra.resumo ? String(extra.resumo).replace(/\s+/g, ' ').trim() : '';
  const text = `${hook || '👀 O que estão fazendo?'}\n${hook && hook.includes(title) ? '' : title + '\n'}${resumo ? (resumo.length > 220 ? resumo.slice(0, 220) + '…' : resumo) + '\n' : ''}`;
  $('#sCard', sheet).onclick = async () => {
    const b = $('#sCard', sheet); b.disabled = true;
    const r = await shareCardFile(card, text.trim(), url).catch(() => 'erro');
    b.disabled = false;
    if (r === 'download') { navigator.clipboard?.writeText(url).catch(() => {}); toast('Imagem baixada e link copiado! Poste no Story/Status e cole o link 📸', 5000); }
    if (r === 'erro') toast('Não consegui criar a imagem agora.');
  };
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
    navigator.clipboard?.writeText(url).catch(() => {});
    const r = await shareCardFile(card, text.trim(), url).catch(() => 'erro');
    if (r === 'download') toast('Imagem baixada e link copiado! No Instagram, poste a imagem e use a figurinha "Link" 📸', 5000);
    if (r === 'erro') await copy('Link copiado! Cole no Story (figurinha "Link") ou na DM do Instagram 📸');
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
    <div class="item-top">${casaBadge(m.casa)}<span class="badge">${esc(m.sigla)}</span>${m.situacao ? `<span class="badge yellow">${esc(m.situacao)}</span>` : ''}<span class="when">${esc(fmtDate(m.data))}</span>${m.ementa ? xpBtn({ c: target, s: m.sigla, e: m.ementa, t: target, l: `#/m/${m.casa}/${m.id}` }) : ''}</div>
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

/* ---------- Favoritos ---------- */
let favCache = null;
async function myFavs() {
  if (!sb || !session) return new Set();
  if (favCache) return favCache;
  const { data } = await sb.from('favoritos').select('target');
  favCache = new Set((data || []).map(f => f.target));
  return favCache;
}
async function mountFav(btn, target, label) {
  if (!btn) return;
  const draw = async () => {
    const on = (await myFavs()).has(target);
    btn.classList.toggle('on', on);
    btn.innerHTML = on ? '★ Seguindo' : '☆ Seguir';
    btn.title = on ? 'Remover dos favoritos' : 'Adicionar aos favoritos';
  };
  btn.onclick = async () => {
    if (!requireAuth('Crie sua conta para seguir políticos e projetos e ter tudo no seu perfil.')) return;
    const favs = await myFavs();
    if (favs.has(target)) {
      const { error } = await sb.from('favoritos').delete().eq('target', target).eq('user_id', session.user.id);
      if (error) return toast('Não deu certo, tente de novo.');
      favs.delete(target); toast('Removido dos favoritos.');
    } else {
      const { error } = await sb.from('favoritos').insert({ target, label: String(label).slice(0, 160), user_id: session.user.id });
      if (error) return toast('Não deu certo, tente de novo.');
      favs.add(target); toast('Seguindo! Está no seu perfil ⭐');
    }
    draw();
  };
  const redraw = () => { favCache = null; draw(); };
  authListeners.add(redraw); onLeave(() => authListeners.delete(redraw));
  draw();
}

/* ---------- Ficha na Justiça ---------- */
const OCORR = { investigacao: 'Investigação', inquerito: 'Inquérito', denuncia: 'Denúncia', reu: 'Réu', condenacao: 'Condenação',
  absolvicao: 'Absolvição', arquivamento: 'Arquivamento', inelegibilidade: 'Inelegibilidade', outro: 'Outro' };
async function mountFicha(el, p, target) {
  const nomeBusca = encodeURIComponent((p.nomeCompleto || p.nome).toUpperCase());
  const links = `<div class="row" style="margin-top:10px">
      <a class="chip" target="_blank" rel="noopener" href="https://portal.stf.jus.br/processos/listarPartes.asp?termo=${nomeBusca}">STF ${ICON.ext}</a>
      <a class="chip" target="_blank" rel="noopener" href="https://www.cnj.jus.br/improbidade_adm/consultar_requerido.php">CNJ improbidade ${ICON.ext}</a>
      <a class="chip" target="_blank" rel="noopener" href="https://consultaunificadapje.tse.jus.br/">Justiça Eleitoral ${ICON.ext}</a>
      <a class="chip" target="_blank" rel="noopener" href="https://divulgacandcontas.tse.jus.br/divulga/">Candidatura no TSE ${ICON.ext}</a></div>`;
  el.innerHTML = `<div class="sk" style="height:160px;border-radius:18px"></div>`;
  let tse = null, oc = [], ex = null;
  if (sb) {
    const [a, b, c] = await Promise.allSettled([tseDe(p), withTimeout(sb.from('ocorrencias').select('*').eq('target', target).order('data', { ascending: false }), 6000), empresasDe(p)]);
    tse = a.value || null; oc = b.value?.data || []; ex = c.value?.r || null;
  }
  const motivos = tse?.motivos || [];
  const punicoes = ex?.s || [], contas = ex?.t || [];
  const alerta = motivos.length || punicoes.length || contas.length || oc.some(o => ['condenacao', 'reu', 'inelegibilidade', 'denuncia'].includes(o.tipo));
  const extra = (punicoes.length ? `<div class="alert"><b>🚫 Está na lista de punidos da CGU (CEIS/CNEP)</b><ul>${punicoes.map(sancaoHtml).join('')}</ul>
        <small>Inclui condenações por improbidade enviadas pelo CNJ. Confira no <a href="https://portaldatransparencia.gov.br/sancoes/consulta" target="_blank" rel="noopener">Portal da Transparência</a>.</small></div>` : '')
    + (contas.length ? `<div class="alert"><b>📋 Tem contas julgadas irregulares pelo TCU</b><ul>${contas.map(tcuHtml).join('')}</ul>
        <small>Fonte: lista do TCU enviada à Justiça Eleitoral. Quem decide se a pessoa fica inelegível é a Justiça Eleitoral.</small></div>` : '');
  el.innerHTML = `<div class="card pad ficha ${alerta ? 'warn' : ''}">
    <h3>⚖️ Ficha na Justiça</h3>
    ${tse ? `<p class="muted" style="margin:2px 0 10px;font-size:13px">Eleito(a) em ${tse.ano} para ${esc(CARGO_LABEL[tse.cargo] || tse.cargo)} · ${esc(String(tse.situacao || '').toLowerCase())}</p>` : ''}
    ${motivos.length ? `<div class="alert"><b>🚩 O TSE registra ${motivos.length > 1 ? 'motivos' : 'motivo'} de cassação/indeferimento nesta candidatura</b>
        <ul>${motivos.map(m => `<li>${esc(m.motivo || m.tipo)}${m.processo ? ` <small>· processo ${esc(m.processo)}</small>` : ''}</li>`).join('')}</ul>
        <small>Fonte: dados abertos do TSE (motivos de cassação). Pode haver recurso — confira o processo na Justiça Eleitoral.</small></div>`
      : tse ? `<div class="okbox">✅ Nenhum motivo de cassação ou indeferimento nos dados abertos do TSE para a eleição de ${tse.ano}.</div>`
      : `<div class="okbox neutral">ℹ️ Ainda não ligamos este nome aos registros do TSE.</div>`}
    ${extra}
    ${oc.length ? `<div class="oc-list">${oc.map(o => `<div class="oc"><div class="row"><span class="badge ${['condenacao', 'reu', 'inelegibilidade'].includes(o.tipo) ? 'red' : 'yellow'}">${esc(OCORR[o.tipo] || o.tipo)}</span>${o.orgao ? `<span class="badge">${esc(o.orgao)}</span>` : ''}${o.data ? `<small class="muted">${esc(fmtDate(o.data))}</small>` : ''}</div>
        <b>${esc(o.titulo)}</b>${o.descricao ? `<p>${esc(o.descricao)}</p>` : ''}
        <small class="muted">${o.numero_processo ? `Processo ${esc(o.numero_processo)} · ` : ''}${o.situacao ? esc(o.situacao) + ' · ' : ''}<a href="${esc(o.fonte_url)}" target="_blank" rel="noopener">fonte oficial</a></small></div>`).join('')}</div>`
      : `<p class="muted" style="font-size:13px;margin:10px 0 0">Nenhuma investigação ou processo cadastrado pela nossa curadoria até agora.</p>`}
    <p class="fine" style="margin-top:12px"><b>Investigação não é condenação.</b> Só publicamos o que tem fonte oficial. Consulte você mesmo:</p>
    ${links}
    <p class="fine" style="margin-top:10px">Algo errado ou desatualizado? <a href="#/correcao/${target.replace(/:/g, '/')}">Peça correção ou direito de resposta</a>.</p>
  </div>`;
}

/* ---------- Promessas ---------- */
const PROM = {
  cumprida: ['Cumprida', 'green', '✅'], parcial: ['Parcialmente', 'blue', '🌓'], em_andamento: ['Em andamento', 'yellow', '🚧'],
  nao_iniciada: ['Não iniciada', 'gray', '⏳'], parada: ['Parada', 'orange', '🧊'], quebrada: ['Quebrada', 'red', '💔'], nao_avaliada: ['Em avaliação', 'gray', '🔎']
};
async function mountPromessas(el, p, target) {
  if (!sb) { el.remove(); return; }
  const draw = async () => {
    let rows = [];
    try {
      const { data, error } = await withTimeout(sb.from('promessas').select('*').eq('target', target).order('created_at', { ascending: false }), 6000);
      if (error) throw error; rows = data || [];
    } catch { el.innerHTML = ''; return; }
    const ok = rows.filter(r => r.aprovada);
    const cnt = k => ok.filter(r => r.status === k).length;
    const aval = ok.filter(r => r.status !== 'nao_avaliada').length;
    const pct = aval ? Math.round((cnt('cumprida') + cnt('parcial') * 0.5) / aval * 100) : 0;
    const executivo = ['PREFEITO', 'GOVERNADOR'].includes(p.cargoTSE);
    el.innerHTML = `<div class="card pad promessas">
      <div class="sec-h" style="margin:0 0 6px"><h3>📜 Promessas de campanha</h3>${ok.length ? `<span class="badge">${ok.length} acompanhada${ok.length > 1 ? 's' : ''}</span>` : ''}</div>
      ${aval ? `<div class="prom-sum"><div class="bigmoney">${pct}%</div><span class="muted">de cumprimento entre as promessas já avaliadas</span></div>
        <div class="prom-bar">${['cumprida', 'parcial', 'em_andamento', 'nao_iniciada', 'parada', 'quebrada'].map(k => cnt(k) ? `<span class="pb-${PROM[k][1]}" style="flex:${cnt(k)}" title="${PROM[k][0]}: ${cnt(k)}"></span>` : '').join('')}</div>
        <div class="row" style="margin:8px 0 4px">${['cumprida', 'parcial', 'em_andamento', 'nao_iniciada', 'parada', 'quebrada'].filter(cnt).map(k => `<span class="badge st-${PROM[k][1]}">${PROM[k][2]} ${PROM[k][0]} · ${cnt(k)}</span>`).join('')}</div>` : ''}
      ${rows.length ? `<div class="prom-list">${rows.map(r => { const s = PROM[r.status] || PROM.nao_avaliada; return `<div class="prom">
          <div class="row"><span class="badge st-${s[1]}">${s[2]} ${s[0]}</span>${r.aprovada ? '' : '<span class="badge">⏳ aguardando moderação</span>'}</div>
          <b>${esc(r.titulo)}</b>${r.descricao ? `<p>${esc(r.descricao)}</p>` : ''}
          ${r.status_nota ? `<p class="muted"><i>${esc(r.status_nota)}</i></p>` : ''}
          <small><a href="${esc(r.fonte_url)}" target="_blank" rel="noopener">onde prometeu</a>${r.status_fonte ? ` · <a href="${esc(r.status_fonte)}" target="_blank" rel="noopener">prova do status</a>` : ''}</small></div>`; }).join('')}</div>`
        : `<div class="empty" style="padding:18px"><div class="big">🤐</div><p style="margin-bottom:0">Ninguém cadastrou promessas de ${esc(p.nome)} ainda. Lembra de alguma? Mande com o link de onde foi dita (vídeo, post, entrevista${executivo ? ', plano de governo no TSE' : ''}).</p></div>`}
      ${executivo ? `<p class="fine">O plano de governo registrado na candidatura fica no <a href="https://divulgacandcontas.tse.jus.br/divulga/" target="_blank" rel="noopener">DivulgaCandContas do TSE</a>.</p>` : ''}
      <button class="btn btn-ghost" style="width:100%;margin-top:12px" id="promAdd">➕ Cobrar uma promessa</button>
    </div>`;
    $('#promAdd', el).onclick = () => {
      if (!requireAuth('Cadastre-se para registrar promessas de campanha.')) return;
      const sheet = openModal(`<div class="sheet-h"><h3>Cobrar uma promessa 📜</h3><button class="x" aria-label="Fechar">×</button></div>
        <form class="sheet-b" id="promForm">
          <p class="muted" style="margin:0 0 12px">O que ${esc(p.nome)} prometeu? Nossa moderação confere a fonte antes de publicar e acompanha o andamento.</p>
          <div class="field"><label for="pT">A promessa</label><input class="input" id="pT" maxlength="160" required placeholder="Ex.: Construir 10 creches até 2026"></div>
          <div class="field"><label for="pU">Link de onde foi prometido</label><input class="input" id="pU" type="url" required placeholder="https://…"></div>
          <div class="field"><label for="pD">Detalhes (opcional)</label><textarea class="input" id="pD" maxlength="1000" rows="3"></textarea></div>
          <div class="err" id="pErr"></div>
          <button class="btn btn-dark" style="width:100%">Enviar para moderação</button>
        </form>`);
      $('#promForm', sheet).onsubmit = async e => {
        e.preventDefault();
        const titulo = $('#pT').value.trim(), fonte_url = $('#pU').value.trim(), descricao = $('#pD').value.trim() || null;
        if (titulo.length < 5) return $('#pErr').textContent = 'Descreva a promessa (mín. 5 letras).';
        if (!/^https?:\/\/\S+\.\S+/.test(fonte_url)) return $('#pErr').textContent = 'Cole o link completo da fonte (https://…).';
        const { error } = await sb.from('promessas').insert({ target, titulo, fonte_url, descricao, sugerido_por: session.user.id });
        if (error) return $('#pErr').textContent = 'Não foi possível enviar agora.';
        closeModal(); uiAlert({ icon: '📜', title: 'Promessa enviada!', text: 'Ela aparece pra você agora e pra todo mundo assim que a moderação conferir a fonte.' });
        draw();
      };
    };
  };
  await draw();
  authListeners.add(draw); onLeave(() => authListeners.delete(draw));
}

/* ---------- Denúncia ---------- */
function openReport(commentId, cobrancaId) {
  const sheet = openModal(`<div class="sheet-h"><h3>Denunciar ${cobrancaId ? 'cobrança' : 'comentário'} 🚩</h3><button class="x" aria-label="Fechar">×</button></div>
    <form class="sheet-b" id="repForm">
      <p class="muted" style="margin:0 0 12px">A moderação analisa e remove o que fere as regras. Discordar não é motivo de denúncia 😉</p>
      <div class="radios">${[['ofensa', 'Ofensa ou ataque pessoal'], ['odio', 'Discurso de ódio ou discriminação'], ['fake', 'Desinformação / fake news'], ['spam', 'Spam ou propaganda'], ['dados_pessoais', 'Expõe dados pessoais de alguém'], ['outro', 'Outro motivo']]
        .map(([v, t], i) => `<label class="radio"><input type="radio" name="mot" value="${v}" ${i ? '' : 'checked'}> ${t}</label>`).join('')}</div>
      <div class="field mt"><label for="repD">Detalhes (opcional)</label><textarea class="input" id="repD" maxlength="500" rows="2"></textarea></div>
      <div class="err" id="repErr"></div><button class="btn btn-red" style="width:100%">Enviar denúncia</button></form>`, 'sheet-sm');
  $('#repForm', sheet).onsubmit = async e => {
    e.preventDefault();
    const motivo = $('input[name=mot]:checked', sheet).value, detalhe = $('#repD').value.trim() || null;
    const { error } = await sb.from('denuncias').insert({ comment_id: commentId || null, cobranca_id: cobrancaId || null, motivo, detalhe, user_id: session.user.id });
    if (error && !/duplicate|unique/i.test(error.message)) return $('#repErr').textContent = 'Não foi possível enviar agora.';
    closeModal(); uiAlert({ icon: '🛡️', title: 'Denúncia recebida', text: `Obrigado! A moderação vai analisar ${cobrancaId ? 'essa cobrança' : 'esse comentário'}.` });
  };
}

/* ---------- Patrimônio ---------- */
async function mountPatrimonio(el, p) {
  const t = await tseDe(p);
  const h = (t?.patrimonio_hist || []).filter(x => x.valor != null);
  if (!h.length) { el.innerHTML = ''; return; }
  const max = Math.max(...h.map(x => x.valor), 1);
  const first = h[0], last = h[h.length - 1];
  const growth = h.length > 1 && first.valor > 0 ? Math.round((last.valor / first.valor - 1) * 100) : null;
  el.innerHTML = `<div class="card pad patri">
    <h3>💰 Patrimônio declarado</h3>
    <div class="bigmoney">${money(last.valor)}</div>
    <p class="muted" style="margin:0 0 12px;font-size:13px">declarado ao TSE em ${last.ano}${growth != null ? ` · <b class="${growth >= 0 ? 'up' : 'down'}">${growth >= 0 ? '+' : ''}${growth.toLocaleString('pt-BR')}%</b> desde ${first.ano}` : ''}</p>
    <div class="patri-bars">${h.map(x => `<div class="pb"><span class="pv">${money(x.valor).replace(/,\d\d$/, '')}</span><i style="height:${Math.max(4, Math.round(x.valor / max * 100))}%"></i><small>${x.ano}</small><em>${esc(x.cargo)}</em></div>`).join('')}</div>
    <p class="fine">Valores informados pelo próprio candidato à Justiça Eleitoral, sem correção pela inflação.</p></div>`;
}

/* ---------- 🏢 Empresas, contratos e punições ----------
   dados/empresas/UF.json é gerado por scripts/gerar_empresas_politicos.py (Receita + CGU + TCU, sem CPF).
   Os contratos vêm do PNCP direto do navegador, buscando pelo CNPJ da empresa. */
async function empresasDe(p) {
  const t = await tseDe(p);
  if (!t?.id) return { semTse: true };
  const [d, meta] = await Promise.all([getJSON(`dados/empresas/${t.uf}.json`, 21600).catch(() => null), getJSON('dados/empresas/meta.json', 21600).catch(() => null)]);
  if (!d) return { erro: true };
  return { t, meta, r: d.p?.[t.id] || null, semCpf: (d.x || []).includes(String(t.id)) };
}
const fmtCnpj = c => String(c || '').replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
const sancaoHtml = s => `<li><b>${esc(s.cat || 'Sanção')}</b> <small class="muted">· ${esc(s.cad)}</small><br>
  <small>${esc(s.org || '')}${s.ini ? ` · desde ${esc(fmtDate(s.ini))}` : ''}${s.fim ? ` até ${esc(fmtDate(s.fim))}` : ''}${s.multa ? ` · multa de ${esc(money(s.multa))}` : ''}${s.proc ? ` · processo ${esc(s.proc)}` : ''}</small></li>`;
const tcuHtml = c => `<li><b>Contas julgadas irregulares pelo TCU</b><br><small>Processo ${esc(c.proc || '')}${c.acordao ? ` · acórdão ${esc(c.acordao)}` : ''}${c.mun ? ` · ${esc(c.mun)}-${esc(c.uf || '')}` : ''}${c.transito ? ` · definitivo em ${esc(fmtDate(c.transito))}` : ''}${c.ate ? ` · vale para a Lei da Ficha Limpa até ${esc(fmtDate(c.ate))}` : ''}${c.link ? ` · <a href="${esc(c.link)}" target="_blank" rel="noopener">ver decisão</a>` : ''}</small></li>`;

async function contratosDaEmpresa(cnpj) {
  const d = await getJSON(`${PNCP_BUSCA}?tipos_documento=contrato&ordenacao=-data&pagina=1&tam_pagina=100&status=todos&q=${cnpj}`, 21600);
  const l = (d.items || []).filter(i => String(i.fornecedor_ni || '').slice(0, 8) === cnpj.slice(0, 8));
  return { l, total: l.length >= 100 ? Math.max(d.total || 0, l.length) : l.length };
}
// o PNCP derruba a conexão quando chegam muitas buscas juntas: no máximo 3 por vez
async function emFila(itens, n, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, itens.length) }, async () => { while (i < itens.length) { const k = i++; await fn(itens[k], k); } }));
}

async function mountEmpresas(el, p, seq) {
  el.innerHTML = `<div class="feed">${skItems(2)}</div>`;
  const x = await empresasDe(p);
  if (stale(seq)) return;
  const aviso = `<p class="fine" style="margin-top:12px"><b>Ser sócio de uma empresa que tem contrato com o governo não é crime.</b> Aqui mostramos ligações encontradas em dados públicos, para você acompanhar. Cruzamos o nome completo com os dígitos do CPF que a Receita publica, mas pode haver erro. A lei proíbe, em muitos casos, que a empresa de um político contrate com o órgão onde ele trabalha. Achou algo estranho? Denuncie ao <a href="https://falabr.cgu.gov.br/" target="_blank" rel="noopener">Fala.BR</a> ou ao Ministério Público.</p>`;
  const fonte = x.meta ? `<p class="fine">Fontes: Receita Federal (sócios, ${esc(x.meta.receita)}), CGU (CEIS/CNEP, ${esc(fmtDate(x.meta.cgu))}), TCU e PNCP (contratos).${x.meta.amostra ? ' <b>Versão de teste: só parte da Receita.</b>' : ''}</p>` : '';
  if (x.semTse || x.erro) { el.innerHTML = `<div class="card empty"><div class="big">🏢</div><h3>${x.erro ? 'Os dados de empresas ainda não foram gerados' : 'Ainda não ligamos este nome aos registros do TSE'}</h3><p>Sem isso não dá para procurar empresas com segurança.</p></div>`; return; }
  if (x.semCpf) { el.innerHTML = `<div class="card empty"><div class="big">🔎</div><h3>Não deu para confirmar quem é quem</h3><p>O TSE esconde o CPF dos candidatos desde 2024, e ${esc(p.nome)} não concorreu antes (de 2016 a 2022). Sem o CPF a gente poderia confundir com outra pessoa de mesmo nome, então preferimos não mostrar nada.</p></div>${fonte}`; return; }
  const emp = x.r?.e || [];
  if (!emp.length) { el.innerHTML = `<div class="card pad"><div class="okbox">✅ Não encontramos nenhuma empresa em que ${esc(p.nome)} seja sócio(a) ou administrador(a) na Receita Federal.</div>${fonte}</div>`; return; }
  const t = x.t, municipal = ['PREFEITO', 'VICE-PREFEITO', 'VEREADOR'].includes(t.cargo), estadual = ['GOVERNADOR', 'VICE-GOVERNADOR', 'DEPUTADO ESTADUAL', 'DEPUTADO DISTRITAL'].includes(t.cargo);
  const casa = c => municipal ? t.municipio_ibge && String(c.codigo_ibge) === String(t.municipio_ibge) && /munic/i.test(c.esfera_nome || '')
    : estadual ? c.uf === t.uf && /estad|distr/i.test(c.esfera_nome || '') : /federal/i.test(c.esfera_nome || '');
  const ondeCasa = municipal ? `com a prefeitura de ${t.municipio_nome || 'sua cidade'}` : estadual ? `com o governo de ${UF[t.uf]?.nome || t.uf}` : 'com o governo federal';
  el.innerHTML = `<div class="card pad">
      <h3>🏢 Empresas ligadas a ${esc(p.nome)}</h3>
      <p class="muted" style="margin:2px 0 6px;font-size:14px">${emp.length} empresa${emp.length > 1 ? 's' : ''} na Receita Federal em que aparece como sócio(a), administrador(a) ou titular. Buscando contratos públicos de cada uma…</p>
      <div id="empSum"></div></div>
    <div id="empList" class="feed mt">${emp.map((e, i) => `<div class="card pad emp" data-i="${i}">
      <div class="row" style="justify-content:space-between;align-items:flex-start;gap:8px"><div><b>${esc(e.n || 'Empresa sem nome')}</b>${e.sit ? ` <span class="badge ${e.sit === 'Ativa' ? 'green' : ''}">${e.sit === 'Ativa' ? '🟢 Ativa' : `⚪ ${esc(e.sit === 'Baixada' ? 'Fechada' : e.sit)}${e.dsit ? ` em ${esc(e.dsit.slice(0, 4))}` : ''}`}</span>` : ''}<br><small class="muted">${e.mun ? `${esc(e.mun)}-${esc(e.uf || '')} · ` : ''}CNPJ ${esc(fmtCnpj(e.c))} · ${esc(e.q)}${e.d ? ` desde ${esc(fmtDate(e.d))}` : ''}${e.nat ? ` · ${esc(e.nat)}` : ''}${e.cap ? ` · capital ${esc(moneyCurto(e.cap))}` : ''}</small></div>
        ${e.s?.length ? '<span class="badge red">🚫 Empresa punida</span>' : ''}</div>
      ${e.s?.length ? `<div class="alert"><b>Esta empresa está na lista de punidas da CGU</b><ul>${e.s.map(sancaoHtml).join('')}</ul></div>` : ''}
      <div class="emp-c"><small class="muted">⏳ procurando contratos no PNCP…</small></div>
      <div class="row" style="margin-top:8px"><a class="chip" target="_blank" rel="noopener" href="https://portaldatransparencia.gov.br/pessoa-juridica/${esc(e.c)}">Portal da Transparência ${ICON.ext}</a></div>
    </div>`).join('')}</div>
    ${aviso}${fonte}`;
  let total = 0, nCont = 0, nCasa = 0, vCasa = 0, parcial = false;
  await emFila(emp.slice(0, 12), 3, async (e, i) => {
    if (stale(seq)) return;
    const box = $(`.emp[data-i="${i}"] .emp-c`, el);
    let l, n;
    try { ({ l, total: n } = await contratosDaEmpresa(e.c)); } catch { if (box) box.innerHTML = '<small class="muted">O PNCP não respondeu agora. Tente de novo mais tarde.</small>'; return; }
    if (stale(seq) || !box) return;
    const soma = l.reduce((s, c) => s + Number(c.valor_global || 0), 0), dc = l.filter(casa);
    total += soma; nCont += n; if (n > l.length) parcial = true; nCasa += dc.length; vCasa += dc.reduce((s, c) => s + Number(c.valor_global || 0), 0);
    box.innerHTML = !l.length ? '<small class="muted">Nenhum contrato público encontrado no PNCP.</small>'
      : `${dc.length ? `<div class="alert" style="margin-top:8px"><b>⚠️ ${dc.length} contrato${dc.length > 1 ? 's' : ''} ${esc(ondeCasa)}</b>, onde ${esc(p.nome)} tem mandato.</div>` : ''}
        <details style="margin-top:8px"${dc.length ? ' open' : ''}><summary><b>${n} contrato${n > 1 ? 's' : ''} público${n > 1 ? 's' : ''}</b> · ${esc(moneyCurto(soma))}${n > l.length ? ` <small class="muted">(soma dos ${l.length} mais recentes)</small>` : ''}</summary>
        ${[...l.filter(casa), ...l.filter(c => !casa(c))].slice(0, 30).map(c => `<a class="cont-item" href="https://pncp.gov.br/app${esc(c.item_url || '')}" target="_blank" rel="noopener"><b>${casa(c) ? '⚠️ ' : ''}${esc(frase(c.orgao_nome))}${c.municipio_nome ? ` · ${esc(c.municipio_nome)}-${esc(c.uf || '')}` : ''}</b><small>${esc(frase(c.description || c.title).slice(0, 140))}<br>${esc(money(c.valor_global || 0))} · ${esc(fmtDate(c.data_assinatura))}${c.modalidade_licitacao_nome ? ` · ${esc(c.modalidade_licitacao_nome)}` : ''} ${ICON.ext}</small></a>`).join('')}</details>`;
  });
  if (stale(seq)) return;
  const intro = $('#empSum', el)?.previousElementSibling;
  if (intro) intro.textContent = `${emp.length} empresa${emp.length > 1 ? 's' : ''} na Receita Federal em que aparece como sócio(a), administrador(a) ou titular.`;
  const sum = $('#empSum', el);
  if (sum) sum.innerHTML = `<div class="facts" style="margin-top:8px">
      <div class="fact"><small>Empresas</small><b>${emp.length}</b></div>
      <div class="fact"><small>Contratos públicos (PNCP)</small><b>${nCont}</b>${nCont ? `<span>${esc(moneyCurto(total))}${parcial ? ' nos mais recentes' : ''}</span>` : ''}</div>
      <div class="fact"><small>Contratos ${esc(ondeCasa)}</small><b class="${nCasa ? 'down' : ''}">${nCasa ? `⚠️ ${nCasa}` : 'nenhum'}</b>${nCasa ? `<span>${esc(moneyCurto(vCasa))}</span>` : ''}</div>
    </div>${emp.length > 12 ? '<p class="fine">Mostrando os contratos das 12 primeiras empresas.</p>' : ''}<p class="fine">O PNCP reúne contratos publicados desde 2021; cidades pequenas às vezes ainda não publicam lá.</p>`;
}

/* ---------- 📰 Notícias do político ----------
   Usa a função "buscar" (Google Notícias, sem IA). Veículos conhecidos aparecem primeiro;
   o resto vai em "outros sites", para a pessoa conferir a fonte. */
const VEICULOS = /\b(g1|globo|o globo|folha|estad[aã]o|estadao|uol|cnn brasil|bbc|ag[eê]ncia brasil|ebc|poder360|metr[oó]poles|correio braziliense|valor|band|bandnews|sbt|r7|record|terra|exame|veja|carta ?capital|isto[ée]|piau[ií]|nexo|intercept|ag[eê]ncia c[aâ]mara|c[aâ]mara dos deputados|ag[eê]ncia senado|senado federal|tse|stf|gazeta do povo|gzh|zero hora|o tempo|estado de minas|jornal do commercio|jc online|di[aá]rio de pernambuco|o povo|di[aá]rio do nordeste|a tarde|correio\*?|nsc total|a gazeta|o liberal|di[aá]rio do par[aá]|jornal do brasil|extra|o dia|tribuna|jornal da para[ií]ba|di[aá]rio de s[aã]o paulo|cbn|jovem pan|band news|aos fatos|lupa|reuters|afp|agência estado|broadcast|infomoney|cnn)\b/i;
async function abrirNoticias(p) {
  const nome = p.nome, ctx = p.casa === 'senado' ? 'senador' : p.casa === 'camara' ? 'deputado' : p.municipio ? p.municipio : (UF[p.uf]?.nome || '');
  const q = `"${nome}" ${ctx}`.trim();
  const google = `https://news.google.com/search?q=${encodeURIComponent(q)}&hl=pt-BR&gl=BR&ceid=BR:pt-419`;
  const sheet = openModal(`<div class="sheet-h"><h3>📰 Notícias sobre ${esc(nome)}</h3><button class="x" aria-label="Fechar">×</button></div>
    <div class="sheet-b" id="nwBody"><div class="feed">${skItems(3)}</div></div>`);
  let d = null;
  try { d = await buscaNoticias(q); } catch {}
  if (!sheet.isConnected) return;
  const vistos = new Set(), l = [...(d?.noticias || []), ...(d?.checagens || [])].filter(i => { const k = i.titulo.toLowerCase(); if (vistos.has(k)) return false; vistos.add(k); return true;  }).sort((a, b) => (Date.parse(b.data) || 0) - (Date.parse(a.data) || 0));
  const conhecidos = l.filter(i => VEICULOS.test(i.fonte)), outros = l.filter(i => !VEICULOS.test(i.fonte));
  const item = (i, ok) => `<a class="cont-item" href="${esc(i.link)}" target="_blank" rel="noopener noreferrer"><b>${esc(i.titulo)}</b><small>${ok ? '✅ ' : ''}${esc(i.fonte || 'fonte não informada')}${i.data ? ` · ${esc(ago(i.data))}` : ''} ${ICON.ext}</small></a>`;
  $('#nwBody', sheet).innerHTML = (!l.length
    ? `<div class="empty" style="padding:18px"><div class="big">🗞️</div><p>Não achamos notícias recentes com o nome de ${esc(nome)}. Isso é comum com vereadores de cidades pequenas.</p></div>`
    : `${conhecidos.length ? `<h4 style="margin:0 0 8px">✅ Jornais e veículos conhecidos</h4>${conhecidos.map(i => item(i, true)).join('')}` : ''}
       ${outros.length ? `<h4 style="margin:${conhecidos.length ? 16 : 0}px 0 8px">Outros sites <small class="muted" style="font-weight:400">· confira quem publicou antes de acreditar</small></h4>${outros.map(i => item(i, false)).join('')}` : ''}`)
    + `<p class="fine" style="margin-top:14px">As notícias vêm do Google Notícias e são escritas pelos próprios jornais: nós não escrevemos nem escolhemos. Pode aparecer alguém com o mesmo nome. Recebeu algo duvidoso? Use o <a href="#/checa">É verdade?</a></p>
      <a class="btn btn-ghost" style="width:100%;margin-top:10px" href="${esc(google)}" target="_blank" rel="noopener">Ver mais no Google Notícias ${ICON.ext}</a>`;
  $$('a[href^="#/"]', sheet).forEach(a => a.addEventListener('click', () => closeModal()));
}

/* ---------- 🚔 Polícia Federal ----------
   A PF não publica lista de investigados (inquéritos são sigilosos). O que existe de público
   é o que a imprensa noticiou: operações, buscas, indiciamentos, arquivamentos.
   Busca no Google Notícias e só mostra manchetes que citam o nome E falam de PF/investigação. */
const RE_PF = /pol[ií]cia federal|\bPF\b|opera[cç][aã]o|investig|inqu[eé]rito|indici|busca e apreens|mandado|pres[oa]\b|pris[aã]o|denunciad|deflagr|delat|arquiv|absolv|r[eé]u\b|condenad/i;
const PF_STATUS = [
  // a etiqueta diz o ASSUNTO da manchete, não o que aconteceu com o político (a notícia pode ser sobre outra pessoa)
  [/absolv|inocentad/i, 'Assunto: absolvição', ''], [/arquiv|trancad/i, 'Assunto: arquivamento', ''],
  [/condenad/i, 'Assunto: condenação', 'red'], [/pres[oa]\b|pris[aã]o/i, 'Assunto: prisão', 'red'],
  [/r[eé]u\b|denunciad|den[uú]ncia/i, 'Assunto: denúncia', 'yellow'], [/indici/i, 'Assunto: indiciamento', 'yellow'],
  [/alvo|busca e apreens|mandado|opera[cç][aã]o|deflagr/i, 'Assunto: operação da PF', 'yellow'], [/investig|inqu[eé]rito|apura/i, 'Assunto: investigação', 'yellow'],
];
async function abrirPF(p) {
  const nome = p.nome, completo = p.nomeCompleto || p.nome;
  const tokens = [...new Set(norm(`${nome} ${completo}`).split(/\s+/).filter(w => w.length >= 4 && !/^(astronauta|delegado|delegada|pastor|pastora|doutor|doutora|professor|professora|capitao|coronel|sargento|cabo|irmao|irma)$/.test(w)))];
  const urna = norm(nome).replace(/^(astronauta|delegado|delegada|pastor|pastora|doutor|doutora|dr|dra|professor|professora|capitao|coronel|sargento|cabo|irmao|irma|general|major|tenente|padre|bispo)\s+/, '').trim();
  const citaNome = t => { const x = norm(t); return (urna.includes(' ') && x.includes(urna)) || tokens.filter(w => new RegExp(`\\b${w}\\b`).test(x)).length >= Math.min(2, tokens.length); };
  const sheet = openModal(`<div class="sheet-h"><h3>🚔 Polícia Federal e ${esc(nome)}</h3><button class="x" aria-label="Fechar">×</button></div>
    <div class="sheet-b" id="pfBody"><div class="feed">${skItems(3)}</div></div>`);
  const res = await Promise.all([`"${completo}" "Polícia Federal"`, `"${nome}" Polícia Federal operação`, `"${nome}" PF investigação`].map(q => buscaNoticias(q).catch(() => null)));
  if (!sheet.isConnected) return;
  const vistos = new Set();
  const l = res.flatMap(d => [...(d?.noticias || []), ...(d?.checagens || [])])
    .filter(i => { const k = i.titulo.toLowerCase(); if (vistos.has(k)) return false; vistos.add(k); return citaNome(i.titulo) && RE_PF.test(i.titulo); })
    .sort((a, b) => (Date.parse(b.data) || 0) - (Date.parse(a.data) || 0));
  const status = t => PF_STATUS.find(([re]) => re.test(t)) || [null, 'Notícia', ''];
  const item = i => { const [, st, cls] = status(i.titulo); const ok = VEICULOS.test(i.fonte); return `<a class="cont-item" href="${esc(i.link)}" target="_blank" rel="noopener noreferrer"><span class="badge ${cls}" style="align-self:flex-start;margin-bottom:4px">${st}</span><b>${esc(i.titulo)}</b><small>${ok ? '✅ ' : ''}${esc(i.fonte || 'fonte não informada')}${i.data ? ` · ${esc(fmtDate(new Date(i.data).toISOString().slice(0, 10)))}` : ''} ${ICON.ext}</small></a>`; };
  const conhecidos = l.filter(i => VEICULOS.test(i.fonte)), outros = l.filter(i => !VEICULOS.test(i.fonte));
  const google = `https://news.google.com/search?q=${encodeURIComponent(`"${completo}" "Polícia Federal"`)}&hl=pt-BR&gl=BR&ceid=BR:pt-419`;
  $('#pfBody', sheet).innerHTML = `<div class="okbox neutral" style="margin-top:0;font-weight:500">ℹ️ A Polícia Federal <b>não divulga a lista de quem investiga</b>: os inquéritos correm em sigilo. Aqui reunimos o que <b>a imprensa noticiou</b> com o nome de ${esc(nome)} junto de Polícia Federal, operações ou investigações.</div>`
    + (!l.length ? `<div class="empty" style="padding:18px"><div class="big">🔎</div><p style="margin-bottom:0">Não achamos notícias ligando ${esc(nome)} a operações ou investigações da Polícia Federal.</p><p class="fine">Isso não garante que não exista investigação: muitas são sigilosas.</p></div>`
      : `${conhecidos.length ? `<h4 style="margin:14px 0 8px">✅ Jornais e veículos conhecidos</h4>${conhecidos.map(item).join('')}` : ''}
         ${outros.length ? `<h4 style="margin:14px 0 8px">Outros sites <small class="muted" style="font-weight:400">· confira quem publicou</small></h4>${outros.map(item).join('')}` : ''}`)
    + `<p class="fine" style="margin-top:14px"><b>Investigação não é condenação.</b> Ser citado numa notícia não quer dizer que a pessoa cometeu crime, e pode ser alguém com o mesmo nome. A etiqueta mostra só o assunto da manchete, que pode ser sobre outra pessoa: leia a matéria para saber o que aconteceu. Processos no STF: <a href="https://portal.stf.jus.br/processos/listarPartes.asp?termo=${encodeURIComponent(completo.toUpperCase())}" target="_blank" rel="noopener">consultar no STF</a>.</p>
      <div class="row" style="margin-top:10px;gap:8px"><a class="btn btn-ghost" style="flex:1" href="${esc(google)}" target="_blank" rel="noopener">Ver no Google Notícias ${ICON.ext}</a><a class="btn btn-ghost" style="flex:1" href="https://www.gov.br/pf/pt-br/assuntos/noticias" target="_blank" rel="noopener">Notícias da PF ${ICON.ext}</a></div>`;
}

/* ---------- Como votou ---------- */
const votoCls = v => /^sim/i.test(v) ? 'v-sim' : /^(n[ãa]o|obstru)/i.test(v) ? 'v-nao' : 'v-out';
async function showVotos(el, p, seq) {
  el.innerHTML = `<div class="feed">${skItems(3)}</div>`;
  if (!sb) { el.innerHTML = errorBox(); return; }
  const vc = p.casa === 'local' ? 'assembleia' : p.casa;
  const [a, v] = await Promise.all([
    withTimeout(sb.from('alinhamento').select('*').eq('casa', vc).eq('parlamentar_id', String(p.id)).maybeSingle(), 8000).catch(() => ({})),
    withTimeout(sb.from('votos').select('voto,data,com_governo,com_maioria,votacoes(id,titulo,proposicao_id,proposicao_sigla,descricao,ementa,resultado,orient_governo,sim,nao)')
      .eq('casa', vc).eq('parlamentar_id', String(p.id)).order('data', { ascending: false }).limit(80), 8000).catch(() => ({}))
  ]);
  if (stale(seq)) return;
  const al = a?.data, rows = v?.data || [];
  if (!rows.length) {
    el.innerHTML = `<div class="card empty"><div class="big">🗳️</div><h3>Nenhum voto nominal registrado ainda</h3><p>${p.casa === 'local' ? 'As votações da Assembleia que deram o que falar são cadastradas pela moderação, sempre com fonte.' : `As votações nominais do plenário são importadas diariamente. Se ${esc(p.nome)} está no mandato, os votos aparecem aqui em breve.`}</p></div>`;
    return;
  }
  const pg = al?.com_orientacao ? Math.round(al.com_governo / al.com_orientacao * 100) : null;
  const pm = al?.validos ? Math.round(al.com_maioria / al.validos * 100) : null;
  el.innerHTML = `<div class="card pad votesum">
      ${pg != null ? `<div><div class="bigmoney">${pg}%</div><small>votou <b>com o governo</b><br>(${al.com_governo} de ${al.com_orientacao} votações com orientação)</small></div>` : ''}
      ${pm != null ? `<div><div class="bigmoney">${pm}%</div><small>votou <b>com a maioria</b> do plenário<br>(${al.com_maioria} de ${al.validos})</small></div>` : ''}
      <div><div class="bigmoney">${al?.votos ?? rows.length}</div><small>votos nominais<br>registrados nesta legislatura</small></div>
    </div>
    <div class="row" style="margin:14px 0 10px">
      <button class="chip on" data-vf="">Todos</button>
      ${p.casa === 'camara' ? '<button class="chip" data-vf="gov">🔥 Votou contra o governo</button>' : ''}
      <button class="chip" data-vf="maioria">Votou contra a maioria</button>
    </div>
    <div class="feed" id="vlist"></div>`;
  const draw = f => {
    const list = f === 'gov' ? rows.filter(r => r.com_governo === false) : f === 'maioria' ? rows.filter(r => r.com_maioria === false) : rows;
    $('#vlist', el).innerHTML = list.length ? list.map(r => { const t = r.votacoes || {}; return `<a class="card item" href="${t.id ? votLink(t.id) : '#'}">
        <div class="item-top"><span class="vote-badge ${votoCls(r.voto)}">${esc(r.voto)}</span>${t.titulo || t.proposicao_sigla ? `<span class="badge">${esc(t.titulo || t.proposicao_sigla)}</span>` : ''}
          ${t.resultado ? `<span class="badge ${t.resultado === 'Aprovada' ? 'camara' : 'red'}">${esc(t.resultado)}</span>` : ''}${r.com_governo === false ? '<span class="badge yellow">contra o governo</span>' : ''}<span class="when">${esc(fmtDate(r.data))}</span></div>
        <p>${esc(t.ementa || t.descricao || '')}</p>
        <div class="item-foot"><span>Placar: ${t.sim ?? '–'} sim × ${t.nao ?? '–'} não${t.orient_governo ? ` · governo orientou <b>${esc(t.orient_governo)}</b>` : ''}</span></div></a>`; }).join('')
      : '<div class="card empty">Nada nesse filtro. 👏</div>';
  };
  $$('[data-vf]', el).forEach(b => b.onclick = () => { $$('[data-vf]', el).forEach(x => x.classList.toggle('on', x === b)); draw(b.dataset.vf); });
  draw('');
}

/* ---------- Votações de uma proposta ---------- */
async function mountVotacoes(el, casa, id) {
  if (!sb || casa === 'local') { el.remove(); return; }
  const { data } = await withTimeout(sb.from('votacoes').select('*').eq('casa', casa).eq('proposicao_id', String(id)).order('data', { ascending: false }), 8000).catch(() => ({}));
  if (!data?.length) { el.innerHTML = ''; return; }
  const my = profile?.uf || localStorage.getItem('oqef:uf') || '';
  el.innerHTML = `<div class="card pad"><h3 style="font-size:18px;margin-bottom:12px">🗳️ Como votaram no plenário</h3>
    ${data.map(v => { const tot = Math.max(1, v.sim + v.nao + v.outros); return `<div class="vt">
      <div class="item-top"><span class="badge ${v.aprovada ? 'camara' : v.aprovada === false ? 'red' : ''}">${esc(v.resultado || '—')}</span><span class="when">${esc(fmtDate(v.data))}</span></div>
      <p>${esc(v.descricao || '')}</p>
      <div class="placar"><span class="ps" style="flex:${v.sim}"></span><span class="pn" style="flex:${v.nao}"></span><span class="po" style="flex:${v.outros}"></span></div>
      <div class="row" style="font-size:13px;font-weight:700;margin:6px 0"><span class="v-sim-t">${v.sim} sim (${Math.round(v.sim / tot * 100)}%)</span><span class="v-nao-t">${v.nao} não</span><span class="muted">${v.outros} outros</span>${v.orient_governo ? `<span class="badge">governo orientou ${esc(v.orient_governo)}</span>` : ''}</div>
      <div class="row"><a class="btn btn-dark btn-sm" href="${votLink(v.id)}">🗺️ Ver por estado</a><button class="btn btn-ghost btn-sm" data-vid="${esc(v.id)}">Ver como cada um votou</button></div><div class="vwho" hidden></div></div>`; }).join('')}</div>`;
  $$('[data-vid]', el).forEach(b => b.onclick = async () => {
    const box = b.parentElement.nextElementSibling;
    if (!box.hidden) { box.hidden = true; return; }
    box.hidden = false; box.innerHTML = '<div class="sk" style="height:80px"></div>';
    const { data: vs } = await sb.from('votos').select('parlamentar_id,nome,partido,uf,voto').eq('votacao_id', b.dataset.vid).order('nome').limit(600);
    const ufs = [...new Set((vs || []).map(x => x.uf))].sort();
    const draw = uf => {
      const l = (vs || []).filter(x => !uf || x.uf === uf);
      const groups = {}; l.forEach(x => (groups[x.voto] = groups[x.voto] || []).push(x));
      box.querySelector('.vg').innerHTML = Object.entries(groups).sort((a, b) => b[1].length - a[1].length).map(([voto, ps]) => `<div class="vgrp"><b class="vote-badge ${votoCls(voto)}">${esc(voto)} · ${ps.length}</b>
        <div class="row">${ps.map(x => `<a class="chip" href="#/p/${casa}/${x.parlamentar_id}">${esc(x.nome)} <small>${esc(x.partido || '')}-${esc(x.uf || '')}</small></a>`).join('')}</div></div>`).join('') || '<p class="muted">Ninguém dessa UF votou.</p>';
    };
    box.innerHTML = `<div class="row" style="margin:10px 0"><label class="muted" style="font-size:13px">Filtrar por estado</label><select class="input" style="max-width:200px;padding:8px">${['', ...ufs].map(u => `<option value="${u}" ${u === my ? 'selected' : ''}>${u ? (UF[u]?.nome || u) : 'Todos'}</option>`).join('')}</select></div><div class="vg"></div>`;
    const sel = box.querySelector('select'); sel.onchange = () => draw(sel.value);
    draw(ufs.includes(my) ? my : '');
  });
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
async function mountComments(el, target, label, opts = {}) {
  if (!sb) { el.innerHTML = `<div class="card pad empty">Comentários indisponíveis no momento.</div>`; return; }
  let rows = [], replyTo = null, ofs = {}, podeFixar = false, comFixado = true;
  const pageLink = targetLink(target) || location.hash;
  const load = async () => {
    try {
      const cols = 'id,body,created_at,parent_id,user_id,profiles!comments_user_id_fkey(display_name,uf),comment_likes(user_id)';
      const q = c => withTimeout(sb.from('comments').select(c).eq('target', target).order('created_at', { ascending: false }).limit(300), 8000);
      let { data, error } = await q(comFixado ? cols + ',fixado_em' : cols);
      if (error && comFixado && /fixado_em/.test(error.message || '')) { comFixado = false; ({ data, error } = await q(cols)); }  // banco ainda sem a migração 005
      if (error) throw error;
      rows = data || [];
      const ids = rows.map(r => r.user_id);
      [ofs, podeFixar] = await Promise.all([
        oficiaisDe(ids),
        session && comFixado ? sb.rpc('pode_fixar', { p_target: target }).then(r => !!r.data).catch(() => false) : false
      ]);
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
    const of = ofs[c.user_id];
    return `<div class="cmt ${of ? 'oficial' : ''} ${c.fixado_em ? 'fixado' : ''}" data-id="${c.id}">
      <span class="avatar">${of ? '✔' : esc(initials(n))}</span>
      <div class="cmt-b">
        ${c.fixado_em ? '<div class="pin-l">📌 Fixado</div>' : ''}
        <div class="cmt-h"><b>${esc(n)}</b>${seloOficial(of)}${c.profiles?.uf && !of ? `<span class="badge">${esc(c.profiles.uf)}</span>` : ''}<small>${esc(ago(c.created_at))}</small></div>
        <div class="cmt-t">${esc(c.body)}</div>
        <div class="cmt-a">
          <button data-like class="${liked ? 'on' : ''}">${ICON.heart} ${likes || ''} Curtir</button>
          ${c.parent_id ? '' : '<button data-reply>↩ Responder</button>'}
          <button data-share title="Compartilhar este comentário">📣 Espalhar</button>
          ${podeFixar && !c.parent_id ? `<button data-pin>${c.fixado_em ? '📌 Desafixar' : '📌 Fixar'}</button>` : ''}
          ${mine || isAdmin ? '<button data-del>Apagar</button>' : ''}
          ${mine ? '' : '<button data-report title="Denunciar comentário">🚩 Denunciar</button>'}
        </div>
        ${replyTo === c.id ? `<form class="reply-box composer" data-reply-form><textarea class="input" maxlength="1000" placeholder="Responder a ${esc(n)}…" required></textarea><div class="row"><small></small><span class="row"><button type="button" class="btn btn-ghost btn-sm" data-cancel>Cancelar</button><button class="btn btn-dark btn-sm">Responder</button></span></div></form>` : ''}
      </div></div>`;
  };
  const mine = c => session && c.user_id === session.user.id;
  const draw = () => {
    const top = rows.filter(r => !r.parent_id).sort((a, b) => (b.fixado_em ? 1 : 0) - (a.fixado_em ? 1 : 0) || (b.fixado_em || '').localeCompare(a.fixado_em || ''));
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
      b('data-share') && (b('data-share').onclick = () => {
        const c = rows.find(r => r.id === id), n = c.profiles?.display_name || 'Cidadão', of = ofs[c.user_id];
        const card = { ...(opts.card || {}), kicker: opts.card?.kicker || 'Comentário', title: opts.card?.title || label, body: c.body, author: of ? `${n} (${of.cargo}, perfil oficial)` : n, foot: '💬 E você, o que acha? Comente também' };
        openShare(pageLink, label, `💬 ${mine(c) ? 'Comentei' : n + ' comentou'} sobre: ${label}`, { resumo: `“${c.body}”`, card });
      });
      b('data-pin') && (b('data-pin').onclick = async () => {
        const c = rows.find(r => r.id === id);
        const { error } = await sb.rpc('fixar_comentario', { p_id: id, p_fixar: !c.fixado_em });
        if (error) return toast(error.message);
        toast(c.fixado_em ? 'Comentário desafixado.' : 'Comentário fixado no topo 📌'); load();
      });
      b('data-report') && (b('data-report').onclick = () => {
        if (!requireAuth('Entre para denunciar comentários abusivos.')) return;
        openReport(id);
      });
      b('data-del') && (b('data-del').onclick = async () => {
        if (!await uiConfirm({ icon: '🗑️', title: 'Apagar comentário?', text: 'Ele some pra todo mundo e não dá pra desfazer.', ok: 'Apagar', cancel: 'Manter' })) return;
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
  [/^#\/uf\/([A-Z]{2})(?:\/(senado|camara|governo|estadual|cidade|vereadores))?(?:\/(\d+))?$/, viewState],
  [/^#\/perfil(?:\/(favoritos|comentarios|editar))?$/, viewPerfil],
  [/^#\/bem-vindo$/, viewBemVindo],
  [/^#\/votacoes(?:\/([A-Z]{2}))?$/, viewVotacoes],
  [/^#\/v\/(camara|senado|assembleia)\/([\w-]+)(?:\/([A-Z]{2}))?$/, viewVotacao],
  [/^#\/admin(?:\/(destaques|pautas|cobrancas|verificacoes|contatos|promessas|denuncias|ocorrencias|pedidos))?$/, viewAdmin],
  [/^#\/(termos|privacidade)$/, viewLegal],
  [/^#\/correcao(?:\/([pmv])\/(camara|senado|local|assembleia)\/([\w-]+))?$/, viewCorrecao],
  [/^#\/p\/(senado|camara|local)\/([\w-]+)$/, viewParl],
  [/^#\/m\/(senado|camara|local)\/([\w-]+)$/, viewMateria],
  [/^#\/sobre$/, viewSobre],
  [/^#\/pautas$/, viewPautas],
  [/^#\/pauta\/([0-9a-f-]{36})$/, viewPauta],
  [/^#\/(?:cobre|cobrar|cobranca)\b/, viewCobreRetirado],
  [/^#\/verificacao(?:\/(senado|camara|local)\/([\w-]+))?$/, viewVerificacao],
  [/^#\/gastos(?:\/([A-Z]{2}))?$/, viewGastos],
  [/^#\/checa$/, viewChecaHome],
  [/^#\/checa\/([0-9a-f-]{36})$/, viewChecagem],
  [/^#\/dinheiro$/, viewDinheiroEscolha],
  [/^#\/dinheiro\/([A-Z]{2})\/(\d{7})$/, viewDinheiro],
  [/^#\/diario$/, viewDiarioEscolha],
  [/^#\/diario\/([A-Z]{2})\/(\d{7})$/, viewDiario],
  [/^#\/novos(?:\/([A-Z]{2}))?$/, viewNovos]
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
  <section class="section" style="padding-bottom:0"><div class="wrap" id="homeExtra"></div></section>

  <section class="section"><div class="wrap">
    <div class="sec-h"><div><h2>Acabou de chegar no Congresso</h2><p>Projetos de lei, PECs e MPs apresentados agora. Atualiza sozinho a cada 2 minutos.</p></div>
      <div class="row" id="feedTabs"><button class="chip on" data-f="all">Tudo</button><button class="chip" data-f="camara">Câmara</button><button class="chip" data-f="senado">Senado</button></div></div>
    <div class="grid g2" style="grid-template-columns:1fr;gap:20px">
      <div class="layout" style="margin:0">
        <div class="feed" id="feed">${skItems(5)}</div>
        <aside class="side"><div id="trending"></div>
          <div id="lastVotes"></div>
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
  homeExtras(seq);
  if (sb) withTimeout(sb.from('votacoes').select('id,casa,data,proposicao_id,proposicao_sigla,ementa,descricao,resultado,aprovada,sim,nao').order('data', { ascending: false }).limit(6), 8000)
    .then(({ data }) => {
      if (stale(seq) || !data?.length) return;
      $('#lastVotes').innerHTML = `<div class="card"><div class="pad" style="padding-bottom:6px"><h3 style="font-size:18px">🗳️ Votado no plenário</h3></div>
        ${data.map(v => `<a class="trend" href="${votLink(v.id)}"><span class="badge ${v.aprovada ? 'camara' : 'red'}">${v.aprovada ? '✔' : '✖'}</span>
          <span>${esc(v.proposicao_sigla || '')} <small class="muted" style="display:block;font-weight:500">${esc((v.ementa || v.descricao || '').slice(0, 90))}…</small></span><span class="badge">${v.sim}×${v.nao}</span></a>`).join('')}<a class="trend" href="#/votacoes" style="justify-content:center;font-weight:800">Ver todas as votações e filtrar por estado →</a></div>`;
    }).catch(() => {});
}
function interleave(a, b) { const out = []; for (let i = 0; i < Math.max(a.length, b.length); i++) { a[i] && out.push(a[i]); b[i] && out.push(b[i]); } return out; }
async function loadTrending(seq) {
  if (!sb) return;
  try {
    const { data, error } = await withTimeout(sb.from('trending').select('*'), 6000);
    if (error || stale(seq) || !data?.length) return;
    $('#trending').innerHTML = `<div class="card"><div class="pad" style="padding-bottom:6px"><h3 style="font-size:18px">🔥 Mais comentados da semana</h3></div>
      ${data.map((t, i) => { return `<a class="trend" href="${targetLink(t.target)}"><span class="pos">${i + 1}</span><span>${esc(t.label || t.target)}</span><span class="badge">${t.total} 💬</span></a>`; }).join('')}</div>`;
  } catch {}
}

/* ---------- Estado ---------- */
async function viewState(seq, uf, tab = 'senado', munId) {
  const u = UF[uf]; if (!u) { location.hash = '#/'; return; }
  if (tab === 'vereadores') tab = 'cidade';
  localStorage.setItem('oqef:uf', uf);
  setTitle(u.nome);
  const isDF = uf === 'DF';
  const tabs = [['senado', 'Senadores'], ['camara', 'Deputados federais'], ['governo', isDF ? 'Governo do DF' : 'Governo do estado'],
    ['estadual', isDF ? 'Deputados distritais' : 'Deputados estaduais'], ...(isDF ? [] : [['cidade', '🏙️ Minha cidade']])];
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
  const noData = () => `<div class="card empty"><div class="big">🗳️</div><h3>Nenhum eleito encontrado aqui</h3>
    <p>Esses dados vêm dos arquivos abertos do Tribunal Superior Eleitoral (TSE). Se a lista estiver vazia, a importação ainda não foi feita ou o TSE não traz esse cargo para este lugar.</p></div>`;
  const people = async (loader, label, target = pane, emptyMsg) => {
    target.innerHTML = `<div class="grid gcards">${skPeople(9)}</div>`;
    let list;
    try { list = await loader(); } catch (e) { if (!stale(seq)) { target.innerHTML = errorBox(null, true); $('[data-retry]', target).onclick = () => people(loader, label, target, emptyMsg); } return; }
    if (stale(seq)) return;
    if (target === pane) $(`[data-n="${tab}"]`).textContent = list.length;
    if (!list.length) { target.innerHTML = emptyMsg || noData(label); return; }
    const parties = [...new Set(list.map(p => p.partido).filter(Boolean))].sort();
    const many = list.length > 6;
    target.innerHTML = `${many ? `<div class="toolbar"><input class="input" data-flt placeholder="Filtrar ${esc(label)} por nome…" aria-label="Filtrar">
      <div class="row">${parties.length > 1 ? `<button class="chip on" data-p="">Todos</button>` + parties.map(p => `<button class="chip" data-p="${esc(p)}">${esc(p)}</button>`).join('') : ''}</div></div>` : ''}
      <div class="grid gcards" data-plist></div>`;
    let party = '';
    const draw = () => {
      const q = norm($('[data-flt]', target)?.value);
      const f = list.filter(p => (!party || p.partido === party) && (!q || norm(p.nome).includes(q)));
      $('[data-plist]', target).innerHTML = f.length ? f.map(parlCard).join('') : `<div class="muted">Ninguém com esse filtro.</div>`;
    };
    const flt = $('[data-flt]', target); if (flt) flt.oninput = draw;
    $$('[data-p]', target).forEach(b => b.onclick = () => { party = b.dataset.p; $$('[data-p]', target).forEach(x => x.classList.toggle('on', x === b)); draw(); });
    draw();
  };
  if (tab === 'senado') return people(async () => (await senadores()).filter(p => p.uf === uf), 'senadores');
  if (tab === 'camara') return people(() => deputadosFederais(uf), 'deputados');
  if (tab === 'governo' || tab === 'estadual') {
    const ano = Number(munId) === 2026 ? 2026 : 2022;
    pane.innerHTML = `<div class="row" style="margin-bottom:14px"><a class="chip ${ano === 2022 ? 'on' : ''}" href="#/uf/${uf}/${tab}">Mandato atual (eleitos em 2022)</a><a class="chip ${ano === 2026 ? 'on' : ''}" href="#/uf/${uf}/${tab}/2026">🗳️ Eleitos em 2026 · posse em 2027</a></div><div id="yrPane"></div>`;
    const yp = $('#yrPane');
    if (tab === 'governo') return people(() => eleitos({ uf, ano }, ['GOVERNADOR', 'VICE-GOVERNADOR']), 'Governador(a) e vice', yp);
    await people(() => eleitos({ uf, ano }, ['DEPUTADO ESTADUAL', 'DEPUTADO DISTRITAL']), 'deputados', yp);
    if (!stale(seq)) pane.insertAdjacentHTML('beforeend', `<p class="fine mt">Eleitos em ${ano} (fonte: TSE). Projetos e votações ficam no site da Assembleia:
      <a target="_blank" rel="noopener" href="${ASSEMBLEIAS[uf]}">${esc(ASSEMBLEIAS[uf].replace('https://', ''))}</a>.</p>`);
    return;
  }
  // Minha cidade: prefeitura + câmara de vereadores
  pane.innerHTML = `<div class="card pad"><div class="field" style="margin:0"><label for="cityQ">Qual é a sua cidade?</label>
    <input class="input" id="cityQ" placeholder="Digite o nome da cidade…" autocomplete="off" list="cities"><datalist id="cities"></datalist></div></div>
    <div id="cityRes" class="mt"></div>`;
  let cities = [];
  try { cities = await municipios(uf); } catch {}
  if (stale(seq)) return;
  $('#cities').innerHTML = cities.map(c => `<option value="${esc(c.nome)}">`).join('');
  const go = () => { const c = cities.find(c => norm(c.nome) === norm($('#cityQ').value)); if (c) { localStorage.setItem('oqef:city:' + uf, c.id); location.hash = `#/uf/${uf}/cidade/${c.id}`; } };
  $('#cityQ').addEventListener('change', go);
  $('#cityQ').addEventListener('keydown', e => e.key === 'Enter' && go());
  if (!munId) {
    const last = localStorage.getItem('oqef:city:' + uf);
    if (last && cities.some(c => String(c.id) === last)) { location.replace(`#/uf/${uf}/cidade/${last}`); return; }
    $('#cityRes').innerHTML = `<p class="muted" style="margin:0">${cities.length} municípios em ${esc(u.nome)}. Escolha o seu pra ver prefeito(a), vice e vereadores.</p>`;
    return;
  }
  localStorage.setItem('oqef:city:' + uf, munId);
  const city = cities.find(c => String(c.id) === String(munId));
  const cn = city ? city.nome : 'sua cidade';
  if (city) $('#cityQ').value = city.nome;
  setTitle(`${cn} - ${uf}`);
  const res = $('#cityRes');
  res.innerHTML = `<div class="sec-h"><div><h2>🏛️ Prefeitura de ${esc(cn)}</h2><p>Eleitos em 2024 · mandato 2025–2028</p></div>
      <button class="chip" id="shareCity">${ICON.share} Compartilhar</button></div>
    <a class="card pad diario-link dl-dinheiro" href="#/dinheiro/${uf}/${munId}"><span class="tool-e">💸</span><span><b>Siga o dinheiro de ${esc(cn)}</b><small>Saúde, educação, emendas Pix e contratos da prefeitura</small></span><span class="chip">Abrir →</span></a>
    <a class="card pad diario-link" href="#/diario/${uf}/${munId}"><span class="tool-e">📰</span><span><b>O que a prefeitura publicou no Diário Oficial</b><small>Compras, contratos, obras e leis, explicados sem juridiquês</small></span><span class="chip">Abrir →</span></a>
    <div id="pref"></div>
    <div class="sec-h mt"><div><h2>🪑 Câmara Municipal</h2><p>Vereadores eleitos em 2024</p></div></div>
    <div id="vers"></div>
    <p class="fine mt">Projetos e votações dos vereadores ficam no portal da Câmara: <a target="_blank" rel="noopener" href="https://www.google.com/search?q=${encodeURIComponent(`Câmara Municipal de ${cn} ${uf}`)}">encontrar a Câmara de ${esc(cn)} ${ICON.ext}</a></p>`;
  $('#shareCity').onclick = () => openShare(`#/uf/${uf}/cidade/${munId}`, `Prefeitura e vereadores de ${cn} - ${uf}`, `👀 Você sabe o que a prefeitura e os vereadores de ${cn} estão fazendo?`);
  people(() => eleitos({ municipio_ibge: Number(munId) }, ['PREFEITO', 'VICE-PREFEITO']).then(l => l.sort((a, b) => a.cargoTSE.localeCompare(b.cargoTSE))), 'prefeitura', $('#pref'));
  people(() => eleitos({ municipio_ibge: Number(munId) }, ['VEREADOR']), 'vereadores', $('#vers'));
}

/* ---------- Político ---------- */
async function viewParl(seq, casa, id) {
  app.innerHTML = `<div class="wrap"><div class="sk" style="height:170px;border-radius:18px;margin-top:22px"></div><div class="feed mt">${skItems(4)}</div></div>`;
  const p = await getParl(casa, id);
  if (stale(seq)) return;
  setTitle(p.nome);
  const target = `p:${casa}:${id}`;
  const label = `${p.nome} (${p.partido || 's/ partido'}-${p.uf})${p.municipio ? ' · ' + p.municipio : ''}`;
  const u = UF[p.uf];
  const backTab = casa === 'senado' ? 'senado' : casa === 'camara' ? 'camara'
    : ['GOVERNADOR', 'VICE-GOVERNADOR'].includes(p.cargoTSE) ? 'governo'
    : ['DEPUTADO ESTADUAL', 'DEPUTADO DISTRITAL'].includes(p.cargoTSE) ? 'estadual' : 'cidade';
  const estadual = ['DEPUTADO ESTADUAL', 'DEPUTADO DISTRITAL'].includes(p.cargoTSE);
  const tabs = [['props', casa === 'local' ? 'Atuação' : 'Projetos e propostas'], ...(casa !== 'local' || estadual ? [['votos', '🗳️ Como votou']] : []), ...(estadual ? [['emest', '💸 Emendas']] : []), ...(casa !== 'local' ? [['gastos', 'Gastos (cota)'], ['pix', '💸 Emendas Pix']] : []), ...(casa === 'local' && p.municipioId && ['PREFEITO', 'VICE-PREFEITO', 'VEREADOR'].includes(p.cargoTSE) ? [['dinheiro', '💸 Dinheiro da cidade']] : []), ['empresas', '🏢 Empresas']];
  app.innerHTML = `<div class="wrap">
    <nav class="crumbs"><a href="#/">Início</a> / ${u ? `<a href="#/uf/${p.uf}/${backTab}">${esc(u.nome)}</a> / ` : ''}${p.municipio && p.municipioId ? `<a href="#/uf/${p.uf}/cidade/${p.municipioId}">${esc(p.municipio)}</a> / ` : ''}<span>${esc(p.nome)}</span></nav>
    <div class="card profile">
      ${photo(p)}
      <div><span class="badge">${esc(p.cargo)}</span>
        <h1 style="margin-top:8px">${esc(p.nome)}</h1>
        ${p.nomeCompleto && p.nomeCompleto !== p.nome ? `<div class="muted">${esc(p.nomeCompleto)}</div>` : ''}
        <div class="meta">${casaBadge(casa)}<span class="badge">${esc(p.partido || 'Sem partido')}</span>${u ? `<span class="badge">${esc(u.nome)}</span>` : ''}${p.municipio ? `<span class="badge">${esc(p.municipio)}</span>` : ''}${p.situacao && p.situacao !== 'Exercício' ? `<span class="badge yellow">${esc(p.situacao)}</span>` : ''}${p.ano ? `<span class="badge">Eleito(a) em ${p.ano}${p.numero ? ` · nº ${esc(p.numero)}` : ''}</span>` : ''}</div>
      </div>
      <div class="acts">
        <button class="btn btn-ghost fav" id="favP">☆ Seguir</button>
        <button class="btn btn-yellow" id="shareP">${ICON.share} Compartilhar</button>
        <button class="btn btn-ghost" id="newsP">📰 Notícias</button>
        <button class="btn btn-ghost" id="pfP">🚔 Polícia Federal</button>
        ${p.email ? `<a class="btn btn-ghost" href="mailto:${esc(p.email)}">✉️ Cobrar por e-mail</a>` : ''}
        ${p.url ? `<a class="btn btn-ghost" target="_blank" rel="noopener" href="${esc(p.url)}">Perfil oficial ${ICON.ext}</a>` : ''}
      </div>
    </div>
    <div class="layout">
      <div>
        <div class="tabs" style="margin-top:0">${tabs.map(([k, v], i) => `<button class="tab ${i ? '' : 'on'}" data-t="${k}">${v}</button>`).join('')}</div>
        <div id="ptab"></div>
        <div id="prom" class="mt"></div>
        <div id="cmts" class="mt"></div>
      </div>
      <aside class="side"><div id="thermo"></div><div id="ficha"></div><div id="patri"></div><div id="stats"></div></aside>
    </div></div>`;
  $('#shareP').onclick = () => openShare(`#/p/${casa}/${id}`, label, `👀 Você sabe o que ${p.nome} está fazendo com o seu voto?`, { resumo: `${p.cargo} · ${p.partido || 'sem partido'}-${p.uf}. Projetos, votos, gastos e ficha.`, card: { kicker: `${p.cargo} · ${p.partido || ''}-${p.uf}`, title: p.nome, body: 'Projetos, votos, gastos, patrimônio e ficha: tudo num lugar só.', foot: '👀 Você sabe o que está fazendo com o seu voto?' } });
  mountFav($('#favP'), target, label);
  $('#newsP').onclick = () => abrirNoticias(p);
  $('#pfP').onclick = () => abrirPF(p);
  mountThermo($('#thermo'), target, label, `Você aprova a atuação de ${p.nome}?`);
  mountFicha($('#ficha'), p, target);
  mountPatrimonio($('#patri'), p);
  if (casa !== 'local') tseDe(p).then(t => { if (t?.reeleito2026 && !stale(seq)) $('.profile .meta')?.insertAdjacentHTML('beforeend', '<span class="badge yellow">🗳️ Reeleito(a) em 2026</span>'); });
  mountPromessas($('#prom'), p, target);
  mountComments($('#cmts'), target, label);
  if (sb) withTimeout(sb.from('oficiais').select('user_id').eq('casa', casa).eq('parl_id', String(id)).maybeSingle(), 6000).then(({ data }) => {
    if (stale(seq)) return;
    $('.profile .meta')?.insertAdjacentHTML('beforeend', data ? '<span class="badge oficial">✔ Perfil oficial: responde por aqui</span>'
      : `<a class="badge" href="#/verificacao/${casa}/${id}" title="É você? Peça o selo de perfil oficial">É você? Verifique</a>`);
  }).catch(() => {});

  let props = null;
  const showProps = async () => {
    const el = $('#ptab');
    el.innerHTML = `<div class="feed">${skItems(3)}</div>`;
    try { props = props || await materiasDe(p); } catch { if (!stale(seq)) { el.innerHTML = errorBox(null, true); $('[data-retry]', el).onclick = () => { props = null; showProps(); }; } return; }
    if (stale(seq)) return;
    if (casa === 'local' && !props.length) {
      const t = p.tse || {};
      el.innerHTML = `<div class="card pad">
        <div class="facts" style="margin-top:0">
          <div class="fact"><small>Cargo</small><b>${esc(p.cargo)}</b></div>
          <div class="fact"><small>Eleição</small><b>${p.ano || '—'} · ${esc(String(p.eleicao || '').toLowerCase())}</b></div>
          ${t.ocupacao ? `<div class="fact"><small>Profissão declarada</small><b>${esc(t.ocupacao)}</b></div>` : ''}
          ${t.grau_instrucao ? `<div class="fact"><small>Escolaridade</small><b>${esc(t.grau_instrucao)}</b></div>` : ''}
        </div>
        <p class="muted" style="margin:14px 0 0;font-size:14px">${['PREFEITO', 'VICE-PREFEITO', 'GOVERNADOR', 'VICE-GOVERNADOR'].includes(p.cargoTSE)
          ? 'Cargos do Executivo não apresentam projetos como parlamentares: o que conta são as <b>promessas</b> abaixo e as ações do governo. Cobre e acompanhe aqui.'
          : 'A Casa legislativa ainda não publica dados abertos que a gente consiga ler automaticamente. Projetos e votações aparecem aqui assim que integrarmos.'}</p></div>`;
      return;
    }
    const tipos = {}; props.forEach(m => tipos[m.tipo] = (tipos[m.tipo] || 0) + 1);
    $('#stats').innerHTML = `<div class="card pad"><h3 style="font-size:18px">📊 Na legislatura atual</h3>
      <div class="bigmoney">${props.length}${props.length >= 60 ? '+' : ''}</div><p class="muted" style="margin:0 0 10px;font-size:13px">propostas de autoria apresentadas desde fev/2023</p>
      <div class="row">${Object.entries(tipos).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([t, n]) => `<span class="badge">${esc(t)} · ${n}</span>`).join('')}</div></div>`;
    const LEIS = /^(PL|PLP|PEC|PDL|MPV|PRS|PLS|PLC)\b|Projeto de Lei|Emenda|Decreto Legislativo|Medida Provis/i;
    const nLeis = props.filter(m => LEIS.test(m.tipo || m.sigla)).length;
    const drawList = only => {
      const list = only ? props.filter(m => LEIS.test(m.tipo || m.sigla)) : props;
      $('#plist2').innerHTML = list.length ? list.map(m => itemCard(m, { noAuthor: true })).join('') : '<div class="card empty">Nenhum projeto de lei nesse período.</div>';
      fillCommentCounts($('#plist2'));
    };
    if (!props.length) {
      el.innerHTML = `<div class="card empty"><div class="big">😴</div><h3>Nenhuma proposta encontrada</h3><p>Pelo menos não com a autoria de ${esc(p.nome)} desde fevereiro de 2023. Que tal perguntar o motivo?</p></div>`;
      return;
    }
    el.innerHTML = `<div class="row" style="margin-bottom:12px"><button class="chip on" data-k="1">Só projetos de lei e PECs (${nLeis})</button><button class="chip" data-k="">Tudo, até requerimento (${props.length})</button></div><div class="feed" id="plist2"></div>`;
    $$('[data-k]', el).forEach(b => b.onclick = () => { $$('[data-k]', el).forEach(x => x.classList.toggle('on', x === b)); drawList(!!b.dataset.k); });
    if (!nLeis) $$('[data-k]', el)[1].click(); else drawList(true);
  };
  const showGastosSenado = async () => {
    const el = $('#ptab');
    el.innerHTML = `<div class="sk" style="height:300px;border-radius:18px"></div>`;
    const year = new Date().getFullYear();
    let rows = [], yr = year;
    for (const y of [year, year - 1]) {
      const { data } = await withTimeout(sb.from('despesas_senado').select('*').eq('cod_senador', String(id)).eq('ano', y).order('data', { ascending: false }).limit(1000), 8000).catch(() => ({}));
      if (data?.length) { rows = data; yr = y; break; }
    }
    if (stale(seq)) return;
    if (!rows.length) { el.innerHTML = `<div class="card empty"><div class="big">🧾</div><h3>Sem gastos registrados</h3><p>Os gastos da cota (CEAPS) são importados diariamente do Senado.</p></div>`; return; }
    const tot = rows.reduce((s, x) => s + Number(x.valor || 0), 0);
    const byType = {}; rows.forEach(x => byType[x.tipo] = (byType[x.tipo] || 0) + Number(x.valor || 0));
    el.innerHTML = `<div class="card pad">
      <small class="muted">Gastos da cota parlamentar (CEAPS) em ${yr} · ${rows.length} despesas</small>
      <div class="bigmoney">${money(tot)}</div><div data-rank></div>
      <div class="row" style="margin:8px 0 14px">${Object.entries(byType).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([t, v]) => `<span class="badge" title="${esc(t)}">${esc(t.split(/[,.(]/)[0].toLowerCase().slice(0, 50))} · ${money(v)}</span>`).join('')}</div>
      ${rows.slice(0, 40).map(x => `<div class="exp"><span>${esc(x.tipo.split(/[,(]/)[0])}<small>${esc(x.fornecedor || '')} · ${esc(fmtDate(x.data))}</small></span><b>${money(x.valor)}</b></div>`).join('')}
      <p class="fine">Fonte: Senado Federal — Cota para o Exercício da Atividade Parlamentar dos Senadores (CEAPS).</p></div>`;
    gastoRank(el, 'senado', id, yr);
  };
  const showGastos = async () => {
    if (casa === 'senado') return showGastosSenado();
    const el = $('#ptab');
    el.innerHTML = `<div class="sk" style="height:300px;border-radius:18px"></div>`;
    try {
      const year = new Date().getFullYear();
      let d = await getJSON(`${CAMARA}/deputados/${id}/despesas?ano=${year}&ordem=DESC&ordenarPor=dataDocumento&itens=100`, 1800);
      let yr = year;
      if (!d.dados.length) { yr = year - 1; d = await getJSON(`${CAMARA}/deputados/${id}/despesas?ano=${yr}&ordem=DESC&ordenarPor=dataDocumento&itens=100`, 1800); }
      if (stale(seq)) return;
      const val = x => Math.abs(x.valorLiquido || x.valorDocumento || 0);
      const tot = d.dados.reduce((s, x) => s + val(x), 0);
      const byType = {}; d.dados.forEach(x => byType[x.tipoDespesa] = (byType[x.tipoDespesa] || 0) + val(x));
      el.innerHTML = `<div class="card pad">
        <small class="muted">Últimas ${d.dados.length} despesas da cota parlamentar em ${yr}</small>
        <div class="bigmoney">${money(tot)}</div><div data-rank></div>
        <div class="row" style="margin:8px 0 14px">${Object.entries(byType).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([t, v]) => `<span class="badge">${esc(t.toLowerCase())} · ${money(v)}</span>`).join('')}</div>
        ${d.dados.slice(0, 30).map(x => `<div class="exp"><span>${esc(x.tipoDespesa)}<small>${esc(x.nomeFornecedor || '')} · ${esc(fmtDate(x.dataDocumento))}</small></span><b>${x.urlDocumento ? `<a href="${esc(x.urlDocumento)}" target="_blank" rel="noopener">${money(val(x))}</a>` : money(val(x))}</b></div>`).join('') || '<p class="muted">Sem despesas registradas.</p>'}
        <p class="fine">Fonte: Câmara dos Deputados — Cota para o Exercício da Atividade Parlamentar.</p></div>`;
      gastoRank(el, 'camara', id, yr);
    } catch { if (!stale(seq)) el.innerHTML = errorBox(); }
  };
  $$('.tabs [data-t]').forEach(b => b.onclick = () => { $$('.tabs [data-t]').forEach(x => x.classList.toggle('on', x === b)); b.dataset.t === 'gastos' ? showGastos() : b.dataset.t === 'pix' ? mountPixParl($('#ptab'), p, seq) : b.dataset.t === 'dinheiro' ? mountDinheiroLocal($('#ptab'), p, seq) : b.dataset.t === 'emest' ? mountEmendasEstaduais($('#ptab'), p, seq) : b.dataset.t === 'votos' ? showVotos($('#ptab'), p, seq) : b.dataset.t === 'empresas' ? mountEmpresas($('#ptab'), p, seq) : showProps(); });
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
          ${m.ementa ? xpBtn({ c: target, s: m.sigla, e: m.ementa + (m.detalhe ? ' ' + m.detalhe : ''), t: target, l: `#/m/${casa}/${id}` }, true) : ''}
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
            <button class="btn btn-ghost fav" id="favM">☆ Seguir</button>
            <button class="btn btn-yellow" id="shareM">${ICON.share} Compartilhar</button>
            ${m.url ? `<a class="btn btn-dark" target="_blank" rel="noopener" href="${esc(m.url)}">Ler o texto completo ${ICON.ext}</a>` : ''}
            ${m.pagina ? `<a class="btn btn-ghost" target="_blank" rel="noopener" href="${esc(m.pagina)}">Ver no site oficial ${ICON.ext}</a>` : ''}
          </div>
        </div>
        ${m.despacho ? `<div class="card pad mt"><h3 style="font-size:18px;margin-bottom:6px">Último despacho</h3><p style="margin:0">${esc(m.despacho)}</p></div>` : ''}
        ${m.tramitacoes?.length ? `<div class="card pad mt"><h3 style="font-size:18px;margin-bottom:14px">🧭 Por onde andou</h3><ol class="timeline">${m.tramitacoes.map(t => `<li><small>${esc(fmtDate(t.data))} · ${esc(t.orgao || '')}</small><p><b>${esc(t.titulo || '')}</b></p>${t.texto ? `<p class="muted">${esc(t.texto)}</p>` : ''}</li>`).join('')}</ol></div>` : ''}
        <div id="votac" class="mt"></div>
        <div id="cmts" class="mt"></div>
      </div>
      <aside class="side"><div id="thermo"></div>
        <div class="card pad"><h3 style="font-size:18px;margin-bottom:6px">Faça barulho 📣</h3><p class="muted" style="margin:0 0 12px;font-size:14px">Política muda quando muita gente presta atenção ao mesmo tempo. Mande pra quem precisa saber.</p>
        <button class="btn btn-dark" style="width:100%" id="shareM2">${ICON.share} Gerar link curto</button></div>
      </aside>
    </div></div>`;
  const sh = () => openShare(`#/m/${casa}/${id}`, label, `👀 Olha o que estão fazendo: ${m.sigla}`, { resumo: m.ementa || '', card: { kicker: `📜 ${m.sigla}${m.situacao ? ' · ' + m.situacao : ''}`, title: m.sigla, body: m.ementa || '', foot: '🌡️ Você apoia? Vote e comente' } });
  $('#shareM').onclick = sh; $('#shareM2').onclick = sh;
  mountFav($('#favM'), target, label);
  mountVotacoes($('#votac'), casa, id);
  mountThermo($('#thermo'), target, label, 'Você apoia esta proposta?');
  mountComments($('#cmts'), target, label);
}

/* ---------- Perfil ---------- */
async function viewPerfil(seq, tab = 'favoritos') {
  setTitle('Meu perfil');
  if (!session) {
    app.innerHTML = `<div class="wrap section"><div class="card empty"><div class="big">🕵️</div><h3>Seu perfil de fiscal</h3>
      <p>Entre para ver seus favoritos, seus comentários e acompanhar quem você segue.</p><button class="btn btn-dark" id="pLogin">Entrar ou criar conta</button></div></div>`;
    $('#pLogin').onclick = () => openAuth();
    const again = () => { if (session && location.hash.startsWith('#/perfil')) router(); };
    authListeners.add(again); onLeave(() => authListeners.delete(again));
    return;
  }
  const n = profile?.display_name || session.user.email;
  const since = new Date(session.user.created_at).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  app.innerHTML = `<div class="wrap">
    <nav class="crumbs"><a href="#/">Início</a> / <span>Meu perfil</span></nav>
    <div class="card profile me">
      <div class="avatar avatar-xl">${esc(initials(n))}</div>
      <div><span class="badge yellow">Fiscal do povo desde ${esc(since)}</span>
        <h1 style="margin-top:8px">${esc(n)}</h1>
        <div class="muted">${esc(session.user.email)}${profile?.uf ? ` · ${esc(UF[profile.uf]?.nome || profile.uf)}` : ''}</div>
        <div class="meta" id="pStats"><span class="badge">⭐ … favoritos</span><span class="badge">💬 … comentários</span><span class="badge">🌡️ … votos</span></div>
      </div>
      <div class="acts"><a class="btn btn-ghost" href="#/perfil/editar">✏️ Editar perfil</a>${profile?.uf ? `<a class="btn btn-yellow" href="#/uf/${profile.uf}">Ver ${esc(profile.uf)} →</a>` : ''}</div>
    </div>
    <div class="tabs">
      <a class="tab ${tab === 'favoritos' ? 'on' : ''}" href="#/perfil/favoritos">⭐ Favoritos</a>
      <a class="tab ${tab === 'comentarios' ? 'on' : ''}" href="#/perfil/comentarios">💬 Meus comentários</a>
      <a class="tab ${tab === 'editar' ? 'on' : ''}" href="#/perfil/editar">✏️ Editar perfil</a>
    </div>
    <div id="pPane"></div></div>`;
  const uid = session.user.id;
  Promise.all([
    sb.from('favoritos').select('target', { count: 'exact', head: true }).eq('user_id', uid),
    sb.from('comments').select('id', { count: 'exact', head: true }).eq('user_id', uid),
    sb.from('reactions').select('target', { count: 'exact', head: true }).eq('user_id', uid)
  ]).then(([f, c, r]) => { if (!stale(seq)) $('#pStats').innerHTML = `<span class="badge">⭐ ${f.count || 0} favoritos</span><span class="badge">💬 ${c.count || 0} comentários</span><span class="badge">🌡️ ${r.count || 0} votos</span>`; }).catch(() => {});
  const pane = $('#pPane');
  const route = t => targetLink(t) || '#/';
  if (tab === 'favoritos') {
    pane.innerHTML = `<div class="feed">${skItems(3)}</div>`;
    const { data, error } = await sb.from('favoritos').select('*').order('created_at', { ascending: false });
    if (stale(seq)) return;
    if (error) { pane.innerHTML = errorBox('Não foi possível carregar seus favoritos.'); return; }
    if (!data.length) {
      pane.innerHTML = `<div class="card empty"><div class="big">⭐</div><h3>Nenhum favorito ainda</h3><p>Toque em <b>☆ Seguir</b> na página de um político ou de um projeto para acompanhar tudo daqui.</p><button class="btn btn-dark" id="fGo">Achar meus políticos</button></div>`;
      $('#fGo').onclick = openSearch; return;
    }
    const pol = data.filter(f => f.target.startsWith('p:')), mat = data.filter(f => f.target.startsWith('m:'));
    const card = f => `<div class="card favrow"><a href="${route(f.target)}"><span class="fav-ico">${f.target.startsWith('p:') ? '👤' : '📄'}</span><span><b>${esc(f.label || f.target)}</b><small>seguindo desde ${esc(fmtDate(f.created_at))}</small></span></a>
      <button class="btn btn-ghost btn-sm" data-unfav="${esc(f.target)}">Deixar de seguir</button></div>`;
    pane.innerHTML = `${pol.length ? `<h3 class="sub">Políticos (${pol.length})</h3><div class="feed">${pol.map(card).join('')}</div>` : ''}
      ${mat.length ? `<h3 class="sub">Projetos e propostas (${mat.length})</h3><div class="feed">${mat.map(card).join('')}</div>` : ''}`;
    $$('[data-unfav]', pane).forEach(b => b.onclick = async () => {
      const t = b.dataset.unfav;
      if (!await uiConfirm({ icon: '⭐', title: 'Deixar de seguir?', text: 'Você pode seguir de novo quando quiser.', ok: 'Deixar de seguir', cancel: 'Continuar seguindo' })) return;
      await sb.from('favoritos').delete().eq('target', t).eq('user_id', uid);
      favCache = null; b.closest('.favrow').remove(); toast('Removido dos favoritos.');
    });
    return;
  }
  if (tab === 'comentarios') {
    pane.innerHTML = `<div class="feed">${skItems(3)}</div>`;
    const { data, error } = await sb.from('comments').select('id,body,created_at,target,target_label,parent_id').eq('user_id', uid).order('created_at', { ascending: false }).limit(100);
    if (stale(seq)) return;
    if (error) { pane.innerHTML = errorBox('Não foi possível carregar seus comentários.'); return; }
    pane.innerHTML = data.length ? `<div class="feed">${data.map(c => `<a class="card item" href="${route(c.target)}">
        <div class="item-top"><span class="badge">${c.parent_id ? '↩ resposta' : '💬 comentário'}</span><span class="when">${esc(ago(c.created_at))}</span></div>
        <h4>${esc(c.target_label || 'Ver discussão')}</h4><p>${esc(c.body)}</p></a>`).join('')}</div>`
      : `<div class="card empty"><div class="big">🦗</div><h3>Você ainda não comentou</h3><p>Sua opinião conta. Escolha um projeto e solte o verbo.</p><a class="btn btn-dark" href="#/">Ver o que chegou no Congresso</a></div>`;
    return;
  }
  // editar
  pane.innerHTML = `<form class="card pad" id="editP" style="max-width:520px">
    <div class="field"><label for="eName">Como você aparece nos comentários</label><input class="input" id="eName" maxlength="40" value="${esc(profile?.display_name || '')}" required></div>
    <div class="field"><label for="eUf">Seu estado</label><select class="input" id="eUf"><option value="">Prefiro não dizer</option>${UFS.map(u => `<option value="${u.sigla}" ${profile?.uf === u.sigla ? 'selected' : ''}>${esc(u.nome)}</option>`).join('')}</select></div>
    <label class="check"><input type="checkbox" id="eDigest" ${profile?.resumo_semanal ? 'checked' : ''}> <span><b>📬 Resumo semanal por e-mail</b><br><small class="muted">Toda segunda, o que fizeram os políticos e projetos que você segue.</small></span></label>
    <div class="err" id="eErr"></div>
    <div class="row"><button class="btn btn-dark">Salvar</button><button type="button" class="btn btn-ghost" id="ePass">Trocar senha</button></div>
  </form>
  <div class="card pad danger mt" style="max-width:520px">
    <h3 style="font-size:18px">Zona de perigo</h3>
    <p class="muted" style="font-size:14px">Excluir a conta apaga seu perfil, comentários, votos no termômetro e favoritos. Não dá para desfazer.</p>
    <div class="row"><button class="btn btn-red" id="eDel">Excluir minha conta</button><a class="btn btn-ghost" href="#/privacidade">Seus direitos (LGPD)</a></div>
  </div>`;
  $('#eDel').onclick = async () => {
    const sheet = openModal(`<div class="dialog"><div class="dialog-ico">⚠️</div><h3>Excluir sua conta?</h3>
      <p>Tudo o que você publicou será apagado para sempre. Digite <b>EXCLUIR</b> para confirmar.</p>
      <input class="input" id="delTxt" autocomplete="off" style="text-align:center;margin-bottom:14px">
      <div class="dialog-b"><button class="btn btn-ghost" data-c>Cancelar</button><button class="btn btn-red" data-ok disabled>Excluir para sempre</button></div></div>`, 'sheet-sm');
    const ok = $('[data-ok]', sheet);
    $('#delTxt', sheet).oninput = e => ok.disabled = e.target.value.trim().toUpperCase() !== 'EXCLUIR';
    $('[data-c]', sheet).onclick = closeModal;
    ok.onclick = async () => {
      ok.disabled = true;
      const { error } = await sb.rpc('excluir_minha_conta');
      if (error) { ok.disabled = false; return toast('Não foi possível excluir agora. Tente de novo.'); }
      closeModal(); await sb.auth.signOut().catch(() => {});
      localStorage.removeItem('oqef:uf');
      location.hash = '#/';
      uiAlert({ icon: '👋', title: 'Conta excluída', text: 'Seus dados foram apagados. Você pode continuar fiscalizando sem conta quando quiser.' });
    };
  };
  $('#ePass').onclick = () => openNewPassword(false);
  $('#editP').onsubmit = async e => {
    e.preventDefault();
    const display_name = $('#eName').value.trim(), uf = $('#eUf').value || null, resumo_semanal = $('#eDigest').checked;
    if (display_name.length < 2) return $('#eErr').textContent = 'Nome precisa de pelo menos 2 letras.';
    const { error } = await sb.from('profiles').update({ display_name, uf, resumo_semanal }).eq('id', uid);
    if (error) return $('#eErr').textContent = 'Não foi possível salvar.';
    profile = { ...profile, display_name, uf, resumo_semanal }; if (uf) localStorage.setItem('oqef:uf', uf);
    renderAuthSlot(); toast('Perfil atualizado ✅'); location.hash = '#/perfil/favoritos';
  };
}

function openNewPassword(fromEmail) {
  const sheet = openModal(`<div class="sheet-h"><h3>${fromEmail ? 'Crie sua senha nova 🔑' : 'Trocar senha 🔑'}</h3><button class="x" aria-label="Fechar">×</button></div>
    <form class="sheet-b" id="npForm">
      <div class="field"><label for="np1">Nova senha</label><input class="input" id="np1" type="password" minlength="6" required autocomplete="new-password" placeholder="mínimo 6 caracteres"></div>
      <div class="field"><label for="np2">Repita a senha</label><input class="input" id="np2" type="password" minlength="6" required autocomplete="new-password"></div>
      <div class="err" id="npErr"></div><button class="btn btn-dark" style="width:100%">Salvar senha</button></form>`);
  $('#npForm', sheet).onsubmit = async e => {
    e.preventDefault();
    const a = $('#np1').value, b = $('#np2').value;
    if (a.length < 6) return $('#npErr').textContent = 'Mínimo 6 caracteres.';
    if (a !== b) return $('#npErr').textContent = 'As senhas não são iguais.';
    const { error } = await sb.auth.updateUser({ password: a });
    if (error) return $('#npErr').textContent = 'Não foi possível trocar a senha. O link pode ter expirado.';
    closeModal(); uiAlert({ icon: '🔐', title: 'Senha trocada!', text: 'Pronto. Da próxima vez é só entrar com a senha nova.' });
  };
}

let authLanding = null;
function viewBemVindo() {
  const r = authLanding || {};
  setTitle('Bem-vindo(a)');
  const n = profile?.display_name ? profile.display_name.split(' ')[0] : '';
  let icon = '🎉', title = `E-mail confirmado${n ? `, ${n}` : ''}!`, text = 'Agora você é oficialmente fiscal do povo. Pode comentar, votar no termômetro e seguir políticos.';
  let extra = '';
  if (r.error) {
    icon = '⌛'; title = 'Esse link já era';
    text = /expired|otp_expired/i.test(r.error + r.desc) ? 'O link de confirmação expirou ou já foi usado. Peça outro abaixo — é rapidinho.' : 'Não conseguimos validar esse link. Tente pedir um novo.';
    extra = `<form id="resend" class="row" style="justify-content:center;margin-top:14px"><input class="input" id="rsEmail" type="email" required placeholder="seu e-mail" style="max-width:280px"><button class="btn btn-dark">Reenviar link</button></form>`;
  } else if (r.type === 'magiclink') { icon = '✨'; title = `Você entrou${n ? `, ${n}` : ''}!`; text = 'Link mágico funcionou. Bora fiscalizar?'; }
  else if (r.type === 'recovery') { icon = '🔑'; title = 'Quase lá!'; text = 'Crie sua senha nova na janela que abriu.'; }
  else if (!session) { icon = '✅'; title = 'E-mail confirmado!'; text = 'Sua conta está ativa. Entre com seu e-mail e senha para começar.'; extra = `<button class="btn btn-dark" id="bvLogin" style="margin-top:14px">Entrar agora</button>`; }
  const my = profile?.uf || localStorage.getItem('oqef:uf');
  app.innerHTML = `<div class="wrap section"><div class="welcome card">
      <img src="assets/img/icon.svg" alt="" width="96" height="96" class="welcome-ico">
      <div class="big">${icon}</div>
      <h1>${esc(title)}</h1><p class="lead">${esc(text)}</p>${extra}
      ${r.error ? '' : `<div class="steps">
        <a class="step" href="${my ? `#/uf/${my}` : '#/'}"><b>1</b><span>${my ? `Veja quem representa ${esc(UF[my]?.nome || my)}` : 'Escolha seu estado'}</span></a>
        <a class="step" href="${my ? `#/uf/${my}/cidade` : '#/'}"><b>2</b><span>Ache sua prefeitura e seus vereadores</span></a>
        <a class="step" href="#/perfil/favoritos"><b>3</b><span>Siga políticos e projetos ⭐</span></a>
      </div>`}
    </div></div>`;
  const bl = $('#bvLogin'); if (bl) bl.onclick = () => openAuth('Entre com o e-mail e a senha que você cadastrou.');
  const rs = $('#resend');
  if (rs) rs.onsubmit = async e => {
    e.preventDefault();
    const email = $('#rsEmail').value.trim();
    const { error } = await sb.auth.resend({ type: 'signup', email, options: { emailRedirectTo: BASE } });
    if (error) {
      const { error: e2 } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: BASE, shouldCreateUser: false } });
      if (e2) return toast('Não foi possível reenviar agora. Tente em 1 minuto.');
    }
    uiAlert({ icon: '📬', title: 'Link novo a caminho', text: `Confira a caixa de entrada (e o spam) de ${email}.` });
  };
  if (r.type === 'recovery' && session) setTimeout(() => openNewPassword(true), 400);
}

/* ---------- Moderação ---------- */
const PED = { correcao: 'Correção', resposta: 'Direito de resposta', remocao: 'Remoção', privacidade: 'Privacidade (LGPD)', outro: 'Outro' };
const MOT = { ofensa: 'Ofensa', odio: 'Discurso de ódio', fake: 'Desinformação', spam: 'Spam', dados_pessoais: 'Dados pessoais', outro: 'Outro' };
const targetFromText = t => { const m = String(t || '').match(/#?\/?(p|m|v)\/(camara|senado|local|assembleia)\/([\w-]+)/) || String(t || '').match(/^(p|m|v):(camara|senado|local|assembleia):([\w-]+)$/); return m ? `${m[1]}:${m[2]}:${m[3]}` : null; };
const targetLink = t => { const [k, c, i] = String(t || '').split(':'); if (!(k && c && i)) return null; return k === 'a' ? `#/pauta/${i}` : k === 'c' ? `#/cobranca/${i}` : `#/${k}/${c}/${i}`; };
async function viewAdmin(seq, tab = 'destaques') {
  setTitle('Moderação');
  if (!session) { app.innerHTML = `<div class="wrap section"><div class="card empty"><div class="big">🛡️</div><h3>Área da moderação</h3><p>Entre com uma conta de moderação para continuar.</p><button class="btn btn-dark" data-login>Entrar</button></div></div>`; $('[data-login]').onclick = () => openAuth('Entre com sua conta de moderação.'); return; }
  const { data: ok } = await sb.rpc('is_admin');
  if (stale(seq)) return;
  if (!ok) { app.innerHTML = `<div class="wrap section"><div class="card empty"><div class="big">🛡️</div><h3>Área da moderação</h3><p>Sua conta não tem acesso. Peça para um administrador te adicionar.</p></div></div>`; return; }
  app.innerHTML = `<div class="wrap"><nav class="crumbs"><a href="#/">Início</a> / <span>Moderação</span></nav>
    <div class="sec-h"><div><h2>🛡️ Moderação</h2><p>Pautas, perfis oficiais, promessas, denúncias e pedidos.</p></div></div>
    <div class="tabs">${[['destaques', '🔥 Destaques'], ['pautas', '📰 Pautas'], ['verificacoes', '🏛️ Perfis oficiais'], ['promessas', '📜 Promessas'], ['denuncias', '🚩 Denúncias'], ['ocorrencias', '⚖️ Ocorrências'], ['pedidos', '✉️ Pedidos']].map(([k, v]) => `<a class="tab ${k === tab ? 'on' : ''}" href="#/admin/${k}">${v}<span class="n" data-an="${k}"></span></a>`).join('')}</div>
    <div id="aPane"><div class="sk" style="height:200px;border-radius:18px"></div></div></div>`;
  const pane = $('#aPane');
  Promise.all([
    sb.from('promessas').select('id', { count: 'exact', head: true }).eq('aprovada', false),
    sb.from('denuncias').select('id', { count: 'exact', head: true }).eq('resolvida', false),
    sb.from('pedidos').select('id', { count: 'exact', head: true }).eq('status', 'aberto'),
    sb.from('politicos_verificados').select('user_id', { count: 'exact', head: true }).eq('status', 'pendente'),
    sb.from('denuncias').select('id', { count: 'exact', head: true }).eq('resolvida', false).not('cobranca_id', 'is', null)
  ]).then(([a, b, c, d, e]) => { if (stale(seq)) return; $('[data-an=promessas]').textContent = a.count || ''; $('[data-an=denuncias]').textContent = b.count || ''; $('[data-an=pedidos]').textContent = c.count || ''; $('[data-an=verificacoes]').textContent = d.count || ''; $('[data-an=cobrancas]').textContent = e.count || ''; }).catch(() => {});
  const reload = () => router();
  if (tab === 'destaques') return adminDestaques(seq, pane);
  if (tab === 'pautas') return adminPautas(seq, pane);
  if (tab === 'cobrancas') return adminCobrancas(seq, pane);
  if (tab === 'verificacoes') return adminVerificacoes(seq, pane);
  if (tab === 'contatos') return adminContatos(seq, pane);

  if (tab === 'promessas') {
    const { data } = await sb.from('promessas').select('*').order('aprovada').order('created_at', { ascending: false }).limit(200);
    if (stale(seq)) return;
    pane.innerHTML = data?.length ? `<div class="feed">${data.map(r => `<form class="card pad adm" data-id="${r.id}">
      <div class="row"><span class="badge ${r.aprovada ? 'camara' : 'yellow'}">${r.aprovada ? 'Publicada' : '⏳ Aguardando aprovação'}</span><a class="chip" href="${targetLink(r.target)}">${esc(r.target)}</a><small class="muted">${esc(ago(r.created_at))}</small></div>
      <b style="display:block;margin:8px 0 2px">${esc(r.titulo)}</b>${r.descricao ? `<p class="muted" style="margin:0 0 6px">${esc(r.descricao)}</p>` : ''}
      <a href="${esc(r.fonte_url)}" target="_blank" rel="noopener">Conferir fonte ${ICON.ext}</a>
      <div class="adm-grid">
        <label>Status<select class="input" name="status">${Object.entries(PROM).map(([k, v]) => `<option value="${k}" ${r.status === k ? 'selected' : ''}>${v[2]} ${v[0]}</option>`).join('')}</select></label>
        <label>Link que comprova o status<input class="input" name="status_fonte" type="url" value="${esc(r.status_fonte || '')}" placeholder="https://…"></label>
        <label class="full">Nota (aparece para o público)<input class="input" name="status_nota" maxlength="500" value="${esc(r.status_nota || '')}"></label>
      </div>
      <div class="row"><label class="check" style="margin:0"><input type="checkbox" name="aprovada" ${r.aprovada ? 'checked' : ''}> Publicar</label><button class="btn btn-dark btn-sm">Salvar</button><button type="button" class="btn btn-ghost btn-sm" data-del>Apagar</button></div>
    </form>`).join('')}</div>` : `<div class="card empty"><div class="big">📜</div><h3>Nenhuma promessa enviada</h3></div>`;
    $$('form.adm', pane).forEach(f => {
      f.onsubmit = async e => {
        e.preventDefault();
        const fd = new FormData(f);
        const upd = { status: fd.get('status'), status_fonte: fd.get('status_fonte') || null, status_nota: fd.get('status_nota') || null, aprovada: !!fd.get('aprovada'), atualizado_em: new Date().toISOString() };
        const { error } = await sb.from('promessas').update(upd).eq('id', f.dataset.id);
        toast(error ? 'Erro ao salvar: ' + error.message : 'Promessa atualizada ✅');
      };
      $('[data-del]', f).onclick = async () => {
        if (!await uiConfirm({ icon: '🗑️', title: 'Apagar promessa?', ok: 'Apagar' })) return;
        await sb.from('promessas').delete().eq('id', f.dataset.id); f.remove(); toast('Apagada.');
      };
    });
    return;
  }
  if (tab === 'denuncias') {
    const { data } = await sb.from('denuncias').select('id,motivo,detalhe,created_at,comment_id,comments(id,body,target,target_label,created_at,profiles!comments_user_id_fkey(display_name))').eq('resolvida', false).order('created_at', { ascending: false }).limit(300);
    if (stale(seq)) return;
    const by = {}; (data || []).forEach(d => { if (!d.comments) return; (by[d.comment_id] = by[d.comment_id] || { c: d.comments, ds: [] }).ds.push(d); });
    const items = Object.values(by).sort((a, b) => b.ds.length - a.ds.length);
    pane.innerHTML = items.length ? `<div class="feed">${items.map(({ c, ds }) => `<div class="card pad" data-cid="${c.id}">
      <div class="row"><span class="badge red">🚩 ${ds.length} denúncia${ds.length > 1 ? 's' : ''}</span>${[...new Set(ds.map(d => d.motivo))].map(m => `<span class="badge">${MOT[m] || m}</span>`).join('')}<a class="chip" href="${targetLink(c.target)}">${esc(c.target_label || c.target)}</a></div>
      <blockquote class="quote"><b>${esc(c.profiles?.display_name || 'Usuário')}</b> · ${esc(ago(c.created_at))}<br>${esc(c.body)}</blockquote>
      ${ds.filter(d => d.detalhe).map(d => `<small class="muted">“${esc(d.detalhe)}”</small><br>`).join('')}
      <div class="row mt"><button class="btn btn-red btn-sm" data-rm>Remover comentário</button><button class="btn btn-ghost btn-sm" data-keep>Manter (descartar denúncias)</button></div></div>`).join('')}</div>`
      : `<div class="card empty"><div class="big">🕊️</div><h3>Nenhuma denúncia pendente</h3></div>`;
    $$('[data-cid]', pane).forEach(card => {
      const cid = card.dataset.cid;
      $('[data-rm]', card).onclick = async () => {
        if (!await uiConfirm({ icon: '🗑️', title: 'Remover comentário?', text: 'Ele some para todos.', ok: 'Remover' })) return;
        const { error } = await sb.from('comments').delete().eq('id', cid);
        if (error) return toast('Erro: ' + error.message);
        card.remove(); toast('Comentário removido.');
      };
      $('[data-keep]', card).onclick = async () => {
        const { error } = await sb.from('denuncias').update({ resolvida: true }).eq('comment_id', cid);
        if (error) return toast('Erro: ' + error.message);
        card.remove(); toast('Denúncias descartadas.');
      };
    });
    return;
  }
  if (tab === 'ocorrencias') {
    const { data } = await sb.from('ocorrencias').select('*').order('created_at', { ascending: false }).limit(200);
    if (stale(seq)) return;
    pane.innerHTML = `<form class="card pad adm" id="ocForm"><h3 style="font-size:18px;margin-bottom:10px">Nova ocorrência</h3>
      <p class="fine" style="margin-top:0">Só cadastre o que tiver <b>fonte oficial</b> (tribunal, MP, TSE, diário oficial). Use linguagem neutra: “é investigado”, “foi denunciado”, “foi condenado em 1ª instância (cabe recurso)”.</p>
      <div class="adm-grid">
        <label class="full">Político (cole o link da página dele aqui)<input class="input" name="target" required placeholder="https://…/#/p/camara/204528"></label>
        <label>Tipo<select class="input" name="tipo">${Object.entries(OCORR).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
        <label>Órgão<input class="input" name="orgao" placeholder="STF, TRE-SP, MPF…"></label>
        <label class="full">Título<input class="input" name="titulo" required maxlength="200" placeholder="Ex.: Denunciado pelo MPF por peculato"></label>
        <label>Nº do processo<input class="input" name="numero_processo"></label>
        <label>Situação<input class="input" name="situacao" placeholder="em andamento, cabe recurso…"></label>
        <label>Data<input class="input" name="data" type="date"></label>
        <label>Fonte oficial<input class="input" name="fonte_url" type="url" required placeholder="https://…"></label>
        <label class="full">Descrição<textarea class="input" name="descricao" rows="3"></textarea></label>
      </div><div class="err" id="ocErr"></div><button class="btn btn-dark">Cadastrar</button></form>
      <h3 class="sub">Cadastradas</h3>
      <div class="feed">${(data || []).map(o => `<div class="card pad" data-oid="${o.id}"><div class="row"><span class="badge">${esc(OCORR[o.tipo] || o.tipo)}</span><a class="chip" href="${targetLink(o.target)}">${esc(o.target)}</a>${o.orgao ? `<span class="badge">${esc(o.orgao)}</span>` : ''}</div>
        <b style="display:block;margin:8px 0">${esc(o.titulo)}</b><a href="${esc(o.fonte_url)}" target="_blank" rel="noopener">fonte</a> · <button class="linkbtn" data-odel>apagar</button></div>`).join('') || '<p class="muted">Nenhuma ainda.</p>'}</div>`;
    $('#ocForm').onsubmit = async e => {
      e.preventDefault();
      const fd = Object.fromEntries(new FormData(e.target));
      const target = targetFromText(fd.target);
      if (!target || !target.startsWith('p:')) return $('#ocErr').textContent = 'Cole o link da página do político (…#/p/camara/123).';
      Object.keys(fd).forEach(k => { if (fd[k] === '') fd[k] = null; });
      const { error } = await sb.from('ocorrencias').insert({ ...fd, target });
      if (error) return $('#ocErr').textContent = 'Erro: ' + error.message;
      toast('Ocorrência cadastrada ⚖️'); reload();
    };
    $$('[data-odel]', pane).forEach(b => b.onclick = async () => {
      const card = b.closest('[data-oid]');
      if (!await uiConfirm({ icon: '🗑️', title: 'Apagar ocorrência?', ok: 'Apagar' })) return;
      await sb.from('ocorrencias').delete().eq('id', card.dataset.oid); card.remove(); toast('Apagada.');
    });
    return;
  }
  // pedidos
  const { data } = await sb.from('pedidos').select('*').order('created_at', { ascending: false }).limit(200);
  if (stale(seq)) return;
  pane.innerHTML = data?.length ? `<div class="feed">${data.map(r => `<form class="card pad adm" data-pid="${r.id}">
    <div class="row"><span class="badge ${r.status === 'aberto' ? 'yellow' : ''}">${esc(r.status)}</span><span class="badge">${esc(PED[r.tipo] || r.tipo)}</span>${r.target ? `<a class="chip" href="${targetLink(r.target)}">${esc(r.target)}</a>` : ''}<small class="muted">${esc(ago(r.created_at))}</small></div>
    <p style="margin:8px 0 4px"><b>${esc(r.nome)}</b> · <a href="mailto:${esc(r.email)}?subject=${encodeURIComponent('Seu pedido no O que estão Fazendo?')}">${esc(r.email)}</a></p>
    <blockquote class="quote">${esc(r.mensagem)}</blockquote>
    <div class="adm-grid"><label>Status<select class="input" name="status">${['aberto', 'em_analise', 'atendido', 'recusado'].map(k => `<option ${r.status === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
      <label class="full">Anotação interna / resposta<textarea class="input" name="resposta" rows="2">${esc(r.resposta || '')}</textarea></label></div>
    <button class="btn btn-dark btn-sm">Salvar</button></form>`).join('')}</div>` : `<div class="card empty"><div class="big">✉️</div><h3>Nenhum pedido</h3></div>`;
  $$('form[data-pid]', pane).forEach(f => f.onsubmit = async e => {
    e.preventDefault();
    const fd = new FormData(f);
    const { error } = await sb.from('pedidos').update({ status: fd.get('status'), resposta: fd.get('resposta') || null }).eq('id', f.dataset.pid);
    toast(error ? 'Erro: ' + error.message : 'Pedido atualizado ✅');
  });
}

/* ---------- Votações: helpers ---------- */
const CASA_V = { camara: 'Câmara dos Deputados', senado: 'Senado Federal', assembleia: 'Assembleia Legislativa' };
const votLink = (id, uf) => { const [c, ...r] = String(id).split(':'); return `#/v/${c}/${r.join(':')}${uf ? '/' + uf : ''}`; };
const parlHref = (casa, pid) => casa === 'assembleia' ? (String(pid).startsWith('x-') ? null : `#/p/local/${pid}`) : `#/p/${casa}/${pid}`;
const ladoV = v => /^sim/i.test(v || '') ? 'sim' : /^(n[ãa]o|obstru)/i.test(v || '') ? 'nao' : 'out';
const myUf = () => profile?.uf || localStorage.getItem('oqef:uf') || '';
function placarBar(sim, nao, out = 0) {
  return `<div class="placar"><span class="ps" style="flex:${sim}"></span><span class="pn" style="flex:${nao}"></span><span class="po" style="flex:${out}"></span></div>`;
}
function ufSelect(id, sel, withBR = true) {
  return `<select class="input ufsel" id="${id}">${withBR ? `<option value="">🇧🇷 Brasil inteiro</option>` : ''}${UFS.map(u => `<option value="${u.sigla}" ${u.sigla === sel ? 'selected' : ''}>${esc(u.nome)}</option>`).join('')}</select>`;
}

/* ---------- Tela de votações (filtro por estado) ---------- */
async function viewVotacoes(seq, ufArg) {
  const uf = ufArg || '';
  setTitle(uf ? `Como votaram os políticos de ${UF[uf].nome}` : 'Como votaram');
  const st = { casa: '', q: '', page: 0 };
  app.innerHTML = `<div class="wrap">
    <nav class="crumbs"><a href="#/">Início</a> / <span>Votações</span></nav>
    <div class="vhero">
      <div><h1>Como votaram ${uf ? `os políticos de <span class="hl">${esc(UF[uf].nome)}</span>` : '<span class="hl">no Brasil</span>'}? 🗳️</h1>
      <p class="muted">Escolha o estado e veja, votação por votação, quem votou sim e quem votou não.</p></div>
      <div class="vfil">
        <label class="muted" for="vUf" style="font-size:13px;font-weight:700">Estado</label>${ufSelect('vUf', uf)}
        ${!uf ? `<button class="btn btn-ghost btn-sm" id="vGeo">📍 Usar minha localização</button>` : ''}
      </div>
    </div>
    <div class="ufstrip" id="ufStrip"><a class="chip ${!uf ? 'on' : ''}" href="#/votacoes">🇧🇷 Todos</a>${UFS.map(u => `<a class="chip ${u.sigla === uf ? 'on' : ''}" href="#/votacoes/${u.sigla}" title="${esc(u.nome)}">${u.sigla}</a>`).join('')}</div>
    <div class="toolbar" style="margin-top:12px">
      <input class="input" id="vQ" placeholder="Buscar: IPVA, salário, PEC, aposentadoria…" aria-label="Buscar votação">
      <div class="row">${[['', 'Todas'], ['camara', 'Câmara'], ['senado', 'Senado'], ['assembleia', 'Assembleias']].map(([k, v]) => `<button class="chip ${k ? '' : 'on'}" data-casa="${k}">${v}</button>`).join('')}</div>
    </div>
    <div class="feed" id="vRes"></div>
    <div style="text-align:center;margin:18px 0"><button class="btn btn-ghost" id="vMore" hidden>Carregar mais</button></div>
  </div>`;
  if (uf) setTimeout(() => $(`#ufStrip .chip.on`)?.scrollIntoView({ inline: 'center', block: 'nearest' }), 50);
  $('#vUf').onchange = e => location.hash = e.target.value ? `#/votacoes/${e.target.value}` : '#/votacoes';
  $('#vGeo') && ($('#vGeo').onclick = () => ufByGeo().then(({ uf }) => location.hash = `#/votacoes/${uf}`).catch(e => toast(e.message)));
  if (!sb) { $('#vRes').innerHTML = errorBox(); return; }
  const PAGE = 20;
  const load = async (append) => {
    const res = $('#vRes');
    if (!append) { st.page = 0; res.innerHTML = skItems(4); }
    let q = sb.from('votacoes').select('id,casa,uf,data,titulo,proposicao_id,proposicao_sigla,ementa,descricao,resultado,aprovada,sim,nao,outros')
      .order('data', { ascending: false }).order('id').range(st.page * PAGE, st.page * PAGE + PAGE - 1);
    if (st.casa) q = q.eq('casa', st.casa);
    const t = (st.q || '').replace(/[%,()*.:"]/g, ' ').trim();
    const S = t ? `ementa.ilike.*${t}*,descricao.ilike.*${t}*,proposicao_sigla.ilike.*${t}*,titulo.ilike.*${t}*` : '';
    if (uf && st.casa === 'assembleia') q = q.eq('uf', uf);
    if (uf && !st.casa) q = q.or(S ? `and(casa.neq.assembleia,or(${S})),and(uf.eq.${uf},or(${S}))` : `casa.neq.assembleia,uf.eq.${uf}`);
    else if (S) q = q.or(S);
    const { data, error } = await withTimeout(q, 10000).catch(e => ({ error: e }));
    if (stale(seq)) return;
    if (error) { res.innerHTML = errorBox('Não foi possível carregar as votações agora.'); return; }
    let porUf = {};
    if (uf && data.length) {
      const { data: pu } = await withTimeout(sb.from('votos_uf').select('*').eq('uf', uf).in('votacao_id', data.map(v => v.id)), 8000).catch(() => ({}));
      (pu || []).forEach(x => porUf[x.votacao_id] = x);
    }
    if (stale(seq)) return;
    const html = data.map(v => {
      const b = porUf[v.id];
      const out = b ? b.total - b.sim - b.nao : 0;
      return `<a class="card item vcard" href="${votLink(v.id, uf)}">
        <div class="item-top"><span class="badge ${v.casa}">${esc(v.casa === 'assembleia' ? 'Assembleia ' + (v.uf || '') : v.casa === 'camara' ? 'Câmara' : 'Senado')}</span>
          ${v.titulo || v.proposicao_sigla ? `<span class="badge">${esc(v.titulo || v.proposicao_sigla)}</span>` : ''}
          <span class="badge ${v.aprovada ? 'camara' : v.aprovada === false ? 'red' : ''}">${esc(v.resultado || '—')}</span><span class="when">${esc(fmtDate(v.data))}</span>${v.ementa || v.descricao ? xpBtn({ c: chaveVot(v), s: v.proposicao_sigla || v.titulo || '', e: v.ementa || v.descricao, t: chaveVot(v).startsWith('m:') ? chaveVot(v) : `v:${v.id}`, l: votLink(v.id, uf) }) : ''}</div>
        <p>${esc((v.ementa || v.descricao || '').slice(0, 260))}</p>
        ${b ? `<div class="vbanc"><b>${uf === 'DF' ? 'Bancada do DF' : `Bancada de ${esc(UF[uf].nome)}`}:</b> <span class="v-sim-t">${b.sim} sim</span> · <span class="v-nao-t">${b.nao} não</span>${out ? ` · <span class="muted">${out} outros</span>` : ''}${placarBar(b.sim, b.nao, out)}</div>`
          : uf && v.casa !== 'assembleia' ? `<div class="vbanc muted">Ninguém de ${esc(UF[uf].nome)} votou nesta.</div>` : ''}
        <div class="item-foot"><span>Plenário: ${v.sim} sim × ${v.nao} não</span><span>Ver quem votou →</span></div></a>`;
    }).join('');
    if (!append) res.innerHTML = html || `<div class="card empty"><div class="big">🔎</div><h3>Nenhuma votação encontrada</h3><p>${st.casa === 'assembleia' ? 'As votações das Assembleias que deram o que falar são cadastradas pela moderação, com fonte.' : 'Tente outro termo ou outro filtro.'}</p></div>`;
    else res.insertAdjacentHTML('beforeend', html);
    $('#vMore').hidden = data.length < PAGE;
  };
  $$('[data-casa]').forEach(b => b.onclick = () => { $$('[data-casa]').forEach(x => x.classList.toggle('on', x === b)); st.casa = b.dataset.casa; load(); });
  let t; $('#vQ').oninput = e => { clearTimeout(t); t = setTimeout(() => { st.q = e.target.value; load(); }, 350); };
  $('#vMore').onclick = () => { st.page++; load(true); };
  load();
}

/* ---------- Página de uma votação: mapa por estado ---------- */
async function viewVotacao(seq, casa, idPart, ufArg) {
  const vid = `${casa}:${idPart}`;
  app.innerHTML = `<div class="wrap"><div class="sk" style="height:200px;border-radius:18px;margin-top:22px"></div></div>`;
  if (!sb) { app.innerHTML = `<div class="wrap section">${errorBox()}</div>`; return; }
  const [{ data: v }, { data: votos }] = await Promise.all([
    withTimeout(sb.from('votacoes').select('*').eq('id', vid).maybeSingle(), 8000).catch(() => ({})),
    withTimeout(sb.from('votos').select('parlamentar_id,nome,partido,uf,voto').eq('votacao_id', vid).order('nome').limit(700), 8000).catch(() => ({}))
  ]);
  if (stale(seq)) return;
  if (!v) { app.innerHTML = `<div class="wrap section"><div class="card empty"><div class="big">🕵️</div><h3>Votação não encontrada</h3><a class="btn btn-dark" href="#/votacoes">Ver todas as votações</a></div></div>`; return; }
  const titulo = v.titulo || v.proposicao_sigla || 'Votação no plenário';
  setTitle(titulo);
  const target = `v:${casa}:${idPart}`, label = `${titulo} (${CASA_V[casa]}${v.uf ? ' ' + v.uf : ''})`;
  const vs = votos || [];
  const porUf = {};
  vs.forEach(x => { const o = porUf[x.uf] = porUf[x.uf] || { sim: 0, nao: 0, out: 0 }; o[ladoV(x.voto)]++; });
  const estadual = casa === 'assembleia';
  let uf = estadual ? v.uf : (ufArg && porUf[ufArg] ? ufArg : (porUf[myUf()] ? myUf() : ''));
  const tile = u => {
    const o = porUf[u.sigla]; const [r, c] = TILES[u.sigla];
    const tot = o ? o.sim + o.nao : 0, pct = tot ? o.sim / tot : null;
    const bg = pct == null ? 'var(--soft)' : `color-mix(in srgb, var(--green) ${Math.round(pct * 100)}%, var(--red))`;
    return `<button class="tile vtile ${u.sigla === uf ? 'me' : ''}" style="grid-row:${r + 1};grid-column:${c + 1};background:${bg};color:${pct == null ? 'var(--muted)' : '#fff'}" data-vuf="${u.sigla}" title="${esc(u.nome)}${o ? `: ${o.sim} sim, ${o.nao} não` : ''}">${u.sigla}</button>`;
  };
  app.innerHTML = `<div class="wrap">
    <nav class="crumbs"><a href="#/">Início</a> / <a href="#/votacoes${uf ? '/' + uf : ''}">Votações</a> / <span>${esc(titulo)}</span></nav>
    <div class="layout">
      <div>
        <div class="card pad">
          <div class="item-top"><span class="badge ${casa}">${esc(CASA_V[casa])}${v.uf ? ' · ' + esc(v.uf) : ''}</span><span class="badge ${v.aprovada ? 'camara' : v.aprovada === false ? 'red' : ''}">${esc(v.resultado || '—')}</span><span class="when">${esc(fmtDate(v.data))}</span></div>
          <h1 class="mtitle">${esc(titulo)}</h1>
          ${v.ementa || v.descricao ? xpBtn({ c: chaveVot(v), s: v.proposicao_sigla || titulo, e: [v.ementa, v.descricao].filter(Boolean).join(' — '), t: chaveVot(v).startsWith('m:') ? chaveVot(v) : target, l: chaveVot(v).startsWith('m:') ? `#/m/${casa}/${v.proposicao_id}` : '' }, true) : ''}
          ${v.titulo && v.proposicao_sigla ? `<p class="muted" style="margin:0 0 6px;font-weight:700">${esc(v.proposicao_sigla)}</p>` : ''}
          <p style="font-size:17px">${esc(v.ementa || v.descricao || '')}</p>
          ${v.ementa && v.descricao ? `<p class="muted" style="font-size:14px">${esc(v.descricao)}</p>` : ''}
          <div class="row" style="font-weight:800;margin:10px 0 6px"><span class="v-sim-t">${v.sim} sim</span><span class="v-nao-t">${v.nao} não</span><span class="muted">${v.outros} outros</span>${v.orient_governo ? `<span class="badge">governo orientou ${esc(v.orient_governo)}</span>` : ''}</div>
          ${placarBar(v.sim, v.nao, v.outros)}
          <div class="row mt">
            <button class="btn btn-ghost fav" id="favV">☆ Seguir</button>
            <button class="btn btn-yellow" id="shareV">${ICON.share} Compartilhar</button>
            ${v.proposicao_id && !estadual ? `<a class="btn btn-ghost" href="#/m/${casa}/${esc(v.proposicao_id)}">Ver a proposta completa</a>` : ''}
            ${v.fonte_url ? `<a class="btn btn-ghost" target="_blank" rel="noopener" href="${esc(v.fonte_url)}">Fonte ${ICON.ext}</a>` : ''}
          </div>
        </div>
        ${estadual ? '' : `<div class="card pad mt">
          <div class="sec-h" style="margin:0 0 10px"><div><h3 style="font-size:20px">🗺️ Como votou cada estado</h3><p class="muted" style="margin:0">Verde = maioria da bancada votou sim · vermelho = não. Toque no estado.</p></div>${ufSelect('vsUf', uf)}</div>
          <div class="tiles vtiles">${UFS.map(tile).join('')}</div></div>`}
        <div class="card pad mt" id="vWho"></div>
        <div id="cmts" class="mt"></div>
      </div>
      <aside class="side"><div id="thermo"></div></aside>
    </div></div>`;
  const drawWho = () => {
    const box = $('#vWho');
    const l = vs.filter(x => !uf || x.uf === uf);
    $$('.vtile').forEach(t => t.classList.toggle('me', t.dataset.vuf === uf));
    if ($('#vsUf')) $('#vsUf').value = uf;
    const o = uf ? porUf[uf] : null;
    const groups = {}; l.forEach(x => (groups[x.voto] = groups[x.voto] || []).push(x));
    const parties = {}; l.forEach(x => { const k = x.partido || '—'; const pp = parties[k] = parties[k] || { sim: 0, nao: 0, out: 0 }; pp[ladoV(x.voto)]++; });
    box.innerHTML = `<h3 style="font-size:20px;margin-bottom:6px">${uf ? `${estadual ? 'Deputados estaduais' : 'Políticos'} de ${esc(UF[uf].nome)}` : 'Todos os votos'}</h3>
      ${o ? `<p style="margin:0 0 8px;font-weight:700"><span class="v-sim-t">${o.sim} sim</span> · <span class="v-nao-t">${o.nao} não</span>${o.out ? ` · <span class="muted">${o.out} outros</span>` : ''}</p>${placarBar(o.sim, o.nao, o.out)}` : ''}
      ${!l.length ? `<p class="muted">${uf ? `Ninguém de ${esc(UF[uf].nome)} votou nesta votação.` : 'Os votos nominais ainda não foram registrados.'}</p>` : ''}
      ${Object.keys(parties).length > 1 ? `<div class="row mt" style="gap:6px">${Object.entries(parties).sort((a, b) => (b[1].sim + b[1].nao + b[1].out) - (a[1].sim + a[1].nao + a[1].out)).map(([k, pp]) => `<span class="badge">${esc(k)}: <b class="v-sim-t">${pp.sim}</b>/<b class="v-nao-t">${pp.nao}</b></span>`).join('')}</div>` : ''}
      ${Object.entries(groups).sort((a, b) => b[1].length - a[1].length).map(([voto, ps]) => `<div class="vgrp"><b class="vote-badge ${votoCls(voto)}">${esc(voto)} · ${ps.length}</b>
        <div class="row">${ps.map(x => { const h = parlHref(casa, x.parlamentar_id); const inner = `${esc(x.nome)} <small>${esc(x.partido || '')}${uf ? '' : '-' + esc(x.uf || '')}</small>`; return h ? `<a class="chip" href="${h}">${inner}</a>` : `<span class="chip">${inner}</span>`; }).join('')}</div></div>`).join('')}`;
  };
  drawWho();
  const pick = u => { uf = u; history.replaceState(null, '', votLink(vid, uf)); drawWho(); };
  $$('.vtile').forEach(t => t.onclick = () => pick(porUf[t.dataset.vuf] ? (uf === t.dataset.vuf ? '' : t.dataset.vuf) : (toast(`Ninguém de ${UF[t.dataset.vuf].nome} votou nesta.`), uf)));
  $('#vsUf') && ($('#vsUf').onchange = e => pick(e.target.value));
  $('#shareV').onclick = () => {
    const b = uf && porUf[uf] ? porUf[uf] : null, ns = b ? b.sim : v.sim, nn = b ? b.nao : v.nao;
    const placar = `${uf ? `Bancada ${prepUF(uf, 'de')}` : 'Placar'}: ${ns} SIM × ${nn} NÃO`;
    openShare(votLink(vid, uf), titulo, `🗳️ Veja como ${uf ? `os políticos ${prepUF(uf, 'de')}` : 'cada político'} votou: ${titulo}`,
      { resumo: `${placar}. ${v.ementa || v.descricao || ''}`, card: { kicker: `🗳️ ${v.resultado || 'Votação'} · ${fmtDate(v.data)}`, title: titulo, body: `${placar}
${v.ementa || v.descricao || ''}`, foot: '👀 Veja quem votou sim e quem votou não' } });
  };
  mountFav($('#favV'), target, label);
  mountThermo($('#thermo'), target, label, 'E você, aprova o resultado?');
  mountComments($('#cmts'), target, label);
}

/* ---------- Popup de entrada: o que está dando o que falar no seu estado ---------- */
async function buscarDestaque(uf) {
  const hoje = new Date().toISOString().slice(0, 10);
  const { data } = await withTimeout(sb.from('destaques').select('*, votacoes(id,casa,uf,titulo,proposicao_sigla,ementa,resultado,aprovada,sim,nao,outros,data)')
    .eq('ativo', true).or(`uf.eq.${uf},uf.is.null`)
    .order('prioridade', { ascending: false }).order('created_at', { ascending: false }).limit(20), 7000).catch(() => ({}));
  const l = (data || []).filter(x => !x.fim || x.fim >= hoje);
  const d = l.find(x => x.uf === uf) || l[0];
  if (d) return { tipo: 'destaque', d, v: d.votacoes };
  // sem destaque cadastrado: a votação mais disputada do Congresso nos últimos 60 dias
  const desde = new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10);
  const { data: vs } = await withTimeout(sb.from('votacoes').select('id,casa,titulo,proposicao_sigla,ementa,descricao,resultado,aprovada,sim,nao,outros,data')
    .in('casa', ['camara', 'senado']).gte('data', desde).order('data', { ascending: false }).limit(60), 7000).catch(() => ({}));
  const cand = (vs || []).filter(x => x.sim + x.nao >= 40 && x.ementa)
    .sort((a, b) => Math.abs(a.sim - a.nao) / (a.sim + a.nao) - Math.abs(b.sim - b.nao) / (b.sim + b.nao));
  return cand[0] ? { tipo: 'disputada', v: cand[0] } : null;
}
async function openDestaque(force) {
  if (!sb) return;
  if (!force) {
    if (!modal.hidden || /^#\/(bem-vindo|admin|termos|privacidade|correcao)/.test(location.hash)) return;
    if (Date.now() - Number(localStorage.getItem('oqef:pop') || 0) < 12 * 3600e3) return;
  }
  let uf = myUf();
  const sheetCls = 'sheet-pop';
  const ask = () => {
    const sheet = openModal(`<div class="pop-hero"><button class="x" aria-label="Fechar">×</button>
        <div class="pop-emoji">📍</div><small class="pop-kick">Antes de tudo…</small><h3>Onde você vota?</h3>
        <p>Mostramos o que os políticos do seu estado andam aprontando.</p></div>
      <div class="pop-b">
        <button class="btn btn-dark" style="width:100%" id="pGeo">📍 Usar minha localização</button>
        <div class="row" style="margin-top:10px">${ufSelect('pUf', '', false).replace('<select', '<select style="flex:1"')}<button class="btn btn-ghost" id="pGo">Ver</button></div>
        <div class="err" id="pErr"></div>
      </div>`, sheetCls);
    $('#pUf', sheet).insertAdjacentHTML('afterbegin', '<option value="" selected disabled>Ou escolha o estado…</option>');
    $('#pGeo', sheet).onclick = async () => {
      $('#pGeo').textContent = 'Procurando você… 📍';
      try { const r = await ufByGeo(); show(r.uf); } catch (e) { $('#pErr').textContent = e.message; $('#pGeo').textContent = '📍 Usar minha localização'; }
    };
    $('#pGo', sheet).onclick = () => { const u = $('#pUf').value; if (!u) return $('#pErr').textContent = 'Escolha um estado.'; localStorage.setItem('oqef:uf', u); show(u); };
    $('#pUf', sheet).onchange = () => $('#pGo').click();
  };
  const show = async u => {
    uf = u;
    const r = await buscarDestaque(uf).catch(() => null);
    if (!r) { if (!modal.hidden) closeModal(); return; }
    localStorage.setItem('oqef:pop', Date.now());
    const v = r.v, nome = UF[uf]?.nome || 'seu estado';
    let banc = null;
    if (v) {
      const { data: vo } = await withTimeout(sb.from('votos').select('parlamentar_id,nome,partido,voto').eq('votacao_id', v.id).eq('uf', uf).order('nome').limit(200), 6000).catch(() => ({}));
      if (vo?.length) banc = { sim: vo.filter(x => ladoV(x.voto) === 'sim'), nao: vo.filter(x => ladoV(x.voto) === 'nao'), total: vo.length };
    }
    const d = r.d;
    const titulo = d ? d.titulo : (v.titulo || v.proposicao_sigla || 'Votação apertada no Congresso');
    const chamada = d ? (d.chamada || '') : `${esc((v.ementa || '').slice(0, 200))}${(v.ementa || '').length > 200 ? '…' : ''}`;
    const kick = d ? (d.uf ? `🔥 Dando o que falar ${esc(prepUF(uf))}` : '🔥 Dando o que falar no Brasil') : '⚖️ A votação mais apertada do Congresso';
    const href = v ? votLink(v.id, v.casa === 'assembleia' ? '' : uf) : (d?.link || null);
    const chipsOf = l => l.slice(0, 14).map(x => { const h = parlHref(v.casa, x.parlamentar_id); return h ? `<a class="chip" href="${h}">${esc(x.nome)} <small>${esc(x.partido || '')}</small></a>` : `<span class="chip">${esc(x.nome)}</span>`; }).join('') + (l.length > 14 ? `<span class="chip">+${l.length - 14}</span>` : '');
    const sheet = openModal(`<div class="pop-hero"><button class="x" aria-label="Fechar">×</button>
        <div class="pop-emoji">${esc(d?.emoji || '🔥')}</div><small class="pop-kick">${kick}</small>
        <h3>${esc(titulo)}</h3>${chamada ? `<p>${d ? esc(chamada) : chamada}</p>` : ''}</div>
      <div class="pop-b">
        ${v ? `<div class="row" style="justify-content:space-between;font-size:13px;font-weight:700"><span><span class="badge ${v.aprovada ? 'camara' : v.aprovada === false ? 'red' : ''}">${esc(v.resultado || '—')}</span> ${esc(fmtDate(v.data))}</span><span class="muted">${esc(CASA_V[v.casa])}</span></div>` : ''}
        ${banc ? `<div class="pop-banc"><b>${v.casa === 'assembleia' ? 'Como votaram os deputados estaduais' : `Como votou a bancada ${esc(prepUF(uf, 'de'))}`}</b>
            <div class="row" style="margin:6px 0;font-weight:800"><span class="v-sim-t">${banc.sim.length} SIM</span><span class="v-nao-t">${banc.nao.length} NÃO</span>${banc.total - banc.sim.length - banc.nao.length ? `<span class="muted">${banc.total - banc.sim.length - banc.nao.length} outros</span>` : ''}</div>
            ${placarBar(banc.sim.length, banc.nao.length, banc.total - banc.sim.length - banc.nao.length)}
            ${banc.sim.length ? `<small class="muted" style="display:block;margin:10px 0 4px;font-weight:700">VOTARAM SIM</small><div class="row pop-chips">${chipsOf(banc.sim)}</div>` : ''}
          </div>` : v ? `<p class="muted" style="font-size:14px">Placar geral: ${v.sim} sim × ${v.nao} não.</p>` : ''}
        <div class="row" style="margin-top:14px">
          ${href ? `<a class="btn btn-dark" style="flex:1" href="${href}" data-go>👀 Ver quem votou como</a>` : ''}
          <button class="btn btn-yellow" id="pShare">${ICON.share}</button>
        </div>
        <div class="pop-foot"><span>📍 ${esc(nome)} · <button class="linkbtn" id="pTroca">trocar</button></span>${d?.fonte_url ? `<a href="${esc(d.fonte_url)}" target="_blank" rel="noopener">fonte ${ICON.ext}</a>` : ''}<button class="linkbtn" data-c>Agora não</button></div>
      </div>`, sheetCls);
    $('[data-c]', sheet).onclick = closeModal;
    $('[data-go]', sheet) && ($('[data-go]', sheet).onclick = () => closeModal());
    $('#pTroca', sheet).onclick = ask;
    $('#pShare', sheet).onclick = () => { const path = href || '#/'; closeModal(); openShare(path, titulo, `${d?.emoji || '🔥'} ${titulo} — veja como votaram os políticos de ${nome}`); };
  };
  if (uf && UF[uf]) show(uf); else ask();
}

/* ---------- Moderação: destaques e votações estaduais ---------- */
async function adminDestaques(seq, pane) {
  const { data } = await sb.from('destaques').select('*, votacoes(titulo,proposicao_sigla,casa,uf)').order('created_at', { ascending: false }).limit(100);
  if (stale(seq)) return;
  pane.innerHTML = `<form class="card pad adm" id="dForm">
      <h3 style="font-size:18px;margin-bottom:6px">Novo destaque 🔥</h3>
      <p class="fine" style="margin-top:0">Aparece no popup de quem entra no site pelo estado escolhido. Use só fatos com <b>fonte confiável</b> (diário oficial, site da Assembleia, imprensa) e linguagem que não acuse ninguém sem prova.
        <a id="dNews" target="_blank" rel="noopener" href="#">🔎 Ver notícias do estado no Google Notícias</a></p>
      <div class="adm-grid">
        <label>Estado${ufSelect('dUf', myUf())}</label>
        <label>Emoji<input class="input" name="emoji" value="🔥" maxlength="4"></label>
        <label class="full">Título (curto e direto)<input class="input" name="titulo" required minlength="5" maxlength="140" placeholder="Ex.: Deputados aprovam aumento do IPVA"></label>
        <label class="full">Chamada (1 ou 2 frases)<textarea class="input" name="chamada" rows="2" maxlength="300" placeholder="O que muda na vida das pessoas?"></textarea></label>
        <label class="full">Fonte<input class="input" name="fonte_url" type="url" required placeholder="https://…"></label>
        <label>Prioridade<input class="input" name="prioridade" type="number" value="0" min="0" max="99"></label>
        <label>Mostrar até (opcional)<input class="input" name="fim" type="date"></label>
      </div>
      <h4 style="margin:14px 0 6px">Ligar a uma votação</h4>
      <div class="row" style="margin-bottom:8px">${[['nenhuma', 'Nenhuma'], ['congresso', 'Votação do Congresso'], ['assembleia', 'Votação da Assembleia (nova)']].map(([k, t], i) => `<label class="radio" style="flex:1;min-width:160px"><input type="radio" name="vmode" value="${k}" ${i ? '' : 'checked'}> ${t}</label>`).join('')}</div>
      <div id="vCong" hidden>
        <input class="input" id="vBusca" placeholder="Busque pela sigla ou assunto (ex.: PL 2338, IPVA)">
        <div id="vOpts" class="feed" style="margin-top:8px;gap:6px"></div>
      </div>
      <div id="vAsm" hidden>
        <div class="adm-grid">
          <label>Data da votação<input class="input" id="aData" type="date"></label>
          <label>Resultado<select class="input" id="aRes"><option>Aprovada</option><option>Rejeitada</option></select></label>
          <label>Projeto (sigla)<input class="input" id="aSigla" placeholder="PL 123/2026"></label>
          <label>Nome popular<input class="input" id="aTit" placeholder="Aumento do IPVA"></label>
          <label class="full">Ementa / o que diz o projeto<textarea class="input" id="aEm" rows="2"></textarea></label>
          <label class="full">Votos — um por linha: <code>Nome do deputado; Sim</code> (ou Não, Abstenção, Ausente)
            <textarea class="input" id="aVotos" rows="7" placeholder="Fulano de Tal; Sim&#10;Beltrana; Não"></textarea></label>
        </div>
        <div id="aPrev" class="fine"></div>
      </div>
      <div class="err" id="dErr"></div>
      <button class="btn btn-dark">Publicar destaque</button>
    </form>
    <h3 class="sub">Publicados</h3>
    <div class="feed">${(data || []).map(d => `<div class="card pad" data-did="${d.id}">
      <div class="row"><span class="badge">${d.uf ? esc(UF[d.uf]?.nome || d.uf) : 'Brasil'}</span><span class="badge ${d.ativo ? 'camara' : ''}">${d.ativo ? 'No ar' : 'Pausado'}</span>${d.votacoes ? `<span class="badge">🗳️ ${esc(d.votacoes.titulo || d.votacoes.proposicao_sigla || '')}</span>` : ''}${d.fim ? `<small class="muted">até ${esc(fmtDate(d.fim))}</small>` : ''}</div>
      <b style="display:block;margin:8px 0">${esc(d.emoji || '')} ${esc(d.titulo)}</b>
      <div class="row"><button class="btn btn-ghost btn-sm" data-dtog>${d.ativo ? 'Pausar' : 'Pôr no ar'}</button><button class="btn btn-ghost btn-sm" data-dprev>Ver popup</button><button class="linkbtn" data-ddel>apagar</button></div></div>`).join('') || '<p class="muted">Nenhum ainda.</p>'}</div>`;
  const f = $('#dForm');
  const news = () => { const u = $('#dUf').value; $('#dNews').href = `https://news.google.com/search?hl=pt-BR&gl=BR&ceid=BR:pt-419&q=${encodeURIComponent(u ? `"Assembleia Legislativa" ${UF[u].nome} aprova` : 'Câmara aprova votação polêmica')}`; };
  $('#dUf').onchange = news; news();
  let vSel = null;
  $$('input[name=vmode]', f).forEach(r => r.onchange = () => { $('#vCong').hidden = r.value !== 'congresso' || !r.checked; $('#vAsm').hidden = r.value !== 'assembleia' || !r.checked; const m = $('input[name=vmode]:checked', f).value; $('#vCong').hidden = m !== 'congresso'; $('#vAsm').hidden = m !== 'assembleia'; });
  let tb; $('#vBusca').oninput = e => { clearTimeout(tb); tb = setTimeout(async () => {
    const t = e.target.value.replace(/[%,()*.:"]/g, ' ').trim(); if (t.length < 2) return;
    const { data: o } = await sb.from('votacoes').select('id,casa,data,titulo,proposicao_sigla,ementa,sim,nao').or(`proposicao_sigla.ilike.*${t}*,ementa.ilike.*${t}*,titulo.ilike.*${t}*`).order('data', { ascending: false }).limit(8);
    $('#vOpts').innerHTML = (o || []).map(x => `<label class="radio"><input type="radio" name="vpick" value="${esc(x.id)}"> <span><b>${esc(x.titulo || x.proposicao_sigla || '')}</b> · ${esc(fmtDate(x.data))} · ${x.sim}×${x.nao}<br><small class="muted">${esc((x.ementa || '').slice(0, 120))}</small></span></label>`).join('') || '<p class="muted">Nada encontrado.</p>';
    $$('input[name=vpick]').forEach(r => r.onchange = () => vSel = r.value);
  }, 300); };
  // votos da Assembleia: liga cada nome a um deputado estadual do TSE
  let deps = null;
  const parseVotos = async () => {
    const uf = $('#dUf').value;
    if (!uf) return { erro: 'Escolha o estado.' };
    if (!deps || deps.uf !== uf) { const { data: e } = await sb.from('eleitos').select('id,nome,nome_completo,partido').eq('uf', uf).eq('ano', 2022).in('cargo', ['DEPUTADO ESTADUAL', 'DEPUTADO DISTRITAL']).limit(200); deps = { uf, l: e || [] }; }
    const linhas = $('#aVotos').value.split('\n').map(l => l.trim()).filter(Boolean);
    const out = [], sem = [];
    for (const l of linhas) {
      const [n, vt] = l.split(/[;\t]|\s[-–]\s/).map(x => (x || '').trim());
      if (!n || !vt) { sem.push(l); continue; }
      const k = norm(n);
      const hit = deps.l.find(x => norm(x.nome) === k) || deps.l.find(x => norm(x.nome_completo) === k)
        || deps.l.filter(x => norm(x.nome_completo).includes(k) || k.includes(norm(x.nome))).sort((a, b) => b.nome.length - a.nome.length)[0];
      const voto = vt.charAt(0).toUpperCase() + vt.slice(1).toLowerCase();
      out.push({ parlamentar_id: hit ? hit.id : 'x-' + k.replace(/[^a-z0-9]+/g, '-').slice(0, 50), nome: hit ? hit.nome : n, partido: hit?.partido || null, uf, voto, achou: !!hit });
    }
    return { out, sem };
  };
  $('#aVotos').onblur = async () => {
    const r = await parseVotos(); if (r.erro) return $('#aPrev').textContent = r.erro;
    const nao = r.out.filter(x => !x.achou);
    $('#aPrev').innerHTML = `${r.out.length} votos lidos · ${r.out.length - nao.length} ligados ao deputado no TSE${nao.length ? ` · <b>sem correspondência</b> (ficam sem link): ${nao.map(x => esc(x.nome)).join(', ')}` : ''}${r.sem.length ? ` · linhas ignoradas: ${r.sem.length}` : ''}`;
  };
  f.onsubmit = async e => {
    e.preventDefault();
    const err = m => $('#dErr').textContent = m;
    const fd = Object.fromEntries(new FormData(f));
    const mode = fd.vmode;
    const row = { uf: $('#dUf').value || null, emoji: fd.emoji || '🔥', titulo: fd.titulo.trim(), chamada: fd.chamada.trim() || null, fonte_url: fd.fonte_url.trim(), prioridade: Number(fd.prioridade) || 0, fim: fd.fim || null, votacao_id: null };
    if (mode === 'congresso') { if (!vSel) return err('Escolha a votação na lista.'); row.votacao_id = vSel; }
    if (mode === 'assembleia') {
      if (!row.uf) return err('Votação da Assembleia precisa de um estado.');
      if (!$('#aData').value) return err('Informe a data da votação.');
      const r = await parseVotos(); if (r.erro) return err(r.erro);
      if (!r.out.length) return err('Cole os votos (Nome; Sim).');
      const id = 'assembleia:' + crypto.randomUUID();
      const sim = r.out.filter(x => ladoV(x.voto) === 'sim').length, nao = r.out.filter(x => ladoV(x.voto) === 'nao').length;
      const res = $('#aRes').value, data = $('#aData').value;
      const { error: e1 } = await sb.from('votacoes').insert({ id, casa: 'assembleia', uf: row.uf, data, titulo: $('#aTit').value.trim() || row.titulo, proposicao_sigla: $('#aSigla').value.trim() || null,
        ementa: $('#aEm').value.trim() || null, aprovada: res === 'Aprovada', resultado: res, fonte_url: row.fonte_url, sim, nao, outros: r.out.length - sim - nao });
      if (e1) return err('Erro ao salvar a votação: ' + e1.message);
      const maioria = sim > nao ? 'sim' : 'nao';
      const { error: e2 } = await sb.from('votos').insert(r.out.map(x => ({ votacao_id: id, casa: 'assembleia', parlamentar_id: x.parlamentar_id, nome: x.nome, partido: x.partido, uf: x.uf, voto: x.voto, data,
        com_maioria: ladoV(x.voto) === 'out' ? null : ladoV(x.voto) === maioria })));
      if (e2) return err('Votação salva, mas os votos deram erro: ' + e2.message);
      row.votacao_id = id;
    }
    const { error } = await sb.from('destaques').insert(row);
    if (error) return err('Erro: ' + error.message);
    toast('Destaque publicado 🔥'); router();
  };
  $$('[data-did]', pane).forEach(card => {
    const id = card.dataset.did, d = (data || []).find(x => x.id === id);
    $('[data-dtog]', card).onclick = async () => { await sb.from('destaques').update({ ativo: !d.ativo }).eq('id', id); router(); };
    $('[data-dprev]', card).onclick = () => { if (d.uf) localStorage.setItem('oqef:uf', d.uf); openDestaque(true); };
    $('[data-ddel]', card).onclick = async () => {
      if (!await uiConfirm({ icon: '🗑️', title: 'Apagar destaque?', text: 'A votação ligada a ele continua no site.', ok: 'Apagar' })) return;
      await sb.from('destaques').delete().eq('id', id); card.remove(); toast('Apagado.');
    };
  });
}

/* ---------- Termos e privacidade ---------- */
function viewLegal(seq, which) {
  const termos = which === 'termos';
  setTitle(termos ? 'Termos de uso' : 'Política de privacidade');
  app.innerHTML = `<div class="wrap section prose legal">
    <nav class="crumbs" style="margin-top:0"><a href="#/">Início</a> / <span>${termos ? 'Termos de uso' : 'Política de privacidade'}</span></nav>
    ${termos ? `<h1>Termos de uso</h1><p class="muted">Última atualização: dezembro de 2026</p>
    <h2>1. O que é a plataforma</h2><p>O <b>O que estão Fazendo?</b> reúne dados públicos oficiais sobre parlamentares e governantes (Câmara dos Deputados, Senado Federal, TSE e IBGE) e oferece um espaço para cidadãos comentarem e acompanharem o trabalho deles. É uma iniciativa apartidária.</p>
    <h2>2. Uso sem conta</h2><p>Qualquer pessoa pode consultar tudo sem cadastro. Para comentar, curtir, votar no termômetro, seguir políticos e sugerir promessas é preciso criar uma conta.</p>
    <h2>3. Regras para comentar</h2><ul>
      <li>Critique ideias, votos e atos públicos. Não ataque pessoas pela aparência, origem, religião, gênero, orientação sexual ou qualquer característica pessoal.</li>
      <li>Proibido discurso de ódio, ameaças, incitação à violência, conteúdo sexual, spam e propaganda.</li>
      <li>Não publique dados pessoais de ninguém (endereço, telefone, documentos).</li>
      <li>Não acuse ninguém de crime sem fonte. Investigação não é condenação: vale a presunção de inocência.</li>
      <li>Não divulgue informações sabidamente falsas.</li></ul>
    <h2>4. Moderação</h2><p>Comentários podem ser denunciados por qualquer usuário. A moderação pode remover conteúdos e suspender contas que violem estas regras. Promessas sugeridas só são publicadas depois de conferida a fonte.</p>
    <h2>5. Responsabilidade pelo conteúdo</h2><p>Cada usuário responde pelo que publica. Os dados oficiais são exibidos como recebidos das fontes públicas e podem conter atrasos ou erros das próprias fontes; sempre indicamos a origem para conferência.</p>
    <h2>6. Correções e direito de resposta</h2><p>Se você é citado em alguma página ou encontrou uma informação errada, use o formulário de <a href="#/correcao">pedido de correção ou direito de resposta</a>. Respondemos o mais rápido possível.</p>
    <h2>7. Conta</h2><p>Você pode excluir sua conta a qualquer momento em <a href="#/perfil/editar">Meu perfil › Editar</a>.</p>
    <h2>8. Mudanças</h2><p>Estes termos podem ser atualizados; a data acima indica a versão vigente.</p>`
    : `<h1>Política de privacidade</h1><p class="muted">Última atualização: dezembro de 2026 · em conformidade com a LGPD (Lei 13.709/2018)</p>
    <h2>1. Quais dados coletamos</h2><ul>
      <li><b>Sem conta:</b> nenhum dado pessoal. Guardamos no seu próprio navegador (localStorage) o estado/cidade escolhidos e links já gerados, só para facilitar a navegação.</li>
      <li><b>Com conta:</b> e-mail, nome de exibição, estado (opcional), seus comentários, curtidas, votos no termômetro, favoritos, promessas sugeridas e denúncias feitas.</li>
      <li><b>Localização:</b> só quando você toca em “Usar minha localização”. As coordenadas vão direto do seu navegador ao serviço BigDataCloud para descobrir o estado; não as armazenamos.</li>
      <li><b>Pedidos de correção:</b> nome, e-mail e mensagem que você enviar.</li></ul>
    <h2>2. Para que usamos</h2><p>Para permitir a participação (comentar, votar, seguir), moderar abusos, responder pedidos e, se você ativar, enviar o resumo semanal por e-mail. Não vendemos dados e não exibimos publicidade.</p>
    <h2>3. Base legal</h2><p>Execução do serviço que você solicitou ao criar a conta (art. 7º, V), consentimento para o resumo semanal (art. 7º, I) e legítimo interesse para segurança e moderação (art. 7º, IX).</p>
    <h2>4. Com quem compartilhamos</h2><p>Os dados ficam no Supabase (banco de dados e autenticação), que atua como operador. O site é hospedado no GitHub Pages. O e-mail do resumo semanal é enviado por um provedor SMTP. Seu nome de exibição e seus comentários são públicos.</p>
    <h2>5. Dados de políticos</h2><p>Informações sobre agentes políticos vêm de bases públicas oficiais (Câmara, Senado, TSE) e são tratadas para fins de transparência e controle social. Não publicamos CPF, título de eleitor ou contatos pessoais de candidatos.</p>
    <h2>6. Seus direitos</h2><p>Você pode confirmar, acessar, corrigir, exportar e excluir seus dados, e revogar consentimentos. A exclusão é imediata em <a href="#/perfil/editar">Meu perfil › Editar › Excluir minha conta</a>. Para os demais pedidos, use o <a href="#/correcao">formulário</a> escolhendo “Privacidade (LGPD)”.</p>
    <h2>7. Retenção</h2><p>Mantemos os dados enquanto a conta existir. Ao excluir a conta, apagamos perfil, comentários, votos, favoritos e denúncias feitas por você.</p>
    <h2>8. Segurança</h2><p>Acesso controlado por regras de segurança no banco (RLS), conexões criptografadas (HTTPS) e senhas armazenadas apenas de forma criptografada pelo provedor de autenticação.</p>
    <h2>9. Menores de idade</h2><p>O cadastro é destinado a maiores de 16 anos.</p>`}
  </div>`;
}

/* ---------- Pedido de correção / direito de resposta ---------- */
async function viewCorrecao(seq, k, casa, id) {
  setTitle('Correção e direito de resposta');
  const target = k ? `${k}:${casa}:${id}` : '';
  app.innerHTML = `<div class="wrap section" style="max-width:720px">
    <nav class="crumbs" style="margin-top:0"><a href="#/">Início</a> / <span>Correção e direito de resposta</span></nav>
    <h1 style="font-size:clamp(28px,4vw,40px)">Encontrou algo errado? ✍️</h1>
    <p class="muted" style="font-size:17px">Se você é citado em alguma página, quer exercer seu direito de resposta, apontar um erro ou fazer um pedido sobre seus dados (LGPD), fale com a gente. Não precisa de conta.</p>
    <form class="card pad" id="corrForm">
      <div class="field"><label for="cTipo">Tipo de pedido</label><select class="input" id="cTipo">${Object.entries(PED).map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></div>
      <div class="field"><label for="cAlvo">Página em questão (opcional)</label><input class="input" id="cAlvo" value="${target ? esc(BASE + targetLink(target)) : ''}" placeholder="Cole o link da página"></div>
      <div class="field"><label for="cNome">Seu nome</label><input class="input" id="cNome" required maxlength="120" autocomplete="name"></div>
      <div class="field"><label for="cEmail">Seu e-mail (para respondermos)</label><input class="input" id="cEmail" type="email" required maxlength="160" autocomplete="email"></div>
      <div class="field"><label for="cMsg">Mensagem</label><textarea class="input" id="cMsg" rows="6" required minlength="10" maxlength="3000" placeholder="Explique o que está errado e, se possível, envie links de documentos oficiais."></textarea></div>
      <label class="check"><input type="checkbox" id="cOk" required> <span>Concordo que meus dados sejam usados só para responder este pedido (<a href="#/privacidade" target="_blank">privacidade</a>).</span></label>
      <div class="err" id="cErr"></div>
      <button class="btn btn-dark">Enviar pedido</button>
    </form></div>`;
  $('#corrForm').onsubmit = async e => {
    e.preventDefault();
    const row = { tipo: $('#cTipo').value, target: targetFromText($('#cAlvo').value), nome: $('#cNome').value.trim(), email: $('#cEmail').value.trim(), mensagem: $('#cMsg').value.trim() };
    if (row.nome.length < 2) return $('#cErr').textContent = 'Informe seu nome.';
    if (!/^\S+@\S+\.\S+$/.test(row.email)) return $('#cErr').textContent = 'E-mail inválido.';
    if (row.mensagem.length < 10) return $('#cErr').textContent = 'Escreva um pouco mais (mín. 10 caracteres).';
    if (!$('#cOk').checked) return $('#cErr').textContent = 'Marque a concordância para enviarmos.';
    const { error } = await sb.from('pedidos').insert(row);
    if (error) return $('#cErr').textContent = 'Não foi possível enviar agora. Tente de novo.';
    e.target.reset();
    uiAlert({ icon: '✉️', title: 'Pedido enviado!', text: 'Recebemos sua mensagem e vamos responder no e-mail informado.' });
  };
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
      <li><b>TSE</b> — dados abertos das eleições: prefeitos, vices e vereadores (2024), governadores, senadores e deputados (2022 e 2026) e os motivos de cassação/indeferimento registrados.</li>
      <li><b>Receita Federal</b> — quadro de sócios das empresas (CNPJ). O político é reconhecido pelo nome completo + os dígitos do CPF que a Receita publica; o CPF nunca aparece no site.</li>
      <li><b>CGU (CEIS e CNEP)</b> e <b>TCU</b> — pessoas e empresas punidas e contas julgadas irregulares.</li>
      <li><b>IBGE</b> — lista oficial de estados e municípios.</li>
      <li><b>Querido Diário</b> (Open Knowledge Brasil) — diários oficiais das prefeituras, com os destaques separados automaticamente e link para o original.</li>
      <li><b>Isso é verdade?</b> — detector automático de sinais de boato, situação oficial dos projetos citados (Câmara) e atalhos para as agências de checagem.</li>
      <li><b>Promessas e ocorrências na Justiça</b> — curadoria da plataforma, sempre com link para a fonte. Cidadãos sugerem promessas; a moderação confere antes de publicar.</li>
    </ul>
    <p>As informações são consultadas em tempo real; comentários e votos do termômetro aparecem ao vivo para todo mundo.</p>
    <h2>Regras da casa</h2>
    <p>Ver tudo é livre e não precisa de conta. Para comentar, curtir e votar, basta um cadastro rápido. Crítica dura é bem-vinda; ataques pessoais, discurso de ódio e desinformação não. A plataforma é apartidária: o olho arregalado é pra todo mundo.</p>
  </div>`;
}

/* =========================================================
   Cartão-imagem para compartilhar (Stories, Status, Feed)
   ========================================================= */
let logoImg = null;
const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = rej; i.src = src; });
function wrapLines(ctx, text, maxW, maxLines) {
  const words = String(text || '').replace(/\s+/g, ' ').trim().split(' ');
  const lines = []; let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (ctx.measureText(t).width <= maxW) cur = t;
    else { if (cur) lines.push(cur); cur = w; if (lines.length === maxLines) break; }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  const usado = lines.join(' ').length;
  if (usado < String(text || '').replace(/\s+/g, ' ').trim().length && lines.length) {
    let l = lines[lines.length - 1];
    while (l.length && ctx.measureText(l + '…').width > maxW) l = l.slice(0, -1);
    lines[lines.length - 1] = l.replace(/[\s,.;:]+$/, '') + '…';
  }
  return lines;
}
function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
async function makeCard({ kicker = '', title = '', body = '', author = '', foot = '', photo = null }) {
  const W = 1080, H = 1350, P = 72;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  const F = (w, s) => `${w} ${s}px -apple-system, BlinkMacSystemFont, "SF Pro Display", Inter, "Segoe UI", Roboto, sans-serif`;
  x.fillStyle = '#FFD23F'; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(255,255,255,.28)'; x.beginPath(); x.arc(W - 40, 120, 260, 0, Math.PI * 2); x.fill();
  try { logoImg = logoImg || await loadImg('assets/img/icon-512.png'); x.drawImage(logoImg, P, 64, 110, 110); } catch {}
  x.fillStyle = '#111827'; x.font = F(700, 30); x.fillText('O que estão', P + 134, 104);
  x.font = F(900, 58); x.fillText('FAZENDO', P + 134, 160); x.fillStyle = '#E5484D'; x.fillText('?', P + 134 + x.measureText('FAZENDO').width, 160);
  let y = 250;
  if (kicker) {
    x.font = F(800, 26); const k = kicker.toUpperCase().slice(0, 48); const kw = x.measureText(k).width + 44;
    x.fillStyle = '#111827'; roundRect(x, P, y, kw, 52, 26); x.fill(); x.fillStyle = '#fff'; x.fillText(k, P + 22, y + 35); y += 92;
  }
  x.fillStyle = '#111827'; x.font = F(900, 60);
  for (const l of wrapLines(x, title, W - P * 2, photo ? 3 : 4)) { x.fillText(l, P, y + 52); y += 70; }
  y += 24;
  const cardTop = y, maxH = H - 150 - y;
  // mede o texto antes de desenhar, para o cartão branco ter o tamanho do conteúdo
  const paras = String(body || '').split('\n').map(t => t.trim()).filter(Boolean);
  let fotoH = 0, im = null;
  if (photo) { try { im = await loadImg(photo); fotoH = Math.min(440, maxH - (paras.length ? 250 : 90)); } catch {} }
  const sobra = maxH - 60 - (fotoH ? fotoH + 20 : 0) - (author ? 70 : 0) - (paras.length ? 50 : 0);
  let maxLin = Math.max(2, Math.floor(sobra / 54));
  const blocos = [];
  paras.forEach((t, i) => {
    if (maxLin <= 0) return;
    x.font = F(i === 0 && paras.length > 1 ? 800 : 600, 40);
    const l = wrapLines(x, t, W - P * 2 - 70, maxLin); maxLin -= l.length; blocos.push([i === 0 && paras.length > 1, l]);
  });
  const nLin = blocos.reduce((n, [, l]) => n + l.length, 0);
  const cardH = (body || photo || author) ? Math.min(maxH, 40 + (fotoH ? fotoH + 20 : 0) + (paras.length ? 50 + nLin * 54 + (blocos.length - 1) * 12 : 0) + (author ? 70 : 0) + 20) : 0;
  if (cardH) { x.fillStyle = '#fff'; roundRect(x, P - 8, cardTop, W - (P - 8) * 2, cardH, 36); x.fill(); }
  let iy = cardTop + 40;
  if (im && fotoH) {
    const pw = W - P * 2 - 32, ph = fotoH, sc = Math.max(pw / im.width, ph / im.height), sw = pw / sc, sh = ph / sc;
    x.save(); roundRect(x, P + 8, iy - 16, pw, ph, 24); x.clip();
    x.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, P + 8, iy - 16, pw, ph); x.restore();
    iy += ph + 10;
  }
  if (paras.length) {
    x.fillStyle = '#FFD23F'; x.font = F(900, 110); x.fillText('“', P + 10, iy + 70);
    iy += 30;
    blocos.forEach(([forte, l], k) => {
      x.fillStyle = '#111827'; x.font = F(forte ? 800 : 600, 40);
      for (const t of l) { x.fillText(t, P + 34, iy + 40); iy += 54; }
      if (k < blocos.length - 1) iy += 12;
    });
  }
  if (author && cardH) { x.fillStyle = '#6b7280'; x.font = F(700, 30); x.fillText('— ' + author.slice(0, 50), P + 34, cardTop + cardH - 44); }
  x.fillStyle = '#111827'; x.font = F(800, 30);
  x.fillText(foot || '👀 Fiscalize. Comente. Espalhe.', P, H - 92);
  x.font = F(600, 26); x.fillStyle = 'rgba(17,24,39,.7)';
  x.fillText((SHARE_BASE || BASE).replace(/^https?:\/\//, '').replace(/\/$/, ''), P, H - 50);
  return new Promise(r => c.toBlob(r, 'image/png'));
}
async function shareCardFile(card, text, url) {
  const blob = await makeCard(card);
  const file = new File([blob], 'oqueestaofazendo.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], text: `${text}\n${url}` }); return 'shared'; } catch (e) { if (e.name === 'AbortError') return 'abort'; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'oqueestaofazendo.png'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return 'download';
}

/* =========================================================
   Políticos e prefeituras verificados
   ========================================================= */
let meuOficial = null;
async function loadMeuOficial() {
  meuOficial = null;
  if (!sb || !session) return;
  try {
    const { data } = await withTimeout(sb.from('politicos_verificados').select('*').eq('user_id', session.user.id).maybeSingle(), 6000);
    meuOficial = data || null;
  } catch {}
}
const oficialAprovado = () => meuOficial?.status === 'aprovado' ? meuOficial : null;
async function oficiaisDe(ids) {
  if (!sb || !ids.length) return {};
  try {
    const { data } = await withTimeout(sb.from('oficiais').select('user_id,casa,parl_id,nome,cargo,uf,municipio_ibge').in('user_id', [...new Set(ids)]), 6000);
    return Object.fromEntries((data || []).map(o => [o.user_id, o]));
  } catch { return {}; }
}
const seloOficial = o => o ? `<span class="badge oficial" title="Perfil verificado pela moderação">✔ ${esc(o.cargo)}${o.casa === 'prefeitura' ? '' : ` · ${esc(o.nome)}`}</span>` : '';

async function viewVerificacao(seq, casaPre, idPre) {
  setTitle('Perfil oficial');
  if (!session) {
    app.innerHTML = `<div class="wrap section"><div class="card empty"><div class="big">🏛️</div><h3>Você é político(a) ou trabalha numa prefeitura?</h3>
      <p>Crie uma conta e peça o selo de perfil oficial: você responde eleitores e fixa comentários com transparência.</p><button class="btn btn-dark" id="vLogin">Entrar ou criar conta</button></div></div>`;
    $('#vLogin').onclick = () => openAuth('Crie a conta que vai representar o perfil oficial.');
    const again = () => { if (session && location.hash.startsWith('#/verificacao')) router(); };
    authListeners.add(again); onLeave(() => authListeners.delete(again));
    return;
  }
  await loadMeuOficial();
  if (stale(seq)) return;
  const m = meuOficial;
  const stTxt = m ? ({ pendente: ['⏳ Em análise', 'yellow', 'A moderação vai confirmar pelo e-mail oficial ou pelo canal informado. Isso costuma levar até 3 dias úteis.'], aprovado: ['✔ Verificado', 'camara', 'Pronto! Seus comentários aparecem com o selo oficial e você pode fixar comentários na sua página e responder cobranças da sua cidade.'], recusado: ['Recusado', 'red', 'Não conseguimos confirmar. Você pode apagar o pedido e enviar de novo com outra comprovação.'] })[m.status] : null;
  app.innerHTML = `<div class="wrap legal">
    <nav class="crumbs"><a href="#/">Início</a> / <span>Perfil oficial</span></nav>
    <h1>🏛️ Perfil oficial</h1>
    <p class="lead">Político(a) ou prefeitura com selo <span class="badge oficial">✔ Verificado</span> conversa com o eleitor às claras: responde comentários e <b>fixa</b> até 3 comentários na própria página. Tudo público.</p>
    ${m ? `<div class="card pad"><div class="row"><span class="badge ${stTxt[1]}">${stTxt[0]}</span><b>${esc(m.nome)}</b><span class="muted">${esc(m.cargo)}</span></div><p>${stTxt[2]}</p>
        ${m.status === 'aprovado' ? `<a class="btn btn-dark" href="${m.casa === 'prefeitura' ? `#/uf/${m.uf}/cidade/${m.parl_id}` : `#/p/${m.casa}/${m.parl_id}`}">Ir para minha página</a>` : `<button class="btn btn-ghost" id="vDel">Apagar pedido</button>`}</div>`
    : `<form class="card pad" id="vForm">
      <div class="adm-grid">
        <label>Quem você representa?<select class="input" id="vTipo">
          <option value="senado">Senador(a)</option><option value="camara">Deputado(a) federal</option>
          <option value="local">Prefeito(a), vereador(a), governador(a) ou deputado(a) estadual</option><option value="prefeitura">Prefeitura (perfil institucional)</option></select></label>
        <label>Estado${ufSelect('vUf', myUf(), false)}</label>
        <label class="full">Nome (ou cidade, se for prefeitura)<input class="input" id="vQ" placeholder="Digite para buscar…" autocomplete="off" list="vList"><datalist id="vList"></datalist></label>
        <label class="full">E-mail oficial (do gabinete ou da prefeitura)<input class="input" id="vEmail" type="email" required placeholder="gabinete@…leg.br / ouvidoria@….gov.br"></label>
        <label class="full">Como podemos confirmar que é você?<textarea class="input" id="vProva" rows="3" maxlength="1000" required placeholder="Ex.: vou responder o e-mail de confirmação pelo endereço oficial; ou link de um post no perfil oficial citando o O que estão Fazendo?"></textarea></label>
      </div>
      <p class="fine">A moderação confere antes de liberar o selo. Usar o selo para se passar por outra pessoa é crime (art. 307 do Código Penal) e leva ao bloqueio da conta.</p>
      <div class="err" id="vErr"></div><button class="btn btn-dark">Pedir selo oficial</button></form>`}
  </div>`;
  if (m) { const d = $('#vDel'); if (d) d.onclick = async () => { await sb.from('politicos_verificados').delete().eq('user_id', session.user.id); router(); }; return; }
  let opts = [];
  const fill = async () => {
    const tipo = $('#vTipo').value, uf = $('#vUf').value;
    $('#vQ').placeholder = 'Carregando lista…';
    try {
      if (tipo === 'senado') opts = (await senadores()).filter(p => p.uf === uf).map(p => ({ k: `${p.nome} (${p.partido})`, casa: 'senado', id: String(p.id), nome: p.nome, cargo: p.cargo, uf }));
      else if (tipo === 'camara') opts = (await deputadosFederais(uf)).map(p => ({ k: `${p.nome} (${p.partido})`, casa: 'camara', id: String(p.id), nome: p.nome, cargo: 'Deputado(a) Federal', uf }));
      else if (tipo === 'prefeitura') opts = (await municipios(uf)).map(c => ({ k: c.nome, casa: 'prefeitura', id: String(c.id), nome: `Prefeitura de ${c.nome}`, cargo: 'Prefeitura', uf, mun: c.id }));
      else opts = (await eleitos({ uf }, ['PREFEITO', 'VICE-PREFEITO', 'VEREADOR', 'GOVERNADOR', 'VICE-GOVERNADOR', 'DEPUTADO ESTADUAL', 'DEPUTADO DISTRITAL']))
        .filter(p => p.ano <= 2024).map(p => ({ k: `${p.nome} · ${p.cargo}${p.municipio ? ' · ' + p.municipio : ''}`, casa: 'local', id: String(p.id), nome: p.nome, cargo: p.cargo, uf, mun: p.municipioId || null }));
    } catch { opts = []; }
    $('#vList').innerHTML = opts.slice(0, 3000).map(o => `<option value="${esc(o.k)}">`).join('');
    $('#vQ').placeholder = 'Digite para buscar…';
  };
  $('#vTipo').onchange = fill; $('#vUf').onchange = fill; fill();
  $('#vForm').onsubmit = async e => {
    e.preventDefault();
    const o = opts.find(x => x.k === $('#vQ').value);
    if (!o) return $('#vErr').textContent = 'Escolha um nome da lista.';
    const { error } = await sb.from('politicos_verificados').insert({ user_id: session.user.id, casa: o.casa, parl_id: o.id, nome: o.nome, cargo: o.cargo, uf: o.uf,
      municipio_ibge: o.mun || null, email_oficial: $('#vEmail').value.trim(), prova: $('#vProva').value.trim() });
    if (error) return $('#vErr').textContent = /duplicate|unique/i.test(error.message) ? 'Você já tem um pedido.' : 'Não foi possível enviar: ' + error.message;
    toast('Pedido enviado! 🏛️'); router();
  };
  if (casaPre && idPre) $('#vTipo').value = casaPre === 'local' ? 'local' : casaPre;
}

/* =========================================================
   Em Pauta: PECs, projetos, leis e polêmicas em destaque
   ========================================================= */
const ST_PAUTA = {
  em_discussao: ['Em discussão', 'yellow', '💬', 0], em_votacao: ['Em votação', 'red', '🗳️', 1],
  aprovada_camara: ['Aprovada na Câmara', 'camara', '✅', 2], aprovada_senado: ['Aprovada no Senado', 'senado', '✅', 2],
  aprovada: ['Aprovada no Congresso', 'camara', '✅', 3], rejeitada: ['Rejeitada', 'red', '❌', 4],
  sancionada: ['Sancionada: virou lei', 'camara', '✍️', 4], vetada: ['Vetada', 'red', '🚫', 4], promulgada: ['Promulgada', 'camara', '📜', 4],
  em_vigor: ['Em vigor', 'camara', '⚖️', 4], suspensa: ['Suspensa', 'yellow', '⏸️', 1], arquivada: ['Arquivada', '', '🗄️', 4]
};
const FINAL_PAUTA = ['rejeitada', 'sancionada', 'vetada', 'promulgada', 'em_vigor', 'arquivada'];
const TIPO_PAUTA = { pec: 'PEC', pl: 'Projeto de lei', plp: 'Lei complementar', mp: 'Medida provisória', lei: 'Lei', decreto: 'Decreto', gasto: 'Gasto público', outro: 'Polêmica' };
const CASA_PAUTA = { camara: 'Câmara dos Deputados', senado: 'Senado Federal', congresso: 'Congresso Nacional', governo: 'Governo federal', stf: 'STF', assembleia: 'Assembleia Legislativa', camara_municipal: 'Câmara Municipal', outro: '' };
const stPauta = s => ST_PAUTA[s] || [s, '', '•', 0];
function pautaCard(p) {
  const [lab, cls, ico] = stPauta(p.status);
  return `<a class="card pauta" href="#/pauta/${p.id}">
    <div class="pauta-top"><span class="pauta-emoji">${esc(p.emoji)}</span><span class="badge">${esc(TIPO_PAUTA[p.tipo] || p.tipo)}</span><span class="badge ${cls}">${ico} ${esc(lab)}</span>${xpBtn({ c: `a:pauta:${p.id}`, s: p.titulo.slice(0, 60), k: TIPO_PAUTA_XP[p.tipo] || 'LOCAL', e: [p.resumo, p.o_que_muda].filter(Boolean).join(' '), t: `a:pauta:${p.id}`, l: `#/pauta/${p.id}` })}</div>
    <h3>${esc(p.titulo)}</h3><p>${esc(p.resumo)}</p>
    <div class="item-foot"><span class="when">Atualizado ${esc(ago(p.atualizado_em))}</span><span class="ccount" data-cc="a:pauta:${p.id}">${ICON.chat}<span>–</span></span></div>
  </a>`;
}
function pautaTrilha(p) {
  if (['gasto', 'outro', 'decreto'].includes(p.tipo)) return '';
  const passos = ['💡 Proposta', '🗳️ Votação', '🔁 Outra Casa', p.tipo === 'pec' ? '📜 Promulgação' : '✍️ Presidente', '⚖️ Decisão'];
  const at = stPauta(p.status)[3], ruim = ['rejeitada', 'vetada', 'arquivada'].includes(p.status);
  return `<ol class="trilha">${passos.map((s, i) => `<li class="${i < at ? 'ok' : i === at ? (ruim ? 'x' : 'now') : ''}"><i></i><span>${s}</span></li>`).join('')}</ol>`;
}
async function viewPautas(seq) {
  setTitle('Em pauta');
  app.innerHTML = `<div class="wrap">
    <div class="vhero"><div><span class="eyebrow"><span class="live"></span> Atualizado pela redação</span>
      <h1>📰 Em pauta: <span class="hl">o que o Brasil</span> está discutindo</h1>
      <p class="muted">PECs, projetos, leis e gastos que estão nas notícias. Ficam em destaque até serem aprovados ou derrubados. Comente e espalhe.</p></div>
      ${isAdmin ? '<a class="btn btn-dark" href="#/admin/pautas">+ Nova pauta</a>' : ''}</div>
    <div class="row" id="pFil" style="margin:6px 0 16px"><button class="chip on" data-f="vivas">🔥 Em andamento</button><button class="chip" data-f="fim">✅ Decididas</button><button class="chip" data-f="">Todas</button></div>
    <div class="layout" style="margin-top:0"><div><div class="grid g2" id="pList">${skItems(4)}</div></div>
      <aside class="side"><div id="pVotos"></div>
        <div class="card pad"><h3 style="font-size:18px">Viu algo que deveria estar aqui?</h3><p class="muted" style="font-size:14px;margin:6px 0 10px">Mande o link da notícia oficial e a redação avalia.</p><a class="btn btn-ghost btn-sm" href="#/correcao">Sugerir pauta</a></div>
      </aside></div></div>`;
  let all = [], f = 'vivas';
  const draw = () => {
    const l = all.filter(p => !f || (f === 'fim' ? FINAL_PAUTA.includes(p.status) : !FINAL_PAUTA.includes(p.status)));
    $('#pList').innerHTML = l.length ? l.map(pautaCard).join('') : `<div class="card empty" style="grid-column:1/-1"><div class="big">📰</div><h3>Nada por aqui ainda</h3><p>Volte daqui a pouco.</p></div>`;
    fillCommentCounts($('#pList'));
  };
  $('#pFil').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; f = b.dataset.f; $$('#pFil .chip').forEach(c => c.classList.toggle('on', c === b)); draw(); };
  try {
    const { data, error } = await withTimeout(sb.from('pautas').select('*').eq('ativo', true).order('destaque', { ascending: false }).order('atualizado_em', { ascending: false }).limit(100), 8000);
    if (error) throw error;
    all = data || [];
  } catch { all = []; }
  if (stale(seq)) return;
  draw();
  try {
    const { data } = await withTimeout(sb.from('votacoes').select('id,casa,data,proposicao_sigla,ementa,descricao,resultado,aprovada,sim,nao')
      .or('proposicao_sigla.ilike.PEC*,proposicao_sigla.ilike.PL*,proposicao_sigla.ilike.MPV*').order('data', { ascending: false }).limit(80), 8000);
    if (stale(seq) || !data?.length) return;
    // por projeto, mostra a votação principal (não os requerimentos de procedimento)
    const req = v => /requerimento|adiamento|retirada de pauta/i.test(v.descricao || '');
    const por = {};
    data.forEach(v => { const a = por[v.proposicao_sigla]; if (!a || (req(a) && !req(v))) por[v.proposicao_sigla] = v; });
    const l = Object.values(por).sort((a, b) => String(b.data).localeCompare(String(a.data))).slice(0, 10);
    $('#pVotos').innerHTML = `<div class="card"><div class="pad" style="padding-bottom:6px"><h3 style="font-size:18px">🗳️ Acabou de ser votado</h3><p class="muted" style="font-size:13px;margin:4px 0 0">Automático, direto do plenário</p></div>
      ${l.map(v => `<a class="trend" href="${votLink(v.id, myUf())}"><span class="badge ${v.aprovada ? 'camara' : 'red'}">${v.aprovada ? '✔' : '✖'}</span><span>${esc(v.proposicao_sigla)} <small class="muted" style="display:block;font-weight:500">${esc((v.ementa || '').slice(0, 80))}…</small></span><span class="badge">${v.sim}×${v.nao}</span></a>`).join('')}</div>`;
  } catch {}
}
async function viewPauta(seq, id) {
  app.innerHTML = `<div class="wrap"><div class="sk" style="height:260px;border-radius:18px;margin-top:22px"></div></div>`;
  const { data: p } = await withTimeout(sb.from('pautas').select('*').eq('id', id).maybeSingle(), 8000).catch(() => ({ data: null }));
  if (stale(seq)) return;
  if (!p) { app.innerHTML = `<div class="wrap section"><div class="card empty"><div class="big">📰</div><h3>Pauta não encontrada</h3><a class="btn btn-dark" href="#/pautas">Ver o que está em pauta</a></div></div>`; return; }
  setTitle(p.titulo);
  const [lab, cls, ico] = stPauta(p.status);
  const target = `a:pauta:${p.id}`, label = p.titulo.slice(0, 160);
  const fontes = Array.isArray(p.fontes) ? p.fontes : [], hist = (Array.isArray(p.historico) ? p.historico : []).slice().sort((a, b) => String(b.data).localeCompare(String(a.data)));
  app.innerHTML = `<div class="wrap">
    <nav class="crumbs"><a href="#/">Início</a> / <a href="#/pautas">Em pauta</a> / <span>${esc(p.titulo.slice(0, 50))}</span></nav>
    <div class="card pauta-hero">
      <div class="pauta-top"><span class="pauta-emoji big">${esc(p.emoji)}</span><span class="badge">${esc(TIPO_PAUTA[p.tipo] || p.tipo)}</span><span class="badge ${cls}">${ico} ${esc(lab)}</span>${CASA_PAUTA[p.casa] ? `<span class="badge">${esc(CASA_PAUTA[p.casa])}${p.uf ? ' · ' + esc(p.uf) : ''}</span>` : ''}</div>
      <h1>${esc(p.titulo)}</h1>${xpBtn({ c: target, s: p.titulo.slice(0, 60), k: TIPO_PAUTA_XP[p.tipo] || 'LOCAL', e: [p.resumo, p.o_que_muda].filter(Boolean).join(' '), t: target, l: `#/pauta/${p.id}` }, true)}<p class="lead">${esc(p.resumo)}</p>
      ${pautaTrilha(p)}
      <div class="row" style="margin-top:14px"><button class="btn btn-ghost fav" id="favA">☆ Seguir</button><button class="btn btn-yellow" id="shareA">${ICON.share} Compartilhar</button>
        ${p.proposicao ? `<a class="btn btn-ghost" href="${esc(p.proposicao)}">Ver o projeto</a>` : ''}${isAdmin ? `<a class="btn btn-ghost btn-sm" href="#/admin/pautas">✏️ Editar</a>` : ''}</div>
    </div>
    <div class="layout">
      <div>
        ${p.o_que_muda ? `<div class="card pad"><h3>🤔 O que muda pra você</h3><p style="white-space:pre-wrap;margin:8px 0 0">${esc(p.o_que_muda)}</p></div>` : ''}
        <div id="aVot"></div>
        ${hist.length ? `<div class="card pad mt"><h3 style="margin-bottom:12px">🗓️ Linha do tempo</h3><ol class="timeline">${hist.map(h => `<li><small>${esc(fmtDate(h.data))} · ${esc(stPauta(h.status)[0])}</small><p>${esc(h.nota || '')}</p></li>`).join('')}</ol></div>` : ''}
        <div id="cmts" class="mt"></div>
      </div>
      <aside class="side"><div id="thermo"></div>
        ${fontes.length ? `<div class="card pad"><h3 style="font-size:18px">📰 Fontes</h3><ul class="fontes">${fontes.map(f => `<li><a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.nome || f.url)} ${ICON.ext}</a></li>`).join('')}</ul></div>` : ''}
      </aside>
    </div></div>`;
  const card = { kicker: `Em pauta · ${lab}`, title: p.titulo, body: p.resumo, foot: `${p.emoji} Você apoia? Comente no site` };
  $('#shareA').onclick = () => openShare(`#/pauta/${p.id}`, p.titulo, `${p.emoji} ${p.titulo}`, { resumo: p.resumo, card });
  mountFav($('#favA'), target, label);
  mountThermo($('#thermo'), target, label, 'Você apoia isso?');
  mountComments($('#cmts'), target, label, { card: { kicker: `Em pauta · ${p.emoji}`, title: p.titulo } });
  if (p.votacao_id) withTimeout(sb.from('votacoes').select('id,casa,data,resultado,sim,nao,outros').eq('id', p.votacao_id).maybeSingle(), 6000).then(({ data: v }) => {
    if (!v || stale(seq)) return;
    $('#aVot').innerHTML = `<div class="card pad mt"><h3>🗳️ Como foi a votação</h3><p class="muted" style="margin:6px 0">${esc(CASA_V[v.casa] || '')} · ${esc(fmtDate(v.data))} · ${esc(v.resultado || '')}</p>
      <div class="row" style="font-weight:800"><span class="v-sim-t">${v.sim} SIM</span><span class="v-nao-t">${v.nao} NÃO</span></div>${placarBar(v.sim, v.nao, v.outros || 0)}
      <a class="btn btn-dark mt" href="${votLink(v.id, myUf())}">👀 Ver quem votou como${myUf() ? ' ' + esc(prepUF(myUf())) : ''}</a></div>`;
  }).catch(() => {});
}

/* =========================================================
   Cobre a Prefeitura
   ========================================================= */
const CAT_COB = {
  buraco: ['🕳️', 'Buraco na rua'], lixo: ['🗑️', 'Lixo e entulho'], iluminacao: ['💡', 'Iluminação'], agua_esgoto: ['🚰', 'Água e esgoto'],
  alagamento: ['🌊', 'Alagamento'], calcada: ['🚶', 'Calçada'], arvore: ['🌳', 'Árvore e poda'], transporte: ['🚌', 'Ônibus'],
  saude: ['🏥', 'Saúde'], escola: ['🏫', 'Escola e creche'], seguranca: ['🚨', 'Segurança'], animais: ['🐕', 'Animais'], barulho: ['🔊', 'Barulho'], outro: ['📣', 'Outro']
};
const ST_COB = { aberta: ['Aguardando resposta', 'yellow', '⏳'], respondida: ['Respondida', 'senado', '💬'], resolvida: ['Resolvida', 'camara', '✅'], nao_resolvida: ['Não resolvida', 'red', '❌'] };
const fotoUrl = path => `${CFG.SUPABASE_URL}/storage/v1/object/public/cobrancas/${path}`;
const catOf = c => CAT_COB[c] || CAT_COB.outro;
function cobCard(c) {
  const [e, n] = catOf(c.categoria), [sl, sc, si] = ST_COB[c.status] || ST_COB.aberta;
  return `<a class="card cob" href="#/cobranca/${c.id}">
    ${c.fotos?.[0] ? `<img class="cob-img" src="${esc(fotoUrl(c.fotos[0]))}" alt="" loading="lazy">` : `<div class="cob-img ph">${e}</div>`}
    <div class="cob-b"><div class="row" style="gap:6px"><span class="badge">${e} ${esc(n)}</span><span class="badge ${sc}">${si} ${esc(sl)}</span></div>
      <h4>${esc(c.titulo)}</h4><small class="muted">📍 ${c.bairro ? esc(c.bairro) + ', ' : ''}${esc(c.municipio_nome)} - ${esc(c.uf)} · ${esc(ago(c.created_at))}</small>
      <div class="cob-foot"><span>🙋 ${c.apoios} ${c.apoios === 1 ? 'pessoa também' : 'pessoas também'}</span><span class="ccount" data-cc="c:cidade:${c.id}">${ICON.chat}<span>–</span></span></div></div></a>`;
}
function reputacao(r) {
  if (!r || r.total < 5) return null;
  const pr = r.respondidas / r.total, ps = r.avaliadas ? r.resolvidas / r.avaliadas : null, nm = r.nota_media ? r.nota_media / 5 : null;
  const nota = Math.round((pr * 0.5 + (ps ?? pr) * 0.3 + (nm ?? pr) * 0.2) * 100) / 10;
  const [label, cls] = nota >= 8 ? ['Ótima', 'camara'] : nota >= 7 ? ['Boa', 'camara'] : nota >= 5 ? ['Regular', 'yellow'] : nota >= 3 ? ['Ruim', 'red'] : ['Péssima', 'red'];
  return { nota, label, cls };
}
const pct = (a, b) => b ? Math.round(100 * a / b) + '%' : '—';
const horasTxt = h => h == null ? '—' : h < 48 ? `${h} h` : `${Math.round(h / 24)} dias`;
function repCard(r, nome) {
  const rep = reputacao(r);
  return `<div class="card pad rep"><h3 style="font-size:18px">🏆 Reputação da prefeitura${nome ? ` de ${esc(nome)}` : ''}</h3>
    ${rep ? `<div class="rep-n"><b class="${rep.cls}">${rep.nota.toFixed(1)}</b><span>/10<br><span class="badge ${rep.cls}">${rep.label}</span></span></div>`
      : `<p class="muted" style="font-size:14px">Ainda sem nota: precisa de pelo menos 5 cobranças. ${r?.total ? `Já são ${r.total}.` : 'Seja a primeira pessoa a cobrar!'}</p>`}
    ${r ? `<div class="rep-g"><span><b>${r.total}</b>cobranças</span><span><b>${pct(r.respondidas, r.total)}</b>respondidas</span><span><b>${r.avaliadas ? pct(r.resolvidas, r.avaliadas) : '—'}</b>resolvidas</span>
      <span><b>${r.nota_media ?? '—'}</b>nota do povo</span><span><b>${horasTxt(r.horas_resposta)}</b>p/ responder</span><span><b>${r.apoios}</b>apoios</span></div>` : ''}
  </div>`;
}

async function viewCobre(seq, ufArg, ibgeArg) {
  const uf = ufArg || '', ibge = ibgeArg || '';
  setTitle('Cobre a prefeitura');
  app.innerHTML = `<div class="wrap">
    <div class="vhero cob-hero-top"><div><span class="eyebrow">📣 O povo fiscaliza</span>
      <h1>Cobre a <span class="hl">prefeitura</span></h1>
      <p class="muted">Buraco, lixo, poste apagado, posto sem médico… Tire foto, publique e junte apoios. A cobrança vai para o e-mail oficial da prefeitura e fica aqui até ser resolvida.</p></div>
      <a class="btn btn-yellow btn-big" href="#/cobrar">📸 Fazer uma cobrança</a></div>
    <div class="cob-fil card pad">
      <div class="row" style="gap:8px;flex-wrap:wrap">${ufSelect('cUf', uf, true)}<select class="input ufsel" id="cCity" ${uf ? '' : 'disabled'}><option value="">${uf ? 'Todas as cidades' : 'Escolha o estado'}</option></select>
        <button class="btn btn-ghost btn-sm" id="cGeo">📍 Perto de mim</button></div>
      <div class="ufstrip" id="cCat" style="margin-top:10px"><button class="chip on" data-c="">Tudo</button>${Object.entries(CAT_COB).map(([k, [e, n]]) => `<button class="chip" data-c="${k}">${e} ${n}</button>`).join('')}</div>
      <div class="row" id="cSt" style="gap:6px"><button class="chip on" data-s="">Todas</button>${Object.entries(ST_COB).map(([k, [n, , i]]) => `<button class="chip" data-s="${k}">${i} ${n}</button>`).join('')}
        <span style="flex:1"></span><button class="chip" data-o="apoios">🔥 Mais apoiadas</button>${session ? '<button class="chip" data-m="1">👤 Minhas</button>' : ''}</div>
    </div>
    <div class="layout"><div><div class="grid g2" id="cList">${skItems(4)}</div><div class="center mt"><button class="btn btn-ghost" id="cMore" hidden>Carregar mais</button></div></div>
      <aside class="side"><div id="cRep"></div><div id="cRank"></div>
        <div class="card pad"><h3 style="font-size:18px">🏛️ É da prefeitura?</h3><p class="muted" style="font-size:14px;margin:6px 0 10px">Peça o perfil oficial e responda as cobranças da sua cidade às claras. Resposta rápida melhora a sua nota.</p><a class="btn btn-ghost btn-sm" href="#/verificacao">Quero responder</a></div>
      </aside></div></div>`;
  const st = { cat: '', status: '', ordem: 'recentes', minhas: false, page: 0 };
  if (uf) municipios(uf).then(l => { if (stale(seq)) return; $('#cCity').innerHTML = `<option value="">Todas as cidades</option>` + l.map(c => `<option value="${c.id}" ${String(c.id) === ibge ? 'selected' : ''}>${esc(c.nome)}</option>`).join(''); }).catch(() => {});
  $('#cUf').onchange = () => { location.hash = $('#cUf').value ? `#/cobre/${$('#cUf').value}` : '#/cobre'; };
  $('#cCity').onchange = () => { location.hash = $('#cCity').value ? `#/cobre/${uf}/${$('#cCity').value}` : `#/cobre/${uf}`; };
  $('#cGeo').onclick = async () => {
    toast('Procurando você… 📍');
    try { const r = await ufByGeo(); const l = await municipios(r.uf); const c = l.find(x => norm(x.nome) === norm(r.city)); location.hash = c ? `#/cobre/${r.uf}/${c.id}` : `#/cobre/${r.uf}`; } catch (e) { toast(e.message); }
  };
  const load = async (more) => {
    if (!more) { st.page = 0; $('#cList').innerHTML = skItems(4); }
    let q = sb.from('cobrancas').select('id,titulo,categoria,status,fotos,bairro,municipio_nome,uf,apoios,created_at').eq('oculta', false);
    if (st.minhas && session) q = sb.from('cobrancas').select('id,titulo,categoria,status,fotos,bairro,municipio_nome,uf,apoios,created_at').eq('user_id', session.user.id);
    if (uf) q = q.eq('uf', uf); if (ibge) q = q.eq('municipio_ibge', Number(ibge));
    if (st.cat) q = q.eq('categoria', st.cat); if (st.status) q = q.eq('status', st.status);
    q = st.ordem === 'apoios' ? q.order('apoios', { ascending: false }).order('created_at', { ascending: false }) : q.order('created_at', { ascending: false });
    const { data, error } = await withTimeout(q.range(st.page * 20, st.page * 20 + 19), 8000).catch(e => ({ error: e }));
    if (stale(seq)) return;
    const l = data || [];
    const html = l.map(cobCard).join('');
    if (!more) $('#cList').innerHTML = error ? errorBox('Não deu pra carregar as cobranças agora.')
      : html || `<div class="card empty" style="grid-column:1/-1"><div class="big">📸</div><h3>Nenhuma cobrança aqui ainda</h3><p>Viu um problema na rua? Seja a primeira pessoa a cobrar.</p><a class="btn btn-yellow" href="#/cobrar">Fazer uma cobrança</a></div>`;
    else $('#cList').insertAdjacentHTML('beforeend', html);
    $('#cMore').hidden = l.length < 20;
    fillCommentCounts($('#cList'));
  };
  $('#cMore').onclick = () => { st.page++; load(true); };
  $('#cCat').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; st.cat = b.dataset.c; $$('#cCat .chip').forEach(c => c.classList.toggle('on', c === b)); load(); };
  $('#cSt').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.o) { st.ordem = st.ordem === 'apoios' ? 'recentes' : 'apoios'; b.classList.toggle('on', st.ordem === 'apoios'); }
    else if (b.dataset.m) { st.minhas = !st.minhas; b.classList.toggle('on', st.minhas); }
    else { st.status = b.dataset.s; $$('#cSt [data-s]').forEach(c => c.classList.toggle('on', c === b)); }
    load();
  };
  load();
  if (ibge) withTimeout(sb.from('reputacao_cidades').select('*').eq('municipio_ibge', Number(ibge)).maybeSingle(), 6000).then(({ data }) => {
    if (stale(seq)) return;
    municipios(uf).then(l => { const n = l.find(c => String(c.id) === ibge)?.nome || data?.municipio_nome || ''; if (!stale(seq)) { $('#cRep').innerHTML = repCard(data, n); setTitle(`Cobre a prefeitura de ${n}`); } }).catch(() => {});
  }).catch(() => {});
  let rq = sb.from('reputacao_cidades').select('*').order('total', { ascending: false }).limit(10);
  if (uf) rq = rq.eq('uf', uf);
  withTimeout(rq, 6000).then(({ data }) => {
    if (stale(seq) || !data?.length) return;
    $('#cRank').innerHTML = `<div class="card"><div class="pad" style="padding-bottom:6px"><h3 style="font-size:18px">🏙️ Cidades mais cobradas${uf ? ' ' + esc(prepUF(uf)) : ''}</h3></div>
      ${data.map((r, i) => { const rep = reputacao(r); return `<a class="trend" href="#/cobre/${r.uf}/${r.municipio_ibge}"><span class="pos">${i + 1}</span><span>${esc(r.municipio_nome)} - ${r.uf}<small class="muted" style="display:block;font-weight:500">${r.total} cobranças · ${pct(r.respondidas, r.total)} respondidas</small></span>${rep ? `<span class="badge ${rep.cls}">${rep.nota.toFixed(1)}</span>` : ''}</a>`; }).join('')}</div>`;
  }).catch(() => {});
}

async function comprimirFoto(file) {
  let src;
  try { src = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch { const u = URL.createObjectURL(file); src = await loadImg(u); }
  const w = src.width, h = src.height, s = Math.min(1, 1600 / Math.max(w, h));
  const c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s);
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);   // redesenhar também apaga o GPS/EXIF da foto
  return new Promise(r => c.toBlob(r, 'image/jpeg', 0.82));
}
async function viewNovaCobranca(seq) {
  setTitle('Fazer uma cobrança');
  if (!session) {
    app.innerHTML = `<div class="wrap section"><div class="card empty"><div class="big">📸</div><h3>Cobre a prefeitura em 1 minuto</h3>
      <p>Pra evitar fake e spam, precisa de uma conta rapidinha. Ver as cobranças continua livre.</p><button class="btn btn-yellow" id="nLogin">Criar conta e cobrar</button></div></div>`;
    $('#nLogin').onclick = () => openAuth('Cadastro rapidinho para publicar sua cobrança.');
    const again = () => { if (session && location.hash === '#/cobrar') router(); };
    authListeners.add(again); onLeave(() => authListeners.delete(again));
    return;
  }
  app.innerHTML = `<div class="wrap" style="max-width:760px">
    <nav class="crumbs"><a href="#/">Início</a> / <a href="#/cobre">Cobre a prefeitura</a> / <span>Nova cobrança</span></nav>
    <h1 class="mtitle">📣 Cobrar a prefeitura</h1><p class="muted" style="margin:0 0 16px">Mostre o problema. A gente espalha, junta apoio e envia para o e-mail oficial da prefeitura.</p>
    <form id="nc" class="card pad nc" novalidate>
      <h3>1. Qual é o problema?</h3>
      <div class="catgrid">${Object.entries(CAT_COB).map(([k, [e, n]]) => `<button type="button" class="cat" data-cat="${k}"><span>${e}</span>${n}</button>`).join('')}</div>
      <h3>2. Fotos <small class="muted">(até 4)</small></h3>
      <label class="fotodrop"><input type="file" accept="image/*" multiple id="ncF" hidden>📷 Tirar foto ou escolher da galeria</label>
      <div class="fotoprev" id="ncPrev"></div>
      <p class="fine">Evite mostrar rosto de pessoas e placa de carro. A localização escondida dentro da foto é apagada antes do envio.</p>
      <h3>3. Onde?</h3>
      <button type="button" class="btn btn-ghost btn-sm" id="ncGeo">📍 Usar minha localização</button> <small class="muted" id="ncGeoInfo"></small>
      <div class="adm-grid" style="margin-top:10px">
        <label>Estado${ufSelect('ncUf', myUf(), false)}</label>
        <label>Cidade<select class="input" id="ncCity"><option value="">Carregando…</option></select></label>
        <label>Bairro<input class="input" id="ncBairro" maxlength="80" placeholder="Ex.: Centro"></label>
        <label>Rua ou ponto de referência<input class="input" id="ncEnd" maxlength="200" placeholder="Ex.: Rua X, em frente ao mercado Y"></label>
      </div>
      <h3>4. Conte o que está acontecendo</h3>
      <div class="field"><label for="ncT">Título</label><input class="input" id="ncT" maxlength="120" placeholder="Ex.: Cratera na Rua X há 3 meses"></div>
      <div class="field"><label for="ncD">Detalhes</label><textarea class="input" id="ncD" rows="4" maxlength="2000" placeholder="Desde quando? Já reclamou antes? Tem número de protocolo? Quem é afetado?"></textarea></div>
      <label class="check"><input type="checkbox" id="ncOk"> É verdade, eu vi, e não estou expondo dados pessoais de ninguém.</label>
      <div class="err" id="ncErr"></div>
      <button class="btn btn-yellow btn-big" style="width:100%" id="ncGo">📣 Publicar cobrança</button>
    </form></div>`;
  let cat = '', fotos = [], lat = null, lng = null;
  $('.catgrid').onclick = e => { const b = e.target.closest('[data-cat]'); if (!b) return; cat = b.dataset.cat; $$('.catgrid .cat').forEach(x => x.classList.toggle('on', x === b)); };
  const drawFotos = () => {
    $('#ncPrev').innerHTML = fotos.map((f, i) => `<span><img src="${f.url}" alt=""><button type="button" data-rm="${i}" aria-label="Tirar foto">×</button></span>`).join('');
    $$('[data-rm]', $('#ncPrev')).forEach(b => b.onclick = () => { URL.revokeObjectURL(fotos[+b.dataset.rm].url); fotos.splice(+b.dataset.rm, 1); drawFotos(); });
  };
  $('#ncF').onchange = async () => {
    const files = [...$('#ncF').files].slice(0, 4 - fotos.length);
    for (const f of files) { try { const b = await comprimirFoto(f); fotos.push({ blob: b, url: URL.createObjectURL(b) }); } catch { toast('Não consegui ler uma das fotos.'); } }
    $('#ncF').value = ''; drawFotos();
  };
  const loadCities = async (u, pickName) => {
    const sel = $('#ncCity'); sel.innerHTML = '<option value="">Carregando…</option>';
    const l = await municipios(u).catch(() => []);
    const want = pickName ? l.find(c => norm(c.nome) === norm(pickName)) : (CAPITAIS[u] ? l.find(c => norm(c.nome) === norm(CAPITAIS[u])) : null);
    sel.innerHTML = `<option value="">Escolha a cidade</option>` + l.map(c => `<option value="${c.id}" ${want && want.id === c.id ? 'selected' : ''}>${esc(c.nome)}</option>`).join('');
  };
  $('#ncUf').onchange = () => loadCities($('#ncUf').value);
  if ($('#ncUf').value) loadCities($('#ncUf').value); else { $('#ncUf').insertAdjacentHTML('afterbegin', '<option value="" selected>Escolha</option>'); $('#ncCity').innerHTML = '<option value="">Escolha o estado</option>'; }
  $('#ncGeo').onclick = () => {
    if (!navigator.geolocation) return toast('Seu aparelho não tem localização.');
    $('#ncGeoInfo').textContent = 'Procurando…';
    navigator.geolocation.getCurrentPosition(async pos => {
      lat = +pos.coords.latitude.toFixed(6); lng = +pos.coords.longitude.toFixed(6);
      try {
        const d = await (await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=pt`)).json();
        const u = String(d.principalSubdivisionCode || '').replace('BR-', '');
        if (UF[u]) { $('#ncUf').value = u; await loadCities(u, d.city); }
        if (d.locality && norm(d.locality) !== norm(d.city)) $('#ncBairro').value = d.locality;
        $('#ncGeoInfo').textContent = `✅ Local marcado${d.city ? ': ' + d.city : ''}`;
      } catch { $('#ncGeoInfo').textContent = '✅ Local marcado'; }
    }, () => { $('#ncGeoInfo').textContent = 'Sem permissão de localização. Preencha abaixo.'; }, { enableHighAccuracy: true, timeout: 12000 });
  };
  $('#nc').onsubmit = async e => {
    e.preventDefault();
    const err = m => { $('#ncErr').textContent = m; return false; };
    const u = $('#ncUf').value, cid = $('#ncCity').value, t = $('#ncT').value.trim(), d = $('#ncD').value.trim();
    if (!cat) return err('Escolha o tipo do problema (passo 1).');
    if (!u || !cid) return err('Escolha o estado e a cidade.');
    if (t.length < 5) return err('Escreva um título (mínimo 5 letras).');
    if (d.length < 10) return err('Conte um pouco mais nos detalhes (mínimo 10 letras).');
    if (!$('#ncOk').checked) return err('Marque a confirmação no final.');
    err('');
    const btn = $('#ncGo'); btn.disabled = true; btn.textContent = fotos.length ? 'Enviando fotos…' : 'Publicando…';
    const paths = [];
    try {
      for (const f of fotos) {
        const path = `${session.user.id}/${crypto.randomUUID()}.jpg`;
        const { error } = await sb.storage.from('cobrancas').upload(path, f.blob, { contentType: 'image/jpeg', upsert: false });
        if (error) throw error;
        paths.push(path);
      }
      btn.textContent = 'Publicando…';
      const cityName = $('#ncCity').selectedOptions[0].textContent;
      const { data, error } = await sb.from('cobrancas').insert({ user_id: session.user.id, uf: u, municipio_ibge: Number(cid), municipio_nome: cityName, categoria: cat,
        titulo: t, descricao: d, bairro: $('#ncBairro').value.trim() || null, endereco: $('#ncEnd').value.trim() || null, lat, lng, fotos: paths }).select('id').single();
      if (error) throw error;
      localStorage.setItem('oqef:uf', u);
      sessionStorage.setItem('oqef:novaCob', data.id);
      location.hash = `#/cobranca/${data.id}`;
    } catch (ex) {
      if (paths.length) sb.storage.from('cobrancas').remove(paths).catch(() => {});
      btn.disabled = false; btn.textContent = '📣 Publicar cobrança';
      err(/Limite/.test(ex.message) ? ex.message : 'Não foi possível publicar agora: ' + (ex.message || 'tente de novo'));
    }
  };
}

async function viewCobranca(seq, id) {
  app.innerHTML = `<div class="wrap"><div class="sk" style="height:320px;border-radius:18px;margin-top:22px"></div></div>`;
  const { data: c } = await withTimeout(sb.from('cobrancas').select('*, autor:profiles!cobrancas_user_id_fkey(display_name,uf)').eq('id', id).maybeSingle(), 8000).catch(() => ({ data: null }));
  if (stale(seq)) return;
  if (!c) { app.innerHTML = `<div class="wrap section"><div class="card empty"><div class="big">🔎</div><h3>Cobrança não encontrada</h3><p>Pode ter sido apagada por quem publicou ou pela moderação.</p><a class="btn btn-dark" href="#/cobre">Ver cobranças</a></div></div>`; return; }
  setTitle(c.titulo);
  const [e, n] = catOf(c.categoria), [sl, sc, si] = ST_COB[c.status] || ST_COB.aberta;
  const mine = session && c.user_id === session.user.id;
  const of = oficialAprovado();
  const podeResponder = isAdmin || (of && of.municipio_ibge === c.municipio_ibge);
  const target = `c:cidade:${c.id}`, label = `${n}: ${c.titulo} (${c.municipio_nome}-${c.uf})`.slice(0, 160);
  const dias = Math.max(0, Math.floor((Date.now() - new Date(c.created_at)) / 864e5));
  const [ofs, contatos] = await Promise.all([
    c.respondida_por ? oficiaisDe([c.respondida_por]) : {},
    withTimeout(sb.from('contatos_oficiais').select('nome,email,tipo').eq('municipio_ibge', c.municipio_ibge).eq('ativo', true), 6000).then(r => r.data || []).catch(() => [])
  ]);
  if (stale(seq)) return;
  const quem = ofs[c.respondida_por];
  app.innerHTML = `<div class="wrap">
    <nav class="crumbs"><a href="#/">Início</a> / <a href="#/cobre">Cobre a prefeitura</a> / <a href="#/cobre/${c.uf}/${c.municipio_ibge}">${esc(c.municipio_nome)}</a> / <span>${esc(c.titulo.slice(0, 40))}</span></nav>
    <div class="layout" style="margin-top:0"><div>
      <div class="card cobx">
        ${c.fotos?.length ? `<div class="cob-gal">${c.fotos.map(f => `<a href="${esc(fotoUrl(f))}" target="_blank" rel="noopener"><img src="${esc(fotoUrl(f))}" alt="Foto da cobrança"></a>`).join('')}</div>` : `<div class="cob-gal ph">${e}</div>`}
        <div class="pad">
          <div class="row" style="gap:6px"><span class="badge">${e} ${esc(n)}</span><span class="badge ${sc}">${si} ${esc(sl)}</span><span class="muted" style="font-size:13px">${esc(ago(c.created_at))}</span></div>
          <h1 class="mtitle">${esc(c.titulo)}</h1>
          <p class="muted" style="margin:0 0 10px">📍 ${[c.endereco, c.bairro, `${c.municipio_nome} - ${c.uf}`].filter(Boolean).map(esc).join(', ')}${c.lat ? ` · <a href="https://www.google.com/maps?q=${c.lat},${c.lng}" target="_blank" rel="noopener">ver no mapa ${ICON.ext}</a>` : ''}</p>
          <p style="white-space:pre-wrap;margin:0 0 12px">${esc(c.descricao)}</p>
          <small class="muted">Cobrado por <b>${esc(c.autor?.display_name || 'Cidadão')}</b></small>
          <div class="row cob-acts"><button class="btn btn-yellow" id="cApoio">🙋 Eu também <span id="cApN">${c.apoios}</span></button>
            <button class="btn btn-dark" id="cShare">${ICON.share} Espalhar</button>
            <button class="btn btn-ghost" id="cMail">✉️ Mandar por e-mail</button>
            ${mine || isAdmin ? '<button class="btn btn-ghost btn-sm" id="cDel">Apagar</button>' : '<button class="btn btn-ghost btn-sm" id="cDen" title="Denunciar">🚩</button>'}</div>
        </div>
      </div>
      <div id="cResp" class="mt">${c.resposta ? `<div class="card pad resposta"><div class="row"><b>🏛️ Resposta oficial</b>${quem ? seloOficial(quem) : '<span class="badge">Moderação</span>'}<small class="muted">${esc(ago(c.respondida_em))}</small></div><p style="white-space:pre-wrap;margin:8px 0 0">${esc(c.resposta)}</p></div>`
        : `<div class="card pad espera"><b>⏳ Aguardando resposta da prefeitura ${dias ? `há ${dias} dia${dias > 1 ? 's' : ''}` : 'desde hoje'}</b><p class="muted" style="margin:4px 0 0;font-size:14px">Quanto mais apoios, mais difícil ignorar. Compartilhe!</p></div>`}</div>
      ${podeResponder ? `<form class="card pad mt" id="cRespF"><h3 style="font-size:18px">🏛️ Responder oficialmente</h3><textarea class="input" id="cRespT" rows="3" maxlength="2000" placeholder="O que a prefeitura vai fazer e quando? Informe protocolo e prazo.">${esc(c.resposta || '')}</textarea><div class="row" style="margin-top:8px"><button class="btn btn-dark">${c.resposta ? 'Atualizar resposta' : 'Publicar resposta oficial'}</button></div></form>` : ''}
      ${mine && !c.avaliada_em ? `<div class="card pad mt avaliar"><h3 style="font-size:18px">Foi resolvido?</h3><p class="muted" style="font-size:14px;margin:4px 0 10px">Sua avaliação entra na nota da prefeitura.</p>
          <div class="stars" id="cStars">${[1, 2, 3, 4, 5].map(i => `<button type="button" data-n="${i}" aria-label="${i} estrelas">★</button>`).join('')}</div>
          <div class="row" style="margin-top:10px"><button class="btn btn-dark" data-r="1">✅ Resolveu</button><button class="btn btn-ghost" data-r="0">❌ Não resolveu</button></div></div>` : ''}
      ${c.avaliada_em ? `<div class="card pad mt"><b>${c.status === 'resolvida' ? '✅ Quem cobrou disse que foi resolvido' : '❌ Quem cobrou disse que não foi resolvido'}</b>${c.nota ? ` <span class="stars-ro">${'★'.repeat(c.nota)}${'☆'.repeat(5 - c.nota)}</span>` : ''}</div>` : ''}
      <div id="cmts" class="mt"></div>
    </div>
    <aside class="side"><div id="cRep"></div>
      <div class="card pad"><h3 style="font-size:18px">📬 Para onde vai</h3>
        ${contatos.length ? `<ul class="fontes">${contatos.map(k => `<li>${esc(k.nome)}</li>`).join('')}</ul><p class="fine">${c.email_enviado_em ? `✅ Enviada por e-mail em ${esc(fmtDate(c.email_enviado_em))}.` : 'Enviada automaticamente na próxima remessa diária (as cobranças são revisadas contra abuso antes).'}</p>`
          : `<p class="muted" style="font-size:14px;margin:6px 0">Ainda não temos o e-mail oficial da prefeitura de ${esc(c.municipio_nome)}. Sabe qual é? <a href="#/correcao">Mande pra gente</a>. Enquanto isso, use o botão “Mandar por e-mail”.</p>`}
        <p class="fine">É da prefeitura? <a href="#/verificacao">Peça o perfil oficial</a> e responda por aqui.</p></div>
    </aside></div></div>`;
  const card = { kicker: `${e} Cobrança · ${c.municipio_nome}-${c.uf}`, title: c.titulo, body: c.descricao, photo: c.fotos?.[0] ? fotoUrl(c.fotos[0]) : null, foot: `🙋 ${c.apoios} pessoas também cobram. Apoie!` };
  const share = () => openShare(`#/cobranca/${c.id}`, c.titulo, `📣 Cobrança para a prefeitura de ${c.municipio_nome}: ${c.titulo}`, { resumo: c.descricao.slice(0, 200), card });
  $('#cShare').onclick = share;
  if (sessionStorage.getItem('oqef:novaCob') === c.id) { sessionStorage.removeItem('oqef:novaCob'); toast('Cobrança publicada! 📣 Agora espalhe.'); setTimeout(share, 500); }
  let apoiei = false;
  if (session) sb.from('cobranca_apoios').select('user_id').eq('cobranca_id', c.id).eq('user_id', session.user.id).maybeSingle().then(({ data }) => { apoiei = !!data; $('#cApoio')?.classList.toggle('on', apoiei); });
  $('#cApoio').onclick = async () => {
    if (!requireAuth('Entre para apoiar essa cobrança.')) return;
    const { error } = apoiei ? await sb.from('cobranca_apoios').delete().eq('cobranca_id', c.id).eq('user_id', session.user.id)
      : await sb.from('cobranca_apoios').insert({ cobranca_id: c.id, user_id: session.user.id });
    if (error) return toast('Não deu certo, tente de novo.');
    apoiei = !apoiei; $('#cApoio').classList.toggle('on', apoiei);
    const { data } = await sb.from('cobrancas').select('apoios').eq('id', c.id).single();
    $('#cApN').textContent = data?.apoios ?? '';
    toast(apoiei ? 'Apoio registrado! 🙋 Compartilhe para juntar mais gente.' : 'Apoio retirado.');
  };
  $('#cMail').onclick = () => {
    const corpo = `${c.titulo}\n\n${c.descricao}\n\nLocal: ${[c.endereco, c.bairro, c.municipio_nome + ' - ' + c.uf].filter(Boolean).join(', ')}${c.lat ? `\nMapa: https://www.google.com/maps?q=${c.lat},${c.lng}` : ''}${c.fotos?.length ? `\nFotos: ${c.fotos.map(fotoUrl).join(' ')}` : ''}\n\n${c.apoios} pessoas apoiam esta cobrança: ${BASE}#/cobranca/${c.id}\n\nEnviado pelo O que estão Fazendo?`;
    location.href = `mailto:${contatos.map(k => k.email).join(',')}?subject=${encodeURIComponent(`Cobrança: ${c.titulo} — ${c.municipio_nome}/${c.uf}`)}&body=${encodeURIComponent(corpo)}`;
  };
  const del = $('#cDel'); if (del) del.onclick = async () => {
    if (!await uiConfirm({ icon: '🗑️', title: 'Apagar esta cobrança?', text: 'Ela some para todo mundo, com fotos, apoios e comentários.', ok: 'Apagar' })) return;
    if (c.fotos?.length) await sb.storage.from('cobrancas').remove(c.fotos).catch(() => {});
    const { error } = await sb.from('cobrancas').delete().eq('id', c.id);
    if (error) return toast('Não foi possível apagar.');
    toast('Cobrança apagada.'); location.hash = '#/cobre';
  };
  const den = $('#cDen'); if (den) den.onclick = () => { if (requireAuth('Entre para denunciar.')) openReport(null, c.id); };
  const rf = $('#cRespF'); if (rf) rf.onsubmit = async ev => {
    ev.preventDefault();
    const { error } = await sb.rpc('responder_cobranca', { p_id: c.id, p_texto: $('#cRespT').value });
    if (error) return toast(error.message);
    toast('Resposta oficial publicada 🏛️'); router();
  };
  let nota = null;
  const stars = $('#cStars');
  if (stars) {
    stars.onclick = ev => { const b = ev.target.closest('[data-n]'); if (!b) return; nota = +b.dataset.n; $$('button', stars).forEach(x => x.classList.toggle('on', +x.dataset.n <= nota)); };
    $$('.avaliar [data-r]').forEach(b => b.onclick = async () => {
      const { error } = await sb.rpc('avaliar_cobranca', { p_id: c.id, p_resolvida: b.dataset.r === '1', p_nota: nota });
      if (error) return toast(error.message);
      toast('Obrigado pela avaliação!'); router();
    });
  }
  withTimeout(sb.from('reputacao_cidades').select('*').eq('municipio_ibge', c.municipio_ibge).maybeSingle(), 6000).then(({ data }) => { if (!stale(seq)) $('#cRep').innerHTML = repCard(data, c.municipio_nome); }).catch(() => {});
  mountComments($('#cmts'), target, label, { card: { kicker: `${e} Cobrança · ${c.municipio_nome}-${c.uf}`, title: c.titulo } });
}

/* =========================================================
   Moderação: pautas, cobranças, verificações, contatos
   ========================================================= */
async function adminPautas(seq, pane) {
  const { data } = await sb.from('pautas').select('*').order('atualizado_em', { ascending: false }).limit(200);
  if (stale(seq)) return;
  const form = (p = {}) => `<form class="card pad adm" data-id="${p.id || ''}">
    <h3 style="font-size:18px;margin-bottom:8px">${p.id ? '✏️ ' + esc(p.titulo) : '➕ Nova pauta'}</h3>
    <div class="adm-grid">
      <label>Emoji<input class="input" name="emoji" maxlength="8" value="${esc(p.emoji || '📜')}"></label>
      <label>Tipo<select class="input" name="tipo">${Object.entries(TIPO_PAUTA).map(([k, v]) => `<option value="${k}" ${p.tipo === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      <label class="full">Título (curto e direto)<input class="input" name="titulo" maxlength="140" required value="${esc(p.titulo || '')}"></label>
      <label class="full">Resumo (1 frase)<textarea class="input" name="resumo" maxlength="600" rows="2" required>${esc(p.resumo || '')}</textarea></label>
      <label class="full">O que muda pra você (sem juridiquês)<textarea class="input" name="o_que_muda" maxlength="2000" rows="4">${esc(p.o_que_muda || '')}</textarea></label>
      <label>Onde está<select class="input" name="casa">${Object.entries(CASA_PAUTA).map(([k, v]) => `<option value="${k}" ${p.casa === k ? 'selected' : ''}>${v || 'Outro'}</option>`).join('')}</select></label>
      <label>Status<select class="input" name="status">${Object.entries(ST_PAUTA).map(([k, v]) => `<option value="${k}" ${p.status === k ? 'selected' : ''}>${v[2]} ${v[0]}</option>`).join('')}</select></label>
      <label>Estado (se for estadual)${ufSelect('x', p.uf || '', true).replace('id="x"', 'name="uf"')}</label>
      <label>Página do projeto no site (opcional)<input class="input" name="proposicao" value="${esc(p.proposicao || '')}" placeholder="#/m/camara/2458742"></label>
      <label class="full">ID da votação (opcional)<input class="input" name="votacao_id" value="${esc(p.votacao_id || '')}" placeholder="camara:2458742-130"></label>
      <label class="full">Fontes, uma por linha: Nome | https://…<textarea class="input" name="fontes" rows="3" required>${esc((p.fontes || []).map(f => `${f.nome} | ${f.url}`).join('\n'))}</textarea></label>
      <label class="full">Nota para a linha do tempo (quando mudar o status)<input class="input" name="nota" maxlength="300" placeholder="Ex.: Aprovado no Senado por 52 a 20"></label>
    </div>
    <div class="row"><label class="check" style="margin:0"><input type="checkbox" name="destaque" ${p.destaque !== false ? 'checked' : ''}> Destaque</label><label class="check" style="margin:0"><input type="checkbox" name="ativo" ${p.ativo !== false ? 'checked' : ''}> Publicada</label>
      <button class="btn btn-dark btn-sm">Salvar</button>${p.id ? `<a class="btn btn-ghost btn-sm" href="#/pauta/${p.id}">Ver</a><button type="button" class="btn btn-ghost btn-sm" data-del>Apagar</button>` : ''}</div></form>`;
  pane.innerHTML = `<p class="muted">Pautas ficam em destaque em “Em pauta” até o status final (aprovada, rejeitada, sancionada, vetada…). Use fontes oficiais (Agência Câmara, Agência Senado, Diário Oficial) ou grandes veículos.</p>
    <div class="feed">${form()}${(data || []).map(form).join('')}</div>`;
  $$('form.adm', pane).forEach(f => {
    const old = (data || []).find(x => x.id === f.dataset.id);
    f.onsubmit = async e => {
      e.preventDefault();
      const fd = new FormData(f);
      const fontes = String(fd.get('fontes')).split('\n').map(l => l.split('|').map(s => s.trim())).filter(([, u]) => /^https?:\/\//.test(u || '')).map(([nome, url]) => ({ nome, url }));
      if (!fontes.length) return toast('Coloque ao menos uma fonte no formato: Nome | https://…');
      const row = { emoji: fd.get('emoji') || '📜', tipo: fd.get('tipo'), titulo: fd.get('titulo').trim(), resumo: fd.get('resumo').trim(), o_que_muda: fd.get('o_que_muda').trim() || null,
        casa: fd.get('casa'), status: fd.get('status'), uf: fd.get('uf') || null, proposicao: fd.get('proposicao').trim() || null, votacao_id: fd.get('votacao_id').trim() || null,
        fontes, destaque: !!fd.get('destaque'), ativo: !!fd.get('ativo'), atualizado_em: new Date().toISOString() };
      const nota = fd.get('nota').trim();
      if (!old || old.status !== row.status || nota) row.historico = [...(old?.historico || []), { data: new Date().toISOString().slice(0, 10), status: row.status, nota: nota || stPauta(row.status)[0] }];
      const { error } = old ? await sb.from('pautas').update(row).eq('id', old.id) : await sb.from('pautas').insert(row);
      if (error) return toast('Erro: ' + error.message);
      toast('Pauta salva ✅'); router();
    };
    const d = $('[data-del]', f); if (d) d.onclick = async () => { if (!await uiConfirm({ icon: '🗑️', title: 'Apagar pauta?', text: 'Os comentários continuam guardados, mas a página some.', ok: 'Apagar' })) return; await sb.from('pautas').delete().eq('id', old.id); router(); };
  });
}
async function adminCobrancas(seq, pane) {
  const [{ data }, { data: dens }] = await Promise.all([
    sb.from('cobrancas').select('id,titulo,categoria,status,municipio_nome,uf,apoios,oculta,created_at,fotos').order('created_at', { ascending: false }).limit(150),
    sb.from('denuncias').select('cobranca_id,motivo').not('cobranca_id', 'is', null).eq('resolvida', false).limit(1000)
  ]);
  if (stale(seq)) return;
  const nd = {}; (dens || []).forEach(d => (nd[d.cobranca_id] = nd[d.cobranca_id] || []).push(d.motivo));
  const l = (data || []).sort((a, b) => (nd[b.id]?.length || 0) - (nd[a.id]?.length || 0));
  pane.innerHTML = l.length ? `<div class="feed">${l.map(c => `<div class="card pad adm" data-id="${c.id}"><div class="row">
      ${c.fotos?.[0] ? `<img src="${esc(fotoUrl(c.fotos[0]))}" alt="" style="width:64px;height:64px;object-fit:cover;border-radius:12px">` : ''}
      <span style="flex:1;min-width:200px"><a href="#/cobranca/${c.id}"><b>${esc(c.titulo)}</b></a><small class="muted" style="display:block">${catOf(c.categoria)[0]} ${esc(c.municipio_nome)}-${c.uf} · ${esc(ago(c.created_at))} · 🙋 ${c.apoios}</small></span>
      ${nd[c.id] ? `<span class="badge red">🚩 ${nd[c.id].length}: ${esc([...new Set(nd[c.id])].join(', '))}</span>` : ''}${c.oculta ? '<span class="badge">Oculta</span>' : ''}
      <button class="btn btn-ghost btn-sm" data-h>${c.oculta ? 'Mostrar' : 'Ocultar'}</button><button class="btn btn-ghost btn-sm" data-ok ${nd[c.id] ? '' : 'hidden'}>Denúncias ok</button></div></div>`).join('')}</div>`
    : `<div class="card empty"><div class="big">📣</div><h3>Nenhuma cobrança ainda</h3></div>`;
  $$('.adm', pane).forEach(el => {
    const c = l.find(x => x.id === el.dataset.id);
    $('[data-h]', el).onclick = async () => { const { error } = await sb.from('cobrancas').update({ oculta: !c.oculta }).eq('id', c.id); if (error) return toast(error.message); await sb.from('denuncias').update({ resolvida: true }).eq('cobranca_id', c.id); router(); };
    $('[data-ok]', el).onclick = async () => { await sb.from('denuncias').update({ resolvida: true }).eq('cobranca_id', c.id); router(); };
  });
}
async function adminVerificacoes(seq, pane) {
  const { data } = await sb.from('politicos_verificados').select('*').order('status').order('created_at', { ascending: false }).limit(200);
  if (stale(seq)) return;
  pane.innerHTML = `<p class="muted">Confirme sempre por um canal oficial: mande um e-mail para o endereço informado (deve ser do domínio oficial: .leg.br, .gov.br, da prefeitura) e espere a resposta, ou confira o post no perfil oficial.</p>` +
    (data?.length ? `<div class="feed">${data.map(v => `<div class="card pad adm" data-id="${v.user_id}"><div class="row"><span class="badge ${v.status === 'aprovado' ? 'camara' : v.status === 'recusado' ? 'red' : 'yellow'}">${esc(v.status)}</span><b>${esc(v.nome)}</b><span class="muted">${esc(v.cargo)} · ${esc(v.uf || '')}</span><small class="muted">${esc(ago(v.created_at))}</small></div>
      <p style="margin:8px 0 4px">✉️ <a href="mailto:${esc(v.email_oficial || '')}">${esc(v.email_oficial || '—')}</a> · <a href="${v.casa === 'prefeitura' ? `#/cobre/${v.uf}/${v.parl_id}` : `#/p/${v.casa}/${v.parl_id}`}">ver página</a></p>
      <div class="quote">${esc(v.prova || '')}</div>
      <div class="row"><button class="btn btn-dark btn-sm" data-s="aprovado">✔ Aprovar</button><button class="btn btn-ghost btn-sm" data-s="recusado">Recusar</button><button class="btn btn-ghost btn-sm" data-s="pendente">Voltar p/ análise</button></div></div>`).join('')}</div>`
      : `<div class="card empty"><div class="big">🏛️</div><h3>Nenhum pedido de perfil oficial</h3></div>`);
  $$('.adm [data-s]', pane).forEach(b => b.onclick = async () => {
    const id = b.closest('.adm').dataset.id, s = b.dataset.s;
    const { error } = await sb.from('politicos_verificados').update({ status: s, aprovado_em: s === 'aprovado' ? new Date().toISOString() : null }).eq('user_id', id);
    if (error) return toast(/unique|duplicate/i.test(error.message) ? 'Já existe outro perfil aprovado para esse cargo.' : error.message);
    toast('Atualizado ✅'); router();
  });
}
async function adminContatos(seq, pane) {
  const { data } = await sb.from('contatos_oficiais').select('*').order('uf').order('created_at', { ascending: false }).limit(500);
  if (stale(seq)) return;
  pane.innerHTML = `<form class="card pad adm" id="ctF"><h3 style="font-size:18px;margin-bottom:8px">➕ E-mail oficial para receber cobranças</h3>
      <div class="adm-grid"><label>Estado${ufSelect('ctUf', myUf(), false)}</label><label>Cidade<select class="input" id="ctCity"></select></label>
        <label>Nome<input class="input" id="ctNome" maxlength="120" required placeholder="Ouvidoria da Prefeitura de …"></label>
        <label>Tipo<select class="input" id="ctTipo">${['ouvidoria', 'prefeitura', 'prefeito', 'vereador', 'secretaria', 'outro'].map(t => `<option>${t}</option>`).join('')}</select></label>
        <label>E-mail<input class="input" id="ctEmail" type="email" required></label><label>Onde achou (link oficial)<input class="input" id="ctFonte" type="url" placeholder="https://…gov.br/ouvidoria"></label></div>
      <button class="btn btn-dark btn-sm">Adicionar</button></form>
    <div class="feed mt">${(data || []).map(k => `<div class="card pad adm" data-id="${k.id}"><div class="row"><b>${esc(k.nome)}</b><span class="badge">${esc(k.tipo)}</span><span class="muted">${esc(k.email)} · ${k.uf} · IBGE ${k.municipio_ibge}</span>${k.fonte_url ? `<a href="${esc(k.fonte_url)}" target="_blank" rel="noopener">fonte</a>` : ''}<button class="btn btn-ghost btn-sm" data-del>Apagar</button></div></div>`).join('')}</div>`;
  const cities = async () => { const l = await municipios($('#ctUf').value).catch(() => []); $('#ctCity').innerHTML = l.map(c => `<option value="${c.id}">${esc(c.nome)}</option>`).join(''); };
  $('#ctUf').onchange = cities; cities();
  $('#ctF').onsubmit = async e => {
    e.preventDefault();
    const { error } = await sb.from('contatos_oficiais').insert({ uf: $('#ctUf').value, municipio_ibge: Number($('#ctCity').value), nome: $('#ctNome').value.trim(), tipo: $('#ctTipo').value, email: $('#ctEmail').value.trim(), fonte_url: $('#ctFonte').value.trim() || null });
    if (error) return toast('Erro: ' + error.message);
    toast('Contato adicionado ✅'); router();
  };
  $$('[data-del]', pane).forEach(b => b.onclick = async () => { await sb.from('contatos_oficiais').delete().eq('id', b.closest('.adm').dataset.id); router(); });
}

/* ---------- "Cobre a prefeitura" foi retirado do site (o código fica guardado, sem rota) ---------- */
function viewCobreRetirado() {
  setTitle('Página retirada');
  app.innerHTML = `<div class="wrap section"><div class="card empty"><div class="big">📭</div><h3>Essa função foi retirada do site</h3>
    <p>O “Cobre a prefeitura” não está mais disponível. Você ainda pode ver o que a prefeitura publica no Diário Oficial e quem governa a sua cidade.</p>
    <div class="row" style="justify-content:center"><a class="btn btn-yellow" href="#/diario">📰 Diário oficial da cidade</a><a class="btn btn-ghost" href="#/">Voltar ao início</a></div></div></div>`;
}

/* ---------- Home: pautas ---------- */
async function homeExtras(seq) {
  const el = $('#homeExtra'); if (!el || !sb) return;
  const { data: ps } = await withTimeout(sb.from('pautas').select('*').eq('ativo', true).eq('destaque', true).not('status', 'in', `(${FINAL_PAUTA.join(',')})`).order('atualizado_em', { ascending: false }).limit(4), 6000).catch(() => ({}));
  if (stale(seq)) return;
  el.innerHTML = `${toolsHtml()}${ps?.length ? `<div class="sec-h"><div><h2>📰 Em pauta agora</h2><p>O que está nas notícias e ainda não foi decidido.</p></div><a class="chip" href="#/pautas">Ver tudo →</a></div>
      <div class="hscroll">${ps.map(pautaCard).join('')}</div>` : ''}`;
  fillCommentCounts(el);
}

/* =========================================================
   v9: Gastos dos políticos, "Isso é verdade?", Diário oficial
   da cidade e Novos eleitos de 2027
   ========================================================= */
const SAL_MIN = 1621;              // salário mínimo de 2026
const semTabela = e => e && (e.code === 'PGRST205' || e.code === '42P01' || /does not exist|schema cache/i.test(e.message || ''));
const emBreve = (ico, txt) => `<div class="card empty"><div class="big">${ico}</div><h3>Chegando em instantes</h3><p>${txt}</p></div>`;
const pctN = (a, b) => b ? Math.round(a * 100 / b) : 0;
const fmtN = n => Number(n || 0).toLocaleString('pt-BR');
const moneyCurto = v => {
  v = Number(v || 0);
  if (v >= 1e9) return `R$ ${(v / 1e9).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} bi`;
  if (v >= 1e6) return `R$ ${(v / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mi`;
  if (v >= 1e4) return `R$ ${Math.round(v / 1e3).toLocaleString('pt-BR')} mil`;
  return money(v);
};
const bar = (v, max, cls = '') => `<span class="hbar ${cls}"><i style="width:${max ? Math.max(2, Math.round(v * 100 / max)) : 0}%"></i></span>`;

/* =========================================================
   💸 Siga o dinheiro: emendas Pix, contratos e contas da prefeitura
   Fontes públicas, sem chave e sem IA:
   - Transferegov (emendas Pix)      → direto do navegador
   - PNCP (contratos)                → direto do navegador
   - Siconfi / Tesouro (contas)      → pela função "buscar" do Supabase (o Tesouro não libera CORS)
   ========================================================= */
const PIX = 'https://api.transferegov.gestao.gov.br/transferenciasespeciais';
const PNCP_BUSCA = 'https://pncp.gov.br/api/search/';
const PIX_COLS = 'id_plano_acao,ano_plano_acao,situacao_plano_acao,nome_beneficiario_plano_acao,cnpj_beneficiario_plano_acao,uf_beneficiario_plano_acao,nome_parlamentar_emenda_plano_acao,codigo_descricao_areas_politicas_publicas_plano_acao,valor_custeio_plano_acao,valor_investimento_plano_acao';
const semAcento = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
// padrão do PostgREST: letras com acento viram "_" (qualquer letra), assim acha com ou sem acento
const padraoNome = s => String(s || '').toUpperCase().replace(/[^A-Z0-9 ]/g, '_');
const pixValor = r => Number(r.valor_custeio_plano_acao || 0) + Number(r.valor_investimento_plano_acao || 0);
const pixImpedido = r => /IMPEDIDO/.test(r.situacao_plano_acao || '');
const pixArea = r => [...new Set(String(r.codigo_descricao_areas_politicas_publicas_plano_acao || '').split(',').map(a => a.split('/')[0].replace(/^\s*\d+-/, '').trim()).filter(Boolean))].slice(0, 2).join(', ');
const semPrefixo = s => String(s || '').replace(/^(?:MUNICIPIO|PREFEITURA MUNICIPAL) DE /, '');
const nomeCidadePix = s => semPrefixo(s).toLowerCase().replace(/(^|\s)(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/ (De|Da|Do|Das|Dos|E) /g, x => x.toLowerCase());
const frase = s => { s = String(s || '').replace(/\s+/g, ' ').trim(); const L = s.replace(/[^A-Za-zÀ-ú]/g, ''); return L && L.replace(/[^A-ZÀ-Ý]/g, '').length / L.length > .6 ? s.charAt(0) + s.slice(1).toLowerCase() : s; };

async function pixDaCidade(uf, nome) {
  const n = padraoNome(semAcento(nome)), campo = 'nome_beneficiario_plano_acao';
  const or = `(${campo}.ilike."MUNICIPIO DE ${n}",${campo}.ilike."PREFEITURA MUNICIPAL DE ${n}",${campo}.ilike."${n}")`;
  const l = await getJSON(`${PIX}/plano_acao_especial?select=${PIX_COLS}&uf_beneficiario_plano_acao=eq.${uf}&or=${encodeURIComponent(or)}&order=ano_plano_acao.desc&limit=3000`, 21600);
  const cnpjs = new Set(l.filter(r => /^(MUNICIPIO|PREFEITURA)/.test(r.nome_beneficiario_plano_acao)).map(r => r.cnpj_beneficiario_plano_acao));
  return cnpjs.size ? l.filter(r => cnpjs.has(r.cnpj_beneficiario_plano_acao)) : l;
}
async function pixDoParlamentar(nome) {
  const l = await getJSON(`${PIX}/plano_acao_especial?select=${PIX_COLS}&nome_parlamentar_emenda_plano_acao=ilike.${encodeURIComponent('*' + padraoNome(nome).trim().replace(/ +/g, '*') + '*')}&order=ano_plano_acao.desc&limit=3000`, 21600);
  const nomes = [...new Set(l.map(r => r.nome_parlamentar_emenda_plano_acao))];
  if (nomes.length <= 1) return l;
  const exato = nomes.filter(n => norm(n) === norm(nome));
  return exato.length ? l.filter(r => exato.includes(r.nome_parlamentar_emenda_plano_acao)) : l;
}
async function pixObjetos(ids) {
  if (!ids.length) return {};
  const l = await getJSON(`${PIX}/executor_especial?select=id_plano_acao,objeto_executor&id_plano_acao=in.(${ids.join(',')})`, 21600).catch(() => []);
  const o = {}; l.forEach(x => { if (x.objeto_executor && !o[x.id_plano_acao]) o[x.id_plano_acao] = frase(x.objeto_executor); }); return o;
}
function resumoPix(l) {
  const ok = l.filter(r => !pixImpedido(r)), imp = l.filter(pixImpedido);
  const soma = a => a.reduce((s, r) => s + pixValor(r), 0);
  const porAno = {}; ok.forEach(r => porAno[r.ano_plano_acao] = (porAno[r.ano_plano_acao] || 0) + pixValor(r));
  const agrupa = campo => { const m = {}; ok.forEach(r => { const k = campo(r); const x = m[k] = m[k] || { nome: k, total: 0, n: 0, anos: new Set(), uf: r.uf_beneficiario_plano_acao }; x.total += pixValor(r); x.n++; x.anos.add(r.ano_plano_acao); }); return Object.values(m).sort((a, b) => b.total - a.total); };
  return { ok, imp, total: soma(ok), totalImp: soma(imp), porAno, agrupa };
}
const anosTxt = s => { const a = [...s].sort(); return a.length > 1 ? `${a[0]} a ${a[a.length - 1]}` : String(a[0] || ''); };
const pixAnos = porAno => { const anos = Object.keys(porAno).sort(); const max = Math.max(...Object.values(porAno), 1);
  return `<div class="pix-anos">${anos.map(a => `<div class="pix-ano"><i style="height:${Math.max(4, Math.round(porAno[a] * 100 / max))}%" title="${esc(money(porAno[a]))}"></i><small>${a}</small><b>${esc(moneyCurto(porAno[a]))}</b></div>`).join('')}</div>`; };
const PIX_EXPLICA = `<details class="explica"><summary>O que é emenda Pix?</summary><p>É um dinheiro do Orçamento federal que deputados e senadores escolhem mandar direto para uma prefeitura ou governo, sem convênio. A cidade pode usar em obras e serviços. O valor mostrado é o que o político <b>indicou</b>; “impedida” quer dizer que a transferência foi barrada e o dinheiro não sai.</p></details>`;

async function chamaBuscar(params) {
  if (!CFG.SUPABASE_URL) throw new Error('sem config');
  const k = CFG.SUPABASE_ANON_KEY;
  const r = await withTimeout(fetch(`${CFG.SUPABASE_URL}/functions/v1/buscar?${params}`, { headers: { apikey: k, Authorization: `Bearer ${k}` } }), 30000);
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}
const contasCache = new Map();
const contasDaCidade = ibge => { if (!contasCache.has(ibge)) contasCache.set(ibge, chamaBuscar(`contas=${ibge}`).catch(e => { contasCache.delete(ibge); throw e; })); return contasCache.get(ibge); };

async function viewDinheiroEscolha(seq) {
  setTitle('Siga o dinheiro');
  const my = localStorage.getItem('oqef:uf');
  const last = my && localStorage.getItem('oqef:city:' + my);
  app.innerHTML = `<div class="wrap section">
    <nav class="crumbs"><a href="#/">Início</a> / <span>Siga o dinheiro</span></nav>
    <div class="pagehero ph-dinheiro">
      <span class="eyebrow">💸 Siga o dinheiro</span>
      <h1>Pra onde vai o dinheiro da sua cidade?</h1>
      <p class="lead">Quanto a prefeitura arrecadou e gastou, se cumpriu o mínimo em saúde e educação, que empresas ganharam contratos e quanto cada deputado e senador mandou em emendas. Tudo com dados oficiais.</p>
    </div>
    ${last ? `<a class="card pad mt cob-banner" href="#/dinheiro/${my}/${last}" style="text-decoration:none"><div><h2>📍 Continuar na sua cidade</h2><p>Ver o dinheiro da última cidade que você abriu.</p></div><span class="btn btn-yellow">Abrir →</span></a>` : ''}
    <div class="card pad mt"><div class="field" style="margin:0"><label for="dUf">Estado</label>
      <select class="input" id="dUf"><option value="">Escolha…</option>${UFS.map(u => `<option value="${u.sigla}" ${u.sigla === my ? 'selected' : ''}>${esc(u.nome)}</option>`).join('')}</select></div>
      <div class="field" style="margin:12px 0 0"><label for="dCity">Cidade</label>
      <input class="input" id="dCity" placeholder="Digite o nome da cidade…" autocomplete="off" list="dCities"><datalist id="dCities"></datalist></div></div>
    <div class="grid g3 mt">
      <div class="card pad"><h3>🏥 Contas da prefeitura</h3><p class="muted" style="margin:0;font-size:14px">Quanto arrecadou, quanto gastou e em quê. A lei manda aplicar no mínimo 15% em saúde e 25% em educação.</p></div>
      <div class="card pad"><h3>💸 Emendas Pix</h3><p class="muted" style="margin:0;font-size:14px">O dinheiro que deputados e senadores mandaram direto para a cidade.</p></div>
      <div class="card pad"><h3>📄 Contratos</h3><p class="muted" style="margin:0;font-size:14px">O que a prefeitura comprou e contratou, de quem e por quanto.</p></div>
    </div>
    <p class="fine">Fontes: Tesouro Nacional (Siconfi), Transferegov e Portal Nacional de Contratações Públicas (PNCP).</p>
  </div>`;
  let cities = [];
  const carrega = async uf => { cities = uf ? await municipios(uf).catch(() => []) : []; if (!stale(seq)) $('#dCities').innerHTML = cities.map(c => `<option value="${esc(c.nome)}">`).join(''); };
  $('#dUf').onchange = e => { $('#dCity').value = ''; carrega(e.target.value); };
  const go = () => { const uf = $('#dUf').value; const c = cities.find(c => norm(c.nome) === norm($('#dCity').value)); if (uf && c) location.hash = `#/dinheiro/${uf}/${c.id}`; };
  $('#dCity').addEventListener('change', go);
  $('#dCity').addEventListener('keydown', e => e.key === 'Enter' && go());
  if (my) carrega(my);
}

// Blocos reaproveitados na página "Siga o dinheiro" e no perfil de prefeito e vereador
function mountContas(el, ibge, cn, seq) {
  contasDaCidade(ibge).then(c => {
    if (stale(seq)) return;
    if (!c || (!c.ano && !(c.areas || []).length)) { el.innerHTML = `<div class="card empty"><div class="big">📭</div><h3>A prefeitura ainda não entregou as contas</h3><p>Toda prefeitura é obrigada a mandar as contas para o Tesouro Nacional. Não achamos as de ${esc(cn)} dos últimos anos.</p></div>`; return; }
    const ind = (t, x, emoji) => x?.pct == null ? '' : `<div class="card stat ${x.pct >= x.min ? 'stat-ok' : 'stat-no'}"><small>${emoji} ${t}</small><b>${x.pct.toLocaleString('pt-BR')}%</b><span>${x.pct >= x.min ? `✅ Cumpriu o mínimo de ${x.min}%` : `❌ Abaixo do mínimo de ${x.min}%`}</span></div>`;
    const tot = c.total_areas || c.areas.reduce((s, a) => s + a.valor, 0);
    const max = Math.max(...c.areas.map(a => a.valor), 1);
    el.innerHTML = `<div class="stats">
        ${c.receita != null ? `<div class="card stat"><small>💰 Arrecadou em ${c.ano}</small><b>${esc(moneyCurto(c.receita))}</b><span>impostos, repasses e outras receitas</span></div>` : ''}
        ${c.despesa != null ? `<div class="card stat"><small>🧾 Gastou em ${c.ano}</small><b>${esc(moneyCurto(c.despesa))}</b><span>${c.receita ? (c.despesa > c.receita ? '⚠️ gastou mais do que arrecadou' : 'dentro do que arrecadou') : ''}</span></div>` : ''}
        ${ind('Saúde', c.saude, '🏥')}${ind('Educação', c.educacao, '🎒')}
      </div>
      ${c.saude?.pct != null || c.educacao?.pct != null ? `<p class="fine">A Constituição manda a prefeitura aplicar pelo menos <b>15% dos impostos em saúde</b> e <b>25% em educação</b>. ${c.fundeb?.pct != null ? `Do Fundeb, ${c.fundeb.pct.toLocaleString('pt-BR')}% foi para pagar professores (mínimo: ${c.fundeb.min}%).` : ''}</p>` : ''}
      ${c.areas.length ? `<div class="card pad mt"><h3>Onde o dinheiro foi gasto em ${c.ano_areas}</h3>
        ${c.areas.slice(0, 10).map(a => `<div class="tipo-row"><span>${esc(a.nome)}</span><b>${esc(moneyCurto(a.valor))} <small class="muted">· ${pctN(a.valor, tot)}%</small></b>${bar(a.valor, max)}</div>`).join('')}</div>` : ''}
      <p class="fine">Fonte: Tesouro Nacional (Siconfi): relatório do 6º bimestre (RREO) e Declaração de Contas Anuais (DCA) de ${esc(c.ano || c.ano_areas)}, enviados pela prefeitura.</p>`;
  }).catch(() => { if (!stale(seq)) el.innerHTML = `<div class="card empty"><div class="big">🔌</div><h3>Não deu pra buscar as contas agora</h3><p>O sistema do Tesouro Nacional não respondeu. Tente de novo daqui a pouco.</p>
    <a class="btn btn-ghost" target="_blank" rel="noopener" href="https://siconfi.tesouro.gov.br/siconfi/pages/public/consulta_finbra/finbra_list.jsf">Ver no site do Tesouro ${ICON.ext}</a></div>`; });

}
function mountPixCidade(el, uf, ibge, cn, seq) {
  pixDaCidade(uf, cn).then(async l => {
    if (stale(seq)) return;
    const r = resumoPix(l);
    if (!l.length) { el.innerHTML = `<div class="card empty"><div class="big">🤷</div><h3>${esc(cn)} não recebeu emendas Pix</h3><p>Nenhum deputado ou senador mandou emenda Pix para a prefeitura desde 2020 (quando esse tipo de emenda começou).</p></div>${PIX_EXPLICA}`; return; }
    const pol = r.agrupa(x => x.nome_parlamentar_emenda_plano_acao);
    const maxP = pol[0]?.total || 1;
    const todas = [...l].sort((a, b) => pixImpedido(a) - pixImpedido(b) || pixValor(b) - pixValor(a));
    el.innerHTML = `<div class="stats">
        <div class="card stat stat-fun"><small>💸 Total indicado</small><b>${esc(moneyCurto(r.total))}</b><span>${fmtN(r.ok.length)} emendas desde ${Math.min(...r.ok.map(x => x.ano_plano_acao)) || '—'}</span></div>
        <div class="card stat"><small>🙋 Políticos que mandaram</small><b>${pol.length}</b><span>deputados e senadores</span></div>
        ${r.imp.length ? `<div class="card stat stat-no"><small>⛔ Impedidas</small><b>${esc(moneyCurto(r.totalImp))}</b><span>${r.imp.length} emendas barradas</span></div>` : ''}
      </div>
      ${Object.keys(r.porAno).length > 1 ? `<div class="card pad mt"><h3>Por ano</h3>${pixAnos(r.porAno)}</div>` : ''}
      <div class="grid g2 mt">
        <div class="card pad"><h3>Quem mandou</h3><div class="rank" id="pixPol">${pol.slice(0, 12).map((p, i) => `<div class="rank-row"><span class="pos">${i + 1}</span><span class="rank-mid"><b>${esc(p.nome)}</b><small>${p.n} emenda${p.n > 1 ? 's' : ''} · ${esc(anosTxt(p.anos))}</small>${bar(p.total, maxP)}<button class="chip gasto-btn" data-pol="${esc(p.nome)}">🔍 Como foi gasto</button></span><span class="rank-v">${esc(moneyCurto(p.total))}</span></div>`).join('')}</div></div>
        <div class="card pad"><h3>As emendas e pra quê</h3><div id="pixTop">${todas.map((x, i) => `<div class="pix-item ${pixImpedido(x) ? 'imp' : ''}" data-id="${x.id_plano_acao}" ${i >= 8 ? 'hidden' : ''}><div class="row" style="justify-content:space-between"><b>${esc(money(pixValor(x)))}${pixImpedido(x) ? ' <span class="badge">⛔ impedida</span>' : ''}</b><small class="muted">${x.ano_plano_acao}</small></div><small>${esc(x.nome_parlamentar_emenda_plano_acao)}${pixArea(x) ? ` · ${esc(pixArea(x))}` : ''}</small><p class="obj muted"></p><button class="chip gasto-btn" data-em="${x.id_plano_acao}">🔍 Como foi gasto</button></div>`).join('')}</div>
          ${todas.length > 8 ? `<button class="btn btn-ghost mt" id="pixTodas">Ver todas as ${todas.length} emendas</button>` : ''}</div>
      </div>${PIX_EXPLICA}
      <p class="fine">Fonte: Transferegov (Ministério da Gestão), transferências especiais. <a target="_blank" rel="noopener" href="https://especiais.transferegov.sistema.gov.br/transferencia-especial/consulta">Consultar no site oficial ${ICON.ext}</a></p>`;
    $('#pixPol').onclick = e => { const b = e.target.closest('[data-pol]'); if (b) abrirComoGastou({ politico: b.dataset.pol, cidade: cn, uf, ibge, rows: l.filter(x => x.nome_parlamentar_emenda_plano_acao === b.dataset.pol) }); };
    $('#pixTop').onclick = e => { const b = e.target.closest('[data-em]'); if (!b) return; const x = l.find(y => String(y.id_plano_acao) === b.dataset.em); if (x) abrirComoGastou({ politico: x.nome_parlamentar_emenda_plano_acao, cidade: cn, uf, ibge, rows: [x] }); };
    const poeObjetos = async lista => {
      const obj = {}; for (let i = 0; i < lista.length; i += 40) Object.assign(obj, await pixObjetos(lista.slice(i, i + 40).map(x => x.id_plano_acao)));
      if (stale(seq)) return;
      $$('#pixTop .pix-item').forEach(d => { const t = obj[d.dataset.id]; if (t) $('.obj', d).textContent = '🎯 ' + (t.length > 160 ? t.slice(0, 157) + '…' : t); });
    };
    const mais = $('#pixTodas');
    if (mais) mais.onclick = () => { $$('#pixTop .pix-item[hidden]').forEach(d => d.hidden = false); mais.remove(); poeObjetos(todas.slice(8)); };
    await poeObjetos(todas.slice(0, 8));
  }).catch(() => { if (!stale(seq)) el.innerHTML = errorBox(); });

}

async function viewDinheiro(seq, uf, ibge) {
  const u = UF[uf]; if (!u) { location.hash = '#/dinheiro'; return; }
  localStorage.setItem('oqef:uf', uf); localStorage.setItem('oqef:city:' + uf, ibge);
  app.innerHTML = `<div class="wrap section"><div class="sk" style="height:260px;border-radius:18px"></div></div>`;
  const cidade = (await municipios(uf).catch(() => [])).find(c => String(c.id) === String(ibge));
  if (stale(seq)) return;
  if (!cidade) { location.hash = '#/dinheiro'; return; }
  const cn = cidade.nome;
  setTitle(`Siga o dinheiro de ${cn} - ${uf}`);
  const sk = h => `<div class="sk" style="height:${h}px;border-radius:18px"></div>`;
  app.innerHTML = `<div class="wrap section">
    <nav class="crumbs"><a href="#/">Início</a> / <a href="#/dinheiro">Siga o dinheiro</a> / <span>${esc(cn)}</span></nav>
    <div class="pagehero ph-dinheiro"><span class="eyebrow">💸 Siga o dinheiro · ${esc(uf)}</span><h1>Pra onde vai o dinheiro de ${esc(cn)}</h1>
      <div class="row" style="margin-top:12px"><a class="chip" href="#/uf/${uf}/cidade/${ibge}">🏛️ Prefeito e vereadores</a><a class="chip" href="#/diario/${uf}/${ibge}">📰 Diário oficial</a><button class="chip" id="dShare">${ICON.share} Compartilhar</button></div></div>
    <div class="row mt dn-nav"><a class="chip" href="#dn-contas">🏥 Contas</a><a class="chip" href="#dn-pix">💸 Emendas Pix</a><a class="chip" href="#dn-cont">📄 Contratos</a></div>
    <section id="dn-contas" class="mt"><div class="sec-h"><div><h2>🏥 Contas da prefeitura</h2><p>Quanto entrou, quanto saiu e onde foi gasto.</p></div></div><div id="dContas">${sk(220)}</div></section>
    <section id="dn-pix" class="mt"><div class="sec-h"><div><h2>💸 Emendas Pix que a cidade recebeu</h2><p>Dinheiro que deputados e senadores mandaram direto para a prefeitura.</p></div></div><div id="dPix">${sk(220)}</div></section>
    <section id="dn-cont" class="mt"><div class="sec-h"><div><h2>📄 Contratos da prefeitura</h2><p>O que a prefeitura comprou e contratou, de quem e por quanto.</p></div></div>
      <div class="card pad"><div class="row" style="justify-content:space-between;gap:10px">
        <div class="row" id="cOrd"><button class="chip on" data-o="-data">🕒 Mais recentes</button><button class="chip" data-o="-valor_global">💰 Maiores valores</button></div>
        <form id="cBusca" class="row" style="flex:1;min-width:220px;justify-content:flex-end"><input class="input" id="cQ" placeholder="Buscar: merenda, asfalto, ônibus…" style="max-width:280px;padding:9px 12px"><button class="btn btn-dark" style="padding:9px 14px">Buscar</button></form></div>
        <div id="dCont" class="mt">${sk(200)}</div></div></section>
    <p class="fine">Fontes oficiais: Tesouro Nacional (Siconfi), Transferegov (emendas Pix) e Portal Nacional de Contratações Públicas (PNCP). Os números são os que a própria prefeitura e o governo federal declararam. Mostrar um gasto ou contrato não quer dizer que haja algo errado: é informação pública para você acompanhar.</p>
  </div>`;
  $('.dn-nav').onclick = e => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); $(a.getAttribute('href'))?.scrollIntoView({ behavior: 'smooth' }); };
  $('#dShare').onclick = () => openShare(`#/dinheiro/${uf}/${ibge}`, `Siga o dinheiro de ${cn}`, `💸 Você sabe pra onde vai o dinheiro de ${cn}?`,
    { resumo: 'Contas da prefeitura, emendas Pix e contratos, com dados oficiais.', card: { kicker: `Siga o dinheiro · ${cn}-${uf}`, title: `Pra onde vai o dinheiro de ${cn}`, body: 'Saúde, educação, emendas e contratos da prefeitura com dados oficiais.', foot: '💸 Dinheiro público é dinheiro seu' } });

  // ---- 1) Contas (Siconfi) e 2) Emendas Pix (Transferegov) ----
  mountContas($('#dContas'), ibge, cn, seq);
  mountPixCidade($('#dPix'), uf, ibge, cn, seq);

  // ---- 3) Contratos (PNCP) ----
  let ordem = '-data', q = '', pagina = 1;
  const contrato = c => `<a class="cont-item" href="https://pncp.gov.br/app${esc(c.item_url || '')}" target="_blank" rel="noopener">
      <div class="row" style="justify-content:space-between;align-items:flex-start;gap:10px"><b>${esc(frase(c.description || c.title).slice(0, 180))}${(c.description || '').length > 180 ? '…' : ''}</b><span class="rank-v">${c.valor_global != null ? esc(money(c.valor_global)) : '—'}</span></div>
      <small>🏢 ${c.fornecedor_tipo_pessoa === 'PF' ? 'Pessoa física' : esc(c.fornecedor_nome || 'Fornecedor não informado')} · ${esc(fmtDate(c.data_assinatura))}${c.unidade_nome ? ` · ${esc(frase(c.unidade_nome))}` : ''}</small>
      ${c.possui_emenda_parlamentar ? '<span class="badge yellow">💸 Pago com emenda parlamentar</span>' : ''}</a>`;
  const carregaCont = async (mais = false) => {
    const el = $('#dCont');
    if (!mais) { pagina = 1; el.innerHTML = sk(200); }
    try {
      const d = await getJSON(`${PNCP_BUSCA}?tipos_documento=contrato&ordenacao=${ordem}&pagina=${pagina}&tam_pagina=10&status=todos&municipios=${ibge}&esferas=M${q ? `&q=${encodeURIComponent(q)}` : ''}`, 3600);
      if (stale(seq)) return;
      const it = d.items || [];
      const html = it.map(contrato).join('');
      if (!mais) el.innerHTML = it.length ? `<small class="muted">${fmtN(d.total)} contratos${q ? ` com “${esc(q)}”` : ''} publicados pela prefeitura e órgãos da cidade</small><div id="cLista">${html}</div>${d.total > 10 ? '<button class="btn btn-ghost mt" id="cMais">Ver mais</button>' : ''}`
        : `<div class="empty"><div class="big">📄</div><h3>${q ? `Nenhum contrato com “${esc(q)}”` : 'Nenhum contrato publicado'}</h3><p>${q ? 'Tente outra palavra.' : `A prefeitura de ${esc(cn)} ainda não publicou contratos no Portal Nacional de Contratações Públicas.`}</p></div>`;
      else { $('#cLista').insertAdjacentHTML('beforeend', html); if (pagina * 10 >= d.total || !it.length) $('#cMais')?.remove(); }
      const b = $('#cMais'); if (b) b.onclick = () => { pagina++; b.disabled = true; carregaCont(true).finally(() => { if ($('#cMais')) $('#cMais').disabled = false; }); };
    } catch { if (!stale(seq) && !mais) el.innerHTML = errorBox(); }
  };
  $('#cOrd').onclick = e => { const b = e.target.closest('[data-o]'); if (!b) return; $$('#cOrd .chip').forEach(x => x.classList.toggle('on', x === b)); ordem = b.dataset.o; carregaCont(); };
  $('#cBusca').onsubmit = e => { e.preventDefault(); q = $('#cQ').value.trim(); carregaCont(); };
  carregaCont();
}

// ---------- "Como foi gasto": detalhes das emendas de um político numa cidade ----------
const SIT_PT = { APROVADO: '✅ Plano de trabalho aprovado', CONCLUIDO_NT_TCU: '🏁 Plano de trabalho concluído', EM_ANALISE: '⏳ Plano de trabalho em análise', EM_ELABORACAO: '📝 Prefeitura ainda escrevendo o plano', REPROVADO: '❌ Plano de trabalho reprovado', IMPEDIDO: '⛔ Impedido' };
const sitPT = s => SIT_PT[s] || (s ? '📋 ' + frase(String(s).replace(/_/g, ' ')) : '');
async function pixDetalhes(ids) {
  const inn = `in.(${ids.join(',')})`;
  const [ex, pt, rg, emp] = await Promise.all([
    getJSON(`${PIX}/executor_especial?select=id_plano_acao,id_executor,nome_executor,objeto_executor&id_plano_acao=${inn}`, 21600).catch(() => []),
    getJSON(`${PIX}/plano_trabalho_especial?select=id_plano_acao,situacao_plano_trabalho,data_fim_execucao_plano_trabalho&id_plano_acao=${inn}`, 21600).catch(() => []),
    getJSON(`${PIX}/relatorio_gestao_novo_especial?select=id_plano_acao,data_e_hora_relatorio_gestao_novo,tipo_relatorio_gestao_novo,valor_executado_relatorio_gestao_novo,valor_pendente_relatorio_gestao_novo&id_plano_acao=${inn}&order=data_e_hora_relatorio_gestao_novo.desc`, 21600).catch(() => []),
    getJSON(`${PIX}/empenho_especial?select=id_plano_acao,valor_empenho,descricao_tipo_documento_empenho&id_plano_acao=${inn}`, 21600).catch(() => [])
  ]);
  const exIds = ex.map(e => e.id_executor);
  const metas = exIds.length ? await getJSON(`${PIX}/meta_especial?select=id_executor,sequencial_meta,desc_meta,vl_custeio_emenda_especial_meta,vl_investimento_emenda_especial_meta&id_executor=in.(${exIds.join(',')})&order=sequencial_meta`, 21600).catch(() => []) : [];
  return { ex, pt, rg, emp, metas };
}
// Palavras que dizem O QUE foi comprado (tira "aquisição", "empresa especializada", "visando atender" etc.)
const GEN_META = new Set('aquisicao aquisicoes adquirir contratacao contratar contratado empresa empresas especializada especializado eventual eventuais registro precos preco servico servicos visando atender atendimento necessidades necessidade secretaria secretarias municipal municipais municipio municipios prefeitura destinado destinada destinados destinadas sera serao conforme demais demandas suprir fornecimento fornecer prestacao execucao realizacao objeto presente instrumento meta metas recurso recursos emenda parlamentar implementacao fortalecimento valorizacao material materiais outros outras geral gerais diversos diversas tipo tipos atraves visa pregao presencial eletronico licitacao processo numero acordo termo referencia publico publica publicos publicas melhoria melhorias manutencao apoio custeio investimento'.split(' '));
function chavesMeta(t, cidade) {
  const c = norm(cidade);
  return [...new Set(norm(t).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 3 && !/^\d+$/.test(w) && !GEN_META.has(w) && !STOP_CHECA.has(w) && !c.includes(w)))].slice(0, 3);
}
async function empresasDasMetas(ibge, textos, cidade, desdeAno) {
  const buscas = [], vistas = new Set();
  for (const t of textos) { const k = chavesMeta(t, cidade); if (!k.length) continue; const q = k.slice(0, 2).join(' '); if (!vistas.has(q)) { vistas.add(q); buscas.push(k); } if (buscas.length >= 8) break; }
  const url = q => `${PNCP_BUSCA}?tipos_documento=contrato&ordenacao=-data&pagina=1&tam_pagina=20&status=todos&municipios=${ibge}&esferas=M&q=${encodeURIComponent(q)}`;
  const res = await Promise.all(buscas.map(async k => {
    let d = await getJSON(url(k.slice(0, 2).join(' ')), 3600).catch(() => ({}));
    if (!(d.items || []).length && k.length > 1) d = await getJSON(url(k[0]), 3600).catch(() => ({}));
    const stems = k.map(w => w.slice(0, 5));
    return (d.items || []).filter(i => stems.some(s => norm(i.description).includes(s)));   // a palavra tem que estar no objeto do contrato, não só no nome da empresa
  }));
  const marcados = await getJSON(`${PNCP_BUSCA}?tipos_documento=contrato&ordenacao=-data&pagina=1&tam_pagina=50&status=todos&municipios=${ibge}&esferas=M&possui_emenda_parlamentar=true`, 3600).then(d => d.items || []).catch(() => []);
  const corte = `${desdeAno - 1}-01-01`;
  const todos = new Map();
  for (const i of [...marcados, ...res.flat()]) if (!todos.has(i.numero_controle_pncp) && (i.data_assinatura || '') >= corte) todos.set(i.numero_controle_pncp, i);
  const emp = {};
  for (const i of todos.values()) {
    const k = i.fornecedor_ni || i.fornecedor_nome || '?';
    const e = emp[k] = emp[k] || { nome: i.fornecedor_tipo_pessoa === 'PF' ? 'Pessoa física' : (i.fornecedor_nome || 'Fornecedor não informado'), total: 0, contratos: [], emenda: false };
    e.total += Number(i.valor_global || 0); e.contratos.push(i); if (i.possui_emenda_parlamentar) e.emenda = true;
  }
  return Object.values(emp).sort((a, b) => (b.emenda - a.emenda) || (b.total - a.total));
}
async function abrirComoGastou({ politico, cidade, uf, ibge, rows }) {
  const total = rows.filter(r => !pixImpedido(r)).reduce((s, r) => s + pixValor(r), 0);
  const sheet = openModal(`<div class="sheet-h"><h3>🔍 Como foi gasto</h3><button class="x" aria-label="Fechar">×</button></div>
    <div class="sheet-b gasto-b"><p class="gasto-topo"><b>${esc(politico)}</b> → <b>${esc(cidade)}</b> ${esc(uf)}<br><span class="bigmoney" style="font-size:30px">${esc(money(total))}</span> <small class="muted">em ${rows.length} emenda${rows.length > 1 ? 's' : ''} Pix</small></p>
    <div id="gCorpo" class="buscando-box"><img class="logo-gira" src="assets/img/icon.svg" alt="" width="70" height="70"><h3>Seguindo o dinheiro…</h3><p class="muted">Buscando o plano da prefeitura, as metas e os contratos</p></div></div>`, 'sheet-gasto');
  try {
    const ids = rows.map(r => r.id_plano_acao);
    const d = await pixDetalhes(ids);
    const textos = [];
    const blocos = [...rows].sort((a, b) => b.ano_plano_acao - a.ano_plano_acao || pixValor(b) - pixValor(a)).map(r => {
      const exs = d.ex.filter(e => e.id_plano_acao === r.id_plano_acao);
      const metas = d.metas.filter(m => exs.some(e => e.id_executor === m.id_executor));
      const pt = d.pt.find(x => x.id_plano_acao === r.id_plano_acao);
      const rg = d.rg.find(x => x.id_plano_acao === r.id_plano_acao);
      const empenhado = d.emp.filter(x => x.id_plano_acao === r.id_plano_acao).reduce((s, x) => s + (/anula/i.test(x.descricao_tipo_documento_empenho || '') ? -1 : 1) * Number(x.valor_empenho || 0), 0);
      const objeto = exs.map(e => e.objeto_executor).filter(Boolean)[0];
      metas.forEach(m => textos.push(m.desc_meta)); if (!metas.length && objeto) textos.push(objeto);
      const exe = rg ? Number(rg.valor_executado_relatorio_gestao_novo || 0) : null, pend = rg ? Number(rg.valor_pendente_relatorio_gestao_novo || 0) : 0;
      return `<div class="gasto-em ${pixImpedido(r) ? 'imp' : ''}">
        <div class="row" style="justify-content:space-between"><b>${esc(money(pixValor(r)))}</b><span class="badge">${r.ano_plano_acao}</span></div>
        ${pixImpedido(r) ? '<div class="alert">⛔ Emenda impedida: esse dinheiro foi barrado e não sai.</div>' : ''}
        ${objeto ? `<p><b>🎯 Pra quê:</b> ${esc(frase(objeto))}</p>` : '<p class="muted">A prefeitura ainda não informou pra que vai usar.</p>'}
        ${metas.length ? `<div class="gasto-metas">${metas.map(m => `<div class="gasto-meta"><span>${esc(frase(m.desc_meta || '').slice(0, 220))}</span><b>${esc(moneyCurto(Number(m.vl_custeio_emenda_especial_meta || 0) + Number(m.vl_investimento_emenda_especial_meta || 0)))}</b></div>`).join('')}</div>` : ''}
        <div class="row gasto-sit">${pt ? `<span class="badge">${esc(sitPT(pt.situacao_plano_trabalho))}${pt.data_fim_execucao_plano_trabalho ? ` · prazo até ${esc(fmtDate(pt.data_fim_execucao_plano_trabalho.slice(0, 10)))}` : ''}</span>` : ''}
          ${empenhado > 0 ? `<span class="badge">🏦 Governo federal reservou ${esc(moneyCurto(empenhado))}</span>` : ''}</div>
        ${rg ? `<div class="gasto-exe"><small>📊 Prestação de contas da prefeitura (${esc(fmtDate(rg.data_e_hora_relatorio_gestao_novo))}): <b>${esc(moneyCurto(exe))} já usados</b>${pend ? `, faltam ${esc(moneyCurto(pend))}` : ''}</small>${bar(exe, exe + pend || 1)}</div>`
          : (!pixImpedido(r) ? '<small class="muted">📊 A prefeitura ainda não prestou contas de quanto já usou.</small>' : '')}
      </div>`;
    });
    $('#gCorpo', sheet).className = '';
    $('#gCorpo', sheet).innerHTML = `<h4>📋 O que a prefeitura disse que ia fazer</h4>${blocos.join('')}
      <h4 class="mt">🏢 Empresas contratadas pela prefeitura pra essas coisas</h4><div id="gEmp"><div class="sk" style="height:120px;border-radius:14px"></div></div>
      <p class="fine">Fonte: Transferegov (plano de ação, metas e relatório de gestão) e PNCP (contratos). <a target="_blank" rel="noopener" href="https://especiais.transferegov.sistema.gov.br/transferencia-especial/consulta">Conferir no site oficial ${ICON.ext}</a></p>`;
    if (!ibge) { $('#gEmp', sheet).innerHTML = '<p class="muted">Para governos estaduais ainda não conseguimos ligar os contratos.</p>'; return; }
    const desde = Math.min(...rows.map(r => r.ano_plano_acao));
    const emp = await empresasDasMetas(ibge, textos, cidade, desde);
    if (!sheet.isConnected) return;
    $('#gEmp', sheet).innerHTML = emp.length ? `<div class="alert" style="margin-bottom:10px">⚠️ O governo <b>não informa qual empresa recebeu o dinheiro de cada emenda</b>. Aqui estão os contratos da prefeitura de ${esc(cidade)} desde ${desde - 1} sobre as mesmas coisas das metas acima${emp.some(e => e.emenda) ? ', e os que a própria prefeitura marcou como pagos com emenda (💸)' : ''}. A ligação é provável, não garantida.</div>
      ${emp.slice(0, 12).map(e => `<details class="gasto-empresa"><summary><span><b>${e.emenda ? '💸 ' : '🏢 '}${esc(e.nome)}</b><small>${e.contratos.length} contrato${e.contratos.length > 1 ? 's' : ''}</small></span><b>${esc(moneyCurto(e.total))}</b></summary>
        ${e.contratos.map(c => `<a class="cont-item" href="https://pncp.gov.br/app${esc(c.item_url || '')}" target="_blank" rel="noopener"><b>${esc(frase(c.description || c.title).slice(0, 160))}${(c.description || '').length > 160 ? '…' : ''}</b><small>${esc(money(c.valor_global || 0))} · ${esc(fmtDate(c.data_assinatura))}${c.possui_emenda_parlamentar ? ' · 💸 marcado como pago com emenda' : ''} ${ICON.ext}</small></a>`).join('')}</details>`).join('')}`
      : `<p class="muted">Não achamos contratos da prefeitura de ${esc(cidade)} sobre essas coisas no Portal Nacional de Contratações. Muitas prefeituras ainda não publicam tudo lá.</p>
        <a class="chip" href="#/dinheiro/${uf}/${ibge}" onclick="document.querySelector('.sheet .x')?.click()">Ver todos os contratos da cidade →</a>`;
  } catch { if (sheet.isConnected) $('#gCorpo', sheet).innerHTML = errorBox(); }
}

// Aba "Dinheiro da cidade" no perfil de prefeito, vice e vereador
async function mountDinheiroLocal(el, p, seq) {
  const uf = p.uf, ibge = String(p.municipioId);
  el.innerHTML = `<div class="sk" style="height:260px;border-radius:18px"></div>`;
  const cn = (await municipios(uf).catch(() => [])).find(c => String(c.id) === ibge)?.nome || p.municipio;
  if (stale(seq)) return;
  const prefeito = /PREFEITO/.test(p.cargoTSE);
  el.innerHTML = `<div class="card pad dinheiro-local"><p style="margin:0">${prefeito
      ? `💸 Como prefeito${/VICE/.test(p.cargoTSE) ? ' (vice)' : ''}, ${esc(p.nome)} ${/VICE/.test(p.cargoTSE) ? 'faz parte da gestão que cuida' : 'é responsável por cuidar'} do dinheiro de <b>${esc(cn)}</b>. Veja o que entrou, o que foi gasto e com quem.`
      : `💸 O vereador tem o dever de <b>fiscalizar a prefeitura</b> de ${esc(cn)}. Veja o dinheiro que a cidade recebeu e como foi gasto, e cobre ${esc(p.nome)}.`}</p>
      <a class="chip" style="margin-top:10px" href="#/dinheiro/${uf}/${ibge}">Ver tudo, com os contratos da prefeitura →</a></div>
    <h3 class="mt">🏥 Contas da prefeitura</h3><div id="dContas"><div class="sk" style="height:200px;border-radius:18px"></div></div>
    <h3 class="mt">💸 Emendas Pix que a cidade recebeu</h3><p class="muted" style="margin:-4px 0 10px;font-size:14px">Toque em <b>🔍 Como foi gasto</b> pra ver o que a prefeitura fez com cada emenda e quais empresas contratou.</p>
    <div id="dPix"><div class="sk" style="height:220px;border-radius:18px"></div></div>`;
  mountContas($('#dContas', el), ibge, cn, seq);
  mountPixCidade($('#dPix', el), uf, ibge, cn, seq);
}

// Aba "Emendas Pix" no perfil de deputados e senadores
async function mountPixParl(el, p, seq) {
  el.innerHTML = `<div class="sk" style="height:260px;border-radius:18px"></div>`;
  try {
    const l = await pixDoParlamentar(p.nome);
    if (stale(seq)) return;
    const r = resumoPix(l);
    if (!l.length) { el.innerHTML = `<div class="card empty"><div class="big">💸</div><h3>Nenhuma emenda Pix encontrada</h3><p>Não achamos emendas Pix (transferências especiais) indicadas por ${esc(p.nome)} desde 2020.</p></div>${PIX_EXPLICA}`; return; }
    const cid = r.agrupa(x => x.cnpj_beneficiario_plano_acao || `${x.nome_beneficiario_plano_acao}|${x.uf_beneficiario_plano_acao}`);
    const doLugar = c => l.filter(x => (x.cnpj_beneficiario_plano_acao || `${x.nome_beneficiario_plano_acao}|${x.uf_beneficiario_plano_acao}`) === c.nome);
    const nomeDe = c => { const x = doLugar(c); return (x.find(y => /^(MUNICIPIO|PREFEITURA)/.test(y.nome_beneficiario_plano_acao)) || x[0]).nome_beneficiario_plano_acao; };
    const maxC = cid[0]?.total || 1;
    el.innerHTML = `<div class="card pad">
      <small class="muted">Emendas Pix indicadas por ${esc(p.nome)}</small>
      <div class="bigmoney">${esc(money(r.total))}</div>
      <p class="muted" style="margin:0 0 10px;font-size:14px">${fmtN(r.ok.length)} emendas para ${cid.length} ${cid.length > 1 ? 'lugares' : 'lugar'}${r.imp.length ? ` · ⛔ ${r.imp.length} impedidas (${esc(moneyCurto(r.totalImp))})` : ''}</p>
      ${Object.keys(r.porAno).length > 1 ? pixAnos(r.porAno) : ''}
      <h3 class="mt">Pra onde foi</h3><p class="muted" style="margin:-4px 0 6px;font-size:14px">Toque em <b>🔍 Como foi gasto</b> pra ver o que a prefeitura fez com o dinheiro e quais empresas contratou.</p>
      <div class="rank" id="pixCid">${cid.slice(0, 30).map((c, i) => { const nome = nomeDe(c);
        return `<div class="rank-row" data-i="${i}" data-n="${esc(semAcento(semPrefixo(nome)))}" data-uf="${esc(c.uf)}"><span class="pos">${i + 1}</span><span class="rank-mid"><b><span class="cn">${esc(nomeCidadePix(nome))}</span> <small class="muted" style="display:inline">${esc(c.uf)}</small></b><small>${c.n} emenda${c.n > 1 ? 's' : ''} · ${esc(anosTxt(c.anos))}</small>${bar(c.total, maxC)}<span class="row" style="gap:6px;margin-top:8px"><button class="chip gasto-btn" data-g="${i}">🔍 Como foi gasto</button></span></span><span class="rank-v">${esc(moneyCurto(c.total))}</span></div>`; }).join('')}</div>
      ${cid.length > 30 ? `<p class="fine">E mais ${cid.length - 30} lugares.</p>` : ''}
      ${PIX_EXPLICA}
      <p class="fine">Fonte: Transferegov (transferências especiais). O valor é o indicado pelo parlamentar.</p></div>`;
    const ibgeDe = {};
    $('#pixCid').onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; const c = cid[+b.dataset.g]; const row = b.closest('.rank-row');
      abrirComoGastou({ politico: p.nome, cidade: $('.cn', row).textContent, uf: c.uf, ibge: ibgeDe[b.dataset.g] || null, rows: l.filter(x => doLugar(c).includes(x)) }); };
    // acha o código IBGE de cada cidade (para os contratos e o link "Siga o dinheiro")
    const ufs = [...new Set(cid.slice(0, 30).map(c => c.uf))].filter(x => UF[x]);
    for (const cuf of ufs) {
      const lista = await municipios(cuf).catch(() => []);
      if (stale(seq)) return;
      $$(`#pixCid .rank-row[data-uf="${cuf}"]`).forEach(row => {
        const m = lista.find(c => semAcento(c.nome) === row.dataset.n);
        if (!m) return;
        ibgeDe[row.dataset.i] = m.id;
        $('.cn', row).textContent = m.nome;
        $('.row', row).insertAdjacentHTML('beforeend', `<a class="chip" href="#/dinheiro/${cuf}/${m.id}">💸 Dinheiro da cidade</a>`);
      });
    }
  } catch { if (!stale(seq)) el.innerHTML = errorBox(); }
}

// ---------- Emendas dos deputados estaduais (só estados que publicam dados abertos) ----------
// Os arquivos são gerados toda semana pelo scripts/gerar_emendas_estaduais.py a partir dos portais oficiais.
const EMEST = {
  MG: { fonte: 'Portal de Dados Abertos de Minas Gerais (emendas estaduais e execução)', url: 'https://dados.mg.gov.br/dataset/portal_emendas_estaduais' },
  ES: { fonte: 'Portal de Dados Abertos do Espírito Santo (emendas parlamentares do Estado)', url: 'https://dados.es.gov.br/dataset/portal-da-transparencia-emendas-parlamentares-do-estado' },
  PE: { fonte: 'Portal de Dados Abertos de Pernambuco (emendas parlamentares estaduais)', url: 'https://dados.pe.gov.br/dataset/emendasparlamentaresestaduais', nota: 'Pernambuco só informa o nome do deputado nas emendas do ano atual.' }
};
const ABREV_NOME = { dr: 'doutor', dra: 'doutora', del: 'delegado', dela: 'delegada', cel: 'coronel', prof: 'professor', profa: 'professora', sgt: 'sargento', cap: 'capitao', ten: 'tenente', pr: 'pastor' };
const tokensNome = s => norm(s).replace(/\(.*?\)/g, ' ').replace(/^dep\.?\s+/, '').split(/[^a-z0-9]+/).filter(w => w && !['de', 'da', 'do', 'dos', 'das', 'e'].includes(w)).map(w => ABREV_NOME[w] || w);
function acharAutorEmenda(autores, p) {
  const lista = Object.values(autores);
  const igual = (a, b) => a.length === b.length && a.every((w, i) => w === b[i]);
  const contem = (grande, peq) => peq.length && peq.every(w => grande.includes(w));
  const n = tokensNome(p.nome), f = tokensNome(p.nomeCompleto || '');
  const unico = l => l.length === 1 ? l[0] : null;
  return unico(lista.filter(a => igual(tokensNome(a.nome), n)))
    || unico(lista.filter(a => f.length && igual(tokensNome(a.nome), f)))
    || unico(lista.filter(a => contem(f, tokensNome(a.nome))))
    || unico(lista.filter(a => n.length && contem(tokensNome(a.nome), n)))
    || unico(lista.filter(a => tokensNome(a.nome).length > 1 && contem(n, tokensNome(a.nome))));
}
const PUBLICO_RE = /^(MUNICIPIO|MUNICÍPIO|PREFEITURA|PM |FUNDO|FMS|CX\.? ?ESC|CAIXA ESC|ESTADO D|SECRETARIA|CONSORCIO|CONSÓRCIO)/i;
const emestStatus = e => e.p > 0 && e.p >= (e.e || e.v) * 0.99 ? ['✅', 'Pago'] : e.p > 0 ? ['💸', 'Pago em parte'] : e.e > 0 ? ['🏦', 'Reservado (empenhado)'] : ['📝', 'Só indicado'];
function abrirComoGastouEstadual(e, p, uf, ibge) {
  const [ico, st] = emestStatus(e);
  const base = Math.max(e.v, e.e, e.p, 1);
  const linha = (rot, v) => `<div class="gasto-meta"><span>${rot}</span><b>${esc(money(v))}</b></div>${bar(v, base)}`;
  const praPrefeitura = e.cr.some(c => /^(MUNICIPIO|MUNICÍPIO|PREFEITURA|PM |FUNDO MUNICIPAL|FMS)/i.test(c.n)) || /munic/i.test(e.bt);
  openModal(`<div class="sheet-h"><h3>🔍 Como foi gasto</h3><button class="x" aria-label="Fechar">×</button></div>
    <div class="sheet-b gasto-b">
      <p class="gasto-topo"><b>${esc(p.nome)}</b> → <b>${esc(e.c || 'Estado')}</b> ${esc(uf)}<br><span class="bigmoney" style="font-size:30px">${esc(money(e.v || e.e))}</span> <small class="muted">emenda ${esc(e.id)} · ${e.a}</small></p>
      <div class="gasto-em">
        ${e.o ? `<p><b>🎯 Pra quê:</b> ${esc(frase(e.o))}</p>` : ''}
        ${e.b ? `<p><b>🏛️ Quem ia receber:</b> ${esc(e.b)}${e.bt ? ` <small class="muted">(${esc(e.bt.toLowerCase())})</small>` : ''}</p>` : ''}
        <div class="row gasto-sit"><span class="badge">${ico} ${st}</span>${e.ar ? `<span class="badge">${esc(e.ar)}</span>` : ''}${e.t ? `<span class="badge">${esc(frase(e.t))}</span>` : ''}${e.st && e.st.toLowerCase() !== st.toLowerCase() ? `<span class="badge">📋 Situação: ${esc(e.st.toLowerCase())}</span>` : ''}</div>
      </div>
      <h4 class="mt">💰 O caminho do dinheiro</h4>
      <div class="gasto-em">${linha('📝 Indicado pelo deputado', e.v)}${linha('🏦 Reservado pelo governo (empenhado)', e.e)}${linha('✅ Pago de verdade', e.p)}</div>
      <h4 class="mt">🏢 Quem recebeu o dinheiro</h4>
      ${e.cr.length ? `${e.cc > 1 ? `<div class="alert" style="margin-bottom:10px">⚠️ Esse pagamento foi feito num instrumento que junta <b>${e.cc} emendas</b>. Os valores abaixo são do conjunto, não só desta.</div>` : ''}
        ${e.cr.map(c => `<div class="gasto-empresa"><summary style="cursor:default"><span><b>${PUBLICO_RE.test(c.n) ? '🏛️' : '🏢'} ${esc(c.n)}</b><small>${c.d ? `CNPJ ${esc(c.d.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5'))} · ` : ''}reservado ${esc(moneyCurto(c.e))}</small></span><b>${esc(moneyCurto(c.p))} <small class="muted" style="display:block;font-weight:400">pago</small></b></summary></div>`).join('')}`
        : `<p class="muted">O governo do estado ainda não registrou pagamento ligado a essa emenda.</p>`}
      ${praPrefeitura && ibge ? `<div class="alert mt">🏛️ Quando o dinheiro vai para a <b>prefeitura</b>, é ela quem contrata as empresas. <a href="#/dinheiro/${uf}/${ibge}" onclick="document.querySelector('.sheet .x')?.click()">Ver os contratos da prefeitura de ${esc(e.c)} →</a></div>` : ''}
      <p class="fine">Fonte: ${esc(EMEST[uf].fonte)}. <a target="_blank" rel="noopener" href="${esc(EMEST[uf].url)}">Conferir no site oficial ${ICON.ext}</a> Mostrar um pagamento não quer dizer que haja algo errado.</p>
    </div>`, 'sheet-gasto');
}
async function mountEmendasEstaduais(el, p, seq) {
  const uf = p.uf, cfg = EMEST[uf], nomeUF = UF[uf]?.nome || uf;
  if (!cfg) {
    el.innerHTML = `<div class="card empty"><div class="big">💸</div><h3>Ainda não temos as emendas de ${esc(nomeUF)}</h3>
      <p>Não achamos as emendas dos deputados estaduais de ${esc(nomeUF)} em dados abertos que a gente consiga ler automaticamente. Por enquanto mostramos <b>Minas Gerais, Espírito Santo e Pernambuco</b>, que publicam quem indicou, pra onde foi e quem recebeu.</p>
      <p>Você pode procurar no Portal da Transparência do estado e cobrar que publiquem em dados abertos.</p>
      <a class="btn btn-ghost" target="_blank" rel="noopener" href="https://www.google.com/search?q=${encodeURIComponent(`emendas parlamentares estaduais ${nomeUF} portal da transparência`)}">Procurar o portal de ${esc(nomeUF)} ${ICON.ext}</a></div>`;
    return;
  }
  el.innerHTML = `<div class="sk" style="height:260px;border-radius:18px"></div>`;
  try {
    const ix = await getJSON(`dados/emendas/${uf}/index.json`, 21600);
    if (stale(seq)) return;
    const aut = acharAutorEmenda(ix.autores, p);
    if (!aut) { el.innerHTML = `<div class="card empty"><div class="big">💸</div><h3>Nenhuma emenda encontrada</h3><p>Não achamos emendas indicadas por ${esc(p.nome)} nos dados de ${esc(nomeUF)} (${esc(ix.anos.join(', '))}). Quem acabou de ser eleito só começa a indicar emendas depois da posse.</p><a class="chip" target="_blank" rel="noopener" href="${esc(cfg.url)}">Ver a fonte oficial ${ICON.ext}</a></div>`; return; }
    const d = await getJSON(`dados/emendas/${uf}/${aut.arq}.json`, 21600);
    if (stale(seq)) return;
    const l = d.emendas;
    const total = l.reduce((s, e) => s + (e.v || e.e), 0), pago = l.reduce((s, e) => s + e.p, 0);
    const porAno = {}; l.forEach(e => porAno[e.a] = (porAno[e.a] || 0) + (e.v || e.e));
    const muns = await municipios(uf).catch(() => []);
    const ibgeDe = e => { const c = String(e.ibge || ''); if (c.length >= 6) { const m = muns.find(x => String(x.id).startsWith(c.slice(0, 6))); if (m) return m.id; } const m = muns.find(x => semAcento(x.nome) === semAcento(e.c || '')); return m?.id || null; };
    const cidade = e => { const id = ibgeDe(e); return (id && muns.find(x => x.id === id)?.nome) || e.c || 'Estado (sem cidade)'; };
    let filtro = '', mostrar = 20;
    const lista = () => { const q = semAcento(filtro); return q ? l.filter(e => semAcento(`${cidade(e)} ${e.o} ${e.b} ${e.ar}`).includes(q)) : l; };
    const item = (e, i) => { const [ico, st] = emestStatus(e);
      return `<div class="pix-item"><div class="row" style="justify-content:space-between;align-items:flex-start;gap:10px"><b>${esc(cidade(e))} <small class="muted" style="display:inline">${e.a}</small></b><span class="rank-v">${esc(moneyCurto(e.v || e.e))}</span></div>
        <small>${esc(frase(e.o || e.b || '').slice(0, 170))}${(e.o || '').length > 170 ? '…' : ''}</small>
        <span class="row" style="gap:6px;margin-top:8px"><span class="badge">${ico} ${st}${e.p > 0 && st !== 'Pago' ? ` ${esc(moneyCurto(e.p))}` : ''}</span><button class="chip gasto-btn" data-e="${i}">🔍 Como foi gasto</button></span></div>`; };
    const desenha = () => { const f = lista();
      $('#emLista', el).innerHTML = f.length ? f.slice(0, mostrar).map(e => item(e, l.indexOf(e))).join('') + (f.length > mostrar ? `<button class="btn btn-ghost mt" id="emMais">Ver mais (${f.length - mostrar})</button>` : '') : '<p class="muted">Nada com essa palavra.</p>';
      const b = $('#emMais', el); if (b) b.onclick = () => { mostrar += 30; desenha(); }; };
    el.innerHTML = `<div class="card pad">
      <small class="muted">Emendas indicadas por ${esc(p.nome)} no orçamento do estado (${esc(nomeUF)})</small>
      <div class="bigmoney">${esc(money(total))}</div>
      <p class="muted" style="margin:0 0 10px;font-size:14px">${fmtN(l.length)} emendas · ✅ ${esc(moneyCurto(pago))} já pagos (${pctN(pago, total)}%)</p>
      ${Object.keys(porAno).length > 1 ? pixAnos(porAno) : ''}
      <h3 class="mt">As emendas</h3><p class="muted" style="margin:-4px 0 8px;font-size:14px">Toque em <b>🔍 Como foi gasto</b> pra ver quanto foi pago e quem recebeu o dinheiro.</p>
      <input class="input" id="emQ" placeholder="Filtrar por cidade ou assunto: saúde, ambulância, Uberlândia…" style="padding:9px 12px;margin-bottom:6px">
      <div id="emLista"></div>
      ${cfg.nota ? `<p class="fine">ℹ️ ${esc(cfg.nota)}</p>` : ''}
      <p class="fine">Fonte: ${esc(cfg.fonte)}, atualizado em ${esc(fmtDate(ix.atualizado))}. O valor é o indicado pelo deputado. <a target="_blank" rel="noopener" href="${esc(cfg.url)}">Conferir ${ICON.ext}</a></p></div>`;
    desenha();
    let t; $('#emQ', el).oninput = e => { clearTimeout(t); t = setTimeout(() => { filtro = e.target.value.trim(); mostrar = 20; desenha(); }, 200); };
    $('#emLista', el).onclick = e => { const b = e.target.closest('[data-e]'); if (!b) return; const em = l[+b.dataset.e]; abrirComoGastouEstadual(em, p, uf, ibgeDe(em)); };
  } catch { if (!stale(seq)) el.innerHTML = errorBox(); }
}

/* ---------- atalhos na página inicial ---------- */
function toolsHtml() {
  return `<div class="tools">
    <a class="card tool t-dinheiro" href="#/dinheiro"><span class="tool-e">🔎</span><b>Siga o dinheiro</b><small>Contas, emendas e contratos da sua cidade</small></a>
    <a class="card tool t-gastos" href="#/gastos"><span class="tool-e">💸</span><b>Gastos dos políticos</b><small>Quem mais gasta a cota do gabinete</small></a>
    <a class="card tool t-checa" href="#/checa"><span class="tool-e">🕵️</span><b>Isso é verdade?</b><small>Cole a mensagem do zap e veja os sinais de boato</small></a>
    <a class="card tool t-diario" href="#/diario"><span class="tool-e">📰</span><b>Diário oficial</b><small>O que a prefeitura publicou, sem juridiquês</small></a>
    <a class="card tool t-novos" href="#/novos"><span class="tool-e">🆕</span><b>Novos eleitos</b><small>Quem assume em 2027 no seu estado</small></a>
  </div>`;
}

/* =========================================================
   💸 Gastos dos políticos (cota parlamentar)
   ========================================================= */
async function viewGastos(seq, ufArg) {
  setTitle('Gastos dos políticos');
  const anoAtual = new Date().getFullYear();
  let ano = anoAtual, casa = '', uf = ufArg || '', ordem = 'mais', cat = '', mostrar = 30;
  app.innerHTML = `<div class="wrap section">
    <nav class="crumbs"><a href="#/">Início</a> / <span>Gastos dos políticos</span></nav>
    <div class="pagehero ph-gastos">
      <span class="eyebrow">💸 Cota parlamentar</span>
      <h1>Quanto custa o gabinete do seu político?</h1>
      <p class="lead">Todo deputado federal e senador tem uma verba mensal pra pagar passagem, combustível, aluguel de escritório, divulgação, comida… É dinheiro público. Aqui você vê quem gastou mais.</p>
    </div>
    <div class="card pad mt gfilters">
      <div class="row" id="gCasa"><button class="chip on" data-c="">Todos</button><button class="chip" data-c="camara">Deputados federais</button><button class="chip" data-c="senado">Senadores</button></div>
      <div class="row">
        <select class="input sel" id="gUf" aria-label="Estado"><option value="">Brasil inteiro</option>${UFS.map(u => `<option value="${u.sigla}" ${u.sigla === uf ? 'selected' : ''}>${esc(u.nome)}</option>`).join('')}</select>
        <select class="input sel" id="gAno" aria-label="Ano"><option value="${anoAtual}">${anoAtual}</option><option value="${anoAtual - 1}">${anoAtual - 1}</option></select>
        <select class="input sel" id="gOrd" aria-label="Ordem"><option value="mais">Quem mais gastou</option><option value="menos">Quem menos gastou</option></select>
      </div>
    </div>
    <div id="gBody" class="mt"><div class="sk" style="height:320px;border-radius:18px"></div></div>
  </div>`;
  const cache = {};
  const load = async () => {
    if (cache[ano]) return cache[ano];
    const { data, error } = await withTimeout(sb.from('gastos_ranking').select('casa,id,ano,nome,partido,uf,foto,total,qtd,por_tipo,maior').eq('ano', ano).order('total', { ascending: false }).limit(1000), 10000);
    if (error) throw error;
    return (cache[ano] = data || []);
  };
  const draw = async () => {
    const body = $('#gBody');
    let rows;
    try { rows = await load(); } catch (e) {
      if (stale(seq)) return;
      body.innerHTML = semTabela(e) ? emBreve('💸', 'O ranking de gastos está sendo montado. Volte daqui a pouco.') : errorBox(null, true);
      const r = $('[data-retry]', body); if (r) r.onclick = draw; return;
    }
    if (stale(seq)) return;
    if (!rows.length) { body.innerHTML = emBreve('💸', `Ainda não temos os gastos de ${ano}. O robô atualiza todo dia de manhã.`); return; }
    let f = rows.filter(r => (!casa || r.casa === casa) && (!uf || r.uf === uf) && Number(r.total) > 0);
    const valorDe = r => cat ? Number((r.por_tipo || []).find(t => t.tipo === cat)?.valor || 0) : Number(r.total);
    if (cat) f = f.filter(r => valorDe(r) > 0);
    f.sort((a, b) => ordem === 'mais' ? valorDe(b) - valorDe(a) : valorDe(a) - valorDe(b));
    const total = f.reduce((s, r) => s + valorDe(r), 0);
    const tipos = {}; f.forEach(r => (r.por_tipo || []).forEach(t => tipos[t.tipo] = (tipos[t.tipo] || 0) + Number(t.valor)));
    const topTipos = Object.entries(tipos).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const maxT = topTipos[0]?.[1] || 0;
    const top = [...f].sort((a, b) => valorDe(b) - valorDe(a))[0];
    const max = Math.max(...f.map(valorDe), 0);
    const onde = uf ? UF[uf].nome : 'no Brasil';
    const quem = casa === 'camara' ? 'deputados federais' : casa === 'senado' ? 'senadores' : 'deputados e senadores';
    body.innerHTML = `
      <div class="stats">
        <div class="card stat"><small>Total gasto em ${ano}${cat ? ` com ${esc(cat.toLowerCase())}` : ''}</small><b>${moneyCurto(total)}</b><span>${fmtN(f.length)} ${quem} ${uf ? 'de ' + esc(onde) : onde}</span></div>
        <div class="card stat"><small>Média por político</small><b>${moneyCurto(f.length ? total / f.length : 0)}</b><span>≈ ${fmtN(Math.round((f.length ? total / f.length : 0) / SAL_MIN))} salários mínimos</span></div>
        ${top ? `<a class="card stat" href="#/p/${top.casa}/${top.id}"><small>Quem mais gastou</small><b>${esc(top.nome)}</b><span>${esc(top.partido || '')}-${esc(top.uf || '')} · ${money(valorDe(top))}</span></a>` : ''}
        <div class="card stat stat-fun"><small>Com o total dava pra pagar</small><b>${fmtN(Math.round(total / SAL_MIN))}</b><span>salários mínimos (R$ ${fmtN(SAL_MIN)})</span></div>
      </div>
      <div class="layout" style="margin-top:18px">
        <div>
          <div class="sec-h"><div><h2>${ordem === 'mais' ? '🏆 Quem mais gastou' : '🪙 Quem menos gastou'}</h2><p>${cat ? `Só ${esc(cat.toLowerCase())} · ` : ''}toque no nome pra ver cada nota fiscal</p></div>
            <button class="chip" id="gShare">${ICON.share} Compartilhar</button></div>
          <div class="card rank">${f.slice(0, mostrar).map((r, i) => `<a class="rank-row" href="#/p/${r.casa}/${r.id}">
              <span class="pos">${i + 1}</span>${photo(r)}
              <span class="rank-mid"><b>${esc(r.nome)}</b><small>${r.casa === 'senado' ? 'Senado' : 'Câmara'} · ${esc(r.partido || 'sem partido')}-${esc(r.uf || '')}${r.maior && !cat ? ` · maior nota: ${money(r.maior.valor)} (${esc(String(r.maior.tipo || '').split(/[,(]/)[0].toLowerCase().slice(0, 40))})` : ''}</small>${bar(valorDe(r), max, r.casa)}</span>
              <span class="rank-v">${money(valorDe(r))}</span></a>`).join('') || '<p class="muted pad">Ninguém com esse filtro.</p>'}</div>
          ${f.length > mostrar ? `<button class="btn btn-ghost mt" id="gMais" style="width:100%">Ver mais (${fmtN(f.length - mostrar)})</button>` : ''}
        </div>
        <aside class="side">
          <div class="card pad"><h3 style="font-size:18px;margin-bottom:10px">Onde foi o dinheiro</h3>
            ${cat ? `<button class="chip on" data-cat="" style="margin-bottom:8px">✕ ${esc(cat)}</button>` : ''}
            ${topTipos.map(([t, v]) => `<button class="tipo-row ${t === cat ? 'on' : ''}" data-cat="${esc(t)}"><span>${esc(t.split(/[,(]/)[0])}</span><b>${moneyCurto(v)}</b>${bar(v, maxT)}</button>`).join('')}
            <p class="fine">Toque num tipo pra ver quem mais gastou com ele.</p></div>
          <div class="card pad"><h3 style="font-size:18px;margin-bottom:6px">Antes de julgar 🧐</h3>
            <p class="muted" style="margin:0;font-size:14px">Usar a cota não é crime: ela existe pra isso. Mas é dinheiro seu, e vale saber como é usado. A cota é maior pra quem mora longe de Brasília (por causa das passagens), então compare gente do mesmo estado.</p></div>
        </aside>
      </div>
      <p class="fine">Fontes: Câmara dos Deputados (arquivo oficial da Cota para o Exercício da Atividade Parlamentar) e Senado Federal (CEAPS). Atualizado todo dia. Valores já descontados os reembolsos glosados.</p>`;
    $('#gMais')?.addEventListener('click', () => { mostrar += 50; draw(); });
    $$('[data-cat]', body).forEach(b => b.onclick = () => { cat = b.dataset.cat; mostrar = 30; draw(); });
    $('#gShare').onclick = () => openShare(`#/gastos${uf ? '/' + uf : ''}`, `Quem mais gasta a cota parlamentar ${uf ? 'em ' + onde : 'no Brasil'}`,
      `💸 Você sabe quanto custa o gabinete do seu político?`, { resumo: `Em ${ano}, ${quem} ${uf ? 'de ' + onde : ''} gastaram ${moneyCurto(total)} da cota.`,
        card: { kicker: `Cota parlamentar · ${ano}`, title: `${moneyCurto(total)} gastos`, body: top ? `Quem mais gastou: ${top.nome} (${top.partido || ''}-${top.uf || ''})` : '', foot: '💸 Veja quem mais gasta no seu estado' } });
  };
  $('#gCasa').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; casa = b.dataset.c; $$('#gCasa .chip').forEach(c => c.classList.toggle('on', c === b)); mostrar = 30; draw(); };
  $('#gUf').onchange = e => { uf = e.target.value; mostrar = 30; history.replaceState(null, '', `#/gastos${uf ? '/' + uf : ''}`); draw(); };
  $('#gAno').onchange = e => { ano = Number(e.target.value); cat = ''; draw(); };
  $('#gOrd').onchange = e => { ordem = e.target.value; draw(); };
  if (!sb) { $('#gBody').innerHTML = errorBox(); return; }
  draw();
}

// posição do político no ranking (aba "Gastos" do perfil)
async function gastoRank(el, casa, id, ano) {
  if (!sb || !el) return;
  try {
    const { data: eu } = await withTimeout(sb.from('gastos_ranking').select('total,uf').eq('casa', casa).eq('id', String(id)).eq('ano', ano).maybeSingle(), 6000);
    if (!eu) return;
    const [{ count: acima }, { count: todos }] = await Promise.all([
      sb.from('gastos_ranking').select('id', { count: 'exact', head: true }).eq('casa', casa).eq('ano', ano).gt('total', eu.total),
      sb.from('gastos_ranking').select('id', { count: 'exact', head: true }).eq('casa', casa).eq('ano', ano).gt('total', 0)]);
    const slot = $('[data-rank]', el); if (!slot || todos == null) return;
    slot.innerHTML = `<a class="rankpill" href="#/gastos/${esc(eu.uf || '')}">🏆 <b>${acima + 1}º</b> que mais gastou entre ${todos} ${casa === 'senado' ? 'senadores' : 'deputados'} em ${ano} · total ${money(eu.total)} →</a>`;
  } catch {}
}

/* =========================================================
   🕵️ Isso é verdade? (checagem com IA e fontes oficiais)
   ========================================================= */
const VERED = {
  verdade: { e: '✅', t: 'Verdade', c: 'v-ok' },
  falso: { e: '❌', t: 'Falso', c: 'v-no' },
  enganoso: { e: '⚠️', t: 'Enganoso', c: 'v-meh' },
  sem_provas: { e: '🤷', t: 'Sem provas', c: 'v-nada' },
  opiniao: { e: '💬', t: 'É opinião', c: 'v-nada' },
  fora_do_tema: { e: '🙅', t: 'Fora do tema', c: 'v-nada' }
};
const minhasChecas = () => { try { return JSON.parse(localStorage.getItem('oqef:checas') || '[]'); } catch { return []; } };
const guardaChecas = l => { try { localStorage.setItem('oqef:checas', JSON.stringify(l.slice(0, 30))); } catch {} };
const veredBadge = v => { const x = VERED[v] || VERED.sem_provas; return `<span class="vbadge ${x.c}">${x.e} ${x.t}</span>`; };

/* ---------- "Isso é verdade?" sem IA: boatômetro + leis citadas + checadores ---------- */
const SINAIS_BOATO = [
  { re: /compartilh|repasse|repassem|espalhe|divulgue|manda(?:r)? (?:pra|para) (?:todos|todo mundo)|encaminh|n[aã]o deixe (?:de|morrer)/i, p: 2, t: '📢 Pede pra compartilhar', d: 'Notícia de verdade não precisa implorar pra ser espalhada. Corrente de “repasse pra todos” é marca registrada de boato.' },
  { re: /antes que (?:apaguem|derrubem|tirem|censurem)|a m[ií]dia n[aã]o (?:mostra|fala)|ningu[eé]m (?:est[aá] )?falando|n[aã]o vai passar na tv|v[aã]o esconder/i, p: 3, t: '🤫 “Ninguém está mostrando isso”', d: 'Se fosse verdade e importante, estaria nos jornais e no Diário Oficial. Esse papo serve pra você não ir conferir.' },
  { re: /\burgente\b|\baten[cç][aã]o\b|\balerta\b|\bcuidado\b|\bbomba\b|\bgrave\b/i, p: 1, t: '🚨 Tom de alarme', d: 'Mensagem feita pra dar susto. Quem se assusta compartilha sem pensar.' },
  { re: /absurdo|vergonha|acorda,? brasil|revoltante|inacredit[aá]vel|escândalo|escandalo|isso [eé] (?:um )?crime/i, p: 1, t: '😡 Apelo à raiva', d: 'Mexer com a emoção é o jeito mais fácil de fazer alguém repassar sem checar.' },
  { re: /\bpix\b|receba|saque|sacar|benef[ií]cio liberado|dinheiro (?:esquecido|a receber)|valores a receber|aux[ií]lio de r\$|cadastr(?:e|o)-?se|resgat/i, p: 3, t: '💸 Promete dinheiro ou benefício', d: 'Cuidado com golpe! Benefício do governo é consultado só nos sites e apps oficiais (gov.br, Caixa, INSS). Nunca por link de mensagem.' },
  { re: /\bsenha\b|\bcpf\b|clique (?:no|neste|aqui)|acesse o link|baixe o app|c[oó]digo (?:de|que) (?:verifica|chegou)/i, p: 3, t: '🔐 Pede dados ou clique em link', d: 'Golpistas usam “notícias” pra roubar dados. Nunca mande CPF, senha ou código por mensagem.' },
  { re: /um amigo (?:meu )?que trabalha|minha (?:prima|tia|vizinha|cunhada)|fonte segura|me (?:passaram|contaram)|recebi de um|gente de dentro/i, p: 2, t: '🗣️ “Um amigo que trabalha lá disse…”', d: 'Fonte que ninguém consegue conferir não é fonte. Procure o documento oficial.' },
  { re: /a partir de (?:amanh[aã]|segunda|semana que vem|hoje)|j[aá] (?:est[aá] )?valendo|come[cç]a a valer amanh[aã]/i, p: 1, t: '📅 Data vaga ou “a partir de amanhã”', d: 'Mensagem sem data concreta circula por anos. Uma lei nova sai no Diário Oficial com número e data.' },
  { re: /(?:aprovaram|aprovada|sancionou|nova) (?:uma )?lei(?! n)|vai virar lei|o governo (?:vai|decidiu)|o stf (?:decidiu|vai)/i, p: 1, t: '📜 Fala de lei sem dizer qual', d: 'Toda lei e todo projeto têm número. Se a mensagem não diz qual é, desconfie e procure.' }
];
const RE_PROJ = /\b(PLP|PL|PEC|MPV?|PDL|PLV|PLN)\s*(?:n[º°o.]*\s*)?([\d.]{1,6})(?:\s*\/\s*|\s+de\s+)?((?:19|20)?\d{2})?\b/gi;
const RE_LEI_CIT = /\blei(?: complementar)?\s*(?:federal\s*)?(?:n[º°o.]*\s*)?([\d]{1,2}\.?\d{3})(?:\s*\/\s*|\s*,?\s*de\s+[^,.;]{0,30}?)?((?:19|20)\d{2})?\b/gi;
const STOP_CHECA = new Set('a o os as um uma de da do das dos e é que em no na nos nas para pra por com sem se sua seu suas seus ao aos à às mais muito isso esse essa este esta foi vai ser ter tem já não nao sim todo todos toda todas como quando onde quem qual eles elas ele ela gente agora hoje vocês você voce vcs vc pq porque também tambem mas ou só so até ate pelo pela pelos pelas lhe meu minha nosso nossa vao vão ter vai urgente atencao atenção alerta aprovaram aprovado aprovada repasse repassem compartilhe apaguem antes midia mídia mostra ninguem falando absurdo verdade mentira acorda brasil agora amanha amanhã pessoas pessoa gente amigo amiga amigos contou contaram disse disseram falou falaram trabalha trabalhava sabia sabiam vejam veja olha olhem sobre coisa coisas partir dessa desse disso nisso aqui ali tudo nada nunca sempre ainda depois quer querem pode podem deve devem estão esta está estao estava fazer feito fez vez vezes ano anos dia dias'.split(' '));
// Palavras mais importantes da frase: nomes próprios e números primeiro, depois as palavras mais longas
function termosBusca(t) {
  const ws = String(t).replace(/https?:\/\/\S+/g, ' ').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const m = new Map();
  ws.forEach((w, i) => {
    const n = norm(w);
    if (n.length < 3 || STOP_CHECA.has(n)) return;
    // quem vem primeiro costuma ser o assunto; nomes próprios e números pesam mais; verbos pesam menos
    let p = 1 - (i / ws.length) * .6 + (n.length >= 4 ? .3 : 0);
    if (i > 0 && /^\p{Lu}\p{Ll}/u.test(w)) p += 1;
    if (/\d/.test(n)) p += .8;
    if (n.length > 4 && /(?:ar|er|ir|ou|aram|eram|iram|ando|endo|indo|ava|avam)$/.test(n)) p -= .6;
    if (m.has(n)) m.get(n).p += .4; else m.set(n, { w: w.toLowerCase(), n, p, i });
  });
  return [...m.values()].sort((a, b) => b.p - a.p || a.i - b.i).slice(0, 7);
}
const chavesBusca = t => termosBusca(t).map(x => x.w).join(' ');
// Quantas palavras importantes aparecem no título (compara o começo da palavra: "vacina" acha "vacinas", "vacinação")
const relevancia = (titulo, termos) => { const T = norm(titulo); return termos.slice(0, 6).filter(x => T.includes(x.n.length > 5 ? x.n.slice(0, 5) : x.n)).length; };
const RE_DESMENTIDO = /\bfals[oa]s?\b|#fake|\bfake\b|boato|engan|n[aã]o [eé] verdade|fora de contexto|montagem|golpe|desment|mentir|inventad|sem provas|distorc|n[aã]o h[aá] (?:provas|registro)/i;
const RE_CONFIRMADO = /#fato\b|[eé] verdade que|verdadeir|confirmad|de fato,/i;
const tipoChecagem = t => RE_DESMENTIDO.test(t) ? 'falso' : RE_CONFIRMADO.test(t) ? 'verdade' : 'outro';

// Checadores que deixam o site pesquisar direto (WordPress)
const CHECADORES_WP = [['Boatos.org', 'https://www.boatos.org'], ['E-farsas', 'https://www.e-farsas.com'], ['Comprova', 'https://projetocomprova.com.br']];
const limpaHtml = s => { const d = document.createElement('div'); d.innerHTML = s; return d.textContent.trim(); };
async function buscaWP([fonte, base], q) {
  const r = await withTimeout(fetch(`${base}/wp-json/wp/v2/posts?search=${encodeURIComponent(q)}&per_page=6&_fields=title,link,date`), 10000);
  if (!r.ok) return [];
  return (await r.json()).map(p => ({ titulo: limpaHtml(p.title?.rendered || ''), link: p.link, fonte, data: p.date }));
}
async function buscaNoticias(q) {
  if (!CFG.SUPABASE_URL) return null;
  const k = CFG.SUPABASE_ANON_KEY;
  const r = await withTimeout(fetch(`${CFG.SUPABASE_URL}/functions/v1/buscar?q=${encodeURIComponent(q)}`, { headers: { apikey: k, Authorization: `Bearer ${k}` } }), 16000);
  if (!r.ok) return null;
  return r.json();
}
// Pesquisa em tudo ao mesmo tempo; avisa (passo) quando cada parte termina
async function pesquisaInternet(texto, termos, passo) {
  const q5 = termos.slice(0, 5).map(x => x.w).join(' '), q3 = termos.slice(0, 3).map(x => x.w).join(' '), q2 = termos.slice(0, 2).map(x => x.w).join(' ');
  const pNot = buscaNoticias(q5).catch(() => null).finally(() => passo('n'));
  const pWp = Promise.all(CHECADORES_WP.map(async c => {
    let l = await buscaWP(c, q3).catch(() => []);
    if (!l.length && q2 !== q3) l = await buscaWP(c, q2).catch(() => []);
    return l;
  })).then(x => x.flat()).finally(() => passo('c'));
  const pCam = (q3 ? getJSON(`${CAMARA}/proposicoes?keywords=${encodeURIComponent(q3)}&ordem=DESC&ordenarPor=id&itens=15`, 3600).catch(() => ({})) : Promise.resolve({})).finally(() => passo('o'));
  const [net, wp, cam] = await Promise.all([pNot, pWp, pCam]);
  const min = Math.min(2, termos.length);
  const vistos = new Set();
  const prepara = l => l.map(i => ({ ...i, rel: relevancia(i.titulo, termos), tipo: tipoChecagem(i.titulo) }))
    .filter(i => i.rel >= min && !vistos.has(norm(i.titulo)) && vistos.add(norm(i.titulo)))
    .sort((a, b) => b.rel - a.rel || new Date(b.data) - new Date(a.data));
  const checagens = prepara([...(net?.checagens || []), ...wp]).slice(0, 8);
  const noticias = prepara(net?.noticias || []).slice(0, 6);
  const projetos = (cam.dados || []).map(p => ({ ...p, rel: relevancia(p.ementa || '', termos) })).filter(p => p.rel >= Math.min(3, termos.length)).slice(0, 3);
  return { checagens, noticias, projetos, semNoticias: net === null };
}

function boatometro(t) {
  const achados = SINAIS_BOATO.filter(s => s.re.test(t));
  const letras = t.replace(/[^A-Za-zÀ-ú]/g, '');
  const caps = letras.length > 30 && letras.replace(/[^A-ZÀ-Ý]/g, '').length / letras.length > 0.45;
  if (caps) achados.push({ p: 1, t: '🔠 MUITO TEXTO EM MAIÚSCULAS', d: 'Gritar no texto é truque pra parecer urgente. Jornal e órgão oficial não escrevem assim.' });
  if ((t.match(/!/g) || []).length >= 4 || /[!?]{3,}/.test(t)) achados.push({ p: 1, t: '❗ Exclamação demais!!!', d: 'Muita exclamação é sinal de mensagem feita pra causar, não pra informar.' });
  const links = t.match(/https?:\/\/[^\s)]+/g) || [];
  const oficial = links.filter(l => /\.(gov|leg|jus|mp)\.br\b/i.test(l));
  if (!links.length) achados.push({ p: 1, t: '🔗 Nenhum link pra fonte', d: 'Sem fonte não dá pra conferir. Notícia séria diz de onde veio.' });
  else if (!oficial.length) achados.push({ p: 1, t: '🌐 Link que não é de site oficial', d: 'Confira se o site é conhecido. Sites oficiais terminam em .gov.br, .leg.br ou .jus.br.' });
  const pontos = Math.min(10, achados.reduce((s, a) => s + a.p, 0) - (oficial.length ? 2 : 0));
  return { pontos: Math.max(0, pontos), achados, oficial };
}

function citados(t) {
  const proj = [], leis = [];
  for (const m of t.matchAll(RE_PROJ)) {
    let tipo = m[1].toUpperCase(); if (tipo === 'MP') tipo = 'MPV';
    const numero = m[2].replace(/\./g, ''); let ano = m[3] || '';
    if (ano.length === 2) ano = (Number(ano) > 50 ? '19' : '20') + ano;
    if (!proj.some(p => p.tipo === tipo && p.numero === numero)) proj.push({ tipo, numero, ano });
  }
  for (const m of t.matchAll(RE_LEI_CIT)) {
    const numero = m[1].replace(/\./g, '');
    if (!leis.some(l => l.numero === numero)) leis.push({ numero, ano: m[2] || '' });
  }
  return { proj: proj.slice(0, 4), leis: leis.slice(0, 4) };
}

async function situacaoProjeto(p) {
  const q = `${CAMARA}/proposicoes?siglaTipo=${p.tipo}&numero=${p.numero}${p.ano ? `&ano=${p.ano}` : ''}&ordem=DESC&ordenarPor=id&itens=5`;
  const d = await getJSON(q, 3600);
  const x = (d.dados || [])[0]; if (!x) return null;
  const det = (await getJSON(`${CAMARA}/proposicoes/${x.id}`, 3600)).dados || {};
  return { id: x.id, sigla: `${x.siglaTipo} ${x.numero}/${x.ano}`, ementa: x.ementa, situacao: det.statusProposicao?.descricaoSituacao || '', data: det.statusProposicao?.dataHora || '', virouLei: /transformad[ao] (?:em|na) (?:norma|lei)|norma jur[ií]dica/i.test(`${det.statusProposicao?.descricaoSituacao} ${det.statusProposicao?.despacho}`) };
}

async function viewChecaHome(seq) {
  setTitle('Isso é verdade?');
  const minhas = minhasChecas();
  app.innerHTML = `<div class="wrap section">
    <nav class="crumbs"><a href="#/">Início</a> / <span>Isso é verdade?</span></nav>
    <div class="pagehero ph-checa">
      <span class="eyebrow">🕵️ Detector de lorota</span>
      <h1>Isso é verdade?</h1>
      <p class="lead">Recebeu uma mensagem sobre política, lei ou governo e ficou na dúvida? Cola aqui. A gente <b>pesquisa na internet</b>: nos jornais, nas <b>agências de checagem</b> e nos <b>registros oficiais</b> do Congresso. E ainda mostra os <b>sinais de boato</b> do texto.</p>
    </div>
    <div class="layout mt">
      <div>
        <form class="card pad checa-form" id="cForm">
          <label for="cTxt"><b>Cole a mensagem ou escreva a frase</b></label>
          <textarea class="input" id="cTxt" maxlength="3000" rows="6" placeholder="Ex.: “URGENTE!!! Aprovaram a PEC 45 que acaba com o 13º salário. Repasse antes que apaguem!”"></textarea>
          <div class="row" style="justify-content:space-between;align-items:center;margin-top:10px">
            <small class="muted">Só as palavras principais vão pra pesquisa. A mensagem não fica guardada.</small>
            <button class="btn btn-yellow" id="cBtn" type="submit">🔎 Checar</button>
          </div>
        </form>
        <div id="cRes"></div>
        <div class="sec-h mt"><div><h2>Checadas recentemente</h2><p>Checagens já publicadas aqui no site.</p></div></div>
        <div id="cRec"><div class="sk" style="height:160px;border-radius:18px"></div></div>
        ${minhas.length ? `<div class="sec-h mt"><div><h2>Minhas checagens antigas</h2></div></div>
          <div class="card">${minhas.map(m => `<a class="trend" href="#/checa/${esc(m.id)}"><span>🕵️</span><span>${esc(m.texto.slice(0, 110))}${m.texto.length > 110 ? '…' : ''}</span></a>`).join('')}</div>` : ''}
      </div>
      <aside class="side">
        <div class="card pad"><h3 style="font-size:18px;margin-bottom:8px">Como funciona</h3>
          <ol class="passos"><li>📰 <b>Jornais:</b> procuramos notícias sobre o assunto.</li><li>🕵️ <b>Checadores:</b> vemos se Lupa, Aos Fatos, Fato ou Fake, Comprova, Boatos.org e outros já checaram.</li><li>🏛️ <b>Registro oficial:</b> se fala de lei ou projeto, buscamos a situação real na Câmara.</li><li>🚨 <b>Boatômetro:</b> procura os truques que boato usa.</li></ol>
          <p class="fine">É automático, grátis e sem inteligência artificial. A gente mostra as fontes pra você decidir.</p></div>
        <div class="card pad"><h3 style="font-size:18px;margin-bottom:8px">Dica de ouro 🥇</h3>
          <p class="muted" style="margin:0;font-size:14px">Toda lei de verdade tem número e sai no <b>Diário Oficial</b>. Se a mensagem não diz qual lei é, nem de onde veio, desconfie.</p></div>
      </aside>
    </div>
  </div>`;
  const t = $('#cTxt');
  const itemNet = i => `<a class="net-item" href="${esc(i.link)}" target="_blank" rel="noopener nofollow">
      ${i.tipo === 'falso' ? '<span class="vbadge v-no">🔴 Desmentido</span>' : i.tipo === 'verdade' ? '<span class="vbadge v-ok">🟢 Confirmado</span>' : ''}
      <b>${esc(i.titulo)}</b><small>${esc(i.fonte || '')}${i.data ? ` · ${esc(fmtDate(i.data))}` : ''} ${ICON.ext}</small></a>`;
  $('#cForm').onsubmit = async e => {
    e.preventDefault();
    const texto = t.value.trim();
    if (texto.length < 15) return toast('Cole a mensagem completa 🙂');
    const btn = $('#cBtn'); if (btn.disabled) return;
    const b = boatometro(texto), c = citados(texto), termos = termosBusca(texto), q = termos.map(x => x.w).join(' ');
    // ---- tela de "pesquisando" com a logo girando ----
    btn.disabled = true; document.body.classList.add('buscando');
    $('#cRes').innerHTML = `<div class="card buscando-box mt" role="status" aria-live="polite">
      <img class="logo-gira" src="assets/img/icon.svg" alt="" width="88" height="88">
      <h3>Pesquisando na internet…</h3><p class="muted" id="cFrase">Procurando “${esc(termos.slice(0, 4).map(x => x.w).join(' '))}”</p>
      <ul class="busca-passos"><li data-p="n">📰 Jornais e notícias</li><li data-p="c">🕵️ Agências de checagem</li><li data-p="o">🏛️ Registros oficiais</li></ul></div>`;
    $('#cRes').scrollIntoView({ behavior: 'smooth', block: 'start' });
    const frases = ['Lendo as manchetes dos jornais…', 'Perguntando pros checadores…', 'Conferindo os registros da Câmara…', 'Comparando com a sua mensagem…'];
    let fi = 0; const giro = setInterval(() => { const f = $('#cFrase'); if (f) f.textContent = frases[fi++ % frases.length]; }, 1600);
    const passo = p => $(`.busca-passos [data-p="${p}"]`)?.classList.add('ok');
    const [r, ofic] = await Promise.all([
      pesquisaInternet(texto, termos, passo).catch(() => ({ checagens: [], noticias: [], projetos: [], semNoticias: true })),
      Promise.all(c.proj.map(p => situacaoProjeto(p).catch(() => null))),
      new Promise(ok => setTimeout(ok, 1800))
    ]);
    clearInterval(giro); btn.disabled = false; document.body.classList.remove('buscando');
    if (!$('#cRes')) return;

    // ---- o que a internet diz ----
    const falsos = r.checagens.filter(x => x.tipo === 'falso'), verdades = r.checagens.filter(x => x.tipo === 'verdade');
    const achou = r.checagens.length + r.noticias.length;
    const net = falsos.length ? ['v-no', '🔴 Checadores já desmentiram isso', `Achamos ${falsos.length > 1 ? `${falsos.length} checagens` : 'uma checagem'} dizendo que isso (ou algo bem parecido) é falso ou enganoso. Abra e confira antes de repassar.`]
      : verdades.length ? ['v-ok', '🟢 Checadores confirmaram algo parecido', 'Uma agência de checagem confirmou algo bem parecido. Abra a checagem e veja se é exatamente o que a sua mensagem diz.']
      : r.checagens.length ? ['v-meh', '🕵️ Os checadores já falaram desse assunto', 'Achamos checagens sobre esse tema. Leia e veja se batem com a sua mensagem.']
      : r.noticias.length >= 2 ? ['v-meh', '📰 O assunto está nos jornais', 'Não achamos checagem, mas os jornais falam disso. Leia as notícias e veja se dizem a mesma coisa que a mensagem.']
      : r.semNoticias && !achou ? ['v-meh', '⚠️ Não deu pra pesquisar nos jornais agora', 'A pesquisa nos jornais falhou. Use os botões lá embaixo pra procurar nos checadores.']
      : ['v-no', '🤷 Não achamos nada sobre isso', 'Nem os jornais nem os checadores falam disso. Se fosse verdade e importante, estaria no noticiário. Desconfie e não repasse.'];
    const nivel = b.pontos >= 6 ? ['v-no', '🔴 Cheiro forte de boato'] : b.pontos >= 3 ? ['v-meh', '🟡 Desconfie'] : ['v-ok', '🟢 Poucos sinais de boato'];
    const busca = encodeURIComponent(q);
    const checadores = [
      ['Google Fact Check', `https://toolbox.google.com/factcheck/explorer/search/${busca};hl=pt`],
      ['Aos Fatos', `https://www.aosfatos.org/noticias/?q=${busca}`],
      ['Lupa', `https://lupa.news/?s=${busca}`],
      ['Fato ou Fake (g1)', `https://g1.globo.com/busca/?q=${encodeURIComponent('fato ou fake ' + q)}`],
      ['Google Notícias', `https://news.google.com/search?q=${busca}&hl=pt-BR&gl=BR&ceid=BR:pt-419`],
      ['Sites do governo', `https://www.google.com/search?q=${encodeURIComponent(q + ' site:gov.br')}`]
    ];
    $('#cRes').innerHTML = `
      <div class="card verdict ${net[0]} mt"><small class="muted">🔎 O que achamos na internet</small><h2 class="mtitle" style="font-size:28px">${net[1]}</h2><p class="resp" style="font-size:16px">${net[2]}</p>
        <small class="muted">Pesquisamos: “${esc(termos.slice(0, 5).map(x => x.w).join(' '))}”</small></div>
      ${r.checagens.length ? `<div class="card pad mt"><h3>🕵️ Checagens encontradas</h3><div class="net-list">${r.checagens.map(itemNet).join('')}</div></div>` : ''}
      ${r.noticias.length ? `<div class="card pad mt"><h3>📰 Notícias sobre o assunto</h3><div class="net-list">${r.noticias.map(itemNet).join('')}</div></div>` : ''}
      ${c.proj.length || c.leis.length || r.projetos.length ? `<div class="card pad mt"><h3>🏛️ O que diz o registro oficial</h3>
        ${c.proj.map((p, i) => { const x = ofic[i];
          if (!x) return `<div class="oficial-item"><b>${esc(p.tipo)} ${esc(p.numero)}${p.ano ? '/' + esc(p.ano) : ''}</b><small>Não achamos esse número na Câmara. Pode ser do Senado, ter o número errado… ou não existir.</small>
            <a class="chip" target="_blank" rel="noopener" href="https://www25.senado.leg.br/web/atividade/materias">Procurar no Senado ${ICON.ext}</a></div>`;
          return `<div class="oficial-item ${x.virouLei ? 'ok' : ''}"><b>${esc(x.sigla)} ${x.virouLei ? '<span class="badge camara">✅ Virou lei</span>' : '<span class="badge yellow">⏳ Ainda NÃO é lei</span>'}</b>
            <small>${esc((x.ementa || '').slice(0, 220))}</small><small><b>Situação oficial:</b> ${esc(x.situacao || 'sem informação')}${x.data ? ` · ${esc(fmtDate(x.data))}` : ''}</small>
            <div class="row">${x.ementa ? xpBtn({ c: `m:camara:${x.id}`, s: x.sigla, e: x.ementa, t: `m:camara:${x.id}`, l: `#/m/camara/${x.id}` }) : ''}<a class="chip" href="#/m/camara/${x.id}">Ver o projeto →</a></div></div>`; }).join('')}
        ${c.leis.map(l => `<div class="oficial-item"><b>Lei nº ${esc(Number(l.numero).toLocaleString('pt-BR'))}${l.ano ? `/${esc(l.ano)}` : ''}</b><small>Leis já aprovadas: confira o texto oficial.</small>
          <a class="chip" target="_blank" rel="noopener" href="https://www.lexml.gov.br/busca/search?keyword=${encodeURIComponent(`lei ${l.numero}${l.ano ? ' ' + l.ano : ''}`)}">Ver no LexML ${ICON.ext}</a></div>`).join('')}
        ${r.projetos.filter(p => !ofic.some(o => o?.id === p.id)).map(p => `<div class="oficial-item"><b>${esc(p.siglaTipo)} ${esc(p.numero)}/${esc(p.ano)} <span class="badge">Projeto na Câmara</span></b><small>${esc((p.ementa || '').slice(0, 220))}</small><a class="chip" href="#/m/camara/${p.id}">Ver situação →</a></div>`).join('')}
        ${r.projetos.length && !c.proj.length ? '<p class="fine">Projetos que falam do mesmo assunto. Projeto ainda não é lei: só vale depois de aprovado e sancionado.</p>' : ''}</div>` : ''}
      <div class="card verdict ${nivel[0]} mt"><div class="stamp">${b.pontos}<span>de 10</span></div>
        <small class="muted">🚨 Boatômetro: sinais de boato no texto</small><h2 class="mtitle" style="font-size:24px">${nivel[1]}</h2>
        <div class="gauge"><i style="width:${b.pontos * 10}%"></i></div></div>
      ${b.achados.length ? `<div class="card pad mt"><h3>Sinais de alerta encontrados</h3><div class="sinais">${b.achados.map(a => `<div class="sinal"><b>${a.t}</b><small>${a.d}</small></div>`).join('')}</div></div>` : ''}
      ${b.oficial.length ? `<div class="okbox">✅ A mensagem tem link de site oficial: <a href="${esc(b.oficial[0])}" target="_blank" rel="noopener nofollow">${esc(b.oficial[0].slice(0, 60))}</a>. Abra e confira se diz mesmo o que a mensagem fala.</div>` : ''}
      <div class="card pad mt"><h3>🔎 Quer pesquisar mais?</h3><div class="row">${checadores.map(([n, u]) => `<a class="chip" target="_blank" rel="noopener" href="${u}">${esc(n)} ${ICON.ext}</a>`).join('')}</div></div>
      <div class="row mt"><button class="btn btn-ghost" id="cShare">${ICON.share} Ensinar alguém a checar</button></div>
      <p class="fine">Pesquisa automática nos jornais e checadores, sem inteligência artificial. Ela ajuda, mas sempre abra as fontes antes de concluir.</p>`;
    $('#cRes').scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('#cShare').onclick = () => openShare('#/checa', 'Isso é verdade? Detector de lorota', '🕵️ Recebeu mensagem suspeita? Cola aqui antes de repassar',
      { resumo: 'Pesquisa nos jornais e nas agências de checagem e mostra os sinais de boato.', card: { kicker: 'Detector de lorota', title: 'Isso é verdade?', body: 'Cole a mensagem suspeita: a gente pesquisa nos jornais e checadores.', foot: '🕵️ Antes de repassar, confere' } });
  };
  if (!sb) return;
  const { data } = await withTimeout(sb.from('checagens').select('id,titulo,veredito,resposta,respondida_em').eq('publica', true).eq('status', 'pronta').order('respondida_em', { ascending: false }).limit(10), 8000).catch(e => ({ error: e }));
  if (stale(seq)) return;
  $('#cRec').innerHTML = data?.length ? `<div class="grid">${data.map(c => `<a class="card checa-item" href="#/checa/${c.id}">${veredBadge(c.veredito)}<b>${esc(c.titulo || '')}</b><small>${esc(c.resposta || '')}</small></a>`).join('')}</div>`
    : `<p class="muted">Nenhuma ainda.</p>`;
}

async function viewChecagem(seq, id) {
  setTitle('Isso é verdade?');
  app.innerHTML = `<div class="wrap section"><div class="sk" style="height:260px;border-radius:18px"></div></div>`;
  const carregar = async () => {
    const { data, error } = await withTimeout(sb.rpc('ver_checagem', { p_id: id }), 8000).catch(e => ({ error: e }));
    if (error) throw error;
    return (data || [])[0];
  };
  let c;
  try { c = await carregar(); } catch (e) { if (!stale(seq)) app.innerHTML = `<div class="wrap section">${errorBox()}</div>`; return; }
  if (stale(seq)) return;
  if (!c) { app.innerHTML = `<div class="wrap section"><div class="card empty"><div class="big">🕵️</div><h3>Checagem não encontrada</h3><a class="btn btn-dark" href="#/checa">Checar uma frase</a></div></div>`; return; }
  const crumbs = `<nav class="crumbs"><a href="#/">Início</a> / <a href="#/checa">Isso é verdade?</a> / <span>Checagem</span></nav>`;
  if (c.status === 'fila') {
    app.innerHTML = `<div class="wrap section">${crumbs}
      <div class="card pad checa-wait">
        <div class="lupa">🔎</div>
        <h1>Investigando…</h1>
        <blockquote class="frase">“${esc(c.texto)}”</blockquote>
        <ol class="passos anim"><li>📚 Procurando no Diário Oficial, Câmara, Senado e tribunais</li><li>🧾 Conferindo números e datas</li><li>📰 Vendo o que as agências de checagem já disseram</li><li>⚖️ Montando o veredito</li></ol>
        <p class="muted">Essa checagem foi pedida quando o site ainda usava inteligência artificial e não será mais processada. Use o <a href="#/checa">detector de lorota</a>: ele responde na hora.</p>
      </div></div>`;
    const iv = setInterval(async () => {
      try { const n = await carregar(); if (n && n.status !== 'fila' && !stale(seq)) { clearInterval(iv); router(); } } catch {}
    }, 30000);
    onLeave(() => clearInterval(iv));
    return;
  }
  if (c.status !== 'pronta') {
    app.innerHTML = `<div class="wrap section">${crumbs}<div class="card empty"><div class="big">😕</div><h3>${esc(c.resposta || 'Não conseguimos checar essa frase.')}</h3>
      <p>Tente escrever de outro jeito, só com a parte que é sobre política, leis ou governo.</p><a class="btn btn-dark" href="#/checa">Checar outra frase</a></div></div>`;
    return;
  }
  const v = VERED[c.veredito] || VERED.sem_provas;
  const titulo = c.titulo || 'Checagem';
  setTitle(`${v.t}: ${titulo}`);
  app.innerHTML = `<div class="wrap section">${crumbs}
    <div class="checa-res">
      <div class="card verdict ${v.c}">
        <div class="stamp">${v.e}<span>${v.t}</span></div>
        <small class="muted">A frase checada</small>
        <h1 class="mtitle">${esc(titulo)}</h1>
        <p class="resp">${esc(c.resposta || '')}</p>
      </div>
      <div class="card pad mt"><h3>🧠 Explicando</h3><p>${esc(c.explicacao || '')}</p>
        ${c.o_que_e_fato ? `<div class="fato"><b>📌 O que os registros mostram</b><p>${esc(c.o_que_e_fato)}</p></div>` : ''}
        ${(c.fontes || []).length ? `<h3 class="mt">🔗 Fontes</h3><ul class="fontes">${c.fontes.map(f => `<li><a href="${esc(f.url)}" target="_blank" rel="noopener nofollow">${esc(f.titulo || f.url)} ${ICON.ext}</a><small>${esc((f.url.match(/^https?:\/\/([^/]+)/) || [])[1] || '')}</small></li>`).join('')}</ul>` : '<p class="muted">Não achamos fontes confiáveis sobre isso.</p>'}
        <details class="mt"><summary>Ver a mensagem original</summary><blockquote class="frase">“${esc(c.texto)}”</blockquote></details>
        <div class="row mt"><button class="btn btn-yellow" id="cShare">${ICON.share} Mandar no grupo</button><a class="btn btn-ghost" href="#/checa">Checar outra frase</a></div>
        <p class="fine">Checagem feita por inteligência artificial a partir das fontes listadas, em ${esc(fmtDate(c.respondida_em))}. Pode ter erros: confira as fontes. Achou um erro? <a href="#/correcao">Avise a gente</a>.</p>
      </div>
    </div>
  </div>`;
  $('#cShare').onclick = () => openShare(`#/checa/${id}`, `${v.e} ${v.t}: ${titulo}`, `🕵️ Isso é verdade? Chequei: ${v.t.toUpperCase()}`,
    { resumo: c.resposta || '', card: { kicker: `Isso é verdade? · ${v.e} ${v.t}`, title: titulo, body: c.resposta || '', foot: '🕵️ Cole a mensagem suspeita e a gente confere' } });
}

/* =========================================================
   📰 Diário oficial da cidade (Querido Diário + IA)
   ========================================================= */
const CAT_DIARIO = { 'Compras e contratos': '🛒', 'Obras': '🚧', 'Nomeações e cargos': '👔', 'Leis e decretos': '📜', 'Saúde': '🏥', 'Educação': '🏫', 'Dinheiro e impostos': '💰', 'Concursos': '📝', 'Outros': '📌' };

async function viewDiarioEscolha(seq) {
  setTitle('Diário oficial da sua cidade');
  const my = localStorage.getItem('oqef:uf');
  const last = my && localStorage.getItem('oqef:city:' + my);
  app.innerHTML = `<div class="wrap section">
    <nav class="crumbs"><a href="#/">Início</a> / <span>Diário oficial</span></nav>
    <div class="pagehero ph-diario">
      <span class="eyebrow">📰 Diário oficial</span>
      <h1>O que a prefeitura publicou?</h1>
      <p class="lead">Toda compra, contrato, obra, lei e nomeação da prefeitura sai no Diário Oficial, num juridiquês que ninguém lê. A gente lê por você e conta o que importa.</p>
    </div>
    ${last ? `<a class="card pad mt cob-banner" href="#/diario/${my}/${last}" style="text-decoration:none"><div><h2>📍 Continuar na sua cidade</h2><p>Ver o diário oficial da última cidade que você abriu.</p></div><span class="btn btn-yellow">Abrir →</span></a>` : ''}
    <div class="card pad mt"><div class="field" style="margin:0"><label for="dUf">Estado</label>
      <select class="input" id="dUf"><option value="">Escolha…</option>${UFS.map(u => `<option value="${u.sigla}" ${u.sigla === my ? 'selected' : ''}>${esc(u.nome)}</option>`).join('')}</select></div>
      <div class="field" style="margin:12px 0 0"><label for="dCity">Cidade</label>
      <input class="input" id="dCity" placeholder="Digite o nome da cidade…" autocomplete="off" list="dCities"><datalist id="dCities"></datalist></div></div>
    <p class="fine">Os diários vêm do projeto <a href="https://queridodiario.ok.org.br" target="_blank" rel="noopener">Querido Diário</a>, da Open Knowledge Brasil, que já cobre centenas de cidades.</p>
  </div>`;
  let cities = [];
  const carregaCidades = async uf => { cities = uf ? await municipios(uf).catch(() => []) : []; if (!stale(seq)) $('#dCities').innerHTML = cities.map(c => `<option value="${esc(c.nome)}">`).join(''); };
  $('#dUf').onchange = e => { $('#dCity').value = ''; carregaCidades(e.target.value); };
  const go = () => { const uf = $('#dUf').value; const c = cities.find(c => norm(c.nome) === norm($('#dCity').value)); if (uf && c) location.hash = `#/diario/${uf}/${c.id}`; };
  $('#dCity').addEventListener('change', go);
  $('#dCity').addEventListener('keydown', e => e.key === 'Enter' && go());
  if (my) carregaCidades(my);
}

async function viewDiario(seq, uf, ibge) {
  const u = UF[uf]; if (!u) { location.hash = '#/diario'; return; }
  localStorage.setItem('oqef:uf', uf); localStorage.setItem('oqef:city:' + uf, ibge);
  app.innerHTML = `<div class="wrap section"><div class="sk" style="height:260px;border-radius:18px"></div></div>`;
  const cidade = (await municipios(uf).catch(() => [])).find(c => String(c.id) === String(ibge));
  if (stale(seq)) return;
  const cn = cidade?.nome || 'sua cidade';
  setTitle(`Diário oficial de ${cn} - ${uf}`);
  const pedir = () => sb && sb.from('resumo_pedidos').insert({ chave: `d:${ibge}` }).then(() => {}, () => {});
  const ler = async () => { const { data, error } = await withTimeout(sb.from('diarios').select('*').eq('ibge', Number(ibge)).maybeSingle(), 8000); if (error) throw error; return data; };
  let d = null, erro = null;
  try { d = sb ? await ler() : null; } catch (e) { erro = e; }
  if (stale(seq)) return;
  const velho = d && (Date.now() - new Date(d.gerado_em).getTime()) > 3 * 864e5;
  if (!erro && (!d || velho)) pedir();
  const topo = `<nav class="crumbs"><a href="#/">Início</a> / <a href="#/diario">Diário oficial</a> / <span>${esc(cn)}</span></nav>
    <div class="pagehero ph-diario"><span class="eyebrow">📰 Diário oficial · ${esc(uf)}</span><h1>O que a prefeitura de ${esc(cn)} publicou</h1>
      <div class="row" style="margin-top:12px"><a class="chip" href="#/uf/${uf}/cidade/${ibge}">🏛️ Prefeito e vereadores</a><button class="chip" id="dShare">${ICON.share} Compartilhar</button></div></div>`;
  let corpo;
  if (erro) corpo = semTabela(erro) ? emBreve('📰', 'Essa função está sendo ligada. Volte daqui a pouco.') : errorBox();
  else if (!d) corpo = `<div class="card empty"><div class="big">⏳</div><h3>Nosso robô está lendo o diário oficial de ${esc(cn)}</h3><p>Isso leva uns 5 a 10 minutos. Esta página se atualiza sozinha.</p></div>`;
  else if (!d.coberto) corpo = `<div class="card empty"><div class="big">😕</div><h3>O diário de ${esc(cn)} ainda não está no Querido Diário</h3>
      <p>O Querido Diário é um projeto aberto que junta os diários oficiais das cidades. ${esc(cn)} ainda não entrou na lista.</p>
      <div class="row" style="justify-content:center"><a class="btn btn-dark" target="_blank" rel="noopener" href="https://www.google.com/search?q=${encodeURIComponent(`diário oficial prefeitura de ${cn} ${uf}`)}">Achar o diário da cidade ${ICON.ext}</a>
      <a class="btn btn-ghost" target="_blank" rel="noopener" href="https://queridodiario.ok.org.br">Conhecer o Querido Diário ${ICON.ext}</a></div></div>`;
  else {
    const antigo = d.ultima && (Date.now() - new Date(d.ultima + 'T12:00:00').getTime()) > 30 * 864e5;
    const cats = [...new Set((d.itens || []).map(i => i.categoria))];
    corpo = `${antigo ? `<div class="alert" style="margin-bottom:14px">⚠️ O Querido Diário ainda não tem edições recentes de ${esc(cn)}. A mais nova que temos é de <b>${esc(fmtDate(d.ultima))}</b>.</div>` : ''}
      ${d.resumo ? `<div class="card pad diario-resumo"><small class="muted">Resumão ${d.periodo ? `· edições de ${esc(d.periodo.split(' a ').map(fmtDate).join(' a '))}` : ''}</small><p>${esc(d.resumo)}</p><span class="badge">🤖 Resumo automático</span></div>` : ''}
      ${(d.itens || []).length ? `${cats.length > 1 ? `<div class="row mt" id="dCats"><button class="chip on" data-k="">Tudo</button>${cats.map(k => `<button class="chip" data-k="${esc(k)}">${CAT_DIARIO[k] || '📌'} ${esc(k)}</button>`).join('')}</div>` : ''}
        <div class="grid g2 mt" id="dItens">${d.itens.map(i => `<div class="card pad dia-item" data-k="${esc(i.categoria)}">
          <div class="row" style="justify-content:space-between"><span class="badge">${CAT_DIARIO[i.categoria] || '📌'} ${esc(i.categoria)}</span><small class="muted">${esc(fmtDate(i.data))}</small></div>
          <h3><span>${esc(i.emoji || '')}</span> ${esc(i.titulo)}</h3><p>${esc(i.explica)}</p>
          ${i.url ? `<a class="chip" href="${esc(i.url)}" target="_blank" rel="noopener">Ver no diário original ${ICON.ext}</a>` : ''}</div>`).join('')}</div>`
        : `<div class="card empty"><div class="big">📰</div><h3>Ainda sem destaques explicados</h3><p>Enquanto isso, veja as edições originais logo abaixo.</p></div>`}
      ${(d.edicoes || []).length ? `<div class="sec-h mt"><div><h2>Edições recentes</h2><p>Os arquivos originais, do jeitinho que a prefeitura publicou.</p></div></div>
        <div class="card">${d.edicoes.map(e => `<a class="trend" href="${esc(e.url)}" target="_blank" rel="noopener"><span>📄</span><span>Diário de ${esc(fmtDate(e.data))}${e.extra ? ' <span class="badge yellow">edição extra</span>' : ''}</span><span class="badge">PDF ${ICON.ext}</span></a>`).join('')}</div>` : ''}
      <p class="fine">Dados: <a href="https://queridodiario.ok.org.br" target="_blank" rel="noopener">Querido Diário</a> (Open Knowledge Brasil). Os destaques são separados automaticamente por um robô (sem inteligência artificial) a partir do texto do diário e podem ter erros: confira no original. Atualizado ${esc(ago(d.gerado_em))}.</p>`;
  }
  app.innerHTML = `<div class="wrap section">${topo}<div class="mt">${corpo}</div></div>`;
  $('#dShare').onclick = () => openShare(`#/diario/${uf}/${ibge}`, `O que a prefeitura de ${cn} publicou no Diário Oficial`, `📰 Você sabe o que a prefeitura de ${cn} anda comprando e decidindo?`,
    { resumo: d?.resumo || 'Compras, contratos, obras e leis da prefeitura, sem juridiquês.', card: { kicker: `Diário oficial · ${cn}-${uf}`, title: `O que a prefeitura de ${cn} publicou`, body: d?.resumo || 'Compras, contratos, obras e leis, sem juridiquês.', foot: '📰 A gente lê o diário oficial por você' } });
  const dc = $('#dCats');
  if (dc) dc.onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; $$('#dCats .chip').forEach(x => x.classList.toggle('on', x === b)); $$('#dItens .dia-item').forEach(x => x.hidden = !!b.dataset.k && x.dataset.k !== b.dataset.k); };
  if (!erro && !d) {
    const iv = setInterval(async () => { try { if (await ler() && !stale(seq)) { clearInterval(iv); router(); } } catch {} }, 45000);
    onLeave(() => clearInterval(iv));
  }
}

/* =========================================================
   🆕 Novos eleitos: quem assume em 2027
   ========================================================= */
const POSSES = [['Presidente', '2027-01-05'], ['Governadores', '2027-01-06'], ['Senadores e deputados', '2027-02-01']];
const CARGOS_2026 = ['GOVERNADOR', 'VICE-GOVERNADOR', 'SENADOR', 'DEPUTADO FEDERAL', 'DEPUTADO ESTADUAL', 'DEPUTADO DISTRITAL'];
async function todosEleitos(filtro, cols) {
  let out = [];
  for (let i = 0; i < 6; i++) {
    let q = sb.from('eleitos').select(cols).in('cargo', CARGOS_2026).order('id').range(i * 1000, i * 1000 + 999);
    for (const [k, v] of Object.entries(filtro)) q = Array.isArray(v) ? q.in(k, v) : q.eq(k, v);
    const { data, error } = await withTimeout(q, 12000);
    if (error) throw error;
    out = out.concat(data || []);
    if (!data || data.length < 1000) break;
  }
  return out;
}

async function viewNovos(seq, ufArg) {
  const uf = ufArg || '';
  const u = uf && UF[uf];
  setTitle(u ? `Novos eleitos de ${u.nome}` : 'Novos eleitos 2027');
  const dias = d => Math.ceil((new Date(d + 'T12:00:00') - Date.now()) / 864e5);
  app.innerHTML = `<div class="wrap section">
    <nav class="crumbs"><a href="#/">Início</a> / ${u ? `<a href="#/novos">Novos eleitos</a> / <span>${esc(u.nome)}</span>` : '<span>Novos eleitos</span>'}</nav>
    <div class="pagehero ph-novos">
      <span class="eyebrow">🆕 Eleições 2026 · posse em 2027</span>
      <h1>${u ? `Quem vai representar ${esc(u.nome)} a partir de 2027` : 'Conheça quem assume em 2027'}</h1>
      <p class="lead">Quem é novato, quem foi reeleito, quanto declarou de patrimônio e de que partido é. Conhecer agora é o primeiro passo pra cobrar depois.</p>
      <div class="countdown">${POSSES.map(([q, d]) => { const n = dias(d); return `<div><b>${n > 0 ? n : '✔'}</b><small>${n > 0 ? `dias pra posse · ${q}` : `${q} já tomaram posse`}</small></div>`; }).join('')}</div>
    </div>
    <div class="card pad mt"><div class="row" style="align-items:center;gap:10px"><label for="nUf"><b>Estado</b></label>
      <select class="input sel" id="nUf"><option value="">Brasil inteiro</option>${UFS.map(x => `<option value="${x.sigla}" ${x.sigla === uf ? 'selected' : ''}>${esc(x.nome)}</option>`).join('')}</select>
      <button class="chip" id="nShare">${ICON.share} Compartilhar</button></div></div>
    <div id="nBody" class="mt"><div class="sk" style="height:320px;border-radius:18px"></div></div>
  </div>`;
  $('#nUf').onchange = e => location.hash = e.target.value ? `#/novos/${e.target.value}` : '#/novos';
  $('#nShare').onclick = () => openShare(`#/novos${uf ? '/' + uf : ''}`, u ? `Os novos eleitos de ${u.nome}` : 'Quem assume em 2027', `🆕 Você sabe quem vai te representar a partir de 2027?`,
    { resumo: 'Novatos, reeleitos, partidos e patrimônio declarado dos eleitos em 2026.', card: { kicker: 'Eleições 2026 · posse em 2027', title: u ? `Os novos eleitos de ${u.nome}` : 'Quem assume em 2027', body: 'Novatos, reeleitos, partidos e patrimônio.', foot: '🆕 Conheça antes pra cobrar depois' } });
  if (!sb) { $('#nBody').innerHTML = errorBox(); return; }
  let novos, antes;
  try {
    const f = uf ? { uf } : {};
    [novos, antes] = await Promise.all([
      todosEleitos({ ...f, ano: 2026 }, 'id,uf,cargo,nome,nome_completo,nome_norm,partido,genero,ocupacao,grau_instrucao,patrimonio,patrimonio_hist,motivos,situacao'),
      todosEleitos({ ...f, ano: [2022, 2018] }, 'uf,cargo,nome_norm,nome_completo,ano')]);
  } catch (e) { if (!stale(seq)) $('#nBody').innerHTML = errorBox(); return; }
  if (stale(seq)) return;
  if (!novos.length) { $('#nBody').innerHTML = emBreve('🗳️', 'Os eleitos de 2026 ainda não foram importados do TSE.'); return; }
  const mesmo = c => c === 'DEPUTADO DISTRITAL' ? 'DEPUTADO ESTADUAL' : c;
  // liga pelo nome de urna OU pelo nome completo (tem gente que muda o nome de urna)
  const idx = {};
  const poe = (k, a) => { if (k) (idx[k] ||= new Set()).add(a); };
  antes.forEach(a => { poe(a.uf + '|' + a.nome_norm, a); poe(a.uf + '|c|' + norm(a.nome_completo), a); });
  novos.forEach(p => {
    const ant = [...new Set([...(idx[p.uf + '|' + p.nome_norm] || []), ...(p.nome_completo ? idx[p.uf + '|c|' + norm(p.nome_completo)] || [] : [])])];
    const igual = ant.find(a => mesmo(a.cargo) === mesmo(p.cargo));
    p._status = igual ? 'reeleito' : ant.length ? 'muda' : 'novo';
    p._veio = !igual && ant.length ? ant.sort((a, b) => b.ano - a.ano)[0].cargo : null;
  });
  const grupos = [['GOVERNADOR', 'VICE-GOVERNADOR'], ['SENADOR'], ['DEPUTADO FEDERAL'], ['DEPUTADO ESTADUAL', 'DEPUTADO DISTRITAL']];
  const nomes = ['🏛️ Governo do estado', '🟦 Senado', '🟩 Câmara dos Deputados', uf === 'DF' ? '🏢 Câmara Legislativa' : '🏢 Assembleia Legislativa'];
  const legis = novos.filter(p => !['GOVERNADOR', 'VICE-GOVERNADOR'].includes(p.cargo));
  const nNovos = legis.filter(p => p._status !== 'reeleito').length;
  const mulheres = novos.filter(p => /fem/i.test(p.genero || '')).length;
  const pats = novos.map(p => Number(p.patrimonio || 0)).filter(Boolean).sort((a, b) => a - b);
  const mediana = pats.length ? pats[Math.floor(pats.length / 2)] : 0;
  const rico = [...novos].sort((a, b) => Number(b.patrimonio || 0) - Number(a.patrimonio || 0))[0];
  const depFed = novos.filter(p => p.cargo === 'DEPUTADO FEDERAL');
  const banc = {}; depFed.forEach(p => banc[p.partido || '—'] = (banc[p.partido || '—'] || 0) + 1);
  const bancTop = Object.entries(banc).sort((a, b) => b[1] - a[1]).slice(0, 10);
  const statusBadge = p => p._status === 'reeleito' ? '<span class="badge camara">🔁 Reeleito(a)</span>'
    : p._status === 'muda' ? `<span class="badge senado">↗️ Era ${esc((CARGO_LABEL[p._veio] || p._veio || '').toLowerCase())}</span>` : '<span class="badge yellow">🆕 Novo no cargo</span>';
  const card = p => `<a class="card pcard ncard" href="#/p/local/${esc(p.id)}" data-st="${p._status}" data-n="${esc(norm(p.nome))}">
      <div class="ph">${esc(initials(p.nome))}</div>
      <span><b>${esc(p.nome)}</b><small>${esc(p.partido || 'sem partido')} · ${esc(CARGO_LABEL[p.cargo] || p.cargo)}${uf ? '' : ` · ${esc(p.uf)}`}</small>
      <span class="row" style="gap:4px;margin-top:4px">${statusBadge(p)}${(p.motivos || []).length ? '<span class="badge red">🚩 TSE</span>' : ''}</span>
      ${p.patrimonio ? `<small>Patrimônio declarado: <b>${moneyCurto(p.patrimonio)}</b></small>` : ''}</span></a>`;
  const stats = `<div class="stats">
      <div class="card stat"><small>Cadeiras ${uf ? `de ${esc(u.nome)}` : 'em jogo'}</small><b>${fmtN(novos.length)}</b><span>governo, Senado, Câmara e ${uf === 'DF' ? 'Câmara Legislativa' : 'Assembleias'}</span></div>
      <div class="card stat stat-fun"><small>Renovação no Legislativo</small><b>${pctN(nNovos, legis.length)}%</b><span>${fmtN(nNovos)} de ${fmtN(legis.length)} não ocupavam a mesma cadeira</span></div>
      <div class="card stat"><small>Mulheres eleitas</small><b>${pctN(mulheres, novos.length)}%</b><span>${fmtN(mulheres)} de ${fmtN(novos.length)}</span></div>
      <div class="card stat"><small>Patrimônio típico (mediana)</small><b>${moneyCurto(mediana)}</b>${rico ? `<span>Maior: ${esc(rico.nome)} · ${moneyCurto(rico.patrimonio)}</span>` : ''}</div>
    </div>`;
  const bancadas = bancTop.length ? `<div class="card pad mt"><h3 style="font-size:18px;margin-bottom:10px">Bancadas na Câmara dos Deputados${uf ? ` (vagas de ${esc(u.nome)})` : ''}</h3>
      ${bancTop.map(([p, n]) => `<div class="tipo-row" style="cursor:default"><span>${esc(p)}</span><b>${n}</b>${bar(n, bancTop[0][1], 'camara')}</div>`).join('')}</div>` : '';
  let corpo;
  if (!uf) {
    const govs = novos.filter(p => p.cargo === 'GOVERNADOR').sort((a, b) => a.uf.localeCompare(b.uf));
    corpo = `${stats}${bancadas}
      <div class="sec-h mt"><div><h2>🏛️ Os 27 governadores eleitos</h2><p>Escolha um estado lá em cima pra ver senadores e deputados.</p></div></div>
      <div class="grid gcards">${govs.map(card).join('')}</div>`;
  } else {
    corpo = `${stats}
      <div class="toolbar mt"><input class="input" id="nFlt" placeholder="Buscar pelo nome…" aria-label="Buscar pelo nome">
        <div class="row" id="nSt"><button class="chip on" data-s="">Todos</button><button class="chip" data-s="novo">🆕 Novos no cargo</button><button class="chip" data-s="reeleito">🔁 Reeleitos</button><button class="chip" data-s="muda">↗️ Mudaram de cargo</button></div></div>
      ${grupos.map((g, i) => { const l = novos.filter(p => g.includes(p.cargo)).sort((a, b) => (a.cargo > b.cargo ? 1 : a.cargo < b.cargo ? -1 : a.nome.localeCompare(b.nome))); return l.length ? `<div class="sec-h mt"><div><h2>${nomes[i]}</h2><p>${l.length} eleito${l.length > 1 ? 's' : ''}</p></div></div><div class="grid gcards" data-grp>${l.map(card).join('')}</div>` : ''; }).join('')}
      ${bancadas}`;
  }
  $('#nBody').innerHTML = corpo + `<p class="fine mt">Fonte: TSE (dados abertos das eleições de 2026, 2022 e 2018). “Reeleito” e “novo no cargo” comparam o nome de urna e o nome completo com os eleitos de 2022 (e de 2018 no Senado). Patrimônio é o que o próprio candidato declarou ao TSE.</p>`;
  let st = '';
  const filtra = () => { const q = norm($('#nFlt')?.value); $$('.ncard', $('#nBody')).forEach(c => c.hidden = (st && c.dataset.st !== st) || (q && !c.dataset.n.includes(q))); };
  $('#nFlt')?.addEventListener('input', filtra);
  const ns = $('#nSt'); if (ns) ns.onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; st = b.dataset.s; $$('#nSt .chip').forEach(x => x.classList.toggle('on', x === b)); filtra(); };
}

/* =========================================================
   Explica pra mim: resumo lúdico de PL, PEC, MP, votações e pautas
   1) tradutor de juridiquês instantâneo (regras, sem custo)
   2) explicação caprichada por IA (tabela resumos, feita pelo GitHub Actions)
   ========================================================= */
const APELIDO_LEI = {
  '8069/1990': 'o ECA (Estatuto da Criança e do Adolescente)', '9394/1996': 'a LDB (a lei que organiza a educação do país)',
  '8078/1990': 'o Código de Defesa do Consumidor', '9503/1997': 'o Código de Trânsito', '10406/2002': 'o Código Civil',
  '2848/1940': 'o Código Penal', '3689/1941': 'o Código de Processo Penal', '5452/1943': 'a CLT (as leis do trabalho)',
  '8213/1991': 'a lei dos benefícios do INSS', '8212/1991': 'a lei que banca a Previdência', '11340/2006': 'a Lei Maria da Penha',
  '10741/2003': 'o Estatuto da Pessoa Idosa', '13146/2015': 'o Estatuto da Pessoa com Deficiência', '8080/1990': 'a lei do SUS',
  '12965/2014': 'o Marco Civil da Internet', '13709/2018': 'a LGPD (lei de proteção de dados)', '9504/1997': 'a Lei das Eleições',
  '4737/1965': 'o Código Eleitoral', '9096/1995': 'a Lei dos Partidos', '11343/2006': 'a Lei de Drogas', '10826/2003': 'o Estatuto do Desarmamento',
  '8112/1990': 'o estatuto dos servidores federais', '14133/2021': 'a Lei de Licitações', '8666/1993': 'a antiga Lei de Licitações',
  '101/2000': 'a Lei de Responsabilidade Fiscal', '9605/1998': 'a Lei de Crimes Ambientais', '12651/2012': 'o Código Florestal',
  '7210/1984': 'a Lei de Execução Penal', '13105/2015': 'o Código de Processo Civil', '5172/1966': 'o Código Tributário',
  '8429/1992': 'a Lei de Improbidade', '12527/2011': 'a Lei de Acesso à Informação', '11101/2005': 'a Lei de Falências',
  '12846/2013': 'a Lei Anticorrupção', '9099/1995': 'a lei dos Juizados Especiais', '12305/2010': 'a lei do lixo (resíduos sólidos)',
  '14026/2020': 'o Marco do Saneamento', '11445/2007': 'a lei do saneamento', '9610/1998': 'a Lei de Direitos Autorais',
  '12850/2013': 'a lei contra o crime organizado', '8072/1990': 'a Lei de Crimes Hediondos', '7716/1989': 'a lei contra o racismo',
  '6938/1981': 'a lei do meio ambiente', '9433/1997': 'a lei das águas', '7565/1986': 'o código da aviação', '8742/1993': 'a LOAS (assistência social)',
  '11124/2005': 'a lei da moradia popular', '13460/2017': 'o código do usuário de serviço público', '14597/2023': 'a Lei Geral do Esporte', '12529/2011': 'a lei da concorrência (a do CADE)', '13303/2016': 'a Lei das Estatais', '9472/1997': 'a Lei Geral de Telecomunicações', '14300/2022': 'a lei da energia solar em casa', '10257/2001': 'o Estatuto da Cidade', '9532/1997': 'uma lei de impostos federais', '7998/1990': 'a lei do seguro-desemprego'
};
const TIPO_XP = {
  PL:  { n: 'Projeto de Lei', e: '💡', t: 'É uma ideia de lei. Pra valer, precisa passar na Câmara, no Senado e ganhar a assinatura (sanção) do Presidente.',
         c: ['💡 Alguém propõe', '🏛️ Câmara vota', '🔁 Senado vota', '✍️ Presidente assina', '✅ Vira lei'],
         q: { afirmacao: 'Se a Câmara aprovar, o projeto já vira lei.', verdade: false, explica: 'Ainda falta o Senado aprovar e o Presidente sancionar. É tipo passar de fase num jogo: são várias.' } },
  PLP: { n: 'Projeto de Lei Complementar', e: '🧩', t: 'Lei que detalha algo que a Constituição mandou regulamentar. Precisa de mais votos: metade +1 de TODOS os deputados (257) e senadores (41).',
         c: ['💡 Alguém propõe', '🏛️ Câmara (257 votos)', '🔁 Senado (41 votos)', '✍️ Presidente assina', '✅ Vira lei'],
         q: { afirmacao: 'Um projeto de lei complementar precisa de mais votos do que um projeto de lei comum.', verdade: true, explica: 'Ele precisa da maioria de todos os parlamentares, não só de quem está presente na sessão.' } },
  PEC: { n: 'Proposta de Emenda à Constituição', e: '📜', t: 'Muda a Constituição, a lei mais importante do país. É difícil: precisa de 3/5 dos votos (308 deputados e 49 senadores), duas vezes em cada Casa.',
         c: ['💡 Alguém propõe', '🏛️ Câmara: 2 turnos', '🔁 Senado: 2 turnos', '📜 Congresso promulga', '✅ Vale'],
         q: { afirmacao: 'Pra valer, uma PEC precisa da assinatura do Presidente.', verdade: false, explica: 'Quem promulga a PEC é o próprio Congresso. O Presidente nem pode vetar!' } },
  MPV: { n: 'Medida Provisória', e: '⚡', t: 'O Presidente cria e ela já vale na hora. Mas é "provisória": o Congresso tem até 120 dias pra aprovar, senão ela perde a validade.',
         c: ['⚡ Presidente publica', '⏱️ Já vale', '🏛️ Câmara vota', '🔁 Senado vota', '✅ Vira lei (ou cai)'],
         q: { afirmacao: 'Medida provisória já vale antes de o Congresso votar.', verdade: true, explica: 'Vale desde que é publicada. Se o Congresso não aprovar em até 120 dias, ela cai.' } },
  PDL: { n: 'Projeto de Decreto Legislativo', e: '✋', t: 'Decisão só do Congresso, sem passar pelo Presidente. Serve pra aprovar acordos com outros países ou derrubar decretos do governo que passaram do limite.',
         c: ['💡 Alguém propõe', '🏛️ Câmara vota', '🔁 Senado vota', '📜 Congresso promulga', '✅ Vale'],
         q: { afirmacao: 'O Congresso pode derrubar um decreto do Presidente.', verdade: true, explica: 'Se o decreto passar dos limites da lei, o Congresso pode sustar (cancelar) com um PDL.' } },
  PRC: { n: 'Projeto de Resolução', e: '🏠', t: 'Mexe nas regras internas da própria Casa (como funciona a Câmara ou o Senado). Não passa pelo Presidente.', c: null,
         q: { afirmacao: 'Projeto de resolução muda a vida de todo mundo, como uma lei.', verdade: false, explica: 'Ele vale pra dentro da Casa: regras, cargos, funcionamento. É o "regimento do condomínio".' } },
  PLN: { n: 'Projeto de Lei do Orçamento', e: '💸', t: 'Mexe no Orçamento: a planilha de gastos do governo. É votado pelo Congresso Nacional (deputados e senadores juntos).', c: null,
         q: { afirmacao: 'O governo pode gastar dinheiro que não está no Orçamento quando quiser.', verdade: false, explica: 'Gasto fora do previsto precisa de autorização do Congresso, muitas vezes por um PLN.' } },
  REQ: { n: 'Requerimento', e: '🙋', t: 'É um pedido formal: votar algo com urgência, convidar um ministro, pedir informações… Não cria lei.', c: null,
         q: { afirmacao: 'Requerimento aprovado vira lei.', verdade: false, explica: 'É só um pedido sobre o andamento dos trabalhos. Lei mesmo, não.' } },
  GASTO: { n: 'Gasto público', e: '💸', t: 'Não é um projeto: é dinheiro público sendo gasto. Quem fiscaliza são os Tribunais de Contas, o Ministério Público e… você!', c: null,
         q: { afirmacao: 'Qualquer pessoa pode pedir informações sobre um gasto público.', verdade: true, explica: 'É a Lei de Acesso à Informação: dinheiro público, informação pública. Dá pra pedir pela internet.' } },
  LEI: { n: 'Lei', e: '✅', t: 'Já é lei: foi aprovada e sancionada (ou promulgada). Agora vale pra todo mundo.', c: null,
         q: { afirmacao: 'Uma lei que já está valendo não pode mais ser mudada.', verdade: false, explica: 'Pode sim! Outra lei pode mudar ou revogar. E o STF pode derrubar se ela for contra a Constituição.' } },
  DECRETO: { n: 'Decreto', e: '🖊️', t: 'Uma ordem assinada pelo Presidente (ou governador/prefeito) pra pôr uma lei em prática. Não passa pelo Congresso.', c: null,
         q: { afirmacao: 'O Congresso pode derrubar um decreto do Presidente.', verdade: true, explica: 'Se o decreto passar dos limites da lei, o Congresso pode sustar (cancelar) com um decreto legislativo.' } },
  LOCAL: { n: 'Proposta legislativa', e: '🏛️', t: 'Uma proposta apresentada numa casa legislativa. Pra valer, precisa ser aprovada em plenário e, se for lei, sancionada pelo Executivo.', c: null,
         q: { afirmacao: 'Toda proposta apresentada acaba virando lei.', verdade: false, explica: 'A maioria nunca chega a ser votada! Por isso vale acompanhar e fazer barulho.' } }
};
const ALIAS_TIPO = { PLS: 'PL', PLC: 'PL', PLV: 'PL', MP: 'MPV', PDS: 'PDL', PDC: 'PDL', PRS: 'PRC', RIC: 'REQ', INC: 'REQ' };
function tipoXp(sigla) {
  const m = /^\s*(PLP|PLN|PLV|PLS|PLC|PL|PEC|MPV|MP|PDL|PDS|PDC|PRC|PRS|REQ|RIC|INC)\b/i.exec(sigla || '');
  if (!m) return TIPO_XP.LOCAL;
  const k = m[1].toUpperCase();
  return TIPO_XP[ALIAS_TIPO[k] || k] || TIPO_XP.LOCAL;
}
const TEMA_XP = [
  [/homenag|denomina|t[íi]tulo de|her[óo]is|cidad[ãa]o honor/i, '🏅'], [/dia nacional|semana nacional|m[êe]s nacional|calend[áa]rio/i, '📅'],
  [/crian[çc]a|adolescen|infan/i, '🧒'], [/escola|educa[çc]|ensino|professor|universid|estudant/i, '🏫'], [/sa[úu]de|sus\b|m[ée]dic|hospital|vacina|doen[çc]/i, '🏥'],
  [/imposto|tribut|al[íi]quota|isen[çc]|icms|ipi\b|irpf|renda/i, '💰'], [/cr[ée]dito|or[çc]ament|dota[çc]/i, '💸'], [/tr[âa]nsito|ve[íi]culo|motoris|cnh|rodovi/i, '🚗'],
  [/mulher|viol[êe]ncia dom[ée]stica|feminic/i, '👩'], [/idos/i, '👵'], [/defici[êe]n|autis/i, '♿'], [/arma|muni[çc]/i, '🔫'],
  [/ambient|florest|clima|polui|desmat/i, '🌳'], [/internet|digit|plataforma|big tech|rede social|dados pessoais|intelig[êe]ncia artificial/i, '📱'],
  [/pol[íi]cia|crime|pena\b|penal|pris[ãa]o|reclus/i, '🚔'], [/sal[áa]rio|trabalh|emprego|clt/i, '👷'], [/aposentad|previd|inss/i, '👴'],
  [/animal|animais|pet\b|c[ãa]es|gatos/i, '🐶'], [/elei[çc]|partido|voto|candidat/i, '🗳️'], [/agro|rural|agricult|pecu[áa]r/i, '🌾'],
  [/energia|el[ée]tric|combust/i, '💡'], [/[áa]gua|saneamento|esgoto/i, '🚰'], [/transporte|[ôo]nibus|metr[ôo]/i, '🚌'], [/esport|futebol/i, '⚽'],
  [/cultura|arte|m[úu]sica|cinema/i, '🎭'], [/acordo|tratado|conven[çc][ãa]o|rep[úu]blica d/i, '🌍'], [/consumid|compra|banco|juros|cr[ée]dito consign/i, '🛒'],
  [/moradia|habita[çc]|aluguel/i, '🏠'], [/celular|iphone|smartphone/i, '📱']
];
const temaXp = t => (TEMA_XP.find(([r]) => r.test(t || '')) || [, '📜'])[1];
const GLOSS_XP = [
  [/e d[áa] outras provid[êe]ncias/i, '"E dá outras providências"', 'É o "etc." dos políticos 😄: avisa que o texto mexe em mais umas coisinhas.'],
  [/\bart(igo)?s?\.?\s*\d/i, 'Artigo', 'Cada regra numerada de uma lei. Mexer num artigo é trocar uma regra específica.'],
  [/\bincis/i, 'Inciso', 'Um subitem dentro de um artigo (aqueles I, II, III…).'],
  [/§|par[áa]grafo/i, 'Parágrafo (§)', 'Um complemento ou exceção dentro de um artigo.'],
  [/\bcaput\b/i, 'Caput', 'A "cabeça" do artigo: o texto principal, antes dos itens.'],
  [/Poder Executivo/i, 'Poder Executivo', 'O governo: presidente, governador ou prefeito, com seus ministérios e secretarias.'],
  [/lei complementar/i, 'Lei complementar', 'Lei que detalha a Constituição. Precisa de mais votos pra passar.'],
  [/cr[ée]dito (extraordin|especial|suplement)/i, 'Crédito extra', 'Dinheiro a mais no Orçamento, fora do que estava planejado.'],
  [/tribut/i, 'Tributo', 'Qualquer imposto, taxa ou contribuição que a gente paga ao governo.'],
  [/al[íi]quota/i, 'Alíquota', 'A porcentagem do imposto. Alíquota de 10% = R$ 10 a cada R$ 100.'],
  [/isen[çc]/i, 'Isenção', 'Quando alguém fica dispensado de pagar um imposto.'],
  [/tipific/i, 'Tipificar', 'Escrever na lei que uma conduta é crime.'],
  [/reclus[ãa]o|deten[çc][ãa]o/i, 'Reclusão / detenção', 'Tipos de prisão. Reclusão é a mais dura (pode começar no regime fechado).'],
  [/\bUni[ãa]o\b/, 'União', 'O governo federal, lá de Brasília.'],
  [/urg[êe]ncia/i, 'Urgência', 'Fura-fila: o projeto pula etapas e vai direto pro plenário.'],
  [/substitutivo/i, 'Substitutivo', 'Uma versão nova do texto, reescrita pelo relator.'],
  [/emenda(?! constitucional| à constitui)/i, 'Emenda', 'Uma mudança proposta no texto do projeto.'],
  [/requerimento/i, 'Requerimento', 'Um pedido formal: "vamos votar isso antes", "queremos explicações do ministro"…'],
  [/destaque/i, 'Destaque', 'Pedido pra votar um pedaço do texto separado do resto.'],
  [/reda[çc][ãa]o final/i, 'Redação final', 'A revisão do texto aprovado, pra acertar a escrita.'],
  [/san[çc][ãa]o|sancion/i, 'Sanção', 'Quando o Presidente assina e o projeto vira lei.'],
  [/\bveto|vetad/i, 'Veto', 'Quando o Presidente diz "não" a tudo ou a um pedaço. O Congresso pode derrubar o veto.'],
  [/promulg/i, 'Promulgação', 'O "carimbo final" que faz a lei ou a emenda começar a valer.'],
  [/\bdecreto\b(?!-)/i, 'Decreto', 'Uma ordem assinada pelo presidente (ou governador/prefeito) pra pôr uma lei em prática.'],
  [/vig[êe]ncia|em vigor/i, 'Entrar em vigor', 'Começar a valer de verdade.'],
  [/\bFundeb\b/i, 'Fundeb', 'O fundo que paga boa parte das escolas públicas.'],
  [/mun[íi]cípio/i, 'Município', 'A cidade (e a prefeitura dela).']
];
function glossXp(t) { return GLOSS_XP.filter(([r]) => r.test(t || '')).slice(0, 5).map(([, termo, significa]) => ({ termo, significa })); }

// "de/em/por/a" + "o/a ..." do jeito que a gente fala
function contrai(prep, frase) {
  const art = /^(o|a|os|as)\s/i.exec(frase); if (!art) return `${prep} ${frase}`.trim();
  const a = art[1].toLowerCase(), resto = frase.slice(art[0].length);
  const map = { de: { o: 'do', a: 'da', os: 'dos', as: 'das' }, em: { o: 'no', a: 'na', os: 'nos', as: 'nas' }, por: { o: 'pelo', a: 'pela', os: 'pelos', as: 'pelas' }, a: { o: 'ao', a: 'à', os: 'aos', as: 'às' }, '': { o: 'o', a: 'a', os: 'os', as: 'as' } };
  return `${(map[prep] || map[''])[a]} ${resto}`;
}
const PREP_DE = { a: '', 'à': 'a', da: 'de', do: 'de', na: 'em', no: 'em', pela: 'por', pelo: 'por', 'ao': 'a' };

function traduzEmenta(ementa, sigla) {
  let e = String(ementa || '').replace(/\s+/g, ' ').trim();
  const leis = [];
  // "a Lei nº 9.394, de 20 de dezembro de 1996, que estabelece ..." -> "a LDB (...)"
  e = e.replace(/\b(?:(a|à|da|na|pela|do|no|pelo|ao)\s+)?(Decreto-Lei|Lei Complementar|Lei)\s+n[º°o.]*\s*([\d.]+)\s*,?\s*de\s+\d{1,2}[º°o]?\s+de\s+[a-zç]+\s+de\s+(\d{4})(\s*\([^)]{2,60}\))?(,\s+que\s+[^,;]{3,160},?)?/gi,
    (all, prep, tipo, num, ano, paren, que) => {
      const k = `${num.replace(/\./g, '')}/${ano}`, ap = APELIDO_LEI[k];
      const nome = ap || `${/^decreto/i.test(tipo) ? 'o' : 'a'} ${tipo} ${num}/${ano}`;
      leis.push(nome);
      const p = prep ? PREP_DE[prep.toLowerCase()] : null;
      const txt = p == null ? nome.replace(/^(o|a)\s/, '') : contrai(p, nome);
      return txt + (ap ? (que && /,$/.test(que) ? ', ' : '') : (que || ''));
    });
  e = e.replace(/,?\s*e d[áa] outras provid[êe]ncias\.?/i, '.')
    .replace(/o Poder Executivo/gi, 'o governo').replace(/Poder P[úu]blico/gi, 'governo')
    .replace(/no [âa]mbito d([oa]s?)/gi, 'dentro d$1').replace(/para dispor sobre/gi, 'para tratar de')
    .replace(/,\s*disp[õo]e sobre/gi, ', tratando de').replace(/a fim de/gi, 'para').replace(/mediante/gi, 'por meio de').replace(/nos termos d([oa]s?)/gi, 'conforme $1')
    .replace(/\barts?\.\s*/gi, m => /s\./i.test(m) ? 'artigos ' : 'artigo ').replace(/§\s*/g, 'parágrafo ')
    .replace(/Constitui[çc][ãa]o Federal/gi, 'Constituição').replace(/\.\.+$/, '.').trim();
  if (e && !/[.!?]$/.test(e)) e += '.';
  const tx = norm(ementa), lei = leis[0];
  const para = (/\bpara\s+(.{8,150}?)(?:[.;]|,\s*e\s|$)/i.exec(e) || [])[1];
  let frase;
  if (/^(altera|acrescenta|inclui|modifica|da nova redacao|insere|revoga)\b/.test(tx) && (/constitui/.test(tx) || /^\s*PEC\b/i.test(sigla || ''))) frase = 'Quer mudar um pedaço da Constituição, a lei mais importante do país' + (para ? `, para ${para}` : '') + '.';
  else if (/^(altera|acrescenta|inclui|modifica)\b/.test(tx)) frase = `Quer mexer ${lei ? contrai('em', lei) : 'numa lei que já existe'}${para ? `, para ${para}` : ''}.`;
  else if (/^(denomina|da a denominacao)/.test(tx)) frase = 'É uma homenagem: dá nome a uma estrada, ponte, prédio ou obra pública. 🏷️';
  else if (/^(confere|concede|declara|inscreve)\b/.test(tx) && /(titulo|heroi|patrono|patrimonio|capital nacional|honor)/.test(tx)) frase = 'É uma homenagem oficial: um título, um patrono ou um reconhecimento.';
  else if (/^institui\b/.test(tx) && /(dia|semana|mes) (nacional|estadual|municipal)/.test(tx)) frase = 'Cria uma data comemorativa no calendário. 📅';
  else if (/^abre\b.*credito/.test(tx)) frase = 'Libera dinheiro extra do Orçamento pro governo gastar. 💸';
  else if (/^aprova o texto/.test(tx)) frase = 'Aprova um acordo do Brasil com outro(s) país(es). 🌍';
  else if (/^susta\b/.test(tx)) frase = 'Quer derrubar uma decisão do governo (um decreto ou portaria). ✋';
  else if (/^revoga\b/.test(tx)) frase = 'Quer apagar uma regra que existe hoje. 🧽';
  else if (/^autoriza\b/.test(tx)) frase = 'Dá sinal verde pra alguém (geralmente o governo) fazer algo. 🟢';
  else if (/^(veda|proibe)\b/.test(tx)) frase = 'Quer proibir uma coisa. 🚫';
  else if (/(tipifica|aumenta a pena|agrava a pena|novo crime|torna crime)/.test(tx)) frase = 'Mexe nas punições: cria crime ou aumenta pena. ⚖️';
  else if (/^(dispoe|dispõe) sobre\b/.test(tx)) frase = `Cria regras sobre ${e.replace(/^disp[õo]e sobre\s+/i, '').split(/[;,.]/)[0]}.`;
  else if (/^(institui|cria)\b/.test(tx)) frase = `Cria ${e.replace(/^(institui|cria)\s+/i, '').split(/[;,.]/)[0]}.`;
  else frase = e.split(/(?<=[.;])\s/)[0];
  if (frase.length > 190) frase = frase.slice(0, 185).replace(/\s\S*$/, '') + '…';
  // troca verbos difíceis no começo do texto completo
  e = e.replace(/^Disp[õo]e sobre/i, 'Trata de').replace(/^Institui/i, 'Cria').replace(/^Altera/i, 'Muda').replace(/^Acrescenta/i, 'Acrescenta')
    .replace(/^Estabelece/i, 'Define').replace(/^Revoga/i, 'Cancela').replace(/^Veda/i, 'Proíbe').replace(/^Susta/i, 'Derruba');
  const fala = t => t.replace(/\b(de|em|por) (o|a|os|as) /gi, (m, p, a) => contrai(p.toLowerCase(), a.toLowerCase() + ' ').trim() + ' ').replace(/\s+([,.;])/g, '$1').replace(/\s{2,}/g, ' ');
  return { emoji: temaXp(ementa), frase: fala(frase), o_que_muda: fala(e), palavras: glossXp(ementa) };
}

function xpData(o) { return esc(JSON.stringify({ c: o.c, s: o.s || '', k: o.k || '', e: String(o.e || '').slice(0, 1800), t: o.t || '', l: o.l || '' })); }
const TIPO_PAUTA_XP = { pec: 'PEC', pl: 'PL', plp: 'PLP', mp: 'MPV', lei: 'LEI', decreto: 'DECRETO', gasto: 'GASTO' };
const xpBtn = (o, big) => big
  ? `<button type="button" class="xp-btn big" data-explica="${xpData(o)}"><span class="xp-ico">🧠</span> Explica pra mim <small>sem juridiquês</small></button>`
  : `<span role="button" tabindex="0" class="xp-btn" data-explica="${xpData(o)}" title="Explica pra mim, sem juridiquês">🧠 Explica</span>`;
const chaveVot = v => (v.proposicao_id && (v.casa === 'camara' || v.casa === 'senado')) ? `m:${v.casa}:${v.proposicao_id}` : `v:${v.id}`;

const xpCache = {};
async function openExplica(o) {
  const tipo = TIPO_XP[o.k] || tipoXp(o.s);
  const inst = traduzEmenta(o.e, o.s);
  let r = xpCache[o.c] || null;
  const sheet = openModal(`<div class="xp"><div class="xp-hero"><button class="x" aria-label="Fechar">×</button><div class="xp-in"></div></div><div class="xp-body"></div></div>`, 'sheet-xp');
  const draw = (ai, pedido) => {
    const d = ai || inst;
    const cards = [
      ['🤔', 'O que muda?', d.o_que_muda],
      ai && ['😃', 'Quem ganha?', ai.quem_ganha],
      ai && ['😬', 'Quem perde ou paga?', ai.quem_perde],
      ai && ['🏠', 'Na sua vida', ai.na_sua_vida],
      [tipo.e, `Que bicho é esse? ${tipo.n}`, tipo.t, tipo.c],
      d.palavras?.length && ['📖', 'Palavras difíceis', null, null, d.palavras]
    ].filter(Boolean);
    const quiz = ai?.quiz || tipo.q;
    $('.xp-in', sheet).innerHTML = `<div class="xp-emoji">${esc(d.emoji || '📜')}</div>
      <small class="pop-kick">🧠 Explica pra mim${o.s ? ' · ' + esc(o.s) : ''}</small>
      <p class="xp-na">Na real:</p><h3 class="xp-frase" aria-live="polite"></h3>
      <span class="xp-tag">${ai ? '🤖 Explicado por IA' : '⚡ Tradução automática'}</span>`;
    const h = $('.xp-frase', sheet), txt = d.frase || '';
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) h.textContent = txt;
    else { let k = 0; const tick = () => { if (!h.isConnected) return; h.textContent = txt.slice(0, k += 2); if (k < txt.length) setTimeout(tick, 16); }; tick(); }
    $('.xp-body', sheet).innerHTML = `
      ${pedido ? `<div class="xp-note">⏳ Pedimos uma explicação caprichada pra nossa IA (quem ganha, quem perde, exemplo do dia a dia). Fica pronta em alguns minutos: volte depois!</div>` : ''}
      <p class="xp-hint">Toque nas cartas pra descobrir 👇</p>
      <div class="xp-cards">${cards.map(([e, t, body, trilha, pal], i) => `<button type="button" class="xp-card${i === 0 ? ' open' : ''}" aria-expanded="${i === 0}">
          <span class="xp-ch"><b>${esc(e)}</b>${esc(t)}<i>＋</i></span>
          <span class="xp-cb">${body ? `<span>${esc(body)}</span>` : ''}
            ${trilha ? `<span class="xp-trilha">${trilha.map(s => `<em>${esc(s)}</em>`).join('<s>→</s>')}</span>` : ''}
            ${pal ? `<span class="xp-pal">${pal.map(p => `<span><b>${esc(p.termo)}</b> ${esc(p.significa)}</span>`).join('')}</span>` : ''}</span>
        </button>`).join('')}</div>
      <div class="xp-quiz"><small class="pop-kick">🎯 Verdade ou mito?</small><p>${esc(quiz.afirmacao)}</p>
        <div class="row"><button class="btn btn-ghost" data-q="1">✅ Verdade</button><button class="btn btn-ghost" data-q="0">❌ Mito</button></div><div class="xp-qr" aria-live="polite"></div></div>
      ${o.t ? '<div id="xpThermo"></div>' : ''}
      <details class="xp-orig"><summary>📄 Ver o texto oficial (com juridiquês)</summary><p>${esc(o.e || 'Sem texto oficial.')}</p></details>
      <div class="row xp-acts"><button class="btn btn-yellow" id="xpShare">${ICON.share} Mandar essa explicação</button>${o.l && !location.hash.startsWith(o.l) ? `<a class="btn btn-ghost" href="${esc(o.l)}">Ver o projeto →</a>` : ''}</div>
      <p class="xp-aviso">${ai ? 'Resumo simplificado feito por inteligência artificial a partir do texto oficial. Pode ter erros: na dúvida, confira o texto oficial.' : 'Tradução automática do texto oficial, feita por regras simples. Na dúvida, confira o texto oficial.'}</p>`;
    $$('.xp-card', sheet).forEach(c => c.onclick = () => { const on = c.classList.toggle('open'); c.setAttribute('aria-expanded', on); });
    $$('[data-q]', sheet).forEach(b => b.onclick = () => {
      const ok = (b.dataset.q === '1') === !!quiz.verdade;
      $$('[data-q]', sheet).forEach(x => { x.disabled = true; x.classList.toggle('btn-dark', x === b); });
      $('.xp-qr', sheet).innerHTML = `<div class="xp-res ${ok ? 'ok' : 'no'}"><b>${ok ? '🎉 Acertou!' : '😅 Quase!'} É ${quiz.verdade ? 'VERDADE' : 'MITO'}.</b> ${esc(quiz.explica)}</div>`;
      if (ok) { const f = document.createElement('div'); f.className = 'xp-confete'; f.innerHTML = '🎉✨🎊⭐🎉'.split('').filter(c => c.trim()).map((c, i) => `<i style="--i:${i}">${c}</i>`).join(''); $('.xp-quiz', sheet).appendChild(f); setTimeout(() => f.remove(), 1400); }
    });
    if (o.t) mountThermo($('#xpThermo', sheet), o.t, `${o.s} — ${String(o.e || '').slice(0, 100)}`, 'E aí, você apoia essa ideia?');
    $('#xpShare', sheet).onclick = () => openShare(o.l || location.hash, `${o.s}: ${d.frase}`, `🧠 Entenda em 10 segundos${o.s ? ': ' + o.s : ''}`,
      { resumo: `${d.frase} ${d.o_que_muda || ''}`.slice(0, 400), card: { kicker: `🧠 Explica pra mim${o.s ? ' · ' + o.s : ''}`, title: d.frase, body: d.o_que_muda || '', foot: '😎 Política sem juridiquês' } });
    $$('a[href^="#/"]', sheet).forEach(a => a.addEventListener('click', () => closeModal()));
  };
  draw(r, false);
  if (r || !sb || !o.c) return;
  try {
    const { data } = await withTimeout(sb.from('resumos').select('*').eq('chave', o.c).maybeSingle(), 6000);
    if (!sheet.isConnected) return;
    if (data) { xpCache[o.c] = data; draw(data, false); return; }
    const { error } = await withTimeout(sb.from('resumo_pedidos').insert({ chave: o.c }), 6000);
    if (sheet.isConnected && (!error || error.code === '23505')) $('.xp-body', sheet).insertAdjacentHTML('afterbegin', `<div class="xp-note">⏳ Pedimos uma explicação caprichada pra nossa IA (quem ganha, quem perde, exemplo do dia a dia). Fica pronta em alguns minutos: volte depois!</div>`);
  } catch {}
}
// funciona até dentro dos cartões-link (não abre o link, abre a explicação)
document.addEventListener('click', e => {
  const b = e.target.closest('[data-explica]'); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  try { openExplica(JSON.parse(b.dataset.explica)); } catch {}
}, true);
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('span[data-explica]')) { e.preventDefault(); e.stopPropagation(); e.target.click(); }
}, true);

/* =========================================================
   Tutorial: como funciona a política (botão amarelo na borda)
   ========================================================= */
const CAPITAIS = {
  AC:'Rio Branco', AL:'Maceió', AP:'Macapá', AM:'Manaus', BA:'Salvador', CE:'Fortaleza', ES:'Vitória', GO:'Goiânia',
  MA:'São Luís', MT:'Cuiabá', MS:'Campo Grande', MG:'Belo Horizonte', PA:'Belém', PB:'João Pessoa', PR:'Curitiba',
  PE:'Recife', PI:'Teresina', RJ:'Rio de Janeiro', RN:'Natal', RS:'Porto Alegre', RO:'Porto Velho', RR:'Boa Vista',
  SC:'Florianópolis', SP:'São Paulo', SE:'Aracaju', TO:'Palmas'
};
const ART_UF = { o: 'AC AP AM CE DF ES MA MT MS PA PR PI RJ RN RS TO', a: 'BA PB' };
// "no Amazonas", "na Bahia", "em São Paulo" / "do Amazonas", "da Bahia", "de São Paulo"
const prepUF = (uf, p = 'em') => { const n = UF[uf]?.nome || uf; const a = ART_UF.o.includes(uf) ? 'o' : ART_UF.a.includes(uf) ? 'a' : ''; return (p === 'em' ? (a ? 'n' + a : 'em') : 'd' + (a || 'e')) + ' ' + n; };
const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
const tutCache = {};
function dadosTutorial(uf) {
  if (tutCache[uf]) return tutCache[uf];
  const cap = CAPITAIS[uf] || null;
  const q = (fn) => sb ? withTimeout(fn(), 8000).then(r => r.data || []).catch(() => []) : Promise.resolve([]);
  tutCache[uf] = Promise.all([
    senadores().then(l => l.filter(p => p.uf === uf)).catch(() => []),
    deputadosFederais(uf).catch(() => []),
    q(() => sb.from('eleitos').select('id,nome,partido,cargo,ano').eq('uf', uf).in('cargo', ['GOVERNADOR', 'DEPUTADO ESTADUAL', 'DEPUTADO DISTRITAL']).in('ano', [2022, 2026]).limit(400)),
    cap ? q(() => sb.from('eleitos').select('id,nome,partido,cargo').eq('uf', uf).eq('ano', 2024).eq('municipio_norm', norm(cap)).in('cargo', ['PREFEITO', 'VEREADOR']).limit(200)) : Promise.resolve([]),
    q(() => sb.from('votacoes').select('id,casa,proposicao_sigla,titulo,ementa,data,sim,nao,resultado').ilike('proposicao_sigla', 'PEC%').order('data', { ascending: false }).limit(1)),
  ]).then(([sen, dep, est, mun, pec]) => ({
    uf, nome: UF[uf]?.nome || uf, cap, sen, dep,
    gov: est.find(x => x.cargo === 'GOVERNADOR' && x.ano === 2022),
    gov26: est.find(x => x.cargo === 'GOVERNADOR' && x.ano === 2026),
    depEst: est.filter(x => /DEPUTADO (ESTADUAL|DISTRITAL)/.test(x.cargo) && x.ano === 2022),
    pref: mun.find(x => x.cargo === 'PREFEITO'),
    ver: mun.filter(x => x.cargo === 'VEREADOR'),
    pec: pec[0] || null,
  }));
  tutCache[uf].catch(() => delete tutCache[uf]);
  return tutCache[uf];
}

function tutSlides(D) {
  const nm = (p, casa) => {
    if (!p) return '';
    const href = casa === 'local' ? `#/p/local/${p.id}` : `#/p/${casa}/${p.id}`;
    return `<a class="tut-nm" href="${href}">${esc(p.nome)}${p.partido ? ` <small>${esc(p.partido)}</small>` : ''}</a>`;
  };
  const alguns = (l, casa, n = 3) => shuffle(l).slice(0, n).map(p => nm(p, casa)).join(' ');
  const E = esc(D.nome), DF = D.uf === 'DF';
  const posse26 = new Date() < new Date('2027-01-06T12:00:00');
  const ex = (html) => html ? `<div class="tut-ex"><span>📍 ${esc(prepUF(D.uf))}</span>${html}</div>` : '';
  return [
    { e: '🎓', k: 'Bem-vindo à aula mais curta de política', t: 'Política sem juridiquês', b: `
      <p>Em 2 minutinhos você vai sacar <b>quem faz o quê</b>, como uma ideia vira lei e por que uma PEC dá tanto trabalho. E com os nomes de verdade de quem manda <b>${esc(prepUF(D.uf))}</b>. 😉</p>
      <div class="tut-uf"><label for="tUf">Mostrar exemplos de</label>${ufSelect('tUf', D.uf, false)}<button class="btn btn-ghost btn-sm" id="tGeo">📍 Onde estou?</button></div>
      <p class="muted" style="font-size:14px">Dica: arraste para o lado ou use as setas ➡️</p>` },

    { e: '🏢', k: 'O Brasil é um prédio de 3 andares', t: 'Cada andar tem quem faz as leis e quem executa', b: `
      <div class="tut-predio">
        <div><b>🇧🇷 Brasil (União)</b><span>Faz as leis: <i>Congresso</i> = deputados federais + senadores</span><span>Executa: <i>Presidente</i></span></div>
        <div><b>🗺️ ${E} (Estado)</b><span>Faz as leis: <i>${DF ? 'Câmara Legislativa' : 'Assembleia Legislativa'}</i> = deputados ${DF ? 'distritais' : 'estaduais'}</span><span>Executa: <i>Governador</i></span></div>
        ${DF ? '' : `<div><b>🏙️ ${esc(D.cap || 'Sua cidade')} (Município)</b><span>Faz as leis: <i>Câmara Municipal</i> = vereadores</span><span>Executa: <i>Prefeito</i></span></div>`}
      </div>
      <p>E tem o <b>Judiciário</b> (juízes, tribunais, STF): é o juiz da partida. Ele não cria leis, mas pode dizer que uma lei vai contra a Constituição e derrubá-la.</p>` },

    DF ? { e: '🏘️', k: 'Curiosidade do DF', t: 'Brasília não tem prefeito nem vereador!', b: `
      <p>O Distrito Federal é especial: não é dividido em municípios. Quem faz o papel de prefeito é o <b>governador</b>, e quem faz o papel de vereador são os <b>deputados distritais</b>.</p>
      <p>Por isso as leis da “cidade” e do “estado” saem do mesmo lugar: a Câmara Legislativa do DF.</p>` }
    : { e: '🏘️', k: 'Vereador', t: 'O fiscal da sua cidade', b: `
      <p>Vereador é quem mais está perto de você. Ele <b>cria leis da cidade</b> (nome de rua, regra pra camelô, horário do comércio, transporte), <b>aprova o orçamento</b> da prefeitura e <b>fiscaliza o prefeito</b>.</p>
      <p>Buraco na rua não é com ele diretamente: ele cobra a prefeitura. Mandato de 4 anos (os atuais foram eleitos em 2024).</p>
      ${ex(D.ver.length ? `<p>${esc(D.cap)} tem <b>${D.ver.length} vereadores</b>. Alguns deles: ${alguns(D.ver, 'local')}</p>` : '')}` },

    DF ? null : { e: '🏛️', k: 'Prefeito', t: 'Quem coloca a mão na massa na cidade', b: `
      <p>O prefeito <b>executa</b>: asfalto, posto de saúde, creche, escola municipal, coleta de lixo, ônibus. Ele não faz lei sozinho: pode <b>propor</b> e depois <b>aprovar (sancionar) ou vetar</b> o que os vereadores votaram.</p>
      ${ex(D.pref ? `<p>Prefeito(a) de ${esc(D.cap)}: ${nm(D.pref, 'local')}</p>` : '')}` },

    { e: '🗺️', k: DF ? 'Deputado distrital' : 'Deputado estadual', t: 'As leis do seu estado', b: `
      <p>Eles trabalham na ${DF ? 'Câmara Legislativa' : 'Assembleia Legislativa'}. <b>Criam as leis do estado</b>, aprovam o orçamento e <b>fiscalizam o governador</b>.</p>
      <p>👀 Sabe o <b>IPVA</b> e o <b>ICMS</b>? São impostos estaduais: quem vota o aumento ou a redução são <b>eles</b>. Por isso vale muito saber como o deputado estadual que você escolheu votou.</p>
      ${ex(D.depEst.length ? `<p><b>${D.depEst.length} deputados</b> ${DF ? 'distritais' : 'estaduais'}. Alguns: ${alguns(D.depEst, 'local')}</p>` : '')}` },

    { e: '👔', k: 'Governador', t: 'O “prefeito” do estado', b: `
      <p>Cuida do que é do estado: <b>polícias Militar e Civil</b>, escolas estaduais (ensino médio), hospitais estaduais, estradas estaduais, presídios. Também sanciona ou veta as leis que a ${DF ? 'Câmara Legislativa' : 'Assembleia'} aprovar.</p>
      ${ex((D.gov ? `<p>Governador(a) atual: ${nm(D.gov, 'local')}</p>` : '') + (D.gov26 && posse26 ? `<p>Eleito(a) em 2026: ${nm(D.gov26, 'local')}, que toma posse em 6 de janeiro de 2027.</p>` : ''))}` },

    { e: '🏢', k: 'Deputado federal', t: 'Representa o povo, lá em Brasília', b: `
      <p>São <b>513</b> na Câmara dos Deputados. Cada estado tem um número proporcional à população: no mínimo 8, no máximo 70. Eles <b>fazem as leis do país</b>, aprovam o orçamento da União, fiscalizam o governo federal e podem abrir um processo de impeachment. Mandato de 4 anos.</p>
      ${ex(D.dep.length ? `<p>${E} tem <b>${D.dep.length} deputados federais</b>. Alguns: ${alguns(D.dep, 'camara')}</p>` : '')}` },

    { e: '🎩', k: 'Senador', t: 'Representa o estado', b: `
      <p>Cada estado tem <b>3 senadores</b>, não importa o tamanho: São Paulo tem 3 e Roraima também. São <b>81</b> no total, com mandato de <b>8 anos</b>.</p>
      <p>Além de votar as leis (o Senado revisa o que a Câmara aprova e vice-versa), eles aprovam ministros do STF, embaixadores e presidente do Banco Central, e <b>julgam</b> o impeachment.</p>
      ${ex(D.sen.length ? `<p>Os senadores ${esc(prepUF(D.uf, 'de'))}: ${D.sen.map(p => nm(p, 'senado')).join(' ')}</p>` : '')}` },

    { e: '🛤️', k: 'Projeto de lei', t: 'A jornada de uma ideia até virar lei', b: `
      <ol class="tut-trilha">
        <li><b>💡 Alguém propõe</b>Deputado, senador, o presidente… ou até você! Com assinaturas de 1% dos eleitores do país (mais de 1,5 milhão de pessoas), o povo pode apresentar um projeto. A Lei da Ficha Limpa nasceu assim.</li>
        <li><b>🧐 Passa pelas comissões</b>Grupos menores de parlamentares estudam: é constitucional? Quanto custa? Às vezes a comissão já decide sozinha.</li>
        <li><b>🗳️ Plenário da Câmara vota</b>Para uma lei comum, basta a maioria de quem está presente (com pelo menos 257 deputados na sessão).</li>
        <li><b>🔁 Vai para o Senado</b>O Senado revisa. Se mudar algo, volta para a Câmara dar a palavra final. (Se o projeto nasceu no Senado, o caminho é ao contrário.)</li>
        <li><b>✍️ Presidente sanciona ou veta</b>Tem 15 dias úteis. Sancionou: virou lei. Ficou em silêncio: vira lei também. Vetou: volta pro Congresso.</li>
        <li><b>💥 O veto pode cair</b>Se a maioria absoluta (257 deputados e 41 senadores) votar contra o veto, a lei sai do jeito que o Congresso queria.</li>
      </ol>` },

    { e: '📜', k: 'PEC: Proposta de Emenda à Constituição', t: 'O modo difícil: mexer na Constituição', b: `
      <p>A Constituição é a “regra das regras”. Pra mudar ela, o jogo é bem mais duro:</p>
      <div class="tut-placar"><div><b>308</b><span>dos 513 deputados</span></div><div><b>49</b><span>dos 81 senadores</span></div></div>
      <p>Isso é <b>3/5</b> de cada Casa, e a votação acontece <b>duas vezes</b> (dois turnos) na Câmara e duas no Senado. E o presidente <b>não pode vetar</b>: quem promulga é o próprio Congresso.</p>
      <p>Tem coisa que <b>nem PEC muda</b> (as “cláusulas pétreas”): o voto direto e secreto, a separação dos Poderes, os direitos individuais e a federação.</p>
      ${D.pec ? `<a class="tut-card" href="${votLink(D.pec.id, D.uf)}"><small>Exemplo fresquinho · ${esc(fmtDate(D.pec.data))}</small><b>${esc(D.pec.titulo || D.pec.proposicao_sigla)}</b><span>${esc((D.pec.ementa || '').slice(0, 120))}${(D.pec.ementa || '').length > 120 ? '…' : ''}</span><em>Ver como ${E} votou →</em></a>` : ''}` },

    { e: '⚖️', k: 'Resumão: quem decide e com quantos votos', t: 'Nem toda lei é igual', b: `
      <div class="tut-tabela">
        <div><b>📄 Lei comum</b><span>Maioria de quem estiver presente na votação</span></div>
        <div><b>📘 Lei complementar</b><span>Maioria absoluta: 257 deputados e 41 senadores</span></div>
        <div><b>📜 PEC</b><span>3/5: 308 deputados e 49 senadores, duas vezes em cada Casa</span></div>
        <div><b>⚡ Medida Provisória</b><span>O presidente edita e ela vale <b>na hora</b>. O Congresso tem até 120 dias para aprovar, senão ela cai</span></div>
      </div>
      <p>No estado e na cidade é parecido, só que menor: ${DF ? 'os deputados distritais votam e o governador sanciona ou veta' : 'deputados estaduais votam e o governador sanciona ou veta; vereadores votam e o prefeito sanciona ou veta'}.</p>` },

    { e: '🦅', k: 'Agora é com você', t: 'Eles trabalham pra você. Fiscalize!', b: `
      <p>Você já sabe mais de política do que muita gente por aí. Agora use isso:</p>
      <div class="tut-acts">
        <a class="btn btn-dark" href="#/votacoes/${D.uf}">🗳️ Ver como ${E} votou</a>
        <a class="btn btn-yellow" href="#/uf/${D.uf}">👀 Ver os políticos ${esc(prepUF(D.uf, 'de'))}</a>
      </div>
      <p class="muted" style="font-size:14px">Comente, favorite e compartilhe. Político que sabe que está sendo observado se comporta diferente. 😉</p>` },
  ].filter(Boolean);
}

async function openTutorial(ufArg) {
  localStorage.setItem('oqef:tut', '1');
  $('#tutFab')?.classList.remove('novo');
  let uf = ufArg || myUf() || 'SP';
  let i = 0, slides = [], D = null;
  const sheet = openModal(`<div class="tut">
      <div class="tut-top"><div class="tut-prog"></div><button class="x" aria-label="Fechar">×</button></div>
      <div class="tut-stage" aria-live="polite"><div class="sk" style="height:300px;margin:24px;border-radius:18px"></div></div>
      <div class="tut-nav"><button class="btn btn-ghost" id="tPrev">← Voltar</button><span class="tut-count"></span><button class="btn btn-dark" id="tNext">Próximo →</button></div>
    </div>`, 'sheet-tut');
  const stage = $('.tut-stage', sheet);
  const draw = (dir = 0) => {
    const s = slides[i];
    $('.tut-prog', sheet).innerHTML = slides.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('');
    $('.tut-count', sheet).textContent = `${i + 1} de ${slides.length}`;
    stage.innerHTML = `<div class="tut-slide ${dir > 0 ? 'in-r' : dir < 0 ? 'in-l' : ''}">
        <div class="tut-hero"><div class="tut-emoji">${s.e}</div><small class="pop-kick">${esc(s.k)}</small><h3>${esc(s.t)}</h3></div>
        <div class="tut-body">${s.b}</div></div>`;
    stage.scrollTop = 0;
    $('#tPrev', sheet).disabled = i === 0;
    $('#tNext', sheet).textContent = i === slides.length - 1 ? 'Fechar ✓' : (i === 0 ? 'Bora! →' : 'Próximo →');
    $$('a[href^="#/"]', stage).forEach(a => a.addEventListener('click', () => closeModal()));
    const sel = $('#tUf', stage);
    if (sel) sel.onchange = () => { localStorage.setItem('oqef:uf', sel.value); load(sel.value); };
    const geo = $('#tGeo', stage);
    if (geo) geo.onclick = async () => { geo.textContent = 'Procurando… 📍'; try { const r = await ufByGeo(); load(r.uf); } catch (e) { toast(e.message); geo.textContent = '📍 Onde estou?'; } };
  };
  const go = d => { if (!slides.length) return; const n = i + d; if (n < 0) return; if (n >= slides.length) return closeModal(); i = n; draw(d); };
  const load = async u => {
    uf = u;
    try { D = await dadosTutorial(uf); } catch { D = { uf, nome: UF[uf]?.nome || uf, cap: CAPITAIS[uf], sen: [], dep: [], depEst: [], ver: [] }; }
    if (modal.hidden || !sheet.isConnected) return;
    slides = tutSlides(D); i = Math.min(i, slides.length - 1); draw();
  };
  $('#tPrev', sheet).onclick = () => go(-1);
  $('#tNext', sheet).onclick = () => go(1);
  const onKey = e => { if (modal.hidden || !sheet.isConnected) return document.removeEventListener('keydown', onKey); if (/select|input/i.test(e.target.tagName)) return; if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
  document.addEventListener('keydown', onKey);
  // arrastar para o lado (celular)
  let x0 = null, y0 = null;
  stage.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5 && !e.target.closest('select')) go(dx < 0 ? 1 : -1);
  }, { passive: true });
  load(uf);
}
function mountTutorialFab() {
  const b = document.createElement('button');
  b.id = 'tutFab'; b.className = 'tut-fab' + (localStorage.getItem('oqef:tut') ? '' : ' novo');
  b.setAttribute('aria-label', 'Tutorial: entenda como funciona a política');
  b.innerHTML = `<span class="tut-fab-i">?</span><span class="tut-fab-t">Como funciona?</span>`;
  b.onclick = () => openTutorial();
  document.body.appendChild(b);
}

/* ---------- barra de abas do celular (cara de app) ---------- */
function mountTabbar() {
  const nav = document.createElement('nav');
  nav.className = 'tabbar'; nav.setAttribute('aria-label', 'Navegação principal');
  const ic = d => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="${d}"/></svg>`;
  nav.innerHTML = `
    <a href="#/" data-tab="home">${ic('M12 3 2 11h3v9h6v-6h2v6h6v-9h3L12 3Z')}<span>Início</span></a>
    <a href="#/pautas" data-tab="pautas">${ic('M4 4h13v2H4V4Zm0 4h16v2H4V8Zm0 4h16v2H4v-2Zm0 4h10v2H4v-2ZM19 3h2v4h-2V3Z')}<span>Em pauta</span></a>
    <a href="#/checa" data-tab="checa" class="tab-big"><b>${ic('M10 2a8 8 0 0 1 6.32 12.9l5.39 5.4-1.42 1.4-5.39-5.38A8 8 0 1 1 10 2Zm0 2a6 6 0 1 0 0 12 6 6 0 0 0 0-12Z')}</b><span>É verdade?</span></a>
    <a href="#/votacoes" data-tab="votacoes">${ic('M18 13h-.68l-2 2h1.91L19 17H5l1.78-2h2.05l-2-2H6l-3 3v4c0 1.1.89 2 1.99 2H19a2 2 0 0 0 2-2v-4l-3-3Zm-1-5.05-4.95 4.95-3.54-3.54 4.95-4.95L17 7.95Zm-4.24-5.66L6.39 8.66a1 1 0 0 0 0 1.41l4.95 4.95a1 1 0 0 0 1.41 0l6.36-6.36a1 1 0 0 0 0-1.41L14.16 2.3a1 1 0 0 0-1.4-.01Z')}<span>Votações</span></a>
    <a href="#/perfil" data-tab="perfil">${ic('M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-5 0-9 2.5-9 5.5V22h18v-2.5c0-3-4-5.5-9-5.5Z')}<span>Perfil</span></a>`;
  document.body.appendChild(nav);
  $('[data-tab=perfil]', nav).onclick = e => { if (!session) { e.preventDefault(); openAuth('Entre para ver seus favoritos e comentários.'); } };
  const sync = () => {
    const h = location.hash || '#/';
    const t = h === '#/' || h === '#' ? 'home' : h.startsWith('#/votacoes') || h.startsWith('#/v/') ? 'votacoes' : /^#\/(pautas?)/.test(h) ? 'pautas'
      : h.startsWith('#/checa') ? 'checa' : h.startsWith('#/perfil') ? 'perfil' : '';
    $$('[data-tab]', nav).forEach(a => a.classList.toggle('on', a.dataset.tab === t));
  };
  window.addEventListener('hashchange', sync); sync();
  // sem zoom de pinça/duplo toque no iPhone (o resto vem do CSS e da meta viewport)
  $('#topSearch')?.addEventListener('click', openSearch);
  ['gesturestart', 'gesturechange'].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), { passive: false }));
}

/* =========================================================
   Boot
   ========================================================= */
(async () => {
  renderAuthSlot();
  await resolveShortLink();
  if (sb) {
    try { const { data } = await withTimeout(sb.auth.getSession(), 8000); session = data.session; await loadProfile(); } catch {}
    renderAuthSlot();
  }
  if (AUTH_RETURN) {
    authLanding = AUTH_RETURN;
    history.replaceState(null, '', BASE + '#/bem-vindo');
  }
  mountTabbar(); mountTutorialFab();
  window.addEventListener('hashchange', router);
  router();
  setTimeout(() => openDestaque().catch(() => {}), 1400);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
})();
