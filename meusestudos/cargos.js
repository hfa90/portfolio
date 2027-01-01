// Cargos: o que muda quando a pessoa troca de cargo. O de Assistente Técnico (at) é o conteúdo original dos outros arquivos; o de Merendeiro (me) está em merendeiro.js e merendeiro2.js.
// Os de nível superior, Pedagogo (pe) e Professor dos anos iniciais (pi), estão em superior.js, pedagogico.js, pedagogo.js e anosiniciais.js. A redação deles está em redacao.js.
// O progresso de cada cargo fica separado em dados.js: os registros levam o prefixo do cargo ("me_", "pe_", "pi_"). O Assistente Técnico não tem prefixo.
const PACOTES = {}, UNIAO = {}, BASES = {};
let REFBASE = {};                                             // cada edital indica obras próprias: a bibliografia de um assunto muda com o cargo
let CARGO = 'at';
const DOCARGO = ['fmt', 'tempo', 'h', 'meta'];                 // ajustes próprios de cada cargo
const pac = () => PACOTES[CARGO] || {};
const temCorte = () => pac().corte !== false;                  // só há notas de 2018 para comparar no Assistente Técnico
const temRedacao = () => !!pac().redacao;                     // só os cargos de nível superior fazem redação
const totProva = () => soma(Object.keys(MAT), somaPeso), minProva = () => totProva() / 2;      // 60 e 30 no nível médio e fundamental; 80 e 40 no superior
const semZerar = () => MAT.ped ? 'nenhum dos três blocos: Gerais, Pedagógicos e Específicos' : 'os Conhecimentos Gerais nem os Específicos', pesoDois = () => MAT.ped ? 'Conhecimentos Pedagógicos e Específicos têm peso 2.' : 'Conhecimentos Específicos tem peso 2.';
const nomeCargo = () => pac().nome || 'Assistente Técnico';
const cadernos = () => pac().cadernos || '';
const porNoLugar = (o, novo) => { for (const k of Object.keys(o)) delete o[k]; return Object.assign(o, novo); };
const emLista = l => Object.fromEntries(l.map(q => [q.id, q]));
// Monta um cargo de nível superior: os assuntos gerais iguais aos do Assistente Técnico, os gerais novos e os específicos do cargo.
const GERAIS_SUP = { pt: 'r8 r15 r22 r29 spt1 spt2 r36 r43 r50 r57 r64 r71 r78', rl: 'r9 r16 r23 r30 r37 r44 r51 r58 srl1 r65 r72 r79 srl2', geo: 'r5 r10 r17 r24 r31 r38 r45 r52 r59 r66 r73 r80', inf: 'r11 r18 sinf1 r25 r32 r39 r46 r53 r60 r67 r74 r81', leg: 'r12 sleg1 r61 sleg6 r68 sleg2 sleg3 sleg4 r19 sleg5 r26 r33 r40 r47 sleg7' };
function cargoSuperior(nome, espec, extra) {
  const daqui = PACOTES.at, velho = Object.fromEntries(PLANO.map(t => [t.id, t])), dias = [];
  for (let d = '2027-01-04'; d <= '2027-03-20'; d = mais(d, 1)) if (dt(d).getDay() && d !== '2027-02-09') dias.push(d);      // folga aos domingos e na terça de Carnaval
  // As matérias gerais se alternam, uma por dia, na proporção do que cada uma tem. Os específicos entram junto e acabam antes, para sobrar tempo de revisar.
  const ger = Object.entries(GERAIS_SUP).flatMap(([m, l]) => l.split(' ').map((id, i, a) => [id, m, (i + .5) / a.length])).sort((a, b) => a[2] - b[2]), fimE = dias.filter(d => d <= '2027-03-10').length;
  const plano = [...ger.map(([id, m], i) => ({ id, d: dias[i], m, a: (velho[id] || SUP.t[id]).a })), ...espec.map(([id, m], i) => ({ id, d: dias[Math.floor(i * fimE / espec.length)], m, a: SUP.t[id].a }))].sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
  const tem = new Set(plano.map(t => t.id)), antigas = Object.values(daqui.fixas).filter(q => q.m !== 'ce').map(q => ({ ...q, r: q.r.filter(r => tem.has(r)) })).filter(q => q.r.length);
  const novas = plano.flatMap(t => (SUP.q[t.id] || []).map(q => ({ ...q, m: t.m }))), biblio = {}, refs = {};
  for (const t of plano) { const l = biblio[t.m] ||= [], c = REFGERAL[t.id]?.split(' ') || SUP.ref[t.id] || []; refs[t.id] = c.map(k => { let i = l.findIndex(o => o.k === k); if (i < 0) i = l.push(Object.assign([...OBRAS[k]], { k })) - 1; return i; }); }
  return { nome, corte: false, redacao: true, plano, fixas: emLista([...antigas, ...novas]), biblio, refs, oficial: [...new Set([...Object.values(biblio).flat().map(o => o[1]).filter(Boolean), 'cf', 'eca24'])], cadernos: CADERNOS, h: 1, meta: 12, letra: 'n', tempo: 180,
    mat: { ...daqui.mat }, sigla: { ...daqui.sigla }, curto: { ...daqui.curto }, ...extra };
}
function montarPacotes() {
  PACOTES.at = { nome: 'Assistente Técnico', mat: { ...MAT }, sigla: { ...SIGLA }, curto: { ...CURTO }, plano: PLANO, fixas: { ...fixas }, biblio: { ...BIBLIO }, oficial: [...OFICIAL], apMat: { ...AP_MAT }, cadernos: CADERNOS, fmt: EDITAL.fmt, h: PADRAO.h, meta: PADRAO.meta, letra: PADRAO.letra, tempo: EDITAL.tempo };
  const qs = ME.questoes.map(([id, r, q, a, x, t]) => ({ id, r, m: id.replace(/^k|\d+$/g, ''), q, a, x, t }));
  const reais = ME.reais.map(([n, r, g, q, a, x, t]) => { const c = 'ABCDE'.indexOf(g); return { id: 'sm18_' + n, r, m: ME.plano.find(p => p.id === r[0]).m, q, a: [a[c], ...a.filter((_, i) => i !== c)], x, t, of: 'sm18', n, certa: c }; });
  PACOTES.me = { nome: 'Merendeiro', corte: false, ...ME, mat: { ...MAT, ...ME.mat }, sigla: { ...SIGLA, ...ME.sigla }, curto: { ...CURTO, ...ME.curto }, fixas: emLista([...qs, ...reais]), oficial: Object.values(ME.biblio).flat().map(x => x[1]).filter(Boolean) };
  // Estes têm código único por assunto ou material, então podem ficar juntos.
  Object.assign(RESUMOS, ME.resumos); Object.assign(REFS, ME.refs); Object.assign(AP_ASSUNTO, ME.apAssunto); Object.assign(MATERIAIS, ME.materiais); Object.assign(PDFS, ME.pdfs); Object.assign(TEXTOS, ME.textos);
  Object.assign(RESUMOS, SUP.res); Object.assign(AP_ASSUNTO, SUP.ap); Object.assign(MATERIAIS, SUP.materiais); Object.assign(PDFS, SUP.pdfs); Object.assign(TEXTOS, SUP.textos);
  const id = Object.keys(SUP.t), gerais = { pt: 'ptufv ptgeral manual3', rl: 'rltj matufv matpnap', geo: 'estgeo histam geoam geodiv atlas', inf: 'infmec infufv fastec fasava', leg: 'cf143 ceam l1762 l1778 l4605 l15388' };
  PACOTES.pe = cargoSuperior('Pedagogo', id.filter(k => /^(fp|pg)/.test(k)).map(k => [k, 'ce']), { fmt: { pt: 8, rl: 3, geo: 3, inf: 2, leg: 4, ce: 30 }, apMat: { ...gerais, ce: 'orgesc prof6 planav didupe socio filos hisudesc histed psi1 psi2 psiapr psides incl multic ejaud efieb' } });
  { const at = PACOTES.at, com = (o, v) => { const { ce, ...r } = o; return { ...r, ped: v, ce }; };
    PACOTES.pi = cargoSuperior('Professor dos anos iniciais', id.filter(k => /^(fp|ai)/.test(k)).map(k => [k, k[0] === 'f' ? 'ped' : 'ce']), { fmt: { pt: 8, rl: 3, geo: 3, inf: 2, leg: 4, ped: 10, ce: 20 }, mat: com(at.mat, 'Conhecimentos Pedagógicos'), sigla: com(at.sigla, 'Pedag.'), curto: com(at.curto, 'Pedagógicos'), apMat: { ...gerais, ped: 'didupe filos socio hisudesc histed psi1 psiapr psides orgesc planav incl multic', ce: 'bncc alfud linudesc ling2 mat1 mat2 cien1 cien2 hist1 hist2 meioam' } }); }
  REFBASE = { ...REFS };
  for (const p of [PACOTES.me, PACOTES.pe, PACOTES.pi, PACOTES.at]) registrarPacote(p);
}
function registrarPacote(p) { Object.assign(UNIAO, p.fixas); for (const t of p.plano) BASES[t.id] = t; }
// ───────── Provas que baixam o próprio conteúdo (conteudo/provas.js) ─────────
const PROVA = {};                                             // o que cada arquivo de conteúdo declara: PROVA.dma = { ap: 'apostilas da matéria' }
let baixando = '', falhaBaixar = false;
const JUNTO = { eit: ['eli'] };                              // o Intérprete também estuda a gramática da Libras, que está no arquivo do Professor de Libras
const arquivosDe = k => { const n = NOVAS[k]; return n ? [...(n.base === 'pi' ? [] : [n.base, ...(JUNTO[n.base] || [])]), ...(n.modo ? ['modos'] : [])] : []; };
const faltaArquivo = k => arquivosDe(k).filter(f => !PROVA[f]);
function pacoteNovo(k) {
  const n = NOVAS[k]; if (!n || faltaArquivo(k).length) return null;
  Object.assign(RESUMOS, SUP.res); Object.assign(AP_ASSUNTO, SUP.ap); Object.assign(MATERIAIS, SUP.materiais); Object.assign(PDFS, SUP.pdfs); Object.assign(TEXTOS, SUP.textos);
  const ids = Object.keys(SUP.t), de = l => ids.filter(i => i.replace(/\d+$/, '') === l), c = CARGOS['seduc-am'][k], prof = c.g === 'pr', x = PROVA[n.base] || {}, mo = n.modo ? PROVA.modos[n.modo] : null;
  // Os específicos da disciplina e os da modalidade se alternam no cronograma.
  const pares = [...de(n.letra).map((i, j, a) => [i, (j + .5) / a.length]), ...[...(x.mais || '').split(' ').filter(Boolean), ...(mo ? [...de(LETRAMODO[n.modo]), ...mo.mais.split(' ')] : []).filter(Boolean)].map((i, j, a) => [i, (j + .7) / a.length])].sort((a, b) => a[1] - b[1]);
  const ce = [...new Set(pares.map(p => p[0]))].filter(i => SUP.t[i]), fund = prof ? de('fp').filter(i => !ce.includes(i)).map(i => [i, 'ped']) : [];
  const com = prof ? PACOTES.pi : PACOTES.pe, ap = [x.ap || com.apMat.ce, mo?.ap].filter(Boolean).join(' '), p = cargoSuperior(c.n, intercalar(fund, ce.map(i => [i, 'ce'])), { mat: { ...com.mat }, sigla: { ...com.sigla }, curto: { ...com.curto }, fmt: { ...com.fmt }, apMat: { ...com.apMat, ce: ap } });
  registrarPacote(p); return p;
}
function intercalar(a, b) { return [...a.map((x, i) => [x, (i + .5) / a.length]), ...b.map((x, i) => [x, (i + .5) / b.length])].sort((x, y) => x[1] - y[1]).map(x => x[0]); }
function baixarProva(k) {
  baixando = k; falhaBaixar = false;
  Promise.all(faltaArquivo(k).map(f => new Promise((ok, ruim) => { const s = document.createElement('script'); s.src = `conteudo/${f}.js`; s.onload = ok; s.onerror = () => { s.remove(); ruim(f); }; document.head.append(s); })))
    .then(() => { if (baixando !== k) return; baixando = ''; aplicarCargo(); desenhar(); }, () => { if (baixando === k) { falhaBaixar = true; desenhar(); } });
}
const vBaixando = () => `<div class="pg baixando" role="status"><svg viewBox="0 0 120 92" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round" fill="none" style="--cc:${cargoAtual()?.c || '#0f7a4c'}">${DESC[cargoAtual()?.d] || DESC.livro}</svg><h1>${falhaBaixar ? 'Não deu para abrir a sua prova' : 'Abrindo a sua prova'}</h1><p>${falhaBaixar ? 'A internet pode ter caído. O que você já estudou está guardado.' : e(cargoAtual()?.n || '')}</p>${falhaBaixar ? '<div class="lb"><button class="b p" data-a="baixardenovo">Tentar de novo</button><button class="b" data-a="trocarconc">Trocar de cargo</button></div>' : ''}</div>`;
// Troca o conteúdo no lugar, para nenhuma tela precisar saber de onde ele veio.
function aplicarCargo() {
  if (typeof fixas === 'undefined') return false;              // a página ainda está abrindo
  const abrindo = !PACOTES.at; if (abrindo) montarPacotes();
  const id = cargoAtual()?.id; if (NOVAS[id] && cargoAtual().pronto && !PACOTES[id]) {
    const novo = pacoteNovo(id);
    if (novo) PACOTES[id] = novo;
    else if (abrindo || baixando !== id) {                     // já grava no cargo certo enquanto o conteúdo chega
      if (!abrindo && rd) sairRd(); CARGO = ''; PREF = id + '_'; baixarProva(id); return true;
    } else return false;
  }
  const k = PACOTES[id] ? id : 'at'; if (k !== baixando) baixando = ''; if (k === CARGO && !abrindo) return false;
  if (!abrindo && rd) sairRd();                               // a redação aberta é do cargo antigo: grava antes de trocar
  const p = PACOTES[k]; CARGO = k; PREF = k === 'at' ? '' : k + '_';
  porNoLugar(MAT, p.mat); porNoLugar(SIGLA, p.sigla); porNoLugar(CURTO, p.curto); porNoLugar(BIBLIO, p.biblio); porNoLugar(AP_MAT, p.apMat); porNoLugar(fixas, p.fixas); porNoLugar(base, BASES && Object.fromEntries(p.plano.map(t => [t.id, t])));
  OFICIAL.clear(); p.oficial.forEach(c => OFICIAL.add(c)); porNoLugar(REFS, k === 'at' || k === 'me' ? REFBASE : { ...REFBASE, ...p.refs }); EDITAL.fmt = p.fmt; EDITAL.tempo = p.tempo || PACOTES.at.tempo; Object.assign(PADRAO, { fmt: p.fmt, tempo: EDITAL.tempo, h: p.h, meta: p.meta, letra: p.letra });
  aplicarConteudo(Cont); Object.assign(ui, { res: null, amat: null, abusca: '', mat: '', sit: '', busca: '', chNota: '', chTeste: null, reler: false, mes: null, vmat: '', vid: '' }); sel.clear(); abMapa = undefined; ad.vm = 'pt';
  $('#barra').innerHTML = ''; if ((vista === 'pratica' && k !== 'me') || (vista === 'redacao' && !p.redacao)) vista = 'hoje';
  return true;
}
// Antes de trocar, para os cronômetros: tempo parado em outro cargo não pode contar como estudo.
function pausarTudo() {
  const t = T(), x = S.run.exam; if (t?.since) { guardarEtapas(); salvar('run', 'timer', { ...t, acc: decorrido(t), since: null }); }
  if (x?.since) salvar('run', 'exam', { ...x, acc: x.acc + (Date.now() - x.since) / 1000, since: null });
}
const deCargo = x => (x.dados.cargo || 'at') === CARGO;         // conteúdo da administração: cada item vale para um cargo
const quantasQ = k => INDICE[k]?.q || Object.keys(PACOTES[k]?.fixas || {}).length;

// O guaraná explica, como quem cozinha, por que este cargo não tem a tela Chances.
const cozinheiro = () => `<svg class="coz" viewBox="0 0 200 190" aria-hidden="true" data-marca>${fruta(100, 84, 1.75)}<g fill="#fff" stroke="#1c1447" stroke-width="4" stroke-linejoin="round"><path d="M68 46C44 42 46 12 70 16 76-2 124-2 130 16 154 12 156 42 132 46L130 60C112 54 88 54 70 60Z"/></g><g class="vapor" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M34 98C26 88 42 80 34 68"/><path d="M166 98C158 88 174 80 166 68"/></g><rect x="6" y="126" width="188" height="13" rx="6.5" fill="#1c1447"/><path fill="#1c1447" d="M34 118H166V164A22 22 0 0 1 144 186H56A22 22 0 0 1 34 164Z"/><rect x="26" y="108" width="148" height="15" rx="7.5" fill="#ffc63a"/></svg>`;
const semChances = () => `<section class="rec"><div class="rect"><h2>Cadê a tela Chances?</h2><p>Em outro cargo, ela calcula a chance de ficar com a vaga. Aqui, o guaraná foi preparar essa receita e viu que faltam ingredientes.</p></div>${cozinheiro()}
<div class="ing"><h3>Já está na panela</h3><ul class="tem"><li>As suas respostas</li><li>As regras do edital</li></ul></div>
<div class="ing"><h3>Falta no armário</h3><ul class="falta"><li>As notas de quem já fez a prova de ${e(nomeCargo())}</li><li>Como os outros candidatos vão ${temRedacao() ? `na redação${atual() ? '' : ' e nos títulos'}` : 'na prova prática'}</li></ul></div>
<p class="recf"><b>Sem isso, a porcentagem seria inventada.</b> Você merece um número de verdade, então mostramos o que dá para saber: a sua nota e o quanto falta para passar. Se conseguirmos as notas que faltam, a tela Chances entra aqui.</p></section>`;

// ───────── Minha nota: a tela Chances dos cargos sem notas antigas para comparar ─────────
function vNota() {
  const ps = completas(), tem = provas().length, dom = domTudo(), pts = Math.round(esperado(dom)), ult = ps[0], ne = ult && notaEdital(ult), tot = totProva(), min = minProva(), red = temRedacao();
  const ms = Object.keys(MAT).map(m => { const v = somaPeso(m), p = media(dom[m]); return { m, v, p, ganho: v * Math.max(0, .85 - p) }; }).sort((a, b) => b.ganho - a.ganho), g = analise().filter(x => !x.t.st).sort((a, b) => b.vale - a.vale).slice(0, 5);
  return `<div class="pg"><div class="topo"><h1>Minha nota</h1>${abas('chances')}</div>
<section class="notame ${tem && pts >= min ? 'passa' : ''}"><div><p>${tem ? 'Com tudo o que você já respondeu, sua nota seria' : 'Sua nota aparece aqui'}</p><strong>${tem ? pts : '?'}<small> de ${tot} pontos</small></strong></div>
<div class="regua" role="img" aria-label="${tem ? `Nota estimada: ${pts} de ${tot}. ` : ''}Mínimo para passar: ${min}"><i style="width:${tem ? pts / tot * 100 : 0}%"></i><s><b>Mínimo: ${min}</b></s></div>
<p>${!tem ? 'Faça a prova completa. Ela mostra o que você já sabe e por onde começar.' : pts >= min * 1.2 ? `Você está acima do mínimo. Continue, porque só os mais bem colocados ${red ? 'têm a redação corrigida' : 'fazem a prova prática'}.` : pts >= min ? 'Você está bem perto do mínimo. Mais algumas questões certas dão segurança.' : `Faltam cerca de ${n1(min - pts, 'ponto', 'pontos')} para o mínimo. Dá para chegar lá.`}</p>
<div class="lb"><button class="b p" data-a="completa">${ps.length ? 'Fazer outra prova completa' : 'Fazer a prova completa'}</button></div></section>
${semChances()}
<section class="sec"><h2>O que é preciso para passar</h2><ul class="regras"><li><b>Fazer ${min} pontos ou mais</b><span>É metade dos ${tot} pontos da prova.</span></li><li><b>Não zerar nenhum dos ${MAT.ped ? 'três' : 'dois'} blocos</b><span>${ne ? (ne.zerou.length ? `Na última prova, você zerou ${ne.zerou.join(' e ')}.` : `Na última prova, você pontuou ${MAT.ped ? 'nos três' : 'nos dois'}.`) : `Os blocos são Conhecimentos Gerais${MAT.ped ? ', Conhecimentos Pedagógicos' : ''} e Conhecimentos Específicos. Quem erra tudo em um deles está fora.`}</span></li>${red ? '<li><b>Ficar entre os mais bem colocados</b><span>Só são corrigidas as redações de até 6 candidatos por vaga.</span></li><li><b>Passar na redação</b><span>É preciso fazer 50 pontos em 100. Ela elimina, mas não soma na nota final. <a href="#redacao">Treinar a redação</a></span></li>' + (atual() ? '' : '<li><b>Juntar os títulos</b><span>Pós-graduação e outros títulos somam até 10 pontos. A nota final é a prova objetiva mais os títulos.</span></li>') : '<li><b>Ficar entre os mais bem colocados</b><span>São chamados para a prova prática até 5 candidatos por vaga.</span></li><li><b>Ir bem na cozinha</b><span>A prova prática também elimina quem faz menos de 50 pontos em 100. <a href="#pratica">Ver a prova prática</a></span></li>'}</ul></section>
<div class="gd largo"><section class="sec"><h2>Onde você ganha mais pontos</h2>${ms.map(x => `<div class="med m-${x.m}"><div><strong>${NOME(x.m)}</strong><span class="num">${tem ? (x.ganho >= .5 ? `+${n1(Math.round(x.ganho), 'ponto', 'pontos')}` : 'Muito bem') : `vale ${x.v}`}</span></div><div class="bar"><i style="width:${tem ? Math.round(x.p * 100) : 0}%"></i></div></div>`).join('')}<p class="mut peq">Quanto cada matéria ainda pode render se você chegar a 85% de acerto nela.</p></section>
<section class="sec"><h2>Estude primeiro</h2><div>${g.map(x => linha(x.t, x.v ? `${x.ok} de ${x.v} respostas certas` : 'Você ainda não praticou')).join('')}</div></section></div>
<p class="mut peq">A nota estimada usa a sua resposta mais recente em cada questão.</p></div>`;
}

// ───────── Prova prática do Merendeiro (Edital 01/2026, item 12.2) ─────────
const CRIT = [['Higiene pessoal, postura e apresentação', 20, ['Unhas curtas, limpas e sem esmalte', 'Cabelo todo preso e coberto', 'Sem anel, aliança, brinco, pulseira ou relógio', 'Lavei as mãos do jeito certo antes de começar']], ['Manipulação e uso de equipamentos e utensílios', 30, ['Usei a faca com os dedos recolhidos', 'Cabos das panelas virados para dentro do fogão', 'Troquei ou lavei a faca e a tábua entre alimento cru e pronto', 'Medi os ingredientes como a receita pede']], ['Boas práticas de higiene e segurança', 20, ['Lavei bem os alimentos', 'Olhei validade e embalagem de tudo', 'Mantive a bancada limpa enquanto cozinhava', 'Lavei as mãos de novo depois de mexer no lixo ou em alimento cru']], ['Cumprimento do tempo', 10, ['Terminei em até 30 minutos', 'Deixei a bancada limpa dentro do tempo']], ['Produto final', 20, ['Bem cozido, no ponto', 'Tempero equilibrado, sem sal demais', 'Quantidade e apresentação como a receita pede']]];
const LEVAR = ['Unhas curtas e limpas, sem esmalte nem base', 'Nenhum adorno: anel, aliança, brinco, colar, pulseira, relógio', 'Cabelo preso', 'Sapato fechado', 'Roupa adequada para a cozinha', 'Documento de identidade original'];
const RELOGIO = [['0 a 3 min', 'Leia a receita inteira. Separe ingredientes, panelas e facas.'], ['3 a 6 min', 'Lave as mãos. Limpe a bancada. Confira validade e embalagens.'], ['6 a 12 min', 'Lave, descasque e corte. Guarde as cascas em um pote só para isso.'], ['12 a 24 min', 'Cozinhe. Enquanto o fogo trabalha, lave o que já usou.'], ['24 a 28 min', 'Prove com uma colher limpa e acerte o sal. Monte o prato.'], ['28 a 30 min', 'Limpe a bancada e entregue.']];
const RECTREINO = ['Arroz com cenoura e frango desfiado', 'Feijão com legumes', 'Macarrão com molho de tomate fresco e carne moída', 'Purê de macaxeira com carne moída', 'Farofa de banana com ovo', 'Sopa de legumes com frango'];
const praticaCfg = () => ({ chk: {}, t: [], ...S.cfg.pratica });
let relP = 0, fimP = 0;
const pontosP = o => { let i = 0; return CRIT.map(([, v, l]) => { const n = l.filter(() => o['c' + i++]).length; return Math.round(v * n / l.length); }); };
function vPratica() {
  const p = praticaCfg(), n = LEVAR.filter((_, i) => p.chk[i]).length; let i = 0;
  return `<div class="pg pratica"><div class="topo"><h1>Prova prática</h1><p class="mut">Vale 100 pontos. Quem faz menos de 50 é eliminado.</p></div>
<section class="prato"><div><h2>Como vai ser</h2><p>A banca entrega uma receita na hora. Você prepara sozinho, em até <b>30 minutos</b>, com os ingredientes e utensílios que ela dá. Só faz esta prova quem passou na escrita e ficou entre os mais bem colocados, até 5 por vaga.</p><p>A nota final soma <b>duas vezes</b> a nota da escrita com a nota da prática.</p></div><svg viewBox="0 0 120 92" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round" fill="none">${DESC.panela}</svg></section>
<section class="sec"><h2>O que vale ponto</h2><div class="crit">${CRIT.map(([t, v]) => `<div><b>${v}</b><span>${t}</span><i style="width:${v / 30 * 100}%"></i></div>`).join('')}</div><p class="mut">Metade dos pontos está em higiene, segurança e apresentação somadas ao tempo. São pontos que dependem de hábito, e hábito se treina em casa.</p></section>
<div class="gd"><section class="sec"><h2>No dia da prova</h2><p class="mut">${n} de ${LEVAR.length} conferidos</p><div class="checar">${LEVAR.map((t, k) => `<label class="lin"><input type="checkbox" data-pr="${k}" ${p.chk[k] ? 'checked' : ''}> ${t}</label>`).join('')}</div></section>
<section class="sec"><h2>Como usar os 30 minutos</h2><ol class="relog">${RELOGIO.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ol></section></div>
<section class="sec treinop"><h2>Treine em casa</h2><p>Escolha uma receita simples, ligue o relógio e cozinhe como se a banca estivesse olhando. No fim, marque só o que você fez de verdade.</p><div class="lb"><div class="relp" id="relp" role="timer">${fimP ? '' : '30:00'}</div><button class="b p" data-a="prtempo">${fimP ? 'Parar o relógio' : 'Começar os 30 minutos'}</button></div>
<details class="fontes"><summary>Ideias de receita para treinar</summary><ul class="simplesl">${RECTREINO.map(r => `<li>${r}</li>`).join('')}</ul><p class="mut peq">São sugestões nossas. A receita da prova é escolhida pela banca e só aparece na hora.</p></details>
<form data-f="pratica" class="aval">${CRIT.map(([t, v, l]) => `<fieldset><legend>${t} <span class="mut">${v} pontos</span></legend>${l.map(x => `<label class="lin"><input type="checkbox" name="c${i++}"> ${x}</label>`).join('')}</fieldset>`).join('')}<div class="lb"><button class="b p">Ver minha nota do treino</button></div></form>
${p.t.length ? `<h3>Seus treinos</h3><div>${p.t.slice(-6).reverse().map(x => `<div class="linha" style="grid-template-columns:4rem minmax(0,1fr)"><strong class="num">${x.n}</strong><div>${x.n >= 50 ? 'Passaria' : 'Ainda não passaria'}, de 100 pontos<div class="mut peq">${longa(x.dt)}</div></div></div>`).join('')}</div>` : ''}</section>
<p class="mut peq">Critérios e pontos: Edital 01/2026, item 12.2. A lista de cada critério e a divisão do tempo são orientações nossas, feitas com a cartilha de boas práticas da Anvisa. A banca não divulgou como desconta os pontos.</p></div>`;
}
function tocarP() { clearInterval(relP); const f = () => { const el = $('#relp'), r = Math.round((fimP - Date.now()) / 1000); if (!fimP) return clearInterval(relP); if (el) el.textContent = r > 0 ? rel(r) : 'Tempo!'; if (r <= 0) { fimP = 0; clearInterval(relP); aviso('Acabaram os 30 minutos.'); const b = $('[data-a="prtempo"]'); if (b) b.textContent = 'Começar os 30 minutos'; } }; f(); relP = setInterval(f, 500); }
const A_CARGO = { baixardenovo() { const k = baixando; if (k) { baixarProva(k); desenhar(); } }, irpratica() { ir('pratica'); }, prtempo() { fimP = fimP ? 0 : Date.now() + 18e5; desenhar(); } };
const F_CARGO = { pratica(f, o) {
  const ps = pontosP(o), n = soma(ps, x => x), p = praticaCfg(); salvar('cfg', 'pratica', { ...p, t: [...p.t, { dt: hoje(), n, ps }].slice(-30) }); desenhar();
  const fr = CRIT.map(([t, v], i) => [t, v - ps[i]]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
  abrir(`<div class="f"><h2 id="dlg-t">${n} de 100 pontos</h2><p>${n >= 50 ? 'Com esta nota, você passaria.' : 'Com esta nota, você ainda não passaria. O mínimo é 50.'}</p>${fr.length ? `<h3>Onde você perdeu pontos</h3><ul class="perde">${fr.map(([t, v]) => `<li><span>${t}</span><strong>${v}</strong></li>`).join('')}</ul>` : '<p>Nenhum ponto perdido. Repita outro dia, com outra receita.</p>'}<div class="lb"><button class="b p" data-a="fechar">Entendi</button></div></div>`);
} };
document.addEventListener('change', ev => { const k = ev.target.dataset?.pr; if (k === undefined) return; const p = praticaCfg(); salvar('cfg', 'pratica', { ...p, chk: { ...p.chk, [k]: ev.target.checked ? 1 : 0 } }); desenhar(); });
// Ao abrir a página já em uma destas provas, o conteúdo entra junto com os outros arquivos, sem tela de espera.
{ const k = B.cfg.concurso?.cargo; if (document.readyState === 'loading' && B.cfg.concurso?.id === 'seduc-am' && cargosDe('seduc-am')[k]?.pronto) for (const f of arquivosDe(k)) document.write(`<script src="conteudo/${f}.js"><\/script>`); }
