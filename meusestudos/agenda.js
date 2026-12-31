// Cronograma: criar, editar, mover e excluir, pela lista ou pelo dia no calendário. Tudo tem Desfazer.
const sel = new Set();
const LAPIS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19z"/><path d="M13.500 6.500l4 4"/></svg>', LIXO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg>';
const icb = (a, v, svg, r, cls = '') => `<button type="button" class="ib ${cls}" data-a="${a}" data-v="${e(v)}" aria-label="${e(r)}" title="${e(r)}">${svg}</button>`;
// Aplica uma mudança a vários assuntos e devolve como desfazer.
function emLote(ids, fn) {
  const antes = ids.map(id => [id, S.topics[id]]); ids.forEach(id => { const t = topico(id); if (t) mudarTopico(id, fn(t)); });
  return () => antes.forEach(([id, v]) => salvar('topics', id, v ? { ...v } : null));
}
const linhaEd = t => `<div class="linha ed m-${t.m} ${t.st ? 'feito' : ''}"><label class="cxs"><input type="checkbox" data-sel="${e(t.id)}" ${sel.has(t.id) ? 'checked' : ''} aria-label="Selecionar: ${e(t.a)}"></label><div class="dia"><b>${dt(t.d).getDate()}</b><span>${DS[dt(t.d).getDay()]}</span></div><button class="cor" data-a="editar" data-v="${e(t.id)}"><span class="mat">${e(NOME(t.m))}</span><span class="as">${e(t.a)}</span></button><div class="lb">${icb('editar', t.id, LAPIS, 'Editar')}${icb('excluir', t.id, LIXO, 'Excluir', 'x')}</div></div>`;
const barraSel = () => { const n = sel.size; return `<div class="barrased" role="status"><strong>${n ? n1(n, 'selecionado', 'selecionados') : 'Marque os assuntos que quer mudar'}</strong><div class="lb"><button class="b" data-a="seltudo">${n ? 'Limpar seleção' : 'Selecionar todos'}</button><button class="b" data-a="moversel" ${n ? '' : 'disabled'}>Mudar datas</button><button class="b x" data-a="excluirsel" ${n ? '' : 'disabled'}>Excluir</button><button class="b p" data-a="editarcron">Pronto</button></div></div>`; };
function dEditar(id, o = {}) {
  const t = id ? topico(id) : { m: 'pt', d: hoje(), h: cfg().h, a: '', ...o }; if (!t) return;
  abrir(`<form data-f="topico" data-v="${e(id || '')}"><h2 id="dlg-t">${id ? 'Editar assunto' : 'Novo assunto'}</h2>
<label>Assunto<textarea name="a" id="ta" rows="2" required>${e(t.a)}</textarea></label><label>Matéria<select name="m" id="tm">${opMat(t.m)}</select></label>
<div class="cam"><label>Data<input type="date" name="d" id="td" value="${t.d}" required></label><label>Horas previstas<input type="number" name="h" id="th" min="0.25" max="12" step="0.25" value="${t.h}" required></label></div>
<label>Anotações<textarea name="nota" id="tn" rows="5" placeholder="Resumo, macetes, links, páginas da apostila">${e(t.nota)}</textarea></label>
<div class="lb"><button class="b p">Salvar</button><button type="button" class="b" data-a="fechar">Cancelar</button>${id ? `<button type="button" class="b t x" data-a="excluir" data-v="${e(id)}">Excluir</button>` : ''}</div></form>`);
}
function dDia(d) {
  const l = topicos().filter(t => t.d === d);
  abrir(`<div class="f"><h2 id="dlg-t">${cap(fmt(d, { weekday: 'long', day: 'numeric', month: 'long' }))}</h2>${l.length ? `<div class="doDia">${l.map(t => `<div class="m-${t.m}"><button class="cor" data-a="abrir" data-v="${e(t.id)}">${mat(t.m)}<span class="as">${e(t.a)}</span><span class="mut peq">${t.st ? 'Concluído' : hm(t.h * 60) + ' previstas'}</span></button><div class="lb">${t.st ? '' : `<button class="b p" data-a="estudar" data-v="${e(t.id)}">Estudar</button>`}${icb('editar', t.id, LAPIS, 'Editar')}${icb('excluir', t.id, LIXO, 'Excluir', 'x')}</div></div>`).join('')}</div>` : '<p class="mut">Nenhum assunto marcado para este dia.</p>'}
<div class="lb"><button class="b ${l.length ? '' : 'p'}" data-a="novoem" data-v="${d}">Adicionar assunto</button></div>
${l.length ? `<form data-f="moverdia" data-v="${d}" class="moverdia"><label>Mover ${l.length === 1 ? 'para outro dia' : 'tudo para outro dia'}<input type="date" name="para" required value="${mais(d, 1)}"></label><button class="b">Mover</button></form>${l.length > 1 ? `<button class="b t x" data-a="limpardia" data-v="${d}">Excluir os ${l.length} assuntos deste dia</button>` : ''}` : ''}</div>`);
}
function dMoverSel() {
  abrir(`<form data-f="moversel"><h2 id="dlg-t">Mudar datas de ${n1(sel.size, 'assunto', 'assuntos')}</h2><label class="lin"><input type="radio" name="como" value="dias" checked> Adiantar ou adiar em dias</label><label>Dias (use − para adiantar)<input type="number" name="n" value="7" min="-365" max="365"></label><label class="lin"><input type="radio" name="como" value="data"> Colocar em sequência, um por dia, a partir de</label><label>Primeira data<input type="date" name="d" value="${hoje()}"></label><label class="lin"><input type="checkbox" name="dom" checked> Pular domingos na sequência</label><div class="lb"><button class="b p">Mudar datas</button><button type="button" class="b" data-a="fechar">Voltar</button></div></form>`);
}
function dVarios() {
  abrir(`<form data-f="varios"><h2 id="dlg-t">Criar vários assuntos</h2><label>Um assunto por linha<textarea name="l" rows="7" required placeholder="Crase&#10;Concordância verbal&#10;Pontuação"></textarea></label><label>Matéria<select name="m">${opMat('pt')}</select></label><div class="cam"><label>Começar em<input type="date" name="d" value="${hoje()}" required></label><label>Horas por assunto<input type="number" name="h" min="0.25" max="12" step="0.25" value="${cfg().h}" required></label></div>
<fieldset class="diasem"><legend>Dias de estudo</legend>${[1, 2, 3, 4, 5, 6, 0].map(i => `<label><input type="checkbox" name="ds" value="${i}" ${i ? 'checked' : ''}><span>${DS[i]}</span></label>`).join('')}</fieldset><p class="mut peq">Cada linha vira um assunto, um por dia, nos dias marcados.</p><p id="vmsg" role="alert" hidden></p><div class="lb"><button class="b p">Criar assuntos</button><button type="button" class="b" data-a="fechar">Voltar</button></div></form>`);
}
function dOrganizar() {
  const a = plano('livres').length;
  abrir(`<div class="f"><h2 id="dlg-t">Organizar cronograma</h2><div class="opc"><button data-a="replanejar"><h3>Encaixar os atrasados</h3><span class="mut">${a ? n1(a, 'assunto passou', 'assuntos passaram') + ' da data.' : 'Nada está atrasado.'}</span></button><button data-a="autocron" aria-pressed="${cfg().auto !== false}"><h3>Reorganizar sozinho: ${cfg().auto === false ? 'desligado' : 'ligado'}</h3><span class="mut">${cfg().auto === false ? 'Toque para ligar. Os dias perdidos voltam para o cronograma sem você pedir.' : 'Os dias perdidos vão para os que faltam. Toque para desligar.'}</span></button><button data-a="varios"><h3>Criar vários assuntos</h3><span class="mut">Cole uma lista, e as datas são distribuídas.</span></button><button data-a="original"><h3>Voltar ao cronograma original</h3><span class="mut">Traz de volta os ${pac().plano.length} assuntos do edital, a partir de hoje. O que você concluiu e anotou continua.</span></button><button data-a="excluirtudo"><h3>Excluir o cronograma inteiro</h3><span class="mut">Para montar o seu do zero. Provas e tempo de estudo continuam.</span></button></div><div><button class="b" data-a="fechar">Voltar</button></div></div>`);
}
const depoisDe = (msg, volta) => { fechar(); desenhar(); aviso(msg, volta); };
const A_AGENDA = {
  editar: id => dEditar(id), novo: () => dEditar(''), novoem: d => dEditar('', { d }), dia: d => dDia(d), varios: dVarios, organizar: dOrganizar, moversel: dMoverSel,
  editarcron() { ui.ed = !ui.ed; sel.clear(); if (ui.ed) ui.modo = 'lista'; desenhar(); },
  seltudo() { if (sel.size) sel.clear(); else filtrados().forEach(t => sel.add(t.id)); desenhar(); },
  excluir(id) { const v = emLote([id], () => ({ del: true })); sel.delete(id); depoisDe('Assunto excluído.', v); },
  excluirsel() { const l = [...sel]; perguntar(`Excluir ${n1(l.length, 'assunto', 'assuntos')}?`, 'Eles saem do cronograma, e dá para desfazer logo em seguida.', 'Excluir', () => { const v = emLote(l, () => ({ del: true })); sel.clear(); depoisDe(n1(l.length, 'assunto excluído.', 'assuntos excluídos.'), v); }); },
  limpardia(d) { const l = topicos().filter(t => t.d === d).map(t => t.id); depoisDe(n1(l.length, 'assunto excluído.', 'assuntos excluídos.'), emLote(l, () => ({ del: true }))); },
  excluirtudo() { const l = topicos().map(t => t.id); perguntar('Excluir o cronograma inteiro?', `Os ${l.length} assuntos saem do cronograma. Suas provas e seu tempo de estudo continuam. Para trazer de volta depois, use “Voltar ao cronograma original”.`, 'Excluir tudo', () => { sel.clear(); depoisDe('Cronograma vazio. Crie seu primeiro assunto.', emLote(l, () => ({ del: true }))); }); },
  original() {
    const antes = JSON.parse(JSON.stringify(S.topics));
    for (const p of pac().plano) { const t = S.topics[p.id]; if (t) { const { a, m, d, h, del, ...resto } = t; salvar('topics', p.id, Object.keys(resto).length ? resto : null); } }
    recomeco(hoje(), new Set(pac().plano.map(p => p.id))).forEach(([id, d]) => mudarTopico(id, { d }));
    depoisDe('Cronograma original de volta, a partir de hoje.', () => { for (const id of new Set([...Object.keys(antes), ...Object.keys(S.topics)])) salvar('topics', id, antes[id] || null); });
  },
};
const F_AGENDA = {
  moverdia(f, o, d) { const l = topicos().filter(t => t.d === d).map(t => t.id); depoisDe(`Movido para ${longa(o.para)}.`, emLote(l, () => ({ d: o.para }))); },
  moversel(f, o) {
    const l = topicos().filter(t => sel.has(t.id)); let d = o.d; const datas = {};
    if (o.como === 'data') for (const t of l) { while (o.dom && !dt(d).getDay()) d = mais(d, 1); datas[t.id] = d; d = mais(d, 1); }
    const v = emLote(l.map(t => t.id), t => ({ d: datas[t.id] || mais(t.d, Math.round(Number(o.n)) || 0) })); sel.clear(); depoisDe('Datas mudadas.', v);
  },
  varios(f, o) {
    const l = o.l.split('\n').map(x => x.replace(/^[\s•*\-–\d.)]+(?=\p{L})/u, '').trim()).filter(Boolean).slice(0, 200), ds = new FormData(f).getAll('ds').map(Number), m = $('#vmsg');
    if (!l.length || !ds.length) { m.textContent = l.length ? 'Marque pelo menos um dia da semana.' : 'Escreva pelo menos um assunto.'; m.hidden = false; return; }
    let d = o.d; const ids = []; for (const a of l) { while (!ds.includes(dt(d).getDay())) d = mais(d, 1); const id = uid('n'); ids.push(id); mudarTopico(id, { a: a.slice(0, 300), m: o.m, d, h: Number(o.h) }); d = mais(d, 1); }
    depoisDe(`${n1(ids.length, 'assunto criado', 'assuntos criados')}, até ${longa(mais(d, -1))}.`, () => ids.forEach(id => salvar('topics', id, null)));
  },
};
document.addEventListener('change', ev => { const id = ev.target.dataset?.sel; if (id) { ev.target.checked ? sel.add(id) : sel.delete(id); const b = $('.barrased'); if (b) b.outerHTML = barraSel(); } });
// Arrastar um assunto para outro dia no calendário (com mouse). No toque, use o dia ou Editar.
document.addEventListener('dragstart', ev => { const b = ev.target.closest?.('.mes [data-arr]'); if (b) { ev.dataTransfer.setData('text/x-assunto', b.dataset.v); ev.dataTransfer.effectAllowed = 'move'; } });
document.addEventListener('dragover', ev => { const c = ev.target.closest?.('.mes [data-dia]'); if (c && ev.dataTransfer.types.includes('text/x-assunto')) { ev.preventDefault(); if (!c.classList.contains('cai')) { document.querySelectorAll('.cai').forEach(x => x.classList.remove('cai')); c.classList.add('cai'); } } });
document.addEventListener('dragend', () => document.querySelectorAll('.cai').forEach(x => x.classList.remove('cai')));
document.addEventListener('drop', ev => { const c = ev.target.closest?.('.mes [data-dia]'), id = ev.dataTransfer?.getData('text/x-assunto'); if (!c || !id || !topico(id)) return; ev.preventDefault(); if (topico(id).d !== c.dataset.dia) depoisDe(`Movido para ${longa(c.dataset.dia)}.`, emLote([id], () => ({ d: c.dataset.dia }))); });
