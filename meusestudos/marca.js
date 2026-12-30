// Marca: um livro aberto em que cada página é um rio. A lombada é o encontro das águas e reage ao toque.
const MARCA_N = 13, MARCA_Y0 = 14, MARCA_Y1 = 54, CALMO = matchMedia('(prefers-reduced-motion:reduce)');
function marcaSvg(linhas) {
  const l = (x, y, w, i) => `<path class="ln" style="--i:${i}" d="M${x} ${y}q${w / 2} -1.6 ${w} 0"/>`;
  return `<svg class="mk" viewBox="0 0 64 64" aria-hidden="true"><path class="pe"/><path class="pd"/><path class="es"/>${linhas ? [22, 31, 40].map((y, i) => l(10, y, 11, i) + l(43, y, 11, i + 3)).join('') : ''}</svg>`;
}
function marcaLigar(alvo) {
  const svg = alvo.querySelector('.mk');
  if (!svg || svg.dataset.on) return;
  svg.dataset.on = 1;
  const [pe, pd, es] = ['.pe', '.pd', '.es'].map(s => svg.querySelector(s)), viva = alvo.dataset.marca === 'viva' && !CALMO.matches;   // com animações reduzidas, só se mexe quando a pessoa toca
  const x = Array(MARCA_N).fill(0), v = Array(MARCA_N).fill(0), py = i => MARCA_Y0 + (MARCA_Y1 - MARCA_Y0) * i / (MARCA_N - 1);
  const repouso = (i, t) => Math.sin(i / (MARCA_N - 1) * Math.PI) * 4.2 * Math.sin(i * .82 + t);
  let quadro = 0, antes = 0, t = .4, ult = null;
  function pintar() {
    const p = x.map((d, i) => [32 + d, py(i)]);
    let r = `M${p[0][0]} ${p[0][1]}`;
    const inc = i => (p[Math.min(i + 1, p.length - 1)][0] - p[Math.max(i - 1, 0)][0]) / 6, h = (MARCA_Y1 - MARCA_Y0) / (MARCA_N - 1) / 3;
    for (let i = 1; i < p.length; i++) r += 'C' + [p[i - 1][0] + inc(i - 1), p[i - 1][1] + h, p[i][0] - inc(i), p[i][1] - h, ...p[i]].map(n => n.toFixed(2)).join(' ');
    pe.setAttribute('d', r + 'C26 49 16 48 5 51V11C16 8 26 9 32 14Z');
    pd.setAttribute('d', r + 'C38 49 48 48 59 51V11C48 8 38 9 32 14Z');
    es.setAttribute('d', r);
  }
  function passo(agora) {
    const dt = Math.min(.032, (agora - antes) / 1000 || .016); antes = agora;
    if (viva) t += dt * 1.5;
    let energia = 0;
    for (let i = 1; i < MARCA_N - 1; i++) v[i] += ((x[i - 1] + x[i + 1] - 2 * x[i]) * 210 + (repouso(i, t) - x[i]) * 38 - v[i] * 3.4) * dt;
    for (let i = 1; i < MARCA_N - 1; i++) { x[i] = Math.max(-15, Math.min(15, x[i] + v[i] * dt)); energia += Math.abs(v[i]) + Math.abs(repouso(i, t) - x[i]); }
    pintar();
    quadro = svg.isConnected && !svg.closest('[hidden]') && (viva || energia > .6) ? requestAnimationFrame(passo) : 0;
  }
  const acordar = () => { if (!quadro) { antes = performance.now(); quadro = requestAnimationFrame(passo); } };
  const empurrar = (y, f, raio) => { for (let i = 1; i < MARCA_N - 1; i++) v[i] += f * Math.exp(-(((py(i) - y) / raio) ** 2)); acordar(); };
  const ponto = ev => { const r = svg.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * 64, (ev.clientY - r.top) / r.height * 64]; };
  alvo.addEventListener('pointermove', ev => { const p = ponto(ev); if (ult) empurrar(p[1], Math.max(-90, Math.min(90, (p[0] - ult[0]) * 9)), 7); ult = p; });
  alvo.addEventListener('pointerleave', () => { ult = null; });
  alvo.addEventListener('pointerdown', ev => { const p = ponto(ev); ult = p; empurrar(p[1], p[0] < 32 ? 130 : -130, 6); });
  alvo.addEventListener('focus', () => empurrar(34, 60, 9));
  for (let i = 1; i < MARCA_N - 1; i++) x[i] = repouso(i, t);
  pintar(); if (viva) acordar();
}
const marcas = () => document.querySelectorAll('[data-marca]').forEach(marcaLigar);

// Carregamento: fica na tela enquanto há espera e deixa mexer na água. Nunca prende: tem limite e botão de pular.
async function carregar(espera, texto, minimo = 1500) {
  const c = document.querySelector('#carga'), w = ms => new Promise(r => setTimeout(r, ms)), fundo = [...document.querySelectorAll('#nav,#main,#barra')];
  c.innerHTML = `<div class="agua" data-marca="viva">${marcaSvg(true)}</div><strong>Meus estudos</strong><p role="status">${texto}</p><small>Passe o dedo ou o mouse para misturar as águas</small><button class="b" hidden>Pular</button>`;
  c.classList.remove('sai'); c.hidden = false; fundo.forEach(n => { n.inert = true; });
  marcas();
  let preso = false; const solta = () => { preso = false; };
  c.onpointerdown = ev => { preso = !ev.target.closest('button'); }; addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
  const bt = c.querySelector('button'), pulou = new Promise(r => { bt.onclick = () => r(true); }), tb = setTimeout(() => { bt.hidden = false; }, 2500);
  const saiu = await Promise.race([Promise.all([Promise.race([espera, w(8000)]).catch(() => {}), w(minimo)]), pulou]);
  for (let i = 0; saiu !== true && preso && i < 100; i++) await Promise.race([w(100), pulou]);
  clearTimeout(tb); removeEventListener('pointerup', solta); removeEventListener('pointercancel', solta);
  fundo.forEach(n => { n.inert = false; }); c.classList.add('sai');
  await w(CALMO.matches ? 0 : 380); c.hidden = true; c.innerHTML = '';
}
