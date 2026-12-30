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
console.log(falhas.length ? falhas.join('\n') : 'nenhuma falha'); process.exitCode = falhas.length ? 1 : 0;
