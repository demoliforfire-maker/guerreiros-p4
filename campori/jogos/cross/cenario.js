// Camadas do Desbrava Cross, pintadas UMA vez. Cada camada repete na horizontal (paralaxe).
import { pinta, peca, ret, poli, bola, linha, vara, amarra, pinheiro, barraca, bandeirolas, lampiao, luz, nevoa, rnd, um, semear, placa, escreve, mede, acabamento, g, W, H } from '../../comum/pintura.js?v=02a47350ad';

// pinta um quadro 1600x900 e guarda só a faixa de y0 a y1
function faixa(y0, y1, fn, w = 1600) {
  const c = pinta(fn, w, 900), r = document.createElement('canvas');
  r.width = w; r.height = y1 - y0; r.getContext('2d').drawImage(c, 0, -y0);
  r.y0 = y0; return r;
}
const repete = (largura, fn) => { for (const d of [-largura, 0, largura]) fn(d); }; // o que passa da borda volta do outro lado

export function camadas() {
  semear(7);
  const ceu = faixa(0, 900, () => {
    const gr = g.createLinearGradient(0, 0, 0, 560);
    gr.addColorStop(0, '#3b3a78'); gr.addColorStop(.42, '#8b5f98'); gr.addColorStop(.72, '#e98a68'); gr.addColorStop(1, '#ffd08a');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    luz(860, 250, 620, '255,210,130', .75);
    peca(x => bola(x, '#fff0b8', 215, 62, 12), { contorno: null });
    peca(x => { for (let i = 0; i < 10; i++) { const a = rnd(360), b = rnd(30, 70), l = rnd(20, 50); ret(x, '#ffb98a', a, b + 2, l, 2); ret(x, '#c9799c', a + 4, b, l * .7, 3); ret(x, '#c9799c', a + l * .3, b - 2, l * .3, 2); } }, { contorno: null, alfa: .7 });
  });
  const morros = faixa(200, 640, () => {
    [['#8f6a96', '#e59a98', 88, 14, 3], ['#66507c', '#b9798a', 106, 12, 5]].forEach(([cor, borda, base, amp, f], i) => {
      peca(x => {
        const k = Math.PI * 2 / 400;
        for (let a = 0; a < 400; a += 2) {
          const y = Math.round((base - Math.sin(a * k * f + i * 2) * amp - Math.sin(a * k * f * 3 + i) * amp * .3) / 2) * 2;
          ret(x, cor, a, y, 2, 225 - y); ret(x, borda, a, y, 2, 2);
        }
      }, { contorno: null });
      nevoa((base + 14) * 4, 110, '255,195,170', .25);
    });
  });
  const mata = faixa(280, 660, () => {
    peca(x => {
      ret(x, '#2d3850', 0, 138, 400, 40);
      for (let a = 0; a < 400; a += rnd(7, 12)) { const h = rnd(22, 46), b = 140 + rnd(0, 6); repete(400, d => { semear((a * 97 | 0) + 1); pinheiro(x, a + d, b, h, ['#2d3850', '#3c4a5c', '#8a7a68']); }); }
    }, { contorno: null });
    nevoa(590, 130, '255,205,165', .34);
  });
  // acampamento: 3200 px, barracas, cerca de bambu, bandeirinhas e lampiões
  semear(23);
  const campo = faixa(330, 680, () => {
    peca(x => { ret(x, '#5d6a34', 0, 147, 800, 30); for (let i = 0; i < 500; i++) ret(x, um(['#8a9a44', '#3f4a2e', '#a08c44']), rnd(800), rnd(148, 170), 2, 1); }, { contorno: null });
    peca(x => {
      const cores = [['#c9452f', '#8c2a35', '#f2804c'], ['#d9a64e', '#97703c', '#f4d488'], ['#3e7390', '#2c4a6c', '#78b0b4']];
      [[60, 30], [175, 22], [330, 34], [470, 24], [600, 30], [720, 20]].forEach(([a, l], i) => barraca(x, a, 154, l, ...cores[i % 3]));
      for (const [a, h] of [[120, 70], [265, 56], [400, 76], [540, 62], [665, 80]]) pinheiro(x, a, 156, h);
    });
    peca(x => { for (let a = 0; a < 800; a += 40) vara(x, [a + 6, 164], [a + 6, 146], 2.5); vara(x, [-5, 150], [805, 150], 2); });
    peca(x => { for (const [a, b] of [[10, 190], [405, 590]]) bandeirolas(x, [a, 108], [b, 110], 12, 18); }, { contorno: null });
    for (const a of [2, 195, 400, 595]) lampiao(a, 165, 58);
  }, 3200);
  semear(31);
  const chao = faixa(620, 900, () => {
    peca(x => {
      ret(x, '#55702f', 0, 162, 400, 6);
      ret(x, '#9a6a3c', 0, 166, 400, 26); ret(x, '#c49257', 0, 166, 400, 2);
      ret(x, '#7a5030', 0, 188, 400, 8); ret(x, '#5e3d28', 0, 194, 400, 31);
      for (let i = 0; i < 700; i++) { const y = rnd(168, 225), a = rnd(400), c = um(['#b0804a', '#85582f', '#4a2e22']); repete(400, d => ret(x, c, a + d, y, 2, 1)); }
      for (let a = 0; a < 400; a += 7) { const h = rnd(2, 6); poli(x, um(['#6f8a38', '#8a9a44', '#3f5a2e']), [[a, 166], [a + 3, 166], [a + rnd(-2, 4), 166 - h]]); }
      ret(x, '#3f4a2e', 0, 212, 400, 13); for (let a = 0; a < 400; a += 4) poli(x, um(['#55702f', '#3f5a2e']), [[a - 2, 214], [a + 3, 214], [a, 214 - rnd(2, 7)]]);
    }, { contorno: null });
    const gr = g.createLinearGradient(0, 640, 0, 900);
    gr.addColorStop(0, 'rgba(255,170,90,.18)'); gr.addColorStop(.4, 'rgba(255,150,80,0)'); gr.addColorStop(1, 'rgba(45,15,75,.45)');
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = gr; g.fillRect(0, 620, W, 280); g.globalCompositeOperation = 'source-over';
  });
  // primeiro plano desfocado: reduz e amplia (funciona também no Safari, que não tem filter)
  semear(5);
  const folhas = faixa(720, 900, () => {
    peca(x => {
      for (const centro of [30, 150, 290]) for (let i = 0; i < 26; i++) {
        const a = centro + rnd(-20, 20), h = rnd(10, 34) * (1 - Math.abs(a - centro) / 30);
        poli(x, um(['#14202a', '#1f3030', '#3a4a2e']), [[a - 3, 228], [a + 4, 228], [a + rnd(-10, 10), 225 - h]]);
      }
    }, { contorno: null });
  });
  const frente = document.createElement('canvas'); frente.width = 320; frente.height = 36; frente.getContext('2d').drawImage(folhas, 0, 0, 320, 36);
  frente.y0 = 720;
  const luzes = faixa(0, 900, () => { semear(9); acabamento({ poeira: 0 }); });
  return { ceu, morros, mata, campo, chao, frente, luzes };
}

// ---- peças da pista (cada uma vira um canvas; "bx,by" é o ponto de apoio no chão) ----
function obra(w, h, fn) { const c = pinta(fn, w, h); return c; }
export function pecas() {
  const madeirite = alt => obra(96, alt + 24, () => {
    const a = alt / 4;
    peca(x => {
      vara(x, [6, a + 5], [6, 3], 2.5); vara(x, [18, a + 5], [18, 3], 2.5);
      poli(x, '#d9a860', [[4, 1], [20, 1], [20, a + 1], [4, a + 1]]); ret(x, '#f0c478', 4, 1, 16, 2); ret(x, '#8a5a34', 17, 3, 3, a - 2);
      for (let y = 6; y < a; y += 6) ret(x, '#b88648', 6, y, 9, 1);
      amarra(x, 6, 5, 2.5); amarra(x, 18, 5, 2.5);
    });
  });
  const tabua = obra(80, 24, () => peca(x => { ret(x, '#d9a860', 1, 1, 18, 3); ret(x, '#8a5a34', 1, 3, 18, 2); }));
  const poste = obra(48, 180, () => peca(x => { vara(x, [6, 44], [6, 4], 3.5); amarra(x, 6, 8, 3); }));
  const pneu = obra(144, 144, () => peca(x => {
    bola(x, '#211a26', 18, 18, 17); bola(x, '#453a4c', 16, 16, 14); bola(x, '#1a1420', 18, 18, 8);
    x.globalCompositeOperation = 'destination-out'; bola(x, '#000', 18, 18, 6); x.globalCompositeOperation = 'source-over';
    for (let k = 0; k < 10; k++) ret(x, '#7a6a80', 18 + Math.cos(k * .63) * 15 - 1, 18 + Math.sin(k * .63) * 15 - 1, 3, 2);
  }));
  const chegada = obra(560, 440, () => {
    peca(x => {
      for (const a of [8, 132]) { vara(x, [a, 110], [a, 6], 6); amarra(x, a, 18, 5); }
      ret(x, '#fff3da', 12, 14, 116, 24); ret(x, '#c03326', 12, 14, 116, 3); ret(x, '#c03326', 12, 35, 116, 3);
      for (let i = 0; i < 4; i++) { ret(x, '#2a1430', 14 + (i % 2) * 4, 19 + i * 4, 4, 4); ret(x, '#2a1430', 118 + (i % 2) * 4, 19 + i * 4, 4, 4); }
      bandeirolas(x, [8, 6], [132, 6], 6, 12);
    });
    escreve('CHEGADA', 280, 105, { t: 58, p: 900, cor: '#2a1430', sombra: false });
  });
  return { madeirite, tabua, poste, pneu, chegada };
}

export function placaTrecho(n, nome) {
  let w; pinta(() => { w = Math.ceil(mede(nome, 40) + 120); }, 4, 4);
  return pinta(() => {
    peca(x => { vara(x, [w / 8, 62], [w / 8, 18], 3); }, { contorno: '#1b0f16' });
    placa(0, 0, w - 8, 80); escreve(n, 38, 42, { t: 44, cor: '#ffc93c' }); escreve(nome, w / 2 + 22, 42, { t: 40 });
  }, w, 250);
}
