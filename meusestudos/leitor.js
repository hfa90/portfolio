// Leitor de PDF: as páginas são desenhadas só quando chegam perto da tela. O zoom é próprio (botões ou pinça), porque o da página é travado no celular.
const PJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/';
// Os PDFs moram em outro repositório (hfa90/meusestudos-apostilas), para o site caber no limite do GitHub Pages. No computador, valem os da pasta.
let ACERVO = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'apostilas/pdf/' : 'https://hfa90.github.io/meusestudos-apostilas/pdf/';
const pdfDe = k => ACERVO + k + '.pdf';
let pdfjs = null, L = null, tLido = 0;
const TOQUE = matchMedia('(pointer:coarse)');
const abreAqui = k => { const p = PDFS[k]; return !!p && (p[1] === 'aqui' || p[1] === 'la' || (p[1] === 'moldura' && !TOQUE.matches)); };
// De onde vem cada livro: a estante do site, as apostilas da pessoa (meu:) ou uma sala (sala:).
function ficha(k) {
  if (k.startsWith('meu:')) { const x = S.pdfs[k.slice(4)]; return x && { t: x.t, de: 'Sua apostila de ' + NOME(x.m), modo: 'nuvem', cam: x.p }; }
  if (k.startsWith('sala:')) { const x = Sala?.itens.get(k.slice(5)); return x?.dados.p && { t: x.texto, de: 'Enviado por ' + nomeDe(x.user_id), modo: 'nuvem', cam: x.dados.p }; }
  if (k.startsWith('res:')) { const id = k.slice(4), t = topico(id) || base[id]; return RESUMOS[id] && t && { t: t.a, de: 'Resumo para a prova', modo: 'texto', id }; }
  if (k.startsWith('adm:')) { const x = Cont.find(y => y.id === k.slice(4)); return x?.dados.p && { t: x.dados.t, de: NOME(x.dados.m), modo: 'nuvem', cam: x.dados.p }; }
  const m = MATERIAIS[k], p = PDFS[k]; if (!(m && p)) return Object.hasOwn(Baix, k) ? { ...Baix[k], modo: 'aqui' } : undefined;      // baixada em outro cargo
  return { t: m[0], de: m[1], u: m[3], modo: p[1], lic: p[2] };
}
// Livro com PDF que não pode ficar guardado aqui: avisa antes, porque o site de quem publicou pode baixar o arquivo em vez de mostrar.
function dLaFora(k) {
  const [t, de, , u] = MATERIAIS[k] || []; if (!u) return;
  abrir(`<div class="f"><h2 id="dlg-t">${e(t)}</h2><p>Este livro abre no site de quem publicou (${e(de)}). Ele não fica guardado aqui porque não encontramos permissão para copiar.</p><p>Dependendo do site, o PDF abre em outra aba ou é baixado no seu aparelho.</p>${podeAnexar() ? '<p class="mut">Prefere ler aqui dentro? Baixe o PDF e use “Anexar apostila”. Só você vê o arquivo.</p>' : ''}<div class="lb"><a class="b p" data-abriu="${e(k)}" href="${e(u)}" target="_blank" rel="noopener noreferrer">Abrir o original</a>${podeAnexar() ? '<button class="b" data-a="anexar">Anexar apostila</button>' : ''}<button class="b t" data-a="fechar">Voltar</button></div></div>`);
}
document.addEventListener('click', ev => { const a = ev.target.closest('[data-abriu]'); if (a) { abriuMaterial(a.dataset.abriu); setTimeout(() => { fechar(); if (emEstudo()) desenhar(); }, 300); } });
const lidos = () => S.cfg.leitura || {};
function marcarLido(agora) {
  clearTimeout(tLido); if (!L?.n) return;
  const { k, p, n } = L, f = () => { if (lidos()[k]?.p !== p) salvar('cfg', 'leitura', { ...lidos(), [k]: { p, n, ts: Date.now() } }); };
  agora ? f() : tLido = setTimeout(f, 1500);
}
const IB = { menos: '<path d="M5 12h14"/>', mais: '<path d="M5 12h14M12 5v14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>' };
const ib = (a, k, r, cls = 'ib') => `<button type="button" class="${cls}" data-a="${a}" aria-label="${r}"><svg viewBox="0 0 24 24" aria-hidden="true">${IB[k]}</svg></button>`;
async function ler(k, tid) {
  const f = ficha(k), d = $('#leitor'); if (!f) return aviso('Este PDF não está mais disponível.');
  abriuMaterial(k); if (!['nuvem', 'texto'].includes(f.modo) && !abreAqui(k) && !temBaixado(k)) return void open(f.u, '_blank', 'noopener');
  fecharLivro();
  const on = ondeEstou(k, tid), eu = L = { k, p: 1, n: 0, z: 1, doc: null, onde: on };
  d.innerHTML = `<header><div><h2 id="lt" tabindex="-1">${e(f.t)}</h2><p class="mut peq">${e(f.de)}${f.lic ? '. ' + e(f.lic[0].toUpperCase() + f.lic.slice(1)) : ''}${f.u ? `. <a href="${e(f.u)}" target="_blank" rel="noopener noreferrer">Ver original</a>` : ''}</p></div>${botoesTrilha(k, on)}${f.modo === 'texto' ? '' : botaoBx(k, f.t, 'lbx')}${ib('fecharlivro', 'x', 'Fechar', 'fx')}</header>` +
    (f.modo === 'texto' ? `<div class="folhas" tabindex="0" aria-label="Resumo"><article class="resumo">${resumoHtml(f.id)}<p class="mut peq fimres">Fim do resumo. Escrito para esta plataforma; para leis, confira também o texto oficial.</p><div class="lb">${botaoCl('res:' + f.id)}</div>${botoesTrilha(k, on, true)}</article></div>` : f.modo === 'moldura' ? `<iframe src="${e(f.u)}" title="${e(f.t)}"></iframe>` : `<div class="folhas" tabindex="0" aria-label="Páginas"><div class="espera" role="status">${marcaSvg()}<p>Abrindo o livro…</p></div></div><footer hidden>${ib('zoom', 'menos', 'Diminuir')}${ib('zoom', 'mais', 'Aumentar')}<label>Página <input type="number" id="lp" min="1" inputmode="numeric"><span class="num" id="ln"></span></label></footer>`) + peLeitura(); pulso();
  if (!d.open) d.showModal(); $('#lt').focus();
  if (f.modo === 'texto') verFim(eu); if (f.modo === 'moldura' || f.modo === 'texto') return;
  try {
    await abrirPdfjs(); const fonte = await fontePdf(k, f.modo === 'nuvem' ? () => assinar(f.cam) : f.modo === 'aqui' ? pdfDe(k) : f.u); if (L !== eu) return;
    const tarefa = pdfjs.getDocument({ ...fonte, disableAutoFetch: true, disableStream: true, rangeChunkSize: 524288, isEvalSupported: false, cMapUrl: PJS + 'cmaps/', cMapPacked: true, standardFontDataUrl: PJS + 'standard_fonts/' });
    eu.tarefa = tarefa; if (fonte.range) fonte.range.cai = () => { if (!eu.doc) tarefa.destroy(); }; if (L !== eu) return tarefa.destroy();
    const doc = await tarefa.promise; if (L !== eu) return;
    const v = (await doc.getPage(1)).getViewport({ scale: 1 }); if (L !== eu) return;
    eu.doc = doc; eu.n = doc.numPages; montarLivro(eu, v.width / v.height);
  } catch (x) {
    if (L !== eu) return; console.warn('leitor', x?.name || x);
    $('#leitor .folhas').innerHTML = `<div class="espera" role="alert"><p>${semRede() ? 'Você está sem internet, e esta apostila não foi baixada neste aparelho. Quando a conexão voltar, toque em Baixar.' : `Este PDF não abriu aqui. Confira a conexão${f.u ? ' ou use o site de quem publicou' : ' e tente de novo'}.`}</p><div class="lb"><button class="b p" data-a="ler" data-v="${e(k)}">Tentar de novo</button>${f.u ? `<a class="b" href="${e(f.u)}" target="_blank" rel="noopener noreferrer">Abrir o original</a>` : ''}</div></div>`;
  }
}
function montarLivro(l, prop) {
  const cx = $('#leitor .folhas'), ant = lidos()[l.k]?.p || 1;
  cx.innerHTML = `<div>${Array.from({ length: l.n }, (_, i) => `<div class="pgp" data-p="${i + 1}" style="aspect-ratio:${prop}" role="img" aria-label="Página ${i + 1}"></div>`).join('')}</div>`;
  l.cx = cx; l.dentro = cx.firstChild; l.vistas = new Set();
  $('#leitor footer').hidden = false; $('#lp').max = l.n; $('#ln').textContent = 'de ' + l.n;
  largura(l);
  l.obs = new IntersectionObserver(es => { for (const x of es) { const n = Number(x.target.dataset.p); if (x.isIntersecting) { l.vistas.add(n); pintar(l, n); } else { l.vistas.delete(n); const c = x.target.firstChild; x.target.dataset.w = ''; if (c) { c.width = c.height = 0; c.remove(); } } } }, { root: cx, rootMargin: '60% 0px' });
  for (const n of l.dentro.children) l.obs.observe(n);
  irPagina(l, Math.min(ant, l.n));
  cx.addEventListener('scroll', () => { l.q ||= requestAnimationFrame(() => { l.q = 0; if (L === l) onde(l); }); }, { passive: true });
  // pinça
  let g = null; const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  cx.addEventListener('touchstart', ev => { if (ev.touches.length === 2) g = { d: dist(ev.touches), z: l.z }; }, { passive: true });
  cx.addEventListener('touchmove', ev => { if (!g || ev.touches.length !== 2) return; ev.preventDefault(); const r = cx.getBoundingClientRect(), t = ev.touches; zoom(l, g.z * dist(t) / g.d, (t[0].clientX + t[1].clientX) / 2 - r.left, (t[0].clientY + t[1].clientY) / 2 - r.top, true); }, { passive: false });
  cx.addEventListener('touchend', ev => { if (g && ev.touches.length < 2) { g = null; repintar(l); } });
}
const largura = l => { const w = Math.min(l.cx.clientWidth - 2 * parseFloat(getComputedStyle(l.cx).paddingLeft), 860); l.dentro.style.width = Math.max(120, w * l.z) + 'px'; };
function zoom(l, z, x = l.cx.clientWidth / 2, y = l.cx.clientHeight / 3, vivo) {
  z = Math.min(4, Math.max(.5, z)); const c = l.cx, a = l.dentro.getBoundingClientRect(), r = c.getBoundingClientRect(), fx = (x - a.left + r.left) / a.width, fy = (y - a.top + r.top) / a.height;
  l.z = z; largura(l); const b = l.dentro.getBoundingClientRect(); c.scrollLeft += b.left - r.left + fx * b.width - x; c.scrollTop += b.top - r.top + fy * b.height - y;
  if (!vivo) repintar(l);
}
const repintar = l => l.vistas.forEach(n => pintar(l, n));
function irPagina(l, n) { const f = l.dentro.children[n - 1]; if (!f) return; l.cx.scrollTop += f.getBoundingClientRect().top - l.cx.getBoundingClientRect().top - 8; onde(l); }
function onde(l) {
  const r = l.cx.getBoundingClientRect(), y = r.top + r.height * .4, fs = l.dentro.children; let a = 0, b = fs.length - 1;
  while (a < b) { const m = (a + b) >> 1; if (fs[m].getBoundingClientRect().bottom < y) a = m + 1; else b = m; }
  if (l.p !== a + 1 || !$('#lp').value) { l.p = a + 1; if (document.activeElement !== $('#lp')) $('#lp').value = l.p; } marcarLido();
}
async function pintar(l, n) {
  const f = l.dentro.children[n - 1], w = Math.round(f.clientWidth); if (!w || f.dataset.w === String(w)) return; f.dataset.w = w;
  try {
    const pg = await l.doc.getPage(n); if (L !== l || !l.vistas.has(n) || f.dataset.w !== String(w)) return;
    const v1 = pg.getViewport({ scale: 1 }); f.style.aspectRatio = v1.width / v1.height;
    let esc = w / v1.width * Math.min(devicePixelRatio || 1, 2.5); esc = Math.min(esc, Math.sqrt(6e6 / (v1.width * v1.height)));      // limite de memória dos celulares
    const v = pg.getViewport({ scale: esc }), c = document.createElement('canvas'); c.width = Math.round(v.width); c.height = Math.round(v.height);
    await pg.render({ canvasContext: c.getContext('2d'), viewport: v }).promise;
    if (L === l && l.vistas.has(n) && f.dataset.w === String(w)) f.replaceChildren(c); else c.width = 0;
  } catch (x) { if (L === l) { f.dataset.w = ''; console.warn('página', n, x?.name); } }
}
function fecharLivro() { if (!L) return; guardarUso(); marcarLido(true); L.obs?.disconnect(); L.tarefa?.destroy(); L = null; }
document.querySelector('#leitor').addEventListener('close', () => { if ($('#leitor').open) return; fecharLivro(); $('#leitor').innerHTML = ''; if (vista === 'apostila' || vista === 'foco') desenhar(); });
document.querySelector('#leitor').addEventListener('change', ev => { if (ev.target.id === 'lp' && L?.dentro) { const n = Math.min(L.n, Math.max(1, Math.round(Number(ev.target.value)) || L.p)); ev.target.value = n; irPagina(L, n); } });
addEventListener('resize', () => { const l = L; if (l?.dentro) { const n = l.p; largura(l); irPagina(l, n); repintar(l); } });
