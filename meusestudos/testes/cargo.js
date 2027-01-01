// Teste da troca de cargo e do Merendeiro. Rode no console, com a página aberta localmente: await testarCargo()
window.testarCargo = async () => {
  if (sessao()) return ['FALHA saia da conta antes: o teste mexe nos dados'];
  const bk = localStorage.getItem(LS), R = [], ok = (n, c) => R.push((c ? 'ok   ' : 'FALHA ') + n), w = ms => new Promise(r => setTimeout(r, ms)), tx = s => $(s)?.textContent || '', livre0 = livre;
  const cargo = c => { salvar('cfg', 'concurso', { id: 'seduc-am', cargo: c, ts: 1 }); desenhar(); };
  livre = true; for (const c of COLS) { B[c] = {}; } aplicarCargo(); pend = {}; ui.res = null; vista = 'hoje'; desenhar();
  // ── Assistente Técnico, como sempre ──
  ok('começa em Assistente Técnico', CARGO === 'at' && PREF === '' && cfg().fmt.pt === 8 && MAT.rl.startsWith('Racioc') && topicos().length === PLANO.length && todas().length === 954);
  salvar('topics', 'r8', { st: hoje(), rev: [] }); salvar('exams', 'e1', { ts: 1, dt: hoje(), tit: 'x', qs: ['pt1'], r: { pt1: 0 }, used: 5, lim: 0 }); setCfg({ h: 3 }); A.timer?.call?.(0);
  salvar('run', 'timer', { k: 't', n: 0, tid: 'r8', m: 'pt', foco: 50, pausa: 10, acc: 0, since: Date.now() - 5000, desc: 0 });
  // ── troca ──
  A.usarcargo && (ui.cargode = 'seduc-am'); A.usarcargo('me'); ok('trocou para Merendeiro', CARGO === 'me' && PREF === 'me_' && cargoAtual().n === 'Merendeiro' && !escolhendo());
  if ($('#dlg').open) fechar();
  ok('o cronômetro do outro cargo parou', B.run.timer && !B.run.timer.since && B.run.timer.acc >= 5 && !S.run.timer);
  ok('começa do zero no cargo novo', !Object.keys(S.topics).length && !provas().length && topicos().every(t => !t.st));
  ok('formato do edital', JSON.stringify(cfg().fmt) === '{"pt":7,"rl":5,"geo":3,"inf":2,"leg":3,"ce":20}' && cfg().h === 1 && cfg().letra === 'g' && soma(Object.keys(MAT), somaPeso) === 60);
  ok('conteúdo próprio', topicos().length === 49 && todas().length === 222 && MAT.rl === 'Matemática' && todas().every(q => q.r.every(i => topico(i))) && todas().every(q => refsDe(q.r, q.m).length));
  ok('todo assunto tem resumo e apostila ou matéria com apostila', topicos().every(t => RESUMOS[t.id] && (codigos(AP_ASSUNTO[t.id]).length || codigos(AP_MAT[t.m]).length)));
  ok('sem dia repetido, sem fim de semana e antes da prova', new Set(topicos().map(t => t.d)).size === 49 && topicos().every(t => ![0, 6].includes(new Date(t.d + 'T12:00').getDay()) && t.d < EDITAL.prova));
  const proibido = /Assistente Técnico|nota de corte|Raciocínio Lógico|crase|undefined|NaN|\[object/;
  for (const v of ['hoje', 'cronograma', 'pratica', 'mapa', 'apostila', 'foco', 'simulados', 'desempenho', 'chances', 'mais', 'concurso', 'videos', 'ajustes']) { if (!VIS[v]) continue; ir(v); await w(20); const t = tx('#main').replace(tx('.pg > .fontes'), ''), m = t.match(proibido); ok('tela ' + v + (m ? ': ' + m[0] : ''), t.length > 80 && !m); }
  ok('menu mostra a prova prática', !!document.querySelector('nav [href="#pratica"], #main [href="#pratica"]') || !!$('#itens .n-pratica'));
  // ── prova completa ──
  A.completa(); if ($('#dlg').open) { const b = $('#dlg [data-a=sim]') || $('#dlg .b.p'); b?.click(); } await w(40); { const x = S.run.exam, c = {}; for (const i of x?.qs || []) c[questao(i).m] = (c[questao(i).m] || 0) + 1; ok('prova com 40 questões no formato: ' + JSON.stringify(c), x?.qs.length === 40 && c.pt === 7 && c.rl === 5 && c.geo === 3 && c.inf === 2 && c.leg === 3 && c.ce === 20 && !B.run.exam);
    if (x) { salvar('run', 'exam', { ...x, r: Object.fromEntries(x.qs.map((q, i) => [q, i % 4 ? 0 : 1])) }); const ps = x.qs; salvar('run', 'exam', null); salvar('exams', 'p1', { ts: Date.now(), dt: hoje(), tit: 'Prova completa', qs: ps, r: Object.fromEntries(ps.map((q, i) => [q, i % 4 ? 0 : 1])), used: 6000, lim: 12600, edital: true }); } }
  ui.res = 'p1'; ir('simulados'); ui.res = 'p1'; desenhar(); ok('resultado sem comparação com corte', tx('#main').length > 300 && !proibido.test(tx('#main'))); ui.res = null;
  ir('chances'); ok('minha nota de 60', /de 60 pontos/.test(tx('.notame')) && tx('.notame').includes('Mínimo: 30') && !tx('#main').includes('%.'));
  ok('explica por que não há Chances', tx('.rec').includes('Cadê a tela Chances?') && tx('.rec').includes('Merendeiro') && !!$('.rec .olho'));
  // ── provas seguidas quase não repetem ──
  { const vistos = new Set(); let rep = 0; for (let i = 0; i < 5; i++) { A.completa(); if ($('#dlg').open) ($('#dlg [data-a=sim]') || $('#dlg .b.p'))?.click(); const q = S.run.exam?.qs || []; for (const k of q) vistos.has(k) ? rep++ : vistos.add(k); if (q.length) { S.exams['z' + i] = { ts: Date.now() + i, dt: hoje(), tit: 'Prova completa', qs: q, r: Object.fromEntries(q.map(k => [k, 0])), used: 1, lim: 0, edital: true }; salvar('run', 'exam', null); } } ok('cinco provas, questões repetidas: ' + rep, vistos.size > 150); for (let i = 0; i < 5; i++) delete S.exams['z' + i]; }
  // ── estudo de um assunto ──
  abrirLeitor: { const t = resumoHtml?.('mce9') || ''; ok('resumo abre', t.includes('Zona de perigo')); }
  salvar('topics', 'mce9', { st: hoje(), rev: [] });
  // ── prova prática ──
  ir('pratica'); $('[data-pr="0"]').click(); ok('checklist guarda', S.cfg.pratica.chk[0] === 1 && tx('#main').includes('1 de 6'));
  { const f = $('form.aval'); f.querySelectorAll('input').forEach(i => { i.checked = true; }); f.requestSubmit(); ok('treino perfeito dá 100', tx('#dlg h2') === '100 de 100 pontos'); fechar(); $('form.aval').requestSubmit(); ok('treino vazio dá 0', tx('#dlg h2') === '0 de 100 pontos' && tx('#dlg').includes('não passaria')); fechar(); ok('treinos ficam na lista', S.cfg.pratica.t.length === 2); A.prtempo(); await w(30); ok('relógio de 30 minutos', /^(30:00|29:59)$/.test(tx('#relp'))); A.prtempo(); }
  setCfg({ h: 2, meta: 7 });
  // ── volta: nada se perde nem se mistura ──
  cargo('at'); ok('Assistente Técnico intacto', Object.keys(S.topics).join() === 'r8' && Object.keys(S.exams).join() === 'e1' && cfg().h === 3 && cfg().fmt.pt === 8 && cfg().letra === 'n' && MAT.rl.startsWith('Racioc') && todas().length === 954 && !S.cfg.pratica); ir('chances'); ok('Chances continua no Assistente', !$('.rec') && tx('#main h1') === 'Minhas chances');
  ok('prova prática some do menu e do endereço', !$('#itens .n-pratica') && (ir('pratica'), vista === 'hoje'));
  cargo('me'); ok('Merendeiro intacto', Object.keys(S.topics).join() === 'mce9' && Object.keys(S.exams).join() === 'p1' && cfg().h === 2 && cfg().meta === 7 && S.cfg.pratica.t.length === 2);
  ok('nomes guardados não se misturam', Object.keys(B.topics).sort().join() === 'me_mce9,r8' && [...COLS].every(c => Object.keys(B[c]).every(k => /^[\w-]{1,64}$/.test(k))));
  // ── sincronização entre aparelhos ──
  receber?.([{ col: 'topics', id: 'me_mce1', v: { st: hoje(), rev: [] }, ts: Date.now() + 1e4 }, { col: 'topics', id: 'r9', v: { st: hoje(), rev: [] }, ts: Date.now() + 1e4 }]); ok('o que chega de outro aparelho vai para o cargo certo', (!!S.topics.mce1 && !S.topics.r9 && !!B.topics.r9));
  // ── conteúdo da administração ──
  { const c0 = Cont; aplicarConteudo([{ id: 'c-1', tipo: 'questao', publicado: true, dados: { m: 'ce', r: 'mce1', q: 'Só Merendeiro', a: ['a', 'b', 'c', 'd', 'e'], x: 'x', cargo: 'me' } }, { id: 'c-2', tipo: 'video', publicado: true, dados: { m: 'ce', t: 'Antigo', y: 'rIsyat3640M' } }]); ok('vídeo do outro cargo não aparece', !videos().length); cargo('at'); ok('vídeo sem cargo é do Assistente', videos().length === 1); 
    const vd = (id, tid, m, y, mais) => ({ id, tipo: 'video', publicado: true, dados: { m, t: id, y, tid, cargo: 'at', ...mais } }); aplicarConteudo([vd('e1', 'r8', 'pt', 'aaaaaaaaaa1'), vd('e2', 'r4', 'ce', 'aaaaaaaaaa2'), vd('e3', 'r6', 'ce', 'aaaaaaaaaa3'), vd('e4', '', 'pt', 'aaaaaaaaaa4'), { ...vd('e5', 'r9', 'rl', 'aaaaaaaaaa5'), publicado: false }, vd('e6', 'r8', 'pt', 'aaaaaaaaaa1', { cargo: 'pi' })]);
    cargo('pi'); ok('vídeo do mesmo assunto vale em outro cargo, sem repetir', videos().map(x => x.id + x.dados.m + x.dados.tid).sort().join() === 'e2legr12,e6ptr8'); ok('painel só mostra os do cargo', videos(true).map(x => x.id).join() === 'e6'); cargo('at'); ok('no cargo de origem nada muda', videos().map(x => x.id).sort().join() === 'e1,e2,e3,e4'); cargo('me'); ok('Merendeiro não recebe vídeo de outro nível', !videos().length); aplicarConteudo(c0); }
  // ── cópia e zerar ──
  A.zerar(); ok('zerar avisa do outro cargo', tx('#dlg').includes('O que você estudou para Assistente Técnico também será apagado')); fechar();
  { const copia = JSON.parse(JSON.stringify(B)); ok('a cópia leva os dois cargos', !!copia.topics.r8 && !!copia.topics.me_mce9); zerar?.(); await w(30); ok('zerar apaga os dois cargos e mantém a escolha', !Object.keys(B.topics).length && !Object.keys(B.exams).length && B.cfg.concurso?.cargo === 'me' && CARGO === 'me'); }
  if ($('#dlg').open) fechar();
  // devolve tudo
  pend = {}; for (const c of COLS) B[c] = {}; bk === null ? localStorage.removeItem(LS) : localStorage.setItem(LS, bk); const j = JSON.parse(bk || '{}'); for (const c of COLS) if (j[c]) B[c] = j[c]; aplicarCargo(); ui.res = null; vista = 'hoje'; livre = livre0; desenhar();
  return R;
};
