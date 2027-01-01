// Bibliografia do Edital 01/2026 da Seduc/AM, Anexo III, cargo Assistente Técnico. É ela que dá o selo "Oficial do edital".
// [obra, código do material daqui ou '', endereço oficial ou '']. Sem código e sem endereço: livro à venda, só citado.
const ANEXO = 'Edital 01/2026, Anexo III';
const PLA = 'https://www.planalto.gov.br/ccivil_03/';
const BIBLIO = {
  pt: [['Manual de redação da Presidência da República, 3ª edição, 2018', 'manual3'], ['Decreto nº 6.583/2008: Acordo Ortográfico', 'dec6583'], ['Vocabulário Ortográfico da Língua Portuguesa (VOLP), 6ª edição', 'volp'], ['Bechara, Evanildo. Gramática escolar da língua portuguesa', ''], ['Cegalla, Domingos Paschoal. Novíssima gramática da língua portuguesa', ''], ['Fiorin e Savioli. Para entender o texto: leitura e redação', '']],
  rl: [['Carvalho e Campos. Raciocínio lógico simplificado, volume 1', ''], ['Dante e Viana. Teláris Matemática, 6º ao 9º ano', ''], ['MEC. Referencial curricular nacional para as escolas indígenas, 1998', '']],
  geo: [['Oliveira e Mourão. Estudos de geografia do Amazonas, Seduc/AM, 2017', 'estgeo'], ['Maia e Marmos. Geodiversidade do estado do Amazonas, CPRM, 2010', 'geodiv'], ['IBGE. Atlas geográfico escolar, 9ª edição', 'atlas'], ['Martinello, Pedro. A batalha da borracha na Segunda Guerra Mundial', 'batalha'], ['Bartoli, Estevan. Geografia do Amazonas e da Amazônia', ''], ['Souza, Márcio. História da Amazônia', ''], ['Benchimol, Samuel. Amazônia: formação social e cultural', ''], ['Braga, Sérgio Ivan Gil. Os bois-bumbás de Parintins', ''], ['Pontes Filho, Raimundo. Estudos de história do Amazonas', '']],
  inf: [['Guias do LibreOffice: Writer, Calc e Impress', 'lolivros'], ['CERT.br. Cartilha de Segurança: códigos maliciosos', 'malic'], ['Lei nº 13.709/2018: LGPD', 'lgpd'], ['Norton, Peter. Introdução à informática', ''], ['Bizelli e Barrozo. Informática passo a passo', ''], ['Sabino, Roberto. Windows e Microsoft 365', ''], ['Barrett, Daniel. Linux: guia prático', '']],
  leg: [['Constituição Federal de 1988', 'cf143'], ['Constituição do Estado do Amazonas', 'ceam'], ['Lei nº 1.762/1986: Estatuto dos Funcionários', 'l1762'], ['Lei nº 3.951/2013: plano de cargos da Seduc', 'l3951'], ['Lei nº 9.394/1996: LDB', 'ldb'], ['Lei nº 14.945/2024: altera a LDB', 'l14945'], ['Lei nº 8.069/1990: ECA', 'eca'], ['Lei nº 13.709/2018: LGPD', 'lgpd'], ['Lei nº 15.388/2026: Plano Nacional de Educação', 'l15388'], ['Lei nº 1.778/1987: Estatuto do Magistério', 'l1778'], ['Lei nº 4.605/2018: concursos no Amazonas', 'l4605'], ['Resolução nº 138/2012 do CEE/AM', ''], ['Referencial Curricular Amazonense, 2020', '']],
  ce: [['Lei nº 1.762/1986: Estatuto dos Funcionários', 'l1762'], ['Lei nº 12.527/2011: Lei de Acesso à Informação', 'lai'], ['Constituição Federal de 1988', 'cf143'], ['Manual de redação da Presidência da República, 3ª edição', 'manual3'], ['Matias-Pereira, José. Curso de administração pública', ''], ['Sobral e Peci. Administração: teoria e prática no contexto brasileiro', ''], ['Hall, Richard. Organizações: estruturas, processos e resultados', ''], ['Denhardt e Catlaw. Teorias da administração pública', ''], ['Osborne e Gaebler. Reinventando o governo', ''], ['Mariz e Rangel. Arquivologia: temas centrais', ''], ['Paes, Marilena Leite. Arquivo: teoria e prática', ''], ['Almeida, Walkiria. Recepção, atendimento e técnicas secretariais', ''], ['Vieira, Maria Christina. Comunicação empresarial: etiqueta e ética nos negócios', ''], ['Schiefler, Eduardo. Processo administrativo eletrônico', ''], ['Zockun e outros. Manual de direito administrativo digital', '']],
};
const OFICIAL = new Set([...Object.values(BIBLIO).flat().map(x => x[1]).filter(Boolean), 'cf', 'eca24']);      // a mesma lei em outra publicação oficial também vale
// Assunto → onde conferir. Número: posição na bibliografia da matéria; texto: código de material.
const REFS = {
  r8: [5], r15: [5], r22: [5, 3], r29: [3, 4], r36: [3, 4], r43: [4, 3], r50: [4, 3], r57: [4, 3], r64: [4, 3], r71: [4, 3], r78: [1, 2, 4],
  r9: [0], r16: [0], r23: [0], r30: [1], r37: [1], r44: [1], r51: [1], r58: [1], r65: [1], r72: [1], r79: [1],
  r5: [5, 0], r10: [5, 8], r17: [5, 8], r24: [8, 5], r31: [7], r38: [6, 5], r45: [3, 6], r52: [0, 4], r59: [4, 5], r66: [0, 4], r73: [0, 2], r80: [0, 1],
  r11: [3], r18: [5, 6], r25: [0, 5], r32: [0, 5], r39: [0, 5], r46: [4, 5], r53: [4, 5], r60: [5], r67: [1], r74: [2], r81: [1],
  r12: [0], r19: [1], r26: [2], r33: [2], r40: [2], r47: [2], r54: [3], r61: [4, 5], r68: [6],
  r4: [2, 4], r6: [5, 6], r13: [4, 5], r20: [5, 6], r27: [5, 8], r34: [8, 4], r41: [4, 7], r48: [4, 5], r55: [11, 8], r62: [10, 9], r69: [10, 1], r75: [3], r76: [10, 13], r82: [11, 12],
};
const refsDe = (r, m) => { const v = new Set(); return r.flatMap(t => (REFS[t] || []).map(i => BIBLIO[topico(t)?.m || m]?.[i])).filter(x => x && !v.has(x[0]) && v.add(x[0])).slice(0, 3); };
const SELO_OF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.500l2.700 2.100 3.400-.200 1 3.300 2.900 1.800-1.200 3.200 1.200 3.200-2.900 1.800-1 3.300-3.400-.200L12 21.900l-2.700-2.100-3.400.200-1-3.300L2 14.900l1.200-3.200L2 8.500l2.900-1.800 1-3.300 3.400.200z" fill="currentColor"/><path d="M7.600 11.900l3 3 5.800-6" fill="none" stroke="var(--selo-tr,#fff)" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const seloEdital = () => `<span class="selo" title="Consta da bibliografia do ${ANEXO}">${SELO_OF}Oficial do edital</span>`;
const origem = q => { const p = PROVAS_OF[q.of]; return p && `${p.banca}, ${p.nome}, ${p.quem}, questão ${q.n}`; };
// Em cima de cada questão: de onde ela veio.
const seloQ = q => q.of ? `<div class="proc real">${SELO_OF}<span><b>Questão de prova real</b> <span>${e(origem(q))}</span></span></div>` : `<div class="proc"><span>${q.ia ? 'Questão criada pelo Claude' : 'Questão inédita, no estilo da Cesgranrio'}</span></div>`;
const linkObra = ([t, k]) => {
  const x = k && MATERIAIS[k], s = seloEdital(); if (!x) return `<li><span>${e(t)}</span>${s}</li>`;
  return `<li>${abreAqui(k) ? `<button type="button" class="obra" data-a="ler" data-v="${k}">${e(t)}</button>` : `<a class="obra" ${PDFS[k] ? `data-a="lafora" data-v="${k}" ` : ''}href="${e(x[3])}" target="_blank" rel="noopener noreferrer">${e(t)}<span class="so"> (abre em outra aba)</span></a>`}${s}</li>`;
};
// Motivo de cada alternativa errada, escrito uma vez pelo Claude (ferramentas/explicacoes.mjs) e igual para todos. Só é baixado quando alguém erra.
let motivos = null, buscaMot = null;
const motivoDe = (id, r) => motivos?.[id]?.[r - 1] || '';
function pintarExpl() {
  const l = [...document.querySelectorAll('.pqnao')]; if (!l.length) return;
  if (!motivos) { buscaMot ||= fetch('explica.json?v=' + EXPLICA_V).then(x => x.ok ? x.json() : Promise.reject()).then(j => { motivos = j; pintarExpl(); }).catch(() => { buscaMot = null; }); return; }
  for (const n of l) { const t = motivoDe(n.dataset.xq, Number(n.dataset.xr)); n.hidden = !t; n.querySelector('.ler').textContent = t; }
}
// Comentário da questão corrigida: o que marcou, a certa, o motivo, a origem e onde conferir.
function coment(q, noForum, r) {
  const o = ordem(q), L = k => 'ABCDE'[o.indexOf(k)], tx = k => q.rec ? '' : `: ${e(q.a[k])}`, p = PROVAS_OF[q.of], refs = refsDe(q.r, q.m), errou = r !== undefined && r !== 0, as = q.r.map(topico).find(Boolean), aula = aulaDe(q), pq = q.pq || aula?.e;
  return `<div class="coment ${errou ? 'errou' : r === 0 ? 'acertou' : ''}" ${!aula && !q.ia && !q.rec && AULAS[profDe(q)] ? `data-aq="${e(q.id)}" data-af="${noForum ? 1 : ''}" data-ar="${r ?? ''}"` : ''}>${errou ? `<div class="porque"><p class="sua"><b>Você marcou ${L(r)}</b>${tx(r)}</p><p class="cer"><b>A certa é ${L(0)}</b>${tx(0)}</p></div>${pq?.[r - 1] ? `<section class="pqsua"><h4>Por que a sua opção não serve</h4><p class="ler">${e(pq[r - 1])}</p></section>` : EXPLICA_V && !q.ia ? `<section class="pqnao" data-xq="${e(q.id)}" data-xr="${r}" ${motivoDe(q.id, r) ? '' : 'hidden'}><h4>Por que a sua opção não serve</h4><p class="ler">${e(motivoDe(q.id, r))}</p><p class="mut peq">Explicação escrita pelo Claude. O gabarito não muda.</p></section>` : ''}` : r === 0 ? '<strong>Você acertou</strong>' : `<div class="porque"><p class="cer"><b>A certa é ${L(0)}</b>${tx(0)}</p></div>`}
${aula ? blocoProf(q, aula) : `<section><div class="topo"><h4>Por que esta é a resposta</h4>${q.nv ? `<span class="nivel n${q.nv}">${['', 'Fácil', 'Média', 'Difícil'][q.nv]}</span>` : ''}</div><p class="ler">${e(q.x)}</p>${q.ia ? '<p class="mut peq">Questão criada pelo Claude. Confira na lei ou na apostila antes de decorar.</p>' : ''}</section>`}
${pq ? `<details class="outras"><summary>${errou ? 'Por que as outras também não servem' : 'Por que as outras não servem'}</summary><ul>${o.filter(k => k && k !== r).map(k => `<li><b>${L(k)}</b><span><q>${e(String(q.a[k]).replace(/[.;]$/, ''))}</q>${e(pq[k - 1])}</span></li>`).join('')}</ul></details>` : ''}
<section><h4>De onde veio a pergunta</h4><p>${p ? `${SELO_OF.replace('<svg', '<svg class="mini"')}Prova real: ${e(origem(q))}. O gabarito é o final, ${p.pdf ? 'publicado pela banca' : 'impresso no próprio caderno'}.` : q.ia ? 'Escrita pelo Claude a seu pedido.' : `Escrita para esta plataforma, no estilo da Cesgranrio${as ? `, sobre um assunto do edital: ${e(as.a)}` : ''}. Não saiu de outra prova.`}</p>${p ? `<div class="lb">${p.pdf ? `<button type="button" class="b" data-a="ler" data-v="${p.pdf}">Ver o caderno da prova</button><button type="button" class="b" data-a="ler" data-v="${p.gab}">Ver o gabarito oficial</button>` : `<a class="b" href="${p.site}" target="_blank" rel="noopener noreferrer">Ver as provas de 2018<span class="so"> (abre em outra aba)</span></a>`}</div>` : ''}</section>
${refs.length ? `<section><h4>Onde estudar a resposta</h4><ul class="obras">${refs.map(linkObra).join('')}</ul></section>` : ''}
<div class="lb">${botaoCl(q.id, r)}${ias ? `<button class="b" data-a="explicar" data-v="${e(q.id)}">Explicar de outro jeito</button>` : ''}${!noForum && !q.ia && NUVEM && sessao() ? `<button class="b" data-a="duvida" data-v="${e(q.id)}">Tirar dúvida no fórum</button>` : ''}${as ? `<button class="b" data-a="apostila" data-v="${e(as.id)}">Apostilas do assunto</button>` : ''}${q.ia ? `<button class="b t x" data-a="foraia" data-v="${e(q.id)}">Descartar questão</button>` : ''}</div><div class="ler" id="xp-${e(q.id)}"></div></div>`;
}
// A bibliografia inteira da matéria, para a tela Apostila.
const vBiblio = m => `<details class="fontes biblio"><summary>Bibliografia oficial de ${e(NOME(m))}</summary><p class="mut">São as obras que o ${ANEXO} indica. As que têm link abrem de graça. As outras são livros à venda: procure em bibliotecas ou livrarias.</p><ul class="obras">${BIBLIO[m].map(linkObra).join('')}</ul></details>`;

// ───────── recortes das provas ─────────
const recs = new Map(), docsRec = new Map(); let filaRec = Promise.resolve();
const docRec = k => { if (!docsRec.has(k)) { const t = Promise.all([abrirPdfjs(), fontePdf(k, pdfDe(k))]).then(([pj, f]) => { const a = pj.getDocument({ ...f, disableAutoFetch: true, disableStream: true, rangeChunkSize: 524288, isEvalSupported: false, cMapUrl: PJS + 'cmaps/', cMapPacked: true, standardFontDataUrl: PJS + 'standard_fonts/' }); if (f.range) f.range.cai = () => { docsRec.delete(k); a.destroy(); }; return a.promise; }); t.catch(() => docsRec.delete(k)); docsRec.set(k, t); } return docsRec.get(k); };
async function recortar(id) {
  if (recs.get(id)?.l) return recs.get(id);
  const doc = await docRec(id === 'cn8' ? 'cnb8m' : id.split('_')[0]), l = [];
  for (const [n, x0, y0, x1, y1] of RECORTES[id]) {
    const pg = await doc.getPage(n), z = x1 - x0 > 300 ? 2.6 : 3, v = pg.getViewport({ scale: z, offsetX: -x0 * z, offsetY: -y0 * z }), c = document.createElement('canvas'); c.width = (x1 - x0) * z; c.height = (y1 - y0) * z;
    await pg.render({ canvasContext: c.getContext('2d'), viewport: v }).promise;
    const H = pg.getViewport({ scale: 1 }).height, its = (await pg.getTextContent()).items.filter(i => i.str && i.transform[4] >= x0 - 2 && i.transform[4] < x1 && H - i.transform[5] >= y0 && H - i.transform[5] <= y1 + 1).map(i => ({ s: i.str, x: i.transform[4], y: H - i.transform[5], f: i.width }));
    const lin = []; for (const i of its) { const u = lin.find(u => Math.abs(u.y - i.y) < 4); u ? u.i.push(i) : lin.push({ y: i.y, i: [i] }); }
    const txt = lin.sort((a, b) => a.y - b.y).map(u => { let r = '', fim = null; for (const i of u.i.sort((a, b) => a.x - b.x)) { r += (fim !== null && i.x - fim > 1.2 && !r.endsWith(' ') ? ' ' : '') + i.s; fim = i.x + i.f; } return r.trim(); }).filter(Boolean).join('\n').replace(/([a-zà-ú])-\n-?([a-zà-ú])/g, '$1$2').replace(/\n(?!\([A-E]\)|I{1,3}V? |IV )/g, ' ').replace(/^\d+ /, '');
    l.push({ u: await new Promise((ok, no) => c.toBlob(b => b ? ok(URL.createObjectURL(b)) : no(new Error('recorte')), 'image/webp', .92)), w: x1 - x0, h: y1 - y0, txt });
  }
  recs.set(id, { l }); return recs.get(id);
}
const figRec = id => { const x = recs.get(id); return x?.l ? `${x.l.map(i => `<div class="folhinha ${i.w > 300 ? 'larga' : ''}" ${i.w > 300 ? 'tabindex="0"' : ''}><img src="${i.u}" width="${Math.round(i.w)}" height="${Math.round(i.h)}" alt=""></div>`).join('')}<details class="emtexto"><summary>Ler em texto</summary><p class="ler">${e(x.l.map(i => i.txt).join('\n'))}</p></details>` : x?.erro ? `<p class="alerta" role="alert"><span>Não foi possível carregar esta questão. Confira a internet.</span><button type="button" class="b" data-a="denovorec" data-v="${id}">Tentar de novo</button></p>` : `${RECORTES[id].map(([, a, b, c, d]) => `<div class="folhinha espera ${c - a > 300 ? 'larga' : ''}"><i style="aspect-ratio:${Math.round(c - a)}/${Math.round(d - b)}"></i></div>`).join('')}<p class="mut peq" role="status">Abrindo a questão no caderno oficial</p>`; };
const recorte = id => `<div class="recorte" data-rec="${id}">${figRec(id)}</div>`;
// Depois de cada desenho: carrega o que ainda falta, um de cada vez, e troca no lugar.
function pintarRecs() {
  for (const n of document.querySelectorAll('.recorte')) { const id = n.dataset.rec; if (recs.has(id)) continue; recs.set(id, {}); filaRec = filaRec.then(() => recortar(id)).catch(() => recs.set(id, { erro: 1 })).then(() => { for (const m of document.querySelectorAll(`.recorte[data-rec="${id}"]`)) m.innerHTML = figRec(id); }); }
}
