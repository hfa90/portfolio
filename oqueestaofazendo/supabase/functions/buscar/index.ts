// "Isso é verdade?" — pesquisa na internet SEM IA.
// Busca a frase no Google Notícias (jornais e agências de checagem) e na Agência Lupa.
// Só acessa esses endereços fixos (não é um proxy aberto). Grátis, sem chave.
//
// Como publicar (uma vez): Supabase > Edge Functions > Deploy a new function > Via Editor
//   nome: buscar   ·   cole este arquivo inteiro   ·   Deploy

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
};

// Fontes que são agências de checagem (pelo nome que aparece no Google Notícias)
const RE_CHECADOR = /aos fatos|lupa|comprova|boatos\.org|e-farsas|estad[aã]o verifica|uol confere|afp checamos|checamos|ag[eê]ncia p[uú]blica|fato ou fake/i;
// Títulos com cara de checagem
const RE_CHECAGEM = /#fake|#fato|[eé] falso|[eé] verdade (?:que|o que)|checagem|desment|boato|fake news|engan|n[aã]o [eé] verdade|fora de contexto|sem provas|[eé] montagem|golpe/i;

type Item = { titulo: string; link: string; fonte: string; data: string };

const cache = new Map<string, { t: number; v: unknown }>();

const limpa = (s: string) => s
  .replace(/<!\[CDATA\[|\]\]>/g, '')
  .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
  .replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

async function pega(url: string, ms = 7000): Promise<string> {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  try {
    const r = await fetch(url, { signal: c.signal, headers: { 'User-Agent': 'Mozilla/5.0 (oqueestaofazendo)' } });
    return r.ok ? await r.text() : '';
  } catch { return ''; } finally { clearTimeout(t); }
}

async function googleNews(q: string, max = 12): Promise<Item[]> {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=pt-BR&gl=BR&ceid=BR:pt-419`;
  const xml = await pega(url);
  const itens: Item[] = [];
  for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const b = m[1];
    const tag = (n: string) => limpa((b.match(new RegExp(`<${n}[^>]*>([\\s\\S]*?)</${n}>`)) || [])[1] || '');
    const fonte = tag('source');
    let titulo = tag('title');
    if (fonte && titulo.endsWith(' - ' + fonte)) titulo = titulo.slice(0, -(fonte.length + 3));
    const link = tag('link');
    if (titulo && /^https:\/\//.test(link)) itens.push({ titulo, link, fonte, data: tag('pubDate') });
    if (itens.length >= max) break;
  }
  return itens;
}

async function lupa(q: string): Promise<Item[]> {
  const txt = await pega(`https://lupa.news/wp-json/wp/v2/posts?search=${encodeURIComponent(q)}&per_page=5&_fields=title,link,date`);
  try {
    return (JSON.parse(txt) as { title: { rendered: string }; link: string; date: string }[])
      .map(p => ({ titulo: limpa(p.title.rendered), link: p.link, fonte: 'Agência Lupa', data: p.date }));
  } catch { return []; }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const q = (new URL(req.url).searchParams.get('q') || '').replace(/[^\p{L}\p{N} .,'"-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 160);
  const json = (v: unknown, s = 200) => new Response(JSON.stringify(v), {
    status: s, headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=900' },
  });
  if (q.length < 3) return json({ erro: 'frase curta' }, 400);

  const hit = cache.get(q);
  if (hit && Date.now() - hit.t < 15 * 60 * 1000) return json(hit.v);

  const curta = q.split(' ').slice(0, 3).join(' ');
  let [geral, chk, lp] = await Promise.all([googleNews(q, 15), googleNews(`${q} checagem`, 15), lupa(curta)]);
  if (!geral.length && !chk.length && curta !== q) [geral, chk] = await Promise.all([googleNews(curta, 15), googleNews(`${curta} checagem`, 15)]);

  const ehChecagem = (i: Item) => RE_CHECADOR.test(i.fonte) || RE_CHECAGEM.test(i.titulo);
  const vistos = new Set<string>();
  const checagens: Item[] = [], noticias: Item[] = [];
  for (const i of [...lp, ...chk, ...geral]) {
    const k = i.titulo.toLowerCase();
    if (vistos.has(k)) continue;
    vistos.add(k);
    if (ehChecagem(i)) checagens.push(i); else if (geral.includes(i)) noticias.push(i);
  }

  const v = { q, noticias, checagens };
  cache.set(q, { t: Date.now(), v });
  if (cache.size > 300) cache.delete(cache.keys().next().value!);
  return json(v);
});
