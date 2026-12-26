// Fila de vozes: uma pessoa fala por vez, e a boca de quem fala se mexe junto.
import { audioDe } from './api.js';
import { avisar } from './ui.js';

const tocador = new Audio();
let fila = [];
let tocando = null;
export let ligada = localStorage.getItem('agentes.voz') !== 'nao';

export const marcar = (id, sim) => { for (const b of document.querySelectorAll(`[data-boneco="${CSS.escape(id)}"]`)) b.classList.toggle('falando', sim); };
export const falandoAgora = () => tocando;

export function ligar(sim) {
  ligada = sim;
  localStorage.setItem('agentes.voz', sim ? 'sim' : 'nao');
  if (!sim) calar();
}
export function calar() { fila = []; tocador.pause(); tocador.onended?.(); }

function tocar(src, id) {
  return new Promise((fim) => {
    const acabar = () => { tocador.onended = tocador.onerror = null; marcar(id, false); tocando = null; fim(); };
    tocador.onended = acabar; tocador.onerror = acabar;
    tocador.src = src;
    tocando = id;
    tocador.play().then(() => marcar(id, true), (e) => { if (e.name === 'NotAllowedError') avisar('Toque no botão de som para ouvir a equipe.'); acabar(); });
  });
}
export async function apresentar(id) { calar(); await tocar(`vozes/${id}.mp3`, id); }

let rodando = false;
export async function falar(id, texto) {
  if (!ligada) return;
  // Já pede o áudio da próxima fala enquanto a atual toca.
  const audio = audioDe(id, texto).catch((e) => { avisar(e.message); return null; });
  fila.push({ id, audio });
  if (rodando) return;
  rodando = true;
  while (fila.length) {
    const f = fila.shift();
    const blob = await f.audio;
    if (!blob || !ligada) continue;
    const url = URL.createObjectURL(blob);
    await tocar(url, f.id);
    URL.revokeObjectURL(url);
  }
  rodando = false;
}
// O iPhone só libera som depois de um toque.
export function destravar() {
  if (tocador.src) return;
  const mudo = Uint8Array.from(atob('UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='), (c) => c.charCodeAt(0));
  tocador.src = URL.createObjectURL(new Blob([mudo], { type: 'audio/wav' }));
  tocador.play().catch(() => {});
}
