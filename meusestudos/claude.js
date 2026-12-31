// Botão "Perguntar ao meu Claude": monta o pedido com a questão ou o resumo e abre o Claude na conta da própria pessoa.
// Nada passa por aqui nem gasta crédito da plataforma. O pedido leva só o conteúdo de estudo: nunca nome, e-mail ou notas.
const JEITOS_CL = {
  errei: ['Por que errei?', 'Explique por que a alternativa que marquei está errada e por que a certa está certa. Mostre a palavra ou a regra que decide a questão.'],
  simples: ['Mais simples', 'Explique com palavras bem simples, como para quem vê o assunto pela primeira vez, e dê um exemplo do dia a dia.'],
  parecida: ['Uma parecida', 'Crie uma questão inédita parecida, com cinco alternativas, de A a E, e uma só certa. Espere a minha resposta antes de dizer o gabarito.'],
  macete: ['Um macete', 'Me dê um jeito fácil de lembrar disso na hora da prova e mostre a pegadinha mais comum.'],
  perguntas: ['Me faça perguntas', 'Faça cinco perguntas sobre este resumo, uma de cada vez. Espere a minha resposta, corrija e só depois passe para a próxima.'],
};
const MAXURL = 7000;      // endereço maior que isso pode ser recusado; aí vale só o texto copiado
let pc = null;            // { v, r, jeito, base }
const fonteTexto = async id => { try { const x = await Promise.race([recortar(id), new Promise((_, no) => setTimeout(no, 12000))]); return x.l.map(i => i.txt).join('\n').trim(); } catch { return ''; } };
async function baseQuestao(q, r) {
  const o = ordem(q), L = k => 'ABCDE'[o.indexOf(k)], apoio = !q.t ? '' : RECORTES[q.t] ? await fonteTexto(q.t) : TEXTOS[q.t], corpo = q.rec ? await fonteTexto(q.rec) : `${q.q}\n${o.map((k, i) => `${'ABCDE'[i]}) ${q.a[k]}`).join('\n')}`;
  return [apoio && 'TEXTO DE APOIO\n' + apoio, 'QUESTÃO\n' + (corpo || 'Não consegui copiar o enunciado. Vou mandar uma foto da questão.'), `Gabarito: ${L(0)}.` + (r === undefined ? '' : r === 0 ? ' Eu acertei.' : ` Eu marquei ${L(r)}.`), 'Comentário que já li: ' + q.x].filter(Boolean).join('\n\n');
}
const baseResumo = id => `ASSUNTO\n${(topico(id) || base[id]).a}\n\nRESUMO QUE ESTOU LENDO\n${RESUMOS[id].replace(/^# (.+)$/gm, '\n$1').replace(/^> /gm, 'Dica: ').trim()}`;
const pedidoCl = () => `Estou estudando para o concurso da Seduc Amazonas, banca Cesgranrio, cargo de ${nomeCargo()}.\n\n${JEITOS_CL[pc.jeito][1]}\n\nResponda em português do Brasil, com frases curtas. Se não tiver certeza ou discordar do gabarito, avise e diga onde posso conferir.\n\n${pc.base}`;
const linkCl = (t, ini) => { const u = ini + encodeURIComponent(t); return u.length <= MAXURL ? u : ini.replace('?q=', ''); };
const botaoCl = (v, r) => `<button type="button" class="b" data-a="meuclaude" data-v="${e(v)}${r === undefined ? '' : '|' + r}">Perguntar ao meu Claude</button>`;
function pintarCl() {
  const t = $('#pctx'); if (!t || !pc) return; t.value = pc.base ? pedidoCl() : 'Preparando o pedido…'; $('#pcir').disabled = !pc.base;
  for (const b of document.querySelectorAll('#dlg [data-a=pcjeito]')) b.setAttribute('aria-pressed', b.dataset.v === pc.jeito);
}
// Copia na hora do toque: depois que a outra aba abre, o navegador já não deixa.
function copiarCl(t) { const c = $('#pctx'); c.focus(); c.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { } c.setSelectionRange(0, 0); if (!ok) navigator.clipboard?.writeText(t).catch(() => {}); return ok; }
const A_CLAUDE = {
  async meuclaude(v) {
    const [k, r] = v.split('|'), res = k.startsWith('res:'), id = res ? k.slice(4) : k, q = !res && questao(id), nr = r === undefined ? undefined : Number(r); if (res ? !RESUMOS[id] : !q) return;
    const js = res ? ['simples', 'perguntas', 'macete'] : [...(nr ? ['errei'] : []), 'simples', 'parecida', 'macete'], eu = pc = { v, jeito: js[0], base: '' };
    abrir(`<div class="f pcl"><h2 id="dlg-t">Perguntar ao meu Claude</h2><p>O pedido vai pronto, com ${res ? 'este resumo' : 'esta questão'}. A conversa acontece na sua conta do Claude, em outra aba.</p><div class="chipsi" role="group" aria-label="O que você quer">${js.map(j => `<button type="button" data-a="pcjeito" data-v="${j}">${JEITOS_CL[j][0]}</button>`).join('')}</div>
<label>Pedido, que você pode mudar<textarea id="pctx" rows="7" spellcheck="false"></textarea></label><p class="mut peq">Se o Claude abrir com a conversa vazia, é só colar: o pedido já fica copiado. Precisa de uma conta no Claude, e a gratuita serve. O Claude pode errar, então confira na lei ou na apostila.</p>
<div class="lb"><button type="button" class="b p" id="pcir" data-a="pcabrir">Copiar e abrir o Claude</button><button type="button" class="b" data-a="pccopiar">Só copiar</button></div><p id="pcmsg" role="status"></p></div>`);
    pintarCl(); const b = res ? baseResumo(id) : await baseQuestao(q, nr); if (pc !== eu) return; eu.base = b; pintarCl();
  },
  pcjeito(j) { if (!pc || !JEITOS_CL[j]) return; const x = $('#pctx'), ant = JEITOS_CL[pc.jeito][1], mudou = pc.base && x.value !== pedidoCl() && x.value.includes(ant) && x.value.replace(ant, () => JEITOS_CL[j][1]); pc.jeito = j; pintarCl(); if (mudou) x.value = mudou; },
  pccopiar() { if (pc?.base) $('#pcmsg').textContent = copiarCl($('#pctx').value) ? 'Pedido copiado.' : 'Se não copiou, segure o dedo no texto e escolha Copiar.'; },
  pcabrir() { if (!pc?.base) return; const t = $('#pctx').value; copiarCl(t); window.open(linkCl(t, 'https://claude.ai/new?q='), '_blank', 'noopener'); $('#pcmsg').textContent = 'Pedido copiado. Se a conversa abriu vazia, cole lá.'; },
};
