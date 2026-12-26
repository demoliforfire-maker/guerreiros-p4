// Sons curtos por WebAudio. Se o navegador bloquear, o jogo segue mudo.
let ac = null, mudo = false;
try { mudo = localStorage.getItem('campori-mudo') === '1'; } catch {}
export const estaMudo = () => mudo;
export function alternaMudo() {
  mudo = !mudo;
  try { localStorage.setItem('campori-mudo', mudo ? '1' : '0'); } catch {}
  return mudo;
}
export function liga() {
  try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch {}
}
function nota(freq, fim, dur, tipo = 'square', vol = .08, quando = 0) {
  if (mudo || !ac) return;
  if (ac.state !== 'running') { try { ac.resume()?.catch(() => {}); } catch {} return; }
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + quando;
  o.type = tipo; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(fim, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
}
export const som = {
  solta: () => { nota(320, 70, .18, 'sawtooth', .12); nota(1400, 300, .3, 'triangle', .03); },
  crava: () => { nota(160, 50, .14, 'triangle', .3); nota(900, 200, .04, 'square', .05); },
  certo: () => [523, 659, 784].forEach((f, i) => nota(f, f, .14, 'square', .06, i * .08)),
  errado: () => { nota(220, 180, .18); nota(165, 130, .25, 'square', .08, .14); },
  clique: () => nota(660, 500, .06, 'square', .04),
};
