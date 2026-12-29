// Roleta das classes e Foguete: 6 giros com pergunta e 2 lançamentos do foguete de garrafa PET no kit de cordas.
import { jogo, el, calmo, meuVisual } from '../../comum/moldura.js';
import { criaPalco, sprite, anima, boneco } from '../../comum/palco.js';
import { personagem, CLUBE } from '../../comum/personagem.js';
import { BANCO, sorteia } from '../../comum/perguntas.js';
import { CLASSES } from '../../comum/classes.js';
import { som, preparaSons } from '../../comum/som.js';
import { campo, roda, foguete, lancador, bomba, alvo } from './arte.js';
preparaSons('foguete', 'bate', 'torcida');

const G = 900, BICO = 110; // gravidade (px/s²) e altura de onde a garrafa sai
const PASSO = Math.PI / 3, VOLTA = Math.PI * 2;

// posição do foguete t segundos depois do lançamento (x para a frente, y para cima)
export function voo(pressao, graus, vento, t) {
  const v = 500 + 8.5 * pressao, a = graus * Math.PI / 180;
  return { x: v * Math.cos(a) * t + vento * t * t / 2, y: BICO + v * Math.sin(a) * t - G * t * t / 2, vx: v * Math.cos(a) + vento * t, vy: v * Math.sin(a) - G * t };
}
export const duracao = (pressao, graus) => { const vy = (500 + 8.5 * pressao) * Math.sin(graus * Math.PI / 180); return (vy + Math.sqrt(vy * vy + 2 * G * BICO)) / G; };
export const onde = (pressao, graus, vento) => voo(pressao, graus, vento, duracao(pressao, graus)).x;
export const pontosDe = d => d <= 45 ? 20 : d <= 100 ? 15 : d <= 180 ? 10 : d <= 300 ? 5 : 0;

const est = window.__roleta = { fase: 'capa', classe: '', certa: '', acertos: 0, pontos: 0, pressao: 0, angulo: 45, alvo: 1000, vento: 0, lancamento: 0, caiu: null, ganhou: [], rapido: false, onde };
let J = null, feitas = [], ang = 0, giro = null, arrasto = null, ui = null, palco = null, tempo = 0, bombeando = false, bombada = 0, voando = null, gotas = [], cam = null, palheta = 0, espera = null, rodaCv = roda([]), fundoCv = null;
const arte = {};

// ---- roleta ----
const fatia = a => Math.floor(((-a + PASSO / 2) % VOLTA + VOLTA) % VOLTA / PASSO); // classe que está na palheta
function gira(forca = 8, sentido = 1) {
  if (est.fase !== 'gira') return;
  const livres = CLASSES.map((c, i) => i).filter(i => !feitas.includes(CLASSES[i].id)), i = sorteia(livres)[0];
  const alvoAng = -i * PASSO + (Math.random() - .5) * PASSO * .7, resto = ((alvoAng - ang) * sentido % VOLTA + VOLTA) % VOLTA;
  const voltas = calmo || est.rapido ? 1 : Math.max(3, Math.min(6, Math.round(forca / 2.5)));
  est.fase = 'girando'; est.classe = CLASSES[i].id; arrasto = null;
  giro = { de: ang, por: sentido * (resto + VOLTA * voltas), t: 0, dur: est.rapido ? .05 : calmo ? .8 : 2.2 + voltas * .35, fatia: fatia(ang) };
  ui?.querySelector('.girar')?.remove(); som.clique();
}
async function pergunta() {
  est.fase = 'pergunta';
  const c = CLASSES.find(k => k.id === est.classe), q = sorteia(BANCO[c.id])[0], partida = J.partida;
  est.certa = q.c; feitas.push(c.id);
  const certo = await J.pergunta(q, `Classe ${c.nome}`);
  if (partida !== J.partida) return;
  if (certo) { est.acertos++; est.pontos += 10; }
  rodaCv = roda(feitas); placar();
  if (feitas.length < 6) { est.fase = 'gira'; botaoGirar(); } else comecaFoguete();
}
function placar() {
  if (est.lancamento) J.placar({ Foguete: `${est.lancamento}/2`, Pontos: est.pontos });
  else J.placar({ Giro: `${Math.min(6, feitas.length + 1)}/6`, Pontos: est.pontos });
}
const tira = () => { ui?.remove(); ui = null; bombeando = false; };
function botaoGirar() {
  tira();
  ui = el('section', { id: 'rol' }, el('button', { class: 'girar principal', onclick: () => gira(6 + Math.random() * 8) }, 'GIRAR'));
  document.body.append(ui); placar();
}

// ---- foguete ----
function comecaFoguete() {
  est.lancamento = 0; J.avisa('Agora o foguete! Caia no kit de cordas.', 2200);
  document.getElementById('hud').replaceChildren();
  novoLancamento();
}
function novoLancamento() {
  est.lancamento++; est.fase = 'mira'; est.pressao = 0; est.caiu = null; voando = null; gotas = []; espera = null;
  // em tela em pé o alvo fica mais perto, para tudo aparecer maior
  est.alvo = innerHeight > innerWidth ? 550 + Math.round(Math.random() * 8) * 25 : 800 + Math.round(Math.random() * 10) * 25;
  est.vento = (Math.random() < .5 ? -1 : 1) * (20 + Math.round(Math.random() * 5) * 20);
  tira();
  const angulo = el('input', { type: 'range', min: 20, max: 75, step: 1, value: est.angulo, 'aria-label': 'Ângulo do foguete', oninput: e => mira(+e.target.value) });
  const b = el('button', { class: 'bombear', onpointerdown: e => { if (e.button) return; e.preventDefault(); try { e.currentTarget.setPointerCapture(e.pointerId); } catch {} enche(6); bombeando = true; }, onpointerup: () => { bombeando = false; }, onpointercancel: () => { bombeando = false; }, onclick: e => { if (e.detail === 0 && !e.pointerType) enche(6); }, oncontextmenu: e => e.preventDefault() }, 'BOMBEAR');
  ui = el('section', { id: 'rol' },
    el('div', { class: 'medidores' },
      el('div', { class: 'linha' }, 'Pressão', el('div', { class: 'barra', role: 'meter', 'aria-label': 'Pressão', 'aria-valuemin': 0, 'aria-valuemax': 100 }, el('i')), el('output', { class: 'p' }, '0')),
      el('label', {}, 'Ângulo', angulo, el('output', { class: 'a' }, est.angulo + '°'))),
    el('div', { class: 'botoes' }, b, el('button', { class: 'soltar', onclick: () => enche(-10) }, 'Soltar ar'), el('button', { class: 'lancar', onclick: lanca }, 'LANÇAR')));
  document.body.append(ui); medidores(); placar();
}
function medidores() {
  if (!ui?.querySelector('.barra')) return;
  const p = Math.round(est.pressao);
  ui.querySelector('.barra i').style.width = p + '%'; ui.querySelector('.barra').setAttribute('aria-valuenow', p);
  ui.querySelector('output.p').textContent = p; ui.querySelector('output.a').textContent = est.angulo + '°';
  ui.querySelector('input').value = est.angulo;
}
function mira(g) { if (est.fase !== 'mira') return; est.angulo = Math.max(20, Math.min(75, Math.round(g))); medidores(); }
function enche(n) {
  if (est.fase !== 'mira') return;
  est.pressao = Math.max(0, Math.min(100, est.pressao + n)); bombada = .5; medidores();
  if (n > 0) som.clique();
}
function lanca() {
  if (est.fase !== 'mira') return;
  if (est.pressao < 10) return J.avisa('Bombeie mais ar na garrafa!', 1400, 'ruim');
  est.fase = 'voo'; bombeando = false; voando = { t: 0, fim: duracao(est.pressao, est.angulo), p: est.pressao, a: est.angulo, v: est.vento };
  ui.hidden = true; som.foguete();
}
function pousa() {
  const x = onde(voando.p, voando.a, voando.v), d = Math.abs(x - est.alvo), pts = pontosDe(d);
  est.caiu = x; est.ganhou.push(pts); est.pontos += pts; est.fase = 'pousou'; placar();
  pts >= 15 ? (som.certo(), som.torcida(.35)) : som.bate();
  J.avisa(pts === 20 ? 'Bem no kit de cordas! +20' : pts ? `Perto! +${pts}` : x < est.alvo ? 'Caiu curto.' : 'Passou do alvo.', 2400, pts ? 'bom' : 'ruim');
  espera = est.rapido ? .1 : 2.6;
}
function segue() {
  espera = null;
  if (est.lancamento < 2) return novoLancamento();
  est.fase = 'fim'; tira();
  const lanc = est.ganhou.reduce((a, b) => a + b, 0);
  J.fim(est.pontos, { titulo: est.pontos >= 80 ? 'Missão cumprida!' : est.pontos >= 50 ? 'Muito bem!' : 'Continue treinando!',
    linhas: [['Perguntas certas', `${est.acertos} de 6`], ['1º lançamento', `${est.ganhou[0]} de 20`], ['2º lançamento', `${est.ganhou[1]} de 20`], ['Lançamentos', `${lanc} de 40`]],
    dica: 'Revise o que cada classe estuda, o Voto, a Lei, o Alvo e o Lema.' });
}

// ---- entrada ----
let centro = { x: 0, y: 0, r: 0 };
const angulo = p => Math.atan2(p.y - centro.y, p.x - centro.x);
function toca(p) {
  if (!J?.jogando || arrasto) return; // só um dedo de cada vez
  if (est.fase === 'gira' && Math.hypot(p.x - centro.x, p.y - centro.y) < centro.r * 1.15) arrasto = { id: p.id, antes: angulo(p), w: 0, t: performance.now(), andou: 0 };
  else if (est.fase === 'mira' && cam) { const m = noMundo(p); if (Math.hypot(m.x, m.y - BICO) < 300) arrasto = { id: p.id, foguete: true }; }
}
const noMundo = p => ({ x: (p.x - cam.ox) / cam.z, y: (cam.oy - p.y) / cam.z });
function arrasta(p, ativo) {
  if (!ativo || p.id !== arrasto?.id) return;
  if (arrasto.foguete) { const m = noMundo(p); return mira(Math.atan2(m.y - BICO + 60, Math.max(20, m.x + 60)) * 180 / Math.PI); }
  if (est.fase !== 'gira') return;
  const a = angulo(p), d = ((a - arrasto.antes + Math.PI * 3) % VOLTA) - Math.PI, agora = performance.now();
  const antes = fatia(ang); ang += d; if (fatia(ang) !== antes) som.clique();
  arrasto.w = d / Math.max(.008, (agora - arrasto.t) / 1000); arrasto.t = agora; arrasto.antes = a; arrasto.andou += Math.abs(d);
}
function solta(p) {
  if (p.id !== arrasto?.id) return;
  const a = arrasto; arrasto = null;
  if (a && !a.foguete && a.andou > .25) gira(Math.min(16, Math.max(6, Math.abs(a.w))), Math.sign(a.w) || 1);
}
addEventListener('keydown', e => {
  if (!J?.jogando || est.fase === 'pergunta') return;
  const k = e.key;
  if (k === ' ' || k === 'Enter' || k.startsWith('Arrow')) {
    if (e.target.tagName === 'INPUT' && k.startsWith('Arrow')) return;
    if (k === 'Enter' && e.target.closest?.('#casa, #som, .soltar')) return;
    e.preventDefault();
    if (est.fase === 'gira') { if (!e.repeat && (k === ' ' || k === 'Enter')) gira(6 + Math.random() * 8); }
    else if (est.fase === 'mira') {
      if (k === ' ') { if (!e.repeat) { enche(6); bombeando = true; } }
      else if (k === 'Enter') lanca();
      else if (k === 'ArrowUp' || k === 'ArrowLeft') mira(est.angulo + 1);
      else mira(est.angulo - 1);
    }
  }
});
// roda do mouse ajusta o ângulo; S ou Backspace solta o ar
addEventListener('wheel', e => { if (J?.jogando && est.fase === 'mira') mira(est.angulo + (e.deltaY < 0 ? 1 : -1)); }, { passive: true });
addEventListener('keydown', e => { if (J?.jogando && est.fase === 'mira' && (e.key.toLowerCase() === 's' || e.key === 'Backspace')) { e.preventDefault(); enche(-10); } });
addEventListener('keyup', e => { if (e.key === ' ') { bombeando = false; if (J?.jogando && est.fase === 'mira') e.preventDefault(); } });
addEventListener('blur', () => { bombeando = false; });

// ---- desenho ----
function escreve(g, txt, x, y, t, cor = '#fff3da') { g.font = `800 ${t}px system-ui, -apple-system, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(20,8,30,.75)'; g.fillText(txt, x + 2, y + 3); g.fillStyle = cor; g.fillText(txt, x, y); }
function etiqueta(g, txt, x, y, t) { g.font = `800 ${t}px system-ui, -apple-system, sans-serif`; const w = g.measureText(txt).width + t; g.fillStyle = 'rgba(38,20,46,.93)'; g.fillRect(x - w / 2, y - t * .8, w, t * 1.6); g.strokeStyle = '#ffc93c'; g.lineWidth = t * .12; g.strokeRect(x - w / 2, y - t * .8, w, t * 1.6); escreve(g, txt, x, y + 1, t); }

// plateia: a adulta de cabelo comprido fica na frente, inteira e por último
const PLATEIA = [['franja', 2, 0, -16], ['ondulado', 0, 94, -14], ['liso', 3, 286, -14], ['cachos', 5, 378, -16], ['convidada', null, 190, 8]];
function plateia(g, x0, y0, esc, festa) {
  for (const [quem, cl, dx, dy] of PLATEIA) {
    const v = { ...CLUBE[quem], ...(cl === null ? {} : { classe: CLASSES[cl].cor }) }, pose = festa ? 'festa' : 'frente';
    const s = anima(`${quem}:${pose}`, festa ? 8 : 12, calmo ? 0 : tempo * (festa ? 1.4 : .35) + dx / 300, u => personagem(v, pose, { t: u }));
    boneco(g, s, x0 + dx * esc / 2, y0 + dy * esc / 2, { esc: quem === 'convidada' ? esc * 1.04 : esc });
  }
}

function desenhaRoleta(g, v) {
  const deitado = v.w > v.h;
  // em pé: roda em cima, plateia embaixo dela, pergunta no rodapé; deitado: tudo à esquerda da pergunta
  const k = deitado ? Math.min(1.2, v.h * .54 / 464) : Math.min(1.4, v.w * .66 / 480);
  const cx = deitado ? v.x + v.w * .22 : v.x + v.w / 2, cy = deitado ? v.y + v.h * .42 : v.y + v.h * .105 + 250 * k;
  centro = { x: cx, y: cy, r: 232 * k };
  g.strokeStyle = '#1b0f16'; g.lineCap = 'round';
  for (const s of [-1, 1]) { g.lineWidth = 34; g.strokeStyle = '#1b0f16'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + s * 150 * k, cy + 285 * k); g.stroke(); g.lineWidth = 22; g.strokeStyle = '#b9a843'; g.stroke(); }
  g.save(); g.translate(cx, cy); g.rotate(ang); g.drawImage(rodaCv, -240 * k, -240 * k, 480 * k, 480 * k); g.restore();
  // palheta
  g.save(); g.translate(cx, cy - 232 * k); g.rotate(palheta);
  g.fillStyle = '#fff3da'; g.strokeStyle = '#1b0f16'; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-28 * k, -20 * k); g.lineTo(28 * k, -20 * k); g.lineTo(0, 44 * k); g.closePath(); g.fill(); g.stroke(); g.restore();
  const esc = deitado ? 2 : 2.2, larg = 394 * esc / 2;
  const px = deitado ? Math.min(cx + 270 * k, v.x + v.w * .47 - larg - 40) : cx - 190 * esc / 2;
  const py = deitado ? v.y + v.h - 40 : cy + 285 * k + 112 * esc * .82;
  // em pé a pergunta sobe do rodapé: a plateia fica sempre acima dela
  const caixa = !deitado && document.getElementById('pergunta');
  plateia(g, Math.max(v.x + 60, px), Math.min(py, v.y + v.h - 20, caixa ? v.y + caixa.getBoundingClientRect().top / v.k - 24 : Infinity), esc, false);
}

// câmera do campo: parada, mostrando lançador, plateia e alvo; só afasta se o foguete for passar da tela
function camera(v, dt) {
  const deitado = v.w > v.h, chao = v.y + v.h * (deitado ? .8 : .66);
  const de = deitado ? -730 : -270;
  let ate = est.alvo + (deitado ? 600 : 260), alto = 0;
  if (voando) {
    ate = Math.max(ate, onde(voando.p, voando.a, voando.v) + 150);
    if (est.fase === 'voo') alto = BICO + ((500 + 8.5 * voando.p) * Math.sin(voando.a * Math.PI / 180)) ** 2 / (2 * G) + 60;
  }
  const z = Math.min(1, v.w / (ate - de), alto ? (chao - v.y - 60 / v.k) / alto : 1);
  const ox = v.x + (v.w - (ate - de) * z) / 2 - de * z;
  if (!cam || calmo) cam = { z, ox, oy: chao };
  else { const s = 1 - Math.exp(-dt * (est.fase === 'voo' ? 7 : 4)); cam.z += (z - cam.z) * s; cam.ox += (ox - cam.ox) * s; cam.oy = chao; }
}
function desenhaFoguete(g, v, dt) {
  const p = voando && voo(voando.p, voando.a, voando.v, voando.t);
  camera(v, dt);
  const { z, ox, oy } = cam;
  // letra das placas: nunca menor que 16 px na tela
  const letra = t => Math.max(t, 16 / (z * v.k));
  // fundo com paralaxe: repete espelhado para os lados
  const desl = (ox - v.x) * .25, L = fundoCv.width, n0 = Math.floor(-desl / L);
  for (let n = n0; n <= n0 + 2; n++) { g.save(); g.translate(v.x + desl + n * L, v.y); if (n & 1) { g.translate(L, 0); g.scale(-1, 1); } g.drawImage(fundoCv, 0, 0, L + 1, fundoCv.height); g.restore(); }
  g.save(); g.translate(ox, oy); g.scale(z, z);
  // chão do campo: tufos e estacas de distância
  for (let x = -800; x < 2600; x += 95) { g.fillStyle = '#3f4a2e'; const y = 30 + (x * 37 % 90 + 90) % 90; g.fillRect(x, y, 16, 8); g.fillRect(x + 4, y - 8, 4, 8); g.fillRect(x + 12, y - 12, 4, 12); }
  const pulo = 250 * z * v.k < 70 ? 500 : 250; // bem afastado, só uma placa sim, outra não
  for (let x = pulo; x <= 1750; x += pulo) { if (Math.abs(x - est.alvo) < 400) continue; g.fillStyle = '#6d4128'; g.fillRect(x - 4, -34, 8, 40); etiqueta(g, `${x / 50} m`, x, -46, letra(24)); }
  const esc = v.w > v.h ? 2 : 2.3;
  g.drawImage(arte.alvo, est.alvo - 400, -140);
  etiqueta(g, `Kit de cordas · ${est.alvo / 50} m`, v.w > v.h ? est.alvo - Math.max(240, 10 + 90 / (z * v.k)) : est.alvo - 120, -150, letra(34));
  // bomba, mangueira e quem bombeia
  const aperto = bombada > 0 ? Math.sin((.5 - bombada) * VOLTA) : 0;
  g.strokeStyle = '#2a1a30'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(-90, -14); g.bezierCurveTo(-60, 16, -30, 14, -16, -70); g.stroke();
  g.drawImage(arte.bombas[Math.max(0, Math.min(3, Math.round(aperto * 3)))], -130, -168);
  const eu = meuVisual(), fase = bombada > 0 ? (.75 + 1 - bombada * 2) % 1 : .75;
  const s = est.fase === 'pousou' && est.ganhou.at(-1) >= 15 ? anima('eu-festa', 8, tempo * 1.4, u => personagem(eu, 'festa', { t: u }))
    : est.fase === 'mira' ? anima('eu-bomba', 10, fase, u => personagem(eu, 'bombear', { t: u })) : sprite('eu-frente', () => personagem(eu, 'frente'));
  boneco(g, s, -185, 2, { esc });
  g.drawImage(arte.lancador, -110, -163);
  // linha de previsão: cresce a cada acerto
  if (est.fase === 'mira' && est.pressao >= 10) {
    const T = duracao(est.pressao, est.angulo) * (.14 + .12 * est.acertos);
    for (let t = .08; t <= T; t += .075) { const q = voo(est.pressao, est.angulo, est.vento, t); g.fillStyle = '#2a1430'; g.fillRect(q.x - 8, -q.y - 8, 16, 16); g.fillStyle = '#fff6d0'; g.fillRect(q.x - 5, -q.y - 5, 10, 10); }
  }
  for (const d of gotas) { g.globalAlpha = Math.max(0, d.vida); g.fillStyle = d.cor; g.fillRect(d.x - d.t / 2, -d.y - d.t / 2, d.t, d.t); }
  g.globalAlpha = 1;
  let fx = 0, fy = BICO, fa = est.angulo * Math.PI / 180;
  if (p) { fx = p.x; fy = p.y; fa = Math.atan2(p.vy, p.vx); }
  if (est.fase === 'pousou') { fx = est.caiu; fy = 22; fa = -.35; }
  g.save(); g.translate(fx, -fy); g.rotate(-fa); g.drawImage(arte.foguete, -120, -56); g.restore();
  // plateia por último, para nada tapar: deitado, logo depois do alvo; em pé, numa fileira ao fundo
  plateia(g, v.w > v.h ? est.alvo + 80 : est.alvo - 420, v.w > v.h ? -105 : -250, v.w > v.h ? 2 : 2.6, est.fase === 'pousou' && est.ganhou.at(-1) >= 10);
  g.restore();
  // vento
  const forca = Math.abs(est.vento) / 40, seta = est.vento > 0 ? '→' : '←', t = 14 / v.k;
  if (est.fase !== 'pousou') etiqueta(g, `Vento ${seta.repeat(Math.ceil(forca))}`, v.x + (v.w > v.h ? 90 / v.k : v.w / 2), v.y + (v.w > v.h ? 80 : 90) / v.k, t * 1.15);
}

function desenha(g, v, dt) {
  const fw = Math.round(v.w / 4) * 4, fh = Math.round(v.h / 4) * 4, foguetes = est.lancamento > 0 && J?.jogando;
  const hz = v.w > v.h ? (foguetes ? .6 : .48) : foguetes ? .52 : .36, chave = `${fw}x${fh}:${hz}`;
  if (arte.chave !== chave) { arte.chave = chave; fundoCv = campo(fw, fh, hz); cam = null; }
  g.imageSmoothingEnabled = false;
  if (foguetes) return desenhaFoguete(g, v, dt);
  g.drawImage(fundoCv, v.x, v.y, v.w, v.h);
  if (J?.jogando) desenhaRoleta(g, v);
  else { g.save(); g.globalAlpha = .9; g.translate(v.x + v.w / 2, v.y + v.h / 2); g.rotate(calmo ? 0 : tempo * .12); g.drawImage(rodaCv, -240, -240); g.restore(); }
}

function passo(dt) {
  tempo += dt;
  palheta *= Math.pow(.001, dt);
  if (!J?.jogando) { if (ui) tira(); return; }
  if (giro) {
    giro.t += dt;
    const u = Math.min(1, giro.t / giro.dur), antes = giro.fatia;
    ang = giro.de + giro.por * (1 - (1 - u) ** 3);
    giro.fatia = fatia(ang);
    if (giro.fatia !== antes) { som.clique(); palheta = -.35 * Math.sign(giro.por); }
    if (u >= 1) { giro = null; pergunta(); }
  }
  if (bombada > 0) bombada = Math.max(0, bombada - dt * 2);
  if (bombeando && est.fase === 'mira') { est.pressao = Math.min(100, est.pressao + 28 * dt); if (bombada <= 0) { bombada = .5; som.clique(); } medidores(); }
  if (est.fase === 'voo') {
    voando.t = est.rapido ? voando.fim : Math.min(voando.fim, voando.t + dt * .8);
    const p = voo(voando.p, voando.a, voando.v, voando.t), a = Math.atan2(p.vy, p.vx);
    if (voando.t < .9) for (let i = 0; i < 4; i++) gotas.push({ x: p.x - Math.cos(a) * 100, y: p.y - Math.sin(a) * 100, vx: -Math.cos(a) * 220 + (Math.random() - .5) * 160, vy: -Math.sin(a) * 220 + (Math.random() - .5) * 160, vida: 1, t: 6 + Math.random() * 9, cor: Math.random() < .5 ? '#bfeaff' : '#6fc0ea' });
    if (voando.t >= voando.fim) { pousa(); for (let i = 0; i < 40; i++) gotas.push({ x: est.caiu + (Math.random() - .5) * 60, y: 5, vx: (Math.random() - .5) * 320, vy: Math.random() * 380, vida: 1, t: 6 + Math.random() * 8, cor: ['#bfeaff', '#6fc0ea', '#c9a06a'][i % 3] }); }
  }
  for (const d of gotas) { d.vy -= G * .6 * dt; d.x += d.vx * dt; d.y = Math.max(0, d.y + d.vy * dt); d.vida -= dt * 1.1; }
  gotas = gotas.filter(d => d.vida > 0);
  if (espera !== null && (espera -= dt) <= 0) segue();
}

function comeca(j) {
  J = j; J.partida = (J.partida || 0) + 1; tira();
  Object.assign(est, { fase: 'gira', classe: '', certa: '', acertos: 0, pontos: 0, pressao: 0, angulo: 45, lancamento: 0, caiu: null, ganhou: [], alvo: 1000, vento: 0 });
  feitas = []; giro = null; arrasto = null; voando = null; gotas = []; espera = null; cam = null; rodaCv = roda(feitas);
  botaoGirar();
}

arte.foguete = foguete(); arte.lancador = lancador(); arte.alvo = alvo(); arte.bombas = [0, 1 / 3, 2 / 3, 1].map(bomba);
palco = criaPalco(document.getElementById('palco'), { larg: 900, alt: 900, desenha, passo, toca, arrasta, solta });

jogo({
  id: 'roleta', prova: 5, titulo: 'Roleta e Foguete', maximo: 100,
  como: ['Gire 6 vezes e responda sobre cada classe (10 pontos).', 'Lance o foguete 2 vezes no kit de cordas (até 20 cada).', 'Resposta certa aumenta a linha de mira do foguete.'],
  pc: ['Gire 6 vezes (botão GIRAR, arraste a roda ou Espaço) e responda com 1 a 4.', 'Foguete: segure Espaço para bombear, setas ou roda do mouse mudam o ângulo, Enter lança e S solta o ar.', 'Resposta certa aumenta a linha de mira do foguete.'],
  previa(cv) { cv.width = cv.height = 150; cv.getContext('2d').drawImage(rodaCv, 0, 0, 150, 150); },
  comeca,
});
