// Markdown mínimo. Todo texto é escapado antes, então HTML vindo do agente nunca é executado.
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function linha(t) {
  const guardados = [];
  const guardar = (html) => `\u0000${guardados.push(html) - 1}\u0000`;
  return esc(t.replace(/\u0000/g, ''))
    .replace(/`([^`]+)`/g, (_, c) => guardar(`<code>${c}</code>`))
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, a, u) => guardar(`<a href="${u}" target="_blank" rel="noopener noreferrer">${a}</a>`))
    .replace(/https?:\/\/[^\s<\u0000]+[^\s<\u0000.,;:!?)]/g, (u) => guardar(`<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`))
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^\w*])\*([^*\s][^*]*)\*(?!\w)/g, '$1<em>$2</em>')
    .replace(/\u0000(\d+)\u0000/g, (_, i) => guardados[i]);
}

export function md(texto) {
  const l = String(texto ?? '').replace(/\r/g, '').split('\n');
  const ehLista = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
  const celulas = (s) => s.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
  let html = '';
  for (let i = 0; i < l.length;) {
    let m;
    if (/^\s*```/.test(l[i])) {
      const cod = [];
      for (i++; i < l.length && !/^\s*```/.test(l[i]); i++) cod.push(l[i]);
      i++;
      html += `<pre><code>${esc(cod.join('\n'))}</code></pre>`;
    } else if ((m = l[i].match(/^(#{1,6})\s+(.*)$/))) {
      const n = Math.min(m[1].length, 4);
      html += `<h${n}>${linha(m[2])}</h${n}>`; i++;
    } else if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(l[i])) { html += '<hr>'; i++; }
    else if (l[i].includes('|') && /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/.test(l[i + 1] ?? '') && l[i + 1].includes('-')) {
      html += `<div class="tabela"><table><thead><tr>${celulas(l[i]).map((c) => `<th>${linha(c)}</th>`).join('')}</tr></thead><tbody>`;
      for (i += 2; i < l.length && l[i].includes('|'); i++) html += `<tr>${celulas(l[i]).map((c) => `<td>${linha(c)}</td>`).join('')}</tr>`;
      html += '</tbody></table></div>';
    } else if (ehLista.test(l[i])) {
      const pilha = [];
      for (; i < l.length; i++) {
        m = l[i].match(ehLista);
        if (!m) {
          if (/^\s+\S/.test(l[i])) { html += ` ${linha(l[i].trim())}`; continue; }
          if (!l[i].trim() && ehLista.test(l[i + 1] ?? '')) continue;
          break;
        }
        const nivel = m[1].length;
        const tag = /\d/.test(m[2]) ? 'ol' : 'ul';
        while (pilha.length > 1 && pilha.at(-1).nivel > nivel) html += `</li></${pilha.pop().tag}>`;
        if (pilha.length === 1 && nivel <= pilha[0].nivel + 1 && tag !== pilha[0].tag) break; // muda de tipo: outra lista
        if (!pilha.length || nivel > pilha.at(-1).nivel + 1) {
          pilha.push({ nivel, tag });
          html += tag === 'ol' ? `<ol start="${parseInt(m[2], 10)}">` : '<ul>';
        } else html += '</li>';
        html += `<li>${linha(m[3])}`;
      }
      while (pilha.length) html += `</li></${pilha.pop().tag}>`;
    } else if (/^\s*>/.test(l[i])) {
      const q = [];
      for (; i < l.length && /^\s*>/.test(l[i]); i++) q.push(l[i].replace(/^\s*>\s?/, ''));
      html += `<blockquote>${md(q.join('\n'))}</blockquote>`;
    } else if (!l[i].trim()) i++;
    else {
      const p = [l[i++]];
      while (i < l.length && l[i].trim() && !/^\s*(```|#{1,6}\s|>)/.test(l[i]) && !ehLista.test(l[i]) && !l[i].includes('|')) p.push(l[i++]);
      html += `<p>${p.map(linha).join('<br>')}</p>`;
    }
  }
  return html;
}
