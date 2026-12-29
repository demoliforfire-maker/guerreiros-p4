// Desbrava Cross (P6): corrida lateral com os 5 obstáculos na ordem do caderno. Textos de "treina": conteudo/provas.json.
import { jogo, el, meuVisual, calmo, pc } from '../../comum/moldura.js';
import { criaPalco, anima, boneco } from '../../comum/palco.js';
import { personagem, CLUBE, PELES } from '../../comum/personagem.js';
import { diretor } from '../../comum/diretor.js';
import { fonte } from '../../comum/pintura.js';
import { CLASSES } from '../../comum/classes.js';
import { som, preparaSons } from '../../comum/som.js';
import { camadas, pecas, placaTrecho } from './cenario.js';
preparaSons('torcida');

const TRECHOS = [
  { ini: 600, curto: 'Madeirites', nome: 'Travessia com madeirites', treina: 'equilíbrio, coordenação e deslocamento seguro', faca: 'Toque em PULAR. Segure para pular mais alto.' },
  { ini: 5700, curto: 'Rastejo', nome: 'Rastejo com cordas', treina: 'agilidade, controle do corpo e deslocamento perto do chão', faca: 'Segure ABAIXAR até passar as cordas.' },
  { ini: 10100, curto: 'Sarrafo', nome: 'Equilíbrio em sarrafo', treina: 'concentração, equilíbrio e controle dos movimentos', faca: 'Pendeu para um lado? Toque no lado oposto.' },
  { ini: 14200, curto: 'Ponte', nome: 'Ponte cooperativa', treina: 'comunicação, cooperação e sincronização', faca: 'Toque quando os círculos se juntarem.' },
  { ini: 18000, curto: 'Pneu', nome: 'Transporte de pneu', treina: 'resistência, força e trabalho em equipe', faca: 'No ritmo: UM na esquerda, DOIS na direita.' },
];
const BARREIRAS = [[1500, 62], [2900, 78], [3500, 62], [4750, 92]];
const LAMAS = [[2100, 2270], [4050, 4230]];
const CORDAS = [[6400, 7000], [7500, 8300], [8900, 9300]];
const SARRAFO = [10700, 13300], VENTOS = [[11400, 1], [12100, -1], [12800, 1]];
const PONTE = { ini: 14900, t: Array.from({ length: 8 }, (_, i) => 1.35 + i * .9) };
const PNEU = { ini: 18500, t: Array.from({ length: 10 }, (_, i) => 1.1 + i * .75) };
for (const r of [PONTE, PNEU]) r.fim = r.ini + 300 * (r.t.at(-1) + .6);
const TOPO = 160; // aproxima a câmera: o mundo tem 900 de altura, a tela mostra os 740 de baixo
const CHEGADA = 21800, CHAO = 690, VEL = 340, GRAV = 2300, IMPULSO = 900, JANELA = .28, IDEAL = 74, PASSO = 1 / 120;

let J, E, fundo, obj, placas, acel = 1;
const nova = () => ({
  fase: 'corre', pos: 0, y: 0, vy: 0, coiote: .1, memoria: 0, segura: false, baixo: false, queda: 0, tremor: 0, tempo: 0, relogio: 0, festa: 0,
  erros: [0, 0, 0, 0, 0], trecho: -1, bal: .15, vento: 0, ritmo: null, po: [], passo: 0, pulinho: 0,
  barreiras: BARREIRAS.map(([x, h]) => ({ x, h })), lamas: LAMAS.map(([a, b]) => ({ a, b })), cordas: CORDAS.map(([a, b]) => ({ a, b })), ventos: VENTOS.map(([x, s]) => ({ x, s })),
});
E = nova(); E.fase = 'capa';

// ---- elenco ----
let eu = meuVisual();
const amigos = [
  { ...CLUBE.franja, classe: CLASSES[1].cor }, { ...CLUBE.cachos, classe: CLASSES[2].cor },
  { corte: 'curto', pele: PELES[0], cabelo: '#c8892f', classe: CLASSES[4].cor }, { ...CLUBE.liso, classe: CLASSES[5].cor },
  { ...CLUBE.ondulado, classe: CLASSES[0].cor }, { corte: 'topete', pele: PELES[2], cabelo: '#1c1216', classe: CLASSES[3].cor },
];
const QUADROS = { correr: 10, rastejar: 8, equilibrar: 8, carregar: 8, festa: 12, pular: 1, ajoelhar: 1, lado: 8 };
const spr = (quem, chave, pose, t = 0) => anima(`${chave}-${pose}`, QUADROS[pose], t, u => personagem(quem, pose, { t: u }));
let euChave = '';
// desenha os personagens antes da largada, um por quadro, para não engasgar na corrida
let fila = [];
function prepara() {
  eu = meuVisual(); euChave = 'eu-' + eu.chave;
  const de = (quem, chave, poses) => poses.flatMap(p => Array.from({ length: QUADROS[p] }, (_, i) => () => spr(quem, chave, p, i / QUADROS[p])));
  fila = [...de(eu, euChave, ['correr', 'pular', 'rastejar', 'equilibrar', 'carregar', 'ajoelhar']), ...de(amigos[0], 'a0', ['correr', 'carregar']), ...de(amigos[1], 'a1', ['correr']),
    ...de(CLUBE.convidada, 'convidada', ['festa']), ...amigos.slice(2).flatMap((a, i) => de(a, `a${i + 2}`, ['festa']))];
}

// ---- controles ----
const bEsq = el('button', { id: 'baixo', class: 'pad', hidden: true }), bDir = el('button', { id: 'pular', class: 'pad', hidden: true });
const dedos = new Map(); // ponteiro ou tecla -> lado (-1 esquerda, 1 direita)
const modo = () => E.pos >= SARRAFO[0] - 40 && E.pos < SARRAFO[1] ? 'sarrafo' : E.pos >= PONTE.ini && E.pos < PONTE.fim ? 'ponte' : E.pos >= PNEU.ini && E.pos < PNEU.fim ? 'pneu' : 'corre';
function aperta(lado, id) {
  if (!J?.jogando || E.fase !== 'corre' || dedos.has(id)) return;
  dedos.set(id, lado);
  const m = modo();
  if (m === 'sarrafo') { E.bal = Math.max(-1, Math.min(1, E.bal + lado * .38)); som.clique(); }
  else if (m === 'ponte' || m === 'pneu') toqueRitmo(m, lado);
  else if (lado > 0) { E.memoria = .15; E.segura = true; }
}
function larga(id) {
  if (!dedos.delete(id)) return;
  if (![...dedos.values()].includes(1)) { E.segura = false; if (E.vy > 760) E.vy = 760; } // soltar cedo = pulo mais baixo (ainda passa)
}
const solta = () => [...dedos.keys()].forEach(larga);
for (const [b, lado] of [[bEsq, -1], [bDir, 1]]) {
  b.onpointerdown = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} b.classList.add('apertado'); aperta(lado, e.pointerId); };
  b.onpointerup = b.onpointercancel = b.onlostpointercapture = e => { b.classList.remove('apertado'); larga(e.pointerId); };
  b.oncontextmenu = e => e.preventDefault();
}
const TECLAS = { Space: 1, ArrowUp: 1, ArrowRight: 1, KeyW: 1, KeyD: 1, ArrowDown: -1, ArrowLeft: -1, KeyS: -1, KeyA: -1 };
// mouse na pista: correndo, esquerdo pula e direito abaixa; no sarrafo e no pneu, cada botão é o seu lado (mousedown, porque os dois podem ficar apertados juntos)
if (pc) {
  document.getElementById('palco').addEventListener('mousedown', e => { if (e.button !== 1) aperta((e.button === 0) === (modo() === 'corre') ? 1 : -1, 'm' + e.button); });
  addEventListener('mouseup', e => larga('m' + e.button));
}
addEventListener('keydown', e => { const lado = TECLAS[e.code]; if (!lado || !J?.jogando) return; e.preventDefault(); if (!e.repeat) aperta(lado, e.code); });
addEventListener('keyup', e => { if (TECLAS[e.code]) { if (J?.jogando) e.preventDefault(); larga(e.code); } });
addEventListener('blur', solta);
document.addEventListener('visibilitychange', solta);

// ---- regras ----
function poeira(n, dx = 0, cor = '#d9b080') { if (calmo) n = Math.ceil(n / 3); for (let i = 0; i < n && E.po.length < 60; i++) E.po.push({ x: E.pos + dx + Math.random() * 40 - 20, y: CHAO - E.y + Math.random() * 6 - 8, vx: -40 - Math.random() * 90, vy: -30 - Math.random() * 90, t: .5, cor }); }
function erro(texto, cai = true) {
  const i = Math.max(0, E.trecho); E.erros[i]++; som.errado(); E.tremor = .3; J.avisa(texto, 1300, 'ruim');
  if (cai) { E.queda = 1.3; poeira(14); }
}
const acerto = () => { som.clique(); E.pulinho = .25; };
function toqueRitmo(m, lado) {
  const R = m === 'ponte' ? PONTE : PNEU, r = E.ritmo;
  if (!r || r.pausa > 0 || r.t - r.certo < .25) return;
  const i = r.feito.length; if (i >= R.t.length) return;
  if (Math.abs(r.t - R.t[i]) <= JANELA) {
    if (m === 'pneu' && lado !== (i % 2 ? 1 : -1)) { r.feito.push(false); r.pausa = .9; erro(i % 2 ? 'Era o DOIS, na direita!' : 'Era o UM, na esquerda!', false); }
    else { r.feito.push(true); r.certo = r.t; acerto(); }
  } else if (!r.fora[i] && R.t[i] - r.t > JANELA) { r.fora[i] = true; erro('Fora do ritmo! Espere os círculos.', false); }
}
function passoRitmo(m, dt) {
  const R = m === 'ponte' ? PONTE : PNEU;
  if (E.ritmo?.m !== m) E.ritmo = { m, t: (E.pos - R.ini) / 300, feito: [], fora: [], pausa: 0, certo: -9 };
  const r = E.ritmo;
  if (r.pausa > 0) { r.pausa -= dt; return; }
  r.t += dt; E.pos = R.ini + 300 * r.t; E.passo += dt * 1.6;
  const i = r.feito.length;
  if (i < R.t.length && r.t > R.t[i] + JANELA) { r.feito.push(false); r.pausa = .9; erro(m === 'ponte' ? 'A tábua balançou! Sigam juntos.' : 'O pneu escapou! Contem juntos.', false); }
}
const lamaEm = x => E.lamas.find(l => !l.ok && x > l.a + 20 && x < l.b - 20);
// quem caiu na lama atravessa por dentro dela, não por cima
const fundoLama = x => { const l = E.lamas.find(l => l.ok && x > l.a && x < l.b); return l ? 45 * Math.min(1, (x - l.a) / 20, (l.b - x) / 30) : 0; };
const piso = x => 45 * Math.max(0, Math.min(1, (x - SARRAFO[0] + 40) / 60, (SARRAFO[1] + 20 - x) / 60));
const rastejando = () => modo() === 'corre' && E.y <= 0 && E.queda <= 0 && [...dedos.values()].includes(-1); // só com o comando apertado, nunca sozinho

function passo(dt) {
  E.relogio += dt; E.tremor = Math.max(0, E.tremor - dt); E.pulinho = Math.max(0, E.pulinho - dt);
  for (const p of E.po) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 240 * dt; }
  E.po = E.po.filter(p => p.t > 0);
  if (E.fase === 'festa') {
    E.festa += dt; if (E.pos < CHEGADA + 280) { E.pos += VEL * dt; E.passo += dt * 2.1; }
    if (E.festa > 4 && !E.fim) acaba();
    return;
  }
  if (E.fase !== 'corre') return;
  E.tempo += dt;
  const prox = TRECHOS[E.trecho + 1];
  if (prox && E.pos > prox.ini - 420) { E.trecho++; J.avisa(`${E.trecho + 1}. ${prox.nome}: treina ${prox.treina}. ${prox.faca}`, 3000); }
  const m = modo();
  if (m !== 'corre') { E.y = 0; E.vy = 0; E.memoria = 0; }
  if (m === 'ponte' || m === 'pneu') { E.queda = 0; passoRitmo(m, dt); return; }
  E.queda = Math.max(0, E.queda - dt);
  const abaixado = rastejando();
  const v = VEL * (abaixado || m === 'sarrafo' ? .75 : 1) * (E.queda > .5 ? 0 : 1 - E.queda / .5);
  E.pos += v * dt; E.passo += dt * 2.1 * v / VEL;
  if (m === 'sarrafo') {
    if (E.queda > 0) return;
    E.bal += Math.sign(E.bal || 1) * (.22 + .45 * Math.abs(E.bal)) * dt;
    const vt = E.ventos.find(q => !q.foi && E.pos > q.x); if (vt) { vt.foi = true; E.bal += vt.s * .35; }
    if (Math.abs(E.bal) >= 1) { erro('Desequilibrou! Toque no lado oposto.'); E.bal = -.15 * Math.sign(E.bal); }
    return;
  }
  // pulo, com memória de toque e tolerância de beirada
  E.memoria -= dt;
  if (E.memoria > 0 && E.coiote > 0 && !abaixado && E.queda <= 0) { E.vy = E.segura ? IMPULSO : 760; E.y = Math.max(0, E.y); E.coiote = 0; E.memoria = 0; som.clique(); poeira(5); }
  const buraco = lamaEm(E.pos);
  if (E.y <= 0 && E.vy <= 0 && !buraco) { E.y = 0; E.vy = 0; E.coiote = .1; }
  else {
    E.coiote -= dt; E.vy -= GRAV * dt; const antes = E.y; E.y += E.vy * dt;
    if (antes > 0 && E.y <= 0 && !buraco) { E.y = 0; E.vy = 0; poeira(8); }
    if (buraco && E.y < -45) { buraco.ok = true; E.y = 0; E.vy = 0; erro('Caiu na lama! Pule antes da beirada.'); }
  }
  if (E.y === 0 && v > 0 && !abaixado && Math.floor(E.passo * 2) !== Math.floor((E.passo - dt * 2.1) * 2)) poeira(2, -30);
  for (const b of E.barreiras) if (!b.ok && E.pos > b.x - 38) {
    if (E.pos > b.x + 38) b.ok = true;
    else if (E.y < b.h - 8) { b.ok = b.caiu = true; erro('Bateu no madeirite! Pule antes.'); }
  }
  for (const c of E.cordas) if (!c.caiu && E.pos > c.a + 25 && E.pos < c.b - 15 && !rastejando()) { c.caiu = true; c.balanca = E.relogio; E.y = 0; E.vy = 0; erro('A corda caiu! Na próxima, segure ABAIXAR.'); }
  if (E.pos >= CHEGADA) { E.fase = 'festa'; E.y = 0; solta(); bEsq.hidden = bDir.hidden = true; som.certo(); som.torcida(); }
}
const pontosTrecho = i => Math.max(4, 16 - 4 * E.erros[i]);
const bonus = () => Math.max(0, Math.min(20, Math.round(20 - (E.tempo - IDEAL))));
const relogio = s => `${s / 60 | 0}:${String(s % 60 | 0).padStart(2, '0')}`;
function acaba() {
  E.fim = true;
  const soma = TRECHOS.reduce((s, _, i) => s + pontosTrecho(i), 0) + bonus(), erros = E.erros.reduce((a, b) => a + b);
  const pior = E.erros.indexOf(Math.max(...E.erros));
  J.fim(soma, {
    titulo: erros ? 'Você completou o circuito!' : 'Circuito sem nenhum erro!',
    linhas: [...TRECHOS.map((t, i) => [`${i + 1} ${t.curto}`, `${pontosTrecho(i)} de 16`]), [`Tempo ${relogio(E.tempo)}`, `${bonus()} de 20`]],
    dica: erros ? `Para melhorar no trecho ${TRECHOS[pior].curto}: ${TRECHOS[pior].faca}` : 'Os 5 obstáculos, na ordem: madeirites, rastejo, sarrafo, ponte e pneu.',
  });
}

// ---- desenho ----
let g, v, PX, cam;
const X = d => PX + d - cam; // posição na pista -> tela
const naTela = (x, m = 300) => x > v.x - m && x < v.x + v.w + m;
function repete(c, f) {
  const w = c.width; let x = v.x - (((cam * f + v.x) % w) + w) % w;
  for (; x < v.x + v.w; x += w) g.drawImage(c, Math.floor(x), c.y0);
}
const elipse = (x, y, rx, ry, cor) => { g.fillStyle = cor; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
const sombra = (x, y = CHAO, w = 44) => elipse(x, y, w, 9, 'rgba(25,8,40,.38)');
function corda(x0, y0, x1, y1, barriga) {
  for (const [cor, l, d] of [['#3a2030', 9, 2], ['#f0d8a0', 5, 0]]) { g.strokeStyle = cor; g.lineWidth = l; g.beginPath(); g.moveTo(x0, y0 + d); g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + barriga * 2 + d, x1, y1 + d); g.stroke(); }
}
function texto(t, x, y, tam, cor = '#fff3da') {
  g.font = fonte(tam, 900); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 9; g.strokeStyle = '#2a1430'; g.lineJoin = 'round'; g.strokeText(t, x, y); g.fillStyle = cor; g.fillText(t, x, y);
}
function seta(x, y, paraCima, perto) {
  const b = calmo ? 0 : Math.sin(E.relogio * 7) * 6;
  elipse(x, y + b, 36, 36, '#2a1430'); elipse(x, y + b, 30, 30, perto ? '#fff6d0' : '#ffc83d');
  texto(paraCima ? '▲' : '▼', x, y + b, 36, '#fff3da');
}

function pista() {
  for (const l of E.lamas.length ? LAMAS : []) {
    const a = X(l[0]), b = X(l[1]); if (!naTela(a)) continue;
    g.fillStyle = '#2c1a2e'; g.beginPath(); g.moveTo(a, 670); g.lineTo(b, 670); g.lineTo(b - 18, 772); g.lineTo(a + 18, 772); g.fill();
    g.fillStyle = '#5a3a44'; g.fillRect(a + 8, 694, b - a - 16, 60);
    g.fillStyle = '#c97f6a'; for (let i = 0; i < 5; i++) g.fillRect(a + 24 + (i * 47) % (b - a - 80), 704 + (i * 17) % 44, 30, 4);
    g.drawImage(obj.tabua, a - 72, 660); g.drawImage(obj.tabua, b - 8, 660);
  }
  // sarrafo
  const s0 = X(SARRAFO[0]), s1 = X(SARRAFO[1]);
  if (s1 > v.x && s0 < v.x + v.w) {
    for (let x = s0 + 20; x < s1; x += 200) if (naTela(x, 60)) { g.fillStyle = '#2a1430'; g.fillRect(x - 3, 652, 30, 58); g.fillStyle = '#8d5a34'; g.fillRect(x + 1, 655, 22, 52); }
    g.fillStyle = '#2a1430'; g.fillRect(s0 - 4, 641, s1 - s0 + 8, 30); g.fillStyle = '#f0c478'; g.fillRect(s0, 645, s1 - s0, 9); g.fillStyle = '#8a5a34'; g.fillRect(s0, 654, s1 - s0, 13);
  }
  // ponte
  const p0 = X(PONTE.ini), p1 = X(PONTE.fim);
  if (p1 > v.x - 200 && p0 < v.x + v.w + 200) {
    g.fillStyle = '#231638'; g.beginPath(); g.moveTo(p0 - 20, 668); g.lineTo(p1 + 20, 668); g.lineTo(p1 - 70, 900); g.lineTo(p0 + 70, 900); g.fill();
    g.fillStyle = '#3e5a8a'; g.fillRect(p0 + 56, 820, p1 - p0 - 112, 80);
    g.fillStyle = '#9ac4e8'; for (let x = p0 + 90; x < p1 - 130; x += 140) if (naTela(x, 90)) g.fillRect(x + (calmo ? 0 : Math.sin(E.relogio * 2 + x) * 10), 838, 56, 5);
    const bal = E.ritmo?.m === 'ponte' && E.ritmo.pausa > 0 && !calmo ? Math.sin(E.relogio * 30) * 7 : 0;
    for (let d = PONTE.ini; d < PONTE.fim; d += 60) {
      const x = X(d); if (!naTela(x, 80)) continue;
      const i = PONTE.t.findIndex(t => Math.abs(PONTE.ini + 300 * t - (d + 30)) <= 30), r = E.ritmo?.m === 'ponte' ? E.ritmo.t : -9;
      const acesa = i >= 0 && Math.abs(PONTE.t[i] - r) < .6, y = CHAO - 6 + (x > X(E.pos) - 250 && x < X(E.pos) + 250 ? bal : 0);
      g.fillStyle = '#2a1430'; g.fillRect(x - 1, y - 3, 56, 30);
      g.fillStyle = acesa ? '#fff2a0' : i >= 0 ? '#eec070' : '#c99a58'; g.fillRect(x + 2, y, 50, 14); g.fillStyle = '#8a5a34'; g.fillRect(x + 2, y + 14, 50, 10);
      if (acesa) elipse(x + 27, y + 6, 52, 18, 'rgba(255,230,140,.4)');
    }
    for (const x of [p0 - 24, p1]) g.drawImage(obj.poste, x, CHAO - 170);
    corda(p0, CHAO - 130, p1, CHAO - 130, 22);
  }
}
function barreiras() {
  for (const b of E.barreiras) {
    const x = X(b.x); if (!naTela(x)) continue;
    const c = sprites(b.h);
    sombra(x, CHAO + 4, 40);
    g.save(); g.translate(x, CHAO + 4); if (b.caiu) g.rotate(1.25); g.drawImage(c, -62, -c.height + 4, 124, c.height); g.restore();
  }
}
const madeirites = {}; const sprites = h => madeirites[h] ||= obj.madeirite(h);
function cordas() {
  for (const c of E.cordas) {
    const a = X(c.a), b = X(c.b); if (b < v.x - 100 || a > v.x + v.w + 100) continue;
    const cai = c.caiu ? 156 * (calmo ? 1 : Math.min(1, ((E.relogio - c.balanca) / .35) ** 2)) : 0; // quem bate derruba a corda no chão
    const n = Math.max(1, Math.round((b - a) / 220));
    for (let i = 0; i <= n; i++) {
      const x = a + (b - a) * i / n;
      if (naTela(x, 40)) g.drawImage(obj.poste, x - 24, CHAO - 166);
      if (i < n) { const prox = a + (b - a) * (i + 1) / n; corda(x, CHAO - 146 + cai, prox, CHAO - 146 + cai, 6); corda(x, CHAO - 128 + cai, prox, CHAO - 128 + cai, 6); }
    }
  }
}
function plateia() {
  // largada: torcida à esquerda, que fica para trás
  if (cam < 900) {
    const x0 = v.x + 140 - cam, capa = E.fase === 'capa'; // na capa a homenagem fica à esquerda, fora do painel
    for (const [quem, chave, dx, t] of [[amigos[4], 'a4', capa ? 960 : 0, .1], [amigos[2], 'a2', 205, .3], [amigos[3], 'a3', 800, .6], ...(capa ? [[CLUBE.convidada, 'convidada', 0, 0]] : [])]) {
      const x = x0 + dx; if (naTela(x, 100)) boneco(g, spr(quem, chave, 'festa', E.relogio * .8 + t), x, 652, { esc: 1.8 });
    }
  }
}
// a homenagem fica na primeira fileira, à direita: passa por último e ninguém passa na frente
function homenagemLargada() {
  const x = v.x + 1100 - cam; if (E.fase !== 'capa' && cam < 1300 && naTela(x, 100)) boneco(g, spr(CLUBE.convidada, 'convidada', 'festa', E.relogio * .8), x, 704, { esc: 1.8 });
}
let chefe;
function festa() {
  const x = X(CHEGADA); if (!naTela(x, 1600)) return;
  g.drawImage(obj.chegada, x - 280, CHAO - 440);
  // clube em festa: cada um no seu lugar, a homenagem na frente e fora da área do resultado
  const fim = CHEGADA - 350, base = v.x + cam - fim; // tela quando a câmera para
  const lugar = f => v.x + v.w * f - (fim - cam);
  chefe ||= diretor('risada', { sentado: false });
  boneco(g, chefe, lugar(0) + 340, 668, { esc: 1.9 });
  [[amigos[2], 'a2', .9, 652], [amigos[3], 'a3', .81, 668], [amigos[4], 'a4', .72, 650], [amigos[5], 'a5', .96, 705], [amigos[1], 'a1', .31, 652]].forEach(([quem, chave, f, y], i) =>
    boneco(g, spr(quem, chave, 'festa', E.relogio * .9 + i * .23), lugar(f), y, { esc: 1.9 }));
  boneco(g, spr(CLUBE.convidada, 'convidada', 'festa', E.relogio * .8), lugar(0) + 140, 700);
  return base;
}
function colegas() { // correm no fundo, atrás da pista (não são plateia)
  [0, 1].forEach(i => {
    const L = v.w + 900, x = v.x + ((((i * 900 + E.relogio * (60 + i * 25) - cam * .2) % L) + L) % L) - 200;
    g.globalAlpha = .85; boneco(g, spr(amigos[i], `a${i}`, 'correr', E.relogio * 1.8 + i * .4), x, 640, { esc: 1.15 }); g.globalAlpha = 1;
  });
}
function equipe(m) {
  // ponte: um colega na frente e outro atrás, no mesmo passo
  if (E.pos > PONTE.ini - 1800 && E.pos < PONTE.fim + 1800) {
    const andando = m === 'ponte' && !(E.ritmo?.pausa > 0);
    [[170, 0, .3], [-170, 1, .7]].forEach(([dx, i, fase]) => {
      const d = Math.max(PONTE.ini + dx, Math.min(E.pos + dx, PONTE.fim + dx + 40)), x = X(d);
      if (naTela(x)) { sombra(x); boneco(g, spr(amigos[i], `a${i}`, 'correr', andando ? E.passo * .7 + fase : .25), x, CHAO, { sombra: false }); }
    });
  }
  // pneu: um colega segura o outro lado
  if (E.pos > PNEU.ini - 1800 && E.fase !== 'festa') { // na festa o pneu sai: nada pode tapar a plateia
    const levando = E.pos >= PNEU.ini && E.pos < PNEU.fim, d = Math.max(PNEU.ini, Math.min(E.pos, PNEU.fim)), x = X(d);
    if (!naTela(x + 120, 400)) return;
    const bob = levando ? -Math.abs(Math.sin(E.passo * Math.PI * 2)) * 6 - (E.ritmo?.pausa > 0 ? -40 : 0) : 0;
    const cy = levando ? CHAO - 82 + bob : CHAO - 66;
    sombra(x + 120, CHAO, 70); sombra(x + 240);
    g.drawImage(obj.pneu, x + 48, cy - 72);
    boneco(g, spr(amigos[0], 'a0', 'carregar', levando ? E.passo : 0), x + 240, CHAO, { espelho: true, sombra: false });
  }
}
function jogador(m) {
  const x = X(E.pos), chao = CHAO - piso(E.pos) + fundoLama(E.pos), y = chao - E.y;
  let pose = 'correr', t = E.passo, giro = 0, dy = 0;
  if (E.fase === 'capa') t = .1;
  else if (E.fase === 'festa' && E.pos >= CHEGADA + 280) { pose = 'pular'; dy = calmo ? 0 : -Math.abs(Math.sin(E.festa * 6)) * 34; }
  else if (E.queda > .45) { pose = 'ajoelhar'; giro = calmo ? 0 : Math.sin(E.queda * 14) * .12; }
  else if (m === 'sarrafo') { pose = 'equilibrar'; giro = E.bal * .3; }
  else if (m === 'pneu') { pose = 'carregar'; dy = E.ritmo?.pausa > 0 ? 8 : -Math.abs(Math.sin(E.passo * Math.PI * 2)) * 6; }
  else if (rastejando()) pose = 'rastejar';
  else if (E.y > 0) pose = 'pular';
  else if (m === 'ponte') { if (E.ritmo?.pausa > 0) { pose = 'equilibrar'; giro = calmo ? 0 : Math.sin(E.relogio * 22) * .1; } dy = -Math.sin(E.pulinho / .25 * Math.PI) * 14; }
  sombra(x, chao, Math.max(20, 46 - E.y * .15));
  boneco(g, spr(eu, euChave, pose, t), x, y + dy, { giro, sombra: false });
  if (E.queda > 0 && !calmo) texto('✶ ✶', x, y - 215 + Math.sin(E.relogio * 12) * 5, 38, '#ffd34d');
  if (E.pos < TRECHOS[0].ini && E.fase !== 'festa') { g.fillStyle = '#2a1430'; g.fillRect(x - 62, y - 250, 124, 50); g.fillStyle = '#fff3da'; g.fillRect(x - 58, y - 246, 116, 42); texto('VOCÊ', x, y - 224, 32); }
}
// aviso antecipado, medidor de equilíbrio e marcador de ritmo
function dicas(m) {
  if (E.fase !== 'corre') return false;
  let agora = false;
  if (m === 'corre') {
    for (const b of E.barreiras) if (!b.ok && b.x > E.pos && X(b.x) < v.x + v.w) { const perto = b.x - E.pos < 150; seta(X(b.x), CHAO - b.h - 62, true, perto); agora ||= perto && 1; }
    for (const l of E.lamas) if (!l.ok && l.a > E.pos - 20 && X(l.a) < v.x + v.w) { const perto = l.a - E.pos < 130; seta(X((l.a + l.b) / 2), CHAO - 80, true, perto); agora ||= perto && 1; }
    for (const c of E.cordas) if (!c.caiu && c.b - 40 > E.pos && X(c.a) < v.x + v.w) { const perto = c.a - E.pos < 170; seta(Math.max(X(c.a), X(E.pos) + 120), CHAO - 220, false, perto); agora ||= perto && -1; }
  }
  const cx = X(E.pos) + 40, cy = 430;
  if (m === 'sarrafo') {
    g.fillStyle = '#2a1430'; g.fillRect(cx - 210, cy - 26, 420, 52); g.fillStyle = '#c0453a'; g.fillRect(cx - 204, cy - 20, 408, 40);
    g.fillStyle = '#e9b41c'; g.fillRect(cx - 150, cy - 20, 300, 40); g.fillStyle = '#4fae62'; g.fillRect(cx - 72, cy - 20, 144, 40);
    g.fillStyle = '#2a1430'; g.fillRect(cx + E.bal * 196 - 12, cy - 36, 24, 72); g.fillStyle = '#fff3da'; g.fillRect(cx + E.bal * 196 - 6, cy - 30, 12, 60);
    const vt = E.ventos.find(q => !q.foi && q.x - E.pos < 260 && q.x > E.pos);
    if (vt) texto(vt.s > 0 ? 'VENTO ▶▶' : '◀◀ VENTO', cx, cy - 66, 46, '#bfe6f2');
    if (Math.abs(E.bal) > .35) agora = E.bal > 0 ? -1 : 1;
  }
  if ((m === 'ponte' || m === 'pneu') && E.ritmo?.m === m) {
    const R = m === 'ponte' ? PONTE : PNEU, r = E.ritmo, i = r.feito.length;
    R.t.forEach((_, k) => elipse(cx + (k - (R.t.length - 1) / 2) * 34, cy - 88, 12, 12, k < i ? (r.feito[k] ? '#6fe08a' : '#ff7a66') : 'rgba(255,243,218,.55)'));
    if (i < R.t.length) {
      const falta = R.t[i] - r.t, na = Math.abs(falta) <= JANELA * .8;
      elipse(cx, cy, 52, 52, na ? 'rgba(111,224,138,.85)' : 'rgba(42,20,48,.8)');
      g.lineWidth = 8; g.strokeStyle = '#fff3da'; g.beginPath(); g.arc(cx, cy, 52, 0, 7); g.stroke();
      g.strokeStyle = '#ffc83d'; g.beginPath(); g.arc(cx, cy, 52 + Math.max(0, falta) * 110, 0, 7); g.stroke();
      texto(m === 'ponte' ? 'PISE' : i % 2 ? 'DOIS' : 'UM', cx, cy, 36);
      if (na) agora = m === 'ponte' ? 2 : i % 2 ? 1 : -1;
    }
  }
  return agora;
}
function botoes(m, agora) {
  const [a, b] = { corre: ['▼ ABAIXAR', '▲ PULAR'], sarrafo: ['◀ ESQUERDA', 'DIREITA ▶'], ponte: ['PISE ♪', 'PISE ♪'], pneu: ['① UM', 'DOIS ②'] }[m];
  if (bEsq.textContent !== a) bEsq.textContent = a;
  if (bDir.textContent !== b) bDir.textContent = b;
  bEsq.classList.toggle('agora', agora === -1 || agora === 2); bDir.classList.toggle('agora', agora === 1 || agora === 2);
}
function barraPercurso() {
  const w = 560, x = v.x + v.w / 2 - w / 2, y = v.y + 60 / v.k;
  g.fillStyle = '#fff0c2'; g.fillRect(x - 4, y - 4, w + 8, 24); g.fillStyle = '#26142e'; g.fillRect(x, y, w, 16);
  g.fillStyle = '#ffc93c'; g.fillRect(x, y, w * Math.min(1, E.pos / CHEGADA), 16);
  g.fillStyle = '#fff3da'; for (const t of TRECHOS) g.fillRect(x + w * t.ini / CHEGADA - 3, y - 6, 6, 28);
}

let resto = 0;
function desenha(gg, vv) {
  g = gg; v = { x: vv.x, y: vv.y + TOPO, w: vv.w, h: vv.h, k: vv.k };
  if (!J?.jogando) fila.shift()?.();
  PX = v.x + Math.min(v.w * .28, 520);
  cam = E.fase === 'festa' ? Math.min(E.pos, CHEGADA - 350) : E.pos;
  const m = modo();
  g.save(); g.translate(0, -TOPO);
  if (v.y < 0) { g.fillStyle = '#3b3a78'; g.fillRect(v.x, v.y, v.w, -v.y + 1); g.fillStyle = '#1a2418'; g.fillRect(v.x, 899, v.w, v.h); }
  g.drawImage(fundo.ceu, v.x, 0, v.w, 900);
  if (E.tremor > 0 && !calmo) g.translate(Math.sin(E.relogio * 90) * E.tremor * 18, Math.cos(E.relogio * 70) * E.tremor * 12);
  repete(fundo.morros, .06); repete(fundo.mata, .15); repete(fundo.campo, .4);
  if (E.fase !== 'festa') colegas();
  repete(fundo.chao, 1);
  plateia();
  TRECHOS.forEach((t, i) => { const x = X(t.ini); if (naTela(x, 260)) g.drawImage(placas[i], x - placas[i].width / 2, CHAO - 340); });
  pista();
  festa();
  barreiras();
  equipe(m);
  jogador(m);
  cordas();
  homenagemLargada();
  for (const p of E.po) { g.globalAlpha = Math.min(1, p.t * 2); g.fillStyle = p.cor; g.fillRect(X(p.x), p.y, 8, 8); }
  g.globalAlpha = 1;
  if (E.fase === 'festa' && !calmo) for (let i = 0; i < 60; i++) { g.fillStyle = CLASSES[i % 6].cor; g.fillRect(v.x + (i * 137.5) % v.w, (i * 97 + E.festa * (120 + i % 7 * 30)) % 700, 9, 14); }
  g.imageSmoothingEnabled = true; repete(fundo.frente, 1.35); g.imageSmoothingEnabled = false;
  g.restore();
  g.save(); g.translate(0, -TOPO);
  const agora = dicas(m);
  if (J?.jogando) {
    barraPercurso(); botoes(m, agora);
    J.placar({ Tempo: relogio(E.tempo), Obstáculo: `${Math.max(1, E.trecho + 1)}/5` });
  } else bEsq.hidden = bDir.hidden = true;
  g.restore();
}

fundo = camadas(); fundo.luzes.id = 'luzes'; document.getElementById('palco').after(fundo.luzes); // luz e vinheta paradas: o navegador compõe, sem redesenhar
obj = pecas(); placas = TRECHOS.map((t, i) => placaTrecho(i + 1, t.curto));
prepara();
document.body.append(bEsq, bDir);
criaPalco(document.getElementById('palco'), {
  larg: 1300, alt: 740, desenha,
  passo(dt) {
    if (innerHeight > innerWidth && innerWidth <= 700 && J?.jogando) return; // em pé: pausa até virar
    resto += dt * acel;
    while (resto >= PASSO) { resto -= PASSO; passo(PASSO); }
  },
  toca: (p, e) => pc && e.pointerType === 'mouse' || aperta(e.clientX > innerWidth / 2 ? 1 : -1, e.pointerId),
  solta: (p, c, e) => larga(e.pointerId),
});
J = jogo({
  id: 'cross', prova: 6, titulo: 'Desbrava Cross', maximo: 100, deitado: true,
  como: ['Corra pelos 5 obstáculos. Errou? Levante e continue.', '▲ PULAR: direita ou espaço. Segure para ir mais alto.', '▼ ABAIXAR: esquerda ou seta para baixo. Segure.'],
  pc: ['Corra pelos 5 obstáculos. Errou? Levante e continue.', '▲ PULAR: botão esquerdo do mouse, Espaço, W ou seta para cima. Segure para ir mais alto.', '▼ ABAIXAR: botão direito do mouse, S ou seta para baixo. Segure.', 'No sarrafo e no pneu: esquerda e direita (os dois botões do mouse, setas ou A e D).'],
  previa(c) { c.width = 160; c.height = 224; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(personagem(meuVisual(), 'correr', { t: .1 }), 0, 0, 160, 224); },
  comeca() { prepara(); dedos.clear(); E = nova(); resto = 0; bEsq.hidden = bDir.hidden = false; },
});
// só para o teste: estado da corrida e relógio acelerado
window.__cross = {
  get acel() { return acel; }, set acel(n) { acel = n; },
  get estado() {
    return { fase: E.fase, modo: modo(), pos: E.pos, y: E.y, bal: E.bal, erros: [...E.erros], tempo: E.tempo, pontos: E.erros.map((_, i) => pontosTrecho(i)), bonus: bonus(), baixo: rastejando(),
      ritmo: E.ritmo && { m: E.ritmo.m, t: E.ritmo.t, i: E.ritmo.feito.length, pausa: E.ritmo.pausa, alvo: (E.ritmo.m === 'ponte' ? PONTE : PNEU).t[E.ritmo.feito.length] } };
  },
  pista: { BARREIRAS, LAMAS, CORDAS, SARRAFO, CHEGADA, PONTE, PNEU },
};
