// App Android: o espaço "Colha o app" na tela de login, o alarme no relógio e o que muda quando o site roda dentro do app.
// O APK novo pede versão nova aqui e em android/projeto/app/build.gradle.
const VERSAO_APP = { nome: '1.0', mb: '0,9' }, PACOTE = 'br.com.haydenfernandes.meusestudos', APK = 'baixar/meusestudos.apk';
const pedidos = new URLSearchParams(location.search);
const dentroDoApp = (() => {
  let s = pedidos.get('origem') === 'android' || document.referrer.startsWith('android-app://' + PACOTE);
  try { if (s) sessionStorage.setItem('me-app', 1); else s = !!sessionStorage.getItem('me-app'); } catch { /* sem armazenamento */ }
  return s;
})();
let pediuApp = pedidos.has('app'), appInstalado = false;
let eAndroid = () => /Android/.test(navigator.userAgent);
const tipoApp = () => eIphone() ? 'iphone' : eAndroid() ? appInstalado ? 'tem' : 'android' : 'pc';
// Na web do Android, o Chrome conta se o app já está no aparelho.
if (eAndroid() && !dentroDoApp) navigator.getInstalledRelatedApps?.().then(l => { if (!l.length) return; appInstalado = true; const s = $('.colheita'); if (s) s.outerHTML = vApp(); }).catch(() => {});

const TX_APP = {
  android: ['Colha o app do Meus estudos', 'Tudo o que o site tem, na mesma conta, direto da tela do seu celular. E ele ainda cria o alarme de estudo no relógio.', 'Puxe a fruta até o celular', 'Baixar o app'],
  pc: ['Colha o app para o seu Android', 'Tudo o que o site tem, na mesma conta, direto da tela do celular. E ele ainda cria o alarme de estudo no relógio.', 'Puxe a fruta até o celular', 'Mostrar o código QR'],
  iphone: ['Leve seu guaraná no iPhone', 'O app é para Android. No iPhone, o ícone na tela de início abre em tela cheia e também recebe os avisos.', 'Puxe a fruta até o celular', 'Ver como fazer'],
  tem: ['O app já está neste celular', 'Seu guaraná está na tela inicial, com a mesma conta e o mesmo cronograma.', '', '']
};
const passosApp = t => ({
  android: `<ol><li><span><b>Abra o arquivo.</b> Toque na notificação do download ou procure meusestudos.apk em Downloads.</span></li><li><span><b>Permita a instalação.</b> O Android pergunta porque o app não vem da Play Store. Confira se o arquivo veio deste site.</span></li><li><span><b>Toque em Instalar</b> e entre com a sua conta.</span></li></ol><div class="lb"><button type="button" class="b" data-a="baixarapk">Baixar de novo</button></div>`,
  pc: `<p><b>Aponte a câmera do celular para o código.</b> A página do app abre nele, pronta para baixar.</p><div class="lb"><a class="b" href="${APK}" download>Baixar o APK neste computador</a></div>`,
  iphone: '<ol><li><span>Abra este site no <b>Safari</b>.</span></li><li><span>Toque em <b>Compartilhar</b> e em <b>Adicionar à Tela de Início</b>.</span></li><li><span>Abra pelo ícone novo e entre com a sua conta.</span></li></ol>',
  tem: `<div class="lb"><a class="b p" href="intent://haydenfernandes.com.br/meusestudos/?origem=android&amp;v=1#Intent;scheme=https;package=${PACOTE};end">Abrir o app</a></div>`
})[t];
const QR_APP = 'M0 0h7v1h-7zM8 0h1v1h-1zM10 0h2v1h-2zM14 0h1v1h-1zM16 0h1v1h-1zM18 0h4v1h-4zM23 0h1v1h-1zM26 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h1v1h-1zM10 1h3v1h-3zM14 1h1v1h-1zM17 1h1v1h-1zM20 1h1v1h-1zM23 1h2v1h-2zM26 1h1v1h-1zM32 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM11 2h1v1h-1zM13 2h4v1h-4zM18 2h3v1h-3zM24 2h1v1h-1zM26 2h1v1h-1zM28 2h3v1h-3zM32 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM8 3h2v1h-2zM11 3h2v1h-2zM15 3h1v1h-1zM18 3h1v1h-1zM22 3h1v1h-1zM24 3h1v1h-1zM26 3h1v1h-1zM28 3h3v1h-3zM32 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM9 4h3v1h-3zM16 4h3v1h-3zM21 4h2v1h-2zM24 4h1v1h-1zM26 4h1v1h-1zM28 4h3v1h-3zM32 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM10 5h1v1h-1zM15 5h2v1h-2zM18 5h1v1h-1zM21 5h1v1h-1zM24 5h1v1h-1zM26 5h1v1h-1zM32 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h1v1h-1zM24 6h1v1h-1zM26 6h7v1h-7zM8 7h3v1h-3zM12 7h1v1h-1zM14 7h6v1h-6zM24 7h1v1h-1zM0 8h1v1h-1zM2 8h2v1h-2zM5 8h3v1h-3zM10 8h1v1h-1zM15 8h4v1h-4zM21 8h1v1h-1zM23 8h1v1h-1zM26 8h1v1h-1zM29 8h1v1h-1zM31 8h2v1h-2zM1 9h2v1h-2zM5 9h1v1h-1zM7 9h4v1h-4zM12 9h2v1h-2zM16 9h2v1h-2zM19 9h3v1h-3zM23 9h1v1h-1zM26 9h2v1h-2zM29 9h4v1h-4zM0 10h2v1h-2zM4 10h1v1h-1zM6 10h3v1h-3zM11 10h3v1h-3zM18 10h1v1h-1zM20 10h1v1h-1zM23 10h1v1h-1zM25 10h5v1h-5zM31 10h2v1h-2zM0 11h5v1h-5zM7 11h1v1h-1zM11 11h2v1h-2zM15 11h1v1h-1zM17 11h1v1h-1zM20 11h1v1h-1zM22 11h1v1h-1zM24 11h1v1h-1zM27 11h1v1h-1zM29 11h1v1h-1zM0 12h7v1h-7zM10 12h1v1h-1zM14 12h1v1h-1zM16 12h1v1h-1zM19 12h2v1h-2zM22 12h1v1h-1zM25 12h1v1h-1zM28 12h2v1h-2zM31 12h1v1h-1zM0 13h1v1h-1zM5 13h1v1h-1zM7 13h1v1h-1zM10 13h1v1h-1zM14 13h1v1h-1zM17 13h1v1h-1zM20 13h1v1h-1zM22 13h1v1h-1zM27 13h1v1h-1zM31 13h1v1h-1zM1 14h1v1h-1zM4 14h1v1h-1zM6 14h2v1h-2zM10 14h4v1h-4zM17 14h1v1h-1zM19 14h3v1h-3zM24 14h1v1h-1zM26 14h1v1h-1zM28 14h2v1h-2zM0 15h4v1h-4zM9 15h1v1h-1zM11 15h2v1h-2zM14 15h2v1h-2zM21 15h1v1h-1zM23 15h1v1h-1zM25 15h2v1h-2zM29 15h2v1h-2zM0 16h4v1h-4zM5 16h2v1h-2zM8 16h1v1h-1zM20 16h3v1h-3zM25 16h2v1h-2zM28 16h1v1h-1zM30 16h1v1h-1zM1 17h1v1h-1zM3 17h1v1h-1zM5 17h1v1h-1zM8 17h2v1h-2zM12 17h1v1h-1zM15 17h2v1h-2zM20 17h1v1h-1zM22 17h5v1h-5zM28 17h2v1h-2zM31 17h2v1h-2zM2 18h3v1h-3zM6 18h1v1h-1zM8 18h2v1h-2zM11 18h1v1h-1zM14 18h3v1h-3zM18 18h1v1h-1zM20 18h2v1h-2zM25 18h1v1h-1zM27 18h2v1h-2zM30 18h2v1h-2zM0 19h1v1h-1zM3 19h1v1h-1zM11 19h1v1h-1zM13 19h2v1h-2zM16 19h3v1h-3zM20 19h1v1h-1zM23 19h1v1h-1zM26 19h1v1h-1zM28 19h1v1h-1zM31 19h2v1h-2zM3 20h1v1h-1zM5 20h2v1h-2zM8 20h5v1h-5zM14 20h3v1h-3zM19 20h1v1h-1zM22 20h2v1h-2zM27 20h1v1h-1zM29 20h2v1h-2zM32 20h1v1h-1zM0 21h1v1h-1zM7 21h1v1h-1zM11 21h1v1h-1zM14 21h4v1h-4zM20 21h2v1h-2zM23 21h2v1h-2zM26 21h1v1h-1zM30 21h1v1h-1zM32 21h1v1h-1zM4 22h1v1h-1zM6 22h1v1h-1zM8 22h1v1h-1zM10 22h1v1h-1zM14 22h2v1h-2zM18 22h3v1h-3zM22 22h3v1h-3zM27 22h2v1h-2zM30 22h3v1h-3zM1 23h2v1h-2zM7 23h2v1h-2zM10 23h2v1h-2zM15 23h1v1h-1zM20 23h1v1h-1zM23 23h1v1h-1zM25 23h1v1h-1zM28 23h2v1h-2zM32 23h1v1h-1zM0 24h1v1h-1zM2 24h2v1h-2zM5 24h2v1h-2zM8 24h7v1h-7zM17 24h1v1h-1zM19 24h1v1h-1zM22 24h1v1h-1zM24 24h5v1h-5zM31 24h2v1h-2zM8 25h2v1h-2zM12 25h5v1h-5zM19 25h1v1h-1zM21 25h2v1h-2zM24 25h1v1h-1zM28 25h2v1h-2zM0 26h7v1h-7zM8 26h2v1h-2zM12 26h1v1h-1zM17 26h3v1h-3zM21 26h1v1h-1zM23 26h2v1h-2zM26 26h1v1h-1zM28 26h1v1h-1zM0 27h1v1h-1zM6 27h1v1h-1zM8 27h2v1h-2zM14 27h1v1h-1zM16 27h5v1h-5zM23 27h2v1h-2zM28 27h5v1h-5zM0 28h1v1h-1zM2 28h3v1h-3zM6 28h1v1h-1zM10 28h1v1h-1zM13 28h1v1h-1zM15 28h5v1h-5zM22 28h7v1h-7zM30 28h2v1h-2zM0 29h1v1h-1zM2 29h3v1h-3zM6 29h1v1h-1zM8 29h5v1h-5zM14 29h1v1h-1zM16 29h1v1h-1zM19 29h1v1h-1zM22 29h2v1h-2zM27 29h1v1h-1zM29 29h1v1h-1zM31 29h2v1h-2zM0 30h1v1h-1zM2 30h3v1h-3zM6 30h1v1h-1zM8 30h1v1h-1zM13 30h1v1h-1zM15 30h4v1h-4zM20 30h1v1h-1zM24 30h1v1h-1zM26 30h2v1h-2zM29 30h2v1h-2zM0 31h1v1h-1zM6 31h1v1h-1zM9 31h3v1h-3zM17 31h2v1h-2zM20 31h1v1h-1zM24 31h2v1h-2zM27 31h2v1h-2zM32 31h1v1h-1zM0 32h7v1h-7zM8 32h2v1h-2zM11 32h3v1h-3zM16 32h4v1h-4zM21 32h1v1h-1zM23 32h1v1h-1zM26 32h1v1h-1zM28 32h3v1h-3z';
const PE = [128, 176], RAMO = [128, 40], alvoApp = t => t === 'pc' ? [390, 116, 1.05] : [390, 214, 1.9];
const caule = (x, y) => `M${RAMO[0]} ${RAMO[1]}Q${RAMO[0] + 10} ${(RAMO[1] + y - 60) / 2} ${x} ${y - 58}`;

function vApp() {
  if (dentroDoApp) return '';
  const t = tipoApp(), [h, p, dica, bt] = TX_APP[t], ja = t === 'tem', [ax, ay, ak] = alvoApp(t);
  return `<section class="colheita" id="app" data-t="${t}" data-est="${ja ? 'colhido' : 'pe'}" aria-labelledby="app-t"><div class="cena"><svg viewBox="0 0 520 420" aria-hidden="true">
<g fill="none" stroke="#17905c" stroke-width="9" stroke-linecap="round"><path d="M-420 8C-300 70-160-20-20 30S120 14 200 34 262 20 390 150"/><path d="M52 44C46 74 42 88 42 104" stroke-width="6"/><path d="M214 34C226 62 226 72 226 88" stroke-width="6"/></g>
<g fill="#17905c"><path d="M150 30C166-14 214-18 246-4 232 34 194 50 150 30Z"/><path d="M22 40C-14 66-20 108-2 132 28 112 40 76 22 40Z"/></g>
<g class="fone"><rect x="284" y="34" width="212" height="440" rx="34" fill="#f6efdf"/><rect x="295" y="45" width="190" height="418" rx="25" fill="#ffc63a"/><rect x="362" y="55" width="56" height="9" rx="4.500" fill="#1c1447"/>
<g class="vaga"><circle cx="${ax}" cy="${ay}" r="${t === 'pc' ? 32 : 56}" fill="none" stroke="#1c1447" stroke-width="3.500" stroke-dasharray="7 8" stroke-linecap="round"/></g>
${t === 'pc' ? `<g class="chegou"><rect x="306" y="160" width="168" height="168" rx="16" fill="#fff"/><path transform="translate(318.500 172.500) scale(4.333)" fill="#1c1447" shape-rendering="crispEdges" d="${QR_APP}"/></g>` : `<g class="chegou"><rect x="322" y="300" width="136" height="13" rx="6.500" fill="#1c1447"/><rect x="348" y="324" width="84" height="10" rx="5" fill="#1c1447" opacity=".45"/></g>`}</g>
<path class="rumo" d="M176 236C210 300 262 304 ${ax - 66} ${ay + 34}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 13"/>
${fruta(42, 122, .9, '', 'dorme')}${fruta(226, 106, .9)}
<g class="balanca"><path class="caule" d="${caule(...PE)}" fill="none" stroke="#17905c" stroke-width="7" stroke-linecap="round"/><g class="colhe" transform="${ja ? `translate(${ax} ${ay}) scale(${ak})` : `translate(${PE}) scale(2.400)`}">${fruta(0, 0, 1, FOLHA, ja ? '' : 'dorme')}</g></g></svg>${dica ? `<p class="dica" aria-hidden="true">${dica}</p>` : ''}</div>
<div class="apt"><h2 id="app-t">${h}</h2><p>${p}</p><div class="passosapp" aria-live="polite">${ja ? passosApp(t) : `<div class="lb"><button type="button" class="b p grande" data-a="colher">${bt}</button></div>`}</div>${t === 'iphone' ? '' : `<p class="peq">Versão ${VERSAO_APP.nome}, ${VERSAO_APP.mb} MB. Grátis, para Android 7 ou mais novo.</p>`}</div></section>`;
}
const btApp = () => dentroDoApp ? '' : `<button type="button" class="b irapp" data-a="irapp"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2.500" width="12" height="19" rx="3"/><path d="M12 7v7M9 11.500l3 3 3-3"/></svg>${eIphone() ? 'Colocar no iPhone' : eAndroid() ? 'Baixar o app' : 'Baixar o app para Android'}</button>`;

function baixarApk() { const a = document.createElement('a'); a.href = APK; a.download = 'meusestudos.apk'; document.body.append(a); a.click(); a.remove(); }
const porFruta = (s, x, y, k, g = 0) => s.querySelector('.colhe').setAttribute('transform', `translate(${x} ${y}) rotate(${g}) scale(${k})`);
// A fruta voa do ponto em que está até o celular e abre o olho lá dentro.
function colher(s = $('.colheita'), de = PE) {
  if (!s || s.dataset.est === 'colhido' || s.dataset.est === 'voa') return;
  const t = s.dataset.t, [ax, ay, ak] = alvoApp(t), [x0, y0] = de; s.dataset.est = 'voa'; s.querySelector('.colhe .fr').classList.remove('dorme');
  const fim = () => {
    if (s.dataset.est === 'colhido') return;
    s.dataset.est = 'colhido'; porFruta(s, ax, ay, ak); s.querySelector('.passosapp').innerHTML = passosApp(t); const f = s.querySelector('.colhe .fr'); f.classList.add('dorme'); setTimeout(() => f.classList.remove('dorme'), 200);
  };
  if (t === 'android') baixarApk();      // já no toque: o navegador só aceita o download logo depois dele
  if (CALMO.matches) return fim();
  const ini = performance.now(), dur = 620; setTimeout(fim, dur + 400);      // garante o fim mesmo com a página em segundo plano
  requestAnimationFrame(function passo(agora) {
    if (s.dataset.est === 'colhido') return;
    const p = Math.min(1, Math.max(0, (agora - ini) / dur)), q = p * p * (3 - 2 * p); porFruta(s, x0 + (ax - x0) * q, y0 + (ay - y0) * q - Math.sin(p * Math.PI) * 60, 2.4 + (ak - 2.4) * q, 360 * q);
    if (p < 1) requestAnimationFrame(passo); else fim();
  });
}
// Puxar com o dedo ou o mouse: o cipó estica, solta e a fruta acompanha a mão.
document.addEventListener('pointerdown', ev => {
  const g = ev.target.closest?.('.colhe'), s = g?.closest('.colheita'); if (!s || s.dataset.est !== 'pe' || ev.button > 0) return;
  ev.preventDefault(); const svg = s.querySelector('svg'), m = svg.getScreenCTM().inverse(), pt = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(m), a = pt(ev), cl = s.querySelector('.caule'); let pos = PE, soltou = false, andou = 0;
  s.dataset.est = 'puxa'; try { g.setPointerCapture(ev.pointerId); } catch { /* evento de teste */ }
  const mexe = e => {
    if (e.pointerId !== ev.pointerId) return; const p = pt(e); pos = [Math.max(20, Math.min(500, PE[0] + p.x - a.x)), Math.max(50, Math.min(400, PE[1] + p.y - a.y))]; andou = Math.max(andou, Math.hypot(pos[0] - PE[0], pos[1] - PE[1]));
    if (!soltou && andou > 70) { soltou = true; s.classList.add('solta'); navigator.vibrate?.(20); }
    porFruta(s, pos[0], pos[1], 2.4); if (!soltou) cl.setAttribute('d', caule(...pos));
  };
  const larga = e => {
    if (e.pointerId !== ev.pointerId) return; for (const [n, f] of [['pointermove', mexe], ['pointerup', larga], ['pointercancel', larga]]) removeEventListener(n, f);
    s.dataset.est = 'pe'; cl.setAttribute('d', caule(...PE));
    if (e.type === 'pointerup' && (soltou || andou < 8)) return colher(s, pos);      // puxou até soltar, ou só tocou
    s.classList.remove('solta'); porFruta(s, ...PE, 2.4); s.querySelector('.colhe .fr').classList.add('dorme');
  };
  for (const [n, f] of [['pointermove', mexe], ['pointerup', larga], ['pointercancel', larga]]) addEventListener(n, f);
});
const dApp = () => abrir(`<div class="f dapp">${vApp().replaceAll('app-t', 'dlg-t').replace(' id="app"', '')}</div>`);
const irApp = () => $('#app')?.scrollIntoView({ behavior: CALMO.matches ? 'auto' : 'smooth', block: 'start' });
// Quem chega pelo código QR vai direto ao app.
function chegouPeloQr() {
  if (!pediuApp) return false; pediuApp = false;
  const p = new URLSearchParams(location.search); p.delete('app'); history.replaceState(null, '', location.pathname + (p.size ? '?' + p : '') + location.hash);
  if (dentroDoApp) return false; if (trancado()) irApp(); else dApp(); return true;
}
// Só o app consegue falar com o relógio do Android. Quem cria o alarme é o próprio aplicativo de relógio.
const linkAlarme = h => `intent://alarme?hora=${h.hora}&dias=${h.dias.join()}#Intent;scheme=meusestudos;package=${PACOTE};end`;
const vRelogio = h => dentroDoApp ? `<section><h3>Relógio</h3><p>O relógio do celular abre com o alarme pronto. Se você mudar o horário depois, apague o alarme antigo.</p><div class="lb"><a class="b" href="${e(linkAlarme(h))}">Criar alarme no relógio</a></div></section>` : eAndroid() ? '<section><h3>Relógio</h3><p>O app para Android cria o alarme no relógio do celular.</p><div class="lb"><button class="b" data-a="verapp">Ver o app</button></div></section>' : '';
const A_APP = { colher: () => colher($('#dlg').open ? $('#dlg .colheita') : $('#porta .colheita')), baixarapk: baixarApk, irapp: irApp, verapp: dApp };
