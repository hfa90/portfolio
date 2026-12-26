import { esc } from './md.js';
import { LOCAL } from './api.js';

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
let relogio;
export function avisar(t) { $('#aviso').textContent = t; clearTimeout(relogio); relogio = setTimeout(() => { $('#aviso').textContent = ''; }, 5000); }
export const tentar = (f) => async (...a) => { try { return await f(...a); } catch (e) { avisar(e.message); } };
export const cor = (a) => (/^#[0-9a-f]{6}$/i.test(a?.cor ?? '') ? a.cor : '#3f5366');
export const MODELOS = [['', 'Modelo padrão'], ['fable', 'Fable'], ['opus', 'Opus'], ['sonnet', 'Sonnet'], ['haiku', 'Haiku']];
export const opcoes = (l, v) => l.map(([k, t]) => `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(t)}</option>`).join('');

const TRACOS = {
  casa: '<path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z"/>', bandeira: '<path d="M6 21V4m0 1c4-2.500 7 2 12 0v9c-5 2-8-2.500-12 0"/>',
  equipe: '<circle cx="9" cy="9" r="3.300"/><path d="M3 19c.5-3.600 3-5 6-5s5.500 1.400 6 5"/><path d="M15.500 6.200a3 3 0 0 1 0 5.700M18 14.400c1.800.8 2.800 2.300 3 4.600"/>',
  ajustes: '<path d="M4 7h9m5 0h2M4 17h2m5 0h9"/><circle cx="15.500" cy="7" r="2.500"/><circle cx="8.500" cy="17" r="2.500"/>',
  volta: '<path d="m14.500 5-7 7 7 7"/>', seta: '<path d="m9.500 6 6 6-6 6"/>', clipe: '<path d="m19 11-7.500 7.500a4.200 4.200 0 0 1-6-6L13 5a2.800 2.800 0 0 1 4 4l-7.500 7.500a1.400 1.400 0 0 1-2-2L14 8"/>',
  enviar: '<path d="M12 19V5m-6 6 6-6 6 6"/>', som: '<path d="M4 10v4h3.500L12 18V6L7.500 10zM15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11"/>', mudo: '<path d="M4 10v4h3.500L12 18V6L7.500 10zM16 10l4.500 4.500m0-4.500L16 14.500"/>',
  debate: '<path d="M4 5h11v7H9l-3 3v-3H4zM18 9h2v7h-2v3l-3-3h-4"/>', fim: '<path d="M3.500 14.500c4.700-4.700 12.300-4.700 17 0l-2.300 2.300-3.200-1.800v-2.300a10 10 0 0 0-6 0V15l-3.200 1.800z"/>',
  mais: '<path d="M12 5v14M5 12h14"/>', x: '<path d="m6.500 6.500 11 11m0-11-11 11"/>', certo: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', parar: '<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/>', iniciar: '<path d="M8 5.500v13l10.500-6.500z" fill="currentColor"/>',
};
export const icone = (n) => `<svg class="icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TRACOS[n]}</svg>`;

// ---------- Personagens ----------
const sorte = (id, n) => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return (h >>> (n * 4)) % 997; };
function desenhado(a) {
  const pele = ['#f6cfae', '#e0a477', '#b97a4e', '#8a5535'][sorte(a.id, 1) % 4];
  const cabelo = ['#2f2422', '#5b3323', '#a4532b', '#d9a441', '#6b6f7a', '#7a3b56'][sorte(a.id, 2) % 6];
  const jeito = sorte(a.id, 3) % 3;
  const L = 'stroke="#3a211c" stroke-width="7" stroke-linejoin="round"';
  const atras = jeito === 0 ? `<path d="M92 190c-20 150 10 190 40 200h216c30-10 60-50 40-200z" fill="${cabelo}" ${L}/>` : jeito === 1 ? `<circle cx="240" cy="180" r="178" fill="${cabelo}" ${L}/>` : '';
  return `<svg viewBox="0 0 480 640" aria-hidden="true">${atras}
    <path d="M176 520h54v74h-74c0-40 6-60 20-74zM250 520h54c14 14 20 34 20 74h-74z" fill="#33405a" ${L}/><rect x="140" y="584" width="94" height="44" rx="22" fill="#fff" ${L}/><rect x="246" y="584" width="94" height="44" rx="22" fill="#fff" ${L}/>
    <path d="M166 372h148c30 14 44 60 44 110-14 14-26 14-40 6v48H162v-48c-14 8-26 8-40-6 0-50 14-96 44-110z" fill="${cor(a)}" ${L}/>
    <ellipse cx="240" cy="230" rx="150" ry="146" fill="${pele}" ${L}/>
    <path d="M88 214C82 90 160 40 240 40s158 50 152 174c-26-30-52-52-70-88-40 40-130 60-168 34-14 24-40 46-66 54z" fill="${cabelo}" ${L}/>
    <g class="olhos"><ellipse cx="180" cy="248" rx="25" ry="34" fill="#3a211c"/><ellipse cx="300" cy="248" rx="25" ry="34" fill="#3a211c"/><circle cx="189" cy="234" r="9" fill="#fff"/><circle cx="309" cy="234" r="9" fill="#fff"/></g>
    <ellipse cx="146" cy="296" rx="20" ry="11" fill="#f08a74" opacity=".55"/><ellipse cx="334" cy="296" rx="20" ry="11" fill="#f08a74" opacity=".55"/>
    <path class="boca-fechada" d="M214 312q26 20 52 0" fill="none" stroke="#3a211c" stroke-width="7" stroke-linecap="round"/><path class="boca-aberta" d="M208 306h64c-2 34-18 44-32 44s-30-10-32-44z" fill="#a33b3b" ${L}/></svg>`;
}
export function boneco(a, extra = '') {
  const q = a.quadros ?? [];
  const img = (n, c) => (q.includes(n) ? `<img class="${c}" src="personagens/${a.id}/${n}.webp" alt="" draggable="false">` : '');
  const dentro = q.includes('base') ? img('base', 'base') + img('pisca', 'pisca') + img('fala', 'fala') + img('mao', 'mao')
    : a.retrato && LOCAL ? `<img class="base foto" src="/api/agentes/${a.id}/retrato?v=${a.retrato}" alt="">` : desenhado(a);
  return `<span class="boneco ${extra}" data-boneco="${a.id}" style="--cor:${cor(a)};--ritmo:-${sorte(a.id, 1) % 50 / 10}s">${dentro}</span>`;
}
export const rosto = (a) => `<span class="rosto" style="--cor:${cor(a)}">${boneco(a)}</span>`;

// Só mexe no que mudou: assim as animações não recomeçam a cada atualização.
export function trocar(el, html) { if (el && el.dadosHtml !== html) { el.dadosHtml = html; el.innerHTML = html; return true; } return false; }
export function trocarLista(el, itens, chave, html, classe = () => '') {
  const vivos = new Map([...el.children].map((c) => [c.dataset.k, c]));
  itens.forEach((x, i) => {
    const k = String(chave(x));
    let c = vivos.get(k);
    if (!c) { c = document.createElement('div'); c.dataset.k = k; }
    vivos.delete(k);
    if (c.className !== classe(x)) c.className = classe(x);
    trocar(c, html(x));
    if (el.children[i] !== c) el.insertBefore(c, el.children[i] ?? null);
  });
  for (const c of vivos.values()) c.remove();
}

// ---------- O estúdio onde a equipe anda ----------
export class Cena {
  constructor(el, gente, { aoTocar, pressa = 1 } = {}) {
    Object.assign(this, { el, gente, pressa, lugares: new Map() });
    el.classList.add('cena');
    el.style.setProperty('--n', gente.length);
    el.innerHTML = `<div class="chao"></div>${gente.map((a) => `<button class="ator" data-id="${a.id}" aria-label="${esc(`${a.nome}, ${a.cargo}`)}"><span class="balao" hidden></span>${boneco(a)}<span class="nome">${esc(a.nome)}</span></button>`).join('')}`;
    for (const b of $$('.ator', el)) b.onclick = () => aoTocar?.(b.dataset.id);
    const estreito = el.clientWidth < 600;
    this.fileiras = gente.length > 6 ? (estreito ? 4 : 3) : 2;
    this.colunas = Math.ceil((gente.length * (estreito ? 1.3 : 1.7)) / this.fileiras) + (gente.length > 6 ? 0 : 1);
    this.andar();
  }
  ator(id) { return $(`.ator[data-id="${CSS.escape(id)}"]`, this.el); }
  por(id, x, y, tempo = 0) {
    const b = this.ator(id);
    if (!b) return;
    b.style.transitionDuration = `${tempo}s`;
    b.style.left = `${x}%`; b.style.bottom = `${y}%`;
    b.style.zIndex = Math.round(100 - y);
    b.style.setProperty('--prof', (1.08 - y / 120).toFixed(3));
    b.classList.toggle('canto-e', x < 22); b.classList.toggle('canto-d', x > 78);
    b.classList.toggle('andando', tempo > 0);
    clearTimeout(b.relogio);
    if (tempo) b.relogio = setTimeout(() => b.classList.remove('andando'), tempo * 1000);
  }
  ponto(v) {
    const f = Math.floor(v / this.colunas);
    const c = v % this.colunas;
    return [9 + ((c + (f % 2 ? 0.55 : 0.1)) / this.colunas) * 90, 11 + f * (42 / this.fileiras)];
  }
  andar() {
    this.solta = true;
    const vagas = [...Array(this.fileiras * this.colunas).keys()].sort(() => Math.random() - 0.5);
    for (const a of this.gente) { const v = vagas.pop(); this.lugares.set(a.id, v); this.por(a.id, ...this.ponto(v)); }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const passo = () => {
      if (!this.el.isConnected || !this.solta) return;
      if (!document.hidden) {
        const ocupadas = new Set(this.lugares.values());
        const livres = [...Array(this.fileiras * this.colunas).keys()].filter((v) => !ocupadas.has(v));
        const a = this.gente[Math.floor(Math.random() * this.gente.length)];
        const novo = livres[Math.floor(Math.random() * livres.length)];
        if (novo !== undefined && !this.ator(a.id)?.classList.contains('andando')) {
          const [x0, y0] = this.ponto(this.lugares.get(a.id));
          const [x, y] = this.ponto(novo);
          this.lugares.set(a.id, novo);
          this.por(a.id, x, y, Math.max(0.9, Math.hypot(x - x0, (y - y0) * 1.5) / (13 * this.pressa)));
        }
      }
      setTimeout(passo, (900 + Math.random() * 1500) / this.pressa);
    };
    setTimeout(passo, 500);
  }
  // Quem foi escolhido vem para a frente; o resto dá um passo atrás.
  formar(ids) {
    this.solta = false;
    const resto = this.gente.filter((a) => !ids.includes(a.id));
    ids.forEach((id, i) => { this.por(id, ((i + 0.5) / ids.length) * (ids.length > 3 ? 92 : 70) + (ids.length > 3 ? 4 : 15), 4, 1.3); });
    resto.forEach((a, i) => this.por(a.id, 6 + ((i + 0.5) / resto.length) * 88, 36 + (i % 2) * 5, 1.1));
    for (const b of $$('.ator', this.el)) { b.classList.toggle('escolhido', ids.includes(b.dataset.id)); b.classList.toggle('fundo', !ids.includes(b.dataset.id)); }
  }
  dizer(id, texto) {
    const b = $('.balao', this.ator(id) ?? this.el);
    if (!b) return;
    if (b.textContent !== texto) b.textContent = texto;
    b.hidden = !texto;
  }
}

export function folha(html, aoFechar) {
  const d = $('#dialogo');
  d.onclose = null;
  if (d.open) d.close();
  d.innerHTML = `<div class="puxador"></div>${html}`;
  d.onclose = () => { d.onclose = null; aoFechar?.(); };
  d.onclick = (e) => { if (e.target === d) d.close(); };
  for (const b of $$('[data-fechar]', d)) b.onclick = () => d.close();
  d.showModal();
  return d;
}
export function confirmar(titulo, texto, acao, f, perigo = true) {
  const d = folha(`<h2>${esc(titulo)}</h2><p>${esc(texto)}</p><div class="pilha"><button class="botao cheio ${perigo ? 'perigo' : ''}" id="sim">${esc(acao)}</button><button class="botao" data-fechar autofocus>Cancelar</button></div>`);
  $('#sim', d).onclick = () => { d.close(); tentar(f)(); };
}

// ---------- Pedidos de autorização ----------
export const NOMES = { Read: 'Ler', Write: 'Criar arquivo', Edit: 'Editar', Bash: 'Rodar comando', PowerShell: 'Rodar comando', WebSearch: 'Pesquisar na web', WebFetch: 'Abrir página', Glob: 'Procurar arquivos', Grep: 'Procurar no texto', Skill: 'Usar skill', Task: 'Chamar agente', Agent: 'Chamar agente' };
const PERGUNTAS = { Bash: 'rodar este comando', PowerShell: 'rodar este comando', Write: 'criar ou substituir este arquivo', Edit: 'editar este arquivo', WebFetch: 'abrir esta página', WebSearch: 'pesquisar na web', Read: 'ler este arquivo', ExitPlanMode: 'seguir com este plano' };
function pedidoHtml(p, nome) {
  const e = p.entrada;
  if (p.ferramenta === 'AskUserQuestion' && Array.isArray(e.questions)) {
    return `<form class="pedido" data-id="${p.id}"><p class="rotulo">${esc(nome)} pergunta</p>${e.questions.map((q, i) => `<fieldset><legend>${esc(q.question)}</legend>
      ${(q.options ?? []).map((o) => `<label><input type="${q.multiSelect ? 'checkbox' : 'radio'}" name="q${i}" value="${esc(o.label)}"><span>${esc(o.label)}<small>${esc(o.description)}</small></span></label>`).join('')}
      <input name="o${i}" placeholder="Outra resposta" aria-label="Outra resposta"></fieldset>`).join('')}
      <div class="lado-a-lado"><button type="button" class="botao" data-nao>Pular</button><button class="botao cheio">Responder</button></div></form>`;
  }
  const detalhe = e.command ?? (e.plan ? e.plan : e.file_path ? `${e.file_path}\n\n${e.content ?? (e.new_string !== undefined ? `Sai:\n${e.old_string}\n\nEntra:\n${e.new_string}` : '')}`.trim() : e.url ?? e.query ?? JSON.stringify(e, null, 2));
  return `<form class="pedido" data-id="${p.id}"><strong>${esc(nome)} quer ${esc(PERGUNTAS[p.ferramenta] ?? `usar ${p.ferramenta}`)}</strong><pre>${esc(detalhe)}</pre>
    <div class="lado-a-lado"><button type="button" class="botao" data-nao>Não permitir</button><button class="botao cheio">Permitir</button></div></form>`;
}
export function mostrarPedidos(area, pedidos, nomeDe, responder) {
  // Só redesenha quando a lista muda, para não apagar o que a pessoa está marcando.
  if (!trocar(area, pedidos.map((p) => pedidoHtml(p, nomeDe(p))).join(''))) return;
  for (const f of $$('form', area)) {
    const p = pedidos.find((x) => x.id === f.dataset.id);
    f.onsubmit = (ev) => {
      ev.preventDefault();
      const d = new FormData(f);
      const respostas = Object.fromEntries((p.entrada.questions ?? []).map((q, i) => [q.question, d.get(`o${i}`)?.trim() || d.getAll(`q${i}`).join(', ')]));
      if (p.ferramenta === 'AskUserQuestion' && Object.values(respostas).some((r) => !r)) return avisar('Responda todas as perguntas.');
      f.inert = true;
      tentar(responder)(p, true, respostas);
    };
    $('[data-nao]', f).onclick = () => { f.inert = true; tentar(responder)(p, false); };
  }
}
