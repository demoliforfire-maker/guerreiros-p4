// Labirinto das Classes (P3): três participantes engatinham no escuro atrás das 6 esferas.
import { jogo, el, calmo, meuVisual } from '../../comum/moldura.js';
import { criaPalco, sprite } from '../../comum/palco.js';
import { deCima, CLUBE, PELES } from '../../comum/personagem.js';
import { pinta, peca, ret, bola, placa, escreve, semear, rnd, um, g as tinta } from '../../comum/pintura.js';
import { CLASSES } from '../../comum/classes.js';
import { som } from '../../comum/som.js';
import { gera, COLS, LINS } from './mapa.js';

const C = 170, T = 32, R = 44, M = 208, LARG = COLS * C, ALT = LINS * C, VEL = 330, LIMITE = 300, ESC = 2.2;
let J, estado = null, pal;
const teclas = new Set(), mando = { id: null, x: 0, y: 0 }, poeira = []; // mando: direcional, de -1 a 1
const limita = (v, a, b) => Math.max(a, Math.min(b, v));

// ---- desenho preparado uma vez por partida ----
function paredes(mapa) {
  const lista = [], nova = (x, y, w, h, porta = false) => lista.push({ x: x - T / 2, y: y - T / 2, w: w + T, h: h + T, porta });
  const porta = (casa, lado) => mapa.entradas.some(e => e.casa === casa && e.lado === lado);
  for (let j = 0; j < LINS; j++) for (let i = 0; i < COLS; i++) {
    const k = j * COLS + i, a = mapa.abre[k], x = i * C, y = j * C;
    if (!(a & 1)) nova(x, y, C, 0, porta(k, 0));
    if (!(a & 8)) nova(x, y, 0, C, porta(k, 3));
    if (i === COLS - 1) nova(x + C, y, 0, C, porta(k, 1));
    if (j === LINS - 1) nova(x, y + C, C, 0);
  }
  return lista;
}
function pintaMapa(muros) {
  semear(1 + (Math.random() * 1e6 | 0));
  const w = Math.ceil((LARG + 2 * M) / 4) * 4, h = Math.ceil((ALT + 2 * M) / 4) * 4, A = M / 4;
  return pinta(() => {
    peca(x => {
      ret(x, '#8a5a34', 0, 0, w / 4, h / 4);
      for (let i = 0; i < w * h / 450; i++) ret(x, um(['#9a6a3c', '#7a4a2a', '#a97845', '#6c4128']), rnd(w / 4), rnd(h / 4), rnd(1, 4), 2);
      for (let i = 0; i < 240; i++) { const a = rnd(w / 4), b = rnd(h / 4); bola(x, '#5a3a28', a, b + 1, 2.4, 1.6); bola(x, um(['#8b7a80', '#a08c70']), a, b, 2.2, 1.4); }
      for (let i = 0; i < 700; i++) { const a = rnd(w / 4), b = rnd(h / 4); ret(x, um(['#6f7a38', '#8a9a44', '#b0904a']), a, b, 1, rnd(2, 4)); }
    }, { contorno: null });
    const r = muros.filter(m => !m.porta).map(m => [A + m.x / 4, A + m.y / 4, m.w / 4, m.h / 4]);
    peca(x => { for (const [a, b, l, al] of r) ret(x, '#2a1030', a + 6, b + 8, l, al); }, { contorno: null, alfa: .5 });
    peca(x => {
      for (const [a, b, l, al] of r) ret(x, '#8a5c18', a, b, l, al);
      for (const [a, b, l, al] of r) {
        ret(x, '#e2b24e', a, b - 5, l, al);
        for (let i = 0; i < l * al / 7; i++) ret(x, um(['#f7d67c', '#c9922f', '#eec25e']), a + rnd(l - 3), b - 5 + rnd(al - 1), 3, 1);
        if (l > al) for (let k = a + 10; k < a + l - 4; k += 16) ret(x, '#7a4a2a', k, b - 5, 2, al);
        else for (let k = b + 8; k < b + al - 8; k += 14) ret(x, '#7a4a2a', a, k - 5, l, 2);
      }
    });
    // lampiões nas quinas, só enfeite
    for (let i = 0; i < 16; i++) {
      const a = A + (1 + (rnd(COLS - 1) | 0)) * C / 4, b = A + (1 + (rnd(LINS - 1) | 0)) * C / 4;
      peca(x => { ret(x, '#3a2418', a - 4, b - 12, 8, 12); ret(x, '#ffd76a', a - 2, b - 10, 5, 8); ret(x, '#fff4c4', a - 1, b - 8, 2, 4); });
    }
  }, w, h);
}
const luzSprite = (cor, forte) => sprite(`lab-luz-${cor}-${forte}`, () => pinta(() => {
  const gr = tinta.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, `rgba(${cor},${forte})`); gr.addColorStop(.55, `rgba(${cor},${forte * .8})`); gr.addColorStop(1, `rgba(${cor},0)`);
  tinta.fillStyle = gr; tinta.fillRect(0, 0, 128, 128);
}, 128, 128));
const luzEm = (g, cor, forte, x, y, r) => g.drawImage(luzSprite(cor, forte), x - r, y - r, r * 2, r * 2);
const esferaSprite = cor => sprite('lab-bola-' + cor, () => pinta(() => peca(x => {
  bola(x, cor, 8, 8, 6.6); bola(x, 'rgba(20,6,35,.35)', 9, 10, 4.5); bola(x, cor, 7.4, 7.4, 4.6); ret(x, '#fff', 5, 4, 3, 2); ret(x, '#fff', 5, 6, 1, 1);
}), 64, 64));
const texto = (chave, w, h, fn) => sprite('lab-' + chave, () => pinta(fn, w, h));
const plaquinha = n => texto('entrada' + n, 250, 76, () => { placa(4, 4, 232, 60, { fundo: '#2f9950', borda: '#d8ffd8', esp: 3 }); escreve('ENTRADA ' + n, 120, 35, { t: 36 }); });
const numero = (n, on) => texto(`num${n}${on}`, 64, 66, () => { placa(2, 2, 54, 54, { fundo: on ? '#ffc93c' : '#3a2040', borda: on ? '#fff6d0' : '#8a7098' }); escreve(String(n), 29, 30, { t: 36, cor: on ? '#2a1430' : '#fff3da', sombra: false }); });
const quadros = (p, i) => sprite(`lab-eu${i}-${p.f}-${JSON.stringify(p.visual)}`, () => deCima(p.visual, p.f / 8));

// ---- regras ----
function comeca(j) {
  J = j;
  const mapa = gera(), muros = paredes(mapa), eu = meuVisual();
  const visuais = [eu, { ...CLUBE.liso, classe: '#cf3b32' }, { pele: PELES[2], cabelo: '#2a1c24', corte: 'curto', classe: '#2f9950' }];
  const jogadores = mapa.entradas.map((e, i) => ({ x: (e.casa % COLS + .5) * C, y: ((e.casa / COLS | 0) + .5) * C, giro: [1, 2, 3][i] * Math.PI / 2, andou: 0, f: 0, visual: visuais[i] }));
  const esferas = mapa.esferas.map((k, i) => ({ x: (k % COLS + .5) * C, y: ((k / COLS | 0) + .5) * C, casa: k, c: i, pega: false }));
  estado = { mapa, muros, fundo: pintaMapa(muros), jogadores, esferas, ativo: 0, t: 0, n: 0, t5: null, acaba: null, cam: null, visto: new Set(), fim: false };
  teclas.clear(); mando.id = null; poeira.length = 0;
  solta(); painel.hidden = false; terminar.hidden = true; alternaMapa(false); marca(); marcaEsferas();
  J.placar({ Tempo: '5:00', Esferas: '0/6' });
  J.avisa('Ache as esferas!', 3000);
}
function troca(i = (estado.ativo + 1) % 3) {
  if (!estado || estado.fim || !J.jogando || i === estado.ativo) return;
  estado.ativo = i; solta(); marca(); som.clique();
}
function acabar(motivo) {
  const e = estado; if (!e || e.fim) return; e.fim = true; painel.hidden = true; solta();
  const tempo = e.n >= 5 ? Math.round(20 * limita((LIMITE - e.t5) / 210, 0, 1)) : 0, pontos = 16 * Math.min(e.n, 5) + tempo;
  J.fim(pontos, {
    titulo: e.n >= 5 ? 'Missão cumprida!' : motivo === 'tempo' ? 'O tempo acabou!' : 'Fim da partida',
    linhas: [['Esferas', `${e.n} de 6`], ['Pontos das esferas', 16 * Math.min(e.n, 5)], ['Bônus de tempo', tempo]],
    dica: e.n >= 5 ? 'Agora leve as esferas ao Estilingue, na ordem das classes.' : 'Deixe cada participante cuidar de um lado do labirinto.',
  });
}
// círculo contra as paredes: empurra para fora, o que faz deslizar e contornar as quinas
function empurra(p) {
  for (const m of estado.muros) {
    const cx = limita(p.x, m.x, m.x + m.w), cy = limita(p.y, m.y, m.y + m.h), dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy);
    if (d && d < R) { p.x = cx + dx / d * R; p.y = cy + dy / d * R; }
  }
}
function anda(p, dx, dy, dist) {
  const x0 = p.x, y0 = p.y, n = Math.ceil(dist / 12);
  for (let k = 0; k < n; k++) { p.x += dx * dist / n; p.y += dy * dist / n; empurra(p); }
  // travou na quina de um corredor aberto: puxa para o meio da casa
  const horizontal = Math.abs(dx) > Math.abs(dy), foi = horizontal ? (p.x - x0) * Math.sign(dx) : (p.y - y0) * Math.sign(dy);
  if (foi < dist * .35) {
    const i = limita(p.x / C | 0, 0, COLS - 1), j = limita(p.y / C | 0, 0, LINS - 1), d = horizontal ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0);
    if (estado.mapa.abre[j * COLS + i] & 1 << d) {
      const eixo = horizontal ? 'y' : 'x', meio = ((horizontal ? j : i) + .5) * C;
      p[eixo] += limita(meio - p[eixo], -dist, dist); empurra(p);
    }
  }
  return Math.hypot(p.x - x0, p.y - y0);
}
function direcao() {
  if (mando.id !== null) {
    const f = Math.hypot(mando.x, mando.y);
    return f < .2 ? null : [mando.x / f, mando.y / f, Math.min(1, f)];
  }
  const tem = (...k) => k.some(x => teclas.has(x)) ? 1 : 0;
  const dx = tem('arrowright', 'd') - tem('arrowleft', 'a'), dy = tem('arrowdown', 's') - tem('arrowup', 'w'), f = Math.hypot(dx, dy);
  return f ? [dx / f, dy / f, 1] : null;
}
function passo(dt) {
  const e = estado; if (!e || e.fim || !J.jogando || (pal.v.retrato && innerWidth < 700)) return;
  for (let resto = dt * lab.acel; resto > 0 && !e.fim; resto -= .03) tique(Math.min(.03, resto));
  if (!e.fim) J.placar({ Tempo: relogio(LIMITE - e.t), Esferas: `${e.n}/6` });
}
const relogio = s => { s = Math.max(0, Math.ceil(s)); return `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; };
function tique(dt) {
  const e = estado, p = e.jogadores[e.ativo], dir = direcao();
  e.t += dt;
  if (dir) {
    const foi = anda(p, dir[0], dir[1], VEL * dir[2] * dt), alvo = Math.atan2(dir[0], -dir[1]);
    p.giro += Math.atan2(Math.sin(alvo - p.giro), Math.cos(alvo - p.giro)) * Math.min(1, dt * 14);
    p.andou += foi; p.f = (p.andou / 14 | 0) % 8;
    if (!calmo && foi > 1 && Math.random() < dt * 14) poeira.push({ x: p.x - dir[0] * 40 + (Math.random() - .5) * 40, y: p.y - dir[1] * 40 + (Math.random() - .5) * 40, vx: 0, vy: -14, v: .6, cor: '#e8c890', t: 8 });
  }
  for (const s of e.esferas) if (!s.pega && Math.hypot(s.x - p.x, s.y - p.y) < R + 30) {
    s.pega = true; e.n++; som.certo(); marcaEsferas();
    const c = CLASSES[s.c]; J.avisa(`${c.nome}, ${10 + s.c} anos`, 2200, 'bom'); // ordem e idade: caderno (P3)
    for (let i = 0; i < (calmo ? 6 : 26); i++) { const a = Math.random() * 7, f = 60 + Math.random() * 240; poeira.push({ x: s.x, y: s.y, vx: Math.cos(a) * f, vy: Math.sin(a) * f, v: .9, cor: i % 3 ? c.cor : '#fff6d0', t: 12 }); }
    if (e.n === 5) { e.t5 = e.t; terminar.hidden = false; }
    if (e.n === 6) e.acaba = e.t + 1.2;
  }
  // casas já vistas, para o mapinha
  const i = p.x / C | 0, j = p.y / C | 0; e.visto.add(j * COLS + i);
  for (let d = 0; d < 4; d++) if (e.mapa.abre[j * COLS + i] & 1 << d) e.visto.add(j * COLS + i + [-COLS, 1, COLS, -1][d]);
  if (e.acaba && e.t >= e.acaba) acabar('tudo'); else if (e.t >= LIMITE) acabar('tempo');
}

// ---- desenho ----
let sombra = null, antes = 0;
function desenha(g, v) {
  const agora = performance.now() / 1000, dt = Math.min(.05, agora - antes); antes = agora;
  const e = estado;
  if (!e) { // capa: chão e três participantes
    g.fillStyle = '#5a3a28'; g.fillRect(v.x, v.y, v.w, v.h);
    g.drawImage(sprite('lab-capa', () => { const m = gera(); return pintaMapa(paredes(m)); }), v.x - 100, v.y - 100);
    g.fillStyle = 'rgba(28,10,52,.5)'; g.fillRect(v.x, v.y, v.w, v.h);
    return;
  }
  const p = e.jogadores[e.ativo];
  // vão livre entre as faixas, em pixels de tela; fora dele nada do labirinto é desenhado
  const a = vao(), s = Math.max(.42, Math.min(a.w / (7 * C), a.h / (4.2 * C))), Z = s / v.k, vw = a.w / s, vh = a.h / s;
  const ax = v.x + a.x / v.k, ay = v.y + a.y / v.k, aw = a.w / v.k, ah = a.h / v.k;
  const paraMundo = () => { g.translate(ax, ay); g.scale(Z, Z); g.translate(-esq, -cima); };
  const eixo = (q, tela, total) => tela >= total + 2 * M ? total / 2 : limita(q, -M + tela / 2, total + M - tela / 2);
  const alvo = { x: eixo(p.x, vw, LARG), y: eixo(p.y, vh, ALT) }; // centro da câmera = centro do vão
  if (!e.cam || calmo) e.cam = alvo;
  else { const k = Math.min(1, dt * 7); e.cam.x += (alvo.x - e.cam.x) * k; e.cam.y += (alvo.y - e.cam.y) * k; }
  const esq = e.cam.x - vw / 2, cima = e.cam.y - vh / 2;
  g.fillStyle = '#2a180f'; g.fillRect(v.x, v.y, v.w, v.h);
  g.save(); g.beginPath(); g.rect(ax, ay, aw, ah); g.clip();
  g.fillStyle = '#2a1a20'; g.fillRect(ax, ay, aw, ah);
  g.save(); paraMundo();
  g.drawImage(e.fundo, -M, -M);
  for (const s of e.esferas) if (!s.pega) {
    const sobe = calmo ? 0 : Math.sin(agora * 2.5 + s.c) * 5;
    g.fillStyle = 'rgba(25,8,40,.4)'; g.beginPath(); g.ellipse(s.x + 6, s.y + 26, 28, 10, 0, 0, 7); g.fill();
    g.drawImage(esferaSprite(CLASSES[s.c].cor), s.x - 36, s.y - 36 + sobe, 72, 72);
  }
  e.jogadores.forEach((q, i) => {
    g.fillStyle = 'rgba(25,8,40,.38)'; g.beginPath(); g.ellipse(q.x + 8, q.y + 14, 46, 54, q.giro, 0, 7); g.fill();
    const s = quadros(q, i);
    g.save(); g.translate(q.x, q.y); g.rotate(q.giro); g.drawImage(s, -s.width / 2 * ESC, -s.height * .54 * ESC, s.width * ESC, s.height * ESC); g.restore();
    if (i === e.ativo) {
      g.strokeStyle = '#fff6c0'; g.lineWidth = 6; g.setLineDash([20, 16]); g.lineDashOffset = calmo ? 0 : -agora * 30;
      g.beginPath(); g.arc(q.x, q.y, 78, 0, 7); g.stroke(); g.setLineDash([]);
    }
  });
  g.restore();
  // escuridão com um círculo de luz em cada um
  const F = 4, w = Math.ceil(a.w / F), h = Math.ceil(a.h / F), U = F / s; // U = unidades do mundo por bloco de sombra
  sombra ||= document.createElement('canvas');
  if (sombra.width !== w || sombra.height !== h) { sombra.width = w; sombra.height = h; }
  const d = sombra.getContext('2d');
  d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, w, h); d.fillStyle = 'rgba(24,8,46,.9)'; d.fillRect(0, 0, w, h);
  d.globalCompositeOperation = 'destination-out';
  e.jogadores.forEach((q, i) => luzEm(d, '0,0,0', 1, (q.x - esq) / U, (q.y - cima) / U, (i === e.ativo ? 440 : 230) / U));
  for (const s of e.esferas) if (!s.pega) luzEm(d, '0,0,0', .75, (s.x - esq) / U, (s.y - cima) / U, 130 / U);
  g.save(); g.imageSmoothingEnabled = true; g.drawImage(sombra, ax, ay, w * F / v.k, h * F / v.k);
  paraMundo(); g.globalCompositeOperation = 'lighter';
  const pisca = calmo ? 1 : 1 + Math.sin(agora * 9) * .02;
  luzEm(g, '255,150,60', .2, p.x, p.y, 380 * pisca);
  for (const s of e.esferas) if (!s.pega) luzEm(g, ['90,150,255', '255,110,90', '100,255,140', '210,220,235', '255,90,140', '255,215,100'][s.c], .28, s.x, s.y, 120);
  g.restore();
  g.save(); paraMundo();
  for (let i = poeira.length - 1; i >= 0; i--) {
    const q = poeira[i]; q.v -= dt; if (q.v <= 0) { poeira.splice(i, 1); continue; }
    q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= .93; q.vy *= .93;
    g.globalAlpha = Math.min(1, q.v * 2); g.fillStyle = q.cor; g.fillRect(q.x, q.y, q.t, q.t);
  }
  g.globalAlpha = 1;
  e.mapa.entradas.forEach((en, i) => {
    const q = en.casa % COLS, r = en.casa / COLS | 0;
    const [x, y] = en.lado === 0 ? [(q + .5) * C, -80] : [en.lado === 3 ? -80 : LARG + 80, r * C - 56];
    g.drawImage(plaquinha(i + 1), x - 120, y - 34);
  });
  e.jogadores.forEach((q, i) => g.drawImage(numero(i + 1, i === e.ativo), q.x - 29, q.y - 118));
  g.restore();
  if (minimapa) mapinha(g, v, ax, ay, aw, ah);
  g.restore();
}
// mapa aberto ocupa o meio (pedido de quem joga); o botão Mapa fica na faixa para fechar
function mapinha(g, v, ax, ay, aw, ah) {
  const e = estado, px = 1 / v.k, c = Math.min((aw - 24 * px) / COLS, (ah - 24 * px) / LINS), x = ax + (aw - COLS * c) / 2, y0 = ay + (ah - LINS * c) / 2;
  g.fillStyle = 'rgba(30,14,44,.9)'; g.fillRect(x - 6 * px, y0 - 6 * px, COLS * c + 12 * px, LINS * c + 12 * px);
  for (const k of e.visto) {
    const a = x + k % COLS * c, b = y0 + (k / COLS | 0) * c, ab = e.mapa.abre[k];
    g.fillStyle = '#8a5a34'; g.fillRect(a, b, c + 1, c + 1); g.fillStyle = '#f0c860';
    if (!(ab & 1)) g.fillRect(a, b, c, 3 * px); if (!(ab & 2)) g.fillRect(a + c - 3 * px, b, 3 * px, c);
    if (!(ab & 4)) g.fillRect(a, b + c - 3 * px, c, 3 * px); if (!(ab & 8)) g.fillRect(a, b, 3 * px, c);
  }
  const ponto = (q, cor, r) => { g.fillStyle = cor; g.beginPath(); g.arc(x + q.x / C * c, y0 + q.y / C * c, r, 0, 7); g.fill(); };
  for (const s of e.esferas) if (!s.pega && e.visto.has(s.casa)) ponto(s, CLASSES[s.c].cor, c * .34);
  e.jogadores.forEach((q, i) => ponto(q, i === e.ativo ? '#fff6c0' : '#b9a0c8', c * .3));
}

// ---- controles ----
// age já no pointerdown (o outro polegar está no direcional: não nasce click); click só vale para teclado.
// o preventDefault no touchend impede o click atrasado de cair na tela que acabou de abrir
const botao = (attrs, faz, ...filhos) => el('button', { ...attrs,
  onpointerdown: e => { if (!e.button) { e.preventDefault(); faz(); } },
  onclick: e => { if (e.detail === 0) { faz(); e.currentTarget.blur(); } },
  ontouchend: e => { if (e.cancelable) e.preventDefault(); },
}, ...filhos);
const botoes = [1, 2, 3].map(n => botao({ 'data-p': n, 'aria-label': 'Participante ' + n }, () => troca(n - 1), String(n)));
const trocar = botao({ id: 'trocar', class: 'principal' }, () => troca(), 'TROCAR');
const terminar = botao({ id: 'terminar', hidden: true }, () => acabar('terminar'), 'Terminar ✓');
let minimapa = false;
const mini = botao({ id: 'mini', 'aria-pressed': 'false' }, () => alternaMapa(), '🗺️ Mapa');
function alternaMapa(liga = !minimapa) { minimapa = liga; mini.setAttribute('aria-pressed', minimapa); }

// direcional FIXO: o centro não muda; o dedo pode passar para fora que continua valendo
const pino = el('i'), direcional = el('div', { id: 'dir', role: 'application', 'aria-label': 'Direcional' }, el('div', { class: 'base' }, el('b', {}, '▲'), el('b', {}, '▶'), el('b', {}, '▼'), el('b', {}, '◀'), pino));
function poePino(x, y) { const f = Math.max(1, Math.hypot(x, y)); pino.style.translate = `${x / f * 60}% ${y / f * 60}%`; }
function solta() { mando.id = null; mando.x = mando.y = 0; poePino(0, 0); }
function segura(ev) {
  const r = direcional.firstChild.getBoundingClientRect(), raio = r.width * .36;
  mando.x = (ev.clientX - r.left - r.width / 2) / raio; mando.y = (ev.clientY - r.top - r.height / 2) / raio; poePino(mando.x, mando.y);
}
direcional.onpointerdown = ev => {
  if (ev.button || mando.id !== null || !estado || estado.fim || !J.jogando) return;
  ev.preventDefault(); mando.id = ev.pointerId; try { direcional.setPointerCapture(ev.pointerId); } catch {} segura(ev);
};
direcional.onpointermove = ev => { if (ev.pointerId === mando.id) segura(ev); };
direcional.onpointerup = direcional.onpointercancel = ev => { if (ev.pointerId === mando.id) solta(); };
direcional.ontouchend = ev => { if (ev.cancelable) ev.preventDefault(); };

const bolas = CLASSES.map(c => el('i', { style: `--cor: ${c.cor}`, title: c.nome }));
const bolsa = el('div', { id: 'bolsa', 'aria-label': 'Esferas achadas' }, bolas);
function marcaEsferas() { bolas.forEach((b, i) => b.classList.toggle('pega', !!estado.esferas[i].pega)); }

const faixaE = el('div', { class: 'faixa e' }, bolsa, direcional);
const faixaD = el('div', { class: 'faixa d' }, mini, el('div', { class: 'nums' }, botoes), trocar, terminar);
const alto = el('div', { class: 'alto' });
const painel = el('div', { id: 'controles', hidden: true }, alto, faixaE, faixaD);
function marca() { botoes.forEach((b, i) => b.setAttribute('aria-pressed', i === estado.ativo)); }
// o que sobra para o labirinto, em pixels de tela
function vao() {
  const e = faixaE.getBoundingClientRect(), d = faixaD.getBoundingClientRect(), t = alto.getBoundingClientRect(), b = parseFloat(getComputedStyle(alto).marginBottom) || 0;
  return { x: e.right, y: t.bottom, w: Math.max(1, d.left - e.right), h: Math.max(1, innerHeight - b - t.bottom) };
}
document.head.append(el('style', {}, `
:root { --faixa: clamp(138px, 19vw, 210px) }
#controles { position: fixed; inset: 0; pointer-events: none; z-index: 2 }
.faixa, .alto { position: absolute; background: repeating-linear-gradient(0deg, #4a2c1a 0 22px, #2a180f 22px 25px) }
.faixa { top: 0; bottom: 0; pointer-events: auto; display: flex; flex-direction: column; gap: 8px; padding: calc(var(--cima) + 56px) 8px calc(8px + env(safe-area-inset-bottom)); box-shadow: inset 0 0 0 3px #1a0d08, inset 0 0 0 6px #d9a441 }
.faixa.e { left: 0; width: calc(var(--faixa) + env(safe-area-inset-left)); padding-left: calc(8px + env(safe-area-inset-left)); justify-content: space-between; align-items: center }
.faixa.d { right: 0; width: calc(var(--faixa) + env(safe-area-inset-right)); padding-right: calc(8px + env(safe-area-inset-right)); justify-content: flex-end }
.alto { top: 0; height: calc(var(--cima) + 56px); left: var(--faixa); right: var(--faixa); margin-bottom: env(safe-area-inset-bottom); border-bottom: 3px solid #d9a441 }
#controles button, #dir { touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none }
#controles .nums { display: flex; gap: 6px } .nums button { flex: 1; min-width: 36px; padding: 0; font-size: 20px; background: #3a2040; color: #fff3da; border-color: #8a7098 }
.nums button[aria-pressed="true"] { background: #fffaf0; color: #2b1a2e; border-color: #ffc83d }
#mini[aria-pressed="true"] { background: #ffc83d } #terminar { background: #b9eca0 } #controles .faixa button { padding-inline: 4px }
#bolsa { display: grid; grid-template-columns: repeat(3, 30px); gap: 6px; padding: 8px; background: #15101f; border: 2px solid #d9a441; border-radius: 8px }
#bolsa i { width: 30px; height: 30px; border-radius: 50%; border: 4px solid var(--cor); display: grid; place-items: center; font-style: normal; font-weight: 900; color: #fff }
#bolsa i.pega { background: var(--cor) } #bolsa i.pega::after { content: "✓" }
#dir { width: 100%; flex: 1; min-height: 124px; display: grid; place-items: end center; cursor: pointer }
#dir .base { position: relative; width: min(100%, 164px); aspect-ratio: 1; border-radius: 50%; background: #15101f; border: 4px solid #d9a441; box-shadow: inset 0 0 0 4px #4a2c1a }
#dir b { position: absolute; left: 50%; top: 50%; translate: -50% -50%; color: #ffe9b0; font-size: 18px; line-height: 1 }
#dir b:nth-child(1) { top: 12% } #dir b:nth-child(2) { left: 88% } #dir b:nth-child(3) { top: 88% } #dir b:nth-child(4) { left: 12% }
#dir i { position: absolute; inset: 31%; border-radius: 50%; background: #ffc83d; border: 3px solid #2b1a2e; box-shadow: inset 0 -5px 0 #c9922f }
/* o aviso fica na faixa esquerda, entre as esferas e o direcional: não cobre o placar nem o labirinto */
body[data-fase="jogo"] #aviso { left: calc(10px + env(safe-area-inset-left)); width: calc(var(--faixa) - 20px); top: calc(var(--cima) + 150px); transform: none; padding: 4px 6px; line-height: 1.2 }
/* no computador o teclado manda: controles mais discretos */
@media (pointer: fine) { .faixa { background: #2a180f } #dir .base { width: min(70%, 130px); opacity: .7 } }
`));
document.body.append(painel);

addEventListener('keydown', ev => {
  if (!estado || estado.fim || !J.jogando || ev.ctrlKey || ev.metaKey) return;
  const k = ev.key.toLowerCase();
  if (/^(arrow|[wasd]$)/.test(k)) { teclas.add(k); ev.preventDefault(); }
  else if ('123'.includes(k)) troca(+k - 1);
  else if (k === 'm') alternaMapa();
  else if (k === ' ' || k === 'tab' || k === 'e') { ev.preventDefault(); if (!ev.repeat) troca(); }
  if (/^(arrow|[wasd]$)/.test(k)) mostraTeclas();
});
const mostraTeclas = () => { if (mando.id !== null) return; const d = direcao(); poePino(d?.[0] || 0, d?.[1] || 0); };
addEventListener('keyup', ev => { teclas.delete(ev.key.toLowerCase()); mostraTeclas(); });
addEventListener('blur', () => { teclas.clear(); solta(); });

pal = criaPalco(document.getElementById('palco'), { desenha, passo });

// estado para os testes; acel = acelerador de tempo (só teste)
const lab = window.__lab = { acel: 1, C, vao, get e() { return estado; } };

jogo({
  id: 'labirinto', prova: 3, titulo: 'Labirinto das Classes', maximo: 100, deitado: true,
  como: ['Engatinhe e ache as 6 esferas. Com 5 você já vence!', 'No celular: use o direcional da esquerda. No computador: setas ou WASD.', 'TROCAR (ou teclas 1, 2, 3) muda de participante.', 'Você tem 5 minutos.'],
  pc: ['Engatinhe e ache as 6 esferas. Com 5 você já vence!', 'Setas ou WASD movem. Espaço (ou 1, 2, 3) troca de participante.', 'M abre o mapa.', 'Você tem 5 minutos.'],
  comeca,
});
