// Teste das provas que baixam o próprio conteúdo (Professor de disciplina e Apoio). Rode no console, sem entrar na conta: await testarProvas()
// Para testar só algumas: await testarProvas(['dma', 'eit'])
window.testarProvas = async (so = null) => {
  if (sessao()) return ['FALHA saia da conta antes: o teste mexe nos dados'];
  const bk = localStorage.getItem(LS), R = [], ok = (n, c) => R.push((c ? 'ok   ' : 'FALHA ') + n), w = ms => new Promise(r => setTimeout(r, ms)), tx = s => $(s)?.textContent || '', livre0 = livre, erros = [], pega = ev => erros.push(ev.message);
  addEventListener('error', pega); livre = true; for (const c of COLS) B[c] = {}; aplicarCargo(); pend = {}; vista = 'hoje'; desenhar();
  const lista = Object.keys(NOVAS).filter(k => INDICE[k] && (!so || so.includes(k))), livros = new Set();
  // ── a escolha, clicando como a pessoa clica ──
  if (!so) {
    A.trocarconc(); A.usarconc('seduc-am'); const g = [...document.querySelectorAll('.cargos .cargo')]; ok('quatro cargos e dois grupos', g.length === 6);
    for (const x of ['pr', 'ap']) { const b = $(`[data-a=vergrupo][data-v=${x}]`), tem = lista.some(k => CARGOS['seduc-am'][k].g === x); ok('grupo ' + x + (tem ? ' abre' : ' em breve'), !!b === tem); }
    A.vergrupo('pr'); ok('17 disciplinas no regular', document.querySelectorAll('.prova1').length === 17 && !$('.prova1[disabled]')); ok('três etapas', document.querySelectorAll('.passosesc li').length === 3 && tx('.passosesc .at').includes('Disciplina'));
    for (const [m, n] of [['m', 18], ['p', 11], ['e', 11]]) { $(`.modosp [data-v="${m}"]`).click(); ok('modalidade ' + m + ': ' + document.querySelectorAll('.prova1').length, document.querySelectorAll('.prova1').length === n && !$('.prova1[disabled]')); }
    A.voltargrupo(); ok('volta aos cargos', !!$('.cargos')); A.voltarcargo(); A.voltarconc();
  }
  for (const k of lista) {
    ui.cargode = 'seduc-am'; erros.length = 0; A.usarcargo(k); if ($('#dlg').open) fechar();
    for (let i = 0; i < 200 && CARGO !== k; i++) await w(20);
    const t = topicos(), qs = todas(), prof = CARGOS['seduc-am'][k].g === 'pr', ruim = [], ve = (n, c) => c || ruim.push(n);
    if (CARGO !== k) { ok(k + ' não abriu', false); continue; }
    ve('quantidades', t.length === INDICE[k].a && qs.length === INDICE[k].q); ve('formato', totProva() === 80 && !!MAT.ped === prof && cfg().fmt.ce === (prof ? 20 : 30)); ve('progresso próprio', PREF === k + '_' && t.every(x => !x.st));
    ve('datas antes da prova, sem domingo', t.every(x => x.d < EDITAL.prova && new Date(x.d + 'T12:00').getDay())); ve('resumo em todo assunto', t.every(x => RESUMOS[x.id])); ve('questão em todo assunto', t.every(x => qs.some(q => q.r.includes(x.id)))); ve('assunto de cada questão existe', qs.every(q => q.r.every(i => topico(i)) && q.a.length === 5)); ve('obra em cada questão', qs.every(q => refsDe(q.r, q.m).length));
    for (const c of [...new Set([...Object.values(AP_MAT).join(' ').split(' '), ...t.flatMap(x => (AP_ASSUNTO[x.id] || '').split(' '))])].filter(Boolean)) { ve('apostila ' + c, !!MATERIAIS[c]); if (PDFS[c]) livros.add(c); }
    for (const v of ['hoje', 'cronograma', 'apostila', 'simulados', 'chances', 'redacao', 'mapa', 'mais']) { try { ir(v); ve('tela ' + v, tx('#main').length > 80 && !/undefined|NaN|\[object/.test(tx('#main'))); } catch (x) { ruim.push('tela ' + v + ': ' + x.message); } }
    { ir('chances'); ve('títulos só para professor', /Juntar os títulos/.test(tx('#main')) === prof); ir('redacao'); ve('tema certo para o cargo', (prof ? TEMASR : TEMASA).includes(temaDaSemana()) && document.querySelectorAll('.temasr li').length === (prof ? TEMASR : TEMASA).length && /ligado à atualidade/.test(tx('#main')) !== prof && /para professor/.test(pedidoRed(true)) === prof); }
    A.completa(); if ($('#dlg').open) ($('#dlg [data-a=sim]') || $('#dlg .b.p'))?.click(); await w(5); { const x = S.run.exam, c = {}; for (const i of x?.qs || []) c[questao(i).m] = (c[questao(i).m] || 0) + 1; ve('prova de 50: ' + JSON.stringify(c), x?.qs.length === 50 && new Set(x.qs).size === 50 && c.ce === (prof ? 20 : 30)); delete S.run.exam; }
    { const a = t.find(x => x.m === 'ce').id; A.estudar(a); ve('estudar', vista === 'foco' && T()?.tid === a && document.querySelectorAll('#et1 .cp').length > 0); A.descartar(); }
    ve('erro na página: ' + erros[0], !erros.length); ok(k + ' ' + t.length + '/' + qs.length + (ruim.length ? ' → ' + ruim.slice(0, 6).join('; ') : ''), !ruim.length);
  }
  { const f = await Promise.all([...livros].flatMap(c => ['apostilas/capas/' + c + '.webp', ...(PDFS[c][1] === 'aqui' ? ['apostilas/pdf/' + c + '.pdf'] : [])]).map(u => fetch(u, { method: 'HEAD' }).then(r => r.ok ? '' : u))); ok('capas e PDFs existem: ' + livros.size + ' ' + f.filter(Boolean).slice(0, 8), !f.some(Boolean)); }
  removeEventListener('error', pega); if (rd) sairRd(); pend = {}; for (const c of COLS) B[c] = {}; bk === null ? localStorage.removeItem(LS) : localStorage.setItem(LS, bk); const j = JSON.parse(bk || '{}'); for (const c of COLS) if (j[c]) B[c] = j[c]; ui.res = null; ui.escolher = false; vista = 'hoje'; aplicarCargo(); livre = livre0; desenhar();
  return R;
};
