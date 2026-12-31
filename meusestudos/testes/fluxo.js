// Teste de fluxo: cole no console com a página aberta localmente. Usa e depois restaura os dados locais.
window.testar = async () => {
  if (sessao()) return ['FALHA saia da conta antes: o teste mexe nos dados'];
  const bk = localStorage.getItem(LS), R = [], ok = (n, c) => R.push((c ? 'ok   ' : 'FALHA ') + n), w = ms => new Promise(r => setTimeout(r, ms));
  livre = false; desenhar(); ok('sem conta, só a entrada aparece', !$('#porta').hidden && !!$('#porta #ce') && !$('#main').textContent); A.conta('criar'); ok('entrada troca para criar conta', $('#porta form').dataset.v === 'criar'); A.conta('entrar');
  livre = true; for (const c of COLS) B[c] = {}; aplicarCargo(); pend = {}; ui.res = null; ui.chNota = ''; ui.chTeste = null; desenhar(); ok('com conta, a entrada some', $('#porta').hidden && $('#main').textContent.length > 100);
  const so = d => soma(d, y => y), perto = (a, b, t) => Math.abs(a - b) < t;
  ok('distribuição soma 1 e vai até 60', perto(so(distribuicao(plana(.5))), 1, 1e-9) && distribuicao(plana(.5)).length === 61);
  ok('normal inversa', perto(FiInv(.975), 1.96, .001) && perto(Fi(1.96), .975, .0001));
  ok('corte de 2018 em Manaus é reproduzido', perto(corte(62, C18.presentes) / 60, 43 / 55, .025));
  { const c = corte(106, 18750), ps = [.3, .5, .7, .8, .9, 1].map(p => chance(plana(p), c)); ok('chance cresce com a nota: ' + ps.map(pcent), ps.every((p, i) => !i || p >= ps[i - 1]) && ps[0] < .01 && ps[5] > .95); ok('mais inscritos, corte maior', corte(106, 30000) > c && corte(212, 18750) < c); }
  ok('62 municípios, 339 vagas na lista principal', Object.keys(VAGAS).length === 62 && soma(Object.values(VAGAS), y => y) === 339);
  ok('68 assuntos', topicos().length === 68);
  ok('ordem é permutação', todas().every(q => [...ordem(q)].sort().join() === '0,1,2,3,4'));
  const d = [0, 0, 0, 0, 0]; todas().forEach(q => d[ordem(q).indexOf(0)]++); R.push('gabaritos A-E: ' + d);
  { const f = cfg().fmt, vistas = new Set(); let rep = 0, forma = true;
    for (let i = 1; i <= 20; i++) { const qs = Object.keys(MAT).flatMap(m => sortearProva(m, Number(f[m]))); qs.forEach(q => vistas.has(q.id) ? rep++ : vistas.add(q.id));
      const t = qs.filter(q => q.t); forma &&= qs.length === 40 && t.length === 4 && new Set(t.map(q => q.t)).size === 1;
      S.exams['s' + i] = { ts: i, dt: hoje(), tit: 'x', qs: qs.map(q => q.id), r: Object.fromEntries(qs.map((q, k) => [q.id, k % 3 ? 0 : 1])), used: 9, lim: 9 }; }
    ok('20 provas completas sem repetir questão: ' + vistas.size, rep === 0 && vistas.size === 800); ok('cada prova traz um texto com 4 perguntas', forma);
    for (let i = 21; i < 60 && todas().some(naoVista()); i++) { const qs = Object.keys(MAT).flatMap(m => sortear(todas().filter(q => q.m === m).filter(naoVista()), 40)); S.exams['s' + i] = { ts: i, dt: hoje(), tit: 'x', qs: qs.map(q => q.id), r: Object.fromEntries(qs.map((q, k) => [q.id, k % 3 ? 0 : 1])), used: 9, lim: 9 }; }
    ok('esgotadas as novas, voltam as erradas antes das certas', !todas().some(naoVista()) && Object.keys(MAT).flatMap(m => sortear(todas().filter(q => q.m === m && !q.t), 3)).every(q => dominio()[q.id].erro)); S.exams = {}; }
  A.completa(); let x = S.run.exam;
  ok('prova 40 sem repetição', x.qs.length === 40 && new Set(x.qs).size === 40 && x.lim === 12600);
  ok('data da prova', cfg().prova === '2027-03-21');
  ok('distribuição', Object.entries(cfg().fmt).every(([m, n]) => x.qs.filter(i => questao(i).m === m).length === n));
  A.resp(0); A.passo(1); A.resp(1); A.cortar(2); A.marcar(); A.pausaex(); ok('pausa esconde', !document.querySelector('.alts')); A.pausaex();
  A.entregar(); ok('confirma entrega', $('#dlg').open && $('#dlg').textContent.includes('38')); A.sim();
  let p = provas()[0]; ok('nota 1/40', p.qs.filter(i => p.r[i] === 0).length === 1 && !S.run.exam && ui.res === p.id);
  ok('39 no caderno', caderno().length === 39);
  { const antes = new Set(provas().flatMap(p => p.qs)); A.completa(); ok('a segunda prova não repete nenhuma', S.run.exam.qs.length === 40 && !S.run.exam.qs.some(i => antes.has(i))); guardarVistas({ qs: [], r: {} }); salvar('run', 'exam', null); ui.res = p.id; }
  const nt = f => notaEdital({ qs: p.qs, r: Object.fromEntries(p.qs.map(i => [i, f(questao(i).m) ? 0 : 1])) });
  ok('nota máxima 60', nt(() => true).feitos === 60 && nt(() => true).passou); ok('só específicos: 40 pontos, mas zera gerais', nt(m => m === 'ce').feitos === 40 && !nt(m => m === 'ce').passou); ok('só gerais: 20 pontos, não passa', nt(m => m !== 'ce').feitos === 20 && !nt(m => m !== 'ce').passou);
  A.verchances(p.id); ok('chances usa a nota da prova', vista === 'chances' && $('#chtopo').textContent.includes(pontos60(p) + ' ponto') && !!$('#curva .fr')); ok('chances aponta 8 assuntos e 6 matérias', $('#chresto').querySelectorAll('.linha').length === 8 && $('#chresto').querySelectorAll('.med:not(:has(.dois))').length === 6 && $('#chresto').querySelectorAll('.bar.dois').length === 6); ui.chTeste = 60; chSaida(); ok('nota de teste', $('#chtopo').textContent.includes('60 pontos')); ui.chTeste = null; setCfg({ mun: 'Parintins', insc: 500 }); desenhar(); ok('município e inscritos', $('#chresto').textContent.includes('Parintins') && $('#chinsc').value === '500'); delete S.cfg.main; ir('simulados'); ui.res = p.id; desenhar();
  ok('resultado mostra pontos', /de 60\. Ainda não/.test($('#main').textContent));
  S.cfg.main = { meta: 9, prova: '', tempo: 240, fmt: { ...ESTIMATIVA } }; ok('ajuste antigo recebe o edital', cfg().tempo === 210 && cfg().fmt.pt === 8 && cfg().prova === '2027-03-21' && cfg().meta === 9);
  S.cfg.main = { prova: '2027-04-01', tempo: 200, fmt: { ...ESTIMATIVA, pt: 12 } }; ok('ajuste pessoal é mantido', cfg().tempo === 200 && cfg().fmt.pt === 12 && cfg().prova === '2027-04-01'); delete S.cfg.main;
  A.erros(); ok('treino de erros 30', S.run.exam.qs.length === 30); const alvo = S.run.exam.qs[0]; A.resp(0); ok('comentário aparece', !!$('.coment')); A.resp(1); ok('não troca após corrigir', S.run.exam.r[alvo] === 0); A.entregar();
  ok('1 acerto não basta', caderno().includes(alvo)); await w(5);
  comecar('t', [questao(alvo)], { treino: true }); A.resp(0); A.entregar(); ok('2 acertos tiram do caderno', !caderno().includes(alvo));
  comecar('lim', [questao('pt1')], { lim: 60 }); S.run.exam.since -= 61000; pulso(); ok('tempo esgota e entrega', !S.run.exam); ok('tempo limitado a 60s', provas().at(-1).used === 60);
  iniciarFoco('r4', 'ce', 25, 5); S.run.timer.since -= 26 * 6e4; pulso(); ok('bloco registra 25 min', minDe(l => l.tid === 'r4') === 25 && S.run.timer.desc > Date.now());
  A.voltarfoco(); S.run.timer.since -= 10 * 6e4; A.encerrar(); ok('encerrar sugere 10', $('#xm').value === '10'); A.descartar(); ok('descartar', !S.run.timer);
  A.feito('r5'); ok('não conclui sem ler e fazer o simulado', !topico('r5').st && $('#dlg').open); fechar(); mudarTopico('r5', { st: hoje(), rev: [] }); ok('revisão amanhã', proxRev(topico('r5')) === mais(hoje(), 1)); A.feito('r5'); ok('reabrir', !topico('r5').st); A.desfazer(); ok('desfazer', topico('r5').st === hoje()); mudarTopico('r5', { st: null });
  mudarTopico('r4', { d: mais(hoje(), -3) }); mudarTopico('r5', { d: mais(hoje(), -2) });
  const l = plano('livres'), ds = l.map(a => a[1]); ok('dias livres distintos', l.length === 2 && new Set(ds).size === 2 && ds.every(k => k >= hoje() && !topicos().some(t => t.d === k)));
  const m = plano('empurrar'); ok('empurrar mantém todos', m.length === 68 && m.every((a, i) => !i || a[1] > m[i - 1][1]) && m[0][0] === 'r4'); A.aplicar('empurrar'); ok('sem atrasados', !topicos().some(t => t.d < hoje())); A.desfazer(); ok('desfez datas', topico('r4').d === mais(hoje(), -3));
  salasL = []; for (const v of Object.keys(VIS)) { vista = v; ui.res = null; desenhar(); ok('tela ' + v, $('#main').textContent.length > (['admin', 'forum'].includes(v) ? 30 : 100)); }
  ok('todo assunto tem apostila', PLANO.every(p => materiais(AP_ASSUNTO[p.id]).length));
  ok('códigos de apostila existem', [...Object.values(AP_MAT), ...Object.values(AP_ASSUNTO)].join(' ').split(' ').every(k => MATERIAIS[k]));
  delete S.cfg.leitura; A.apostila('r50'); ok('abre apostila do assunto', vista === 'apostila' && document.activeElement.id === 'ap-r50' && !!$('#ap-r50 a[href*="crase"]'));
  ok('todo PDF tem capa cadastrada e os livres abrem aqui', Object.keys(PDFS).every(k => MATERIAIS[k]) && Object.keys(PDFS).filter(k => PDFS[k][1] === 'aqui').every(abreAqui));
  { const an = S.topics.r8; mudarTopico('r8', { nota: 'minha nota', st: hoje() }); salvar('cfg', 'leitura', { ptufv: { p: 3, n: 101, ts: 1 } }); setCfg({ tema: 'suave', meta: 33, modo: 'guia' }); const np = provas().length, foto = JSON.parse(JSON.stringify(S));
    A.zerar(); ok('zerar avisa o que se perde', $('#dlg').textContent.includes('perder tudo') && $('#dlg .perde').textContent.includes(String(np))); ok('avisar não apaga nada', provas().length === np && topico('r8').st);
    A.zerarja(); ok('zerar apaga o progresso', !provas().length && !topico('r8').st && !topico('r8').nota && !Object.keys(lidos()).length && !registros().length && topicos().length === 68); ok('zerar mantém só a aparência', cfg().tema === 'suave' && cfg().meta === 12 && cfg().modo !== 'guia');
    ok('depois de zerar nada fica para trás', !topicos().some(t => t.d < hoje()) && !vHoje().includes('para trás') && topicos().at(-1).d < cfg().prova && topicos().every((t, i, a) => !i || +t.id.slice(1) > +a[i - 1].id.slice(1)));
    { const r = []; for (const d of ['2026-12-20', '2026-12-30', '2027-01-03', '2027-01-20', '2027-02-10', '2027-03-15', '2027-03-20', '2027-03-21', '2027-04-02']) { S.topics = {}; recomeco(d).forEach(([id, x]) => { S.topics[id] = { d: x }; }); const l = topicos(); r.push(l.length === 68 && l.every((t, i) => t.d >= d && dt(t.d).getDay() && (d > '2027-03-20' || t.d < '2027-03-21') && (!i || t.d >= l[i - 1].d))); } ok('recomeça bem em qualquer dia: ' + r, r.every(Boolean)); S.topics = {}; mudarTopico('r9', { d: hoje() }); } ok('zerar vai para a conta', 'topics/r8' in pend);
    A.desfazer(); ok('desfazer devolve tudo', provas().length === np && topico('r8').nota === 'minha nota' && lidos().ptufv.p === 3 && cfg().meta === 33 && COLS.every(c => { const { guia: _a, ...x } = foto[c], { guia: _b, ...y } = S[c]; return igual(x, y); })); setCfg({ tema: 'auto', meta: 12, modo: '' }); if (an) salvar('topics', 'r8', an); else salvar('topics', 'r8', null); }
  { const g = { sessao, api, token }, ped = []; let cai = true; mudarTopico('r8', { nota: 'fica' });
    sessao = () => ({ uid: 'a', email: 'a@b.co' }); token = async () => 't'; api = async (r, o) => { ped.push(o.metodo + ' ' + r); if (o.metodo === 'DELETE' && r.includes('estudos_salas') && cai) throw falha('rede', 0); return r.includes('estudos_salas?select') ? [{ id: 's1', nome: 'Minha <b>turma' }] : []; };
    A.zerar(); ok('zerar espera conferir as salas', $('#dlg [data-a=zerarja]').disabled); await w(50); ok('zerar avisa quais salas somem', $('#zsalas').textContent.includes('Minha <b>turma') && ped[0].includes('dono=eq.a') && !$('#dlg [data-a=zerarja]').disabled);
    await A.zerarja(); ok('se a sala não puder ser apagada, os estudos ficam', topico('r8').nota === 'fica' && $('#dlg').open && $('#zsalas').textContent.includes('Não deu'));
    cai = false; await A.zerarja(); ok('zerar apaga a sala criada', ped.at(-1).startsWith('DELETE') && ped.at(-1).includes('estudos_salas?id=eq.s1') && !topico('r8').nota && !$('#dlg').open);
    clearTimeout(tEnvio); ({ sessao, api, token } = g); A.desfazer(); mudarTopico('r8', { nota: '' }); }
  { const toque = (d, x, y, alvo = d) => { for (const n of ['pointerdown', 'click']) alvo.dispatchEvent(new PointerEvent(n, { bubbles: true, cancelable: true, clientX: x, clientY: y })); };
    dTopico('r8'); const r = $('#dlg').getBoundingClientRect(); toque($('#dlg'), r.left + 5, r.top + 5); ok('toque dentro não fecha', $('#dlg').open); toque($('#dlg'), 2, 2); ok('toque fora fecha', !$('#dlg').open);
    dEditar('r8'); $('#tn').value = 'rascunho'; toque($('#dlg'), 2, 2); ok('texto não salvo pode ser recuperado', !$('#dlg').open && $('#aviso').textContent.includes('Reabrir')); A.desfazer(); ok('reabre com o texto', $('#dlg').open && $('#tn').value === 'rascunho'); fechar(); }
  { const ex = S.exams, lg = S.logs, g0 = S.cfg.guia, m0 = S.cfg.main; S.exams = {}; S.logs = {}; const g1 = montarGuia(), ms = g1.l.filter(p => p.id).map(p => topico(p.id).m); ok('guiado sem prova já monta plano', g1.l.length >= 2 && ms[0] !== ms[1]);
    const qs = agrupar(todas()).map(q => q.id); S.exams = { t1: { ts: Date.now(), dt: hoje(), tit: 'x', qs, r: Object.fromEntries(qs.map(i => [i, questao(i).m === 'inf' ? 1 : 0])), used: 9, lim: 9, edital: true } };
    ok('guiado aponta a matéria em que errou', topico(montarGuia().l.find(p => p.id).id).m === 'inf'); ok('guiado inclui os erros', montarGuia().l.some(p => p.k === 'erros'));
    setCfg({ modo: 'guia' }); vista = 'hoje'; desenhar(); ok('plano guiado na tela', !!$('.passog')); A.modoestudo(''); ok('volta ao próprio cronograma', !$('.passog') && !!$('#estudo'));
    S.exams = ex; S.logs = lg; S.cfg.main = m0; S.cfg.guia = g0; for (const k of ['main', 'guia']) if (!S.cfg[k]) delete S.cfg[k]; }
  ok('dica de entrada', (dDica(), /É só uma dica/.test($('#dlg').textContent) && /Chances/.test($('#dlg').textContent))); fechar();
  ok('link seguro', !endereco('javascript:alert(1)') && !endereco('data:text/html,x') && !!endereco('https://a.b')); ok('conversa escapada', !comLinks('<img src=x onerror=1> https://a.b/"><script>').includes('<img') && !/<script/.test(comLinks('https://a.b/"><script>')) && !/href="[^"]*"[^ ]*>[^<]*<script/.test(comLinks('https://a.b/"><script>')));
  ok('convite', conviteDe('sala=abcdef1234') === 'ABCDEF1234' && !conviteDe('sala=<b>') && !conviteDe('hoje')); ok('miniatura segura', !imgSegura('javascript:1') && !imgSegura('data:image/svg+xml,x'));
  A.excluir('r9'); ok('excluir', topicos().length === 67);
  S.topics.zz = { a: '<img src=x onerror=1>', d: hoje(), m: 'pt', h: 1 }; vista = 'hoje'; desenhar(); ok('texto escapado', !$('#main img'));
  livre = false;
  if (bk) localStorage.setItem(LS, bk); else localStorage.removeItem(LS);
  return R;
};
