// Escolha do concurso. Datas, vagas e taxas conferidas nos editais guardados em editais/ (30/12/2026). Só entra aqui concurso com edital publicado.
const CONCURSOS = {
  'seduc-am': { uf: 'AM', estado: 'Amazonas', orgao: 'Seduc Amazonas', nome: 'Secretaria de Estado de Educação e Desporto Escolar', cargo: 'Assistente Técnico e outros cargos', nivel: 'Fundamental, médio e superior', banca: 'Cesgranrio', vagas: '6.608', extra: 'no Edital 01/2026', salario: 'até R$ 5.864,31', ini: '2026-12-29', fim: '2027-01-25', prova: '2027-03-21', edital: 'editais/seduc-am-2026.pdf', site: 'https://www.cesgranrio.org.br', conteudo: true, cor: ['#0f7a4c', '#ffc63a'] },
  'dpe-am': { uf: 'AM', estado: 'Amazonas', orgao: 'Defensoria do Amazonas', nome: 'Defensoria Pública do Estado do Amazonas', cargo: 'Assistente Técnico e Analista', nivel: 'Médio e superior', banca: 'FCC', vagas: '5', extra: 'mais cadastro de reserva', salario: 'R$ 4.713,02 a R$ 8.006,38', ini: '2026-11-30', fim: '2027-01-04', prova: '2027-03-07', edital: 'editais/dpe-am-2026.pdf', site: 'https://www.concursosfcc.com.br', cor: ['#1f62c9', '#d8e6ff'] },
  'crea-am': { uf: 'AM', estado: 'Amazonas', orgao: 'CREA Amazonas', nome: 'Conselho Regional de Engenharia e Agronomia do Amazonas', cargo: 'Técnico, Fiscalização, TI e Profissional do Sistema', nivel: 'Médio e superior', banca: 'Instituto Access', vagas: '19', extra: 'mais 499 no cadastro de reserva', salario: 'R$ 3.402,00 a R$ 9.726,00', ini: '2027-01-12', fim: '2027-02-18', prova: '2027-04-04', edital: 'editais/crea-am-2026.pdf', site: 'https://www.access.org.br', cor: ['#8a3a12', '#ffe0cc'] },
  'unificado-ma': { uf: 'MA', estado: 'Maranhão', orgao: 'Unificado do Maranhão', nome: 'Governo do Maranhão, cinco órgãos em uma prova', cargo: 'Professor, Assistente Técnico e outros cargos', nivel: 'Médio, técnico e superior', banca: 'FCC', vagas: '2.317', extra: 'em cinco órgãos', salario: 'R$ 1.631,76 a R$ 14.950,78', ini: '2026-12-14', fim: '2027-01-29', prova: '2027-04-04', edital: 'editais/unificado-ma-2026.pdf', site: 'https://www.concursosfcc.com.br', cor: ['#b81d4b', '#ffdfe8'] },
  'pp-pe': { uf: 'PE', estado: 'Pernambuco', orgao: 'Polícia Penal de Pernambuco', nome: 'Secretaria de Administração Penitenciária', cargo: 'Policial Penal', nivel: 'Superior', banca: 'Cebraspe', vagas: '700', extra: 'para início imediato', salario: 'R$ 5.667,92', ini: '2026-11-12', fim: '2027-01-04', prova: '2027-03-21', edital: 'editais/policia-penal-pe-2026.pdf', site: 'https://www.cebraspe.org.br/concursos', cor: ['#1c3f8f', '#ffe08a'] },
  'cdhu-sp': { uf: 'SP', estado: 'São Paulo', orgao: 'CDHU São Paulo', nome: 'Companhia de Desenvolvimento Habitacional e Urbano', cargo: '17 cargos', nivel: 'Médio e superior', banca: 'Vunesp', vagas: '100', extra: 'em 17 cargos', salario: 'até R$ 16.388,66', ini: '2027-01-11', fim: '2027-02-18', prova: '2027-04-11', edital: 'editais/cdhu-sp-2026.pdf', site: 'https://www.vunesp.com.br', cor: ['#3a3a44', '#ffd9d9'] },
};
const NOMEUF = { AC: 'Acre', AL: 'Alagoas', AM: 'Amazonas', AP: 'Amapá', BA: 'Bahia', CE: 'Ceará', DF: 'Distrito Federal', ES: 'Espírito Santo', GO: 'Goiás', MA: 'Maranhão', MG: 'Minas Gerais', MS: 'Mato Grosso do Sul', MT: 'Mato Grosso', PA: 'Pará', PB: 'Paraíba', PE: 'Pernambuco', PI: 'Piauí', PR: 'Paraná', RJ: 'Rio de Janeiro', RN: 'Rio Grande do Norte', RO: 'Rondônia', RR: 'Roraima', RS: 'Rio Grande do Sul', SC: 'Santa Catarina', SE: 'Sergipe', SP: 'São Paulo', TO: 'Tocantins' };
const corSegura = c => /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#1c1447';
const linkSeguro = u => /^(https:\/\/|editais\/[\w-]+\.pdf$)/i.test(u || '') ? u : '';
const concurso = () => CONCURSOS[S.cfg.concurso?.id] || null;
const temConteudo = () => !concurso() || !!concurso().conteudo;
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
const escolhendo = () => !trancado() && NUVEM && (!!ui.escolher || (!livre && !concurso()));
function vEscolha() {
  const l = listaConcursos(), c = l.find(x => x.id === ui.cid) || l.find(x => x.id === S.cfg.concurso?.id) || l.find(x => x.conteudo) || l[0], h = hoje(), dias = entre(h, c.prova), ufs = new Set(l.map(x => x.uf));
  const vale = { aberta: 'Abertos agora', breve: 'Abrem em 2027', fechada: 'Aguardando a prova', fim: 'Encerrados' };
  return `<div class="esc" style="--c1:${corSegura(c.cor?.[0])};--c2:${corSegura(c.cor?.[1])}">
<header><div class="lgp" data-marca>${marcaSvg()}<b>Meus estudos</b></div>${concurso() ? '<button class="b" data-a="voltarconc">Voltar aos estudos</button>' : '<button class="b t" data-a="sair">Sair</button>'}</header>
<div class="esc-corpo"><div class="esc-esq"><section class="esc-tit"><h1>Para qual concurso você vai estudar?</h1><p>Toque em um estado colorido ou em um concurso da lista. Você pode trocar quando quiser.</p></section><div class="esc-mapa"><svg viewBox="0 0 895 905" role="group" aria-label="Mapa do Brasil com os concursos">${Object.keys(UFS).map(u => { const tem = ufs.has(u); return `<path d="${UFS[u]}" class="${tem ? 'tem' : ''} ${u === c.uf ? 'at' : ''}" ${tem ? `data-a="verestado" data-v="${u}" role="button" tabindex="0" aria-label="${NOMEUF[u]}: ${n1(l.filter(x => x.uf === u).length, 'concurso', 'concursos')}"` : ''}><title>${NOMEUF[u]}</title></path>`; }).join('')}</svg></div></div>
<article class="esc-ficha" aria-live="polite"><div class="esc-uf">${estadoSvg(c.uf)}<div><span>Estado</span><strong>${e(c.estado || NOMEUF[c.uf])}</strong></div></div>
<div class="esc-sel ${c.s[0]}"><i aria-hidden="true"></i>${c.s[1]}</div><h2 id="esc-n" tabindex="-1">${e(c.orgao)}</h2><p>${e(c.nome)}</p>
<dl><div><dt>Cargos</dt><dd>${e(c.cargo)}</dd></div><div><dt>Escolaridade</dt><dd>${e(c.nivel)}</dd></div><div><dt>Vagas</dt><dd>${e(c.vagas)} ${e(c.extra || '')}</dd></div><div><dt>Salário</dt><dd>${e(c.salario)}</dd></div><div><dt>Banca</dt><dd>${e(c.banca)}</dd></div><div><dt>Prova</dt><dd>${longa(c.prova)} de ${c.prova.slice(0, 4)}${dias > 0 ? `, em ${n1(dias, 'dia', 'dias')}` : ''}</dd></div></dl>
<p class="esc-pront">${c.conteudo ? `<strong>Pronto para estudar:</strong> cronograma, ${todas().length} questões, apostilas e simulados para Assistente Técnico.` : '<strong>Material de estudo em preparação.</strong> Por enquanto, a tela deste concurso reúne o edital, as datas e a inscrição.'}</p>
<div class="lb"><button class="b p" data-a="usarconc" data-v="${e(c.id)}">${c.conteudo ? 'Estudar para este concurso' : 'Acompanhar este concurso'}</button>${linkSeguro(c.edital) ? `<a class="b" href="${e(linkSeguro(c.edital))}" download target="_blank" rel="noopener">Baixar edital</a>` : ''}</div></article></div>
${Object.entries(vale).map(([k, n]) => { const g = l.filter(x => x.s[0] === k); return g.length ? `<section class="esc-lista"><h2>${n}</h2><div>${g.map(x => `<button class="esc-item ${x.id === c.id ? 'at' : ''}" data-a="verconc" data-v="${e(x.id)}" aria-pressed="${x.id === c.id}" style="--c1:${corSegura(x.cor?.[0])};--c2:${corSegura(x.cor?.[1])}">${estadoSvg(x.uf)}<span><b>${e(x.orgao)}</b><span>${e(x.estado || NOMEUF[x.uf])}</span><small>${x.s[1]}</small></span></button>`).join('')}</div></section>` : ''; }).join('')}
<p class="esc-pe">Informações conferidas nos editais em 30 de dezembro de 2026. Editais podem ser retificados: antes de se inscrever, confira no site da banca. Contorno dos estados: IBGE.</p></div>`;
}
// Tela principal de um concurso que ainda não tem material: o que fazer agora, com as datas do edital.
function vConcurso() {
  const c = { ...concurso(), id: S.cfg.concurso.id }, h = hoje(), s = situacao(c), d = entre(h, c.prova);
  const passos = [[c.ini, 'Abertura das inscrições'], [c.fim, 'Último dia de inscrição'], [c.prova, 'Prova']];
  return `<div class="concpg" style="--c1:${corSegura(c.cor?.[0])};--c2:${corSegura(c.cor?.[1])}"><header>${estadoSvg(c.uf, 'fundo')}<div><p>${e(c.estado || NOMEUF[c.uf])}</p><h1>${e(c.orgao)}</h1><p class="grande">${d > 0 ? `${d === 1 ? 'Falta' : 'Faltam'} <b>${n1(d, 'dia', 'dias')}</b> para a prova.` : d ? 'A prova já foi realizada.' : 'A prova é hoje.'}</p>
<div class="lb">${linkSeguro(c.edital) ? `<a class="b p" href="${e(linkSeguro(c.edital))}" download target="_blank" rel="noopener">Baixar edital</a>` : ''}${linkSeguro(c.site) ? `<a class="b" href="${e(linkSeguro(c.site))}" target="_blank" rel="noopener noreferrer">${s[0] === 'aberta' ? 'Fazer inscrição no site da banca' : 'Abrir o site da banca'}</a>` : ''}<button class="b" data-a="trocarconc">Trocar de concurso</button></div></div></header>
<div class="pg"><section class="sec"><h2>Datas do edital</h2><ol class="marcos">${passos.map(([q, t]) => `<li class="${q < h ? 'foi' : ''}"><b>${longa(q)} de ${q.slice(0, 4)}</b><span>${t}</span><small>${q < h ? 'Já passou' : q === h ? 'É hoje' : `Em ${n1(entre(h, q), 'dia', 'dias')}`}</small></li>`).join('')}</ol></section>
<section class="sec"><h2>Sobre a vaga</h2><dl class="disputa">${[['Cargos', c.cargo], ['Escolaridade', c.nivel], ['Vagas', c.vagas + ' ' + (c.extra || '')], ['Salário', c.salario], ['Banca', c.banca]].map(([a, b]) => `<div><dt>${a}</dt><dd>${e(b)}</dd></div>`).join('')}</dl></section>
<div class="alerta calmo"><span><strong>Cronograma, questões e apostilas deste concurso ainda não existem aqui.</strong> Seu interesse já ficou registrado. Enquanto isso, você pode estudar com o material da Seduc Amazonas, que tem Português, Lógica e Informática.</span><button class="b" data-a="usarconc" data-v="seduc-am">Abrir o da Seduc</button></div></div></div>`;
}
const A_CONC = {
  verconc(id) { ui.cid = id; desenhar(); if (innerWidth < 900) $('.esc-ficha')?.scrollIntoView({ block: 'start', behavior: CALMO.matches ? 'auto' : 'smooth' }); $('#esc-n')?.focus({ preventScroll: true }); },
  verestado(uf) { const l = listaConcursos().filter(c => c.uf === uf), i = l.findIndex(c => c.id === ui.cid); if (l.length) A.verconc(l[(i + 1) % l.length].id); },
  usarconc(id) { if (!CONCURSOS[id]) return; salvar('cfg', 'concurso', { id, ts: Date.now() }); registrarLog('concurso', { id }); ui.escolher = false; ui.cid = null; ir('hoje'); scrollTo(0, 0); if (temConteudo()) dicaEntrada(); },
  trocarconc() { ui.escolher = true; fechar(); desenhar(); scrollTo(0, 0); }, voltarconc() { ui.escolher = false; desenhar(); scrollTo(0, 0); },
};
document.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches?.('path[data-a]')) { ev.preventDefault(); A[ev.target.dataset.a](ev.target.dataset.v); } });
