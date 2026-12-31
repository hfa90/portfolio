// node testes/banco.mjs: confere o formato do banco de questões e se ele cobre 20 provas completas.
import fs from 'fs';
const le = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const { Q, T } = new Function(le('questoes.js') + le('questoes2.js') + ';return { Q: QUESTOES, T: TEXTOS }')();
const plano = le('plano.js'), falhas = [], c = {}, prova = { pt: 8, rl: 4, geo: 3, inf: 3, leg: 2, ce: 20 };
if (new Set(Q.map(q => q[0])).size !== Q.length) falhas.push('id repetido');
if (new Set(Q.map(q => q[2] + q[3][0] + (q[5] || ''))).size !== Q.length) falhas.push('questão repetida');
let maior = 0;
for (const [id, r, q, a, x, t] of Q) {
  const m = id.replace(/\d+$/, ''); c[m] = (c[m] || 0) + 1;
  if (!r.length || r.some(i => !plano.includes(i.slice(1)))) falhas.push(id + ': assunto fora do cronograma');
  if (!q || a.length !== 5 || new Set(a.map(s => s.trim())).size !== 5) falhas.push(id + ': alternativas');
  if (!x || x.length < 20) falhas.push(id + ': sem comentário');
  if (t && !T[t]) falhas.push(id + ': texto de apoio não existe');
  if (a[0].length > Math.max(...a.slice(1).map(s => s.length))) maior++;
}
for (const m in prova) if (c[m] < prova[m] * 20) falhas.push(`${m}: ${c[m]} questões, faltam ${prova[m] * 20 - c[m]} para 20 provas`);
// Questões de provas reais
const R = new Function('PLANO', le('questoes.js') + le('questoes2.js') + le('oficiais.js') + ';return { O: OFICIAIS, R: RECORTES, P: PROVAS_OF, T: TEXTOS }')([...plano.matchAll(/(\d+)/g)].map(x => ({ id: 'r' + x[1], m: 'x' })));
for (const q of R.O) { if (q.a.length !== 5 || new Set(q.a.map(s => s.trim())).size !== 5 || q.certa < 0 || !q.x || q.x.length < 40 || !R.P[q.of] || (q.rec && !R.R[q.rec]) || (q.t && !R.T[q.t])) falhas.push(q.id + ': questão real com defeito'); }
for (const k in R.R) if (k !== 'cn8' && !R.O.some(q => q.rec === k)) falhas.push(k + ': recorte sem questão');
console.log(R.O.length, 'questões de provas reais');
console.log(Q.length, 'questões', c, `a correta é a mais longa em ${Math.round(maior / Q.length * 100)}%`);
// Merendeiro: 5 provas inteiras, cada assunto com questão, resumo e bibliografia
const M = new Function('CITA', 'CERT', 'LEI', le('merendeiro.js') + le('merendeiro2.js') + ';return ME')('', '', ''), ids = new Set(M.plano.map(p => p.id)), cm = {}, porA = {}; let maiorM = 0;
if (new Set(M.questoes.map(q => q[0])).size !== M.questoes.length || new Set(M.questoes.map(q => q[2] + (q[5] || ''))).size !== M.questoes.length) falhas.push('Merendeiro: questão repetida');
for (const [id, r, q, a, x, t] of M.questoes) {
  const m = id.replace(/^k|\d+$/g, ''); cm[m] = (cm[m] || 0) + 1; for (const i of r) porA[i] = (porA[i] || 0) + 1;
  if (!r.length || r.some(i => !ids.has(i) || i.replace(/^m|\d+$/g, '') !== m)) falhas.push(id + ': assunto fora do cronograma');
  if (!q || a.length !== 5 || new Set(a.map(s => s.trim())).size !== 5 || !x || x.length < 20 || (t && !M.textos[t])) falhas.push(id + ': questão com defeito');
  if (a[0].length > Math.max(...a.slice(1).map(s => s.length))) maiorM++;
}
for (const [n, r, g, q, a, x] of M.reais) if (!'ABCDE'.includes(g) || a.length !== 5 || new Set(a).size !== 5 || x.length < 40 || r.some(i => !ids.has(i))) falhas.push('sm18_' + n + ': questão real com defeito');
for (const m in M.fmt) if (cm[m] < M.fmt[m] * 5) falhas.push(`Merendeiro, ${m}: ${cm[m]} questões, faltam ${M.fmt[m] * 5 - cm[m]} para 5 provas`);
for (const p of M.plano) if (!porA[p.id] || !M.resumos[p.id] || !(M.refs[p.id] || []).every(i => M.biblio[p.m][i]) || !M.refs[p.id]) falhas.push(p.id + ': falta questão, resumo ou bibliografia');
for (const l of [...Object.values(M.apMat), ...Object.values(M.apAssunto)]) for (const k of l.split(' ')) if (!M.materiais[k] && !le('apostilas.js').includes(` ${k}: [`)) falhas.push(k + ': apostila não existe');
for (const [k, p] of Object.entries(M.pdfs)) if ((p[1] === 'aqui' && !fs.existsSync(new URL(`../apostilas/pdf/${k}.pdf`, import.meta.url))) || !fs.existsSync(new URL(`../apostilas/capas/${k}.webp`, import.meta.url))) falhas.push(k + ': PDF ou capa não existe');
console.log('Merendeiro:', M.plano.length, 'assuntos,', M.questoes.length, 'questões', cm, `e ${M.reais.length} reais; a correta é a mais longa em ${Math.round(maiorM / M.questoes.length * 100)}%`);
console.log(falhas.length ? falhas.join('\n') : 'nenhuma falha'); process.exitCode = falhas.length ? 1 : 0;
