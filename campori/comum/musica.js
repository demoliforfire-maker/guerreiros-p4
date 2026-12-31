// Música de fundo: uma por vez, em repetição, mais baixa que os efeitos. Quem toca é o mapa, também durante os jogos (eles abrem num quadro por cima).
import { aoMudar, carregaSom, contexto, estaMudo } from './som.js?v=02a47350ad';
// batidas por minuto de cada uma; todas têm 16 compassos, com 0,25 s de sobra de cada lado do arquivo (storyboard/musicas/para-o-jogo.py)
const BPM = { inicio: 92, tiro: 94, escalada: 132, labirinto: 76, estilingue: 126, uniforme: 112, bandeiras: 116, roleta: 128, cross: 150, mochila: 132, socorros: 108 };
const SOBRA = .25, VOLTA = id => 3840 / BPM[id];
export const APICE = 5 * 16 * 15 / 92; // segundo em que a música do início explode (compasso 6)
const guardadas = new Map(); // shortcut: ficam só a do início e a última; cada uma ocupa uns 15 MB aberta
export function carregaMusica(id) {
  if (!guardadas.has(id)) { for (const k of guardadas.keys()) if (k !== 'inicio') guardadas.delete(k); guardadas.set(id, carregaSom(`musica/${id}.mp3`).then(b => { if (!b) guardadas.delete(id); return b; })); }
  return guardadas.get(id);
}
let atual = null; // { id, vol, t0: instante (performance) em que o segundo zero tocaria, no, ganho }
function para(m, some = .5) {
  if (!m?.no) return;
  const { no, ganho } = m, t = contexto().currentTime; m.no = null;
  ganho.gain.cancelScheduledValues(t); ganho.gain.setValueAtTime(ganho.gain.value, t); ganho.gain.linearRampToValueAtTime(0, t + some); no.stop(t + some + .05);
}
async function tenta() {
  const m = atual, ac = contexto();
  if (!m) return;
  if (estaMudo() || document.hidden) return para(m, .1);
  if (m.no || ac?.state !== 'running') return;
  const b = await carregaMusica(m.id);
  if (!b || atual !== m || m.no || estaMudo() || document.hidden || ac.state !== 'running') return;
  const no = m.no = ac.createBufferSource(), g = m.ganho = ac.createGain(), volta = VOLTA(m.id), t = ac.currentTime;
  no.buffer = b; no.loop = true; no.loopStart = SOBRA / 2; no.loopEnd = SOBRA / 2 + volta;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(m.vol, t + .15);
  no.connect(g).connect(ac.destination); no.start(t, SOBRA + ((performance.now() - m.t0) / 1000 % volta + volta) % volta % (volta - SOBRA / 2));
}
// em: segundo da música onde começar
export function tocaMusica(id, { em = 0, vol = .3 } = {}) {
  if (atual?.id === id) { atual.vol = vol; if (atual.no) atual.ganho.gain.setTargetAtTime(vol, contexto().currentTime, .4); return; }
  para(atual); atual = BPM[id] ? { id, vol, t0: performance.now() - em * 1000 } : null; tenta();
}
export function pulaMusica(em) { const m = atual; if (!m) return; para(m, .15); atual = { ...m, no: null, t0: performance.now() - em * 1000 }; tenta(); }
aoMudar(tenta); document.addEventListener('visibilitychange', tenta);
if (typeof window !== 'undefined') window.__musica = { get tocando() { return atual?.no ? atual.id : null; }, get no() { return atual?.no; } }; // usado só pelos testes
