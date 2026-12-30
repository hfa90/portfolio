// Marca: o guaraná, fruta amazônica que se abre como um olho. Ela acompanha o ponteiro e pisca ao toque.
const CALMO = matchMedia('(prefers-reduced-motion:reduce)');
const FOLHA = '<path fill="#17905c" d="M1-25C4-36 16-40 27-35 24-25 12-20 1-25Z"/>';
const olho = '<g class="olho"><ellipse rx="17" ry="16" fill="#ffb81c"/><ellipse rx="14.6" ry="13.6" fill="#fff"/><g class="ol"><circle r="8.8" fill="#1c1447"/><circle cx="-3" cy="-3.2" r="2.7" fill="#fff"/></g></g>';
const fruta = (x, y, k, extra = '', cls = '') => `<g transform="translate(${x} ${y}) scale(${k})"><g class="fr ${cls}">${extra}<circle r="25" fill="#dc2b2b"/><path fill="#b51c30" d="M17-18.3A25 25 0 1 1-20 15 27 27 0 0 0 17-18.3Z"/>${olho}</g></g>`;
const marcaSvg = () => `<svg class="mk" viewBox="0 0 64 64" aria-hidden="true">${fruta(30, 37, 1, FOLHA)}</svg>`;
// Cacho da tela de login: frutas de tamanhos diferentes presas ao cipó.
const cacho = () => `<svg class="cacho" viewBox="0 0 440 330" aria-hidden="true"><g fill="none" stroke="#0f7048" stroke-width="8" stroke-linecap="round"><path d="M-20 34C70-6 130 70 226 40S370 20 470 52"/><path d="M96 34C92 70 86 90 84 116M226 40C222 80 220 100 214 128M340 36C350 60 352 80 352 100M214 128C170 170 150 190 146 214M214 128C262 170 292 190 296 220M84 140C60 166 44 186 40 212M352 134C382 166 400 186 402 212M216 150C226 200 224 240 222 280"/></g>
<g fill="#17905c"><path d="M150 44C160-8 220-22 262-6 250 40 196 66 150 44Z"/><path d="M30 26C-2 60-6 104 16 130 44 104 52 62 30 26Z"/><path d="M392 38C440 60 452 110 436 146 400 126 384 82 392 38Z"/></g>
${fruta(84, 140, 1.7)}${fruta(352, 134, 1.9)}${fruta(146, 246, 2.3)}${fruta(296, 254, 2.1)}${fruta(216, 150, 2.5)}${fruta(222, 296, 1.05, '', 'dorme')}${fruta(40, 226, 1.05)}${fruta(402, 226, 1.1, '', 'dorme')}</svg>`;

let mira = null, quadroOlhar = 0;
function olhar(x, y) {
  mira = [x, y];
  quadroOlhar ||= requestAnimationFrame(() => {
    quadroOlhar = 0;
    for (const o of document.querySelectorAll('.ol')) {
      const r = o.parentNode.getBoundingClientRect(); if (!r.width) continue;
      const dx = mira[0] - r.left - r.width / 2, dy = mira[1] - r.top - r.height / 2, d = Math.hypot(dx, dy) || 1, n = Math.min(4.6, d / 14);
      o.setAttribute('transform', `translate(${(dx / d * n).toFixed(2)} ${(dy / d * n * .8).toFixed(2)})`);
    }
  });
}
addEventListener('pointermove', ev => olhar(ev.clientX, ev.clientY), { passive: true });
addEventListener('pointerdown', ev => {
  olhar(ev.clientX, ev.clientY);
  const f = ev.target.closest?.('.fr') || ev.target.closest?.('[data-marca]')?.querySelector('.fr');
  if (!f) return;
  if (f.classList.contains('dorme')) f.classList.remove('dorme'); else { f.classList.add('dorme'); setTimeout(() => f.classList.remove('dorme'), 170); }
});
// Campos: as frutas olham para onde se digita e fecham os olhos na senha escondida.
const cochilar = () => { const a = document.activeElement; document.querySelector('#porta')?.classList.toggle('discreto', a?.type === 'password'); };
document.addEventListener('focusin', ev => { const r = ev.target.getBoundingClientRect?.(); if (r && ev.target.matches('input')) olhar(r.left + 40, r.top + r.height / 2); cochilar(); });
document.addEventListener('focusout', () => setTimeout(cochilar, 0));
document.addEventListener('input', ev => { if (ev.target.closest?.('#porta')) { const r = ev.target.getBoundingClientRect(); olhar(r.left + Math.min(r.width, 24 + ev.target.value.length * 9), r.top + r.height / 2); } });

// Carregamento: fica na tela enquanto há espera. Nunca prende: tem limite e botão de pular.
async function carregar(espera, texto, minimo = 1300) {
  const c = document.querySelector('#carga'), w = ms => new Promise(r => setTimeout(r, ms)), fundo = [...document.querySelectorAll('#nav,#main,#barra,#porta')];
  c.innerHTML = `<div class="broto" data-marca>${marcaSvg()}</div><strong>Meus estudos</strong><p role="status">${texto}</p><small>Mexa o dedo ou o mouse: o guaraná olha para você</small><button class="b" hidden>Pular</button>`;
  c.classList.remove('sai'); c.hidden = false; fundo.forEach(n => { n.inert = true; });
  let preso = false; const solta = () => { preso = false; };
  c.onpointerdown = ev => { preso = !ev.target.closest('button'); }; addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
  const bt = c.querySelector('button'), pulou = new Promise(r => { bt.onclick = () => r(true); }), tb = setTimeout(() => { bt.hidden = false; }, 2500);
  const saiu = await Promise.race([Promise.all([Promise.race([espera, w(8000)]).catch(() => {}), w(minimo)]), pulou]);
  for (let i = 0; saiu !== true && preso && i < 100; i++) await Promise.race([w(100), pulou]);
  clearTimeout(tb); removeEventListener('pointerup', solta); removeEventListener('pointercancel', solta);
  fundo.forEach(n => { n.inert = false; }); c.classList.add('sai');
  await w(CALMO.matches ? 0 : 320); c.hidden = true; c.innerHTML = '';
}
