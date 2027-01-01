// Ler sem internet: as apostilas baixadas ficam num espaço do navegador, só neste aparelho. O próprio site é guardado sozinho para quem entra na conta, e o sw.js usa essa cópia quando a conexão falha.
const LIVROSC = 'meus-estudos-livros', SITEC = 'meus-estudos-site', LSB = 'meus-estudos-baixados';      // SITEC é o mesmo nome usado no sw.js
const podeBaixar = () => 'caches' in window && 'serviceWorker' in navigator && isSecureContext && !window.claude?.use;
let Baix = {}, tempBx = false; const indo = new Map();      // indo: downloads em andamento, { a: AbortController, p: 0..1 }
try { Baix = JSON.parse(localStorage.getItem(LSB) || '{}') || {}; } catch { /* sem armazenamento */ }
const gravarBx = () => { try { localStorage.setItem(LSB, JSON.stringify(Baix)); } catch { /* cheio */ } };
const temBaixado = k => Object.hasOwn(Baix, k);
const chaveBx = k => new URL('baixados/' + encodeURIComponent(k), location.origin + location.pathname.replace(/[^/]*$/, '')).href;
const baixavel = k => podeBaixar() && !k.startsWith('sala:') && (temBaixado(k) || ['aqui', 'la', 'nuvem'].includes(ficha(k)?.modo));
const semRede = () => navigator.onLine === false;
const guardaSite = () => podeBaixar() && !!(sessao() || Object.keys(Baix).length);      // quem só olha a porta não guarda nada
const totalBx = () => Object.values(Baix).reduce((s, x) => s + x.tam, 0);

// O que o leitor abre: a cópia deste aparelho, se houver; senão, o endereço.
async function fontePdf(k, url) {
  if (podeBaixar()) try {
    const r = await (await caches.open(LIVROSC)).match(chaveBx(k)); if (r) return { data: new Uint8Array(await r.arrayBuffer()) };
    if (temBaixado(k)) { delete Baix[k]; gravarBx(); }      // o navegador apagou por falta de espaço
    if (semRede() && typeof url === 'string') { const s = await caches.match(new URL(url, location.href).href); if (s) return { data: new Uint8Array(await s.arrayBuffer()) }; }
  } catch { /* espaço bloqueado: segue pela internet */ }
  const u = typeof url === 'function' ? await url() : url;
  return (typeof u === 'string' && /^https:/.test(ACERVO) && u.startsWith(ACERVO) && await aosPedacos(u)) || { url: u };
}
// De outro endereço, o navegador não mostra ao pdf.js que dá para pedir só um trecho, e ele baixaria o livro inteiro. Aqui os trechos são pedidos à mão.
async function aosPedacos(u) {
  const PED = 524288, fim = new AbortController(), dorme = ms => new Promise(ok => setTimeout(ok, ms));
  const trecho = async (a, b) => { const r = await fetch(u, { headers: { Range: `bytes=${a}-${b - 1}` }, signal: fim.signal }); if (r.status !== 206) throw falha('trecho', r.status); return new Uint8Array(await r.arrayBuffer()); };
  try {
    const [{ PDFDataRangeTransport: T }, n, ini] = await Promise.all([abrirPdfjs(), fetch(u, { method: 'HEAD' }).then(r => r.ok ? Number(r.headers.get('content-length')) : 0), trecho(0, PED)]);
    if (!n || n <= ini.length) return null;
    const range = new T(n, ini); range.abort = () => fim.abort();
    // Se a conexão cair no meio, continua pedindo até ela voltar. Depois de três falhas, avisa quem abriu (cai).
    range.requestDataRange = async (a, b) => { for (let i = 1; !fim.signal.aborted; i++) try { return range.onDataRange(a, await trecho(a, Math.min(b, n))); } catch { if (i === 3) range.cai?.(); await dorme(i < 3 ? 500 * i : 4000); } };
    return { range };
  } catch { fim.abort(); return null; }      // navegador ou rede sem trechos: abre do jeito comum
}

// ───────── baixar ─────────
const ERROBX = { rede: 'O download parou: sem conexão. Tente de novo.', cheio: 'Falta espaço neste aparelho. Apague alguma apostila baixada e tente de novo.', pdf: 'O arquivo não veio inteiro. Tente de novo.' };
async function baixarLivro(k) {
  const f = ficha(k); if (!f || temBaixado(k) || indo.has(k) || !baixavel(k)) return; if (semRede()) return aviso('Você está sem internet. Baixe quando a conexão voltar.');
  const eu = { a: new AbortController(), p: 0 }, quem = sessao()?.uid; indo.set(k, eu); pintarBx(k);
  try {
    const url = f.modo === 'nuvem' ? await assinar(f.cam) : f.modo === 'aqui' ? pdfDe(k) : f.u;
    const r = await fetch(url, { signal: eu.a.signal }).catch(x => { throw x.name === 'AbortError' ? x : falha('rede', 0); }); if (!r.ok || !r.body) throw falha('rede', r.status);
    const tot = Number(r.headers.get('content-length')) || 0, cod = r.headers.get('content-encoding'), l = r.body.getReader(), ps = []; let n = 0;
    for (;;) { const { done, value } = await l.read().catch(x => { throw x.name === 'AbortError' ? x : falha('rede', 0); }); if (done) break; ps.push(value); n += value.length; eu.p = tot ? Math.min(.99, n / tot) : 0; pintarBx(k); }
    const b = new Blob(ps, { type: 'application/pdf' }); if ((tot && !cod && n !== tot) || !(await b.slice(0, 1024).text()).includes('%PDF')) throw falha('pdf', 0);
    const c = await caches.open(LIVROSC); await c.put(chaveBx(k), new Response(b, { headers: { 'Content-Type': 'application/pdf', 'Content-Length': String(b.size) } })).catch(x => { throw x?.name === 'QuotaExceededError' ? falha('cheio', 0) : x; });
    if (eu.a.signal.aborted || sessao()?.uid !== quem) { await c.delete(chaveBx(k)); return; }
    Baix[k] = { t: f.t, de: f.de, u: f.u || '', lic: f.lic || '', tam: b.size, ts: Date.now() }; gravarBx();
    navigator.storage?.persist?.().catch(() => {});
    indo.delete(k); pintarBx(k); await ligarOffline([`apostilas/capas/${k}.webp`]);
    if (temBaixado(k)) aviso(tempBx ? 'Apostila baixada, mas o site ainda não está pronto para abrir sem internet. Abra de novo com conexão.' : 'Apostila baixada. Ela abre mesmo sem internet.');
  } catch (x) { if (x?.name !== 'AbortError') { console.warn('baixar', x?.code || x?.name); aviso(ERROBX[x?.code] || 'Não deu para baixar agora. Tente de novo.'); } }
  finally { indo.delete(k); pintarBx(k); }
}
async function tirarLivro(k) { await (await caches.open(LIVROSC)).delete(chaveBx(k)).catch(() => {}); delete Baix[k]; gravarBx(); pintarBx(k); }
// Apagar todas tira só os livros. Ao sair da conta, vai embora também a cópia do site.
function limparBaixados(tudo) { for (const x of indo.values()) x.a.abort(); Baix = {}; try { localStorage.removeItem(LSB); } catch { /* sem armazenamento */ } return podeBaixar() ? Promise.all([caches.delete(LIVROSC), tudo && caches.delete(SITEC)]).catch(() => {}) : Promise.resolve(); }

// ───────── o site sem internet ─────────
const FONTESPDF = ['FoxitDingbats.pfb', 'FoxitFixed.pfb', 'FoxitFixedBold.pfb', 'FoxitFixedBoldItalic.pfb', 'FoxitFixedItalic.pfb', 'FoxitSerif.pfb', 'FoxitSerifBold.pfb', 'FoxitSerifBoldItalic.pfb', 'FoxitSerifItalic.pfb', 'FoxitSymbol.pfb', 'LiberationSans-Bold.ttf', 'LiberationSans-BoldItalic.ttf', 'LiberationSans-Italic.ttf', 'LiberationSans-Regular.ttf'];
async function ligarOffline(mais = []) {
  tempBx = true; if (!guardaSite() || semRede()) return;
  try {
    const c = await caches.open(SITEC); await navigator.serviceWorker.register('sw.js?k=' + SUPA_KEY);
    const meus = [...document.querySelectorAll('script[src],link[rel=stylesheet],link[rel=icon],link[rel=manifest],link[rel=apple-touch-icon]')].map(x => x.src || x.href).filter(u => u.startsWith(location.origin));
    const certo = [location.pathname.replace(/[^/]*$/, ''), ...meus, 'lib/pdf.min.mjs', 'lib/pdf.worker.min.mjs'];
    const cargos = Object.entries(cargosDe('seduc-am')).filter(([, c]) => c.pronto).flatMap(([k]) => arquivosDe(k)).map(f => `conteudo/${f}.js`).filter(u => !meus.some(m => m.endsWith('/' + u)));      // para trocar de cargo também sem internet
    const talvez = [...mais, ...Object.keys(Baix).filter(k => !k.includes(':')).map(k => `apostilas/capas/${k}.webp`), ...new Set(Object.keys(RECORTES).map(i => i === 'cn8' ? 'cnb8m' : i.split('_')[0]))].map(u => /[./]/.test(u) ? u : pdfDe(u))
      .concat(FONTESPDF.map(f => PJS + 'standard_fonts/' + f), [...document.querySelectorAll('link[rel=stylesheet][href^="https://fonts."]')].map(x => x.href));
    const um = async (u, novo) => { u = new URL(u, location.href).href; if (!novo && await c.match(u)) return; const r = await fetch(u, u.startsWith(location.origin) ? { cache: 'no-cache' } : { mode: 'cors', credentials: 'omit' }); if (!r.ok) throw falha('http', r.status); await c.put(u, r); };
    await Promise.all([...new Set(certo)].map(u => um(u, true))); tempBx = false;
    if (!navigator.connection?.saveData || Object.keys(Baix).length) await Promise.allSettled([...new Set(talvez)].map(u => um(u)));      // com economia de dados ligada, só o essencial
    await Promise.allSettled([...new Set([...cargos, ...Object.keys(AULAS).map(k => `aulas/${k}.json`)])].map(u => um(u, true)));
    if (/^https:/.test(ACERVO)) for (const r of await c.keys()) if (r.url.startsWith(location.origin) && r.url.includes('/apostilas/pdf/')) await c.delete(r);      // cópias de quando os PDFs moravam aqui
    // as letras do site: dos blocos do Google Fonts, só o do português
    const css = await Promise.all([...document.querySelectorAll('link[rel=stylesheet][href^="https://fonts."]')].map(async x => (await c.match(x.href))?.text() || ''));
    await Promise.allSettled([...new Set(css.join('').split('/* ').filter(b => b.startsWith('latin */')).flatMap(b => b.match(/https:\/\/fonts\.gstatic\.com\/[^)]+/g) || []))].map(u => um(u)));
    if (!guardaSite()) await caches.delete(SITEC);      // saiu da conta enquanto guardava
  } catch (x) { console.warn('offline', x?.code || x?.name); }
}
// Ao abrir: confere se o navegador não apagou nada e renova a cópia do site.
async function abrirOffline() {
  if (!guardaSite()) return;
  if (Object.keys(Baix).length) try { const ks = new Set((await (await caches.open(LIVROSC)).keys()).map(r => r.url)); let mudou = false; for (const k of Object.keys(Baix)) if (!ks.has(chaveBx(k))) { delete Baix[k]; mudou = true; } if (mudou) { gravarBx(); if (vista === 'apostila' && !trancado()) desenhar(); } } catch { /* espaço bloqueado */ }
  depoisGuardar();
}
const depoisGuardar = () => setTimeout(ligarOffline, 4000);      // espera a tela aparecer antes de gastar a conexão
for (const n of ['online', 'offline']) addEventListener(n, () => { if (typeof vista !== 'undefined' && (vista === 'apostila' || (vista === 'videos' && !ui.vid)) && !trancado() && !$('#leitor').open && document.activeElement?.type !== 'search') desenhar(); });

// ───────── na tela ─────────
const BXSETA = '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>', BXCERTO = '<path d="M5 12.5l4.5 4.5L19 7.5"/>', BXNUVEM = '<path d="M7 18h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 7.5 7.2M5 9.6A4.3 4.3 0 0 0 7 18M4 4l16 16"/>';
const estadoBx = k => indo.has(k) ? 'indo' : temBaixado(k) ? 'tem' : '';
const rotBx = (k, t) => ({ indo: `Cancelar o download de ${t}`, tem: `${t} já está neste aparelho. Ver baixadas`, '': `Baixar ${t} para ler sem internet` })[estadoBx(k)];
const dentroBx = k => { const s = estadoBx(k), p = indo.get(k)?.p || 0; return s === 'indo' ? `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" class="trbx"/><circle cx="12" cy="12" r="9" class="prbx" pathLength="100" stroke-dasharray="${Math.max(4, Math.round(p * 100))} 100"/><path d="M9.5 9.5h5v5h-5z" class="pabx"/></svg>` : `<svg viewBox="0 0 24 24" aria-hidden="true">${s ? BXCERTO : BXSETA}</svg>`; };
const txtBx = k => ({ indo: `${Math.round((indo.get(k)?.p || 0) * 100)}%`, tem: 'Baixada', '': 'Baixar' })[estadoBx(k)];
const botaoBx = (k, t, cls = '') => baixavel(k) ? `<button type="button" class="bx ${cls} ${estadoBx(k)}" data-a="bxlivro" data-v="${e(k)}" data-bx="${e(k)}" data-t="${e(t)}" aria-label="${e(rotBx(k, t))}">${dentroBx(k)}${cls === 'lbx' ? `<span>${txtBx(k)}</span>` : ''}</button>` : '';
function pintarBx(k) {
  for (const b of document.querySelectorAll('[data-bx]')) if (b.dataset.bx === k) { const l = b.classList.contains('lbx'), s = estadoBx(k); b.classList.toggle('indo', s === 'indo'); b.classList.toggle('tem', s === 'tem'); b.setAttribute('aria-label', rotBx(k, b.dataset.t)); b.innerHTML = dentroBx(k) + (l ? `<span>${txtBx(k)}</span>` : ''); }
  if (!indo.has(k)) { const f = $('#faixabx'); if (f) f.outerHTML = vFaixaBx(); if ($('#dlg').open && $('#dlg .baixadas')) dBaixadas(); }
}
function vFaixaBx() {
  if (!podeBaixar()) return ''; const n = Object.keys(Baix).length, off = semRede();
  return `<div id="faixabx" class="faixabx ${off ? 'off' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true">${off ? BXNUVEM : BXSETA}</svg><p>${off ? `<b>Você está sem internet.</b> ${n ? 'As apostilas baixadas, os resumos e as questões abrem normalmente.' : 'Os resumos e as questões abrem normalmente.'}` : n ? `<b>${n1(n, 'apostila baixada', 'apostilas baixadas')}</b>, ${tam(totalBx())} neste aparelho.` : '<b>Vai ficar sem internet?</b> Toque na seta de uma apostila para ler depois, sem conexão.'}</p>${n ? '<button class="b" data-a="baixadas">Ver baixadas</button>' : ''}</div>`;
}
function dBaixadas() {
  const l = Object.entries(Baix).sort((a, b) => b[1].ts - a[1].ts), ip = /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone;
  abrir(`<div class="f baixadas"><h2 id="dlg-t">Baixadas neste aparelho</h2>${l.length ? `<p class="mut">${n1(l.length, 'apostila ocupa', 'apostilas ocupam')} ${tam(totalBx())}. Dá para ler sem internet, e a página em que você parou fica guardada.</p>
<ul class="lbaix">${l.map(([k, x]) => `<li><button class="ab" data-a="lerbx" data-v="${e(k)}"><b>${e(x.t)}</b><span class="mut peq">${tam(x.tam)}${lidos()[k] ? `, página ${lidos()[k].p} de ${lidos()[k].n}` : ''}</span></button><button class="ib x" data-a="tirabx" data-v="${e(k)}" aria-label="Apagar ${e(x.t)} deste aparelho"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10.5 11v5M13.5 11v5"/></svg></button></li>`).join('')}</ul>` : '<p>Nenhuma por enquanto. Na tela Apostila, toque na seta de um livro para guardar aqui e ler sem internet.</p>'}
${ip ? '<p class="mut peq">No iPhone, adicione o site à Tela de Início. Sem isso, o sistema pode apagar as apostilas depois de alguns dias sem uso.</p>' : ''}<p class="mut peq">Ao tocar em Sair, tudo o que foi baixado é apagado deste aparelho.</p><div class="lb"><button class="b p" data-a="fechar">Pronto</button>${l.length > 1 ? '<button class="b t x" data-a="tirartudo">Apagar todas</button>' : ''}</div></div>`);
}
const A_OFF = {
  bxlivro(k) { if (indo.has(k)) { indo.get(k).a.abort(); return aviso('Download cancelado.'); } temBaixado(k) ? dBaixadas() : baixarLivro(k); },
  baixadas() { dBaixadas(); }, lerbx(k) { fechar(); ler(k); },
  async tirabx(k) { const t = Baix[k]?.t; await tirarLivro(k); aviso(`${t ? '“' + t + '” saiu' : 'Saiu'} deste aparelho.`, () => baixarLivro(k), 'Baixar de novo'); },
  tirartudo() { perguntar('Apagar todas as baixadas?', 'Elas saem só deste aparelho. Você pode baixar de novo quando quiser.', 'Apagar todas', async () => { await limparBaixados(); fechar(); desenhar(); aviso('Apostilas apagadas deste aparelho.'); }); }
};
