// Escolha do concurso. Datas, vagas e taxas conferidas nos editais guardados em editais/ (30/12/2026). Só entra aqui concurso com edital publicado.
const CONCURSOS = {
  'seduc-am': { uf: 'AM', estado: 'Amazonas', orgao: 'Seduc Amazonas', nome: 'Secretaria de Estado de Educação e Desporto Escolar', cargo: 'Assistente Técnico e outros cargos', nivel: 'Fundamental, médio e superior', banca: 'Cesgranrio', vagas: '6.608', extra: 'no Edital 01/2026', salario: 'até R$ 5.864,31', ini: '2026-12-29', fim: '2027-01-25', prova: '2027-03-21', edital: 'editais/seduc-am-2026.pdf', site: 'https://www.cesgranrio.org.br', conteudo: true, cor: ['#0f7a4c', '#ffc63a'] },
  'dpe-am': { uf: 'AM', estado: 'Amazonas', orgao: 'Defensoria do Amazonas', nome: 'Defensoria Pública do Estado do Amazonas', cargo: 'Assistente Técnico e Analista', nivel: 'Médio e superior', banca: 'FCC', vagas: '5', extra: 'mais cadastro de reserva', salario: 'R$ 4.713,02 a R$ 8.006,38', ini: '2026-11-30', fim: '2027-01-04', prova: '2027-03-07', edital: 'editais/dpe-am-2026.pdf', site: 'https://www.concursosfcc.com.br', cor: ['#1f62c9', '#d8e6ff'] },
  'crea-am': { uf: 'AM', estado: 'Amazonas', orgao: 'CREA Amazonas', nome: 'Conselho Regional de Engenharia e Agronomia do Amazonas', cargo: 'Técnico, Fiscalização, TI e Profissional do Sistema', nivel: 'Médio e superior', banca: 'Instituto Access', vagas: '19', extra: 'mais 499 no cadastro de reserva', salario: 'R$ 3.402,00 a R$ 9.726,00', ini: '2027-01-12', fim: '2027-02-18', prova: '2027-04-04', edital: 'editais/crea-am-2026.pdf', site: 'https://www.access.org.br', cor: ['#8a3a12', '#ffe0cc'] },
  'unificado-ma': { uf: 'MA', estado: 'Maranhão', orgao: 'Unificado do Maranhão', nome: 'Governo do Maranhão, cinco órgãos em uma prova', cargo: 'Professor, Assistente Técnico e outros cargos', nivel: 'Médio, técnico e superior', banca: 'FCC', vagas: '2.317', extra: 'em cinco órgãos', salario: 'R$ 1.631,76 a R$ 14.950,78', ini: '2026-12-14', fim: '2027-01-29', prova: '2027-04-04', edital: 'editais/unificado-ma-2026.pdf', site: 'https://www.concursosfcc.com.br', cor: ['#b81d4b', '#ffdfe8'] },
  'pp-pe': { uf: 'PE', estado: 'Pernambuco', orgao: 'Polícia Penal de Pernambuco', nome: 'Secretaria de Administração Penitenciária', cargo: 'Policial Penal', nivel: 'Superior', banca: 'Cebraspe', vagas: '700', extra: 'para início imediato', salario: 'R$ 5.667,92', ini: '2026-11-12', fim: '2027-01-04', prova: '2027-03-21', edital: 'editais/policia-penal-pe-2026.pdf', site: 'https://www.cebraspe.org.br/concursos', cor: ['#1c3f8f', '#ffe08a'] },
  'cdhu-sp': { uf: 'SP', estado: 'São Paulo', orgao: 'CDHU São Paulo', nome: 'Companhia de Desenvolvimento Habitacional e Urbano', cargo: '17 cargos', nivel: 'Médio e superior', banca: 'Vunesp', vagas: '100', extra: 'em 17 cargos', salario: 'até R$ 16.388,66', ini: '2027-01-11', fim: '2027-02-18', prova: '2027-04-11', edital: 'editais/cdhu-sp-2026.pdf', site: 'https://www.vunesp.com.br', cor: ['#3a3a44', '#ffd9d9'] },
};
// Cargos do Edital 01/2026 da Seduc/AM. Escolaridade: Anexo II. Remuneração inicial: item 2.3. Provas: itens 3.2 e 10.1.
// Professor de disciplina e Apoio de nível superior entram por conteudo/provas.js.
const CARGOS = {
  'seduc-am': {
    at: { n: 'Assistente Técnico', faz: 'Cuida de documentos, atende o público e apoia a escola e a secretaria.', esc: 'Ensino médio', mais: 'e noções de informática', sal: 'R$ 2.512,38', h: '30 horas por semana', prova: '40 questões, à tarde', pronto: true, d: 'papel', c: '#1f62c9' },
    me: { n: 'Merendeiro', faz: 'Prepara e serve a merenda e cuida da cozinha da escola.', esc: 'Fundamental incompleto', mais: 'a partir do 2º ano, e noções de cozinha', sal: 'R$ 2.153,45', h: '30 horas por semana', prova: '40 questões, à tarde, e prova prática', pronto: true, d: 'panela', c: '#dc6a12' },
    pi: { n: 'Professor dos anos iniciais', faz: 'Alfabetiza e dá aulas de todas as áreas, do 1º ao 5º ano.', esc: 'Ensino superior', mais: 'em Pedagogia ou Normal Superior', sal: 'R$ 2.932,18 ou R$ 5.864,31', h: '20 ou 40 horas por semana', prova: '50 questões e redação, de manhã', pronto: true, d: 'quadro', c: '#0f7a4c' },
    pe: { n: 'Pedagogo', faz: 'Orienta professores, alunos e famílias.', esc: 'Ensino superior', mais: 'em Pedagogia', sal: 'R$ 2.932,18 ou R$ 5.864,31', h: '20 ou 40 horas por semana', prova: '50 questões e redação, de manhã', pronto: true, d: 'conversa', c: '#8a2f8f' },
  },
};
const DESC = {
  papel: '<rect x="26" y="14" width="46" height="62" rx="6" fill="#fff"/><path d="M36 30h26M36 41h26M36 52h16" stroke="#1c1447" stroke-width="4"/><rect x="58" y="46" width="44" height="32" rx="5" fill="#1c1447"/><rect x="63" y="51" width="34" height="20" rx="2" fill="#ffc63a"/><path d="M52 82h56" stroke="#fff" stroke-width="6"/>',
  panela: '<path d="M44 26c-5-6 5-9 0-16M60 26c-5-6 5-9 0-16M76 26c-5-6 5-9 0-16" stroke="#fff" stroke-width="4" fill="none"/><path d="M28 40h64v28a14 14 0 0 1-14 14H42a14 14 0 0 1-14-14z" fill="#1c1447"/><rect x="22" y="33" width="76" height="9" rx="4.500" fill="#ffc63a"/><path d="M28 52H16M92 52h12" stroke="#1c1447" stroke-width="7"/>',
  quadro: '<rect x="18" y="12" width="84" height="54" rx="6" fill="#1c1447"/><path d="M30 30h26M30 42h16" stroke="#fff" stroke-width="4"/><path d="M64 48l10-20 10 20M68 41h12" stroke="#ffc63a" stroke-width="4" fill="none"/><path d="M40 66l-8 18M80 66l8 18" stroke="#fff" stroke-width="6"/>',
  conversa: '<path d="M18 16h52a7 7 0 0 1 7 7v24a7 7 0 0 1-7 7H40L26 66V54h-8a7 7 0 0 1-7-7V23a7 7 0 0 1 7-7z" fill="#fff"/><path d="M25 30h38M25 41h24" stroke="#1c1447" stroke-width="4"/><path d="M60 46h42a7 7 0 0 1 7 7v17a7 7 0 0 1-7 7h-6v11L83 77H60a7 7 0 0 1-7-7V53a7 7 0 0 1 7-7z" fill="#ffc63a"/><path d="M70 62h.1M81 62h.1M92 62h.1" stroke="#1c1447" stroke-width="6"/>',
  livro: '<path d="M60 24C50 14 34 13 16 15v54c18-2 34-1 44 9 10-10 26-11 44-9V15c-18-2-34-1-44 9z" fill="#fff"/><path d="M60 24v54M28 31c8 0 14 1 20 4M28 44c8 0 14 1 20 4M92 31c-8 0-14 1-20 4M92 44c-8 0-14 1-20 4" stroke="#1c1447" stroke-width="4"/><path d="M82 10v17l6-5 6 5V10z" fill="#ffc63a"/>',
  maleta: '<path d="M46 28v-9a6 6 0 0 1 6-6h16a6 6 0 0 1 6 6v9" stroke="#fff" stroke-width="6" fill="none"/><rect x="18" y="28" width="84" height="52" rx="9" fill="#1c1447"/><path d="M18 50h84" stroke="#fff" stroke-width="4"/><rect x="50" y="43" width="20" height="15" rx="4" fill="#ffc63a"/>',
};
const NOMEUF = { AC: 'Acre', AL: 'Alagoas', AM: 'Amazonas', AP: 'Amapá', BA: 'Bahia', CE: 'Ceará', DF: 'Distrito Federal', ES: 'Espírito Santo', GO: 'Goiás', MA: 'Maranhão', MG: 'Minas Gerais', MS: 'Mato Grosso do Sul', MT: 'Mato Grosso', PA: 'Pará', PB: 'Paraíba', PE: 'Pernambuco', PI: 'Piauí', PR: 'Paraná', RJ: 'Rio de Janeiro', RN: 'Rio Grande do Norte', RO: 'Rondônia', RR: 'Roraima', RS: 'Rio Grande do Sul', SC: 'Santa Catarina', SE: 'Sergipe', SP: 'São Paulo', TO: 'Tocantins' };
const corSegura = c => /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#1c1447';
const linkSeguro = u => /^(https:\/\/|editais\/[\w-]+\.pdf$)/i.test(u || '') ? u : '';
const concurso = () => CONCURSOS[S.cfg.concurso?.id] || null;
// Quem escolheu a Seduc antes de existir esta etapa já estudava para Assistente Técnico.
const cargosDe = id => CARGOS[id] || null, cargoAtual = () => { const l = cargosDe(S.cfg.concurso?.id); if (!l) return null; const k = l[S.cfg.concurso.cargo] ? S.cfg.concurso.cargo : 'at'; return { ...l[k], id: k }; };
const temConteudo = () => !concurso() || (!!concurso().conteudo && (!cargoAtual() || !!cargoAtual().pronto));
function situacao(c, h = hoje()) {
  if (h > c.prova) return ['fim', 'Prova já realizada', 3];
  if (h < c.ini) return ['breve', `Inscrições a partir de ${curta(c.ini)}`, 1];
  if (h > c.fim) return ['fechada', 'Inscrições encerradas', 2];
  const d = entre(h, c.fim); return ['aberta', !d ? 'Último dia de inscrição' : d <= 7 ? `Inscrições abertas, ${d === 1 ? 'falta 1 dia' : `faltam ${d} dias`}` : `Inscrições abertas até ${curta(c.fim)}`, 0];
}
// Primeiro o que já tem material pronto, depois os abertos, os que vão abrir e o resto.
const listaConcursos = () => Object.entries(CONCURSOS).filter(([, c]) => UFS[c.uf]).map(([id, c]) => ({ ...c, id, s: situacao(c) })).sort((a, b) => a.s[2] - b.s[2] || !!b.conteudo - !!a.conteudo || (a.prova < b.prova ? -1 : 1));
const contorno = {};
// Desenho do estado sozinho, ampliado e centralizado, a partir do contorno no mapa do Brasil.
function estadoSvg(uf, cls = '') {
  if (!contorno[uf]) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', UFS[uf]); s.style.cssText = 'position:absolute;width:1px;height:1px;opacity:0'; s.append(p); document.body.append(s); const b = p.getBBox(); s.remove(); if (!b.width) return ''; contorno[uf] = [b.x - 8, b.y - 8, b.width + 16, b.height + 16].map(n => n.toFixed(1)).join(' '); }
  return `<svg class="uf ${cls}" viewBox="${contorno[uf]}" aria-hidden="true"><path d="${UFS[uf]}"/></svg>`;
}
// Só dá para escolher o que já tem material: concurso com `conteudo: true` e cargo com `pronto: true`. O resto aparece desativado.
const concAtivo = id => !!CONCURSOS[id]?.conteudo, cargoAtivo = (id, k) => !!cargosDe(id)?.[k]?.pronto;
const escolhaVale = () => concAtivo(S.cfg.concurso?.id) && temConteudo();
const escolhendo = () => !trancado() && NUVEM && (!!ui.escolher || (!livre && !escolhaVale()));
const passosEsc = (n, x) => `<ol class="passosesc" aria-label="Etapas">${['Concurso', 'Cargo', ...(x ? [x] : [])].map((t, i) => `<li class="${i + 1 < n ? 'foi' : i + 1 === n ? 'at' : ''}" ${i + 1 === n ? 'aria-current="step"' : ''}><b>${i + 1}</b>${t}</li>`).join('')}</ol>`;
const desCargo = (x, sel) => `<div class="cgd"><svg viewBox="0 0 120 92" preserveAspectRatio="xMinYMid" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round" fill="none">${DESC[x.d]}</svg>${sel ? `<span class="cgs">${sel}</span>` : ''}</div>`;
// Segunda etapa: o cargo. Um cartão por cargo, com o que faz, quem pode fazer, quanto ganha e se o material está pronto.
function vCargos() {
  if (ui.cgrupo && GRUPOS[ui.cgrupo]) return vProvas();
  const id = ui.cargode, c = CONCURSOS[id], tudo = Object.entries(cargosDe(id)), l = tudo.filter(([, x]) => !x.g), at = S.cfg.concurso?.id === id && cargoAtual()?.id;
  return `<div class="esc" style="--c1:${corSegura(c.cor?.[0])};--c2:${corSegura(c.cor?.[1])}">
<header><div class="lgp" data-marca>${marcaSvg()}<b>Meus estudos</b></div><button class="b" data-a="voltarcargo">Voltar aos concursos</button></header>
<section class="esc-tit">${passosEsc(2)}<h1 id="crg-t" tabindex="-1">Qual cargo você quer?</h1><p>${e(c.orgao)}. Se você trocar de cargo, o que já estudou fica guardado.</p></section>
<div class="cargos">${l.map(([k, x]) => `<article class="cargo ${x.pronto ? 'pronto' : 'inativo'}" style="--cc:${x.c}">${desCargo(x, x.pronto ? 'Pronto para estudar' : 'Em breve')}
<h2>${e(x.n)}</h2><p>${e(x.faz)}</p><dl><div><dt>Precisa ter</dt><dd>${e(x.esc)} <span class="mut">${e(x.mais)}</span></dd></div><div><dt>Salário inicial</dt><dd>${e(x.sal)}</dd></div><div><dt>Trabalho</dt><dd>${e(x.h)}</dd></div><div><dt>Prova</dt><dd>${e(x.prova)}</dd></div></dl>
${x.pronto ? `<p class="cgt">Cronograma, ${quantasQ(k)} questões, apostilas e simulados${k === 'me' ? ', com guia da prova prática. Ainda sem a tela Chances: você acompanha a sua nota' : PACOTES[k]?.redacao ? ', com oficina de redação. Ainda sem a tela Chances: você acompanha a sua nota' : ''}.</p><button class="b p" data-a="usarcargo" data-v="${k}">${at === k ? 'Continuar neste cargo' : 'Estudar para este cargo'}</button>` : '<button class="b" disabled>Ainda não disponível</button>'}</article>`).join('')}
${Object.entries(GRUPOS).map(([g, x]) => { const ps = tudo.filter(([, y]) => y.g === g), ok = ps.filter(([, y]) => y.pronto), ds = [...new Set(ps.map(([, y]) => y.disc))], y = ps[0]?.[1]; if (!y) return ''; return `<article class="cargo ${ok.length ? 'pronto' : 'inativo'}" style="--cc:${x.c}">${desCargo(x, ok.length ? 'Pronto para estudar' : 'Em breve')}
<h2>${x.n}</h2><p>${x.faz}</p><dl><div><dt>${g === 'pr' ? 'Disciplinas e funções' : 'Profissões'}</dt><dd>${ds.length} <span class="mut">${ds.slice(0, 3).join(', ')} e outras</span></dd></div><div><dt>Salário inicial</dt><dd>${e(y.sal)}</dd></div><div><dt>Trabalho</dt><dd>${e(y.h)}</dd></div><div><dt>Prova</dt><dd>${e(y.prova)}</dd></div></dl>
${ok.length ? `<p class="cgt">Cada prova tem o seu próprio cronograma, questões e apostilas, com oficina de redação.</p><button class="b p" data-a="vergrupo" data-v="${g}">${ok.some(([k]) => k === at) ? 'Ver a minha ou trocar' : x.bt}</button>` : '<button class="b" disabled>Ainda não disponível</button>'}</article>`; }).join('')}</div>
<p class="esc-pe">São ${e(c.vagas)} vagas, somando todos os cargos. Escolaridade, salário e formato da prova conferidos no Edital 01/2026 em 30 de dezembro de 2026.</p></div>`;
}
// Terceira etapa, para Professor e Apoio: a disciplina ou a profissão. Um cartão por prova; a modalidade muda a lista.
function vProvas() {
  const id = ui.cargode, c = CONCURSOS[id], g = ui.cgrupo, x = GRUPOS[g], tudo = Object.entries(cargosDe(id)).filter(([, y]) => y.g === g), at = S.cfg.concurso?.id === id && cargoAtual()?.id, mods = Object.keys(MODOS).filter(m => tudo.some(([, y]) => y.modo === m)), m = mods.includes(ui.cmodo) ? ui.cmodo : mods.includes(cargosDe(id)[at]?.modo) && cargosDe(id)[at].g === g ? cargosDe(id)[at].modo : '';
  const l = tudo.filter(([, y]) => y.modo === m).sort((a, b) => a[1].disc.localeCompare(b[1].disc, 'pt'));
  return `<div class="esc provas" style="--c1:${x.c};--c2:${corSegura(c.cor?.[1])}">
<header><div class="lgp" data-marca>${marcaSvg()}<b>Meus estudos</b></div><button class="b" data-a="voltargrupo">Voltar aos cargos</button></header>
<section class="esc-tit">${passosEsc(3, g === 'pr' ? 'Disciplina' : 'Profissão')}<h1 id="crg-t" tabindex="-1">${x.tit}</h1><p>${g === 'pr' ? 'Os Conhecimentos Específicos mudam de uma prova para outra. Escolha a mesma opção da sua inscrição.' : 'Os Conhecimentos Específicos são os da sua profissão e valem 60 dos 80 pontos.'}</p></section>
${mods.length > 1 ? `<div class="modosp" role="group" aria-label="Modalidade de ensino">${mods.map(k => `<button data-a="modoprova" data-v="${k}" aria-pressed="${k === m}"><b>${MODOS[k][0]}</b><span>${MODOS[k][1]}</span></button>`).join('')}</div>` : ''}
${m === 'm' ? '<p class="alerta calmo">No ensino mediado, você escolhe na inscrição a disciplina da sua graduação. Se ela não estiver na lista, a sua prova é a dos anos iniciais.</p>' : ''}
<div class="provasl">${l.map(([k, y]) => `<button class="prova1 ${y.pronto ? '' : 'inativo'} ${at === k ? 'at' : ''}" style="--cc:${y.c}" ${y.pronto ? `data-a="usarcargo" data-v="${k}"` : 'disabled'}><svg viewBox="0 0 120 92" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round" fill="none">${DESC[y.d]}</svg><span><b>${e(y.disc)}</b>${y.pronto ? `<span>${n1(INDICE[k]?.a || 0, 'assunto', 'assuntos')}, ${quantasQ(k)} questões</span>` : '<span>Em breve</span>'}<small>${e(y.mais.replace(/^em (?=Licenciatura)/, ""))}</small>${at === k ? '<em>Você está nesta</em>' : ''}</span></button>`).join('')}</div>
<p class="esc-pe">${g === 'pr' ? 'Salário inicial de R$ 2.932,18 por 20 horas ou R$ 5.864,31 por 40 horas. Nem toda disciplina tem vaga de 40 horas, nem em todo município' : 'Salário inicial de R$ 4.398,30 por 30 horas semanais. As vagas mudam conforme o município'}: confira o Anexo I do edital. Requisitos conferidos no Anexo II.</p></div>`;
}
function vEscolha() {
  if (ui.cargode && cargosDe(ui.cargode) && CONCURSOS[ui.cargode]) return vCargos();
  const l = listaConcursos(), vivos = l.filter(x => x.conteudo), c = vivos.find(x => x.id === ui.cid) || vivos.find(x => x.id === S.cfg.concurso?.id) || vivos[0] || l[0], h = hoje(), dias = entre(h, c.prova), ufs = new Set(vivos.map(x => x.uf)), vem = new Set(l.map(x => x.uf));
  const vale = { aberta: 'Abertos agora', breve: 'Abrem em 2027', fechada: 'Aguardando a prova', fim: 'Encerrados' };
  return `<div class="esc" style="--c1:${corSegura(c.cor?.[0])};--c2:${corSegura(c.cor?.[1])}">
<header><div class="lgp" data-marca>${marcaSvg()}<b>Meus estudos</b></div>${escolhaVale() ? '<button class="b" data-a="voltarconc">Voltar aos estudos</button>' : '<button class="b t" data-a="sair">Sair</button>'}</header>
<div class="esc-corpo"><div class="esc-esq"><section class="esc-tit">${passosEsc(1)}<h1>Para qual concurso você vai estudar?</h1><p>Por enquanto, só o da Seduc Amazonas está pronto para estudar. Os outros aparecem apagados e chegam depois.</p></section><div class="esc-mapa"><svg viewBox="0 0 895 905" role="group" aria-label="Mapa do Brasil com os concursos">${Object.keys(UFS).map(u => { const tem = ufs.has(u); return `<path d="${UFS[u]}" class="${tem ? 'tem' : vem.has(u) ? 'vem' : ''} ${u === c.uf ? 'at' : ''}" ${tem ? `data-a="verestado" data-v="${u}" role="button" tabindex="0" aria-label="${NOMEUF[u]}: ${n1(vivos.filter(x => x.uf === u).length, 'concurso', 'concursos')}"` : ''}><title>${NOMEUF[u]}${!tem && vem.has(u) ? ', em breve' : ''}</title></path>`; }).join('')}</svg></div></div>
<article class="esc-ficha" aria-live="polite"><div class="esc-uf">${estadoSvg(c.uf)}<div><span>Estado</span><strong>${e(c.estado || NOMEUF[c.uf])}</strong></div></div>
<div class="esc-sel ${c.s[0]}"><i aria-hidden="true"></i>${c.s[1]}</div><h2 id="esc-n" tabindex="-1">${e(c.orgao)}</h2><p>${e(c.nome)}</p>
<dl><div><dt>Cargos</dt><dd>${e(c.cargo)}</dd></div><div><dt>Escolaridade</dt><dd>${e(c.nivel)}</dd></div><div><dt>Vagas</dt><dd>${e(c.vagas)} ${e(c.extra || '')}</dd></div><div><dt>Salário</dt><dd>${e(c.salario)}</dd></div><div><dt>Banca</dt><dd>${e(c.banca)}</dd></div><div><dt>Prova</dt><dd>${longa(c.prova)} de ${c.prova.slice(0, 4)}${dias > 0 ? `, em ${n1(dias, 'dia', 'dias')}` : ''}</dd></div></dl>
<p class="esc-pront">${c.conteudo ? `<strong>Pronto para estudar:</strong> cronograma, questões, apostilas e simulados para ${prontosTxt(c.id)}.` : '<strong>Material de estudo em preparação.</strong> Por enquanto, a tela deste concurso reúne o edital, as datas e a inscrição.'}</p>
<div class="lb"><button class="b p" data-a="usarconc" data-v="${e(c.id)}">${cargosDe(c.id) ? 'Escolher meu cargo' : c.conteudo ? 'Estudar para este concurso' : 'Acompanhar este concurso'}</button>${linkSeguro(c.edital) ? `<a class="b" href="${e(linkSeguro(c.edital))}" download target="_blank" rel="noopener">Baixar edital</a>` : ''}</div></article></div>
${Object.entries(vale).map(([k, n]) => { const g = l.filter(x => x.s[0] === k); return g.length ? `<section class="esc-lista"><h2>${n}</h2><div>${g.map(x => `<button class="esc-item ${x.id === c.id ? 'at' : ''} ${x.conteudo ? '' : 'inativo'}" ${x.conteudo ? `data-a="verconc" data-v="${e(x.id)}" aria-pressed="${x.id === c.id}"` : 'disabled'} style="--c1:${corSegura(x.cor?.[0])};--c2:${corSegura(x.cor?.[1])}">${estadoSvg(x.uf)}<span><b>${e(x.orgao)}</b><span>${e(x.estado || NOMEUF[x.uf])}</span><small>${x.s[1]}</small>${x.conteudo ? '' : '<em>Em breve</em>'}</span></button>`).join('')}</div></section>` : ''; }).join('')}
<p class="esc-pe">Informações conferidas nos editais em 30 de dezembro de 2026. Editais podem ser retificados: antes de se inscrever, confira no site da banca. Contorno dos estados: IBGE.</p></div>`;
}
// Tela principal de um concurso que ainda não tem material: o que fazer agora, com as datas do edital.
function vConcurso() {
  const cg = cargoAtual(), c = { ...concurso(), id: S.cfg.concurso.id, ...(cg && { cargo: cg.n, nivel: cg.esc + ' ' + cg.mais, salario: cg.sal, extra: 'somando todos os cargos' }) }, h = hoje(), s = situacao(c), d = entre(h, c.prova);
  const passos = [[c.ini, 'Abertura das inscrições'], [c.fim, 'Último dia de inscrição'], [c.prova, 'Prova']];
  return `<div class="concpg" style="--c1:${corSegura(c.cor?.[0])};--c2:${corSegura(c.cor?.[1])}"><header>${estadoSvg(c.uf, 'fundo')}<div><p>${e(c.estado || NOMEUF[c.uf])}</p><h1>${e(c.orgao)}</h1>${cg ? `<p class="grande"><b>${e(cg.n)}</b></p>` : ''}<p class="grande">${d > 0 ? `${d === 1 ? 'Falta' : 'Faltam'} <b>${n1(d, 'dia', 'dias')}</b> para a prova.` : d ? 'A prova já foi realizada.' : 'A prova é hoje.'}</p>
<div class="lb">${linkSeguro(c.edital) ? `<a class="b p" href="${e(linkSeguro(c.edital))}" download target="_blank" rel="noopener">Baixar edital</a>` : ''}${linkSeguro(c.site) ? `<a class="b" href="${e(linkSeguro(c.site))}" target="_blank" rel="noopener noreferrer">${s[0] === 'aberta' ? 'Fazer inscrição no site da banca' : 'Abrir o site da banca'}</a>` : ''}<button class="b" data-a="trocarconc">Trocar concurso ou cargo</button></div></div></header>
<div class="pg"><section class="sec"><h2>Datas do edital</h2><ol class="marcos">${passos.map(([q, t]) => `<li class="${q < h ? 'foi' : ''}"><b>${longa(q)} de ${q.slice(0, 4)}</b><span>${t}</span><small>${q < h ? 'Já passou' : q === h ? 'É hoje' : `Em ${n1(entre(h, q), 'dia', 'dias')}`}</small></li>`).join('')}</ol></section>
<section class="sec"><h2>Sobre a vaga</h2><dl class="disputa">${[[cg ? 'Cargo' : 'Cargos', c.cargo], ['Escolaridade', c.nivel], ...(cg ? [['Trabalho', cg.h], ['Prova', cg.prova]] : []), ['Vagas', c.vagas + ' ' + (c.extra || '')], ['Salário', c.salario], ['Banca', c.banca]].map(([a, b]) => `<div><dt>${a}</dt><dd>${e(b)}</dd></div>`).join('')}</dl></section>
<div class="alerta calmo"><span><strong>O material ${cg ? `de ${e(cg.n)}` : 'deste concurso'} ainda está em preparação.</strong> Seu interesse já ficou registrado. ${cg ? 'Enquanto isso, você pode usar o de Assistente Técnico: Português, Geo-história do Amazonas, Informática e Legislação também caem na sua prova, com conteúdo parecido, mas não igual.' : 'Enquanto isso, você pode estudar com o material da Seduc Amazonas, que tem Português, Lógica e Informática.'}</span><button class="b" data-a="usarat">Usar o de Assistente Técnico</button></div></div></div>`;
}
const A_CONC = {
  verconc(id) { if (!concAtivo(id)) return; ui.cid = id; desenhar(); if (innerWidth < 900) $('.esc-ficha')?.scrollIntoView({ block: 'start', behavior: CALMO.matches ? 'auto' : 'smooth' }); $('#esc-n')?.focus({ preventScroll: true }); },
  verestado(uf) { const l = listaConcursos().filter(c => c.conteudo && c.uf === uf), i = l.findIndex(c => c.id === ui.cid); if (l.length) A.verconc(l[(i + 1) % l.length].id); },
  usarconc(id) { if (!concAtivo(id)) return; if (cargosDe(id)) { ui.cargode = id; ui.cgrupo = ''; ui.escolher = true; desenhar(); scrollTo(0, 0); return void $('#crg-t')?.focus({ preventScroll: true }); } A.fixarconc(id); },
  usarcargo(k) { const id = ui.cargode; if (cargoAtivo(id, k)) A.fixarconc(id, k); },
  usarat() { A.fixarconc('seduc-am', 'at'); },
  vergrupo(g) { if (!GRUPOS[g]) return; ui.cgrupo = g; ui.cmodo = undefined; desenhar(); scrollTo(0, 0); $('#crg-t')?.focus({ preventScroll: true }); },
  voltargrupo() { ui.cgrupo = ''; desenhar(); scrollTo(0, 0); },
  modoprova(m) { ui.cmodo = m; desenhar(); $(`.modosp [data-v="${m}"]`)?.focus({ preventScroll: true }); },
  voltarcargo() { ui.cargode = ui.cgrupo = ''; desenhar(); scrollTo(0, 0); },
  fixarconc(id, cargo) { pausarTudo(); salvar('cfg', 'concurso', { id, ...(cargo && { cargo }), ts: Date.now() }); registrarLog('concurso', { id, ...(cargo && { cargo }) }); ui.escolher = false; ui.cid = null; ui.cargode = ui.cgrupo = ''; ir('hoje'); scrollTo(0, 0); if (temConteudo()) dicaEntrada(); },
  trocarconc() { ui.escolher = true; ui.cargode = ui.cgrupo = ''; fechar(); desenhar(); scrollTo(0, 0); }, voltarconc() { ui.escolher = false; ui.cargode = ''; desenhar(); scrollTo(0, 0); },
};
document.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches?.('path[data-a]')) { ev.preventDefault(); A[ev.target.dataset.a](ev.target.dataset.v); } });
