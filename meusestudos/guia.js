// Dica de entrada e estudo guiado: um plano para o dia, feito com as provas, o tempo e as revisões da pessoa. O cronograma não muda, e quem escolhe o modo é ela.
const guiado = () => cfg().modo === 'guia';
const semProva = () => !provas().some(p => p.edital);
// Vídeo de apresentação. O YouTube só é chamado depois do toque em tocar.
const TOUR = { y: 'rIsyat3640M', t: 'Conheça o Meus estudos', dur: '4 minutos' };
const tourVisto = () => { try { return !!localStorage.getItem('me-tour'); } catch { return false; } };
const btTour = (cls = '') => `<button type="button" class="tour ${cls}" data-a="tour"><span class="tcapa"><img src="tour.webp" alt="" width="960" height="540"><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.2v13.6L19 12z"/></svg></i></span><span class="ttx"><b>${cls ? 'Primeira vez aqui?' : 'Veja como funciona'}</b><span>${cls ? `Conheça cada tela em ${TOUR.dur}` : `O guaraná mostra cada tela em ${TOUR.dur}`}</span></span></button>`;
const quadroYT = (y, t) => `<div class="tv"><iframe src="${YT}/embed/${y}?${new URLSearchParams({ autoplay: 1, rel: 0, playsinline: 1, hl: 'pt-BR', cc_lang_pref: 'pt' })}" title="${e(t)}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
const noYT = y => `<button class="b" data-a="fechar">Fechar</button><a class="b t" href="https://www.youtube.com/watch?v=${y}" target="_blank" rel="noopener noreferrer">Abrir no YouTube</a>`;
function dTour() {
  try { localStorage.setItem('me-tour', '1'); } catch {}
  const fora = trancado();
  abrir(`<div class="f dtour"><h2 id="dlg-t">${TOUR.t}</h2>${quadroYT(TOUR.y, TOUR.t)}
<div class="lb">${fora ? '<button class="b p" data-a="tourconta">Criar conta grátis</button>' : semProva() && temConteudo() && !escolhendo() ? '<button class="b p" data-a="completa">Fazer a primeira prova</button>' : ''}${noYT(TOUR.y)}</div></div>`);
}
// Vídeo que ensina a usar cada tela. Fica guardado como os outros vídeos, com o nome da tela no lugar da matéria, e vale para todos os cargos.
const ajudasV = () => Cont.filter(x => x.tipo === 'video' && x.dados.tela && yid(x.dados.y));
const ajudaDe = k => ajudasV().find(x => x.publicado && x.dados.tela === k);
const nomeTela = k => VIS[k] || k;
// Botão flutuante. Minimizado, vira uma aba na beirada: por escolha da pessoa, em todas as telas; ou sozinho, na tela cujo vídeo ela já abriu.
const LSJ = 'me-ajuda', ajPref = () => { try { const p = JSON.parse(localStorage.getItem(LSJ)); return { m: !!p?.m, v: Array.isArray(p?.v) ? p.v : [] }; } catch { return { m: false, v: [] }; } };
const ajGuarda = p => { try { localStorage.setItem(LSJ, JSON.stringify(p)); } catch { /* sem armazenamento */ } botaoAjuda(); };
const FRUTAPLAY = `<svg viewBox="-29 -38 58 66" aria-hidden="true"><g class="fr">${FOLHA}<circle r="25" fill="#dc2b2b"/><path fill="#b51c30" d="M17-18.3A25 25 0 1 1-20 15 27 27 0 0 0 17-18.3Z"/><g class="olho"><ellipse rx="17" ry="16" fill="#ffb81c"/><ellipse rx="14.6" ry="13.6" fill="#fff"/><circle r="10.4" fill="#1c1447"/><path d="M-3.4-5.6V5.6L6 0Z" fill="#fff" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></g></g></svg>`;
function botaoAjuda() {
  const b = $('#ajudaf'), c = document.body.classList, x = !c.contains('fora') && !c.contains('emescolha') && ajudaDe(vista); b.hidden = !x; c.toggle('comajuda', !!x); if (!x) { b.dataset.e = ''; return; }
  const p = ajPref(), mi = p.m || p.v.includes(vista), est = vista + (mi ? '-' : '+'); if (b.dataset.e === est) return; b.dataset.e = est; b.classList.toggle('min', mi); const n = e(nomeTela(vista));
  b.innerHTML = mi ? `<button type="button" data-a="ajvolta" aria-label="Mostrar a ajuda da tela ${n}" title="Mostrar a ajuda">${FRUTAPLAY}</button>` : `<button type="button" class="ver" data-a="comousar" aria-label="Como usar a tela ${n}, vídeo">${FRUTAPLAY}<span>Como usar</span></button><button type="button" class="dob" data-a="ajmin" aria-label="Minimizar a ajuda" title="Minimizar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>`;
}
function dAjuda(k) {
  const x = ajudaDe(k); if (!x) return; if (!navigator.onLine) return aviso('O vídeo precisa de internet.'); { const p = ajPref(); if (!p.v.includes(k)) ajGuarda({ ...p, v: [...p.v, k] }); }
  const t = 'Como usar: ' + nomeTela(k); abrir(`<div class="f dtour"><h2 id="dlg-t">${e(t)}</h2>${quadroYT(yid(x.dados.y), t)}<div class="lb">${noYT(yid(x.dados.y))}</div></div>`);
}
// Ao fechar, o vídeo sai da página e o som para.
document.querySelector('#dlg').addEventListener('close', () => { const d = document.querySelector('#dlg'); if (!d.open && d.querySelector('.dtour')) d.innerHTML = ''; });
const A_TOUR = { tour: () => dTour(), tourconta() { fechar(); A.conta('criar'); $('#ce')?.focus(); } };
function dDica() {
  abrir(`<div class="f dica1"><div class="ceu" data-marca>${cacho()}</div><h2 id="dlg-t">Que tal uma prova antes de estudar?</h2><p>É só uma dica. Faça o simulado completo do jeito que você está hoje, mesmo sem ter estudado. Errar faz parte: são as respostas que mostram por onde vale mais a pena começar.</p>${tourVisto() ? '' : btTour('fino')}
<ol><li><span><b>Faça a prova completa.</b> ${soma(Object.values(cfg().fmt), Number)} questões em até ${hm(cfg().tempo)}, e dá para pausar.</span></li>${temCorte() ? '<li><span><b>Abra a tela Chances.</b> Ela compara a sua nota com a de quem disputa a vaga.</span></li>' : '<li><span><b>Abra a tela Minha nota.</b> Ela mostra quanto falta para passar e explica por que este cargo ainda não tem a tela Chances.</span></li>'}<li><span><b>Escolha como estudar.</b> Pelo estudo guiado, montado com o seu resultado, ou pelo seu próprio cronograma.</span></li></ol>
<div class="lb"><button class="b p" data-a="completa">Fazer a prova agora</button><button class="b" data-a="fechar">Agora não</button></div></div>`);
}
// Aparece uma vez por conta, para quem ainda não fez nenhuma prova completa.
function dicaEntrada() {
  if (trancado() || escolhendo() || !temConteudo() || S.cfg.dica || S.run.exam || !semProva() || $('#dlg').open) return;
  salvar('cfg', 'dica', { ts: Date.now() }); dDica();
}

// Cada assunto: quanto a pessoa domina (respostas recentes pesam mais) e quantos pontos da prova ainda pode ganhar nele. O expoente desconta o que já está quase dominado, onde o ganho é menor.
function analise() {
  const ps = provas(), dom = dominioDe(ps), h = hoje(), r = {}, cont = {}, min = {}, ts = topicos();
  for (const p of ps) { const w = .5 ** (Math.max(0, entre(p.dt, h)) / 45); for (const i of p.qs) for (const t of questao(i)?.r || []) { const x = r[t] ||= { v: 0, ok: 0, pv: 0, pok: 0 }, ok = p.r[i] === 0; x.v++; x.ok += ok; x.pv += w; x.pok += w * ok; } }
  for (const t of ts) cont[t.m] = (cont[t.m] || 0) + 1;
  for (const l of registros()) if (l.tid) min[l.tid] = (min[l.tid] || 0) + l.min;
  return ts.map(t => { const x = r[t.id] || { v: 0, ok: 0, pv: 0, pok: 0 }, p = (x.pok + 3 * media(dom[t.m])) / (x.pv + 3); return { t, v: x.v, ok: x.ok, p, min: min[t.id] || 0, vale: EDITAL.fmt[t.m] * PESO[t.m] / cont[t.m] * (1 - p) ** 1.5 }; });
}
const jeito = x => !x.min && x.ok * 2 <= x.v ? 'novo' : x.v >= 3 && x.p < .5 ? 'volta' : 'questoes';
function montarGuia() {
  const h = hoje(), tot = Math.min(240, Math.max(50, cfg().meta * 60 / 6)), as = analise(), l = [];
  const rev = as.filter(x => { const r = proxRev(x.t); return r && r <= h; }).sort((a, b) => b.vale - a.vale)[0];
  if (rev) l.push({ k: 'rev', id: rev.t.id, min: 15 });
  const erros = caderno().length >= 3 ? { k: 'erros', min: 15 } : null, usadas = [];
  const livres = as.filter(x => !x.t.st), n = Math.max(1, Math.min(3, Math.round((tot - 15 * (!!rev + !!erros)) / 50)));
  for (let i = 0; i < n; i++) {
    const nota = x => x.vale * (x.t.d === h ? 1.15 : 1);      // no empate, prefere o assunto de hoje
    const resto = livres.filter(y => !l.some(z => z.id === y.t.id)), outra = resto.filter(y => i !== 1 || y.t.m !== usadas[0]);      // o segundo bloco é sempre de outra matéria
    const x = (outra.length ? outra : resto).sort((a, b) => nota(b) - nota(a))[0]; if (!x) break;
    usadas.push(x.t.m); l.push({ k: 'bloco', id: x.t.id, min: 50, c: jeito(x) });
    if (!i && erros) l.push(erros);
  }
  if (erros && !l.includes(erros)) l.push(erros);
  return { d: h, l };
}
function guia() { let g = S.cfg.guia; if (g?.d !== hoje() || !Array.isArray(g.l)) salvar('cfg', 'guia', g = montarGuia()); return g; }
function passoFeito(p) {
  const h = hoje(), t = p.id && topico(p.id), hj = provas().filter(x => x.dt === h);
  if (p.k === 'erros') return hj.some(x => x.tit === 'Caderno de erros') || !caderno().length;
  if (!t) return true;
  if (p.k === 'rev') return (t.rev || []).includes(h);
  return !!t.st || minDe(l => l.tid === p.id && l.dt === h) >= p.min * .6;
}
const JEITO = {
  novo: ['Comece pela teoria', 'Leia a apostila por uns 30 minutos e anote três ideias com as suas palavras. Depois responda às questões sem consultar.'],
  volta: ['Vale voltar à teoria', 'Releia a apostila procurando o que você errou. Em seguida, responda às questões sem consultar.'],
  questoes: ['Comece pelas questões', 'Responda primeiro, sem consultar. Abra a apostila só para entender o que errou.'],
};
function vGuia() {
  const g = guia(), as = Object.fromEntries(analise().map(x => [x.t.id, x])), ult = completas()[0], dias = ult ? entre(ult.dt, hoje()) : 0, l = g.l.filter(p => p.k === 'erros' || as[p.id]), feitos = l.filter(passoFeito).length;
  const passo = p => {
    const ok = passoFeito(p), x = as[p.id], m = x?.t.m, nq = x ? todas().filter(q => q.r.includes(p.id)).length : 0;
    const [tit, como] = p.k === 'rev' ? ['Revisão', 'Tente lembrar do assunto sem olhar nada. Só depois confira as anotações.'] : p.k === 'erros' ? ['Refaça o que errou', `${n1(caderno().length, 'questão espera', 'questões esperam')} no caderno de erros. Acerte duas vezes seguidas para tirar de lá.`] : JEITO[p.c] || JEITO.questoes;
    const pq = p.k !== 'bloco' ? '' : `${x.v ? `Você acertou ${x.ok} de ${x.v} aqui. ` : ''}${NOME(m)} vale ${EDITAL.fmt[m] * PESO[m]} dos ${totProva()} pontos${x.t.d === hoje() ? ', e este é o assunto de hoje no cronograma' : ''}.`;
    return `<li class="passog m-${m || 'sim'} ${ok ? 'ok' : ''}"><div class="lb">${m ? mat(m) : '<span class="mat">Caderno de erros</span>'}<span class="mut peq">${ok ? 'Feito' : hm(p.min)}</span></div>${x ? `<p class="as">${e(x.t.a)}</p>` : ''}${ok ? '' : `<p><b>${tit}.</b> ${como}</p>${pq ? `<p class="mut peq">${pq}</p>` : ''}<div class="lb">${p.k === 'erros' ? '<button class="b p" data-a="erros">Refazer erradas</button>' : p.k === 'rev' ? `<button class="b p" data-a="revisei" data-v="${e(p.id)}">Já revisei</button><button class="b" data-a="abrir" data-v="${e(p.id)}">Ver anotações</button>` : `<button class="b p" data-a="estudar" data-v="${e(p.id)}">Começar a estudar</button><button class="b" data-a="apostila" data-v="${e(p.id)}">Abrir apostila</button>${nq ? `<button class="b" data-a="praticar" data-v="${e(p.id)}">Praticar</button>` : ''}`}</div>`}</li>`;
  };
  return `${!ult ? `<div class="alerta calmo"><span><strong>O plano fica bem melhor com uma prova.</strong> Sem ela, só dá para usar o peso de cada matéria no edital.</span><button class="b p" data-a="completa">Fazer a prova completa</button></div>` : dias >= 14 ? `<div class="alerta calmo"><span><strong>Sua última prova completa foi há ${dias} dias.</strong> Uma nova mostra o que mudou e atualiza o plano.</span><button class="b p" data-a="completa">Fazer outra prova</button></div>` : ''}
${feitos === l.length ? '<p><strong>Plano de hoje cumprido.</strong> Descanse, ou peça um novo se ainda tiver fôlego.</p>' : ''}<ol class="planog">${l.map(passo).join('')}</ol><div class="lb"><button class="b" data-a="refazguia">Montar outro plano</button></div>
<details class="fontes"><summary>Como este plano é montado</summary><p>Cada assunto recebe uma estimativa de quantos pontos você ainda pode ganhar nele: o peso no edital vezes a parte que você ainda erra, com as respostas recentes valendo mais. O plano começa pelos que rendem mais, alterna matérias, traz de volta o que está na hora de revisar e usa questões sem consulta, porque lembrar fixa mais do que reler. O total de tempo vem da sua meta semanal. É uma sugestão: seu cronograma continua igual.</p></details>`;
}
const chaveModo = () => `<div class="seg" role="group" aria-label="Como você quer estudar">${[['', 'Meu cronograma'], ['guia', 'Estudo guiado']].map(([k, n]) => `<button data-a="modoestudo" data-v="${k}" aria-pressed="${guiado() === !!k}">${n}</button>`).join('')}</div>`;
const A_GUIA = {
  modoestudo(v) { setCfg({ modo: v }); desenhar(); },
  usarguia() { setCfg({ modo: 'guia' }); salvar('cfg', 'guia', montarGuia()); ir('hoje'); scrollTo(0, 0); $('#estudo')?.scrollIntoView({ block: 'start' }); },
  refazguia() { const antes = S.cfg.guia, ja = new Set((antes?.l || []).filter(p => p.k === 'bloco' && !passoFeito(p)).map(p => p.id)), g = montarGuia(), as = analise().filter(x => !x.t.st && !ja.has(x.t.id)).sort((a, b) => b.vale - a.vale);
    for (const p of g.l) if (p.k === 'bloco' && ja.has(p.id)) { const i = as.findIndex(x => x.t.m === topico(p.id)?.m && !g.l.some(z => z.id === x.t.id)); if (i >= 0) { const [x] = as.splice(i, 1); p.id = x.t.id; p.c = jeito(x); } }
    salvar('cfg', 'guia', g); desenhar(); aviso('Plano novo, com outros assuntos.', () => salvar('cfg', 'guia', antes)); },
};
