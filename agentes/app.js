import { md, esc } from './md.js';
import { LOCAL, api, conversar, logado, entrar, sair, situacaoPc } from './api.js';
import { $, $$, avisar, tentar, cor, MODELOS, opcoes, icone, rosto, boneco, trocar, Cena, folha, confirmar, mostrarPedidos, NOMES } from './ui.js';
import { telaMissao, FASES, crescer, enviarArquivos } from './missao.js';
import * as voz from './voz.js';

// Tela com senha: fora do computador, só em conexão segura.
if (location.protocol === 'http:' && !/(^|\.)localhost$|^127\.0\.0\.1$/.test(location.hostname)) location.replace(location.href.replace('http:', 'https:'));
const tela = $('#tela');
const vivas = new Map(); // respostas em andamento, por conversa: continuam mesmo ao trocar de tela
let agentes = [];
let desenho = 0;
let largar = null;
const CENTRAL = { id: 'central', nome: 'Equipe toda', cargo: 'Todos os agentes em uma conversa', cor: '#0e7c7b', skills: [], instrucoes: '', quadros: [] };
const quem = (id) => (id === 'central' ? CENTRAL : agentes.find((a) => a.id === id) ?? { id, nome: 'Agente', quadros: [] });
const rostoDe = (a) => (a.id === 'central' ? `<span class="rosto varios" style="--cor:${CENTRAL.cor}">${icone('equipe')}</span>` : rosto(a));
const quando = (t) => new Date(t).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
const topo = (titulo, voltar, acao = '') => `<header class="barra">${voltar ? `<a class="voltar" href="${voltar[0]}">${icone('volta')}<span>${esc(voltar[1])}</span></a>` : ''}<div class="titulo"><strong>${esc(titulo)}</strong></div>${acao}</header>`;

// ---------- Estúdio: a equipe andando e a nova missão ----------
async function telaEstudio(minha) {
  const [gente, missoes] = await Promise.all([api('GET', 'agentes'), api('GET', 'missoes')]);
  if (minha !== desenho) return;
  agentes = gente;
  const times = [...new Set(agentes.map((a) => a.equipe))];
  const ativas = missoes.filter((m) => m.fase !== 'concluida').slice(0, 4);
  tela.innerHTML = `<div class="estudio"><div class="cenario inicio"></div><div class="conteudo">
    <form class="cartao nova-missao"><h1>Qual é a missão?</h1><textarea name="pedido" rows="2" placeholder="Conte o que você quer. A equipe se organiza." aria-label="Missão"></textarea><div class="anexos"></div>
      <div class="opcoes"><label>Para<select name="alvo"><option value="todos:">Todas as equipes</option><optgroup label="Uma equipe">${times.map((t) => `<option value="equipe:${esc(t)}">${esc(t)}</option>`).join('')}</optgroup><optgroup label="Uma pessoa">${agentes.map((a) => `<option value="agente:${a.id}">${esc(a.nome)}, ${esc(a.cargo)}</option>`).join('')}</optgroup></select></label>
      <label>Modelo<select name="modelo">${opcoes(MODELOS, localStorage.getItem('agentes.modelo') ?? '')}</select></label>
      <button type="button" class="redondo" id="anexar" aria-label="Anexar arquivo">${icone('clipe')}</button></div>
      <button class="botao cheio grande">Começar missão</button><input type="file" multiple hidden></form>
    ${ativas.length ? `<h2>Em andamento</h2><div class="grupo">${ativas.map(linhaMissao).join('')}</div>` : ''}</div></div>`;
  if (!agentes.length) $('.cenario').outerHTML = '<div class="conteudo vazio"><h1>Ninguém na equipe ainda</h1><p>Crie um agente ou busque os que já existem na sua conta do Claude, em Equipe.</p></div>';
  else new Cena($('.cenario'), agentes, { aoTocar: cartaoDoAgente });
  const f = $('.nova-missao');
  const arq = $('input[type=file]', f);
  let anexos = [];
  const pintarAnexos = () => {
    trocar($('.anexos', f), anexos.map((n) => `<button type="button" class="ficha-anexo" data-n="${esc(n)}">${esc(n)} ${icone('x')}</button>`).join(''));
    for (const b of $$('[data-n]', f)) b.onclick = () => { anexos = anexos.filter((n) => n !== b.dataset.n); pintarAnexos(); };
  };
  crescer(f.elements.pedido, f);
  $('#anexar').onclick = () => arq.click();
  arq.onchange = tentar(async () => { const l = [...arq.files]; arq.value = ''; anexos.push(...await enviarArquivos(l)); pintarAnexos(); });
  f.elements.modelo.onchange = (e) => localStorage.setItem('agentes.modelo', e.target.value);
  f.onsubmit = async (e) => {
    e.preventDefault();
    if (!f.elements.pedido.value.trim()) return f.elements.pedido.focus();
    const [tipo, ...v] = f.elements.alvo.value.split(':');
    const b = $('.grande', f);
    b.disabled = true; b.textContent = 'Chamando a equipe...';
    voz.destravar();
    try { ir(`#/m/${(await api('POST', 'missoes', { pedido: f.elements.pedido.value, alvo: { tipo, valor: v.join(':') }, modelo: f.elements.modelo.value, anexos })).id}`); } catch (x) { avisar(x.message); b.disabled = false; b.textContent = 'Começar missão'; }
  };
}
const linhaMissao = (m) => `<a class="linha-missao" href="#/m/${m.id}"><span class="turma">${m.participantes.slice(0, 3).map((p) => rosto(quem(p))).join('') || rostoDe(CENTRAL)}</span><span class="miolo"><strong>${esc(m.titulo)}</strong><small>${FASES[m.fase]}${m.fase === 'executando' ? `, ${m.feitas} de ${m.tarefas}` : ''}</small></span>${m.precisa ? '<b class="ponto" aria-label="Precisa de você"></b>' : ''}${icone('seta')}</a>`;

function cartaoDoAgente(id) {
  const a = quem(id);
  const temVoz = (a.quadros ?? []).length > 0;
  const d = folha(`<div class="cartao-agente" style="--cor:${cor(a)}">${boneco(a)}<h2>${esc(a.nome)}</h2><p>${esc(a.cargo)}, ${esc(a.equipe)}</p>
    <div class="pilha"><a class="botao cheio" href="#/a/${id}">Conversar</a>${temVoz ? `<button class="botao" id="ouvir">${icone('som')} Ouvir a apresentação</button>` : ''}<a class="botao" href="#/a/${id}/perfil">Ver personalidade</a><button class="botao" data-fechar>Fechar</button></div></div>`, () => voz.calar());
  if (temVoz) $('#ouvir', d).onclick = () => voz.apresentar(id);
}

async function telaMissoes(minha) {
  const [gente, lista] = await Promise.all([api('GET', 'agentes'), api('GET', 'missoes')]);
  if (minha !== desenho) return;
  agentes = gente;
  tela.innerHTML = `<div class="conteudo"><h1 class="grandao">Missões</h1>${lista.length ? `<div class="grupo">${lista.map((m) => `<div class="com-apagar">${linhaMissao(m)}<button class="redondo" data-apagar="${m.id}" aria-label="Apagar ${esc(m.titulo)}">${icone('x')}</button></div>`).join('')}</div>`
    : '<div class="vazio"><p>Nenhuma missão ainda. Comece uma no Estúdio.</p><a class="botao cheio" href="#/">Ir para o Estúdio</a></div>'}</div>`;
  for (const b of $$('[data-apagar]', tela)) b.onclick = () => confirmar('Apagar esta missão?', 'A conversa, o plano e as entregas mostradas aqui somem e não voltam. Arquivos que a equipe salvou continuam na pasta.', 'Apagar missão', async () => { await api('DELETE', `missoes/${b.dataset.apagar}`); desenhar(); });
}

// ---------- Equipe ----------
async function telaEquipe(minha) {
  const gente = await api('GET', 'agentes');
  if (minha !== desenho) return;
  agentes = gente;
  const times = Map.groupBy(agentes, (a) => a.equipe);
  tela.innerHTML = `<div class="conteudo"><div class="cabeca"><h1 class="grandao">Equipe</h1><a class="redondo cheio" href="#/novo" aria-label="Novo agente">${icone('mais')}</a></div>
    <input type="search" placeholder="Buscar" aria-label="Procurar agente">
    <div class="grupo"><a class="linha-missao" href="#/a/central">${rostoDe(CENTRAL)}<span class="miolo"><strong>Falar com todos</strong><small>Uma conversa direta, sem reunião</small></span>${icone('seta')}</a></div>
    ${[...times].map(([nome, pessoas]) => `<section class="time"><h2>${esc(nome)}</h2><div class="figurinhas">${pessoas.map((a) => `<a class="figurinha" href="#/a/${a.id}" style="--cor:${cor(a)}" data-busca="${esc(`${a.nome} ${a.cargo} ${a.equipe} ${a.descricao}`)}">${boneco(a)}<strong>${esc(a.nome)}</strong><small>${esc(a.cargo)}</small></a>`).join('')}</div></section>`).join('')}
    <div class="grupo"><button class="linha-acao" id="sinc">Buscar agentes novos da conta do Claude</button></div></div>`;
  const limpo = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  $('input[type=search]').oninput = (e) => {
    const q = limpo(e.target.value);
    for (const p of $$('.figurinha', tela)) p.hidden = !limpo(p.dataset.busca).includes(q);
    for (const s of $$('.time', tela)) s.hidden = !$('.figurinha:not([hidden])', s);
  };
  $('#sinc').onclick = tentar(async () => {
    const r = await api('POST', 'sincronizar');
    await telaEquipe(desenho);
    const partes = [r.novos.length && `Novos: ${r.novos.join(', ')}.`, r.atualizados.length && `Atualizados: ${r.atualizados.join(', ')}.`,
      r.mantidos.length && `Mudaram na conta, mas mantive sua edição: ${r.mantidos.join(', ')}.`].filter(Boolean);
    avisar(partes.join(' ') || 'Nenhuma novidade na conta.');
  });
}

// ---------- Conversa com um agente ----------
function enviar(agente, conversa, { texto, modo, modelo }) {
  const v = { agente, conversa, blocos: [], pedidos: [], texto, ctrl: new AbortController(), fim: false };
  const chave = conversa ?? `nova-${agente}`;
  if (vivas.has(chave)) { avisar('Espere a resposta atual terminar.'); return false; }
  vivas.set(chave, v);
  if (!conversa) ir(`#/a/${agente}/conversa/nova`);
  (async () => {
    try { await conversar({ agente, conversa, texto, modo, modelo }, (e) => receber(v, e, chave), v.ctrl.signal); } catch (e) {
      v.blocos.push(v.ctrl.signal.aborted ? { t: 'parado' } : { t: 'erro', codigo: 'falha', msg: e.message });
    }
    v.fim = true;
    v.pedidos = [];
    vivas.delete(chave);
    if (v.conversa) vivas.delete(v.conversa);
    pintarViva(v);
  })();
  if (conversa) desenhar();
  return true;
}
function receber(v, e, chave) {
  if (e.t === 'inicio') {
    v.conversa = e.conversa;
    vivas.delete(chave);
    vivas.set(e.conversa, v);
    if (location.hash === `#/a/${v.agente}/conversa/nova`) { history.replaceState(null, '', `#/a/${v.agente}/conversa/${e.conversa}`); desenhar(); }
  } else if (e.t === 'texto') {
    const u = v.blocos.at(-1);
    if (u?.t === 'texto') u.texto += e.texto; else v.blocos.push(e);
  } else if (e.t === 'pedido') v.pedidos.push(e);
  else if (e.t !== 'fim') v.blocos.push(e);
  pintarViva(v);
}
function blocoHtml(b) {
  if (b.t === 'texto') return `<div class="md">${md(b.texto)}</div>`;
  if (b.t === 'ferramenta') return `<div class="uso" title="${esc(b.alvo)}">${esc(NOMES[b.nome] ?? b.nome)}${b.alvo ? ` <code>${esc(b.alvo)}</code>` : ''}</div>`;
  if (b.t === 'parado') return '<p class="suave">Resposta interrompida.</p>';
  if (b.codigo === 'login') return '<div class="falha"><strong>O login do Claude venceu no computador.</strong><br>No PowerShell dele, rode <code>claude auth login</code>, entre na sua conta e mande a mensagem de novo.</div>';
  return `<div class="falha"><strong>Não deu para concluir a resposta.</strong><br>${esc(b.msg || b.codigo)}</div>`;
}
function pintarViva(v) {
  const el = $('#viva');
  if (!el || el.dataset.conversa !== (v.conversa ?? 'nova') || el.dataset.agente !== v.agente) return;
  const rolar = $('.rolar');
  const noFim = rolar.scrollHeight - rolar.scrollTop - rolar.clientHeight < 90;
  trocar($('.blocos', el), v.blocos.map(blocoHtml).join('') + (v.fim || v.pedidos.length ? '' : '<span class="digitando"><i></i><i></i><i></i></span>'));
  voz.marcar(v.agente, !v.fim && v.blocos.at(-1)?.t === 'texto');
  mostrarPedidos($('.pedidos', el), v.pedidos, () => quem(v.agente).nome, async (p, ok, respostas) => {
    v.pedidos = v.pedidos.filter((x) => x !== p);
    pintarViva(v);
    await api('POST', `pedidos/${p.id}`, { ok, respostas });
  });
  const b = $('.escrever .enviar');
  if (b) { b.innerHTML = icone(v.fim ? 'enviar' : 'parar'); b.setAttribute('aria-label', v.fim ? 'Enviar' : 'Parar'); b.type = v.fim ? 'submit' : 'button'; b.onclick = v.fim ? null : () => v.ctrl.abort(); }
  if (noFim) rolar.scrollTop = rolar.scrollHeight;
}

async function telaAgente(minha, id, aba = 'conversa', item) {
  const [a, lista, todos] = await Promise.all([id === 'central' ? CENTRAL : api('GET', `agentes/${id}`), api('GET', `conversas?agente=${id}`), api('GET', 'agentes')]);
  const viva = item ? vivas.get(item === 'nova' ? `nova-${id}` : item) : null;
  const conversa = item && item !== 'nova' ? await api('GET', `conversas/${item}`) : null;
  if (minha !== desenho) return;
  agentes = todos;
  tela.innerHTML = `<div class="perfil" style="--cor:${cor(a)}">${topo(a.nome, ['#/equipe', 'Equipe'], `<button class="redondo" id="historico" aria-label="Conversas anteriores">${icone('debate')}</button>`)}
    ${id === 'central' ? '' : `<div class="segmentos" role="tablist">${[['conversa', 'Conversa'], ['perfil', 'Personalidade'], ['skills', `Skills (${a.skills.length})`]].map(([k, t]) => `<a role="tab" href="#/a/${id}/${k}" aria-selected="${k === aba}">${t}</a>`).join('')}</div>`}
    <div class="rolar"></div></div>`;
  $('#historico').onclick = () => {
    const d = folha(`<h2>Conversas com ${esc(a.nome)}</h2><div class="grupo"><a class="linha-acao" href="#/a/${id}">${icone('mais')} Nova conversa</a>${lista.map((c) => `<div class="com-apagar"><a class="linha-missao" href="#/a/${id}/conversa/${c.id}"><span class="miolo"><strong>${esc(c.titulo)}</strong><small>${quando(c.quando)}</small></span></a><button class="redondo" data-apagar="${c.id}" aria-label="Apagar a conversa ${esc(c.titulo)}">${icone('x')}</button></div>`).join('')}</div>`);
    for (const l of $$('a', d)) l.onclick = () => d.close();
    for (const b of $$('[data-apagar]', d)) b.onclick = () => confirmar('Apagar esta conversa?', 'Ela sai do painel e não pode ser recuperada.', 'Apagar conversa', async () => {
      await api('DELETE', `conversas/${b.dataset.apagar}`);
      if (b.dataset.apagar === item) ir(`#/a/${id}`); else desenhar();
    });
  };
  const rolar = $('.rolar');
  if (aba === 'perfil') return abaPerfil(a, rolar);
  if (aba === 'skills') return abaSkills(a, rolar);
  const msgs = conversa?.mensagens ?? [];
  // A última pergunta já está salva no histórico quando a conversa viva tem identificador.
  const mostrarPergunta = viva && msgs.at(-1)?.de !== 'voce';
  rolar.innerHTML = `<div class="conversa">${!msgs.length && !viva ? `<div class="apresenta">${id === 'central' ? '' : boneco(a)}<h1>${id === 'central' ? 'Fale com todos' : esc(a.nome)}</h1><p>${id === 'central' ? 'Peça normalmente, como no Claude. Se citar alguém pelo nome, essa pessoa entra na tarefa.' : esc(a.cargo)}</p></div>` : ''}
    ${msgs.map((m) => (m.de === 'voce' ? `<div class="msg voce"><p>${esc(m.texto)}</p></div>` : `<div class="resposta">${m.blocos.map(blocoHtml).join('')}</div>`)).join('')}
    ${mostrarPergunta ? `<div class="msg voce"><p>${esc(viva.texto)}</p></div>` : ''}
    ${viva ? `<div class="resposta" id="viva" data-conversa="${viva.conversa ?? 'nova'}" data-agente="${id}">${id === 'central' ? '' : rosto(a)}<div class="blocos"></div><div class="pedidos"></div></div>` : ''}</div>`;
  $('.perfil').insertAdjacentHTML('beforeend', `<form class="escrever"><div class="opcoes"><select name="modo" aria-label="Permissões">${opcoes([['default', 'Perguntar antes de agir'], ['acceptEdits', 'Editar sem perguntar'], ['plan', 'Só planejar']], sessionStorage.getItem('agentes.modo') ?? 'default')}</select><select name="modelo" aria-label="Modelo">${opcoes(MODELOS, localStorage.getItem('agentes.modelo') ?? '')}</select></div>
    <div class="campo"><textarea rows="1" name="texto" placeholder="Mensagem" aria-label="Mensagem"></textarea><button class="redondo enviar" aria-label="Enviar">${icone('enviar')}</button></div></form>`);
  const f = $('.escrever');
  crescer(f.elements.texto, f);
  f.elements.modo.onchange = (e) => sessionStorage.setItem('agentes.modo', e.target.value);
  f.elements.modelo.onchange = (e) => localStorage.setItem('agentes.modelo', e.target.value);
  f.onsubmit = (e) => { e.preventDefault(); if (f.elements.texto.value.trim() && enviar(id, conversa?.id ?? null, Object.fromEntries(new FormData(f)))) { f.elements.texto.value = ''; f.elements.texto.oninput(); } };
  if (viva) pintarViva(viva);
  rolar.scrollTop = rolar.scrollHeight;
  if (matchMedia('(hover: hover)').matches) f.elements.texto.focus();
}

// ---------- Personalidade ----------
function abaPerfil(a, el) {
  const [intro, ...secoes] = a.instrucoes.replace(/^# .+\n+/, '').split(/^## /m);
  const temVoz = a.quadros.length > 0;
  el.innerHTML = `<div class="conteudo estreito"><div class="apresenta">${boneco(a)}<h1>${esc(a.nome)}</h1><p>${esc(a.cargo)}, ${esc(a.equipe)}</p>${temVoz ? `<button class="botao" id="ouvir">${icone('som')} Ouvir a apresentação</button>` : ''}</div>
    <div class="cartao md">${md(intro)}</div><div class="grupo">${secoes.map((s) => { const q = s.indexOf('\n'); return `<details><summary>${esc(q < 0 ? s : s.slice(0, q))}</summary><div class="md">${md(q < 0 ? '' : s.slice(q))}</div></details>`; }).join('')}</div>
    <h2>Quando chamar</h2><div class="cartao">${esc(a.descricao)}</div>
    <div class="pilha"><a class="botao cheio" href="#/editar/${a.id}">Editar agente</a>${temVoz ? '' : `<button class="botao" id="foto">${a.retrato ? 'Trocar imagem' : 'Colocar imagem'}</button>`}<button class="botao perigo" id="excluir">Excluir agente</button></div>
    <input type="file" accept="image/png,image/jpeg,image/webp" hidden></div>`;
  const arq = $('input[type=file]', el);
  if (temVoz) $('#ouvir').onclick = () => voz.apresentar(a.id); else $('#foto').onclick = () => arq.click();
  arq.onchange = tentar(async () => { if (arq.files[0]) { await api('PUT', `agentes/${a.id}/retrato`, arq.files[0]); desenhar(); } });
  $('#excluir').onclick = () => confirmar(`Excluir ${a.nome}?`, `${a.nome} vai para a lixeira do painel e pode ser restaurado depois.${a.daConta ? ' A cópia na sua conta do Claude não muda.' : ''}`, 'Excluir agente', async () => { await api('DELETE', `agentes/${a.id}`); ir('#/equipe'); avisar(`${a.nome} foi para a lixeira.`); });
}

// ---------- Skills ----------
function abaSkills(a, el) {
  el.innerHTML = `<div class="conteudo estreito"><p>Skills são habilidades extras que ${esc(a.nome)} usa quando a tarefa pede.</p>
    <div class="grupo"><button class="linha-acao" id="bib">${icone('mais')} Adicionar da biblioteca</button><button class="linha-acao" id="nova">${icone('mais')} Escrever uma skill</button></div>
    ${a.skills.length ? `<div class="grupo">${a.skills.map((s) => `<div class="linha-skill"><div><strong>${esc(s.id)}</strong><p>${esc(s.descricao)}</p></div><button class="botao" data-tirar="${s.id}">Remover</button></div>`).join('')}</div>` : ''}</div>`;
  for (const b of $$('[data-tirar]', el)) b.onclick = () => confirmar(`Remover ${b.dataset.tirar}?`, `${a.nome} deixa de usar esta skill. Uma cópia fica na pasta lixeira do painel.`, 'Remover skill', async () => { await api('DELETE', `agentes/${a.id}/skills/${b.dataset.tirar}`); desenhar(); });
  $('#bib').onclick = tentar(async () => {
    const tem = new Set(a.skills.map((s) => s.id));
    const livres = (await api('GET', 'skills')).filter((s) => !tem.has(s.id));
    const d = folha(`<h2>Biblioteca de skills</h2><div class="grupo">${livres.map((s) => `<div class="linha-skill"><div><strong>${esc(s.id)}</strong> <small>${esc(s.origem)}</small><p>${esc(s.descricao)}</p></div><button class="botao" data-por="${s.id}">Adicionar</button></div>`).join('') || '<p>Nenhuma outra skill disponível.</p>'}</div><div class="pilha grudada"><button class="botao cheio" data-fechar>Pronto</button></div>`, desenhar);
    for (const b of $$('[data-por]', d)) b.onclick = tentar(async () => { b.disabled = true; await api('POST', `agentes/${a.id}/skills`, { biblioteca: b.dataset.por }); b.textContent = 'Adicionada'; });
  });
  $('#nova').onclick = () => {
    const d = folha(`<h2>Nova skill para ${esc(a.nome)}</h2><form class="formulario"><label>Nome<input name="nome" required maxlength="60"></label>
      <label>Quando usar<input name="descricao" required maxlength="1000" placeholder="Em que situação ela ajuda"></label>
      <label>Instruções<textarea name="instrucoes" rows="8" required placeholder="O passo a passo, em texto normal"></textarea></label>
      <div class="pilha"><button class="botao cheio">Criar skill</button><button type="button" class="botao" data-fechar>Cancelar</button></div></form>`);
    $('form', d).onsubmit = tentar(async (e) => { e.preventDefault(); await api('POST', `agentes/${a.id}/skills`, Object.fromEntries(new FormData(e.target))); d.close(); desenhar(); });
  };
}

// ---------- Criar e editar ----------
async function telaForm(minha, id) {
  const [todos, a] = await Promise.all([api('GET', 'agentes'), id ? api('GET', `agentes/${id}`) : { nome: '', cargo: '', equipe: '', descricao: '', modelo: '',
    instrucoes: 'Você é responsável por...\n\n## Tom\nDireto, gentil e sem enrolação. Escreva em português do Brasil.\n\n## Como trabalhar\n1. Entenda o pedido.\n2. Pergunte só o que mudar o resultado.\n3. Entregue pronto para usar.\n\n## Limites\nNunca invente dados, preços ou prazos.\n' }]);
  if (minha !== desenho) return;
  agentes = todos;
  const times = [...new Set(agentes.map((x) => x.equipe))];
  tela.innerHTML = `${topo(id ? `Editar ${a.nome}` : 'Novo agente', id ? [`#/a/${id}/perfil`, a.nome] : ['#/equipe', 'Equipe'])}<div class="conteudo estreito">
    <form class="formulario"><label>Nome<input name="nome" required maxlength="60" value="${esc(a.nome)}"></label>
      <label>Função<input name="cargo" maxlength="120" value="${esc(a.cargo)}"></label>
      <label>Equipe<input name="equipe" list="times" maxlength="60" value="${esc(a.equipe)}"></label><datalist id="times">${times.map((t) => `<option value="${esc(t)}">`).join('')}</datalist>
      <label>Modelo<select name="modelo">${opcoes(MODELOS, a.modelo)}</select></label>
      <label>Quando chamar<textarea name="descricao" rows="2" maxlength="1000">${esc(a.descricao)}</textarea></label>
      <label>Personalidade e instruções<textarea name="instrucoes" rows="16" required>${esc(a.instrucoes)}</textarea></label><p class="nota">Quem é, como fala, o que faz e o que nunca faz. Títulos começam com ##.</p>
      ${id ? `<label>Cor<input type="color" name="cor" value="${cor(a)}"></label>` : ''}
      <button class="botao cheio grande">${id ? 'Salvar alterações' : 'Criar agente'}</button></form></div>`;
  $('form', tela).onsubmit = tentar(async (e) => {
    e.preventDefault();
    const r = await api(id ? 'PUT' : 'POST', id ? `agentes/${id}` : 'agentes', Object.fromEntries(new FormData(e.target)));
    ir(`#/a/${r.id}/perfil`);
    avisar(id ? 'Alterações salvas.' : `${r.nome} entrou na equipe.`);
  });
}

// ---------- Ajustes, arquivos e lixeira ----------
const NUVEM = { desligada: 'Desligado', conectando: 'Conectando...', ligada: 'Ligado', 'sem-conexao': 'Sem conexão', 'sem-login': 'Entre de novo' };
async function telaAjustes(minha) {
  const c = await api('GET', 'ajustes');
  if (minha !== desenho) return;
  const n = c.nuvem;
  tela.innerHTML = `<div class="conteudo estreito"><h1 class="grandao">Ajustes</h1>
    <h2>Vozes</h2><div class="grupo"><div class="linha-escolha"><span>Vozes do ElevenLabs</span><span class="suave">${c.voz ? 'Ligadas' : 'Falta a chave'}</span></div>
      ${LOCAL ? `<label class="linha-escolha"><span>Qualidade</span><select id="vozModelo">${opcoes([['eleven_v4', 'Mais natural'], ['eleven_flash_v2_5', 'Mais rápida']], c.vozModelo)}</select></label><button class="linha-acao" id="chave">${c.voz ? 'Trocar ou remover a chave' : 'Colocar a chave'}</button>` : ''}</div>
    <p class="nota">${LOCAL ? 'A chave fica só neste computador. Cada fala da reunião gasta créditos do ElevenLabs.' : 'A chave do ElevenLabs é colocada no computador.'}</p>
    ${LOCAL ? `<h2>Reuniões</h2><div class="grupo"><label class="linha-escolha"><span>Modelo dos cochichos e mãos levantadas</span><select id="bastidores">${opcoes(MODELOS.slice(1), c.bastidores)}</select></label></div><p class="nota">O modelo das falas e do trabalho você escolhe em cada missão.</p>` : ''}
    <h2>Celular e site</h2><div class="grupo"><div class="linha-escolha"><span>Acesso de fora do computador</span><span class="suave">${LOCAL ? NUVEM[n.estado] : 'Este aparelho'}</span></div>
      ${LOCAL ? (n.email ? '<button class="linha-acao vermelha" id="desligar">Desligar acesso</button>' : '<button class="linha-acao" id="ligar">Entrar com a conta do Supabase</button>') : '<button class="linha-acao vermelha" id="sair">Sair deste aparelho</button>'}</div>
    ${LOCAL && n.erro ? `<div class="falha">${esc(n.erro)}</div>` : ''}<p class="nota">O celular conversa com este computador pelo seu Supabase. Só funciona com o computador ligado e o painel aberto.</p>
    <h2>Pastas</h2><div class="grupo"><a class="linha-acao neutra" href="#/arquivos">Arquivos da equipe ${icone('seta')}</a><a class="linha-acao neutra" href="#/lixeira">Lixeira de agentes ${icone('seta')}</a></div></div>`;
  for (const k of ['vozModelo', 'bastidores']) if ($(`#${k}`)) $(`#${k}`).onchange = tentar(async (e) => { await api('PUT', 'ajustes', { [k]: e.target.value }); avisar('Salvo.'); });
  if ($('#chave')) $('#chave').onclick = () => {
    const d = folha(`<h2>Chave do ElevenLabs</h2><p>No site do ElevenLabs, abra Developers, depois API Keys, e crie uma chave com acesso a Text to Speech. Cole aqui.</p><form class="formulario"><label>Chave<input type="password" name="k" autocomplete="off" required></label>
      <div class="pilha"><button class="botao cheio">Salvar chave</button>${c.voz ? '<button type="button" class="botao perigo" id="tirar">Remover chave</button>' : ''}<button type="button" class="botao" data-fechar>Cancelar</button></div></form>`);
    const salvar = tentar(async (k) => { await api('PUT', 'ajustes', { elevenlabs: k }); d.close(); desenhar(); });
    $('form', d).onsubmit = (e) => { e.preventDefault(); salvar(e.target.elements.k.value.trim()); };
    if (c.voz) $('#tirar', d).onclick = () => salvar(null);
  };
  if ($('#ligar')) $('#ligar').onclick = () => {
    const d = folha(`<h2>Ligar o acesso pelo celular</h2><p>Use a mesma conta que você criou no seu Supabase. A senha não fica guardada.</p>${formLogin('Ligar acesso')}`);
    $('form', d).onsubmit = tentar(async (e) => { e.preventDefault(); const b = $('button', e.target); b.disabled = true; try { await api('POST', 'nuvem', Object.fromEntries(new FormData(e.target))); d.close(); desenhar(); } finally { b.disabled = false; } });
  };
  if ($('#desligar')) $('#desligar').onclick = () => confirmar('Desligar o acesso?', 'O celular para de falar com este computador até você entrar de novo.', 'Desligar', async () => { await api('DELETE', 'nuvem'); desenhar(); });
  if ($('#sair')) $('#sair').onclick = () => { sair(); location.hash = ''; location.reload(); };
  if (LOCAL && n.estado === 'conectando') setTimeout(() => { if (minha === desenho) desenhar(); }, 1500);
}
const formLogin = (t) => `<form class="formulario"><label>E-mail<input type="email" name="email" required autocomplete="username"></label><label>Senha<input type="password" name="senha" required autocomplete="current-password"></label><button class="botao cheio grande">${t}</button></form>`;
function telaLogin() {
  document.body.classList.add('fora');
  tela.innerHTML = `<div class="login"><div class="cenario inicio"><div class="chao"></div></div><div class="conteudo estreito"><h1 class="grandao">Meus Agentes</h1><p>Entre com a conta do seu Supabase para falar com a equipe no seu computador.</p>${formLogin('Entrar')}</div></div>`;
  $('form', tela).onsubmit = tentar(async (e) => { e.preventDefault(); const b = $('button', e.target); b.disabled = true; try { await entrar(e.target.elements.email.value, e.target.elements.senha.value); document.body.classList.remove('fora'); desenhar(); } finally { b.disabled = false; } });
}
// O site é só o controle remoto. Aqui a pessoa vê o que falta e a tela entra sozinha quando o computador aparece.
function telaSemPc(pc) {
  tela.innerHTML = `<div class="conteudo estreito sem-pc"><h1>${pc === 'nunca' ? 'Falta conectar seu computador' : 'Abra o painel no computador'}</h1>
    <p>A equipe trabalha no seu computador. Este site conversa com ela de longe, então o painel precisa estar aberto lá.</p>
    <ol class="grupo passos"><li>No computador, abra <strong>Meus Agentes</strong> pelo atalho da área de trabalho e deixe a janela preta aberta.</li>
      <li>${pc === 'nunca' ? 'No painel que abrir' : 'Se não conectar, no painel que abrir'}, vá em <strong>Ajustes</strong> e toque em <strong>Entrar com a conta do Supabase</strong>. Use o mesmo e-mail e senha daqui.</li></ol>
    <p class="esperando" role="status"><i></i>Esperando o computador. Esta tela entra sozinha.</p>
    <p class="nota">Está neste computador agora? Com o painel aberto, use direto em <a href="http://localhost:4747">localhost:4747</a>. Lá não precisa de login.</p>
    <button class="botao" id="sair">Sair desta conta</button></div>`;
  $('#sair').onclick = () => { sair(); location.hash = ''; location.reload(); };
  const t = setInterval(async () => { if (!document.hidden && await situacaoPc().catch(() => '') === 'ligado') { clearInterval(t); desenhar(); } }, 4000);
  return () => clearInterval(t);
}
async function telaArquivos(minha) {
  const { caminho, itens } = await api('GET', 'arquivos');
  if (minha !== desenho) return;
  tela.innerHTML = `${topo('Arquivos', ['#/ajustes', 'Ajustes'])}<div class="conteudo estreito"><p>Todos os agentes leem e salvam nesta pasta. Coloque aqui os documentos que eles pedem, como <code>base-hayden-sistemas.md</code>.</p>
    <div class="grupo"><button class="linha-acao" id="subir">${icone('mais')} Enviar arquivos</button>${itens.map((i) => `<div class="linha-skill"><div><strong>${esc(i.nome)}</strong><p>${i.pasta ? 'Pasta' : `${Math.max(1, Math.round(i.tamanho / 1024)).toLocaleString('pt-BR')} KB`}, ${quando(i.quando)}</p></div></div>`).join('')}</div>
    <p class="nota">No computador: ${esc(caminho)}</p><input type="file" multiple hidden></div>`;
  const arq = $('input[type=file]', tela);
  $('#subir').onclick = () => arq.click();
  arq.onchange = async () => {
    const erros = [];
    for (const f of arq.files) await enviarArquivos([f]).catch((e) => erros.push(e.message));
    await telaArquivos(desenho);
    avisar(erros.length ? erros.join(' ') : 'Arquivos enviados.');
  };
}
async function telaLixeira(minha) {
  const itens = await api('GET', 'lixeira');
  if (minha !== desenho) return;
  tela.innerHTML = `${topo('Lixeira', ['#/ajustes', 'Ajustes'])}<div class="conteudo estreito"><p>Agentes excluídos ficam aqui até você restaurar.</p>
    ${itens.length ? `<div class="grupo">${itens.map((i) => `<div class="linha-skill"><div><strong>${esc(i.nome)}</strong><p>${esc(i.cargo)}, ${esc(i.equipe)}. Excluído em ${new Date(i.quando).toLocaleDateString('pt-BR')}</p></div><button class="botao" data-item="${esc(i.item)}">Restaurar</button></div>`).join('')}</div>` : '<p class="suave">A lixeira está vazia.</p>'}</div>`;
  for (const b of $$('[data-item]', tela)) b.onclick = tentar(async () => { const a = await api('POST', `lixeira/${b.dataset.item}`); await telaLixeira(desenho); avisar(`${a.nome} voltou para a equipe.`); });
}

// ---------- Navegação ----------
const ABAS = [['#/', 'casa', 'Estúdio'], ['#/missoes', 'bandeira', 'Missões'], ['#/equipe', 'equipe', 'Equipe'], ['#/ajustes', 'ajustes', 'Ajustes']];
$('#abas').innerHTML = `<strong class="marca">Meus Agentes</strong>${ABAS.map(([h, i, t]) => `<a href="${h}">${icone(i)}<span>${t}</span></a>`).join('')}`;
function ir(h) { if (location.hash === h) desenhar(); else location.hash = h; }
async function desenhar() {
  const minha = ++desenho;
  largar?.(); largar = null;
  if (!logado()) return telaLogin();
  const [, rota = '', id, aba, item] = location.hash.split('/');
  const dona = { m: '#/missoes', missoes: '#/missoes', equipe: '#/equipe', a: '#/equipe', novo: '#/equipe', editar: '#/equipe', ajustes: '#/ajustes', arquivos: '#/ajustes', lixeira: '#/ajustes' }[rota] ?? '#/';
  for (const l of $$('#abas a')) l.toggleAttribute('aria-current', l.hash === (dona === '#/' ? '#/' : dona));
  document.body.dataset.rota = rota || 'estudio';
  const carregando = setTimeout(() => { if (minha === desenho) tela.innerHTML = '<div class="carregando"><i></i></div>'; }, 350);
  try {
    if (rota === 'm') {
      const [gente, ajustes] = await Promise.all([api('GET', 'agentes'), api('GET', 'ajustes')]);
      if (minha === desenho) { agentes = gente; clearTimeout(carregando); largar = telaMissao(tela, id, agentes, ajustes); }
    } else if (rota === 'missoes') await telaMissoes(minha);
    else if (rota === 'equipe') await telaEquipe(minha);
    else if (rota === 'a' && id) await telaAgente(minha, id, aba, item);
    else if (rota === 'novo') await telaForm(minha);
    else if (rota === 'editar') await telaForm(minha, id);
    else if (rota === 'ajustes') await telaAjustes(minha);
    else if (rota === 'arquivos') await telaArquivos(minha);
    else if (rota === 'lixeira') await telaLixeira(minha);
    else await telaEstudio(minha);
  } catch (e) {
    const pc = await situacaoPc().catch(() => 'ligado');
    if (minha === desenho && pc !== 'ligado') largar = telaSemPc(pc);
    else if (minha === desenho) {
      tela.innerHTML = `<div class="conteudo vazio"><h1>Não deu para abrir</h1><p>${esc(e.message)}</p><button class="botao cheio" id="denovo">Tentar de novo</button></div>`;
      $('#denovo').onclick = desenhar;
    }
  } finally { clearTimeout(carregando); }
}
addEventListener('hashchange', () => { if ($('#dialogo').open) $('#dialogo').close(); desenhar(); scrollTo(0, 0); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
desenhar();
