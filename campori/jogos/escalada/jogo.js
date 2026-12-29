// P2 Escalada em Equipe: 7 escaladores, um por vez. A cada movimento só um apoio é firme.
import { jogo, meuVisual, calmo } from '../../comum/moldura.js';
import { criaPalco, sprite, anima, boneco } from '../../comum/palco.js';
import { personagem, CLUBE, PELES } from '../../comum/personagem.js';
import { pinta, cenario, acabamento, peca, ret, bola, vara, amarra, bandeirolas, rnd, um, semear } from '../../comum/pintura.js';
import { CLASSES } from '../../comum/classes.js';
import { som, preparaSons } from '../../comum/som.js';
preparaSons('bate', 'torcida');

// referencias/caderno-texto.txt (conteudo/provas.json, "escalada")
const PASSOS = [
  ['Ouça e cumpra', 'todas as instruções da equipe responsável.'],
  ['Use o equipamento de segurança', 'fornecido e ajustado pelos responsáveis.'],
  ['Só suba com autorização', 'espere o sinal para começar.'],
  ['Calma e concentração', 'movimentos coordenados, um de cada vez.'],
  ['Mãos e pés em equilíbrio', 'procure apoios seguros antes de se mover.'],
  ['Respeite os limites', 'não pressione colegas a continuar; incentive sem distrair.'],
];
const TOTAL = 240, META = 5, EXTRA = 8, CUSTO = 5;
const NOMES = ['Amigo', 'Comp.', 'Pesq.', 'Pion.', 'Exc.', 'Guia', 'Dir.'];
const CURTOS = ['Ami.', 'Com.', 'Pes.', 'Pio.', 'Exc.', 'Guia', 'Dir.'];
const CORES = [...CLASSES.map(c => c.cor), '#24357a'];
const MOVIMENTOS = [7, 7, 8, 8, 8, 9, 9];
const VARIADOS = [['curto', 1, '#14121a'], ['trancas', 2, '#2a1b14'], ['topete', 0, '#a86a2c'], ['longo', 1, '#5b3620'], ['cacheado', 2, '#14121a'], ['puffs', 1, '#2a1b14'], ['curto', 0, '#5b3620']]
  .map(([corte, p, cabelo]) => ({ corte, pele: PELES[p], cabelo }));

// mundo: 700 de largura, chão em CHAO, plataforma em TOPO (y cresce para baixo)
const CHAO = 1550, TOPO = 330, ESC = 2.4, ESC_TOPO = 1.8, MAOX = 17 * ESC, MAOY = 72 * ESC;
const teclado = matchMedia('(hover: hover) and (pointer: fine)').matches;
const limita = (x, a, b) => Math.max(a, Math.min(b, x));
const suave = u => u * u * (3 - 2 * u);
const mistura = (a, b, u) => a + (b - a) * u;
const relogio = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// margem de baixo do aparelho (barra do iPhone), lida do CSS para o desenho no canvas
const sonda = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'sonda' }));
let margem = 0;
const mede = () => { margem = parseFloat(getComputedStyle(sonda).paddingBottom) || 0; };
addEventListener('resize', mede); mede();

// ---- pintura feita uma vez ----
const fundo = pinta(() => { semear(23); cenario({ horizonte: 140, sol: [118, 62], trilha: false }); acabamento({ poeira: 45 }); });
const parede = pinta(() => {
  semear(7);
  const t = TOPO / 4, c = CHAO / 4;
  peca(x => {
    for (const a of [14, 161]) vara(x, [a, c + 6], [a, t - 6], 9);
    ret(x, '#8a5a34', 16, t, 143, c - t);
    for (let y = t; y < c; y += 14) { ret(x, '#66381f', 16, y, 143, 1); ret(x, '#a8744a', 16, y + 1, 143, 1); }
    for (let i = 0; i < 900; i++) ret(x, um(['#7a4a2a', '#9b6a3e']), rnd(18, 155), rnd(t + 2, c - 8), 1, rnd(2, 6));
    for (const a of [16, 156]) { ret(x, '#b98a3a', a, t, 3, c - t); for (let y = t + 40; y < c; y += 56) amarra(x, a + 1, y, 5); }
    ret(x, '#5a3420', 8, t, 159, 9); ret(x, '#d9a860', 8, t, 159, 3);
    for (const a of [20, 87, 155]) amarra(x, a, t + 5, 5);
    ret(x, '#4a5a8c', 8, c - 2, 159, 11); ret(x, '#7a8cc0', 8, c - 2, 159, 3);
  });
  // agarras de enfeite: pequenas e apagadas, para não confundir com as acesas
  peca(x => {
    for (let l = 0, y = t + 22; y < c - 12; l++, y += 20) for (let a = 30 + (l % 2) * 11; a < 150; a += 24) {
      const u = a + rnd(-5, 5), v = y + rnd(-6, 6);
      bola(x, um(['#8f8578', '#94503a', '#47708a', '#9a7a30', '#57704a']), u, v, rnd(2, 3), rnd(1.6, 2.4)); ret(x, '#cdb89a', u - 1.5, v - 1.5, 2, 1);
    }
  });
  peca(x => bandeirolas(x, [8, 36], [167, 36], 9, 12), { contorno: null });
  peca(x => { for (const a of [10, 165]) { vara(x, [a, t + 2], [a, 30], 5); amarra(x, a, 38, 3); } });
}, 700, 1640);

let J, G = { fase: 'capa', i: 0, topo: [], opcoes: [], resta: TOTAL, c: { x: 280, y: CHAO, t: .25 }, festa: 0 };
let tempo = 0, cam = null, po = [], partida = 0, rapido = 1;

const visualDe = i => {
  const meu = meuVisual();
  return CLASSES.findIndex(c => c.id === meu.classeId) === i ? meu : { ...VARIADOS[i], classe: CORES[i] };
};
const comCapacete = (i, pose, t) => anima(`esc-${i}-${pose}`, 8, t, u => personagem(G.visuais[i], pose, { t: u, capacete: CORES[i] }));
const clube = (quem, pose, t = 0) => anima(`esc-${quem}-${pose}`, 8, t, u => personagem({ ...CLUBE[quem], classe: CORES[2] }, pose, pose === 'festa' ? { t: u } : {}));

// ---- regras ----
function comeca(j) {
  J = j; partida++; po = []; cam = null;
  G = { fase: 'sobe', i: 0, topo: [], opcoes: [], resta: TOTAL, passos: 0, seguidos: 0, visuais: CORES.map((_, i) => visualDe(i)) };
  placar(); prepara();
  J.avisa(teclado ? 'Clique no apoio firme: brilho dourado' : 'Toque no apoio firme: brilho dourado', 2600);
}
const placar = () => J.placar({ Tempo: relogio(Math.ceil(G.resta)), Topo: `${G.topo.length}/7` });
function prepara() { // próximo escalador no pé da parede
  G.c = { x: 300 + (G.i % 3) * 45, y: CHAO, t: .25, giro: 0 }; G.mov = 0; G.fase = 'sobe'; G.festa = 0; acende();
}
function acende() {
  const i = G.i, n = MOVIMENTOS[i], qt = i < 2 ? 2 : 3;
  const primeiro = CHAO - MAOY, ultimo = TOPO + 70, y = mistura(primeiro, ultimo, (G.mov + 1) / n);
  const cx = limita(G.c.x, 220, 480);
  let xs = [cx - 135, cx, cx + 135];
  if (qt === 2) xs.splice(Math.random() * 3 | 0, 1);
  const bom = Math.random() * qt | 0, falsos = ['treme', 'rachado', 'longe'].sort(() => Math.random() - .5);
  G.opcoes = xs.map((x, k) => {
    const tipo = k === bom ? 'bom' : falsos.pop();
    return { x: x + (Math.random() - .5) * 16, y: y + (Math.random() - .5) * 36 - (tipo === 'longe' ? 95 : 0), tipo, cor: ['#e0602f', '#5aa0c8', '#6fa858', '#d9d0c0'][Math.random() * 4 | 0] };
  });
  G.anel = 0;
}
const periodo = () => 1.3 - G.i * .07;
const noRitmo = () => (G.anel / periodo()) % 1 > .68;
function escolhe(k) {
  const o = G.opcoes[k];
  if (!J?.jogando || G.fase !== 'sobe' || !o) return;
  if (o.tipo !== 'bom') {
    G.fase = 'escorrega'; G.u = 0; G.seguidos = 0; G.resta = Math.max(0, G.resta - CUSTO); som.errado();
    poeira(G.c.x, G.c.y - 120, 16);
    J.avisa({ treme: 'Esse apoio treme!', rachado: 'Apoio rachado!', longe: 'Longe demais!' }[o.tipo] + ` −${CUSTO} s`, 1400, 'ruim');
    G.opcoes.splice(k, 1); placar(); return;
  }
  const certo = noRitmo();
  G.seguidos = certo ? G.seguidos + 1 : 0;
  const lado = o.x >= G.c.x ? 1 : -1;
  G.de = { ...G.c }; G.para = { x: o.x - lado * MAOX, y: o.y + MAOY, t: lado > 0 ? .25 : .75 };
  G.dur = G.seguidos >= 3 ? .34 : certo ? .5 : .75; G.u = 0; G.fase = 'move'; G.opcoes = []; G.pega = o;
  som.bate(); poeira(o.x, o.y, 9);
  if (G.seguidos >= 3) J.avisa('Sequência perfeita! Mais rápido!', 900, 'bom'); else if (certo) J.avisa('No ritmo!', 700, 'bom');
}
function chegou() { // puxa o corpo para a plataforma
  G.fase = 'topo'; G.u = 0; G.de = { ...G.c }; G.para = { x: 90 + G.topo.length * 87, y: TOPO };
}
async function depoisDoTopo() {
  G.topo.push(G.i); placar(); G.fase = 'pergunta';
  if (G.topo.length === 7) return acaba();
  const n = G.i, p = PASSOS[n], outro = PASSOS[(n + 3) % 6], vez = partida;
  const q = n % 2
    ? { p: `Depois de “${PASSOS[n - 1][0]}”, o que vem agora?`, c: p[0], erradas: [outro[0]] }
    : { p: `Passo de segurança ${n + 1}: ${p[0]}…`, c: p[1], erradas: [outro[1]] };
  const certo = await J.pergunta(q, `Acertou, ganha +${EXTRA} segundos`);
  if (vez !== partida) return;
  if (certo) { G.passos++; G.resta = Math.min(TOTAL, G.resta + EXTRA); J.avisa(`+${EXTRA} segundos!`, 1200, 'bom'); placar(); }
  G.i++; prepara();
}
function acaba() {
  G.fase = 'fim'; G.opcoes = [];
  const n = G.topo.length, bonus = n >= META ? Math.min(30, Math.round(30 * G.resta / 120)) : 0;
  J.fim(n * 10 + bonus, {
    titulo: n === 7 ? 'A equipe inteira no topo!' : n >= META ? 'Meta da equipe alcançada!' : 'Faltou pouco: a meta é 5 no topo',
    linhas: [['Escaladores no topo', `${n} de 7 (meta ${META})`], ['Tempo usado', relogio(TOTAL - G.resta)], ['Bônus de tempo', `+${bonus}`], ['Passos de segurança', `${G.passos} de ${Math.min(6, n)}`]],
    dica: 'Aqueça por 5 minutos antes de qualquer subida. Beba água e descanse: faz parte do treino.',
  });
}
function poeira(x, y, n) {
  if (calmo) return;
  for (let k = 0; k < n; k++) po.push({ x: x + (Math.random() - .5) * 40, y, vx: (Math.random() - .5) * 90, vy: Math.random() * 60 - 30, vida: .5 + Math.random() * .5 });
}
function passo(dtReal) {
  const dt = dtReal * rapido; tempo += dtReal;
  for (const p of po) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 220 * dt; p.vida -= dt; }
  po = po.filter(p => p.vida > 0);
  if (!J?.jogando || G.fase === 'pergunta' || G.fase === 'fim') return;
  const antes = Math.ceil(G.resta);
  G.resta = Math.max(0, G.resta - dt); if (Math.ceil(G.resta) !== antes) placar();
  if (!G.resta) return acaba();
  const c = G.c;
  if (G.fase === 'sobe') { G.anel += dtReal; return; }
  G.u += dt / (G.fase === 'move' ? G.dur : G.fase === 'escorrega' ? 1.2 : 2.2);
  const u = Math.min(1, G.u);
  if (G.fase === 'move') {
    const e = suave(u), arco = calmo ? 0 : Math.sin(Math.PI * u), { de, para } = G;
    c.x = mistura(de.x, para.x, e) + arco * 10 * (para.t < .5 ? -1 : 1); c.y = mistura(de.y, para.y, e) - arco * 16;
    c.t = de.t === para.t ? para.t + .25 * Math.sin(Math.PI * u) : mistura(de.t, para.t, e); c.giro = arco * .06 * (para.t < .5 ? 1 : -1);
    if (u === 1) { G.mov++; if (G.mov >= MOVIMENTOS[G.i]) chegou(); else { G.fase = 'sobe'; acende(); } }
  } else if (G.fase === 'escorrega') {
    // desce um pouco, balança na corda e volta
    c.desce = 60 * Math.sin(Math.PI * Math.min(1, u * 1.15)); c.giro = calmo ? 0 : Math.sin(u * 14) * .14 * (1 - u);
    if (u === 1) { c.desce = 0; c.giro = 0; G.fase = 'sobe'; G.anel = 0; }
  } else {
    const e = suave(Math.min(1, u * 3));
    c.x = mistura(G.de.x, G.para.x, e); c.y = mistura(G.de.y, G.para.y, e); c.giro = 0;
    if (u * 3 >= 1 && !G.festa) { G.festa = 1; som.certo(); if (G.topo.length === 6) som.torcida(); poeira(c.x, TOPO, 14); J.avisa(G.topo.length === 6 ? 'Todos no topo!' : `${G.topo.length + 1} no topo!`, 1400, 'bom'); }
    if (u === 1) depoisDoTopo();
  }
}

// ---- desenho ----
const lados = v => (v.w - 640) / 2 > 190; // há espaço ao lado da parede para a plateia
function camera(v, dt) {
  const lo = -v.y - (lados(v) ? 0 : 60), hi = CHAO + (lados(v) ? 80 : 270) - (v.y + v.h);
  const quer = Math.min(hi, Math.max(lo, G.c.y - 300 - v.y - v.h * .4));
  cam = cam === null || calmo ? quer : cam + (quer - cam) * Math.min(1, dt * 4);
  return cam;
}
function apoio(g, o, k, R) {
  const treme = o.tipo === 'treme' && !calmo ? Math.sin(tempo * 45) * 5 : 0, x = o.x + treme, y = o.y;
  const bom = o.tipo === 'bom', exigente = G.i >= 3;
  // o firme brilha parado; nas classes mais altas os falsos também acendem, mas piscando
  if (bom || exigente) {
    const alfa = bom ? .9 : calmo ? .35 : .25 + .35 * Math.abs(Math.sin(tempo * 9 + k));
    const gr = g.createRadialGradient(x, y, 6, x, y, 62); gr.addColorStop(0, `rgba(255,224,110,${alfa})`); gr.addColorStop(1, 'rgba(255,224,110,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, 62, 0, 7); g.fill();
  }
  const oval = (cor, rx, ry, dx = 0, dy = 0) => { g.fillStyle = cor; g.beginPath(); g.ellipse(x + dx, y + dy, rx, ry, 0, 0, 7); g.fill(); };
  oval('#2a1420', 30, 25, 0, 3); oval(bom ? '#ffd34d' : o.cor, 25, 20); oval(bom ? '#fff6c0' : 'rgba(255,255,255,.45)', 9, 5, -8, -8); oval('#2a1420', 4, 4);
  if (o.tipo === 'rachado') {
    g.strokeStyle = '#1c0c14'; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 4, y - 24); g.lineTo(x + 6, y - 8); g.lineTo(x - 7, y + 3); g.lineTo(x + 8, y + 22); g.moveTo(x + 6, y - 8); g.lineTo(x + 22, y - 3); g.stroke();
  }
  if (treme) { g.strokeStyle = '#fff3da'; g.lineWidth = 4; for (const s of [-1, 1]) { g.beginPath(); g.arc(o.x, y, 38, s > 0 ? -.5 : 2.64, s > 0 ? .5 : 3.64); g.stroke(); } }
  // anel de ritmo: tocar quando ele encosta no apoio
  const u = G.fase === 'sobe' ? (G.anel / periodo()) % 1 : 0;
  g.lineWidth = noRitmo() ? 8 : 4; g.strokeStyle = noRitmo() ? '#ffffff' : 'rgba(255,246,208,.7)';
  g.beginPath(); g.arc(x, y, mistura(R * 1.5, 32, u), 0, 7); g.stroke();
}
function selo(g, v, o, n) { // número da tecla
  g.fillStyle = '#2b1a2e'; g.beginPath(); g.arc(o.x, o.y + 40, 16, 0, 7); g.fill();
  g.fillStyle = '#ffc83d'; g.font = '900 24px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, o.x, o.y + 41);
}
function corda(g, x, ate, frouxa) {
  for (const [cor, l] of [['#5a3420', 9], ['#f0d8a0', 5]]) { g.strokeStyle = cor; g.lineWidth = l; g.beginPath(); g.moveTo(x, TOPO + 12); g.quadraticCurveTo(mistura(x, ate.x, .5) + frouxa, (TOPO + ate.y) / 2, ate.x, ate.y); g.stroke(); }
}
function plateia(g, v) {
  const viva = G.fase === 'topo' || G.fase === 'fim' || G.fase === 'pergunta', t = calmo ? 0 : tempo;
  const pula = k => calmo ? 0 : Math.abs(Math.sin(t * (viva ? 6 : 2) + k * 1.7)) * (viva ? 12 : 3);
  const base = v.y + v.h - (46 + margem) / v.k; // acima da faixa dos nomes
  const esperam = CORES.map((_, i) => i).filter(i => G.fase === 'capa' ? i > 0 : i > G.i);
  const capacete = (i, pose, tt) => G.visuais ? comCapacete(i, pose, tt) : anima(`esc-capa-${i}-${pose}`, 8, tt, u => personagem({ ...VARIADOS[i], classe: CORES[i] }, pose, { t: u, capacete: CORES[i] }));
  const poe = (spr, x, y, esc, k) => boneco(g, spr, x, y - pula(k), { esc, sombra: false });
  const gente = (quem, x, y, esc, k) => poe(clube(quem, viva ? 'festa' : 'frente', t + k * .2), x, y, esc, k);
  if (!lados(v)) {
    const gr = g.createLinearGradient(0, base - 200, 0, base - 40); gr.addColorStop(0, 'rgba(35,30,45,0)'); gr.addColorStop(1, 'rgba(35,30,45,.9)');
    g.fillStyle = gr; g.fillRect(v.x, base - 200, v.w, v.y + v.h - base + 200);
    const x0 = 350 - 330;
    esperam.forEach((i, k) => poe(capacete(i, viva || k % 3 === 0 ? 'festa' : 'frente', t + k * .3), x0 + 148 + k * 80, base - (k % 2) * 16, 1.5, k));
    gente('liso', x0 + 610, base, 1.6, 8);
    gente('convidada', x0 + 45, base + 4, 1.8, 0);
    return;
  }
  const lado = (v.w - 640) / 2, e = limita(lado / 190, 1.2, 2.1), esq = v.x, dir = 670;
  gente('ondulado', esq + lado * .56, base - 34, e * .9, 1);
  gente('franja', esq + lado * .82, base - 8, e * .95, 2);
  gente('convidada', esq + lado * .27, base, e * 1.05, 0);
  esperam.forEach((i, k) => poe(capacete(i, viva || k % 3 === 0 ? 'festa' : 'frente', t + k * .3), dir + lado * (.2 + (k % 3) * .29), base - (k < 3 ? 60 : 0), e * .9, k + 3));
  if (esperam.length < 3) gente('cachos', dir + lado * .8, base, e * .95, 5);
}
function equipe(g, v) { // fila da equipe, em pixels de tela
  g.save(); g.setTransform(v.d, 0, 0, v.d, 0, 0);
  const W = v.w * v.k, H = v.h * v.k, l = Math.min(72, (W - 8) / 7), x0 = (W - l * 7) / 2;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 16px system-ui, sans-serif';
  const nomes = NOMES.every(n => g.measureText(n).width <= l - 10) ? NOMES : CURTOS, y = H - margem - 40;
  nomes.forEach((nome, i) => {
    const x = x0 + i * l, subiu = G.topo.includes(i), vez = G.i === i && !subiu;
    g.fillStyle = subiu ? '#1f6a3a' : '#2b1a2e'; g.fillRect(x + 1, y, l - 2, 34);
    g.strokeStyle = vez ? '#fff6d0' : subiu ? '#6fe08a' : '#8a7098'; g.lineWidth = vez ? 3 : 1.5; g.strokeRect(x + 1.5, y + .5, l - 3, 33);
    g.fillStyle = CORES[i]; g.fillRect(x + 4, y + 3, l - 8, 4);
    g.fillStyle = '#fff3da'; g.fillText(nome, x + l / 2, y + 21);
  });
  g.restore();
}
function desenha(g, v, dt = .016) {
  const c = camera(v, dt), alto = limita((CHAO - G.c.y) / (CHAO - TOPO), 0, 1);
  // fundo fixo, subindo devagar com a câmera
  const k = Math.max(v.w / 1600, (v.h + 90) / 900);
  g.drawImage(fundo, v.x + (v.w - 1600 * k) / 2, v.y + v.h - 900 * k + alto * 90, 1600 * k, 900 * k);
  g.save(); g.translate(0, -c);
  g.drawImage(parede, 0, 0);
  // quem já chegou
  G.topo.forEach((i, n) => {
    const festa = G.fase === 'fim' || n === G.topo.length - 1;
    boneco(g, comCapacete(i, festa ? 'festa' : 'frente', calmo ? 0 : tempo * .8 + n * .3), 90 + n * 87, TOPO + 4, { esc: ESC_TOPO });
  });
  if (G.fase !== 'capa' && !G.topo.includes(G.i)) {
    const p = G.c, y = p.y + (p.desce || 0);
    if (G.fase === 'topo' && G.festa) boneco(g, comCapacete(G.i, 'festa', calmo ? .5 : tempo * 1.2), p.x, TOPO + 4, { esc: ESC_TOPO });
    else {
      const esc = G.fase === 'topo' ? mistura(ESC, ESC_TOPO, suave(Math.min(1, G.u * 3))) : ESC;
      corda(g, p.x, { x: p.x, y: y - 30 * esc }, calmo || G.fase === 'sobe' ? 0 : Math.sin(tempo * 9) * 6);
      boneco(g, comCapacete(G.i, 'escalar', p.t), p.x, y, { esc, giro: p.giro, sombra: false });
    }
  }
  const R = Math.max(42, 24 / v.k);
  G.opcoes.forEach((o, i) => apoio(g, o, i, R));
  if (teclado) G.opcoes.forEach((o, i) => selo(g, v, o, i + 1));
  for (const p of po) { g.globalAlpha = Math.min(1, p.vida * 2); g.fillStyle = '#e8c48a'; g.fillRect(p.x, p.y, 7, 7); }
  g.globalAlpha = 1;
  g.restore();
  plateia(g, v);
  if (G.fase !== 'capa') equipe(g, v);
}

const palco = criaPalco(document.getElementById('palco'), {
  larg: 700, alt: 700, desenha, passo,
  mao: p => !!G?.opcoes?.length && cam !== null && G.fase === 'sobe' && G.opcoes.some(o => Math.hypot(o.x - p.x, o.y - p.y - cam) <= Math.max(42, 24 / palco.v.k)),
  toca(p) {
    if (cam === null) return;
    const R = Math.max(42, 24 / palco.v.k), y = p.y + cam; // alvo de pelo menos 48 px na tela
    const perto = G.opcoes.map((o, i) => [Math.hypot(o.x - p.x, o.y - y), i]).sort((a, b) => a[0] - b[0])[0];
    if (perto && perto[0] <= R) escolhe(perto[1]);
  },
});
addEventListener('keydown', e => { if (!e.repeat && '123'.includes(e.key)) escolhe(+e.key - 1); });

jogo({
  id: 'escalada', prova: 2, titulo: 'Escalada em Equipe', maximo: 100, comeca,
  como: [
    'Suba os 7, um por vez: meta de 5 no topo em 4 minutos.',
    'Toque no apoio firme (dourado parado). Os outros escorregam.',
    'Toque quando o anel fechar: sobe mais rápido.',
    teclado ? 'Com o mouse, clique no apoio; no teclado, use 1, 2 e 3.' : 'Passo de segurança dá tempo extra.',
  ],
});

// usado só pelo teste: estado em pixels da tela e acelerador de tempo
window.__escalada = {
  estado: () => ({
    fase: G.fase, i: G.i, topo: G.topo.length, resta: G.resta, mov: G.mov, ritmo: noRitmo(), k: palco.v.k,
    opcoes: G.opcoes.map(o => ({ bom: o.tipo === 'bom', tipo: o.tipo, x: (o.x - palco.v.x) * palco.v.k, y: (o.y - cam - palco.v.y) * palco.v.k })),
  }),
  acelera: n => { rapido = n; },
};
