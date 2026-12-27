// Uma só porta para o resto da tela. No computador fala direto com o painel;
// no celular passa pelo Supabase, com a conta da pessoa.
export const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
const DESLIGADO = 'Seu computador não respondeu. Ele precisa estar ligado e com o painel aberto.';
const nap = (ms) => new Promise((r) => setTimeout(r, ms));
const b64 = async (blob) => {
  const u = new Uint8Array(await blob.arrayBuffer());
  let s = '';
  for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768));
  return btoa(s);
};

// ---------- Supabase (só no celular) ----------
let projeto;
let sessao = JSON.parse(localStorage.getItem('agentes.sessao') ?? 'null');
let renovando;
export const logado = () => LOCAL || Boolean(sessao);
export function sair() { sessao = null; localStorage.removeItem('agentes.sessao'); }

async function autenticar(tipo, corpo) {
  projeto ??= await (await fetch('nuvem.json')).json();
  const r = await fetch(`${projeto.url}/auth/v1/token?grant_type=${tipo}`, { method: 'POST', headers: { apikey: projeto.chave, 'content-type': 'application/json' }, body: JSON.stringify(corpo) })
    .catch(() => { throw new Error('Sem internet agora.'); });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) {
    if (r.status < 500 && tipo === 'refresh_token') { sair(); location.reload(); }
    throw new Error(r.status < 500 ? 'E-mail ou senha não conferem.' : 'O Supabase não respondeu. Tente de novo.');
  }
  sessao = { token: d.access_token, refresh: d.refresh_token, vence: Date.now() + (d.expires_in - 60) * 1000 };
  localStorage.setItem('agentes.sessao', JSON.stringify(sessao));
}
export const entrar = (email, password) => autenticar('password', { email, password });

async function rest(metodo, rota, corpo, prefer) {
  if (Date.now() > sessao.vence) await (renovando ??= autenticar('refresh_token', { refresh_token: sessao.refresh }).finally(() => { renovando = null; }));
  projeto ??= await (await fetch('nuvem.json')).json();
  const r = await fetch(`${projeto.url}/rest/v1/${rota}`, { method: metodo, headers: { apikey: projeto.chave, authorization: `Bearer ${sessao.token}`, 'content-type': 'application/json', ...(prefer ? { prefer } : {}) }, body: corpo === undefined ? undefined : JSON.stringify(corpo) })
    .catch(() => { throw new Error('Sem internet agora.'); });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message ?? 'O Supabase recusou o pedido.');
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}
// 'nunca' = o painel do computador ainda não entrou com esta conta.
let vistoEm = 0;
export async function situacaoPc() {
  if (LOCAL) return 'ligado';
  const [pc] = await rest('GET', 'painel_pc_situacao?select=ligado');
  if (pc?.ligado) vistoEm = Date.now();
  return !pc ? 'nunca' : pc.ligado ? 'ligado' : 'desligado';
}
export const pcLigado = async () => await situacaoPc() === 'ligado';

async function* comando(metodo, rota, corpo, sinal) {
  if (corpo instanceof Blob) {
    if (corpo.size > 6_000_000) throw new Error('Pelo celular, envie arquivos de até 6 MB.');
    corpo = { b64: await b64(corpo) };
  }
  // Avisa na hora se o computador não está lá, em vez de deixar a pessoa esperando.
  if (Date.now() - vistoEm > 30_000 && !await pcLigado()) throw new Error(DESLIGADO);
  const [{ id }] = await rest('POST', 'painel_comandos?select=id', { metodo, rota, corpo: corpo ?? null }, 'return=representation');
  let seq = 0;
  let cancelado = false;
  const limite = Date.now() + 25_000;
  for (;;) {
    await nap(seq ? 700 : 500);
    if (sinal?.aborted && !cancelado) { cancelado = true; await rest('PATCH', `painel_comandos?id=eq.${id}`, { status: 'cancelar' }); }
    for (const r of await rest('GET', `painel_respostas?comando=eq.${id}&seq=gte.${seq}&order=seq&select=seq,dados,fim`)) {
      seq = r.seq + 1;
      yield r.dados;
      if (r.fim) return;
    }
    // Sem nenhuma resposta e sem sinal de vida do computador: desiste e desfaz o pedido.
    if (!seq && Date.now() > limite && !await pcLigado()) { await rest('DELETE', `painel_comandos?id=eq.${id}`); throw new Error(DESLIGADO); }
  }
}

// ---------- O que a tela usa ----------
export async function api(metodo, rota, dados) {
  if (!LOCAL) {
    for await (const r of comando(metodo, rota, dados)) {
      if (r.status >= 400) throw new Error(r.dados.erro);
      return r.dados;
    }
  }
  const r = await fetch(`/api/${rota}`, { method: metodo, headers: { 'x-painel': '1' }, body: dados === undefined || dados instanceof Blob ? dados : JSON.stringify(dados) }).catch(() => null);
  if (!r) throw new Error('O painel não respondeu. Confira se a janela dele continua aberta.');
  const d = await r.json();
  if (!r.ok) throw new Error(d.erro);
  return d;
}

export async function conversar(dados, receber, sinal) {
  if (!LOCAL) {
    for await (const r of comando('POST', 'chat', dados, sinal)) {
      if (r.status >= 400) throw new Error(r.dados.erro);
      for (const l of r.linhas) receber(l);
    }
    return;
  }
  const r = await fetch('/api/chat', { method: 'POST', headers: { 'x-painel': '1' }, signal: sinal, body: JSON.stringify(dados) });
  if (!r.ok) throw new Error((await r.json()).erro);
  const leitor = r.body.pipeThrough(new TextDecoderStream()).getReader();
  let buf = '';
  for (;;) {
    const { done, value } = await leitor.read();
    if (done) return;
    const linhas = (buf + value).split('\n');
    buf = linhas.pop();
    for (const l of linhas) receber(JSON.parse(l));
  }
}

// Acompanha uma missão ao vivo. Devolve a função que para de acompanhar.
export function acompanhar(id, f, aoFalhar) {
  if (LOCAL) {
    const e = new EventSource(`/api/missoes/${id}/aovivo`);
    e.onmessage = (x) => { aoFalhar(''); f(JSON.parse(x.data)); };
    e.onerror = () => aoFalhar('Reconectando ao painel...');
    return () => e.close();
  }
  let vivo = true;
  let versao = -1;
  (async () => {
    while (vivo) {
      try {
        const [r] = await rest('GET', `painel_missoes?id=eq.${id}&versao=neq.${versao}&select=versao,estado`);
        aoFalhar('');
        if (r && vivo) { versao = r.versao; f(r.estado); }
      } catch (e) { aoFalhar(e.message); await nap(3000); }
      await nap(document.hidden ? 5000 : 1100);
    }
  })();
  return () => { vivo = false; };
}

export async function audioDe(agente, texto) {
  if (!LOCAL) {
    for await (const r of comando('POST', 'voz', { agente, texto })) {
      if (r.status >= 400) throw new Error(r.dados.erro);
      return new Blob([Uint8Array.from(atob(r.b64), (c) => c.charCodeAt(0))], { type: 'audio/mpeg' });
    }
  }
  const r = await fetch('/api/voz', { method: 'POST', headers: { 'x-painel': '1' }, body: JSON.stringify({ agente, texto }) });
  if (!r.ok) throw new Error((await r.json()).erro);
  return r.blob();
}
