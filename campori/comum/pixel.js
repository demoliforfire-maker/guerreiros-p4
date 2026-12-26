// Mini rasterizador de pixel art: camadas com contorno próprio e contraluz.
export const CONTORNO = '#1b0f16';
export const mistura = (a, b, t) => {
  const n = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const x = n(a), y = n(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
export const escuro = (c, t = .3) => mistura(c, '#1a0c24', t);
export const claro = (c, t = .25) => mistura(c, '#fff4d6', t);

// Catmull-Rom por pontos [x, y, canto?]; canto = 1 quebra a curva ali
export function curva(pts, fechada) {
  const n = pts.length, sai = [], em = i => fechada ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < (fechada ? n : n - 1); i++) {
    const p1 = em(i), p2 = em(i + 1), p0 = p1[2] ? p1 : em(i - 1), p3 = p2[2] ? p2 : em(i + 2);
    for (let k = 0; k < 10; k++) {
      const t = k / 10, t2 = t * t, t3 = t2 * t;
      sai.push([0, 1].map(j => .5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t3)));
    }
  }
  if (!fechada) sai.push([pts[n - 1][0], pts[n - 1][1]]);
  return sai;
}

export class Grade {
  constructor(w, h, m = 0) { this.w = w; this.h = h; this.m = m; this.p = Array(w * h).fill(null); }
  le(x, y) { y += this.m; return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.p[y * this.w + x] : null; }
  poe(x, y, c) { x = Math.round(x); y = Math.round(y) + this.m; if (c && x >= 0 && y >= 0 && x < this.w && y < this.h) this.p[y * this.w + x] = c; }
  ret(c, x, y, w = 1, h = 1) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.poe(x + i, y + j, c); }
  // cor pode ser string ou função(nx, ny, x, y)
  elipse(cx, cy, rx, ry, cor) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny <= 1.04) this.poe(x, y, typeof cor === 'function' ? cor(nx, ny, x, y) : cor);
    }
  }
  // linhas horizontais: perfil = [[y, x0, x1], ...] interpolado
  perfil(pts, cor) {
    for (let k = 0; k < pts.length - 1; k++) {
      const [ya, a0, a1] = pts[k], [yb, b0, b1] = pts[k + 1];
      for (let y = ya; y <= yb; y++) {
        const t = yb === ya ? 0 : (y - ya) / (yb - ya);
        const x0 = Math.round(a0 + (b0 - a0) * t), x1 = Math.round(a1 + (b1 - a1) * t);
        for (let x = x0; x <= x1; x++) this.poe(x, y, typeof cor === 'function' ? cor((x - x0) / (x1 - x0 || 1), y, x, x0, x1) : cor);
      }
    }
  }
  // polilinha grossa; cor(t, lado): t 0..1, lado>0 = parte de baixo/trás
  membro(pts, w, cor) {
    const segs = pts.slice(1).map((b, i) => [pts[i], b, Math.hypot(b[0] - pts[i][0], b[1] - pts[i][1])]);
    const total = segs.reduce((s, q) => s + q[2], 0) || 1;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      let m = null, ant = 0;
      for (const [a, b, len] of segs) {
        const dx = b[0] - a[0], dy = b[1] - a[1];
        const u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (len * len || 1)));
        const ex = x - a[0] - u * dx, ey = y - a[1] - u * dy, d = Math.hypot(ex, ey);
        let nx = -dy / (len || 1), ny = dx / (len || 1);
        if (ny - nx * .5 < 0) { nx = -nx; ny = -ny; }
        if (d <= w / 2 && (!m || d < m.d)) m = { d, t: (ant + u * len) / total, lado: ex * nx + ey * ny };
        ant += len;
      }
      if (m) this.poe(x, y, typeof cor === 'function' ? cor(m.t, m.lado) : cor);
    }
  }
  matriz(m, x, y, pal, espelha) {
    m.forEach((lin, j) => [...lin].forEach((c, i) => {
      if (c !== '.') this.poe(x + (espelha ? lin.length - 1 - i : i), y + j, pal[c] ?? c);
    }));
  }
  // desenha uma peça numa grade limpa e cola por cima, com contorno
  peca(fn, contorno = CONTORNO) {
    const g = new Grade(this.w, this.h); fn(g);
    if (contorno) for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (g.le(x, y)) continue;
      if (g.le(x + 1, y) || g.le(x - 1, y) || g.le(x, y + 1) || g.le(x, y - 1)) this.p[y * this.w + x] = contorno;
    }
    g.p.forEach((c, i) => { if (c) this.p[i] = c; });
  }
  // ---- formas fechadas e mechas (sem antialias) ----
  // polígono cru, preenchido pelo centro do pixel; so = pinta só por cima do que já existe (sombra e brilho)
  preencher(poli, cor, so) {
    const ys = poli.map(p => p[1]);
    for (let y = Math.max(-this.m, Math.floor(Math.min(...ys))); y < Math.min(this.h - this.m, Math.ceil(Math.max(...ys))); y++) {
      const xs = [];
      for (let i = 0, j = poli.length - 1; i < poli.length; j = i++) {
        const [ax, ay] = poli[i], [bx, by] = poli[j];
        if ((ay > y + .5) !== (by > y + .5)) xs.push(ax + (y + .5 - ay) / (by - ay) * (bx - ax));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - .5); x + .5 <= xs[k + 1]; x++) if (!so || this.le(x, y)) this.poe(x, y, cor);
    }
  }
  forma(pts, cor, so) { this.preencher(curva(pts, true), cor, so); }
  linha(pts, cor, so) {
    const s = curva(pts);
    for (let i = 0; i + 1 < s.length; i++) {
      const [ax, ay] = s[i], [bx, by] = s[i + 1], n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
      for (let k = 0; k <= n; k++) { const x = Math.floor(ax + (bx - ax) * k / n), y = Math.floor(ay + (by - ay) * k / n); if (!so || this.le(x, y)) this.poe(x, y, cor); }
    }
  }
  // curva com largura que vai de w0 (raiz) a w1 (ponta)
  mecha(pts, w0, w1, cor, so) {
    const s = curva(pts), a = [], b = [];
    const acum = [0]; for (let i = 1; i < s.length; i++) acum.push(acum[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
    s.forEach(([x, y], i) => {
      const [px, py] = s[Math.max(0, i - 1)], [qx, qy] = s[Math.min(s.length - 1, i + 1)], d = Math.hypot(qx - px, qy - py) || 1;
      const t = acum[i] / (acum[s.length - 1] || 1), w = (w0 + (w1 - w0) * t ** 1.4) / 2, nx = -(qy - py) / d, ny = (qx - px) / d;
      a.push([x + nx * w, y + ny * w]); b.push([x - nx * w, y - ny * w]);
    });
    this.preencher(a.concat(b.reverse()), cor, so);
    if (w1 < 1.5) this.linha(pts, cor, so);
  }
  // peça com contorno colorido só onde há coisa embaixo (o contorno de fora vem de luz())
  parte(fn, contorno) {
    const g = new this.constructor(this.w, this.h, this.m); fn(g);
    for (let y = -this.m; y < this.h - this.m; y++) for (let x = 0; x < this.w; x++) {
      if (g.le(x, y) || !this.le(x, y) || contorno === null) continue;
      const v = g.le(x + 1, y) || g.le(x - 1, y) || g.le(x, y + 1) || g.le(x, y - 1);
      if (v) this.p[(y + this.m) * this.w + x] = contorno || escuro(v, .42);
    }
    g.p.forEach((c, i) => { if (c) this.p[i] = c; });
  }
  cola(o, dx = 0, dy = 0) { o.p.forEach((c, i) => { if (c) Grade.prototype.poe.call(this, i % o.w + dx, Math.floor(i / o.w) - o.m + dy, c); }); }
  // contorno de fora + contraluz dourado vindo de cima e do lado `lado` (-1 esquerda, 1 direita)
  luz(lado = -1, forca = .55, cor = '#ffd27a') {
    const fora = (x, y) => { const c = this.le(x, y); return !c || c === CONTORNO; };
    const borda = (x, y) => !this.le(x, y);
    const novo = this.p.slice();
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const c = this.le(x, y);
      if (!c) {
        if (this.le(x + 1, y) || this.le(x - 1, y) || this.le(x, y + 1) || this.le(x, y - 1)) novo[y * this.w + x] = CONTORNO;
        continue;
      }
      if (c === CONTORNO) continue;
      const ext = (dx, dy) => borda(x + dx, y + dy) || (fora(x + dx, y + dy) && borda(x + 2 * dx, y + 2 * dy));
      if (ext(lado, 0)) novo[y * this.w + x] = mistura(c, cor, forca);
      else if (ext(0, -1)) novo[y * this.w + x] = mistura(c, cor, forca * .75);
      else if (ext(-lado, 0)) novo[y * this.w + x] = mistura(c, '#4a3a8a', .3);
    }
    this.p = novo;
    return this;
  }
  tela() {
    const cv = document.createElement('canvas'); cv.width = this.w; cv.height = this.h;
    const ctx = cv.getContext('2d');
    this.p.forEach((c, i) => { if (c) { ctx.fillStyle = c; ctx.fillRect(i % this.w, i / this.w | 0, 1, 1); } });
    return cv;
  }
}
