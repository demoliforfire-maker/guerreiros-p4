// Primeiro plano desfocado: galhos, folhagem, corda e caixote nas bordas.
import { acaso, pega } from './texturas-tiro.js?v=02a47350ad';

export function frente(cv, quadro, { W, H, pe }) {
  const E = pe ? 3 : 5; // tamanho do pixel na tela
  const w = Math.ceil(W / E), h = Math.ceil(H / E);
  const camada = document.createElement('canvas'); camada.width = w; camada.height = h;
  const c = camada.getContext('2d');
  const R = (cor, x, y, l = 1, a = 1) => { c.fillStyle = cor; c.fillRect(Math.round(x), Math.round(y), l, a); };
  const folha = (x, y, r, ang, cores) => {
    for (let t = -r; t <= r; t++) {
      const l = Math.round(r * .45 * (1 - (t / r) ** 2));
      for (let k = -l; k <= l; k++) R(k === -l ? cores[2] : k > 0 ? cores[0] : cores[1], x + Math.cos(ang) * t - Math.sin(ang) * k, y + Math.sin(ang) * t + Math.cos(ang) * k, 2, 2);
    }
  };
  const moita = (x, y, rx, ry, n) => {
    for (let i = 0; i < n; i++) {
      const a = acaso() * 6.28, d = Math.sqrt(acaso());
      folha(x + Math.cos(a) * d * rx, y + Math.sin(a) * d * ry, 5 + acaso() * 7, a + (acaso() - .5), pega([['#131a34', '#1d2c3c', '#e0a04c'], ['#101630', '#203440', '#35503e'], ['#18142c', '#2a2442', '#443458']]));
    }
  };
  const galho = (pts, esp) => { for (let i = 0; i < pts.length - 1; i++) for (let t = 0; t <= 1; t += .01) R('#1a1026', pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t, esp, esp); };
  const u = w / (pe ? 130 : 320);
  if (quadro !== 3) { galho([[-4, 2 * u], [24 * u, 9 * u], [46 * u, 6 * u]], 3); moita(12 * u, 3 * u, 24 * u, 10 * u, pe ? 40 : 60); }
  galho([[w + 4, 6 * u], [w - 30 * u, 8 * u]], 3); moita(w - 8 * u, 2 * u, 22 * u, 12 * u, pe ? 35 : 55);
  moita(2 * u, h, 30 * u, 16 * u, 75);
  moita(w - 2 * u, h, 34 * u, 18 * u, 85);
  // capim alto na borda de baixo
  for (let i = 0; i < 90; i++) {
    const esq = i % 2, x = esq ? acaso() * 62 * u : w - acaso() * 70 * u, a = 6 * u + acaso() * 12 * u, inc = (acaso() - .5) * .6;
    for (let y = 0; y < a; y++) R(y > a - 3 ? '#c89448' : '#141c32', x + y * inc, h - y, y < a / 2 ? 2 : 1, 1);
  }
  if (!pe && H > 500 && quadro !== 6 && quadro !== 7) { // celular deitado: o caixote cobriria o tanque
    // caixote e rolo de corda
    const bx = w - 40, by = h - 30;
    R('#1c0f20', bx - 1, by - 1, 34, 34); R('#4a2a2c', bx, by, 32, 32); R('#d8904a', bx, by, 32, 2);
    for (const y of [9, 20]) R('#2a1624', bx, by + y, 32, 2);
    for (let i = 0; i < 30; i++) R('#6a3c30', bx + i, by + i, 3, 2);
    for (let r = 0; r > 5; r -= 3) for (let a = 0; a < 6.28; a += .05) { R('#1c0f20', bx - 16 + Math.cos(a) * r, h - 8 + Math.sin(a) * r * .42 + 1, 3, 3); R(a > 3.3 && a < 6 ? '#e8c078' : '#8a6448', bx - 16 + Math.cos(a) * r, h - 8 + Math.sin(a) * r * .42, 2, 2); }
  }
  cv.width = W; cv.height = H;
  const x = cv.getContext('2d');
  x.imageSmoothingEnabled = false;
  if ('filter' in x) { x.filter = `blur(${pe ? 2.5 : 4}px)`; x.drawImage(camada, 0, 0, w * E, h * E); return; }
  // Safari não tem filter no canvas 2D: desfoca encolhendo e esticando
  const meia = document.createElement('canvas'); meia.width = Math.ceil(w * E / 6); meia.height = Math.ceil(h * E / 6);
  meia.getContext('2d').drawImage(camada, 0, 0, w * E / 6, h * E / 6);
  x.imageSmoothingEnabled = true; x.drawImage(meia, 0, 0, meia.width * 6, meia.height * 6);
}
