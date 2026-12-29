// Mini tutorial da capa: cada passo é uma frase e uma cena animada de 320x200, em laço.
// passo = { texto, pc?, dur?, fixo?, cena(d, u) }  u: 0 a 1 dentro do laço; fixo: momento mostrado a quem pediu menos movimento.
import { boneco, anima, sprite } from './palco.js';
import { personagem } from './personagem.js';
import { visual } from './conta.js';
import { CLASSES } from './classes.js';
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, pc = matchMedia('(hover: hover) and (pointer: fine)').matches;
export const W = 320, H = 200, CHAO = 168;
export const entre = (u, a, b) => { const x = Math.max(0, Math.min(1, (u - a) / (b - a))); return x * x * (3 - 2 * x); };
export const mistura = (a, b, k) => a + (b - a) * k;
export const em = (u, a, b) => u >= a && u < b;
const TINTA = '#2a1430', PAPEL = '#fff3da', OURO = '#ffc83d';

function ferramentas(g) {
  const caixa = (x, y, w, h, fundo, borda = TINTA, esp = 2.5) => { g.fillStyle = fundo; g.strokeStyle = borda; g.lineWidth = esp; g.beginPath(); g.roundRect(x, y, w, h, 5); g.fill(); g.stroke(); };
  const texto = (t, x, y, tam = 17, cor = PAPEL, borda = true) => {
    g.font = `800 ${tam}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    if (borda) { g.lineWidth = 4; g.strokeStyle = TINTA; g.strokeText(t, x, y); } g.fillStyle = cor; g.fillText(t, x, y);
  };
  const bola = (x, y, r, cor, ry = r) => { g.fillStyle = cor; g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, 7); g.fill(); };
  const anel = (x, y, r, cor, l = 3) => { g.strokeStyle = cor; g.lineWidth = l; g.beginPath(); g.arc(x, y, Math.max(.1, r), 0, 7); g.stroke(); };
  const linha = (pts, cor, l = 3) => { g.strokeStyle = cor; g.lineWidth = l; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  const seta = (x0, y0, x1, y1, cor = OURO) => {
    const a = Math.atan2(y1 - y0, x1 - x0), p = k => [x1 - Math.cos(a + k) * 11, y1 - Math.sin(a + k) * 11];
    for (const [c, l] of [[TINTA, 9], [cor, 5]]) { linha([[x0, y0], [x1, y1]], c, l); linha([p(.6), [x1, y1], p(-.6)], c, l); }
  };
  const dedo = (x, y, aperta) => { // a ponta do dedo fica em (x, y)
    if (aperta) { anel(x, y, 13, 'rgba(255,255,255,.9)', 3); anel(x, y, 19, 'rgba(255,255,255,.4)', 2); }
    g.save(); g.translate(x, y + (aperta ? 0 : 5)); g.rotate(-.3);
    g.fillStyle = '#ffe3c4'; g.strokeStyle = TINTA; g.lineWidth = 2.5; g.lineJoin = 'round'; g.beginPath();
    g.roundRect(-5, -2, 10, 26, 5); g.roundRect(-7, 16, 25, 20, 7); g.stroke(); g.fill();
    g.strokeStyle = '#c99a72'; g.lineWidth = 1.5; g.beginPath(); for (const k of [6, 12]) { g.moveTo(k, 18); g.lineTo(k, 25); } g.stroke(); g.restore();
  };
  const cursor = (x, y, aperta) => {
    if (aperta) { anel(x, y, 11, 'rgba(255,255,255,.9)', 3); anel(x, y, 17, 'rgba(255,255,255,.4)', 2); }
    g.fillStyle = '#fff'; g.strokeStyle = TINTA; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); [[0, 0], [0, 20], [5, 16], [9, 24], [13, 22], [9, 14], [15, 14]].forEach(([a, b], i) => i ? g.lineTo(x + a, y + b) : g.moveTo(x + a, y + b)); g.closePath(); g.stroke(); g.fill();
  };
  const mouse = (x, y, lado, aperta) => { // desenho do mouse com um dos botões aceso
    caixa(x - 14, y - 20, 28, 40, PAPEL); g.save(); g.beginPath(); g.roundRect(x - 14, y - 20, 28, 40, 5); g.clip();
    if (lado) { g.fillStyle = aperta ? '#e0483a' : OURO; g.fillRect(lado === 'e' ? x - 14 : x, y - 20, 14, 17); } g.restore();
    linha([[x - 13, y - 3], [x + 13, y - 3]], TINTA, 2); linha([[x, y - 19], [x, y - 3]], TINTA, 2);
  };
  const botao = (t, x, y, w = 92, h = 34, on = false, cor = OURO, tam = 16) => { caixa(x - w / 2, y - h / 2 + 4, w, h, TINTA); caixa(x - w / 2, y - h / 2 + (on ? 3 : 0), w, h, on ? '#fff6c0' : cor); texto(t, x, y + (on ? 4 : 1), tam, TINTA, false); };
  return {
    g, pc, caixa, texto, bola, anel, linha, seta, dedo, cursor, mouse, botao,
    ponteiro: (x, y, aperta) => (pc ? cursor : dedo)(x, y, aperta),
    // botão na tela do celular; no computador, o botão do mouse que faz a mesma coisa
    comando(t, x, y, on, lado = 'e', w = 100) { if (pc) { mouse(x, y - 4, lado, on); texto(t.replace(/^[▲▼] /, ''), x, y + 27, 15); } else { botao(t, x, y, w, 36, on); dedo(x + w * .26, y + 6, on); } },
    fundo(chao = '#8a5a34') {
      const c = g.createLinearGradient(0, 0, 0, CHAO); c.addColorStop(0, '#463a78'); c.addColorStop(.6, '#b8678a'); c.addColorStop(1, '#ffb765'); g.fillStyle = c; g.fillRect(0, 0, W, H);
      g.fillStyle = '#6d4a80'; g.beginPath(); g.moveTo(0, 140); for (const [x, y] of [[50, 96], [100, 128], [160, 84], [225, 126], [275, 100], [320, 128]]) g.lineTo(x, y); g.lineTo(W, CHAO); g.lineTo(0, CHAO); g.fill();
      g.fillStyle = '#4a6a3a'; g.fillRect(0, CHAO - 22, W, 24); g.fillStyle = chao; g.fillRect(0, CHAO, W, H - CHAO); g.fillStyle = 'rgba(40,16,40,.3)'; g.fillRect(0, CHAO, W, 3);
    },
    noite(cor = '#3a2440') { g.fillStyle = cor; g.fillRect(0, 0, W, H); },
    quem(pose, x, y = CHAO + 4, { t = 0, esc = 1, espelho = false, giro = 0, sombra = true, quem = null, extra = {} } = {}) {
      const { classe, ...v } = visual(), v2 = quem || { ...v, classe: CLASSES.find(c => c.id === classe).cor };
      boneco(g, anima(`tut:${JSON.stringify([v2, extra])}:${pose}`, 8, t, k => personagem(v2, pose, { t: k, ...extra })), x, y, { esc, espelho, giro, sombra });
    },
    esfera(cor, x, y, r = 12) { bola(x, y, r + 1.5, TINTA); bola(x, y, r, cor); bola(x - r * .3, y - r * .35, r * .3, 'rgba(255,255,255,.75)'); },
    sim(x, y, k = 1) { bola(x, y, 13 * k, TINTA); bola(x, y, 11 * k, '#3fae5a'); linha([[x - 5 * k, y], [x - 1 * k, y + 5 * k], [x + 6 * k, y - 5 * k]], '#fff', 3.5 * k); },
    nao(x, y, k = 1) { bola(x, y, 13 * k, TINTA); bola(x, y, 11 * k, '#d8433a'); for (const s of [1, -1]) linha([[x - 5 * k, y - 5 * k * s], [x + 5 * k, y + 5 * k * s]], '#fff', 3.5 * k); },
    // cartão de pergunta: a resposta certa é a primeira da lista
    pergunta(q, ops, u, certa = .5) {
      caixa(34, 14, 252, 172, PAPEL); texto(q, 160, 36, 18, TINTA, false);
      ops.forEach((o, i) => { const on = !i && u > certa; caixa(50, 56 + i * 42, 220, 34, on ? '#a9e59a' : '#fffaf0'); texto(o, 160, 74 + i * 42, 17, TINTA, false); if (on) this.sim(250, 73, .8); });
    },
    sprite, visual,
  };
}

// monta o quadro e devolve { cv, mostra(passo) }
export function telaTutorial() {
  const cv = document.createElement('canvas'), k = 3; cv.width = W * k; cv.height = H * k; cv.className = 'tuto-cena'; cv.setAttribute('aria-hidden', 'true');
  const g = cv.getContext('2d'), d = ferramentas(g); let vez = 0;
  return { cv, mostra(p) {
    const minha = ++vez, inicio = performance.now(), dur = (p.dur || 4) * 1000;
    const pinta = u => { g.setTransform(k, 0, 0, k, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.clearRect(0, 0, W, H); g.save(); p.cena(d, u); g.restore(); };
    if (calmo) return pinta(p.fixo ?? .6);
    (function laco(agora) {
      if (minha !== vez || !cv.isConnected && agora > inicio + 500) return;
      if (cv.offsetParent) pinta(Math.max(0, agora - inicio) % dur / dur); else if (agora > inicio + 500) return; // saiu da capa: para de desenhar
      requestAnimationFrame(laco);
    })(inicio);
  } };
}
