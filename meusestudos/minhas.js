// Arquivos no Supabase Storage (espaço privado "estudos") e apostilas que a própria pessoa anexa.
const LIMITE = 50 * 1024 * 1024;
const tam = b => b >= 1e6 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
const idArq = () => crypto.randomUUID?.() || [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('').replace(/(.{8})(.{4}).(.{3}).(.{3})(.{12})/, '$1-$2-4$3-a$4-$5');
async function subir(cam, arq, tipo, prog) {
  const t = await token();
  await new Promise((ok, no) => {
    const x = new XMLHttpRequest(); x.open('POST', SUPA + '/storage/v1/object/estudos/' + cam);
    x.setRequestHeader('apikey', SUPA_KEY); x.setRequestHeader('Authorization', 'Bearer ' + t); x.setRequestHeader('Content-Type', tipo); x.setRequestHeader('cache-control', 'max-age=3600');
    x.upload.onprogress = ev => ev.lengthComputable && prog?.(ev.loaded / ev.total); x.onerror = () => no(falha('rede', 0));
    x.onload = () => { if (x.status < 300) return ok(); const m = x.responseText || ''; no(falha(/bucket/i.test(m) ? 'tabela' : /row-level|unauthorized|security/i.test(m) ? 'cheio' : /exceeded|too large/i.test(m) ? 'grande' : 'http', x.status)); };
    x.send(arq);
  });
}
const assinar = async cam => SUPA + '/storage/v1' + (await api('/storage/v1/object/sign/estudos/' + cam, { corpo: { expiresIn: 21600 }, token: await token() })).signedURL;
const copiarArq = async (de, para) => api('/storage/v1/object/copy', { corpo: { bucketId: 'estudos', sourceKey: de, destinationKey: para }, token: await token() });
const apagarArq = async cams => cams.length ? api('/storage/v1/object/estudos', { metodo: 'DELETE', corpo: { prefixes: cams }, token: await token() }) : null;
const ERROARQ = { rede: 'Sem conexão. Tente de novo.', tabela: 'O espaço para arquivos ainda não foi ativado no Supabase. Falta rodar o supabase.sql.', cheio: 'Seu espaço de 200 MB acabou. Apague alguma apostila ou áudio para abrir lugar.', grande: 'O arquivo passa do limite de 50 MB.', senha: 'Este PDF tem senha. Salve uma cópia sem senha e tente de novo.', pdf: 'Este arquivo não é um PDF válido.', sessao: 'Entre de novo na sua conta para enviar arquivos.' };
const erroArq = x => ERROARQ[x?.code] || 'Não deu certo agora. Tente de novo em instantes.';

async function abrirPdfjs() { pdfjs ||= await import('./lib/pdf.min.mjs'); pdfjs.GlobalWorkerOptions.workerSrc = new URL('lib/pdf.worker.min.mjs', location.href).href; return pdfjs; }
// Confere o PDF e faz a miniatura da primeira página aqui no aparelho.
async function fichaPdf(arq) {
  if (arq.size > LIMITE) throw falha('grande', 0);
  const data = new Uint8Array(await arq.arrayBuffer()); if (!new TextDecoder('latin1').decode(data.subarray(0, 1024)).includes('%PDF')) throw falha('pdf', 0);
  const pj = await abrirPdfjs(), tarefa = pj.getDocument({ data, isEvalSupported: false, cMapUrl: PJS + 'cmaps/', cMapPacked: true, standardFontDataUrl: PJS + 'standard_fonts/' });
  try {
    const doc = await tarefa.promise, pg = await doc.getPage(1), v1 = pg.getViewport({ scale: 1 }), v = pg.getViewport({ scale: 260 / v1.width }), c = document.createElement('canvas');
    c.width = 260; c.height = Math.min(520, Math.round(v.height)); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    await pg.render({ canvasContext: x, viewport: v }).promise; let capa = c.toDataURL('image/jpeg', .72); if (capa.length > 45000) capa = c.toDataURL('image/jpeg', .4); if (capa.length > 45000) capa = '';
    return { n: doc.numPages, c: capa };
  } catch (x) { throw falha(x?.name === 'PasswordException' ? 'senha' : 'pdf', 0); } finally { tarefa.destroy(); }
}
const imgSegura = s => /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s || '') ? s : '';

const minhas = () => Object.entries(S.pdfs).map(([id, x]) => ({ ...x, id })).sort((a, b) => b.ts - a.ts);
const podeAnexar = () => NUVEM && !!sessao();
function capaMinha(x) {
  const k = 'meu:' + x.id, l = lidos()[k], im = imgSegura(x.c);
  return `<div class="cpm"><button class="cp m-${MAT[x.m] ? x.m : 'sim'}" data-a="ler" data-v="${e(k)}"><span class="ca">${im ? `<img src="${im}" alt="">` : `<span class="arte"><svg viewBox="0 0 24 24" aria-hidden="true">${TIPO.livro}</svg><b>${silabas(e(x.t))}</b></span>`}${SELO}${l ? `<span class="li"><i style="width:${Math.max(3, pct(l.p, l.n))}%"></i></span>` : ''}</span><span class="tt">${e(x.t)}</span><span class="mut">${l ? `Página ${l.p} de ${l.n}` : n1(x.n, 'página', 'páginas')}</span></button><button class="edp" data-a="editapdf" data-v="${e(x.id)}" aria-label="Editar ${e(x.t)}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC.mais}</svg></button>${botaoBx(k, x.t, 'bx2')}</div>`;
}
const opAssunto = (m, v) => `<option value="">A matéria inteira</option>` + topicos().filter(t => t.m === m).map(t => `<option value="${e(t.id)}" ${t.id === v ? 'selected' : ''}>${e(t.a.length > 90 ? t.a.slice(0, 88) + '…' : t.a)}</option>`).join('');
const campoPdf = `<label class="solta">Arquivo PDF<input type="file" name="arq" id="parq" accept="application/pdf,.pdf" required></label>`;
function dAnexar(id) {
  const x = id ? S.pdfs[id] : null, m = x?.m || ui.amat || 'pt'; if (id && !x) return;
  abrir(`<form data-f="anexar" data-v="${e(id || '')}"><h2 id="dlg-t">${id ? 'Editar apostila' : 'Anexar apostila'}</h2>${id ? '' : `<p class="mut">Só você vê o arquivo, em qualquer aparelho com a sua conta. Até 50 MB por PDF.</p>${campoPdf}`}
<label>Nome<input name="t" id="pt" maxlength="120" value="${e(x?.t)}" placeholder="Ex.: Resumo de Direito Administrativo" required></label><label>Matéria<select name="m" id="pm">${opMat(m)}</select></label><label>Assunto<select name="tid" id="ptid">${opAssunto(m, x?.tid)}</select></label>
<div class="bar envio" hidden><i style="width:0"></i></div><p id="pmsg" role="status" hidden></p><div class="lb"><button class="b p">${id ? 'Salvar' : 'Anexar apostila'}</button><button type="button" class="b" data-a="fechar">Voltar</button>${id ? `<button type="button" class="b t x" data-a="apagapdf" data-v="${e(id)}">Apagar</button>` : ''}</div></form>`);
}
// Envia mostrando o andamento na janela aberta; se ela for fechada, o envio continua.
async function comAndamento(f, fn) {
  const bt = f.querySelector('.b.p'), bar = f.querySelector('.envio'), msg = f.querySelector('[role=status]'), diz = t => { msg.hidden = false; msg.textContent = t; }; bt.disabled = true; bar.hidden = false;
  try { diz('Preparando o arquivo…'); await fn(p => { bar.firstChild.style.width = Math.round(p * 100) + '%'; diz(p < 1 ? `Enviando, ${Math.round(p * 100)}%` : 'Guardando…'); }); if (f.isConnected) fechar(); return true; }
  catch (x) { console.warn('arquivo', x?.code || x); bar.hidden = true; diz(erroArq(x)); if (!f.isConnected) aviso(erroArq(x)); bt.disabled = false; return false; }
}
async function anexar(f, id, o) {
  const t = o.t.trim(); if (!t) return;
  if (id) { salvar('pdfs', id, { ...S.pdfs[id], t, m: o.m, tid: o.tid }); fechar(); desenhar(); return aviso('Apostila atualizada.'); }
  const arq = o.arq, dona = sessao()?.uid, nova = idArq(), cam = `u/${dona}/${nova}.pdf`;
  if (await comAndamento(f, async p => { const x = await fichaPdf(arq); await subir(cam, arq, 'application/pdf', p); if (sessao()?.uid !== dona) throw falha('sessao', 0); salvar('pdfs', nova, { t, m: o.m, tid: o.tid, n: x.n, c: x.c, tam: arq.size, p: cam, ts: Date.now() }); })) { ui.amat = ui.amat && o.m; desenhar(); aviso('Apostila anexada em ' + NOME(o.m) + '.'); }
}
const A_MINHAS = {
  anexar: () => dAnexar(), editapdf: id => dAnexar(id),
  apagapdf(id) { const x = S.pdfs[id]; if (x) perguntar('Apagar esta apostila?', `“${x.t}” sai de todos os seus aparelhos, e não dá para desfazer.`, 'Apagar', async () => { try { await apagarArq([x.p]); } catch (er) { return aviso(erroArq(er)); } if (temBaixado('meu:' + id)) await tirarLivro('meu:' + id); salvar('pdfs', id, null); if (lidos()['meu:' + id]) { const l = { ...lidos() }; delete l['meu:' + id]; salvar('cfg', 'leitura', l); } desenhar(); aviso('Apostila apagada.'); }); },
};
document.addEventListener('change', ev => {
  const i = ev.target; if (i.id === 'pm' && $('#ptid')) $('#ptid').innerHTML = opAssunto(i.value);
  if (i.id === 'parq' && i.files[0]) { const n = i.form.querySelector('[name=t]'); if (!n.value) n.value = i.files[0].name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim().slice(0, 120); }
});
