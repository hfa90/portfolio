// Entende frases informais em português e o texto lido de notas, comprovantes e telas de compra.
// Tudo por regras, no próprio aparelho. Nada aqui grava dados: só devolve uma proposta para a pessoa conferir.
(function (root) {
  'use strict';
  const Q = typeof module !== 'undefined' ? require('./core.js') : root.QEQ;
  const plain = (s) => String(s).normalize('NFC').replace(/[^\x00-\x7f]/g, (c) => { const b = c.normalize('NFD')[0]; return b.length === 1 ? b : c; }).toLowerCase();

  // ---------- números por extenso e gírias ----------
  const W = {};
  'um uma dois duas tres quatro cinco seis sete oito nove'.split(' ').forEach((w, i) => { W[w] = [1, 1, 2, 2, 3, 4, 5, 6, 7, 8, 9][i]; });
  'dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove'.split(' ').forEach((w, i) => { W[w] = 10 + i; }); W.catorze = 14;
  'vinte trinta quarenta cinquenta sessenta setenta oitenta noventa'.split(' ').forEach((w, i) => { W[w] = 20 + i * 10; });
  'cento duzentos trezentos quatrocentos quinhentos seiscentos setecentos oitocentos novecentos'.split(' ').forEach((w, i) => { W[w] = 100 + i * 100; }); W.cem = 100; W.mil = 1000;
  const SLANG = { cincao: 5, dezao: 10, dezinho: 10, vintao: 20, vintinho: 20, vintinha: 20, trintao: 30, trintinha: 30, quarentao: 40, quarentinha: 40, cinquentao: 50, cinquentinha: 50, sessentinha: 60, setentinha: 70, oitentinha: 80, noventinha: 90, cenzao: 100, cemzao: 100, cenzinho: 100, cemzinho: 100, duzentao: 200, trezentao: 300, quinhentao: 500, milzao: 1000, milzinho: 1000 };
  const CUR = new Set('real reais conto contos pila pilas mango mangos pau paus prata pratas dinheiros r$ brl'.split(' '));
  const UNIT = new Set('hora horas h hr hrs minuto minutos min dia dias semana semanas mes meses ano anos km kg g gramas ml litro litros unidade unidades pessoa pessoas % graus'.split(' '));
  const MONTHS = 'janeiro fevereiro marco abril maio junho julho agosto setembro outubro novembro dezembro'.split(' ');
  const PREP = new Set('no na nos nas em com pra para pro do da de dum duma num numa'.split(' '));
  const PRICE_PREV = new Set('por de deu foi custou custa custando custava paguei pagar gastei gastar torrei r$ total recebi ganhei caiu entrou pingou guardei guardar separei poupei juntei juntar depositei coloquei botei tirei saquei retirei uns umas valor fiz mandei pix posso gastando'.split(' '));
  const mag = (v) => (v >= 1000 ? 1000 : v >= 100 ? 100 : v >= 10 ? 10 : 1);

  function tokenize(text) {
    const p = plain(text), re = /r\$|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?(?!\d)|\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?(?!\d)|\d+|[a-z]+(?:-[a-z]+)*|[^\s]/g, out = [];
    let m; while ((m = re.exec(p))) out.push({ t: m[0], a: m.index, b: m.index + m[0].length });
    return out;
  }
  const isNum = (t) => /^\d/.test(t) && !t.includes('/');
  const val = (t) => Q.parseMoney(t) / 100;

  // Lê um valor a partir do token i. Devolve {v (reais), end, strong} ou null
  function readNumber(T, i) {
    const w = (k) => (T[k] ? T[k].t : ''); let v = 0, k = i, strong = false;
    if (SLANG[w(i)]) return { v: SLANG[w(i)], end: i + 1, strong: true };
    if (isNum(w(i))) {
      v = val(w(i)); k = i + 1; const dec = /[.,]\d{1,2}$/.test(w(i));
      if (w(k) === 'mil' || (w(k) === 'k' && T[k].a - T[k - 1].b <= 1)) {
        v *= 1000; k++; strong = true;
        if (w(k) === 'e' && (isNum(w(k + 1)) || W[w(k + 1)])) { const r = readNumber(T, k + 1); if (r && r.v < 1000) { v += r.v; k = r.end; } }
      } else if (dec) strong = true;
      else if (w(k) === 'e' && /^\d{2}$/.test(w(k + 1)) && !UNIT.has(w(k + 2)) && !CUR.has(w(k + 2))) { v += +w(k + 1) / 100; k += 2; strong = true; }
    } else if (W[w(i)]) {
      let total = 0, cur = 0, last = Infinity;
      for (;;) {
        const x = W[w(k)]; if (!x) break; const mg = mag(x);
        if (x === 1000) { if (total) break; total = (cur || 1) * 1000; cur = 0; last = 1000; k++; }
        else if (mg < last && !(last === 10 && cur % 100 < 20 && cur % 100 >= 10)) { cur += x; last = mg; k++; }
        else break;
        if (w(k) === 'e' && W[w(k + 1)] && W[w(k + 1)] !== 1000) {
          const n = W[w(k + 1)];
          if (mag(n) < last && !(last === 10 && cur % 100 >= 10 && cur % 100 < 20)) { k++; continue; }
          break;
        }
        if (w(k) !== 'mil') { if (!(W[w(k)] && last === 1000)) break; }
      }
      v = total + cur; if (total) strong = true;
      // "dezoito e noventa", "três e cinquenta"
      if (w(k) === 'e' && (W[w(k + 1)] >= 10 && W[w(k + 1)] < 100)) { const r = readNumber(T, k + 1); if (r && r.v < 100 && !CUR.has(w(r.end))) { v += r.v / 100; k = r.end; strong = true; } }
      if ((w(i) === 'um' || w(i) === 'uma') && k === i + 1 && !CUR.has(w(k))) return null;
    } else return null;
    if (CUR.has(w(k)) && w(k) !== 'r$') {
      k++; strong = true;
      if (w(k) === 'e') {
        const r = /^\d{1,2}$/.test(w(k + 1)) ? { v: +w(k + 1), end: k + 2 } : W[w(k + 1)] ? readNumber(T, k + 1) : null;
        if (r && r.v < 100 && Number.isInteger(r.v) && /^centavos?$/.test(w(r.end))) { v += r.v / 100; k = r.end + 1; }
        else if (r && r.v >= 10 && r.v < 100 && Number.isInteger(r.v) && (!w(r.end) || PREP.has(w(r.end)))) { v += r.v / 100; k = r.end; }
      }
    } else if (/^centavos?$/.test(w(k))) { v /= 100; k++; strong = true; }
    return v > 0 ? { v, end: k, strong } : null;
  }

  function findAmounts(T) {
    const w = (k) => (T[k] ? T[k].t : ''), out = [];
    for (let i = 0; i < T.length; i++) {
      let s = i, sign = false; if (w(i) === 'r$') { sign = true; s = i + 1; }
      const r = readNumber(T, s); if (!r) continue;
      let { v, end, strong } = r; const nx = w(end), pv = w(i - 1); strong = strong || sign;
      // 10x de 30, 3 vezes de 100, 12 parcelas de 50
      if (!strong && /^(x|vezes|parcelas|prestacoes)$/.test(nx)) {
        const j = end + 1 + (/^(de|por)$/.test(w(end + 1)) ? 1 : 0), j2 = w(j) === 'r$' ? j + 1 : j, r2 = readNumber(T, j2);
        if (r2) { out.push({ v: Math.round(v * r2.v * 100), i, end: r2.end, strong: true, parts: v }); i = r2.end - 1; } else i = end;
        continue;
      }
      if (!strong && (UNIT.has(nx) || MONTHS.includes(nx) || (nx === 'de' && MONTHS.includes(w(end + 1))) || pv === 'dia' || pv === 'as' && /^(h|horas?|da|do|e)$/.test(nx))) { i = end - 1; continue; }
      out.push({ v: Math.round(v * 100), i, end, strong, pricey: strong || PRICE_PREV.has(pv) || !nx || PREP.has(nx) || /^[,.;!?]$/.test(nx) || nx === 'e' });
      i = end - 1;
    }
    let use = out; const strong = out.filter((a) => a.strong), pr = out.filter((a) => a.pricey || a.strong);
    if (strong.length) use = out.filter((a) => a.strong || (a.pricey && PRICE_PREV.has(w(a.i - 1)) && w(a.i - 1) !== 'de')); else if (pr.length) use = pr;
    // "3 cervejas de 8 reais cada"
    use.forEach((a) => { if (w(a.end) === 'cada') { const q = out.filter((x) => x.i < a.i && !use.includes(x)).pop(); if (q) { a.v = Math.round(a.v * q.v / 100); a.extra = q; } a.end++; } });
    // "de 400 por 300"
    return use.filter((a, n) => { const x = use[n + 1], old = x && w(a.i - 1) === 'de' && w(x.i - 1) === 'por'; if (old) x.extra = a; return !old; });
  }

  // ---------- datas ----------
  const WD = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
  function findDay(p, today) {
    let m;
    if ((m = /\b(anteontem|antes de ontem)\b/.exec(p))) return { day: Q.addDays(today, -2), s: m[0] };
    if ((m = /\b(ontem)( a noite| de noite| a tarde| de manha)?\b/.exec(p))) return { day: Q.addDays(today, -1), s: m[0] };
    if ((m = /\b(hoje|agora pouco|agora|agorinha)( cedo| de manha| a tarde)?\b/.exec(p))) return { day: today, s: m[0] };
    if ((m = /\b(?:no |na )?(?:ultim[oa] )?(domingo|segunda|terca|quarta|quinta|sexta|sabado)(?:-feira| feira)?(?: passad[oa])?\b/.exec(p))) {
      const d = Q.fromKey(today).getDay(), b = (d - WD.indexOf(m[1]) + 7) % 7 || 7; return { day: Q.addDays(today, -b), s: m[0] };
    }
    if ((m = /\b(?:em |no dia |dia )?(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/.exec(p))) { const r = mk(+m[1], +m[2], m[3], today); if (r) return { day: r, s: m[0] }; }
    if ((m = new RegExp(`\\b(?:no )?(?:dia )?(\\d{1,2}) de (${MONTHS.join('|')})\\b`).exec(p))) { const r = mk(+m[1], MONTHS.indexOf(m[2]) + 1, '', today); if (r) return { day: r, s: m[0] }; }
    if ((m = /\b(?:no )?dia (\d{1,2})\b/.exec(p))) {
      const t = Q.fromKey(today), n = +m[1]; if (n >= 1 && n <= 31) { const d = new Date(t.getFullYear(), t.getMonth() - (n > t.getDate() ? 1 : 0), n, 12); if (d.getDate() === n) return { day: Q.dayKey(d), s: m[0] }; }
    }
    return null;
  }
  function mk(d, m, y, today) {
    const ty = +today.slice(0, 4); let yy = y ? (+y < 100 ? 2000 + +y : +y) : ty;
    const D = new Date(yy, m - 1, d, 12); if (m < 1 || m > 12 || D.getDate() !== d) return null;
    let k = Q.dayKey(D); if (k > today && !y) k = Q.dayKey(new Date(yy - 1, m - 1, d, 12));
    return k <= today && k > Q.addDays(today, -1100) ? k : null;
  }
  function findDeadline(p, today) {
    const t = Q.fromKey(today); let m;
    if ((m = /\b(?:em|daqui a?|dentro de) (\d{1,2}|[a-z]+) (dias?|semanas?|mes|meses|anos?)\b/.exec(p))) {
      const n = +m[1] || W[m[1]]; if (n) { const d = new Date(t); if (/^dia/.test(m[2])) d.setDate(d.getDate() + n); else if (/^sem/.test(m[2])) d.setDate(d.getDate() + 7 * n); else if (/^me/.test(m[2])) d.setMonth(d.getMonth() + n); else d.setFullYear(d.getFullYear() + n); return { day: Q.dayKey(d), s: m[0] }; }
    }
    if ((m = new RegExp(`\\b(?:ate|em|para|pra|pro)(?: o)?(?: mes de| fim de| final de)? (${MONTHS.join('|')})(?: de (\\d{4})| do ano que vem)?\\b`).exec(p))) {
      const mo = MONTHS.indexOf(m[1]); let y = m[2] ? +m[2] : t.getFullYear(); if (!m[2] && (mo < t.getMonth() || (mo === t.getMonth()))) y++;
      return { day: Q.dayKey(new Date(y, mo + 1, 0, 12)), s: m[0] };
    }
    if ((m = /\bate (?:o )?(?:fim|final) do ano\b/.exec(p))) return { day: t.getFullYear() + '-12-31', s: m[0] };
    if ((m = /\bate (?:o )?(?:fim|final) do ano que vem\b|\bano que vem\b/.exec(p))) return { day: t.getFullYear() + 1 + '-12-31', s: m[0] };
    return null;
  }

  // ---------- categorias ----------
  const CATS = {
    comida: 'almoc jant lanch cafe padari pao paes mercad supermerc feira acougue carne frango pizza hamburg burger x-tudo pastel salgad coxinh esfih sushi acai sorvet marmit marmitex restauran lanchonet ifood delivery comida refri refrigerant cervej agua doce chocolat biscoit bolo rango churrasc espet quentinh hortifruti atacad assai carrefour mcdonald habib subway bobs salgadinh suco leite arroz feijao fruta verdura conveniencia coca bala presunto queijo dogao dog hotdog podrao cachorro-quente pinga vinho',
    transporte: 'uber 99pop 99 taxi onibus metro trem passag gasolin alcool etanol combustiv diesel posto abastec estacion pedagio oficina pneu mecanic borrachar moto carro busao gasosa bilhete corrida brt patinete',
    casa: 'alugue luz energia enel light conta internet wifi gas condomini iptu telefone celular_plano faxin agua_conta movel moveis colch panela limpeza detergent sabao vivo claro tim faculdade escola mensalidade creche',
    compras: 'roupa camis calca tenis sapat chinel bone relogi fone celular notebook computador tv televis shopee mercadolivre amazon shein magalu aliexpress presente mochila perfume loja bermuda vestid jaquet geladeir fogao fritadeir eletronic iphone airfryer tablet riachuelo renner havan bike brinquedo capinha maquiag',
    lazer: 'cinema show bar balada festa jogo netflix spotify prime disney viagem praia futebol ingress boteco rolê role game steam playstation streaming passeio teatro parque barzinho',
    saude: 'farmaci remedi medic dentist consulta exame academia hospital drogari vitamina suplement psicolog terapia oculos plano_saude barbear cabelo barbeiro salao corte',
  };
  const CATLIST = Object.entries(CATS).flatMap(([c, s]) => s.split(' ').filter((x) => !x.includes('_')).map((x) => [plain(x), c])).sort((a, b) => b[0].length - a[0].length);
  function category(p) {
    if (/conta de (agua|luz|gas|energia|telefone|celular)|plano de celular/.test(p)) return 'casa';
    if (/plano de saude/.test(p)) return 'saude';
    const ws = p.match(/[a-z0-9]+(?:-[a-z]+)?/g) || [];
    for (const [k, c] of CATLIST) if (ws.some((w) => (k.length <= 4 ? w === k || w === k + 's' : w.startsWith(k)))) return c;
    return '';
  }

  // ---------- intenção ----------
  const R = {
    want: /\b(posso|devo|consigo|da pra|da para|vale a pena|compensa|sera que|e uma boa) (eu )?(comprar|levar|pegar|pagar|trocar)|\b(quero|queria|querendo|penso|pensando|pretendo|afim|a fim|vontade|doido|louco|namorando|de olho|vou)\b.{0,18}\b(comprar|levar|pegar|trocar|compra)\b|\b(de olho n|namorando um|afim de um|a fim de um|querendo um|quero um|queria um|vontade de um|vale a pena)/,
    goal: /\b(quero|queria|preciso|pretendo|vou|tenho que|meta|objetivo)\b.{0,24}\b(juntar|guardar|economizar|poupar|meta)\b|\b(nova meta|criar (uma )?meta|meta de|juntar)\b/,
    save: /\b(guardei|juntei|poupei|separei|depositei|economizei|reservei|investi|guardar|guarda|(coloquei|botei|pus|joguei|mandei|transferi).{0,30}\b(meta|reserva|caixinha|poupanca|cofrinho|cofre))\b/,
    take: /\b(tirei|saquei|retirei|resgatei|(peguei|usei).{0,30}\b(meta|reserva|caixinha|poupanca|cofrinho|cofre))\b/,
    income: /\b(recebi|ganhei|caiu|entrou|pingou|me pagaram|me pagou|me mandaram|me mandou|me deram|me deu|me devolveu|vendi|faturei|tirei no|fiz (?!mercado|feira|compra|supermercado|uma? compra|pix))\b/,
    spend: /\b(gastei|gasto|paguei|pago|comprei|torrei|custou|foi|deu|pedi|abasteci|almocei|jantei|lanchei|peguei|comi|bebi|tomei|mandei|passei|debitou|cobraram|cobrou|morri|larguei|deixei|fiz)\b/,
  };
  function question(p) {
    if (/quanto.{0,24}(preciso|tenho que|devo|teria que|falta).{0,24}(guardar|juntar|separar|fazer|ganhar|tirar|poupar|faturar)|(da pra|consigo|tem como|vou conseguir|e possivel).{0,24}(bater|cumprir|concluir|alcancar|atingir|completar|comecar).{0,14}(meta|objetivo)|meu plano|quanto por dia|preciso de renda extra/.test(p)) return 'plan';
    if (/quanto.{0,14}(gastei|gasto|gastamos|torrei|foi embora)|(meus|total de) gastos|onde.{0,20}gast|pra onde.{0,20}dinheiro/.test(p)) return 'spent';
    if (/quanto.{0,12}(posso|da pra|consigo).{0,8}gastar|posso gastar|quanto.{0,8}sobra|ta sobrando|esta sobrando|(no|ta) vermelho|quanto.{0,12}disponivel/.test(p)) return 'budget';
    if (/quanto.{0,8}(falta|tenho|guardei|juntei|ja tenho)|como (esta|ta|estao|tao|anda|andam|vai|vao).{0,12}(meta|reserva|viagem|objetivo)|quando.{0,20}(chego|termino|completo|bato|consigo)/.test(p)) return 'goals';
    if (/como (estou|eu estou|to|tô|eu to|vou|ando)\b|o que (eu )?(devo|faco|tenho que) fazer|me ajuda|resumo/.test(p)) return 'advice';
    return '';
  }
  const PER = /\b(por mes|todo mes|ao mes|mensais|mensal|por dia|a cada dia|cada dia|de diaria|a diaria|por diaria|por semana|toda semana|semanal|semanais)\b/, FREQ = /\b(\d|um|uma|dois|duas|tres|quatro|cinco|seis|sete) (dias|vezes|x) (?:por|na|a) semana\b/;
  const EXTRA = /\b(extra|extras|bico|bicos|app|aplicativo|ifood|uber|99|rappi|loggi|lalamove|indrive|entregas?|entregador|freela|freelas|freelance|freelancer|diarias?|por fora|vend[aeo]\w*|corridas?|faxinas?|plantao|servicos?)\b/;
  function matchSource(p, sources) {
    const ws = plain(p); let best = null, sc = 0;
    for (const x of sources || []) { const n = plain(x.name); let v = (n.match(/[a-z0-9]{3,}/g) || []).filter((w) => !/^(por|app|renda|principal)$/.test(w) && ws.includes(w.slice(0, Math.max(4, w.length - 1)))).length * 2; if (/entrega|app|corrida|ifood|uber|motorista/.test(n) && /ifood|uber|99|rappi|entrega|corrida|\bapp\b/.test(ws)) v += 1; if (/salario|clt|emprego/.test(n) && /salario|pagamento|empresa/.test(ws)) v += 1; if (v > sc) { sc = v; best = x; } }
    return best;
  }
  function matchGoal(p, goals) {
    const stop = new Set('para uma com meta reserva novo nova minha meu dos das que'.split(' ')); let best = null, sc = 0;
    for (const g of goals) {
      const ws = plain(g.name).match(/[a-z0-9]{3,}/g) || []; let s = ws.filter((w) => !stop.has(w) && p.includes(w.slice(0, Math.max(4, w.length - 1)))).length * 2;
      if (g.kind === 'emergencia' && /reserva|emergenc|imprevist/.test(p)) s += 1.5; if (g.kind === 'viagem' && /viag|viaj/.test(p)) s += 1.5; if (g.kind === 'divida' && /divida|cartao|quitar/.test(p)) s += 1.5;
      if (s > sc) { sc = s; best = g; }
    }
    return best;
  }
  const NOISE = /\b(as \d{1,2}(?: horas?| ?h(?:\d{2})?|:\d{2})|ai|entao|tipo|assim|mano|cara|velho|po|poxa|olha|bom|eita|nossa|hoje|agora|eu|ja|la|so|mais|um total de|total|uns|umas|quase|cerca de|acho que|que|me|deu|foi|gastei|gasto|paguei|pago|comprei|torrei|custou|custa|custando|custava|recebi|ganhei|caiu|entrou|pingou|guardei|separei|poupei|juntei|depositei|coloquei|botei|pus|fiz|pedi|peguei|passei|mandei|tirei|saquei|retirei|usei|quero|queria|querendo|to|tou|estou|ta|esta|pensando|pretendo|doido|louco|afim|a fim|de olho|namorando|vontade|vou|posso|devo|consigo|vale a pena|sera|compensa|comprar|levar|pegar|pagar|trocar|da pra|da para|isso|cada|valor|preco|por impulso|impulso|sem pensar|a toa|sem querer|besteira|nem precisava|precisava|preciso|necessario|vezes|parcelas|parcelado|no pix|no debito|no credito|no cartao|em dinheiro|a vista|pra mim|para mim|reais|real|conto|tava|estava|era|assessor|anota|anotar|registra|registrar|coloca|poe|la vai|ate|tambem|depois|obrigado|por favor|e poucos?|e alguma coisa)\b/g;
  const LEAD = /^(?:(?:e|de|do|da|dos|das|no|na|nos|nas|em|com|pra|para|pro|o|a|os|as|um|uma|uns|umas|num|numa|ao|por|meu|minha|la|q|ne)\b|[\s,.;:!?-])+/, TAIL = /(?:\b(?:e|de|do|da|no|na|em|com|pra|para|pro|o|a|os|as|um|uma|por|num|numa|que|ne|la)|[\s,.;:!?-])+$/;
  function describe(text, spans) {
    // apaga trechos na mesma posição do original, para preservar acentos
    let p = plain(text), o = text.normalize('NFC');
    const cut = (a, b) => { p = p.slice(0, a) + '\u0001'.repeat(b - a) + p.slice(b); };
    spans.forEach(([a, b]) => cut(a, b)); p = p.replace(NOISE, (m) => '\u0001'.repeat(m.length));
    let s = ''; for (let i = 0; i < o.length; i++) s += p[i] === '\u0001' ? ' ' : o[i];
    s = s.replace(/\s+/g, ' ').trim();
    for (let n = 0; n < 3; n++) { const x = plain(s), l = LEAD.exec(x); if (l) s = s.slice(l[0].length); const t = TAIL.exec(plain(s)); if (t) s = s.slice(0, t.index); s = s.trim(); }
    return s ? (s[0].toUpperCase() + s.slice(1)).slice(0, 60) : '';
  }
  function motive(p) {
    if (/impulso|besteira|a toa|nem precisava|nao precisava|sem pensar|sem querer|bobeira|arrepend/.test(p)) return 'impulso';
    if (/precisava|precisei|necessari|obrigad[oa] a|nao tinha jeito|urgente/.test(p)) return 'precisei';
    if (/valeu a pena|mereci|planejad/.test(p)) return 'valeu';
    return '';
  }

  // Devolve {kind:'question',topic,...} | {kind:'want',...} | {kind:'goal',...} | {kind:'items',items:[...]} | {kind:'unknown'}
  function understand(text, ctx) {
    text = String(text || '').normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, 600);
    const p = plain(text), today = ctx.today, goals = ctx.goals || [];
    if (!p) return { kind: 'unknown' };
    const dayAll = findDay(p, today); let T = tokenize(text);
    if (dayAll && /\d/.test(dayAll.s)) { const a = p.indexOf(dayAll.s), b = a + dayAll.s.length; T = T.filter((t) => t.b <= a || t.a >= b); }
    const am = findAmounts(T), span = (a) => [T[a.i - 1] && /^(de|por)$/.test(T[a.i - 1].t) ? T[a.i - 1].a : T[a.i].a, T[a.end - 1].b];
    const isWant = R.want.test(p), q = question(p);
    // "ganho 2 mil por mês", "tiro 120 por dia nas entregas, 3 dias por semana"
    if (!q && am.length && PER.test(p) && /\b(ganho|recebo|tiro|faco|faturo|salario|renda|meu trampo|entra)\b/.test(p) && !/\b(gasto|guardar|guardo|juntar)\b/.test(p)) {
      const per = PER.exec(p), fr = FREQ.exec(p), sp = [span(am[0]), [per.index, per.index + per[0].length]]; if (fr) sp.push([fr.index, fr.index + fr[0].length]);
      const day = /dia|diaria/.test(per[0]) && !/sem/.test(per[0]), week = /sem/.test(per[0]);
      const name = describe(text.replace(/\b(ganho|recebo|tiro|faço|faco|faturo|de renda|renda|trabalhando|fazendo|extra)\b/gi, (m) => ' '.repeat(m.length)), sp);
      return { kind: 'source', amount: week ? Math.round(am[0].v * 52 / 12) : am[0].v, mode: day ? 'dia' : 'mes', days: fr ? +fr[1] || W[fr[1]] : 0, type: EXTRA.test(p) ? 'extra' : 'fixo', name };
    }
    if (q === 'plan' && am.length && findDeadline(p, today)) { const dl = findDeadline(p, today); return { kind: 'goal', amount: am[0].v, deadline: dl.day, type: /emergenc|reserva/.test(p) ? 'emergencia' : /viag|viaj/.test(p) ? 'viagem' : 'outra', name: '' }; }
    if (q && !(isWant && am.length) && !(q === 'budget' && am.length)) {
      const period = /semana passada/.test(p) ? 'lastweek' : /mes passado/.test(p) ? 'lastmonth' : /ontem/.test(p) ? 'yesterday' : /hoje/.test(p) ? 'today' : /semana/.test(p) ? 'week' : 'month';
      return { kind: 'question', topic: q, period, cat: q === 'spent' ? category(p.replace(/gast\w+|semana|dinheiro/g, '')) : '', goalId: (matchGoal(p, goals) || {}).id || '' };
    }
    const past = R.save.test(p) && /\b(guardei|juntei|poupei|separei|depositei|economizei|reservei)\b/.test(p);
    if (R.goal.test(p) && !past && !isWant) {
      const dl = findDeadline(p, today), g = matchGoal(p, goals);
      // "quero guardar 50 na viagem": a meta já existe e não há prazo, então é um depósito
      if (!(g && !dl && am.length && /\bguardar\b/.test(p) && /\b(na|no|em)\b/.test(p))) {
        const sp = am.slice(0, 1).map(span); if (dl) sp.push([p.indexOf(dl.s), p.indexOf(dl.s) + dl.s.length]);
        const kind = /emergenc|imprevist|reserva/.test(p) ? 'emergencia' : /viag|viaj|praia|ferias/.test(p) ? 'viagem' : /divida|quitar|cartao|emprestimo|devendo/.test(p) ? 'divida' : /compr|trocar/.test(p) ? 'compra' : 'outra';
        const name = describe(text.replace(/\b(juntar|guardar|economizar|poupar|nova meta|criar|uma meta|meta|objetivo|dinheiro)\b/gi, (m) => ' '.repeat(m.length)), sp);
        return { kind: 'goal', amount: am[0] ? am[0].v : 0, deadline: dl ? dl.day : '', type: kind, name };
      }
    }
    if (isWant || (q === 'budget' && am.length)) return { kind: 'want', amount: am.length ? am[am.length - 1].v : 0, name: describe(text, am.flatMap((a) => [span(a), ...(a.extra ? [span(a.extra)] : [])])) };

    // vários lançamentos na mesma frase: cada valor fica com o trecho dele
    const segs = [];
    if (am.length > 1) {
      let start = 0;
      for (let n = 0; n < am.length; n++) {
        let end = text.length;
        if (am[n + 1]) {
          let c = -1; for (let k = am[n].end; k < am[n + 1].i; k++) if (/^(e|,|;|depois|mais|\.)$/.test(T[k].t)) c = k;
          if (c < 0) { continue; } end = T[c].a;
        }
        segs.push({ a: start, b: end, am: am[n] }); start = end;
      }
    } else segs.push({ a: 0, b: text.length, am: am[0] });
    let prev = ''; const items = segs.map((s) => {
      const st = text.slice(s.a, s.b), sp = p.slice(s.a, s.b);
      let type = R.take.test(sp) && !/tirei no|tirei .{0,14}(ifood|uber|corrida|entrega)/.test(sp) ? 'take' : R.save.test(sp) ? 'save' : R.income.test(sp) ? 'income' : R.spend.test(sp) ? 'spend' : '';
      if (type === 'income' && /\b(caiu|entrou)\b.{0,12}\b(conta de|fatura|boleto)/.test(sp)) type = 'spend';
      if (/tirei no|tirei .{0,14}(ifood|uber|corrida|entrega)/.test(sp)) type = 'income';
      if (!type) type = prev || (s.am ? 'spend' : ''); prev = type;
      const d = findDay(sp, today) || dayAll, spans = [];
      if (s.am) { const [x, y] = span(s.am); spans.push([x - s.a, y - s.a]); if (s.am.extra) { const [m, n] = span(s.am.extra); spans.push([m - s.a, n - s.a]); } }
      if (d) { const x = sp.indexOf(d.s); if (x >= 0) spans.push([x, x + d.s.length]); }
      const g = type === 'save' || type === 'take' ? matchGoal(sp, goals) : null;
      return { type, amount: s.am ? s.am.v : 0, day: d ? d.day : today, note: g || type === 'save' ? '' : describe(st, spans), cat: type === 'spend' ? category(sp) || 'outros' : '', motive: type === 'spend' ? motive(sp) || motive(p) : '', goalId: g ? g.id : '', src: type === 'income' ? (matchSource(sp, ctx.sources) || {}).id || '' : '' };
    }).filter((x) => x.type);
    if (!items.length) { const c = category(p); return c ? { kind: 'items', items: [{ type: 'spend', amount: 0, day: today, note: describe(text, []), cat: c, motive: '', goalId: '' }] } : { kind: 'unknown' }; }
    return { kind: 'items', items };
  }

  // ---------- texto lido de imagem ----------
  function readDocument(raw, ctx) {
    const lines = String(raw || '').normalize('NFC').split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter((l) => l.length > 1), L = lines.map(plain), all = L.join('\n');
    const RE = /(r\s?[\$s5]\s?)?((?:\d{1,3}(?:[. ]\d{3})+|\d{1,6})\s?[,.]\s?\d{2})(?![\d%/]|[.,]\d)|(r\$\s?)(\d{1,3}(?:\.\d{3})+|\d{1,6})(?![\d,./])/g, found = [];
    L.forEach((l, n) => {
      if (/cnpj|cpf|chave de acesso|protocolo|autenticacao|telefone|\bcep\b/.test(l) && !/r\$/.test(l)) return;
      const l2 = l.replace(/\d{1,2}[/.]\d{1,2}[/.]\d{2,4}|\d{1,2}:\d{2}(:\d{2})?/g, (m) => ' '.repeat(m.length)); let m; RE.lastIndex = 0;
      while ((m = RE.exec(l2))) {
        const t = (m[2] || m[4]).replace(/\s/g, ''), v = m[2] ? Math.round(parseFloat(t.slice(0, -3).replace(/\D/g, '') + '.' + t.slice(-2)) * 100) : Q.parseMoney(t);
        if (!v) continue; const before = l2.slice(Math.max(0, m.index - 26), m.index), after = l2.slice(RE.lastIndex, RE.lastIndex + 16), pl = n ? L[n - 1] : '';
        let s = m[1] || m[3] ? 3 : 0; const lab = before + (/\d[.,]\d\d/.test(pl) ? '' : ' ' + pl);
        if (/valor (total|a pagar|pago|da (transferencia|compra)|do (pix|pagamento))|total (a pagar|r\$|do pedido|geral|pago)|valor pago/.test(lab)) s += 8; else if (/(^|[^b])total\b/.test(lab)) s += 6; else if (/\bvalor\b/.test(lab)) s += 4;
        if (/a pagar/.test(before)) s += 2;
        if (/pix (enviado|recebido|realizado)|transferencia (enviada|recebida|realizada)|voce (pagou|enviou|recebeu|transferiu)/.test(lab)) s += 5;
        if (/\btrib|tributos|imposto|\bicms/.test(l)) s -= 12;
        if (/subtotal|troco|desconto|economiz|tribut|imposto|icms|frete|entrega|taxa|cashback|saldo|limite|dinheiro|recebido r|juros/.test(before) || /tribut|troco|saldo|desconto|frete/.test(l)) s -= 6;
        if (/\d{1,2}\s?x\s?(de)?\s?(r\$)?\s*$/.test(before) || /sem juros|\/mes|por mes/.test(after)) s -= 7;
        if (/\bde:?\s*(r\$)?\s*$/.test(before) && /\bpor\b/.test(l.slice(RE.lastIndex))) s -= 4; if (/\bpor:?\s*$/.test(before)) s += 3; if (/a vista|no pix/.test(after + ' ' + (L[n + 1] || '').slice(0, 14))) s += 4;
        found.push({ v, s, n });
      }
    });
    const shop = (all.match(/adicionar ao carrinho|comprar agora|add to cart|carrinho|frete gratis|em estoque|vendido por|avaliac|parcele|sem juros|ver parcelas|frete|chegara|finalizar compra|continuar (a )?compra|\d+% off|cupom|quantidade: ?1/g) || []).length;
    const bank = (all.match(/comprovante|pix|transferencia|agencia|instituicao|chave|destinatario|pagador|recebedor|beneficiario|id da transacao|favorecido|boleto/g) || []).length;
    const fiscal = (all.match(/cnpj|nfc-?e|danfe|cupom fiscal|documento auxiliar|consumidor|qtd|valor total|troco|icms|caixa|cod\.?/g) || []).length;
    const type = shop > bank && shop >= fiscal ? 'compra' : bank > fiscal ? 'comprovante' : fiscal ? 'nota' : shop ? 'compra' : 'outro';
    // sem rótulo: em tela de compra vale o primeiro preço destacado; em nota, o maior
    found.sort((a, b) => b.s - a.s || (type === 'compra' ? a.n - b.n : b.v - a.v));
    if (type === 'compra') {
      // preço cheio riscado seguido do preço com desconto: vale o segundo
      const ok = found.filter((f) => f.s >= 3).sort((a, b) => a.n - b.n);
      for (let i = 0; i + 1 < ok.length; i++) if (ok[i].v > ok[i + 1].v && ok[i + 1].v > ok[i].v * 0.2) ok[i].s -= 2;
      // "10x de R$ 27,99 sem juros" confirma o preço, inclusive os centavos pequenos que a leitura perde
      for (const m of all.matchAll(/(\d{1,2})\s?x\s?(?:de\s?)?(?:r[$s]\s?)?(\d{1,5}[.,]\d{2})\s?sem juros/g)) { const t = +m[1] * Q.parseMoney(m[2]), f = found.find((x) => x.s > -3 && Math.abs(x.v - t) <= Math.max(110, t * 0.01)); if (f) { if (f.v % 100 === 0) f.v = t; f.s += 5; } }
      found.sort((a, b) => b.s - a.s || a.n - b.n);
    }
    const amounts = [...new Set(found.filter((f) => f.s > -3).map((f) => f.v))].slice(0, 5), best = found[0];
    let day = ''; for (const l of L) { const d = /\b(\d{1,2}[/.]\d{1,2}[/.]\d{2,4})\b|\b\d{1,2} (?:de )?[a-z]{3,9}\.? (?:de )?\d{4}\b/.exec(l); if (!d) continue; const r = d[1] ? /(\d+)[/.](\d+)[/.](\d+)/.exec(d[1]) : null; let k = null; if (r) k = mk(+r[1], +r[2], r[3], ctx.today); else { const x = /(\d{1,2}) (?:de )?([a-z]{3})[a-z]*\.? (?:de )?(\d{4})/.exec(d[0]), mo = x ? MONTHS.findIndex((y) => y.startsWith(x[2])) : -1; if (mo >= 0) k = mk(+x[1], mo + 1, x[3], ctx.today); } if (k) { day = k; break; } }
    const nice = (s) => { s = s.replace(/^[^\p{L}\d]+|[^\p{L}\d)]+$/gu, '').slice(0, 60); return s === s.toUpperCase() ? s.toLowerCase().replace(/(^|\s)\p{L}/gu, (c) => c.toUpperCase()) : s; };
    let name = '', income = false;
    if (type === 'comprovante') {
      income = /pix recebido|transferencia recebida|voce recebeu|recebimento de pix|deposito recebido/.test(all);
      const k = income ? /^(de|pagador|quem pagou|origem|remetente|enviado por)\b:?\s*/ : /^(para|destinatario|recebedor|favorecido|beneficiario|quem recebeu|destino|pago a|nome do (recebedor|favorecido|destinatario))\b:?\s*/;
      for (let n = 0; n < L.length && !name; n++) { const m = k.exec(L[n]); if (!m) continue; for (let c of [lines[n].slice(m[0].length), lines[n + 1] || '', lines[n + 2] || '']) { c = c.replace(/^nome:?\s*/i, ''); if (/\p{L}{3}/u.test(c) && !/^(nome|cpf|cnpj|instituicao|chave|agencia|conta|dados|banco)\b/.test(plain(c)) && !/r\$/.test(plain(c))) { name = c; break; } } }
    } else if (type === 'compra') {
      const cand = lines.map((l, n) => ({ l, n })).filter(({ l, n }) => { const x = L[n]; return (l.match(/\p{L}{2,}/gu) || []).length >= 2 && !/r\$|frete|carrinho|comprar|parcel|juros|avalia|vendid|entrega|estoque|cupom|https?|www|\.com|desconto|off\b|buscar|pesquis|quantidade|garantia|devoluc|chegara|enviar para|favorit|compartilh|pix/.test(x); });
      const ref = best ? best.n : 0; const near = cand.filter((c) => c.n <= ref && c.n >= ref - 8).sort((a, b) => b.l.length - a.l.length)[0] || cand.sort((a, b) => b.l.length - a.l.length)[0]; name = near ? near.l : ''; const nx = near && cand.find((c) => c.n === near.n + 1); if (nx && near.l.length > 18) name += ' ' + nx.l; else if (near && lines[near.n + 1] && /^[\p{L}\d]+( [\p{L}\d]+){0,2}$/u.test(lines[near.n + 1]) && !/vendid|novo|usado|\bpor\b|frete/.test(L[near.n + 1]) && near.l.length > 18) name += ' ' + lines[near.n + 1];
    } else name = lines.slice(0, 5).find((l, n) => (l.match(/\p{L}{3,}/gu) || []).length >= 1 && !/cnpj|cpf|danfe|documento|nfc|cupom|fiscal|rua |av\.? |avenida|\d[.,]\d\d/.test(L[n])) || '';
    name = nice(name);
    return { type, score: best ? best.s : -99, sure: !!best && best.s >= 5 && type !== 'outro', amount: best ? best.v : 0, amounts, day: day || ctx.today, dated: !!day, name, income, cat: category(plain(name)) || category(all.slice(0, 400)) || (type === 'nota' ? 'compras' : 'outros') };
  }

  const api = { understand, matchSource, readDocument, category, plain };
  if (typeof module !== 'undefined') module.exports = api; else root.QEQParse = api;
})(typeof self !== 'undefined' ? self : this);
