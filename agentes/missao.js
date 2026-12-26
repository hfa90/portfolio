// A tela da missão: escalação, sala de reunião, plano e execução.
import { md, esc } from './md.js';
import { api, acompanhar } from './api.js';
import { $, $$, avisar, tentar, cor, MODELOS, opcoes, icone, boneco, rosto, trocar, trocarLista, Cena, folha, confirmar, mostrarPedidos, NOMES } from './ui.js';
import * as voz from './voz.js';

export const FASES = { escalando: 'Escalando a equipe', escalada: 'Equipe escalada', reuniao: 'Em reunião', planejando: 'Fechando o plano', planejada: 'Plano pronto', executando: 'Em execução', concluida: 'Concluída' };
const HUMOR = { feliz: '😄', pensando: '🤔', surpreso: '😮', rindo: '😂', preocupado: '😟' };
const PERMISSOES = [['default', 'Perguntar antes de agir'], ['acceptEdits', 'Editar arquivos sem perguntar']];
const ESTADOS = { espera: 'Na fila', fazendo: 'Trabalhando', feita: 'Pronta', falhou: 'Não deu certo', parada: 'Parada' };

export function telaMissao(tela, id, agentes, ajustes) {
  const quem = (x) => agentes.find((a) => a.id === x) ?? { id: x, nome: 'Agente', cargo: '', quadros: [] };
  let m = null;
  let ato = '';
  let cena = null;
  let vistas = null;
  let anexos = [];
  let aba = 'tarefas';
  const abertas = new Set();
  tela.innerHTML = `<div class="missao"><header class="barra"><a class="voltar" href="#/missoes">${icone('volta')}<span>Missões</span></a><div class="titulo"><strong></strong><small></small></div>
    <button class="redondo" id="som" aria-label="Som das vozes"></button></header><p class="faixa" hidden></p><div class="ato"></div></div>`;
  const raiz = $('.missao', tela);
  const area = $('.ato', raiz);
  const pintarSom = () => { const b = $('#som', raiz); b.innerHTML = icone(voz.ligada ? 'som' : 'mudo'); b.setAttribute('aria-pressed', voz.ligada); };
  pintarSom();
  $('#som', raiz).onclick = () => { voz.ligar(!voz.ligada); voz.destravar(); pintarSom(); if (voz.ligada && !ajustes.voz) avisar('Para ouvir a reunião, coloque a chave do ElevenLabs em Ajustes, no computador.'); };

  const agir = tentar(async (d) => { voz.destravar(); m = await api('POST', `missoes/${id}/acao`, d); await renovar(); pintar(); });
  async function renovar() { if (m.participantes.some((p) => !agentes.some((a) => a.id === p.id))) agentes = await api('GET', 'agentes'); }
  const erroHtml = () => (!m.erro ? '' : m.erro.codigo === 'login'
    ? '<div class="falha"><strong>O login do Claude venceu no computador.</strong><br>No PowerShell dele, rode <code>claude auth login</code>, entre na sua conta e tente de novo.</div>'
    : `<div class="falha"><strong>Não deu para concluir.</strong><br>${esc(m.erro.msg)}</div>`);
  const cartaoPessoa = (p, acao = '') => `<div class="linha-pessoa">${rosto(quem(p.id))}<div><strong>${esc(quem(p.id).nome)}</strong><small>${esc(quem(p.id).cargo)}</small><p>${esc(p.motivo)}</p></div>${acao}</div>`;

  function chamarAlguem() {
    const dentro = m.participantes.map((p) => p.id);
    const d = folha(`<h2>Quem participa?</h2><div class="grupo">${agentes.map((a) => `<label class="linha-pessoa">${rosto(a)}<div><strong>${esc(a.nome)}</strong><small>${esc(a.cargo)}</small></div><input type="checkbox" value="${a.id}" ${dentro.includes(a.id) ? 'checked' : ''}></label>`).join('')}</div>
      <div class="pilha grudada"><button class="botao cheio" id="ok">Confirmar equipe</button></div>`);
    $('#ok', d).onclick = () => {
      const marcados = $$('input:checked', d).map((i) => i.value);
      d.close();
      agir({ acao: 'participantes', ids: [...dentro.filter((x) => marcados.includes(x)), ...marcados.filter((x) => !dentro.includes(x))] });
    };
  }

  const sugestaoHtml = () => {
    const s = m.sugestao;
    if (!s) return '';
    return `<div class="sugestao"><div class="linha-pessoa">${rosto(quem(s.quem_sugere))}<div class="fala-balao"><strong>${esc(quem(s.quem_sugere).nome)} recomenda alguém novo</strong><p>${esc(s.motivo)}</p></div></div>
      <div class="grupo"><div class="linha-pessoa">${rosto({ id: s.nome, cor: '#7a5bc0', quadros: [] })}<div><strong>${esc(s.nome)}</strong><small>${esc(s.cargo)}</small><p>${esc(s.quando_usar)}</p></div></div></div>
      <div class="lado-a-lado"><button class="botao" data-sug="nao">Não precisa</button><button class="botao cheio" data-sug="sim">Criar ${esc(s.nome)}</button></div></div>`;
  };

  // ---------- Atos ----------
  const ATOS = {
    escalacao: {
      montar() {
        area.innerHTML = `<div class="cenario"></div><div class="conteudo"><blockquote class="pedido-missao">${esc(m.pedido)}</blockquote><div class="regiao"></div></div><footer class="rodape"></footer>`;
        const elenco = agentes.filter((a) => m.alvo.tipo === 'todos' || (m.alvo.tipo === 'agente' ? a.id : a.equipe) === m.alvo.valor || m.participantes.some((p) => p.id === a.id));
        cena = new Cena($('.cenario', area), elenco, { pressa: 2.2 });
      },
      pintar() {
        const ids = m.participantes.map((p) => p.id);
        const pronta = m.fase === 'escalada';
        if (pronta && cena.escolhidos !== ids.join()) {
          cena.escolhidos = ids.join();
          if (ids.some((x) => !cena.ator(x))) cena = new Cena($('.cenario', area), agentes.filter((a) => ids.includes(a.id) || cena.gente.some((g) => g.id === a.id)));
          cena.escolhidos = ids.join();
          cena.formar(ids);
        }
        if (trocar($('.regiao', area), `${erroHtml()}${pronta ? `${sugestaoHtml()}<h2>Quem vai nessa</h2><div class="grupo">${m.participantes.map((p) => cartaoPessoa(p)).join('')}
            <button class="linha-acao" id="mudar">${icone('mais')} Mudar a equipe</button></div>` : m.ocupado ? '<p class="centro pulsa">A equipe está se movimentando para ver quem encaixa melhor.</p>' : ''}`)) {
          if ($('#mudar', area)) $('#mudar', area).onclick = chamarAlguem;
          for (const b of $$('[data-sug]', area)) b.onclick = () => { b.disabled = true; agir({ acao: 'sugestao', ok: b.dataset.sug === 'sim' }); };
        }
        if (trocar($('.rodape', area), pronta ? (m.sugestao ? '' : '<button class="botao cheio grande" id="abrir">Entrar na reunião</button>') : m.ocupado ? '<button class="botao grande" id="parar">Parar</button>' : '<button class="botao cheio grande" id="escalar">Escalar de novo</button>')) {
          if ($('#abrir', area)) $('#abrir', area).onclick = () => agir({ acao: 'abrir' });
          if ($('#escalar', area)) $('#escalar', area).onclick = () => agir({ acao: 'escalar' });
          if ($('#parar', area)) $('#parar', area).onclick = () => agir({ acao: 'parar' });
        }
      },
    },

    reuniao: {
      montar() {
        area.innerHTML = `<div class="sala"><div class="telas"></div><div class="controles">
            <button data-c="debater">${icone('debate')}<span>Debater</span></button><button data-c="gente">${icone('equipe')}<span>Pessoas</span></button>
            <button data-c="modelo">${icone('ajustes')}<span>Modelo</span></button><button data-c="parar">${icone('parar')}<span>Parar</span></button>
            <button data-c="finalizar" class="fim">${icone('fim')}<span>Finalizar reunião</span></button></div></div>
          <div class="papo"><div class="maos"></div><div class="mensagens" aria-live="polite"></div><div class="erros"></div>
          <form class="escrever"><div class="anexos"></div><div class="campo"><button type="button" class="redondo" id="anexar" aria-label="Anexar arquivo">${icone('clipe')}</button>
            <textarea rows="1" name="texto" placeholder="Fale com a equipe" aria-label="Fale com a equipe"></textarea><button class="redondo enviar" aria-label="Enviar">${icone('enviar')}</button></div><input type="file" multiple hidden></form></div>`;
        const acoes = {
          debater: () => agir({ acao: 'debater' }), gente: chamarAlguem, parar: () => { voz.calar(); agir({ acao: 'parar' }); },
          finalizar: () => { voz.calar(); agir({ acao: 'finalizar' }); },
          modelo: () => {
            const d = folha(`<h2>Modelo das respostas</h2><p>Vale para toda esta missão. "Padrão" respeita o modelo de cada agente.</p><div class="grupo">${MODELOS.map(([k, t]) => `<label class="linha-escolha"><span>${t}</span><input type="radio" name="mod" value="${k}" ${k === m.modelo ? 'checked' : ''}></label>`).join('')}</div>`);
            for (const r of $$('input', d)) r.onchange = () => { d.close(); agir({ acao: 'modelo', modelo: r.value }); };
          },
        };
        for (const b of $$('[data-c]', area)) b.onclick = acoes[b.dataset.c];
        const f = $('.escrever', area);
        const t = f.elements.texto;
        const arq = $('input[type=file]', f);
        const pintarAnexos = () => {
          trocar($('.anexos', f), anexos.map((n) => `<button type="button" class="ficha-anexo" data-n="${esc(n)}">${esc(n)} ${icone('x')}</button>`).join(''));
          for (const b of $$('[data-n]', f)) b.onclick = () => { anexos = anexos.filter((n) => n !== b.dataset.n); pintarAnexos(); };
        };
        $('#anexar', f).onclick = () => arq.click();
        arq.onchange = tentar(async () => { const l = [...arq.files]; arq.value = ''; anexos.push(...await enviarArquivos(l)); pintarAnexos(); });
        crescer(t, f);
        f.onsubmit = (e) => {
          e.preventDefault();
          if (!t.value.trim() || m.ocupado) return;
          const d = { acao: 'falar', texto: t.value, anexos };
          const antes = t.value;
          t.value = ''; t.oninput(); t.focus();
          voz.calar();
          api('POST', `missoes/${id}/acao`, d).then((x) => { anexos = []; pintarAnexos(); m = x; pintar(); }, (x) => { avisar(x.message); if (!t.value) t.value = antes; });
        };
      },
      pintar() {
        const time = m.participantes.map((p) => quem(p.id));
        const telas = $('.telas', area);
        telas.dataset.n = time.length;
        trocarLista(telas, time, (a) => a.id, (a) => `${boneco(a)}<span class="etiqueta">${esc(a.nome)}</span><span class="humor"></span><span class="mao" aria-hidden="true">✋</span><span class="ondas" aria-hidden="true"><i></i><i></i><i></i></span>`,
          (a) => `quadro ${m.falando === a.id ? 'na-vez' : ''} ${m.maos.some((x) => x.agente === a.id) ? 'pediu' : ''}`);
        for (const a of time) {
          const q = $(`[data-k="${CSS.escape(a.id)}"]`, telas);
          q.style.setProperty('--cor', cor(a));
          $('.humor', q).textContent = HUMOR[m.humores[a.id]] ?? '';
          if (!voz.falandoAgora()) voz.marcar(a.id, m.falando === a.id && Boolean(m.falas.at(-1)?.texto) && !(voz.ligada && ajustes.voz));
        }
        const parado = !m.ocupado;
        for (const b of $$('[data-c]', area)) { b.disabled = b.dataset.c === 'parar' ? parado : !parado; b.hidden = b.dataset.c === 'parar' ? parado : b.dataset.c === 'debater' && (!parado || time.length < 2); }
        $('.enviar', area).disabled = !parado;
        if (trocar($('.maos', area), m.maos.map((x) => `<div class="mao-pedida">${rosto(quem(x.agente))}<div><strong>${esc(quem(x.agente).nome)} levantou a mão</strong><p>${esc(x.ideia)}</p></div>
            <div class="lado-a-lado"><button class="botao" data-mao="${x.id}">Agora não</button><button class="botao cheio" data-mao="${x.id}" data-ok="1" ${parado ? '' : 'disabled'}>Dar a palavra</button></div></div>`).join(''))) {
          for (const b of $$('[data-mao]', area)) b.onclick = () => { b.disabled = true; agir({ acao: 'mao', id: b.dataset.mao, ok: Boolean(b.dataset.ok) }); };
        }
        mensagens($('.mensagens', area));
        trocar($('.erros', area), erroHtml());
      },
    },

    plano: {
      montar() { area.innerHTML = '<div class="conteudo estreito"><div class="regiao"></div></div><footer class="rodape"></footer>'; },
      pintar() {
        trocar($('.regiao', area), `<h1>Plano da missão</h1><p class="lide">${esc(m.plano.resumo)}</p>
          ${m.plano.decisoes.length ? `<h2>Decidido</h2><ul class="grupo itens">${m.plano.decisoes.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}
          ${m.plano.pendencias.length ? `<h2>Ainda em aberto</h2><ul class="grupo itens">${m.plano.pendencias.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}
          <h2>Quem faz o quê</h2><div class="grupo">${m.tarefas.map((t) => `<div class="linha-pessoa">${rosto(quem(t.agente))}<div><strong>${esc(t.titulo)}</strong><small>${esc(quem(t.agente).nome)}${t.depende.length ? `, depois de ${t.depende.map((d) => esc(m.tarefas[d].titulo)).join(' e ')}` : ''}</small><p>${esc(t.entrega)}</p></div></div>`).join('')}</div>
          <h2>Permissões</h2><label class="grupo linha-escolha"><span>Quando um agente precisar agir</span><select id="modo">${opcoes(PERMISSOES, 'default')}</select></label>`);
        if (trocar($('.rodape', area), `<button class="botao" id="voltar">Voltar à reunião</button><button class="botao cheio grande" id="iniciar">${icone('iniciar')} Iniciar projeto</button>`)) {
          $('#voltar', area).onclick = () => agir({ acao: 'reabrir' });
          $('#iniciar', area).onclick = () => agir({ acao: 'iniciar', modo: $('#modo', area).value });
        }
      },
    },

    execucao: {
      montar() {
        area.innerHTML = `<div class="cenario trabalhando"></div><div class="conteudo"><div class="progresso"><i></i></div><div class="erros"></div><div class="pedidos"></div>
          <div class="segmentos" role="tablist">${[['tarefas', 'Tarefas'], ['conversas', 'Conversas']].map(([k, t]) => `<button role="tab" data-aba="${k}">${t}</button>`).join('')}</div><div class="tarefas"></div><div class="mensagens"></div></div><footer class="rodape"></footer>`;
        for (const b of $$('[data-aba]', area)) b.onclick = () => { aba = b.dataset.aba; pintar(); };
        cena = new Cena($('.cenario', area), m.participantes.map((p) => quem(p.id)), { aoTocar: (x) => { aba = 'tarefas'; pintar(); $(`.tarefa[data-agente="${CSS.escape(x)}"]`, area)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); } });
        cena.formar(m.participantes.map((p) => p.id));
        for (const b of $$('.ator', area)) b.insertAdjacentHTML('beforeend', '<span class="mesa" aria-hidden="true"></span>');
      },
      pintar() {
        const feitas = m.tarefas.filter((t) => t.estado === 'feita').length;
        $('.progresso i', area).style.width = `${(feitas / m.tarefas.length) * 100}%`;
        for (const p of m.participantes) {
          const minhas = m.tarefas.filter((t) => t.agente === p.id);
          const agora = minhas.find((t) => t.estado === 'fazendo');
          const pediu = m.pedidos.some((x) => x.agente === p.id);
          const a = cena.ator(p.id);
          a?.classList.toggle('ocupado', Boolean(agora));
          a?.classList.toggle('festa', !agora && minhas.length > 0 && minhas.every((t) => t.estado === 'feita'));
          cena.dizer(p.id, pediu ? 'Preciso do seu ok' : agora ? atividade(agora.atividade) : m.fase === 'concluida' ? 'Feito!' : minhas.length && minhas.every((t) => t.estado === 'feita') ? 'Terminei' : '');
        }
        trocar($('.erros', area), erroHtml());
        mostrarPedidos($('.pedidos', area), m.pedidos, (p) => quem(p.agente).nome, (p, ok, respostas) => api('POST', `pedidos/${p.id}`, { ok, respostas }));
        for (const b of $$('[data-aba]', area)) b.setAttribute('aria-selected', b.dataset.aba === aba);
        $('.tarefas', area).hidden = aba !== 'tarefas';
        $('.mensagens', area).hidden = aba !== 'conversas';
        trocarLista($('.tarefas', area), m.tarefas, (t) => t.id, (t) => `<div class="cartao tarefa" data-agente="${t.agente}"><div class="linha-pessoa">${rosto(quem(t.agente))}<div><strong>${esc(t.titulo)}</strong><small>${esc(quem(t.agente).nome)}</small></div><span class="estado ${t.estado}">${ESTADOS[t.estado]}</span></div>
          ${t.estado === 'fazendo' ? `<p class="agora pulsa">${esc(atividade(t.atividade))}</p>` : ''}${t.erro ? `<p class="falha">${esc(t.erro)}</p>` : ''}
          ${t.passos.length ? `<details data-d="p${t.id}" ${abertas.has(`p${t.id}`) ? 'open' : ''}><summary>O que fez (${t.passos.length})</summary><ol>${t.passos.map((p) => `<li>${esc(atividade(p))}</li>`).join('')}</ol></details>` : ''}
          ${t.resultado ? `<details data-d="r${t.id}" ${abertas.has(`r${t.id}`) ? 'open' : ''}><summary>Ver entrega</summary><div class="md">${md(t.resultado)}</div></details>` : ''}</div>`);
        for (const d of $$('details[data-d]', area)) d.ontoggle = () => (d.open ? abertas.add(d.dataset.d) : abertas.delete(d.dataset.d));
        if (aba === 'conversas') mensagens($('.mensagens', area));
        if (trocar($('.rodape', area), m.ocupado ? '<button class="botao grande" id="parar">Parar a equipe</button>' : m.fase === 'concluida' ? '<a class="botao cheio grande" href="#/">Nova missão</a>' : '<button class="botao cheio grande" id="retomar">Retomar projeto</button>')) {
          if ($('#parar', area)) $('#parar', area).onclick = () => confirmar('Parar a equipe?', 'O que já ficou pronto continua salvo e você pode retomar depois.', 'Parar', () => agir({ acao: 'parar' }));
          if ($('#retomar', area)) $('#retomar', area).onclick = () => agir({ acao: 'iniciar' });
        }
        if (m.fase === 'concluida' && area.dataset.festa === 'espera') { area.dataset.festa = 'feita'; confete(); }
        else if (m.ocupado) area.dataset.festa = 'espera';
      },
    },
  };
  const atividade = (x) => (typeof x === 'string' ? x : x ? `${NOMES[x.nome] ?? x.nome}${x.alvo ? `: ${x.alvo.split(/[\\/]/).pop()}` : ''}` : '');

  function mensagens(el) {
    const rolador = el.closest('.papo')?.querySelector('.mensagens') ?? el;
    // Acompanha a última fala, a não ser que a pessoa tenha subido para reler.
    rolador.onscroll ??= () => { rolador.solto = rolador.scrollHeight - rolador.scrollTop - rolador.clientHeight > 120; };
    trocarLista(el, m.falas, (f) => f.id, (f) => {
      if (f.de === 'voce') return `<p>${esc(f.texto)}</p>${f.anexos ? `<small>${f.anexos.map(esc).join(', ')}</small>` : ''}`;
      const a = quem(f.de);
      if (f.tipo === 'paralela') return `<small>${esc(a.nome)} cochicha para ${esc(quem(f.para).nome)}</small><p>${esc(f.texto)}</p>`;
      return `${rosto(a)}<div><small>${esc(a.nome)}${f.tipo === 'ideia' ? ' <b>ideia</b>' : f.tipo === 'entrega' ? ' <b>entrega</b>' : ''}</small><p>${f.texto ? esc(f.texto) : '<span class="digitando"><i></i><i></i><i></i></span>'}</p></div>`;
    }, (f) => `msg ${f.de === 'voce' ? 'voce' : f.tipo}`);
    if (!rolador.solto) rolador.scrollTop = rolador.scrollHeight;
  }

  function confete() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.createElement('div');
    c.className = 'confete';
    c.innerHTML = Array.from({ length: 46 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${['#ff9f0a', '#34c759', '#30b0c7', '#ff375f', '#ffd60a'][i % 5]};animation-delay:${Math.random() * 0.7}s;--giro:${Math.random() * 900 - 450}deg"></i>`).join('');
    raiz.append(c);
    setTimeout(() => c.remove(), 4200);
  }

  function pintar() {
    if (!m || !raiz.isConnected) return;
    const novo = ['escalando', 'escalada'].includes(m.fase) ? 'escalacao' : ['reuniao', 'planejando'].includes(m.fase) ? 'reuniao' : m.fase === 'planejada' ? 'plano' : 'execucao';
    $('.titulo strong', raiz).textContent = m.titulo;
    $('.titulo small', raiz).textContent = FASES[m.fase];
    if (novo !== ato) { ato = novo; raiz.dataset.ato = novo; cena = null; area.dadosHtml = null; ATOS[ato].montar(); scrollTo(0, 0); }
    ATOS[ato].pintar();
  }

  const largar = acompanhar(id, async (x) => {
    if (x.apagada) { location.hash = '#/missoes'; return; }
    if (m && x.versao < m.versao) return;
    m = x;
    // Alguém novo entrou na equipe durante a missão.
    await renovar();
    const prontas = x.falas.filter((f) => f.pronta);
    if (vistas && ajustes.voz) for (const f of prontas) if (!vistas.has(f.id) && ['fala', 'ideia'].includes(f.tipo) && f.de !== 'voce') voz.falar(f.de, f.texto);
    vistas = new Set(prontas.map((f) => f.id));
    pintar();
  }, (t) => { const f = $('.faixa', raiz); f.textContent = t; f.hidden = !t; });
  return () => { largar(); voz.calar(); };
}

export function crescer(t, form) {
  t.oninput = () => { t.style.height = 'auto'; t.style.height = `${t.scrollHeight}px`; };
  t.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(hover: hover)').matches) { e.preventDefault(); form.requestSubmit(); } };
}
export async function enviarArquivos(arquivos) {
  const nomes = [];
  for (const f of arquivos) { await api('PUT', `arquivos/${encodeURIComponent(f.name)}`, f); nomes.push(f.name); }
  return nomes;
}
