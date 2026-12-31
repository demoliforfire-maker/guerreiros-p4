// Pintura dos cenários: camadas em pixel art, fim de tarde e peças prontas (barraca, pinheiro, lampião, bambu…).
import { CLASSES } from './classes.js?v=02a47350ad';

export let W = 1600, H = 900; export const S = 4;            // 1 pixel de arte = 4 px de tela
export const MARINHO = '#1d2a5c';
export let cv, g;
// Pinta um cenário 1600x900 fora da tela (uma vez só) e devolve o canvas. Dentro de fn, use as funções deste arquivo.
export function pinta(fn, w = 1600, h = 900) {
  const antes = [cv, g, W, H];
  cv = document.createElement('canvas'); cv.width = W = w; cv.height = H = h; g = cv.getContext('2d');
  fn(); const pronto = cv; [cv, g, W, H] = antes; return pronto;
}

let sem = 11;
export const rnd = (a = 1, b) => { sem = (sem * 16807) % 2147483647; const r = sem / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
export const um = a => a[rnd(a.length) | 0];
export const semear = n => sem = n;

// ---- camadas ----
export function camada(s = S) {
  const c = document.createElement('canvas'); c.width = W / s; c.height = H / s;
  const x = c.getContext('2d', { willReadFrequently: true }); x.s = s;
  return x;
}
// endurece as bordas (pixel art de verdade) e, se pedir, põe contorno escuro
export function duro(x, contorno) {
  const { width: w, height: h } = x.canvas, img = x.getImageData(0, 0, w, h), d = img.data;
  for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : 0;
  if (contorno) {
    const cor = [1, 3, 5].map(i => parseInt(contorno.slice(i, i + 2), 16)), a = new Uint8ClampedArray(d);
    for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) {
      const i = (y * w + X) * 4;
      if (a[i + 3]) continue;
      if ((X > 0 && a[i - 1]) || (X < w - 1 && a[i + 7]) || (y > 0 && a[i - w * 4 + 3]) || (y < h - 1 && a[i + w * 4 + 3])) d.set([...cor, 255], i);
    }
  }
  x.putImageData(img, 0, 0);
}
export function cola(x, { blur = 0, alfa = 1, modo = 'source-over', sombra } = {}) {
  g.save(); g.imageSmoothingEnabled = false; g.globalAlpha = alfa; g.globalCompositeOperation = modo;
  if (blur) g.filter = `blur(${blur}px)`;
  if (sombra) { g.shadowColor = sombra; g.shadowBlur = 24; g.shadowOffsetY = 12; }
  g.drawImage(x.canvas, 0, 0, W, H); g.restore();
}
// desenha numa camada nova, endurece e compõe
export function peca(fn, { contorno = '#1b0f16', s = S, ...op } = {}) {
  const x = camada(s); fn(x); duro(x, contorno); cola(x, op);
}

// ---- primitivas (coordenadas de pixel de arte) ----
export const ret = (x, cor, a, b, w, h) => { x.fillStyle = cor; x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); };
export function poli(x, cor, pts) { x.fillStyle = cor; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); }
export function bola(x, cor, a, b, rx, ry = rx) { x.fillStyle = cor; x.beginPath(); x.ellipse(a, b, rx, ry, 0, 0, 7); x.fill(); }
export function linha(x, cor, pts, l = 1) { x.strokeStyle = cor; x.lineWidth = l; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); }
export function vara(x, a, b, r = 4) { // bambu com nós
  linha(x, '#6e6826', [a, b], r); linha(x, '#b9a843', [a, b], r * .7); linha(x, '#eadb76', [[a[0] - r * .15, a[1] - r * .15], [b[0] - r * .15, b[1] - r * .15]], Math.max(1, r * .22));
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]) / 18 | 0, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
  for (let i = 1; i <= n; i++) { const t = i / (n + 1), px = a[0] + dx * t, py = a[1] + dy * t; linha(x, '#5d5520', [[px - dy / L * r / 2, py + dx / L * r / 2], [px + dy / L * r / 2, py - dx / L * r / 2]], 1); }
}
export function amarra(x, a, b, r = 4) { for (const k of [1, -1]) { linha(x, '#8a6a3a', [[a - r, b - r * k], [a + r, b + r * k]], 3); linha(x, '#ecd9a4', [[a - r, b - r * k], [a + r, b + r * k]], 1.6); } }

// ---- luz ----
export function luz(a, b, r, cor = '255,190,90', alfa = .55) { // coordenadas de tela
  const gr = g.createRadialGradient(a, b, 0, a, b, r);
  gr.addColorStop(0, `rgba(${cor},${alfa})`); gr.addColorStop(.4, `rgba(${cor},${alfa * .35})`); gr.addColorStop(1, `rgba(${cor},0)`);
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(a - r, b - r, r * 2, r * 2); g.restore();
}
export function nevoa(y, h, cor = '255,200,170', alfa = .3) {
  const gr = g.createLinearGradient(0, y - h / 2, 0, y + h / 2);
  gr.addColorStop(0, `rgba(${cor},0)`); gr.addColorStop(.5, `rgba(${cor},${alfa})`); gr.addColorStop(1, `rgba(${cor},0)`);
  g.fillStyle = gr; g.fillRect(0, y - h / 2, W, h);
}
export function lampiao(a, b, altura = 30) { // a,b = base (pixel de arte)
  peca(x => {
    vara(x, [a, b], [a, b - altura], 4); vara(x, [a, b - altura], [a + 9, b - altura], 3); amarra(x, a, b - altura, 3);
    ret(x, '#3a2418', a + 5, b - altura + 2, 9, 2); ret(x, '#ffd76a', a + 6, b - altura + 4, 7, 8); ret(x, '#fff4c4', a + 8, b - altura + 6, 3, 4);
    ret(x, '#3a2418', a + 5, b - altura + 12, 9, 2); ret(x, '#3a2418', a + 9, b - altura + 4, 1, 8);
  });
  luz((a + 9.5) * S, (b - altura + 8) * S, 170, '255,180,70', .7);
}
export function pinheiro(x, a, b, h, cores = ['#1f3a3c', '#2f5a45', '#6b8a46']) {
  ret(x, '#4a2a24', a - 2, b - h * .18, 4, h * .18);
  for (let i = 0; i < 4; i++) {
    const topo = b - h + i * h * .2, base = topo + h * .34, l = h * (.14 + i * .06);
    poli(x, cores[1], [[a, topo], [a + l, base], [a - l, base]]);
    poli(x, cores[0], [[a, topo], [a + l, base], [a + l * .15, base]]);
    linha(x, cores[2], [[a, topo + 1], [a - l + 2, base - 1]], 1.6); // contraluz do sol
    for (let k = 0; k < l / 2; k++) ret(x, um(cores), a + rnd(-l * .6, l * .6), base - rnd(h * .14), 2, 1);
  }
}
export function barraca(x, a, b, l, cor, sombra, claro) {
  poli(x, sombra, [[a, b - l * .75], [a + l, b - l * .1], [a + l * .75, b]]);
  poli(x, cor, [[a, b - l * .75], [a + l * .75, b], [a - l * .7, b]]);
  poli(x, '#2a1420', [[a, b - l * .45], [a + l * .25, b], [a - l * .25, b]]);
  poli(x, claro, [[a, b - l * .45], [a - l * .25, b], [a - l * .38, b]]);
  linha(x, claro, [[a, b - l * .75], [a - l * .7, b]], 2); linha(x, '#6d4526', [[a, b - l * .75], [a + l, b - l * .1]], 2);
  for (let i = 1; i < 4; i++) linha(x, sombra, [[a, b - l * .75], [a - l * .7 + l * 1.45 * i / 4, b]], .8);
}
export function bandeirolas(x, a, b, barriga = 14, n = 14) {
  const P = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * barriga];
  linha(x, '#3a2030', Array.from({ length: 21 }, (_, i) => P(i / 20)), 1);
  for (let i = 1; i < n; i++) { const [p, q] = P(i / n); poli(x, CLASSES[(i - 1) % 6].cor, [[p - 4, q], [p + 4, q], [p, q + 9]]); }
}
export function fogueira(a, b) { // pixel de arte
  peca(x => {
    linha(x, '#5a3420', [[a - 12, b + 1], [a + 10, b - 5]], 5); linha(x, '#6d4128', [[a + 12, b + 1], [a - 10, b - 5]], 5);
    for (const [cor, l, h] of [['#d8431f', 9, 26], ['#f58a1f', 7, 20], ['#ffd23f', 4, 13], ['#fff5c0', 2, 7]])
      poli(x, cor, [[a - l, b - 4], [a - l * .8, b - h * .5], [a - l * .2, b - h * .6], [a + l * .15, b - h], [a + l * .5, b - h * .55], [a + l, b - h * .6], [a + l * .85, b - 4]]);
    for (let i = 0; i < 6; i++) bola(x, um(['#8b7a80', '#6e5e68']), a - 13 + i * 5.2, b + 2, 3.4, 2.4);
  });
  luz(a * S, (b - 10) * S, 260, '255,140,40', .65);
  for (let i = 0; i < 14; i++) { g.fillStyle = '#ffd27a'; g.fillRect((a + rnd(-10, 10)) * S, (b - rnd(26, 52)) * S, 4, 4); }
}

// ---- cenário: céu, morros, mata e chão ----
export function cenario({ horizonte = 100, sol = [110, 62], barracas = true, trilha = true, chao = ['#5d6a34', '#55592f', '#6f7a38', '#3f4a2e'] } = {}) {
  const ceu = g.createLinearGradient(0, 0, 0, horizonte * S);
  ceu.addColorStop(0, '#3b3a78'); ceu.addColorStop(.42, '#8b5f98'); ceu.addColorStop(.72, '#e98a68'); ceu.addColorStop(1, '#ffd08a');
  g.fillStyle = ceu; g.fillRect(0, 0, W, H);
  luz(sol[0] * S, sol[1] * S, 620, '255,210,130', .75);
  peca(x => bola(x, '#fff0b8', sol[0], sol[1], 11), { contorno: null });
  peca(x => { for (let i = 0; i < 9; i++) { const a = rnd(400), b = rnd(8, horizonte * .45), l = rnd(20, 55); ret(x, '#ffb98a', a, b + 2, l, 2); ret(x, '#c9799c', a + 4, b, l * .7, 3); ret(x, '#c9799c', a + l * .3, b - 2, l * .3, 2); } }, { contorno: null, alfa: .7 });
  [['#8f6a96', '#e59a98', 34, 12, .021], ['#66507c', '#b9798a', 21, 10, .033], ['#45415e', '#8d7262', 9, 7, .051]].forEach(([cor, borda, alt, amp, f], i) => {
    peca(x => {
      for (let a = 0; a < 400; a += 3) {
        const y = Math.round((horizonte - alt - Math.sin(a * f + i * 2.1) * amp - Math.sin(a * f * 2.7 + i) * amp * .4) / 2) * 2;
        ret(x, cor, a, y, 3, 225 - y); ret(x, borda, a, y, 3, 2);
      }
    }, { contorno: null, blur: 3 - i });
    nevoa((horizonte - 6 + i * 3) * S, 120, '255,195,170', .28);
  });
  peca(x => { for (let a = -5; a < 410; a += rnd(7, 13)) pinheiro(x, a, horizonte + rnd(0, 6), rnd(20, 38), ['#2d3850', '#3c4a5c', '#8a7a68']); }, { contorno: null, blur: 1.5 });
  nevoa(horizonte * S, 110, '255,205,165', .42);
  peca(x => {
    ret(x, chao[0], 0, horizonte + 3, 400, 225);
    for (let i = 0; i < 200; i++) { const y = rnd(horizonte + 4, 225), k = (y - horizonte) / 125; bola(x, um(chao), rnd(400), y, 6 + k * 24 * rnd(), 1 + k * 7 * rnd()); }
    for (let i = 0; i < 1800; i++) { const y = rnd(horizonte + 4, 225); ret(x, um(['#8a9a44', '#3f4a2e', '#a08c44']), rnd(400), y, 1, 1 + (y - horizonte) / 60); }
    if (trilha) {
      poli(x, '#9a6a3c', [[188, horizonte + 3], [204, horizonte + 3], [330, 225], [70, 225]]);
      for (let i = 0; i < 900; i++) { const y = rnd(horizonte + 4, 225), k = (y - horizonte - 3) / (222 - horizonte), m = 196 + 4 * k, l = 8 + 122 * k; ret(x, um(['#b0804a', '#85582f', '#bd9258']), m + rnd(-l, l), y, 1 + k * 3, 1 + k); }
    }
  }, { contorno: null });
  const gr = g.createLinearGradient(0, horizonte * S, 0, H);
  gr.addColorStop(0, 'rgba(255,170,90,.28)'); gr.addColorStop(.5, 'rgba(255,150,80,0)'); gr.addColorStop(1, 'rgba(45,15,75,.38)');
  g.fillStyle = gr; g.fillRect(0, horizonte * S, W, H);
  peca(x => { for (const [a, h] of [[8, 70], [34, 52], [372, 64], [396, 80]]) pinheiro(x, a, horizonte + 18, h); }, { contorno: null });
  if (barracas) peca(x => {
    barraca(x, 62, horizonte + 17, 30, '#c9452f', '#8c2a35', '#f2804c');
    barraca(x, 338, horizonte + 14, 27, '#3e7390', '#2c4a6c', '#78b0b4');
    barraca(x, 300, horizonte + 6, 18, '#d9a64e', '#97703c', '#f4d488');
  });
  if (barracas) for (const [a, b] of [[62, horizonte + 14], [338, horizonte + 11]]) luz(a * S, b * S, 80, '255,170,70', .45);
}

// ---- acabamento ----
export function folhas(cantos = [[0, 225, 1], [400, 225, -1]], cores = ['#14202a', '#1f3030', '#3a4a2e']) { // primeiro plano desfocado
  peca(x => {
    for (const [a, b, d] of cantos) for (let i = 0; i < 46; i++) {
      const u = a + d * rnd(0, 46) * rnd(), h = rnd(10, 38) * (1 - Math.abs(u - a) / 70);
      poli(x, um(cores), [[u - 3, b + 4], [u + 4, b + 4], [u + d * rnd(-4, 14), b - h]]);
    }
  }, { contorno: null, blur: 7 });
}
export function acabamento({ poeira = 90 } = {}) {
  for (let i = 0; i < poeira; i++) {
    const a = rnd(W), b = rnd(H * .25, H * .95);
    g.fillStyle = `rgba(255,222,150,${rnd(.25, .8)})`; g.fillRect(a, b, 4, 4);
    if (i % 6 === 0) luz(a, b, 18, '255,200,110', .35);
  }
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const [a, l] of [[60, 90], [380, 150], [760, 70]]) {
    const gr = g.createLinearGradient(a, 0, a + 500, H);
    gr.addColorStop(0, 'rgba(255,205,130,.10)'); gr.addColorStop(1, 'rgba(255,205,130,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(a, 0); g.lineTo(a + l, 0); g.lineTo(a + l + 620, H); g.lineTo(a + 420, H); g.fill();
  }
  g.restore();
  const v = g.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, H * 1.15);
  v.addColorStop(0, 'rgba(20,6,35,0)'); v.addColorStop(1, 'rgba(20,6,35,.62)');
  g.fillStyle = v; g.fillRect(0, 0, W, H);
}

// ---- interface (resolução cheia) ----
export const fonte = (t, p = 800) => `${p} ${t}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
export function escreve(txt, a, b, { t = 30, cor = '#fff3da', p = 800, al = 'center', sombra = true } = {}) {
  g.font = fonte(t, p); g.textAlign = al; g.textBaseline = 'middle';
  if (sombra) { g.fillStyle = 'rgba(20,8,30,.75)'; g.fillText(txt, a + 2, b + 3); }
  g.fillStyle = cor; g.fillText(txt, a, b);
  return g.measureText(txt).width;
}
export const mede = (txt, t, p = 800) => { g.font = fonte(t, p); return g.measureText(txt).width; };
export function placa(a, b, w, h, { fundo = 'rgba(38,20,46,.93)', borda = '#ffc93c', esp = 4 } = {}) {
  const r = (cor, x, y, l, al) => { g.fillStyle = cor; g.fillRect(x + 8, y, l - 16, al); g.fillRect(x, y + 8, l, al - 16); g.fillRect(x + 4, y + 4, l - 8, al - 8); };
  g.fillStyle = 'rgba(20,6,35,.35)'; g.fillRect(a + 8, b + 10, w, h);
  r(borda, a, b, w, h); r(fundo, a + esp, b + esp, w - esp * 2, h - esp * 2);
}
export function botao(txt, a, b, w, h, { fundo = '#ffc93c', cor = '#2a1430', borda = '#fff0c2', t = 34 } = {}) {
  placa(a, b, w, h, { fundo, borda }); escreve(txt, a + w / 2, b + h / 2 + 1, { t, cor, sombra: false });
}
export function chip(rotulo, valor, a, b, extra) {
  const w = mede(rotulo, 26, 600) + mede(valor, 34) + (extra ? mede(extra, 22, 600) + 14 : 0) + 56;
  placa(a, b, w, 66);
  let x = a + 22;
  x += escreve(rotulo, x, b + 34, { t: 26, p: 600, al: 'left' }) + 12;
  x += escreve(valor, x, b + 34, { t: 34, cor: '#ffc93c', al: 'left' }) + 14;
  if (extra) escreve(extra, x, b + 35, { t: 22, p: 600, cor: '#d9c4e8', al: 'left' });
  return a + w + 16;
}
export function titulo(n, nome, a = 800, b = 52) {
  const w = mede(nome, 36) + 120;
  placa(a - w / 2, b - 34, w, 68);
  placa(a - w / 2 + 12, b - 23, 46, 46, { fundo: '#ffc93c', borda: '#ffc93c' });
  escreve(n, a - w / 2 + 35, b + 1, { t: 30, cor: '#2a1430', sombra: false });
  escreve(nome, a + 32, b + 1, { t: 36 });
}
