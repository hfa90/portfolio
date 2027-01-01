// Os professores que comentam as questões. Cada especialidade tem um; as modalidades (Educação Especial, prisional, mediado) usam o da mesma matéria.
// São personagens do Meus estudos, e a tela diz isso: não invente diploma, registro nem carreira para eles.
// Os comentários ficam em aulas/<código>.json e são escritos pelos agentes de .claude/agents, com ferramentas/professores.mjs. O site só lê.
// código: [nome, 'a' professora ou 'o' professor, matéria, frase dele, pele, cabelo, penteado (curto, longo, coque, crespo, careca), óculos, cor da roupa]
const EQUIPE = {
  at: ['Otávio', 'o', 'Administração e rotinas da secretaria', 'Processo organizado é meio caminho andado.', '#c98f66', '#2b2018', 'curto', 1, '#1f62c9'],
  me: ['Zuleica', 'a', 'Cozinha escolar e matérias do Merendeiro', 'Aprender é como cozinhar: um passo de cada vez.', '#8d5a3b', '#241a14', 'coque', 0, '#dc6a12'],
  pi: ['Marília', 'a', 'Anos iniciais e alfabetização', 'Criança aprende pensando. A gente também.', '#e3b48f', '#5b3420', 'longo', 0, '#0f7a4c'],
  pe: ['Benedito', 'o', 'Pedagogia e fundamentos da educação', 'Antes da resposta, a pergunta bem entendida.', '#7a4a30', '#8c8c8c', 'crespo', 1, '#8a2f8f'],
  leg: ['Sônia', 'a', 'Legislação', 'Na lei, uma palavra muda tudo.', '#d9a37c', '#7b7b80', 'curto', 1, '#c03a12'],
  inf: ['Kauê', 'o', 'Informática e tecnologia', 'Entendeu a lógica, não precisa decorar o menu.', '#b97b52', '#17120f', 'curto', 0, '#7a35c9'],
  dlp: ['Helena', 'a', 'Língua Portuguesa', 'A resposta está no texto. Vamos achá-la.', '#f0c8a8', '#3a2417', 'coque', 1, '#b81d4b'],
  dma: ['Dário', 'o', 'Matemática e raciocínio lógico', 'Conta difícil é conta fácil mal arrumada.', '#a86c46', '#1d1511', 'crespo', 1, '#1f62c9'],
  dci: ['Lívia', 'a', 'Ciências', 'Pergunte por quê até a resposta fazer sentido.', '#e8bd99', '#8a4a22', 'longo', 0, '#0f7a4c'],
  dge: ['Raimundo', 'o', 'Geografia e Amazonas', 'Todo lugar conta uma história no mapa.', '#9c6340', '#4a4a4a', 'curto', 0, '#0e7490'],
  dhi: ['Conceição', 'a', 'História', 'Data se esquece. Causa e consequência, não.', '#6f4329', '#1a1310', 'crespo', 1, '#a1500f'],
  din: ['Bianca', 'a', 'Língua Inglesa', 'Context first, grammar next.', '#edc3a2', '#a8672f', 'longo', 0, '#5a5480'],
  dbi: ['Tainá', 'a', 'Biologia', 'A vida tem lógica: siga o caminho dela.', '#b0744d', '#15100d', 'longo', 0, '#3f7d20'],
  dfi: ['Ícaro', 'o', 'Física', 'Desenhe a situação e a física aparece.', '#d49d76', '#2b2018', 'crespo', 1, '#2b4acb'],
  dqu: ['Marta', 'a', 'Química', 'Conte os átomos: eles nunca somem.', '#c68a62', '#5c1f1a', 'curto', 1, '#8a2f8f'],
  def: ['Jonas', 'o', 'Educação Física', 'Corpo em movimento também pensa.', '#83502f', '#17120f', 'careca', 0, '#c2410c'],
  dar: ['Aurora', 'a', 'Artes', 'Olhe de novo: a obra sempre diz mais.', '#f2cdb0', '#b0432a', 'crespo', 0, '#c0266b'],
  dfl: ['Anselmo', 'o', 'Filosofia', 'Desconfie da resposta que veio rápido demais.', '#e0ad86', '#d5d2cc', 'longo', 1, '#4b4453'],
  dso: ['Dandara', 'a', 'Sociologia', 'O que parece natural costuma ser social.', '#5f3823', '#120d0a', 'crespo', 0, '#92510a'],
  der: ['Samuel', 'o', 'Ensino Religioso', 'Conhecer para respeitar.', '#c08a63', '#3a2a20', 'curto', 1, '#6d5a12'],
  des: ['Pilar', 'a', 'Língua Espanhola', '¡Ojo! Parecido não é igual.', '#e6b592', '#1d1511', 'longo', 0, '#b42318'],
  dfr: ['Cecília', 'a', 'Língua Francesa', 'Petit à petit, a frase se monta.', '#f3d2b8', '#6b4226', 'curto', 0, '#1d4f91'],
  dja: ['Naomi', 'a', 'Língua Japonesa', 'Uma partícula certa resolve a frase.', '#f0cfae', '#14100e', 'curto', 1, '#a3173a'],
  esr: ['Clarice', 'a', 'Educação Especial', 'A barreira está no ambiente, não na pessoa.', '#d8a47d', '#4a2c1a', 'coque', 0, '#0f7a4c'],
  epa: ['Ruan', 'o', 'Apoio ao estudante', 'Apoiar é ajudar a fazer, não fazer no lugar.', '#a56a45', '#1c1410', 'curto', 0, '#c2410c'],
  eli: ['Iara', 'a', 'Libras', 'Libras se entende com os olhos.', '#9a6240', '#14100d', 'longo', 0, '#1f62c9'],
  eit: ['Murilo', 'o', 'Interpretação em Libras', 'Interprete o sentido, não a palavra.', '#e2b28d', '#33231a', 'curto', 1, '#8a2f8f'],
  abi: ['Estela', 'a', 'Biblioteconomia', 'Cada livro no lugar, cada leitor com o seu.', '#edc4a4', '#9a9aa0', 'coque', 1, '#a1500f'],
  anu: ['Flora', 'a', 'Nutrição', 'Nutriente bom é o que chega ao prato.', '#b67c55', '#3b2316', 'coque', 0, '#3f7d20'],
  aas: ['Graça', 'a', 'Serviço Social', 'Direito não é favor.', '#744527', '#2a1d15', 'crespo', 0, '#b81d4b'],
  aps: ['Renato', 'o', 'Psicologia', 'Olhe a relação, não só o aluno.', '#dca883', '#6a5a4c', 'curto', 1, '#5a5480'],
  aco: ['Nélio', 'o', 'Contabilidade', 'Se o débito achou o crédito, fechou.', '#cf9a73', '#8a8a8a', 'careca', 1, '#1f62c9'],
  aec: ['Rute', 'a', 'Engenharia Civil', 'Primeiro a base, depois o resto.', '#c48860', '#261a13', 'coque', 0, '#92510a'],
  ael: ['Edgar', 'o', 'Engenharia Elétrica', 'Siga a corrente e você acha a resposta.', '#8f5b3c', '#16110e', 'curto', 1, '#8f6a00'],
  aet: ['Lúcio', 'o', 'Estatística', 'Antes da fórmula, o que o dado quer dizer?', '#e5b894', '#402a1c', 'curto', 1, '#0e7490'],
};
// Quem comenta cada questão. Letras do código → professor; nas gerais e nas de provas reais, vale a matéria.
const LETRAP = { fp: 'pe', pg: 'pe', xp: 'pe', xm: 'pe', ai: 'pi', xe: 'esr', sr: 'esr', pa: 'epa', li: 'eli', it: 'eit', bb: 'abi', nu: 'anu', as: 'aas', ps: 'aps', co: 'aco', ec: 'aec', el: 'ael', et: 'aet', lp: 'dlp', ma: 'dma', ci: 'dci', ge: 'dge', hi: 'dhi', in: 'din', bi: 'dbi', fi: 'dfi', qu: 'dqu', ef: 'def', ar: 'dar', fl: 'dfl', so: 'dso', er: 'der', es: 'des', fr: 'dfr', ja: 'dja' };
const MATP = { pt: 'dlp', rl: 'dma', geo: 'dge', inf: 'inf', leg: 'leg', ped: 'pe', ce: 'at' };
const profDe = q => /^(k[a-z]+\d|sm18_)/.test(q.id) ? 'me' : LETRAP[/^([a-z]{2})\d+q\d+$/.exec(q.id)?.[1]] || MATP[q.m] || '';
// Marca da questão: se o enunciado ou uma alternativa mudar, o comentário antigo deixa de aparecer.
const marcaQ = q => { let h = 5381; for (const c of q.q + '|' + q.a.join('|') + '|' + (q.t || '')) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
const nomeProf = k => `Prof${EQUIPE[k][1] === 'a' ? 'a' : ''}. ${EQUIPE[k][0]}`;

// ───────── na tela ─────────
const aulasP = {}, buscaP = {};                             // código do professor → comentários já baixados
const aulaDe = q => { const a = aulasP[profDe(q)]?.[q.id]; return a && !q.ia && !q.rec && a.h === marcaQ(q) ? a : null; };
// O desenho do professor, no mesmo traço dos cargos.
function bonecoProf(k) {
  const [, g, , , p, c, j, o, r] = EQUIPE[k], t = '#1c1447', tras = { longo: `<path d="M22 46C18 16 34 8 50 8s32 8 28 38l4 30H18z" fill="${c}"/>`, coque: `<circle cx="50" cy="10" r="10" fill="${c}"/>`, crespo: `<path d="M50 4c20 0 34 14 32 34 0 12-6 18-10 20H28c-4-2-10-8-10-20C16 18 30 4 50 4z" fill="${c}"/>` }[j] || '';
  const frente = j === 'careca' ? '' : j === 'crespo' ? `<path d="M29 38c0-14 10-20 21-20s21 6 21 20c-8-8-34-8-42 0z" fill="${c}"/>` : `<path d="M28 42c-2-20 8-28 22-28s24 8 22 28c-4-10-12-14-20-14-10 0-20 2-24 14z" fill="${c}"/>`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${tras}<path d="M12 104c0-22 16-30 38-30s38 8 38 30z" fill="${r}"/><path d="M41 62h18v14c0 6-18 6-18 0z" fill="${p}"/><ellipse cx="50" cy="45" rx="21" ry="24" fill="${p}"/>${frente}<path d="M42 46h.1M58 46h.1" stroke="${t}" stroke-width="5" stroke-linecap="round"/>${o ? `<g fill="none" stroke="${t}" stroke-width="2.5"><circle cx="41.5" cy="46" r="7.5"/><circle cx="58.5" cy="46" r="7.5"/><path d="M49 46h2"/></g>` : ''}<path d="M43 57c4 4 10 4 14 0" fill="none" stroke="${t}" stroke-width="2.8" stroke-linecap="round"/>${g === 'o' && j === 'careca' ? `<path d="M31 52c2 20 36 20 38 0-2 8-8 9-19 9s-17-1-19-9z" fill="${c}"/>` : ''}</svg>`;
}
// A aula dentro do comentário. q.x continua como resumo: é o texto conferido com o gabarito.
function blocoProf(q, a) {
  const k = profDe(q);
  return `<section class="prof" style="--pc:${EQUIPE[k][8]}"><header><span class="pfoto">${bonecoProf(k)}</span><div><h4>${e(nomeProf(k))}</h4><p>${e(EQUIPE[k][2])}</p></div>${q.nv ? `<span class="nivel n${q.nv}">${['', 'Fácil', 'Média', 'Difícil'][q.nv]}</span>` : ''}</header>
<p class="pfala ler">${e(a.g)}</p><h5>Vamos resolver juntos</h5><ol class="ppassos ler">${a.p.map(x => `<li>${e(x)}</li>`).join('')}</ol><p class="presumo ler"><b>Em resumo:</b> ${e(q.x)}</p>
<div class="pdicas"><div class="pmac"><h5>Para lembrar na prova</h5><p>${e(a.m)}</p></div>${a.c ? `<div class="pcui"><h5>Cuidado com a pegadinha</h5><p>${e(a.c)}</p></div>` : ''}</div>
<p class="mut peq">${e(nomeProf(k))} é personagem do Meus estudos. Comentário escrito com inteligência artificial, a partir do gabarito e do resumo do assunto.</p></section>`;
}
// Baixa os comentários do professor quando uma questão dele aparece corrigida e troca no lugar.
function pintarAulas() {
  for (const n of document.querySelectorAll('.coment[data-aq]')) {
    const q = questao(n.dataset.aq), k = q && profDe(q); if (!k || !AULAS[k]) continue;
    if (aulasP[k]) { const aberto = n.contains(document.activeElement); if (!aberto && aulaDe(q)) n.outerHTML = coment(q, n.dataset.af === '1', n.dataset.ar === '' ? undefined : Number(n.dataset.ar)); else n.removeAttribute('data-aq'); continue; }
    buscaP[k] ||= fetch(`aulas/${k}.json?v=${AULAS[k][0]}`).then(x => x.ok ? x.json() : Promise.reject()).then(j => { aulasP[k] = j; pintarAulas(); }).catch(() => { delete buscaP[k]; });
  }
}
