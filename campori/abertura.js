// Abertura do jogo: a barra acende a fogueira enquanto tudo carrega, um toque liga o som e começa o filme de 5 segundos.
// O filme passa toda vez que o site abre (pedido do usuário); quem não quer ver toca em Pular.
import * as P from './comum/pintura.js?v=02a47350ad';
import { personagem, CLUBE } from './comum/personagem.js?v=02a47350ad';
import { diretor } from './comum/diretor.js?v=02a47350ad';
import { el, $, calmo, botaoSom } from './comum/moldura.js?v=02a47350ad';
import { telaCheia } from './comum/tela.js?v=02a47350ad';
import { som, liga, preparaSons } from './comum/som.js?v=02a47350ad';
import { APICE, carregaMusica, pulaMusica, tocaMusica } from './comum/musica.js?v=02a47350ad';

const raiz = $('abertura');
const C = { azul: '#2f6fd0', verm: '#cf3b32', verde: '#2f9950', cinza: '#8d939c', vinho: '#8a1f3d', ouro: '#e9b41c' };
const TURMA = [
  { corte: 'topete', pele: '#f6c9a0', cabelo: '#a9763e', classe: C.azul }, { ...CLUBE.cachos, classe: C.verm }, { corte: 'curto', pele: '#c98a5c', cabelo: '#3a2418', classe: C.verde },
  { corte: 'rabo', pele: '#fad3b4', cabelo: '#d8ae60', classe: C.cinza }, { corte: 'blackpower', pele: '#66391f', cabelo: '#1c1418', classe: C.vinho }, { corte: 'franjao', pele: '#e0ab7c', cabelo: '#1c1418', classe: C.ouro },
  { corte: 'degrade', pele: '#8a5334', cabelo: '#1c1418', classe: C.azul }, { ...CLUBE.liso, classe: C.verm }, { ...CLUBE.convidada, classe: C.ouro }];
const ELA = 8, CORRE = 1.5, PROVAS = 3, ALVO = 4.5, TITULO = 5.4, NOME = TITULO + .6; // segundos em que cada cena começa
const FAIXAS = [['MEMÓRIA', C.azul, '#1c3f86', 2, 'atirar', .6], ['ESCALADA', C.verm, '#7a1f22', 6, 'escalar', .2], ['LABIRINTO', C.verde, '#1b5a34', 7, 'rastejar', .2],
  ['UNIFORME', C.cinza, '#4a4f58', 5, 'frente', .2], ['FOGUETE', C.vinho, '#4c1226', 0, 'bombear', .2], ['CROSS', C.ouro, '#8a5f10', 3, 'pular', .2]];

const cv = el('canvas', { 'aria-hidden': true }), c = cv.getContext('2d');
const entre = (a, b, t) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const freia = u => 1 - (1 - u) ** 3, passa = u => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2; // desacelera; passa do ponto e volta
let W, H, pe, meio, Y0, escala, arte = {}, sorteios = [];

// ---------- a arte, pintada uma vez ----------
const guardados = {};
const boneco = (i, pose, t = .5, ex) => guardados[[i, pose, t]] ||= i === 'diretor' ? diretor(pose, { sentado: false }) : personagem(TURMA[i], pose, { t, um: i === ELA && pose === 'festa', ...ex });
const letreiro = (txt, t, cor = ['#ffe27a', '#ff9d2e']) => P.pinta(() => { // letras grossas com degrau
  const g = P.g; g.translate(P.W / 2, P.H / 2 - t * .06); g.font = `900 ${t}px system-ui, "Segoe UI", Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.fillStyle = g.strokeStyle = '#7a1f3c'; g.lineWidth = t * .24; g.strokeText(txt, 0, t * .11); g.strokeStyle = '#2b1a2e'; g.lineWidth = t * .2; g.strokeText(txt, 0, 0);
  const gr = g.createLinearGradient(0, -t * .4, 0, t * .4); [[0, 0], [.52, 0], [.53, 1], [1, 1]].forEach(([p, k]) => gr.addColorStop(p, cor[k])); g.fillStyle = gr; g.fillText(txt, 0, 0);
}, Math.ceil(txt.length * t * .86 + t * .5), Math.ceil(t * 1.5));
const PASSOS = [
  () => { arte.noite = P.pinta(() => {
    P.semear(5); P.cenario({ horizonte: 110, sol: [200, 400] }); const g = P.g;
    g.save(); g.globalCompositeOperation = 'multiply'; for (const a of [.88, .4]) { g.fillStyle = `rgba(28,24,84,${a})`; g.fillRect(0, 0, 1600, 900); } g.restore();
    for (let i = 0; i < 110; i++) { g.fillStyle = `rgba(255,244,214,${P.rnd(.3, 1)})`; g.fillRect(P.rnd(400) << 2, P.rnd(100) << 2, 4, 4); }
  }); },
  () => {
    arte.fogo = [0, 1, 2].map(k => P.pinta(() => P.peca(x => {
      P.linha(x, '#5a3420', [[18, 57], [40, 51]], 5); P.linha(x, '#6d4128', [[42, 57], [20, 51]], 5);
      for (const [cor, l, h] of [['#d8431f', 9, 26], ['#f58a1f', 7, 20], ['#ffd23f', 4, 13], ['#fff5c0', 2, 7]]) { const d = (k - 1) * l * .3, y = h * (1 + (k === 1 ? .15 : 0));
        P.poli(x, cor, [[30 - l, 52], [30 - l * .8, 56 - y * .5], [30 - l * .2 + d, 56 - y * .6], [30 + l * .15 + d, 56 - y], [30 + l * .5, 56 - y * .55], [30 + l, 56 - y * .6], [30 + l * .85, 52]]); }
      for (let i = 0; i < 6; i++) P.bola(x, i % 2 ? '#8b7a80' : '#6e5e68', 17 + i * 5.2, 58, 3.4, 2.4);
    }), 240, 248));
    arte.luz = P.pinta(() => P.luz(256, 256, 256, '255,150,55', .8), 512, 512);
  },
  () => { arte.dia = P.pinta(() => { P.semear(11); P.cenario({ horizonte: 104, sol: [200, 70] }); P.peca(x => P.bandeirolas(x, [0, 34], [400, 34], 20, 26), { contorno: null }); P.acabamento({ poeira: 50 }); }); },
  () => {
    arte.alvo = P.pinta(() => P.peca(x => [['#5a3420', 88], ['#e8dcc0', 82], ['#2b2430', 68], ['#3f7fb8', 54], ['#cf3b32', 38], ['#ffc93c', 21], ['#fff0b8', 5]].forEach(([k, r]) => P.bola(x, k, 90, 90, r))), 720, 720);
    arte.flecha = P.pinta(() => P.peca(x => { P.ret(x, '#d9a35a', 12, 14, 76, 4); P.poli(x, '#e6ebf2', [[86, 9], [106, 16], [86, 23]]); for (const s of [-1, 1]) P.poli(x, C.verm, [[8, 16 + s], [2, 16 + s * 12], [20, 16 + s * 12], [32, 16 + s]]); }), 440, 128);
    arte.tchac = letreiro('TCHAC!', 120); arte.jogos = letreiro('JOGOS DO', 74, ['#ffffff', '#ffe9c4']); arte.campori = letreiro('CAMPORI', 158);
    arte.placa = P.pinta(() => { P.placa(4, 4, 420, 54, { esp: 3 }); P.escreve('GUERREIROS DE DAVI', 214, 32, { t: 30, cor: '#ffc93c' }); }, 440, 72);
    arte.nomes = FAIXAS.map(f => letreiro(f[0], 40, ['#ffffff', '#ffe9c4']));
    arte.foguete = P.pinta(() => P.peca(x => { P.poli(x, '#e8e6e1', [[4, 34], [4, 14], [18, 14], [18, 34]]); P.poli(x, C.verm, [[4, 14], [11, 1], [18, 14]]); P.bola(x, C.azul, 11, 21, 3); P.poli(x, '#ffd23f', [[7, 36], [15, 36], [11, 52]]); }), 92, 220);
    P.semear(9); sorteios = Array.from({ length: 70 }, () => [P.rnd(), P.rnd(), P.rnd()]);
  },
  async () => { const i = new Image(); i.src = './icones/escudo.webp'; await i.decode().catch(() => {}); arte.escudo = i; },
  () => { [0, 1, 4, 5, 6, ELA].forEach(i => { boneco(i, 'frente'); boneco(i, 'festa'); boneco(i, 'festa', .62); boneco(i, 'festa', .74); }); },
  () => { [2, 3].forEach(i => boneco(i, 'sentado')); boneco(3, 'frente'); boneco(3, 'festa'); boneco(3, 'festa', .74); boneco('diretor', 'aceno'); FAIXAS.forEach(([, , , i, pose, t], k) => boneco(i, pose, t, k === 1 && { capacete: C.verm })); },
  () => { [0, ELA, 4].forEach(i => { for (let n = 0; n < 8; n++) boneco(i, 'correr', n / 8); }); },
  () => { [3, 2, 1].forEach(i => { for (let n = 0; n < 8; n++) boneco(i, 'correr', n / 8); }); },
];

// ---------- desenho ----------
function mede() {
  const iw = innerWidth, ih = innerHeight, d = Math.min(devicePixelRatio || 1, 2, 1920 / Math.max(iw, ih)); // shortcut: teto de 1920 px no lado maior, para o celular dar conta
  pe = ih > iw; escala = (pe ? Math.min(iw / 844, ih / 1540) : Math.min(iw / 1600, ih / 900)); W = iw / escala; H = ih / escala; meio = W / 2; Y0 = pe ? (H - 1540) / 2 : (H - 900) / 2;
  cv.width = Math.round(iw * d); cv.height = Math.round(ih * d); escala *= d;
}
function fundo(img, alfa = 1) {
  c.globalAlpha = alfa;
  if (pe) { // em pé: o céu e o chão do cenário continuam para cima e para baixo
    const h = H * .82; c.drawImage(img, 0, 0, 1600, 8, 0, 0, W, H); c.drawImage(img, 800 - 470 * W / 884, 0, 940 * W / 884, 900, 0, 0, W, h);
    const gr = c.createLinearGradient(0, h * .86, 0, h); gr.addColorStop(0, img === arte.dia ? 'rgba(74,58,52,0)' : 'rgba(14,10,24,0)'); gr.addColorStop(1, img === arte.dia ? '#4a3a34' : '#0e0a18'); c.fillStyle = gr; c.fillRect(0, h * .86, W, H);
  } else { const e = Math.max(W / 1600, H / 900); c.drawImage(img, (W - 1600 * e) / 2, (H - 900 * e) / 2, 1600 * e, 900 * e); }
  c.globalAlpha = 1;
}
const poe = (img, x, y, e = 1, ey = e) => c.drawImage(img, x - img.width * e / 2, y - img.height * ey / 2, img.width * e, img.height * ey);
function gente(i, pose, x, y, e, { t, sobe = 0, espelha } = {}) {
  const s = boneco(i, pose, t), pes = i === 'diretor' ? 140 : 108;
  c.fillStyle = 'rgba(20,6,30,.4)'; c.beginPath(); c.ellipse(x, y, s.width * e * .3, 6 * e, 0, 0, 7); c.fill();
  c.save(); c.translate(x, y - sobe); if (espelha) c.scale(-1, 1); c.drawImage(s, -s.width * e / 2, -pes * e, s.width * e, s.height * e); c.restore();
}
function raios(x, y, n, r, cor, giro) { c.fillStyle = cor; c.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + giro, b = a + 3.14 / n; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r); } c.fill(); }
const clarao = (x, y, r, a) => { c.save(); c.globalCompositeOperation = 'lighter'; c.imageSmoothingEnabled = true; c.globalAlpha = a; c.drawImage(arte.luz, x - r, y - r, r * 2, r * 2); c.restore(); };
const treme = (t, quando, forca) => { const k = entre(quando + .35, quando, t); if (!calmo && t >= quando && k) c.translate(Math.sin(t * 71) * forca * k * k, Math.sin(t * 97) * forca * k * k); };

// a chama da barra é a mesma da fogueira: ela cresce com "forca" (0 a 1)
function fogueira(t, forca) {
  fundo(arte.noite); c.fillStyle = `rgba(6,4,20,${.62 * (1 - forca)})`; c.fillRect(0, 0, W, H);
  const y = Y0 + (pe ? 1110 : 744), pulsa = 1 + .05 * Math.sin(t * 13) + .04 * Math.sin(t * 29);
  clarao(meio, y - 60, (190 + 720 * forca) * pulsa, .55 + .25 * forca);
  if (forca) {
    const L = pe ? [[0, -345, 990], [1, -215, 945], [ELA, -80, 915], [4, 80, 915], [5, 215, 945], [6, 345, 990]] : [[0, -470, 640], [1, -320, 610], [ELA, -175, 596], [4, 175, 596], [5, 320, 610], [6, 470, 640]];
    c.globalAlpha = forca;
    L.forEach(([i, x, y], k) => { const pula = k % 2 ? 0 : Math.abs(Math.sin(t * 7 + k)) * 16; gente(i, k % 2 ? 'frente' : 'festa', meio + x, Y0 + y, 2.1, { sobe: pula }); });
    const [sx, sy] = pe ? [265, 1230] : [300, 800]; gente(2, 'sentado', meio - sx, Y0 + sy, 2.4); gente(3, 'sentado', meio + sx, Y0 + sy, 2.4, { espelha: true }); c.globalAlpha = 1;
  }
  const f = arte.fogo[calmo ? 1 : (t * 9 | 0) % 3], e = .55 + (pe ? .85 : .6) * forca; c.drawImage(f, meio - 120 * e, y - 240 * e, 240 * e, 248 * e);
  clarao(meio, y - 60, (130 + 240 * forca) * pulsa, .5);
  const n = 8 + 40 * forca; for (let i = 0; i < n; i++) { const [a, b, d] = sorteios[i] || [.5, .5, .5], u = (t * (.35 + b * .4) + d) % 1; c.fillStyle = ['#ffd27a', '#ff9d2e', '#fff0b8'][i % 3]; c.globalAlpha = 1 - u; c.fillRect(meio + (a - .5) * (60 + 300 * forca) * (.4 + u) + Math.sin(t * 3 + i) * 10, y - 70 - u * (150 + 420 * forca), 5, 5); }
  c.globalAlpha = 1;
}
function corrida(t) {
  const u = entre(CORRE, PROVAS, t); fundo(arte.dia); if (u < .3) fundo(arte.noite, 1 - u / .3);
  raios(meio, Y0 + (pe ? 480 : 300), 16, 1500, 'rgba(255,236,170,.13)', t * .1);
  const chao = Y0 + (pe ? 1180 : 770), e = pe ? 3 : 2.7, passo = pe ? 215 : 240, vai = (u - .5) * (pe ? 2100 : 1500);
  [0, ELA, 4, 3, 2, 1].forEach((i, k) => {
    const x = meio + (2.5 - k) * passo + vai, y = chao + (pe ? (k % 2) * 90 - 45 : 0), pulo = k === 2 ? Math.sin(entre(.3, .75, u) * 3.14) * 90 : 0;
    c.fillStyle = 'rgba(255,244,214,.5)'; for (let n = 0; n < 4; n++) c.fillRect(x - 210 - sorteios[k * 4 + n][0] * 60, y - 60 - n * 40, 100, 4);
    for (let n = 0; n < 6; n++) { const s = (t * 2.6 + n / 6) % 1; c.fillStyle = `rgba(214,170,110,${.7 * (1 - s)})`; c.fillRect(x - 40 - s * 90, y - 6 - s * 34 * sorteios[n + k][1], 10, 8); }
    gente(i, 'correr', x, y, e, { t: ((t * 13 + k * 3) % 8 | 0) / 8, sobe: pulo });
  });
}
function provas(t) { // seis faixas, cada uma com uma batida
  corrida(PROVAS - .001);
  const inclina = 80, w = (pe ? H : W) / 6;
  FAIXAS.forEach(([, claro, escuro, i, pose, quadro], k) => {
    const u = freia(entre(PROVAS + k * .2, PROVAS + k * .2 + .18, t)); if (!u) return;
    c.save(); const a = k * w, fora = (k % 2 ? 1 : -1) * (1 - u) * (pe ? W : H) * 1.2; c.translate(pe ? fora : 0, pe ? 0 : fora);
    const d = (z, borda) => borda ? z * 400 : 0; // as pontas vão até a beira da tela
    const q = pe ? [[0, a + inclina / 2 - d(1, !k)], [W, a - inclina / 2 - d(1, !k)], [W, a + w - inclina / 2 + d(1, k === 5)], [0, a + w + inclina / 2 + d(1, k === 5)]] : [[a + inclina / 2 - d(1, !k), 0], [a + w + inclina / 2 + d(1, k === 5), 0], [a + w - inclina / 2 + d(1, k === 5), H], [a - inclina / 2 - d(1, !k), H]];
    const faixa = () => { c.beginPath(); q.forEach(([x, y], n) => n ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
    const x = pe ? W * (k % 2 ? .7 : .3) : a + w / 2 - 6, y = pe ? a + w * .95 : Y0 + 690, e = pe ? Math.min(2.7, w / 112) : 2.7;
    c.save(); faixa(); c.clip(); const gr = c.createLinearGradient(0, pe ? a : 0, 0, pe ? a + w : H); gr.addColorStop(0, k === 1 ? '#8a5a32' : claro); gr.addColorStop(1, k === 1 ? '#66381f' : escuro); c.fillStyle = gr; c.fillRect(-400, -400, W + 800, H + 800);
    if (k === 1) sorteios.forEach(([m, n], z) => { c.fillStyle = ['#4a7fb0', '#c9452f', '#d9a64e', '#5a8a4a'][z % 4]; c.fillRect(pe ? m * W : a + (m * 1.4 - .2) * w, pe ? a + n * w : n * H, 16, 12); }); else raios(x, y - 150, 14, 1200, 'rgba(255,255,255,.08)', t * .4);
    gente(i, pose, x + (k === 4 ? -20 : 0), y - (k === 1 ? 24 : k === 5 ? 46 : 0), e, { t: quadro });
    if (k === 2) { c.fillStyle = '#1b0f16'; c.beginPath(); c.arc(x + 60, y - 210, 42, 0, 7); c.fill(); c.fillStyle = claro === C.verde ? C.azul : claro; c.beginPath(); c.arc(x + 60, y - 210, 36, 0, 7); c.fill(); c.fillStyle = '#9cc4ff'; c.fillRect(x + 40, y - 232, 14, 14); }
    if (k === 4) { c.save(); c.translate(x + 74, y - 170 - entre(PROVAS + 1, ALVO, t) * 60); c.rotate(.35); poe(arte.foguete, 0, 0, .9); c.restore(); }
    if (k === 5) for (const [cor, r] of [['#1b0f16', 48], ['#3a3340', 42], [claro, 20]]) { c.fillStyle = cor; c.beginPath(); c.arc(x + 24, y - 6, r, 0, 7); c.fill(); }
    pe ? poe(arte.nomes[k], W * (k % 2 ? .3 : .7), a + w * (k ? .55 : .72), 1.35) : poe(arte.nomes[k], x - 14, Y0 + 800, Math.min(1, w / arte.nomes[k].width * 1.02));
    c.restore(); faixa(); c.strokeStyle = '#fff3da'; c.lineWidth = 9; c.stroke(); c.restore();
  });
}
function alvo(t) {
  const y = pe ? H * .46 : H / 2, e = pe ? 1.05 : 1.02, u = t - ALVO, voa = entre(.12, .3, u), k = passa(entre(0, .2, u));
  fundo(arte.dia); c.fillStyle = 'rgba(30,8,45,.35)'; c.fillRect(0, 0, W, H); raios(meio, y, 26, 1700, 'rgba(255,232,150,.3)', t * .5);
  poe(arte.alvo, meio, y, e * k * (1 + .05 * Math.sin(entre(.3, .5, u) * 3.14)));
  if (voa) { const d = (1 - voa) * 1500; c.save(); c.translate(meio - d * .88, y - d * .48); c.rotate(.5); c.drawImage(arte.flecha, -424, -64); c.restore(); }
  if (u > .3) {
    const v = u - .3; sorteios.forEach(([a, b], i) => { const r = freia(Math.min(1, v * 1.6)) * (160 + b * 760); c.fillStyle = [C.azul, C.verm, C.verde, C.ouro, '#fff3da', C.vinho][i % 6]; c.fillRect(meio + Math.cos(a * 6.28) * r, y + Math.sin(a * 6.28) * r * .8 + v * v * 300, 13, 13); });
    c.save(); c.translate(meio + (pe ? 150 : 430), y - (pe ? 470 : 240)); c.rotate(-.12); poe(arte.tchac, 0, 0, passa(entre(0, .16, v))); c.restore();
    if (!calmo) { c.fillStyle = `rgba(255,246,214,${.55 * entre(.25, 0, v)})`; c.fillRect(0, 0, W, H); }
  }
}
function titulo(t) {
  const u = calmo ? 9 : t - TITULO, k = pe ? 1.01 : .95, cy = Y0 + (pe ? 350 : 262);
  fundo(arte.dia); raios(meio, cy, 18, 1000, 'rgba(255,226,140,.14)', calmo ? 0 : t * .08); clarao(meio, cy, 620 * k, .45);
  const cai = entre(0, .32, u), quica = u > .32 ? Math.abs(Math.sin(entre(.32, .55, u) * 3.14)) * 26 : 0;
  if (arte.escudo.width) { const h = 170 * k, w = h * arte.escudo.width / arte.escudo.height; c.drawImage(arte.escudo, meio - w / 2, cy - 186 * k - h / 2 - (1 - cai * cai) * 500 - quica, w, h); }
  if (u > .25) poe(arte.jogos, meio, cy - 48 * k, k * passa(entre(.25, .45, u)));
  if (u > .45) { const e = entre(.45, .62, u); c.globalAlpha = Math.min(1, e * 2); poe(arte.campori, meio, cy + 66 * k, k * (2.4 - 1.4 * e * e)); c.globalAlpha = 1; }
  if (u > .75) poe(arte.placa, meio, cy + 190 * k, k * passa(entre(.75, .95, u)), k);
  // a turma entra pulando e fica comemorando
  const L = pe ? [[0, -312, 1010, 2.5], [1, -160, 985, 2.5], [4, 160, 985, 2.5], [3, 312, 1010, 2.5], ['diretor', -160, 1290, 2.3], [ELA, 165, 1290, 2.9]]
    : [[6, -680, 742, 2.4], [1, -535, 756, 2.4], [0, -390, 770, 2.4], [4, 390, 742, 2.4], [3, 535, 756, 2.4], [5, 680, 770, 2.4], ['diretor', -205, 764, 2], [ELA, 210, 764, 2.5]];
  L.forEach(([i, x, y, e], n) => {
    const v = freia(entre(.7 + n * .07, 1.05 + n * .07, u)); if (!v) return;
    const chega = (1 - v) * 420, ritmo = calmo ? .5 : u * 2.2 + n * .5, alto = ritmo % 1 < .5;
    if (i === 'diretor') return gente(i, 'aceno', meio + x, Y0 + y + chega, e, { sobe: alto ? 6 : 0 });
    if (i === ELA) return gente(i, 'festa', meio + x, Y0 + y + chega, e, { t: alto ? .62 : .74 });
    gente(i, (Math.floor(ritmo / 2) + n) % 2 ? 'frente' : 'festa', meio + x, Y0 + y + chega, e, { t: (Math.floor(ritmo / 2) + n) % 2 ? .5 : alto ? .5 : .74 });
  });
  if (!calmo) for (let i = 0; i < 34; i++) { const [a, b, d] = sorteios[i], q = (u * (.08 + d * .07) + b) % 1; c.fillStyle = [C.azul, C.verm, C.verde, C.ouro, '#fff3da'][i % 5]; c.globalAlpha = .85; c.fillRect(a * W + Math.sin(u * 2 + i) * 24, q * H, 10, 6 + 5 * Math.sin(u * 6 + i)); } // confete
  c.globalAlpha = 1;
}
function desenha(t, filme) {
  c.setTransform(escala, 0, 0, escala, 0, 0); c.imageSmoothingEnabled = false;
  if (!filme) return fogueira(t, 0);
  c.save();
  for (let i = 0; i < 6; i++) treme(t, PROVAS + i * .2 + .1, 9); treme(t, ALVO + .3, 26); treme(t, TITULO + .6, 22);
  t < CORRE ? fogueira(t, freia(entre(0, .8, t))) : t < PROVAS ? corrida(t) : t < ALVO ? provas(t) : t < TITULO ? alvo(t) : titulo(t);
  c.restore();
}

// ---------- roteiro ----------
const SONS = [[.05, som.fogo], [.05, som.grilos], [.1, som.labareda], [.45, () => som.risada(.35)], [CORRE - .1, som.vento], ...[.15, .35, .55, .75, .95, 1.15, 1.35].map(q => [CORRE + q, som.passo]),
  ...FAIXAS.flatMap((_, i) => [[PROVAS + i * .2, () => som.vento(.3)], [PROVAS + .08 + i * .2, () => som.tambor(i)]]), [ALVO + .1, som.solta], [ALVO + .3, som.crava], [ALVO + .32, () => som.tambor(5)], [TITULO, som.vento], [TITULO + .3, () => som.tambor(1)], [NOME, som.pancada], [TITULO + .8, som.bate], [TITULO + 1, som.torcida]];
export async function abertura(carregaMapa) {
  const barra = $('ab-barra'), n = PASSOS.length + 1;
  const anda = i => { barra.style.transform = `scaleX(${i / n})`; return new Promise(ok => setTimeout(ok, 16)); }; // a pausa deixa a tela desenhar
  const audio = Promise.all([carregaMusica('inicio'), preparaSons('fogo', 'grilos', 'tambor', 'arco', 'flecha', 'pancada', 'torcida', 'risada', 'labareda', 'passo', 'vento', 'bate')]);
  for (let i = 0; i < PASSOS.length; i++) { await PASSOS[i](); await anda(i + 1); }
  const mapa = await carregaMapa(); await Promise.race([audio, new Promise(ok => setTimeout(ok, 4000))]); // internet lenta: começa sem esperar a música
   await anda(n);

  mede(); addEventListener('resize', mede); raiz.prepend(cv);
  let filme = false, t0 = performance.now(), antes = 0, tocou = 0, viva = true, jogar;
  const pula = el('button', { id: 'ab-pular', hidden: true, onclick: () => { vaiPara(TITULO); pulaMusica(APICE - .6); } }, 'Pular ▸');
  const mostraJogar = () => { if (!jogar.hidden) return; pula.hidden = true; jogar.hidden = false; jogar.focus({ preventScroll: true, focusVisible: false }); };
  function vaiPara(t) { t0 = performance.now() - t * 1000; antes = t; tocou = SONS.filter(s => s[0] < t).length; filme = true; pula.hidden = t >= TITULO; }
  (function laco(agora = performance.now()) {
    if (!viva) return;
    let t = (agora - t0) / 1000; if (filme && t - antes > .25 && t < TITULO) { t0 += (t - antes - .03) * 1000; t = antes + .03; } antes = t; // travou ou trocou de aba: continua de onde estava
    if (filme) { while (tocou < SONS.length && SONS[tocou][0] <= t) SONS[tocou++][1](); if (t > TITULO + 1.1) mostraJogar(); }
    desenha(Math.max(0, t), filme); requestAnimationFrame(laco);
  })();
  return new Promise(pronto => {
    jogar = el('button', { id: 'ab-jogar', class: 'principal', hidden: true, onclick: () => {
      liga(); tocaMusica('inicio', { em: APICE, vol: .4 }); som.certo(); telaCheia(); raiz.classList.add('sai');
      setTimeout(() => { viva = false; removeEventListener('resize', mede); raiz.remove(); pronto(mapa); }, calmo ? 0 : 350);
    } }, 'TOQUE PARA JOGAR');
    const comeca = el('button', { id: 'ab-comecar', class: 'principal', onclick: () => { liga(); tocaMusica('inicio', { em: APICE - NOME, vol: .5 }); telaCheia(); comeca.remove(); vaiPara(0); pula.focus({ preventScroll: true, focusVisible: false }); } }, 'TOQUE PARA COMEÇAR');
    $('ab-carrega').remove(); raiz.append(botaoSom(), pula, jogar);
    raiz.append(comeca); comeca.focus({ preventScroll: true, focusVisible: false });
    window.__ab = { ver(t, f = true) { viva = false; mede(); desenha(t, f); }, get arte() { return arte; } }; // usado só pelos testes
  });
}
