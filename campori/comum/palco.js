// Palco 2D: um canvas de tela cheia com "mundo" de altura e largura mínimas garantidas, laço de animação e toque.
// O mundo tem sempre pelo menos larg x alt visível; o que sobrar da tela aparece dos lados (ou em cima e embaixo).
export function criaPalco(cv, { larg = 1600, alt = 900, desenha, passo, toca, arrasta, solta, mao }) {
  const g = cv.getContext('2d'), v = { x: 0, y: 0, w: larg, h: alt, k: 1, retrato: false };
  function ajusta() {
    const W = innerWidth, H = innerHeight, d = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(W * d); cv.height = Math.round(H * d);
    const k = Math.min(W / larg, H / alt);
    Object.assign(v, { k, w: W / k, h: H / k, x: (larg - W / k) / 2, y: (alt - H / k) / 2, d, retrato: H > W });
  }
  const mundo = e => ({ x: e.clientX / v.k + v.x, y: e.clientY / v.k + v.y, id: e.pointerId });
  const ativos = new Map();
  cv.addEventListener('pointerdown', e => { if (e.button) return; const p = mundo(e); ativos.set(e.pointerId, p); try { cv.setPointerCapture(e.pointerId); } catch {} toca?.(p, e); });
  cv.addEventListener('pointermove', e => { const p = mundo(e), a = ativos.has(e.pointerId); if (a) ativos.set(e.pointerId, p); arrasta?.(p, a, e); if (mao && e.pointerType === 'mouse') cv.style.cursor = mao(p) ? (a ? 'grabbing' : 'pointer') : ''; }); // mao(p): dá para clicar aqui?
  // Safari: usa a última posição conhecida, porque o fim do toque pode vir sem coordenadas
  const fim = cancelado => e => { const p = ativos.get(e.pointerId); if (!p) return; ativos.delete(e.pointerId); solta?.(p, cancelado, e); };
  cv.addEventListener('pointerup', fim(false)); cv.addEventListener('pointercancel', fim(true));
  addEventListener('resize', ajusta); ajusta();
  let antes = 0, vivo = true;
  requestAnimationFrame(function laco(agora) {
    if (!vivo) return;
    const dt = Math.min(.05, Math.max(0, (agora - antes) / 1000)); antes = agora;
    passo?.(dt);
    g.setTransform(v.k * v.d, 0, 0, v.k * v.d, -v.x * v.k * v.d, -v.y * v.k * v.d);
    g.imageSmoothingEnabled = false; g.clearRect(v.x, v.y, v.w, v.h);
    desenha(g, v, dt);
    requestAnimationFrame(laco);
  });
  return { g, v, para() { vivo = false; } };
}
// guarda sprites já desenhados: fazer um personagem custa alguns milissegundos
const cache = new Map();
export function sprite(chave, faz) { let s = cache.get(chave); if (!s) cache.set(chave, s = faz()); return s; }
// animação em n desenhos: anima('eu-correr', 10, t, u => personagem(eu, 'correr', { t: u }))
export const anima = (chave, n, t, faz) => { const i = Math.floor(((t % 1) + 1) % 1 * n); return sprite(`${chave}:${i}`, () => faz(i / n)); };
// desenha o personagem com os pés em (x, y); esc = pixels do mundo por pixel do sprite (2 é o padrão dos cenários)
export function boneco(g, s, x, y, { esc = 2, espelho = false, giro = 0, sombra = true } = {}) {
  if (sombra) { g.fillStyle = 'rgba(25,8,40,.38)'; g.beginPath(); g.ellipse(x, y, 22 * esc, 4.5 * esc, 0, 0, 7); g.fill(); }
  g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(giro); g.scale(espelho ? -esc : esc, esc); g.drawImage(s, -s.width / 2, -(s.height - 4)); g.restore();
}
