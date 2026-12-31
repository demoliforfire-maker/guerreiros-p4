// Arte do cenário novo do Tiro ao Alvo (tudo desenhado em código).
import { mistura } from '../../comum/pixel.js?v=02a47350ad';

let semente = 11;
export const acaso = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
export const pega = a => a[acaso() * a.length | 0];
export const tela = (w, h, pinta) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; pinta(cv.getContext('2d'), w, h); return cv; };
const R = (c, cor, x, y, w = 1, h = 1) => { c.fillStyle = cor; c.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };

// pinheiro em camadas, luz vindo de `lado` (-1 esquerda)
export function pinheiro(tom, lado = -1, W = 72, H = 128) {
  const [escura, base, clara, ouro] = tom;
  return tela(W, H, c => {
    const m = W / 2, camadas = 7 + (acaso() * 3 | 0), torto = (acaso() - .5) * 6;
    R(c, '#3a2230', m - 3, H - 20, 6, 20); R(c, '#6b4030', m + (lado < 0 ? -3 : 1), H - 20, 2, 20);
    for (let k = camadas - 1; k >= 0; k--) {
      const t = k / (camadas - 1), y0 = 2 + t * (H - 46), alt = 16 + t * 12, larg = Math.min(m - 4, 7 + t * (m - 9) * (.85 + acaso() * .25));
      const cx = m + torto * (1 - t);
      for (let x = -larg; x <= larg; x++) {
        const u = Math.abs(x) / larg;
        const topo = y0 + u * u * alt * .35 + u * alt * .3;
        const fundo = y0 + alt * (.82 + .2 * u) + ((x + k * 3) % 5 === 0 ? 4 : (x + k) % 3 === 0 ? 2 : 0) + acaso() * 2;
        for (let y = topo; y < fundo; y++) {
          const v = (y - topo) / (fundo - topo);
          let cor = v > .72 ? escura : v < .3 && x * lado > -larg * .2 ? clara : base;
          if (acaso() < .14) cor = v > .5 ? escura : clara;
          if (x * lado > larg * .72 - 1 || (y - topo < 1.6 && x * lado > 0)) cor = ouro;
          else if (-x * lado > larg * .75) cor = mistura(escura, '#2a2460', .45);
          R(c, cor, cx + x, y);
        }
      }
    }
  });
}
// árvore de copa redonda, para quebrar a repetição
export function arvore(tom, lado = -1, W = 80, H = 104) {
  const [escura, base, clara, ouro] = tom;
  return tela(W, H, c => {
    R(c, '#3a2230', W / 2 - 4, H - 40, 8, 40); R(c, '#7a4a34', W / 2 + (lado < 0 ? -4 : 2), H - 40, 2, 40);
    const bolas = [[40, 24, 22], [22, 40, 19], [58, 40, 19], [40, 46, 24], [28, 58, 15], [54, 58, 15], [40, 32, 22]];
    for (const [x, y, r] of bolas) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      const d = Math.hypot(i, j) / r; if (d > 1 - acaso() * .12) continue;
      const luz = (i * lado - j) / r;
      R(c, luz > 1 && d > .7 ? ouro : luz > .5 ? clara : luz < -.6 ? escura : acaso() < .15 ? clara : acaso() < .15 ? escura : base, x + i, y + j);
    }
  });
}
// morro com serrilha de árvores e borda iluminada
export function morro(cor, luz, base, amp, freq, arvores, fase) {
  return tela(640, 128, (c, w, h) => {
    const g = c.createLinearGradient(0, h - base - amp, 0, h);
    g.addColorStop(0, cor); g.addColorStop(1, mistura(cor, '#e08c80', .24));
    let ant = 0, arv = 0;
    for (let x = 0; x < w; x++) {
      let y = h - base - amp * (.6 * Math.sin(x * freq + fase) + .3 * Math.sin(x * freq * 2.7 + fase * 3) + .1 * Math.sin(x * freq * 9));
      if (arvores) { if (x >= arv) { ant = arvores * (.35 + acaso()); arv = x + 3 + (acaso() * 5 | 0); } y -= Math.max(0, ant * (1 - Math.abs(x - (arv - 3)) / 3)); }
      y = Math.round(y);
      c.fillStyle = g; c.fillRect(x, y, 1, h - y);
      R(c, luz, x, y, 1, 2);
    }
  });
}
export const ceu = () => tela(8, 512, c => {
  const g = c.createLinearGradient(0, 0, 0, 512);
  [[0, '#2f3574'], [.2, '#5b4d8e'], [.33, '#b8678a'], [.42, '#f08a66'], [.5, '#ffb765'], [.58, '#ffe0a0'], [1, '#ffd9a0']].forEach(s => g.addColorStop(...s));
  c.fillStyle = g; c.fillRect(0, 0, 8, 512);
});
export const nuvem = () => tela(128, 32, c => {
  const bolas = Array.from({ length: 16 }, () => [14 + acaso() * 100, 16 + acaso() * 8, 5 + acaso() * 9]);
  for (const [cor, dy] of [['#ffd58c', 2], ['#e98a86', 0], ['#9a639a', -3]])
    for (const [x, y, r] of bolas) for (let j = -r; j <= r * .5; j += 1) { const l = Math.sqrt(r * r - j * j) * 1.7; R(c, cor, x - l, Math.min(y + j * .55, 24) + dy, l * 2, 1); }
});
export const halo = (r = 255, g = 225, b = 160) => tela(128, 128, c => {
  const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, `rgba(${r},${g},${b},1)`); gr.addColorStop(.25, `rgba(${r},${g - 60},${b - 80},.45)`); gr.addColorStop(1, `rgba(${r},${g - 100},${b - 110},0)`);
  c.fillStyle = gr; c.fillRect(0, 0, 128, 128);
});
export const nevoa = cor => tela(256, 64, c => {
  for (let i = 0; i < 90; i++) {
    const x = acaso() * 256, y = 24 + acaso() * 26, r = 10 + acaso() * 22;
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, cor + '30'); g.addColorStop(1, cor + '00');
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
});
// lago com o reflexo do sol (perto = embaixo)
export const lago = xSol => tela(512, 96, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#f6a878'); g.addColorStop(.3, '#a86a98'); g.addColorStop(1, '#353f78');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 620; i++) R(c, pega(['#c88aa8', '#7a5c98', '#ffc48a', '#2f3668']), acaso() * w, acaso() * h, 3 + acaso() * 16, 1);
  for (let y = 0; y < h; y += 2) for (let i = 0; i < 5; i++) {
    const l = 2 + acaso() * (26 - y * .15);
    R(c, i < 2 ? '#fff6c8' : '#ffc45a', xSol + (acaso() - .5) * (30 + y * .8) - l / 2, y, l, 1);
  }
  R(c, '#2c2a50', 0, 0, w, 2);
});
// chão pintado na grade da tela (pixels quadrados, do tamanho dos sprites) a partir do ponto do mundo de cada um.
// noChao(i, j) -> [x, z] | null; naGrade(x, z) -> [i, j]
export function chao(gw, gh, noChao, naGrade, trilhas, molhado) {
  const hash = (x, z) => { const h = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return h - Math.floor(h); };
  const ruido = (x, z) => {
    const i = Math.floor(x), j = Math.floor(z), s = t => t * t * (3 - 2 * t), u = s(x - i), v = s(z - j);
    return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
  };
  // < 1 é caminho
  const caminho = (x, z) => Math.min(...trilhas.map(([ax, az, bx, bz, larg]) => {
    const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    return Math.hypot(x - ax - dx * t, z - az - dz * t) / larg;
  })) + (ruido(x * 1.3, z * .7) - .5) * .3;
  const GRAMA = ['#506a32', '#5c7736', '#69833a', '#778e3e'], TERRA = ['#94683a', '#a67641', '#b5864c'];
  const terra = new Uint8Array(gw * gh);
  return tela(gw, gh, c => {
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const p = noChao(i, j); if (p && caminho(...p) < 1) terra[j * gw + i] = 1; }
    const e = (i, j) => i >= 0 && j >= 0 && i < gw && j < gh ? terra[j * gw + i] : 0;
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const p = noChao(i, j); if (!p) continue;
      const [x, z] = p; let cor;
      if (terra[j * gw + i]) {
        const n = ruido(x * 1.4 + 9, z * .55);
        cor = !e(i, j - 1) || !e(i - 1, j) || !e(i + 1, j) ? '#69472c' : !e(i, j - 2) ? '#8a5f36' : !e(i, j + 1) ? '#c99a5c' : TERRA[n < .36 ? 0 : n < .68 ? 1 : 2];
      } else {
        const n = ruido(x * .7, z * .3) * .7 + ruido(x * 2 + 5, z * .8) * .3;
        cor = e(i, j + 1) || e(i - 1, j) || e(i + 1, j) ? '#8a9c48' : e(i, j - 1) ? '#47602e' : GRAMA[n < .38 ? 0 : n < .52 ? 1 : n < .66 ? 2 : 3];
      }
      R(c, cor, i, j);
    }
    for (const [x, z, rx, rz] of molhado) for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const p = noChao(i, j); if (!p) continue;
      const d = ((p[0] - x) / rx) ** 2 + ((p[1] - z) / rz) ** 2;
      if (d < 1) R(c, d > .8 ? 'rgba(60,40,50,.3)' : 'rgba(55,40,80,.5)', i, j);
      if (d < .6 && j % 3 === 0 && ruido(i * .35, j) > .72) R(c, '#a9a0c8', i, j);
    }
    const sorteia = () => { const x = (acaso() - .5) * 24, z = -12 + acaso() * 20; return [x, z, ...naGrade(x, z).map(Math.round)]; };
    // folhinhas de grama
    for (let n = 0; n < 1100; n++) {
      const [x, z, i, j] = sorteia(); if (caminho(x, z) < 1.2) continue;
      const cor = n % 3 ? '#93a84a' : '#3f5a2e';
      R(c, cor, i, j); R(c, cor, i - 1, j - 1); R(c, cor, i + 1, j - 1);
    }
    // pedrinhas: soltas na terra e na beira do caminho
    for (let n = 0, postas = 0; n < 3000 && postas < 55; n++) {
      const [x, z, i, j] = sorteia(), d = caminho(x, z); if (d > 1.15 || d < .45 || acaso() < (d < .85 ? .7 : 0)) continue;
      const l = 2 + (acaso() * 2 | 0); postas++;
      R(c, '#553c30', i, j + 1, l, 1); R(c, '#b09a70', i, j, l, 1); R(c, '#ddc894', i, j - 1, l - 1, 1);
    }
    // flores pequenas em grupos
    for (let n = 0, grupos = 0; n < 400 && grupos < 46; n++) {
      const [x, z] = sorteia(); if (caminho(x, z) < 1.4) continue;
      const cor = pega(['#fff2c4', '#ffd34d', '#ff9a6a', '#d8c2ff']); grupos++;
      for (let k = 0, qt = 3 + (acaso() * 3 | 0); k < qt; k++) {
        const [i, j] = naGrade(x + (acaso() - .5) * .6, z + (acaso() - .5) * .9).map(Math.round);
        R(c, '#38542a', i, j + 1, 1, 2); R(c, cor, i - 1, j, 3, 1); R(c, cor, i, j - 1, 1, 3); R(c, cor === '#ffd34d' ? '#c06a20' : '#f0a830', i, j);
      }
    }
  });
}
// tufos em leque desenhados pixel a pixel: e = escuro, b = base, c = ponta clara
const LEQUES = [[
  '........c........',
  '...c....c....c...',
  '...cc...cb..cc...',
  'c...cb..cb..bc...',
  'cc..cb..bb.cb...c',
  '.bc..bb.bbcbb..cc',
  '..bbc.bbbbbb..cb.',
  '...bbcbbbebbcbb..',
  '....ebbebeebbe...',
  '.....eeeeeeee....',
], [
  '.....c.......',
  '.....cc...c..',
  '.c...bc..cc..',
  '.cc..bb..cb..',
  '..bc.bb.cbb.c',
  '..bbcbbcbbccb',
  '...bebbebbeb.',
  '....eeeeeee..',
]];
export const tufo = ([e, b, c_], k = 0) => { const m = LEQUES[k]; return tela(m[0].length, m.length, c => m.forEach((l, y) => [...l].forEach((p, x) => { if (p !== '.') R(c, { e, b, c: c_ }[p], x, y); }))); };
export const madeira = (tom = '#7a4a2a') => tela(48, 48, c => {
  R(c, tom, 0, 0, 48, 48);
  for (let i = 0; i < 260; i++) R(c, pega([mistura(tom, '#ffd9a0', .18), mistura(tom, '#1a0c24', .25), mistura(tom, '#ffd9a0', .08)]), acaso() * 48, acaso() * 48, 1, 3 + acaso() * 8);
  for (let x = 0; x < 48; x += 12) { R(c, mistura(tom, '#1a0c24', .55), x, 0, 1, 48); R(c, mistura(tom, '#ffd9a0', .3), x + 1, 0, 1, 48); R(c, '#2a1a20', x + 5, 4, 2, 2); R(c, '#2a1a20', x + 5, 42, 2, 2); }
});
export const metal = () => tela(32, 8, c => {
  R(c, '#57596a', 0, 0, 32, 8); R(c, '#9a9cb0', 0, 0, 32, 2); R(c, '#2e2c3c', 0, 6, 32, 2);
  for (let x = 3; x < 32; x += 8) { R(c, '#c8c8d8', x, 3, 2, 2); R(c, '#2e2c3c', x + 1, 5, 2, 1); }
});
// vidro com água dentro (transparente)
export const vidro = () => tela(96, 48, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, 'rgba(150,232,240,.42)'); g.addColorStop(.5, 'rgba(50,140,190,.48)'); g.addColorStop(1, 'rgba(28,60,120,.66)');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  R(c, 'rgba(230,255,255,.95)', 0, 0, w, 1); R(c, 'rgba(140,230,240,.8)', 0, 1, w, 1);
  for (let i = 0; i < 46; i++) { const x = acaso() * w, y = 4 + acaso() * (h - 8); R(c, 'rgba(190,245,255,.45)', x, y, 3 + acaso() * 7, 1); R(c, 'rgba(190,245,255,.3)', x + 2, y + 1, 2, 1); }
  for (let i = 0; i < 26; i++) { const x = acaso() * w, y = 6 + acaso() * (h - 10); R(c, 'rgba(220,255,255,.7)', x, y, 1, 1); }
  for (const [x, l] of [[10, 5], [19, 2], [70, 3]]) for (let y = 3; y < h - 4; y++) R(c, 'rgba(255,240,215,.26)', x + (h - y) * .45, y, l, 1);
});
export const superficie = () => tela(96, 48, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5a62a8'); g.addColorStop(1, '#3fa2c0');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 150; i++) R(c, pega(['#bff4f4', '#2c6a98', '#ffd9a0', '#7fd0e0', '#fff6d8']), acaso() * w, acaso() * h, 3 + acaso() * 12, 1 + acaso());
});
export const lona = (cor, sombra, luz, listra) => tela(64, 64, c => {
  R(c, cor, 0, 0, 64, 64);
  for (let i = 0; i < 420; i++) R(c, pega([sombra, luz, cor]), acaso() * 64, acaso() * 64, 2, 1);
  for (let x = 0; x < 64; x += 21) { R(c, sombra, x, 0, 2, 64); R(c, luz, x + 2, 0, 1, 64); for (let y = 1; y < 64; y += 4) R(c, '#f3e2b8', x + 4, y, 1, 2); }
  if (listra) R(c, listra, 0, 14, 64, 6);
  R(c, sombra, 0, 54, 64, 10); R(c, '#2a1c28', 0, 62, 64, 2);
});
