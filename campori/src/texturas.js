// Texturas pixeladas geradas em código.
import * as THREE from '../vendor/three.module.js';

let semente = 7;
export const acaso = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
const pega = a => a[acaso() * a.length | 0];

export function tex(w, h, pinta, repete) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  pinta(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repete) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repete); }
  return t;
}
const ret = (c, cor, x, y, w = 1, h = 1) => { c.fillStyle = cor; c.fillRect(x, y, w, h); };
const granula = (c, w, h, cores, n, tw = 1, th = 1) => {
  for (let i = 0; i < n; i++) ret(c, pega(cores), acaso() * w | 0, acaso() * h | 0, tw, th);
};

// chão: px/unidade = tam/lado
export function chao(tam, lado) {
  return tex(tam, tam, c => {
    const k = tam / lado, X = x => (x + lado / 2) * k, Z = z => (z + lado / 2) * k;
    ret(c, '#5f7a35', 0, 0, tam, tam);
    for (let i = 0; i < 260; i++) {
      c.fillStyle = pega(['#56702f', '#688338', '#728a3a', '#4f682e', '#7d8c3c']);
      c.beginPath(); c.ellipse(acaso() * tam, acaso() * tam, 8 + acaso() * 40, 5 + acaso() * 24, 0, 0, 7); c.fill();
    }
    granula(c, tam, tam, ['#86a044', '#48602a', '#94aa4c', '#54702e'], 16000, 2, 1);
    granula(c, tam, tam, ['#9db452', '#3f5626'], 7000, 1, 3);
    // trilha de terra até o alvo
    const terra = ['#a5763f', '#96682f', '#b58549', '#8a5f31', '#c09256'];
    for (let z = -13; z < 12; z += .12) {
      const meio = Math.sin(z * .32) * .5 - .3, larg = 2.1 + Math.sin(z * 1.3) * .25 + (z > 2 ? .7 : 0);
      for (let x = meio - larg; x < meio + larg; x += .1) {
        const borda = Math.abs(x - meio) / larg;
        if (borda > .7 && acaso() < (borda - .7) * 3) continue;
        ret(c, borda > .8 ? '#8d7436' : pega(terra.slice(0, 2)), X(x) | 0, Z(z) | 0, 3, 3);
      }
    }
    for (let i = 0; i < 2600; i++) {
      const z = -13 + acaso() * 25, x = Math.sin(z * .32) * .5 - .3 + (acaso() - .5) * 3.4;
      ret(c, pega(terra), X(x) | 0, Z(z) | 0, 2, 1);
      if (i % 14 === 0) { ret(c, '#bd9d70', X(x) | 0, Z(z) | 0, 2, 2); ret(c, '#6c4a28', X(x) | 0, (Z(z) | 0) + 2, 2, 1); }
    }
    // linha de tiro e florzinhas
    for (let x = -3.4; x < 2.8; x += .42) ret(c, '#f1e6c8', X(x) | 0, Z(5.1) | 0, 6, 3);
    for (let i = 0; i < 900; i++) {
      const x = X((acaso() - .5) * lado) | 0, y = Z((acaso() - .5) * lado) | 0;
      const mz = y / k - lado / 2;
      if (mz < 12 && Math.abs(x / k - lado / 2 - (Math.sin(mz * .32) * .5 - .3)) < 2.6) continue; // fora da trilha
      ret(c, '#3f5626', x, y + 2, 1, 2);
      ret(c, pega(['#fff2c4', '#ffd34d', '#f08a5a', '#e9e2ff']), x - 1, y, 3, 1); ret(c, '#ffd34d', x, y - 1, 1, 3);
    }
  });
}
export const folhagem = base => tex(64, 32, (c, w, h) => {
  ret(c, base[0], 0, 0, w, h);
  for (let y = -2; y < h; y += 4) for (let x = (y / 4 & 1) * 3; x < w; x += 6) {
    ret(c, base[1], x, y, 4, 3); ret(c, base[2], x + 1, y, 2, 1); ret(c, '#10261f', x, y + 3, 4, 1);
  }
  granula(c, w, h, [base[2], '#173328'], 120);
  ret(c, '#122a20', 0, h - 3, w, 1); for (let x = 0; x < w; x += 5) ret(c, base[1], x, h - 3, 2, 3);
}, [2, 1]);
export const lona = (cor, sombra, luz) => tex(48, 48, (c, w, h) => {
  ret(c, cor, 0, 0, w, h);
  granula(c, w, h, [sombra, luz], 260, 2, 1);
  for (let x = 0; x < w; x += 16) { ret(c, sombra, x, 0, 2, h); ret(c, luz, x + 2, 0, 1, h); }
  ret(c, sombra, 0, h - 5, w, 5); for (let x = 2; x < w; x += 6) ret(c, '#f3e2b8', x, h - 3, 2, 1);
});
export const bambu = () => tex(16, 64, (c, w, h) => {
  [['#8f8a32', 0, 3], ['#b9a843', 3, 4], ['#dccb63', 7, 3], ['#b9a843', 10, 3], ['#7a742a', 13, 3]].forEach(([cor, x, l]) => ret(c, cor, x, 0, l, h));
  for (let y = 8; y < h; y += 20) { ret(c, '#5d5520', 0, y, w, 2); ret(c, '#ecdc80', 0, y + 2, w, 1); }
  granula(c, w, h, ['#a89a3a', '#6e6826'], 50);
});
export const madeira = (r) => tex(32, 32, (c, w, h) => {
  ret(c, '#7a4a2a', 0, 0, w, h);
  granula(c, w, h, ['#8d5a34', '#66381f', '#9b6a3e'], 110, 1, 5);
  for (let x = 0; x < w; x += 8) ret(c, '#4a2815', x, 0, 1, h);
}, r);
export const palha = () => tex(64, 64, (c, w, h) => {
  ret(c, '#c99b43', 0, 0, w, h);
  granula(c, w, h, ['#e2bb5c', '#a67a2e', '#f0d27a', '#8a6224'], 700, 5, 1);
});
export const ceu = () => tex(2, 256, c => {
  const g = c.createLinearGradient(0, 0, 0, 256);
  [[0, '#4a4f8f'], [.14, '#8a6aa0'], [.26, '#e8906a'], [.36, '#ffc27a'], [.5, '#ffdca0'], [1, '#ffdca0']].forEach(s => g.addColorStop(...s));
  c.fillStyle = g; c.fillRect(0, 0, 2, 256);
});
export const nuvem = () => tex(64, 16, c => {
  for (const [cor, dy] of [['#ffd7a8', 1], ['#d890a0', 0]])
    [[4, 9, 56, 3], [12, 6, 30, 3], [20, 3, 14, 3], [36, 5, 18, 4], [0, 11, 40, 2]].forEach(([x, y, l, a]) => ret(c, cor, x, y + dy, l, a));
});
export const brilho = () => tex(64, 64, c => {
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,236,180,1)'); g.addColorStop(.3, 'rgba(255,170,70,.45)'); g.addColorStop(1, 'rgba(255,120,30,0)');
  c.fillStyle = g; c.fillRect(0, 0, 64, 64);
});
export const chama = fase => tex(16, 24, c => {
  for (const [cor, larg, alt] of [['#d8431f', 7, 21], ['#f58a1f', 5, 16], ['#ffd23f', 3.4, 11], ['#fff5c0', 1.8, 6]]) {
    for (let y = 0; y < alt; y++) {
      const t = y / alt, l = larg * (1 - t ** 1.6) * (t < .2 ? .7 + t * 1.5 : 1);
      const x = 8 + Math.sin(y * .7 + fase * 1.9) * t * 2.6;
      ret(c, cor, Math.round(x - l), 23 - y, Math.max(1, Math.round(l * 2)), 1);
    }
  }
});
