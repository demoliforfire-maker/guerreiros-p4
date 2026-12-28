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
// chiado filtrado: fogo, vento e a pele do tambor
function ruido(dur, freq, vol, quando = 0) {
  if (mudo || ac?.state !== 'running') return;
  const n = Math.ceil(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + quando;
  s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  s.connect(f).connect(g).connect(ac.destination); s.start(t);
}
export const som = {
  solta: () => { nota(320, 70, .18, 'sawtooth', .12); nota(1400, 300, .3, 'triangle', .03); },
  crava: () => { nota(160, 50, .14, 'triangle', .3); nota(900, 200, .04, 'square', .05); },
  certo: () => [523, 659, 784].forEach((f, i) => nota(f, f, .14, 'square', .06, i * .08)),
  errado: () => { nota(220, 180, .18); nota(165, 130, .25, 'square', .08, .14); },
  // abertura
  fogo: () => { ruido(1.7, 380, .22); for (let i = 0; i < 9; i++) ruido(.03, 1800 + i * 160, .2, .15 + i * .15 + (i % 3) * .04); },
  grilos: () => { for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) nota(4300, 4200, .03, 'sine', .025, .1 + i * .36 + k * .05); },
  amanhece: () => { ruido(.7, 900, .1); [262, 330, 392, 523, 659, 784].forEach((f, i) => nota(f, f, .2, 'triangle', .1, i * .2)); },
  tambor: i => { nota(150 + i * 14, 48, .22, 'sine', .42); ruido(.05, 1400, .16); },
  fanfarra: () => [[392, 0], [523, .14], [659, .28], [784, .42], [659, .62], [784, .76]].forEach(([f, q], i) => { nota(f, f, i === 5 ? .7 : .2, 'square', .05, q); nota(f / 2, f / 2, i === 5 ? .7 : .2, 'triangle', .1, q); }),
  clique: () => nota(660, 500, .06, 'square', .04),
};
