// Artes paradas da Roleta e Foguete, pintadas uma vez: campo, roleta, foguete de garrafa PET, lançador, bomba e alvo.
import * as P from '../../comum/pintura.js?v=02a47350ad';
import { CLASSES } from '../../comum/classes.js?v=02a47350ad';

// campo do fim de tarde no tamanho pedido; hz = altura do horizonte em fração da tela
export const campo = (w, h, hz) => P.pinta(() => {
  P.semear(23);
  const W = w / 4, H = h / 4, z = Math.round(H * hz);
  const ceu = P.g.createLinearGradient(0, 0, 0, z * 4);
  ceu.addColorStop(0, '#2f2c66'); ceu.addColorStop(.45, '#8b5f98'); ceu.addColorStop(.75, '#e98a68'); ceu.addColorStop(1, '#ffd08a');
  P.g.fillStyle = ceu; P.g.fillRect(0, 0, w, h);
  P.luz(w * .62, z * 3.3, 560, '255,210,130', .75);
  P.peca(x => P.bola(x, '#fff0b8', W * .62, z - 40, 11), { contorno: null });
  P.peca(x => { for (let i = 0; i < W / 40; i++) { const a = P.rnd(W), b = P.rnd(8, z * .55), l = P.rnd(20, 55); P.ret(x, '#ffb98a', a, b + 2, l, 2); P.ret(x, '#c9799c', a + 4, b, l * .7, 3); } }, { contorno: null, alfa: .7 });
  [['#8f6a96', '#e59a98', 30, 12, .021], ['#66507c', '#b9798a', 18, 10, .033]].forEach(([cor, borda, alt, amp, f], i) => {
    P.peca(x => { for (let a = 0; a < W; a += 3) { const y = Math.round((z - alt - Math.sin(a * f + i * 2.1) * amp) / 2) * 2; P.ret(x, cor, a, y, 3, z - y + 8); P.ret(x, borda, a, y, 3, 2); } }, { contorno: null, blur: 2 - i });
    P.nevoa((z - 6 + i * 3) * 4, 110, '255,195,170', .28);
  });
  P.peca(x => { for (let a = -5; a < W + 10; a += P.rnd(7, 13)) P.pinheiro(x, a, z + P.rnd(0, 6), P.rnd(20, 36), ['#2d3850', '#3c4a5c', '#8a7a68']); }, { contorno: null, blur: 1 });
  P.peca(x => {
    P.ret(x, '#5d6a34', 0, z + 3, W, H);
    for (let i = 0; i < W * H / 450; i++) { const y = P.rnd(z + 4, H); P.bola(x, P.um(['#55592f', '#6f7a38', '#5d6a34']), P.rnd(W), y, P.rnd(5, 22), P.rnd(1, 5)); }
    for (let i = 0; i < W * H / 55; i++) { const y = P.rnd(z + 4, H); P.ret(x, P.um(['#8a9a44', '#3f4a2e', '#a08c44']), P.rnd(W), y, 1, 2); }
  }, { contorno: null });
  P.nevoa(z * 4, 100, '255,205,165', .4);
  const gr = P.g.createLinearGradient(0, z * 4, 0, h);
  gr.addColorStop(0, 'rgba(255,170,90,.25)'); gr.addColorStop(.5, 'rgba(255,150,80,0)'); gr.addColorStop(1, 'rgba(45,15,75,.4)');
  P.g.fillStyle = gr; P.g.fillRect(0, z * 4, w, h - z * 4);
  P.peca(x => { P.barraca(x, W * .13, z + 16, 24, '#3e7390', '#2c4a6c', '#78b0b4'); P.barraca(x, W * .86, z + 14, 22, '#c9452f', '#8c2a35', '#f2804c'); P.pinheiro(x, 6, z + 22, 66); P.pinheiro(x, W - 8, z + 18, 60); });
  P.peca(x => P.bandeirolas(x, [-6, z - 34], [W * .42, z - 40]), { contorno: '#1b0f16' });
  P.acabamento({ poeira: 40 });
}, w, h);

// roda de 6 classes: 460x460, centro no meio; feitas = classes que já saíram
export function roda(feitas) {
  const c = document.createElement('canvas'); c.width = c.height = 480; const g = c.getContext('2d'), R = 210;
  g.translate(240, 240); g.lineJoin = 'round';
  g.beginPath(); g.arc(0, 0, R + 22, 0, 7); g.fillStyle = '#6c4322'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#1b0f16'; g.stroke();
  CLASSES.forEach((k, i) => {
    const meio = -Math.PI / 2 + i * Math.PI / 3;
    g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, meio - Math.PI / 6, meio + Math.PI / 6); g.closePath(); g.fillStyle = k.cor; g.fill();
    if (feitas.includes(k.id)) { g.fillStyle = 'rgba(25,10,30,.6)'; g.fill(); }
    g.lineWidth = 5; g.strokeStyle = '#fff0c2'; g.stroke();
    g.save(); g.rotate(meio); if (Math.cos(meio) < -.01) g.rotate(Math.PI);
    const x = Math.cos(meio) < -.01 ? -125 : 125, nome = (feitas.includes(k.id) ? '✓ ' : '') + k.nome;
    // o nome cabe inteiro entre o miolo (raio 40) e a borda (raio 210)
    let t = 30; do g.font = `800 ${--t}px system-ui, -apple-system, sans-serif`; while (g.measureText(nome).width > R - 54 && t > 12);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(20,8,30,.75)'; g.fillText(nome, x + 2, 3); g.fillStyle = '#fff3da'; g.fillText(nome, x, 0);
    g.restore();
  });
  for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9; g.fillStyle = i % 2 ? '#fff0a0' : '#ffc93c'; g.fillRect(Math.cos(a) * (R + 11) - 6, Math.sin(a) * (R + 11) - 6, 12, 12); }
  g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fillStyle = '#ffc93c'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#1b0f16'; g.stroke();
  return c;
}

// foguete de garrafa PET deitado, bico para a direita (240x112; centro no meio)
export const foguete = () => P.pinta(() => P.peca(x => {
  P.poli(x, '#cf3b32', [[10, 9], [24, 9], [18, 14], [8, 14]]); P.poli(x, '#a32a2c', [[8, 14], [18, 14], [24, 19], [10, 19]]);
  P.ret(x, '#dbeef2', 16, 8, 30, 12); P.ret(x, '#5fb4de', 16, 14, 30, 6); P.ret(x, '#ffffff', 17, 9, 28, 2); P.ret(x, '#2f7fae', 16, 18, 30, 2);
  P.ret(x, '#cf3b32', 27, 8, 9, 12); P.ret(x, '#8c2a35', 27, 18, 9, 2); P.ret(x, '#ffc93c', 30, 12, 3, 4);
  P.poli(x, '#dbeef2', [[46, 8], [50, 10], [50, 18], [46, 20]]);
  P.poli(x, '#e0483a', [[50, 9], [55, 12], [57, 14], [55, 16], [50, 19]]);
  P.ret(x, '#b4b4bc', 12, 12, 5, 4); P.poli(x, '#cf3b32', [[12, 4], [22, 8], [12, 9]]);
}), 240, 112);

// lançador de bambu; a garrafa apoia em (110, 40)
export const lancador = () => P.pinta(() => {
  P.peca(x => { P.vara(x, [14, 46], [27, 12], 5); P.vara(x, [42, 46], [27, 12], 5); P.vara(x, [19, 34], [37, 34], 3); P.amarra(x, 27, 13, 4); });
}, 224, 200);

export const bomba = e => P.pinta(() => P.peca(x => {
  const y = Math.round(e * 9);
  P.ret(x, '#465070', 4, 24, 13, 16); P.ret(x, '#6a7aa4', 6, 24, 3, 16); P.ret(x, '#b4b4bc', 9, 8 + y, 3, 17 - y); P.ret(x, '#54362a', 2, 5 + y, 17, 4); P.ret(x, '#33201c', 1, 40, 19, 3);
}), 88, 180);

// alvo no chão com o kit de cordas (raios 180, 100 e 45 no jogo)
export const alvo = () => P.pinta(() => {
  P.peca(x => { P.bola(x, '#8a5a34', 100, 35, 96, 26); P.bola(x, '#f0e4c0', 100, 35, 90, 23); P.bola(x, '#2f6fd0', 100, 35, 70, 18); P.bola(x, '#f0e4c0', 100, 35, 45, 12); P.bola(x, '#cc2f1c', 100, 35, 25, 7); P.bola(x, '#f2b51d', 100, 35, 11, 3); }, { contorno: null });
  P.peca(x => { for (let r = 13; r > 3; r -= 3) for (const [cor, l] of [['#8a6a3a', 3.4], ['#ecd9a4', 1.6]]) { x.strokeStyle = cor; x.lineWidth = l; x.beginPath(); x.ellipse(100, 28, r, r * .55, 0, 0, 7); x.stroke(); } P.linha(x, '#ecd9a4', [[111, 31], [121, 37], [130, 33]], 2); });
}, 800, 260);
