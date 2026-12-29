// Sons do jogo: gravações curtas (audio/efeitos) e notas por WebAudio. Se o navegador bloquear, o jogo segue mudo.
let ac = null, mudo = false;
const ouvintes = new Set(), avisa = () => ouvintes.forEach(f => f());
try { mudo = localStorage.getItem('campori-mudo') === '1'; } catch {}
export const estaMudo = () => mudo, contexto = () => ac;
export const aoMudar = f => ouvintes.add(f); // mudou o botão de som, ou o navegador liberou o áudio
export function alternaMudo() {
  mudo = !mudo;
  try { localStorage.setItem('campori-mudo', mudo ? '1' : '0'); } catch {}
  avisa(); return mudo;
}
addEventListener('storage', e => { if (e.key === 'campori-mudo') { mudo = e.newValue === '1'; avisa(); } }); // o botão de um jogo aberto vale para o mapa
addEventListener('fullscreenchange', () => { if (ac) liga(); }); // no Safari do computador, entrar em tela cheia deixa o áudio parado
export function liga() {
  try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); ac.onstatechange = avisa; } if (ac.state !== 'running') ac.resume()?.catch(() => {}); } catch {}
}
// decodifica sem esperar o toque; null se faltar rede ou suporte
export const carregaSom = caminho => fetch(new URL('../audio/' + caminho, import.meta.url)).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(b => new OfflineAudioContext(1, 1, 44100).decodeAudioData(b)).catch(() => null);

const gravados = {}, TOMADAS = { arco: 2, flecha: 3, bate: 2, tambor: 3, passo: 3, vento: 3 };
export function preparaSons(...nomes) { return Promise.all(nomes.flatMap(n => TOMADAS[n] ? Array.from({ length: TOMADAS[n] }, (_, i) => n + (i + 1)) : n).map(async n => { gravados[n] ??= await carregaSom(`efeitos/${n}.mp3`); })); }
let vez = 0;
// toca a gravação; devolve false se ela ainda não chegou (quem chama usa a nota sintetizada)
function grava(nome, vol = .5, i = vez++) {
  const b = gravados[TOMADAS[nome] ? nome + (i % TOMADAS[nome] + 1) : nome];
  if (!b) return false;
  if (mudo || !ac) return true;
  if (ac.state !== 'running') { liga(); return true; }
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g).connect(ac.destination); s.start(); return true;
}
function nota(freq, fim, dur, tipo = 'square', vol = .08, quando = 0) {
  if (mudo || !ac) return;
  if (ac.state !== 'running') return liga();
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + quando;
  o.type = tipo; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(fim, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
}
const golpe = () => { nota(160, 50, .14, 'triangle', .3); nota(900, 200, .04, 'square', .05); };
export const som = {
  solta: () => { grava('arco', .7) || (nota(320, 70, .18, 'sawtooth', .12), nota(1400, 300, .3, 'triangle', .03)); },
  crava: () => { grava('flecha', .6) || golpe(); },
  bate: () => { grava('bate', .6) || golpe(); },
  certo: () => [523, 659, 784].forEach((f, i) => nota(f, f, .14, 'square', .06, i * .08)),
  errado: () => { nota(220, 180, .18); nota(165, 130, .25, 'square', .08, .14); },
  clique: () => nota(660, 500, .06, 'square', .04),
  mergulho: () => { grava('mergulho', .8) || golpe(); },
  torcida: (vol = .45) => { grava('torcida', vol); },
  risada: (vol = .5) => { grava('risada', vol); },
  foguete: () => { grava('foguete', .6) || nota(90, 400, .8, 'sawtooth', .1); },
  // abertura
  labareda: () => { grava('labareda', .7); }, passo: () => { grava('passo', .5); }, vento: (vol = .45) => { grava('vento', vol); },
  fogo: () => { grava('fogo', .9); }, grilos: () => { grava('grilos', .3); },
  tambor: i => { grava('tambor', .55, i) || nota(150 + i * 14, 48, .22, 'sine', .42); },
  pancada: () => { grava('pancada', .8) || golpe(); },
};
