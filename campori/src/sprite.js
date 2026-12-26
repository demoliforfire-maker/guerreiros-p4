// Desbravador em pixel art, camisa do clube. Reutilizável (Tiro, Cross, Labirinto).
// uso: quadros({pele, cabelo, classe, bone}) -> { frente_parado:[canvas...], lado_correr:[...], atirar:[...] }
export const LARG = 40, ALT = 48;

export const PELES = ['#f6c9a0', '#dea06f', '#b0744a', '#7d4c30'];
export const CABELOS = ['#2a1b14', '#5b3620', '#a86a2c', '#14121a'];
export const CLASSES = [
  { id: 'amigo', nome: 'Amigo', idade: 10, cor: '#2f6fd0' },
  { id: 'companheiro', nome: 'Companheiro', idade: 11, cor: '#cf3b32' },
  { id: 'pesquisador', nome: 'Pesquisador', idade: 12, cor: '#2f9950' },
  { id: 'pioneiro', nome: 'Pioneiro', idade: 13, cor: '#8d939c' },
  { id: 'excursionista', nome: 'Excursionista', idade: 14, cor: '#8a2444' },
  { id: 'guia', nome: 'Guia', idade: 15, cor: '#e9b41c' },
];

const mistura = (a, b, t) => {
  const n = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const x = n(a), y = n(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
const escuro = (c, t = .3) => mistura(c, '#1a0c24', t);
const claro = (c, t = .25) => mistura(c, '#fff4d6', t);
const CONTORNO = '#1b0f16';

function paleta(o) {
  return {
    s: o.pele, S: escuro(o.pele, .22), t: claro(o.pele),
    h: o.cabelo, H: escuro(o.cabelo, .4), g: claro(o.cabelo, .18),
    c: o.classe, C: escuro(o.classe, .34), l: claro(o.classe, .3),
    w: '#e8e6e1', v: '#c4c1bc', V: '#9f9c9c',
    k: '#17161b', K: '#34333d',
    r: '#c03326', R: '#86201c', o: '#e0602f',
    d: '#3c3f42', e: '#b03030', f: '#d0562c', q: '#b4b4b4',
    y: '#f2b51d', Y: '#b9780c', z: '#ffdc62',
    p: '#465070', P: '#30364e', n: '#5d688c',
    b: '#54362a', B: '#33201c', m: '#7d5438',
    i: '#1c1016', j: '#ffffff', u: '#8e3f38', x: '#e2806a',
    a: '#a06a34', A: '#6c4322', D: '#e9ddc0',
  };
}

// ---- matrizes desenhadas à mão ('.' = vazio) ----
const CABECA_F = [
  '....cccccc....',
  '..ccllcccccc..',
  '.cllccDDcccCc.',
  '.cccccDDccccC.',
  'CCCCCCCCCCCCCC',
  'hHHhhhHHhhhHHh',
  'hhgsshsssshshh',
  'hsssssssssssHh',
  'hsiisssssiisHh',
  '.sjisssssjisS.',
  '.sxsssssssxsS.',
  '..sssuuusssS..',
  '...sssssSSS...',
  '....SSSSSS....',
];
const CABECA_C = [
  '....cccccc....',
  '..ccllcccccc..',
  '.cllcccccccCc.',
  '.ccccCCCCcccC.',
  'CCCCCssssCCCCC',
  'hhggghhhhhhhhh',
  'hgghhhhggghhHh',
  'hhhhhhgghhhhHh',
  'shhghhhhhhgHHs',
  'shhhggHhhhhHHs',
  '.hhhhhhhhHHHH.',
  '..HhhHhhHhHH..',
  '...HHHHHHHH...',
  '....SSSSSS....',
];
const CABECA_L = [ // olhando para a direita
  '....cccccc....',
  '..ccllccccc...',
  '.cllccccccCc..',
  '.cccccccccCc..',
  'CCCCCCCCCCCCCC',
  'hhhhhhhhHHh...',
  'hghhhhhssssh..',
  'hhhhhhsssssss.',
  'Hhhhsssssiiss.',
  'HhhhSsssssjitt',
  '.Hhhssssssxss.',
  '..Hsssssssuu..',
  '...SSssssss...',
  '.....SSSS.....',
];
const TRONCO_F = [
  '..kkyssssykk..',
  '.kkyyyssyyykk.',
  'kkkwyyyyyywkkk',
  'kkwwwzyYwrrrrk',
  'kwwwwwyYwrwwrk',
  'wwwwwwddwrkkrw',
  'wwwwwddddwrrww',
  'wqwwddwwddwwqw',
  'wwwwwwwwwwwwww',
  'wqwwwweewwwwqw',
  'wwwwweeeewwwww',
  'vqwweewweewwqv',
  'vwwwwwwwwwwwwv',
  'vqwwwwffwwwwqv',
  'VvwwwffffwwwvV',
  '.VvvffvvffvvV.',
];
const TRONCO_C = [
  '..kkzyyyyykk..',
  '.kkyzyyyyyYkk.',
  'kkkwyyyyyYwkkk',
  'kkwwwyyyYwwwkk',
  'kwwwwwyYwwwwwk',
  'wwwwwwrrwwwwww',
  'wwwwwwrrwwwwww',
  'wqwwfwrrwfwwqw',
  'wwwwwffffwwwww',
  'wqwwwwddwwwwqw',
  'wwwwwddddwwwww',
  'vqwwddwwddwwqv',
  'vwwwwwwwwwwwwv',
  'vqwwwwddwwwwqv',
  'VvwwwddddwwwvV',
  '.VvvddvvddvvV.',
];
const TRONCO_L = [
  '...kkyyyyk..',
  '..kkkkyyyyy.',
  '.wkkkkkyyyww',
  '.wwkkkkkyYww',
  'wwwwkkkkkYwww',
  'wwwwwkkkwwkkw',
  'qwwwwwwwwwkkw',
  'wwwwwwwwwwwdw',
  'qwwwwwwwwwdd',
  'wwwwwwwwwwwe',
  '.wwwwwwwwwee',
  '.wwwwwwwwwwf',
  '.qwwwwwwwwff',
  '.wwwwwwwwwvw',
  '.vwwwwwwwvvV',
  '.VvvvvvvvvV.',
];
const BRACO_F = [
  '..kkk',
  '.okkk',
  'okokk',
  'okokk',
  'okokr',
  'kkkrr',
  'kkrrR',
  '.sss.',
  '.sss.',
  '.lcC.',
  '.sss.',
  '.tsS.',
  '..S..',
];

const nova = () => Array.from({ length: ALT }, () => Array(LARG).fill(null));
const poe = (g, x, y, c) => { if (x >= 0 && x < LARG && y >= 0 && y < ALT) g[y][x] = c; };
function matriz(g, m, x, y, espelha) {
  m.forEach((lin, j) => [...lin].forEach((c, i) => {
    if (c !== '.') poe(g, x + (espelha ? lin.length - 1 - i : i), y + j, c);
  }));
}
// membro: polilinha grossa; cor(t, lado) com t de 0 a 1 e lado>0 = parte de baixo/trás
function membro(g, pts, w, cor) {
  const segs = pts.slice(1).map((b, i) => [pts[i], b, Math.hypot(b[0] - pts[i][0], b[1] - pts[i][1])]);
  const total = segs.reduce((s, q) => s + q[2], 0) || 1;
  for (let y = 0; y < ALT; y++) for (let x = 0; x < LARG; x++) {
    let melhor = null, ant = 0;
    for (const [a, b, len] of segs) {
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (len * len || 1)));
      const ex = x - a[0] - u * dx, ey = y - a[1] - u * dy, d = Math.hypot(ex, ey);
      // normal apontando para baixo/esquerda
      let nx = -dy / (len || 1), ny = dx / (len || 1);
      if (ny - nx * .5 < 0) { nx = -nx; ny = -ny; }
      if (d <= w / 2 && (!melhor || d < melhor.d)) melhor = { d, t: (ant + u * len) / total, lado: ex * nx + ey * ny };
      ant += len;
    }
    if (melhor) g[y][x] = cor(melhor.t, melhor.lado);
  }
}
// cola uma peça por cima, com contorno próprio para separar volumes
function cola(base, peca) {
  for (let y = 0; y < ALT; y++) for (let x = 0; x < LARG; x++) {
    if (peca[y][x]) continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => peca[y + j]?.[x + i])) base[y][x] = 'O';
  }
  for (let y = 0; y < ALT; y++) for (let x = 0; x < LARG; x++) if (peca[y][x]) base[y][x] = peca[y][x];
}
const peca = fn => { const g = nova(); fn(g); return g; };
function tela(g, pal) {
  const cv = document.createElement('canvas');
  cv.width = LARG; cv.height = ALT;
  const ctx = cv.getContext('2d');
  for (let y = 0; y < ALT; y++) for (let x = 0; x < LARG; x++) {
    const c = g[y][x];
    if (c) { ctx.fillStyle = c === 'O' ? CONTORNO : pal[c]; ctx.fillRect(x, y, 1, 1); }
  }
  return cv;
}

const manga = sombraDentro => (t, l) => {
  if (t < .5) {
    if (l > .7) return sombraDentro && t > .42 ? 'R' : 'r';
    if (t > .04 && t < .4 && l < -.9) return 'o';
    return l < -.4 ? 'K' : 'k';
  }
  if (t > .76 && t < .85) return l > 0 ? 'C' : 'c';
  return l > .7 ? 'S' : l < -1 ? 't' : 's';
};
const perna = frente => (t, l) => t > .84 ? (l > .8 ? 'B' : l < -.8 ? 'm' : 'b')
  : frente ? (l > .8 ? 'p' : l < -.9 ? 'n' : 'p') : 'P';
function bota(g, x, y, dir = 1) {
  matriz(g, dir > 0 ? ['bbm..', 'bbbbm', 'BBBBB'] : ['..mbb', 'mbbbb', 'BBBBB'], x - (dir > 0 ? 2 : 2), y - 1);
}

// ---- frente e costas ----
function reto(costas, { dy = 0, passo = null } = {}) {
  const g = nova();
  let le = 0, ld = 0, ae = 0, ad = 0, dx = 0;
  if (passo !== null) {
    const f = (passo + .5) / 6 * Math.PI * 2, s = Math.sin(f);
    le = Math.round(Math.max(0, s) * 3.4); ld = Math.round(Math.max(0, -s) * 3.4);
    ae = Math.round(-s * 2.2); ad = Math.round(s * 2.2);
    dy = Math.abs(s) > .7 ? -1 : 0;
    dx = Math.round(Math.cos(f)); // o corpo balança para o lado do apoio
  }
  for (const [x, sobe, esq] of [[14, le, true], [20, ld, false]]) {
    cola(g, peca(p => {
      matriz(p, esq ? ['nnpppp', 'nppppp', 'nppppP', 'nppPPP', 'nppPP.', 'nppPP.', 'nppPP.', 'nppPP.', 'mbbbB.', 'mbbbB.', 'mbbbB.', 'BBBBB.']
        : ['ppppPP', 'pppppP', 'nppppP', 'npppPP', '.nppPP', '.nppPP', '.nppPP', '.nppPP', '.mbbbB', '.mbbbB', '.mbbbB', '.BBBBB'], x, 34 - sobe);
    }));
  }
  cola(g, peca(p => matriz(p, costas ? TRONCO_C : TRONCO_F, 13 + dx, 19 + dy)));
  cola(g, peca(p => matriz(p, BRACO_F, 8 + dx, 21 + dy + ae)));
  cola(g, peca(p => matriz(p, BRACO_F, 27 + dx, 21 + dy + ad, true)));
  cola(g, peca(p => matriz(p, costas ? CABECA_C : CABECA_F, 13 + dx, 5 + dy)));
  return g;
}

// ---- lado (olhando para a direita) ----
function lado({ dy = 0, inc = 0, pernas, bracos, cabecaY = 0 }) {
  const g = nova();
  const [pt, pf] = pernas, [bt, bf] = bracos;
  const braco = (pts, atras) => cola(g, peca(p => membro(p, pts, 3, (t, l) => {
    const c = manga(true)(t, l);
    return atras ? ({ r: 'R', K: 'k', o: 'R', s: 'S', t: 'S', c: 'C' }[c] || c) : c;
  })));
  const umaPerna = (pts, frente) => cola(g, peca(p => {
    membro(p, pts, 4.6, perna(frente));
    const [x, y] = pts[pts.length - 1];
    bota(p, Math.round(x), Math.round(y));
  }));
  braco(bt.map(([x, y]) => [x, y + dy]), true);
  umaPerna(pt, false);
  umaPerna(pf, true);
  cola(g, peca(p => {
    TRONCO_L.forEach((lin, j) => matriz(p, [lin], 14 + Math.round(inc * (1 - j / 15)), 19 + dy + j));
  }));
  cola(g, peca(p => matriz(p, CABECA_L, 13 + inc, 5 + dy + cabecaY)));
  braco(bf.map(([x, y]) => [x, y + dy]), false);
  return g;
}

const paradoL = dy => lado({
  dy, pernas: [[[19, 34], [18, 39], [18, 44]], [[21, 34], [21, 39], [21.5, 44]]],
  bracos: [[[19, 22], [19, 27], [20, 32]], [[18, 22], [16, 27], [19, 31.5]]],
});
function correr(i) {
  // ciclo de 6: perna da frente e de trás defasadas em 3
  const P = [
    [[21, 34], [25, 38], [27, 43]], [[21, 34], [22, 39], [22, 44]], [[21, 34], [19, 39], [16, 43]],
    [[20, 34], [17, 38], [12, 41]], [[20, 34], [21, 38], [15, 39]], [[21, 34], [26, 37], [23, 42]],
  ];
  const A = [ // braço, oposto à perna
    [[19, 23], [15, 26], [12, 24]], [[19, 23], [17, 28], [15, 29]], [[19, 23], [20, 28], [23, 29]],
    [[19, 23], [24, 26], [27, 22]], [[19, 23], [23, 28], [27, 27]], [[19, 23], [19, 28], [20, 31]],
  ];
  const j = (i + 3) % 6;
  return lado({ dy: [0, 1, -1, 0, 1, -1][i], inc: 2, pernas: [P[j], P[i]], bracos: [A[j], A[i]] });
}
const pular = i => lado(i === 0 ? {
  dy: -4, inc: 1, pernas: [[[20, 29], [16, 33], [13, 36]], [[21, 29], [26, 31], [25, 37]]],
  bracos: [[[19, 22], [14, 21], [11, 17]], [[20, 23], [25, 21], [28, 16]]],
} : {
  dy: -3, inc: 0, pernas: [[[20, 30], [18, 36], [16, 41]], [[21, 30], [23, 35], [24, 40]]],
  bracos: [[[19, 22], [15, 25], [12, 24]], [[20, 23], [24, 26], [28, 24]]],
});
const abaixar = i => {
  const k = i === 0 ? 4 : 8;
  return lado({
    dy: k, inc: 1 + i, pernas: [[[19, 34 + k], [15, 41], [13, 44]], [[21, 34 + k], [26, 37 + i * 2], [24, 44]]],
    bracos: [[[19, 22], [17, 27], [20, 30]], [[19, 22], [21, 28], [26, 29 - i * 2]]],
  });
};

// arco: 0 preparar, 1 puxar (ancorado no queixo), 2 soltar
function atirar(i) {
  const g = nova();
  for (const [pts, fr] of [[[[17, 34], [15, 39], [13, 44]], false], [[[22, 34], [24, 39], [25.5, 44]], true]]) {
    cola(g, peca(p => { membro(p, pts, 4.8, perna(fr)); bota(p, Math.round(pts[2][0]), pts[2][1]); }));
  }
  const arco = i === 0 ? { x: 31, y: 28 } : { x: 34, y: 22 };
  cola(g, peca(p => matriz(p, TRONCO_F.map(l => l.slice(1, 13)), 13, 19)));
  const ponta = arco.x + (i === 1 ? -5 : -3);
  const nock = i === 1 ? 18 : ponta;
  const comp = i === 0 ? 10 : 19; // no preparar a flecha não sai do quadro
  membro(g, [[ponta, arco.y - 13], [nock, arco.y], [ponta, arco.y + 13]], 1, () => 'D');
  cola(g, peca(p => matriz(p, CABECA_L, 13, 5)));
  // braço da frente (segura o arco)
  cola(g, peca(p => membro(p, i === 0 ? [[24, 22], [28, 27], [32, 28]] : [[23, 22], [29, 22], [35, 22]], 3.4, manga(true))));
  cola(g, peca(p => {
    const { x, y } = arco;
    for (let j = -13; j <= 13; j++) {
      const bx = x + Math.round(2 - (j / 13) ** 2 * (i === 1 ? 7 : 5));
      poe(p, bx, y + j, 'a'); poe(p, bx + 1, y + j, 'A');
    }
    for (let j = -2; j <= 2; j++) { poe(p, x + 2, y + j, 'b'); poe(p, x + 3, y + j, 'B'); }
  }));
  if (i !== 2) { // flecha no arco
    for (let x = nock; x <= nock + comp; x++) poe(g, x, arco.y, 'a');
    poe(g, nock + comp, arco.y, 'q'); poe(g, nock + comp + 1, arco.y, 'w'); poe(g, nock + comp, arco.y - 1, 'q'); poe(g, nock + comp, arco.y + 1, 'q');
    for (const d of [0, 1, 2]) { poe(g, nock + d, arco.y - 1, 'c'); poe(g, nock + d, arco.y + 1, 'C'); }
  }
  // braço de trás (puxa a corda)
  const puxa = [
    [[15, 22], [19, 29], [28, 28]],
    [[14, 22], [7, 23], [18, 23]],
    [[14, 22], [8, 24], [9, 19]],
  ][i];
  cola(g, peca(p => membro(p, puxa, 3.4, manga(false))));
  return g;
}

// as poses só são desenhadas quando alguém pede
export function quadros({ pele = PELES[1], cabelo = CABELOS[0], classe = CLASSES[0].cor } = {}) {
  const pal = paleta({ pele, cabelo, classe });
  const resp = [0, 0, 1, 1];
  const poses = {
    frente_parado: [4, i => reto(false, { dy: resp[i] })],
    costas_parado: [4, i => reto(true, { dy: resp[i] })],
    lado_parado: [4, i => paradoL(resp[i])],
    frente_correr: [6, i => reto(false, { passo: i })],
    costas_correr: [6, i => reto(true, { passo: i })],
    lado_correr: [6, correr],
    lado_pular: [2, pular],
    lado_abaixar: [2, abaixar],
    atirar: [3, atirar],
  };
  return Object.defineProperties({}, Object.fromEntries(Object.entries(poses).map(([nome, [k, fn]]) => {
    let pronto;
    return [nome, { enumerable: true, get: () => pronto ||= Array.from({ length: k }, (_, i) => tela(fn(i), pal)) }];
  })));
}
