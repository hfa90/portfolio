// node testes/indice.mjs: confere os arquivos de conteudo/ e grava conteudo/indice.js com a quantidade de assuntos e questões de cada prova.
import fs from 'fs'; import vm from 'vm';
const raiz = new URL('../', import.meta.url), le = f => fs.readFileSync(new URL(f, raiz), 'utf8'), tem = f => fs.existsSync(new URL(f, raiz)), falhas = [];
const arq = fs.readdirSync(new URL('conteudo/', raiz)).filter(f => !['indice.js', 'provas.js'].includes(f) && f.endsWith('.js')).sort();
const html = le('index.html'), ordem = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(f => /^(plano|apostilas|questoes2?|oficiais|resumos\d?|concursos|conteudo\/provas|fontes|merendeiro2?|superior|pedagogico|pedagogo|anosiniciais|temas|cargos)\.js$/.test(f));
const nada = new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : nada, apply: () => nada, set: () => true });
const ctx = vm.createContext({ console, document: nada, window: nada, $: nada, INDICE: {}, B: { cfg: {} }, S: { cfg: {} }, e: x => x, soma: (l, f) => l.reduce((a, x) => a + f(x), 0), ui: {}, sel: new Set(), ad: {} });
const roda = (t, f) => vm.runInContext(t, ctx, { filename: f });
roda('var dt = d => new Date(d + "T12:00"), mais = (d, n) => { const x = dt(d); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); }, hoje = () => "2027-01-01", n1 = (n, a, b) => n + " " + (n === 1 ? a : b);', 'apoio');
// Cada arquivo de conteúdo é baixado sozinho: só pode citar obras e apostilas dele ou das que já vêm no site.
{ const base = new Set([...(le('superior.js') + le('pedagogo.js') + le('anosiniciais.js') + le('apostilas.js')).matchAll(/([a-z]\w*): ?(?:\[|tmat|\{)/g)].map(x => x[1]));
  for (const f of arq) { const s = le('conteudo/' + f), dele = new Set([...(s + (f === 'eit.js' ? le('conteudo/eli.js') : '')).matchAll(/(\w+): ?\[/g)].map(x => x[1]));
    for (const a of s.matchAll(/^assunto\('(\w+)', '\w+', '(?:[^'])*', '([^']*)', '([^']*)'/gm)) for (const c of (a[2] + ' ' + a[3]).split(' ').filter(Boolean)) if (!base.has(c) && !dele.has(c)) { console.log(`${f} ${a[1]}: ${c} não existe aqui`); process.exitCode = 1; } } }
// Um só texto, para as constantes de um arquivo valerem nos outros.
const extra = le('app.js').split('\n').filter(l => /^const (MAT|SIGLA|EDITAL|PADRAO|fixas|base) =/.test(l)).join('\n') + '\n' + le('mapa.js').split('\n').find(l => l.startsWith('const CURTO'));
roda(ordem.map(le).concat(arq.map(f => le('conteudo/' + f))).join('\n;\n') + '\n;' + extra + '\n;globalThis.api = { SUP, OBRAS, NOVAS, PROVA, CARGOS, PACOTES, montarPacotes, pacoteNovo, MATERIAIS, PDFS, RESUMOS, AP_ASSUNTO, DESC };', 'tudo');
const A = ctx.api; A.montarPacotes();
const ind = {}, total = new Set(), feitos = new Set(Object.values(A.PACOTES).flatMap(p => Object.keys(p.fixas)));
for (const k of Object.keys(A.NOVAS)) { const p = A.pacoteNovo(k); if (!p) continue; ind[k] = { a: p.plano.length, q: Object.keys(p.fixas).length };
  for (const i of Object.keys(p.fixas)) if (!feitos.has(i)) total.add(i);
  for (const m in p.fmt) { const n = Object.values(p.fixas).filter(q => q.m === m).length; if (n < p.fmt[m] * 2) falhas.push(`${k}: ${m} tem só ${n} questões`); }
  for (const t of p.plano) if (!A.RESUMOS[t.id]) falhas.push(`${k}: ${t.id} sem resumo`); else if (!p.refs[t.id]?.length) falhas.push(`${k}: ${t.id} sem bibliografia`);
  for (const m of Object.values(p.apMat).concat(p.plano.map(t => A.AP_ASSUNTO[t.id] || ''))) for (const c of m.split(' ').filter(Boolean)) if (!A.MATERIAIS[c]) falhas.push(`${k}: apostila ${c} não existe`);
}
const novos = Object.keys(A.SUP.t).filter(i => !/^(s?(pt|rl|inf|leg)|fp|pg|ai)\d/.test(i)); let maior = 0, nq = 0; const vistos = new Map();
for (const i of novos) { const r = A.SUP.res[i], qs = A.SUP.q[i]; if (r.length < 700) falhas.push(`${i}: resumo curto (${r.length})`); if (!/^> /m.test(r)) falhas.push(`${i}: resumo sem a dica da banca`); if (qs.length < 5) falhas.push(`${i}: ${qs.length} questões`);
  for (const c of A.SUP.ref[i]) if (!A.OBRAS[c]) falhas.push(`${i}: obra ${c} não existe`);
  for (const q of qs) { nq++; const k = q.q + (q.t || ''); if (vistos.has(k)) falhas.push(`${q.id}: enunciado repetido de ${vistos.get(k)}`); vistos.set(k, q.id);
    if (q.a.length !== 5 || new Set(q.a.map(x => x.trim())).size !== 5) falhas.push(`${q.id}: alternativas`); if (!q.x || q.x.length < 30) falhas.push(`${q.id}: comentário curto`);
    if (q.a[0].length > Math.max(...q.a.slice(1).map(x => x.length))) { maior++; if (process.argv[2] === 'longas') console.log(q.id, q.a[0].length, Math.max(...q.a.slice(1).map(x => x.length))); } } }
for (const k in A.MATERIAIS) if (A.PDFS[k]?.[1] === 'aqui' && !tem(`apostilas/pdf/${k}.pdf`)) falhas.push(k + ': PDF não existe');
ind.total = total.size; fs.writeFileSync(new URL('conteudo/indice.js', raiz), '// Gerado por testes/indice.mjs. Não edite à mão.\nconst INDICE = ' + JSON.stringify(ind) + ';\n');
console.log(novos.length, 'assuntos novos,', nq, 'questões novas; a correta é a mais longa em', Math.round(maior / (nq || 1) * 100) + '%'); console.log(Object.entries(ind).map(([k, v]) => k + ' ' + (v.q ? v.a + '/' + v.q : v)).join('  ')); console.log([...new Set(falhas)].slice(0, 60).join('\n') || 'nenhuma falha'); process.exitCode = falhas.length ? 1 : 0;
