// Mapa das 6 missões: trilha com as provas, entrada (login), personagem, ranking e painel do líder.
import { api, entra, sai, atualiza, sessao, jogador, recorde, salva, salvaVisual, visual, guarda, JOGOS_RODADA, jaJogou, faltam, comecou, reiniciar, resultados, umaVez } from './comum/conta.js?v=02a47350ad';
import { el, $, meuVisual, calmo, botaoSom } from './comum/moldura.js?v=02a47350ad';
import { som, liga } from './comum/som.js?v=02a47350ad';
import { tocaMusica } from './comum/musica.js?v=02a47350ad';
import { personagem, cabecinha, CLUBE, CORTES, CORES, ROSTO, CORPO } from './comum/personagem.js?v=02a47350ad';
import { CLASSES } from './comum/classes.js?v=02a47350ad';
import * as P from './comum/pintura.js?v=02a47350ad';
import { semBarra, telaCheia } from './comum/tela.js?v=02a47350ad';

const PROVAS = [
  { nome: 'Tiro', sub: 'ao Alvo', h: 'Tiro ao Alvo', jogos: [['tiro', 'Tiro ao Alvo', 75]] },
  { nome: 'Escalada', sub: 'Equipe', h: 'Escalada em Equipe', jogos: [['escalada', 'Escalada em Equipe']] },
  { nome: 'Labirinto', sub: 'e Estilingue', h: 'Labirinto e Estilingue', jogos: [['labirinto', 'Labirinto das Classes'], ['estilingue', 'Estilingue Gigante']] },
  { nome: 'Uniforme', sub: 'e Bandeiras', h: 'Uniforme e Bandeiras', jogos: [['uniforme', 'Uniforme', 100, '../?campori=1'], ['bandeiras', 'Bandeiras', 100, '../bandeiras/?campori=1']] },
  { nome: 'Foguete', sub: 'e Roleta', h: 'Foguete e Roleta', jogos: [['roleta', 'Roleta e Foguete']] },
  { nome: 'Cross', sub: 'e mais', h: 'Cross e mais', jogos: [['cross', 'Desbrava Cross'], ['mochila', 'Arrumando a Mochila'], ['socorros', 'Primeiros Socorros']] },
];
const JOGOS = PROVAS.flatMap(p => p.jogos), DEITADOS = ['labirinto', 'estilingue', 'cross'];

// ---------- pontos ----------
// com conta, cada jogo vale uma vez por rodada; cada prova vale 100 (média dos jogos dela), a mesma conta do ranking no banco
const estrelas = (pontos, max = 100) => [.4, .7, .9].filter(m => (pontos ?? 0) >= m * max - 1e-9).length;
const desenhoEstrelas = n => '★'.repeat(n) + '☆'.repeat(3 - n);
const estrelasDa = p => p.jogos.reduce((s, [id, , max]) => s + estrelas(recorde(id), max), 0);
const nota = p => p.jogos.reduce((s, [id, , max = 100]) => s + (recorde(id) ?? 0) * 100 / max, 0) / p.jogos.length;
const total = () => Math.round(PROVAS.reduce((s, p) => s + nota(p), 0));

// ---------- cenário ----------
// coordenadas em "pixel de arte" (1 = 4 px do canvas)
const PLANOS = {
  deitado: { w: 400, h: 225, nos: [[52, 172], [112, 118], [173, 170], [232, 118], [292, 170], [348, 118]], ela: [197, 107], boneco: 40 },
  pe: { w: 200, h: 548, nos: [[54, 128], [146, 204], [54, 280], [146, 356], [54, 432], [146, 508]], ela: [176, 114], boneco: 36 },
};
function curvas(plano) { // um Bézier por trecho da trilha
  const emPe = plano === PLANOS.pe;
  return plano.nos.slice(1).map((d, i) => { const a = plano.nos[i], m = emPe ? (d[1] - a[1]) * .6 : 34; return emPe ? [a, [a[0], a[1] + m], [d[0], d[1] - m], d] : [a, [a[0] + m, a[1]], [d[0] - m, d[1]], d]; });
}
const bezier = ([a, b, c, d], t) => [0, 1].map(k => (1 - t) ** 3 * a[k] + 3 * (1 - t) ** 2 * t * b[k] + 3 * (1 - t) * t * t * c[k] + t ** 3 * d[k]);
function trilha(plano) {
  P.peca(x => {
    const cs = curvas(plano), fim = plano.nos[5], ini = plano.nos[0];
    const curva = () => {
      x.beginPath(); x.moveTo(...(plano === PLANOS.pe ? [-10, ini[1] - 20] : [-10, ini[1] + 34])); x.quadraticCurveTo(ini[0] - 30, ini[1], ...ini);
      for (const [, b, c, d] of cs) x.bezierCurveTo(...b, ...c, ...d);
      x.quadraticCurveTo(fim[0] + 30, fim[1], plano.w + 10, fim[1] - 16);
    };
    x.lineCap = 'round';
    for (const [cor, l] of [['#5e3d28', 19], ['#a97845', 15], ['#c49257', 8]]) { x.strokeStyle = cor; x.lineWidth = l; curva(); x.stroke(); }
    x.setLineDash([3, 6]); x.strokeStyle = '#fff0c0'; x.lineWidth = 2; curva(); x.stroke(); x.setLineDash([]);
  }, { contorno: null });
}
const porta = (x, a, b, c, c2) => { P.ret(x, '#6d4526', a - 9, b - 30, 18, 30); P.ret(x, c, a - 7, b - 28, 14, 28); P.ret(x, c2, a - 5, b - 25, 10, 9); P.ret(x, c2, a - 5, b - 13, 10, 10); P.ret(x, '#ffd34d', a + 3, b - 14, 2, 2); };
const MARCOS = [ // o desenho de cada parada, apoiado em (a, b)
  (x, a, b) => {
    P.linha(x, '#6d4526', [[a - 10, b], [a, b - 24], [a + 10, b]], 3);
    [['#eee4cc', 15], ['#3a3142', 12], ['#2f8fb0', 9], ['#cf3b32', 6], ['#ffc93c', 3]].forEach(([cor, r]) => P.bola(x, cor, a, b - 22, r));
  },
  (x, a, b) => {
    P.poli(x, '#8a5a34', [[a - 17, b], [a - 14, b - 40], [a + 14, b - 40], [a + 17, b]]);
    for (let y = b - 34; y < b; y += 8) P.ret(x, '#66381f', a - 15, y, 30, 1);
    [[-9, -34], [5, -28], [-5, -20], [9, -13], [-11, -10], [2, -37]].forEach(([u, v], i) => P.bola(x, CLASSES[i].cor, a + u, b + v, 2.6, 2.1));
  },
  (x, a, b) => {
    const u = a - 23, v = b - 24; P.ret(x, '#7a5a2a', u, v, 46, 24);
    for (const [c, d, w, h] of [[0, 0, 46, 4], [0, 0, 4, 24], [42, 0, 4, 24], [0, 20, 18, 4], [28, 20, 18, 4], [10, 7, 24, 4], [22, 7, 4, 11]]) { P.ret(x, '#d9ad48', u + c, v + d, w, h); P.ret(x, '#f4d275', u + c, v + d, w, 1); }
    P.bola(x, CLASSES[0].cor, u + 14, v + 16, 3); P.bola(x, CLASSES[5].cor, u + 35, v + 13, 3);
  },
  (x, a, b) => { // manequim com o uniforme e o lenço
    P.vara(x, [a, b - 2], [a, b - 24], 3); P.ret(x, '#6d4526', a - 8, b - 3, 16, 3);
    P.poli(x, '#d8c493', [[a - 9, b - 30], [a + 9, b - 30], [a + 15, b - 18], [a + 9, b - 16], [a + 8, b - 7], [a - 8, b - 7], [a - 9, b - 16], [a - 15, b - 18]]);
    P.ret(x, '#b9a374', a - 8, b - 11, 16, 2);
    P.poli(x, '#f2b51d', [[a - 6, b - 31], [a + 6, b - 31], [a, b - 19]]); P.ret(x, '#cf3b32', a - 1, b - 23, 2, 2);
    P.bola(x, '#c9a06c', a, b - 36, 5.5);
  },
  (x, a, b) => {
    P.ret(x, '#4a3a40', a - 12, b - 3, 24, 3); P.poli(x, '#e8e6e1', [[a - 5, b - 5], [a - 5, b - 27], [a, b - 38], [a + 5, b - 27], [a + 5, b - 5]]);
    P.poli(x, '#cf3b32', [[a - 5, b - 27], [a, b - 38], [a + 5, b - 27]]); P.poli(x, '#cf3b32', [[a - 5, b - 15], [a - 11, b - 3], [a - 5, b - 5]]); P.poli(x, '#cf3b32', [[a + 5, b - 15], [a + 11, b - 3], [a + 5, b - 5]]);
    P.bola(x, '#2f6fd0', a, b - 20, 2.8);
  },
  (x, a, b) => { porta(x, a - 20, b, '#cf3b32', '#86201c'); porta(x, a, b, '#2f9950', '#1f6a3a'); porta(x, a + 20, b, '#2f6fd0', '#1f4a94'); },
];
// onde fica o marco em relação à parada (o rótulo vai logo abaixo)
const marcoEm = ([a, b]) => [a, b - 8];

function pintaDeitado() {
  const p = PLANOS.deitado;
  return P.pinta(() => {
    P.semear(11);
    P.cenario({ horizonte: 74, sol: [66, 44], trilha: false, barracas: false });
    trilha(p);
    P.peca(x => {
      P.barraca(x, 30, 98, 24, '#c9452f', '#8c2a35', '#f2804c'); P.barraca(x, 172, 94, 19, '#3e7390', '#2c4a6c', '#78b0b4'); P.barraca(x, 290, 92, 22, '#d9a64e', '#97703c', '#f4d488');
      for (const [a, b, h] of [[8, 140, 46], [392, 176, 52], [14, 190, 36], [146, 102, 30], [262, 100, 28], [382, 208, 42], [118, 214, 30]]) P.pinheiro(x, a, b, h);
    });
    P.peca(x => P.bandeirolas(x, [52, 74], [160, 76], 9, 14), { contorno: null });
    P.peca(x => p.nos.forEach((n, i) => MARCOS[i](x, ...marcoEm(n))));
    P.fogueira(232, 196); P.lampiao(20, 140, 28); P.lampiao(324, 206, 26); P.lampiao(130, 206, 26);
    P.folhas(); P.acabamento({ poeira: 80 });
  });
}
function pintaEmPe() {
  const p = PLANOS.pe, W = p.w * 4, H = p.h * 4;
  const ceu = P.pinta(() => { P.semear(11); P.cenario({ horizonte: 74, sol: [160, 46], trilha: false, barracas: false }); });
  return P.pinta(() => {
    P.g.fillStyle = '#55592f'; P.g.fillRect(0, 0, W, H);
    P.semear(23);
    P.peca(x => {
      const tons = ['#5d6a34', '#55592f', '#6f7a38', '#3f4a2e'];
      for (let i = 0; i < 340; i++) P.bola(x, P.um(tons), P.rnd(p.w), P.rnd(80, p.h), P.rnd(5, 22), P.rnd(1.5, 5));
      for (let i = 0; i < 2600; i++) P.ret(x, P.um(['#8a9a44', '#3f4a2e', '#a08c44']), P.rnd(p.w), P.rnd(90, p.h), 1, P.rnd(1, 3));
    }, { contorno: null });
    // o céu do cenário deitado (recorte do meio), esmaecido embaixo para emendar no chão
    const topo = document.createElement('canvas'); topo.width = W; topo.height = 480;
    const t = topo.getContext('2d'); t.drawImage(ceu, 400, 0, W, 480, 0, 0, W, 480);
    const some = t.createLinearGradient(0, 340, 0, 480); some.addColorStop(0, '#0000'); some.addColorStop(1, '#000');
    t.globalCompositeOperation = 'destination-out'; t.fillStyle = some; t.fillRect(0, 340, W, 140);
    P.g.drawImage(topo, 0, 0);
    trilha(p);
    P.peca(x => {
      P.barraca(x, 178, 98, 17, '#c9452f', '#8c2a35', '#f2804c'); P.barraca(x, 160, 270, 24, '#3e7390', '#2c4a6c', '#78b0b4');
      P.barraca(x, 40, 362, 22, '#d9a64e', '#97703c', '#f4d488'); P.barraca(x, 166, 440, 19, '#c9452f', '#8c2a35', '#f2804c');
      for (const [a, b, h] of [[6, 122, 40], [103, 106, 28], [192, 160, 36], [5, 232, 42], [30, 224, 30], [196, 300, 40], [8, 330, 36], [190, 398, 34], [6, 476, 44], [196, 500, 38], [62, 546, 32]]) P.pinheiro(x, a, b, h);
    });
    P.peca(x => { P.bandeirolas(x, [4, 176], [104, 180], 8, 11); P.bandeirolas(x, [96, 404], [196, 402], 8, 11); }, { contorno: null });
    P.peca(x => p.nos.forEach((n, i) => MARCOS[i](x, ...marcoEm(n))));
    P.fogueira(96, 516); P.lampiao(100, 250, 26); P.lampiao(92, 400, 26);
    P.folhas([[0, p.h, 1], [p.w, p.h, -1]]); P.acabamento({ poeira: 100 });
  }, W, H);
}

// ---------- mapa ----------
const cena = $('cena'), eu = $('eu'), ela = $('ela'), aqui = $('aqui'), fundo = $('fundo');
const paradas = PROVAS.map((p, i) => el('button', { class: 'parada', onclick: () => vai(i), 'data-p': i + 1 }));
cena.append(...paradas);
let plano, onde = guarda.le('parada', 0), andando = null, posicao;
const cacheFundo = {};

const pos = (e, a, b) => { e.style.left = a / plano.w * 100 + '%'; e.style.top = b / plano.h * 100 + '%'; };
function poeEu([a, b]) { posicao = [a, b]; pos(eu, a, b - 2); pos(aqui, a, b - plano.boneco - 1); }
// onde o personagem espera: ao lado do marco, para não tapar o desenho
const lugar = i => { const [a, b] = plano.nos[i]; return [a + (plano === PLANOS.pe ? (a > 100 ? -26 : 26) : [-26, -30, -33, 27, -25, -38][i]), b - 1]; };

function monta() {
  const emPe = innerHeight > innerWidth, novo = emPe ? PLANOS.pe : PLANOS.deitado;
  document.body.classList.toggle('pe', emPe);
  if (emPe) { const w = Math.min(innerWidth, 560); cena.style.width = w + 'px'; cena.style.height = w * novo.h / novo.w + 'px'; }
  else {
    // enche a tela, cortando no máximo um pouquinho das bordas
    const baixo = innerHeight <= 500; // celular deitado: corta mais céu para o mapa ficar maior
    const k = Math.min(Math.max(innerWidth / 1600, innerHeight / (baixo ? 820 : 900)), innerWidth / 1540, innerHeight / (baixo ? 820 : 880));
    cena.style.width = 1600 * k + 'px'; cena.style.height = 900 * k + 'px';
  }
  if (novo === plano) return;
  plano = novo;
  const k = emPe ? 'pe' : 'deitado', arte = cacheFundo[k] ||= emPe ? pintaEmPe() : pintaDeitado();
  fundo.width = arte.width; fundo.height = arte.height; fundo.getContext('2d').drawImage(arte, 0, 0);
  paradas.forEach((b, i) => pos(b, plano.nos[i][0], plano.nos[i][1] + 1));
  for (const c of [eu, ela]) c.style.width = plano.boneco / plano.w * 100 + '%';
  pos(ela, ...plano.ela);
  andando = null; poeEu(lugar(onde));
  if (emPe && onde > 1) paradas[onde].scrollIntoView({ block: 'center' });
}
function rotulos() {
  PROVAS.forEach((p, i) => {
    const b = paradas[i], n = estrelasDa(p), max = p.jogos.length * 3, pts = Math.round(nota(p));
    b.replaceChildren(el('b', {}, `P${i + 1} ${p.nome}`), el('small', {}, p.sub), el('span', { class: 'est', 'aria-label': `${pts} de 100 pontos, ${n} de ${max} estrelas` }, `${pts} pts · ★ ${n}/${max}`));
    b.classList.toggle('atual', i === onde);
    b.setAttribute('aria-current', i === onde ? 'location' : 'false');
  });
}
function topo() {
  const j = jogador(), pts = total(), est = PROVAS.reduce((s, p) => s + estrelasDa(p), 0);
  $('topo').replaceChildren(
    el('div', { class: 'chip', id: 'quem' }, j ? j.nome.split(' ')[0] + ' ' : 'Sem conta ', el('b', {}, j ? j.unidade : '')),
    el('h1', {}, '★ Mapa das 6 missões'),
    el('div', { class: 'chip', id: 'total' }, 'Pontos ', el('b', {}, pts), el('b', {}, ` ★${est}`)));
}
function menu() {
  const j = jogador();
  $('menu').replaceChildren(...[
    el('button', { id: 'vamos', class: 'principal', onclick: vamosJogar }, ...(k => k > 0 && k < JOGOS.length ? ['▶ CONTINUAR', el('small', {}, `jogo ${k + 1} de ${JOGOS.length}`)] : ['▶ VAMOS JOGAR'])(ondeParou())),
    el('button', { id: 'm-eu', onclick: () => telaPersonagem() }, 'Meu personagem'),
    el('button', { id: 'm-ranking', onclick: telaRanking }, 'Ranking'),
    umaVez() && !faltam() && el('button', { id: 'm-reiniciar', class: 'principal', onclick: telaReiniciar }, 'Reiniciar'),
    el('button', { id: 'm-sair', onclick: async () => { if (j) { await sai(); guarda.grava('visual', null); } guarda.grava('convidado', null); redesenha(); inicio(); } }, j ? 'Sair' : 'Entrar'),
    semBarra && el('button', { id: 'm-instalar', onclick: telaInstalar }, 'Tela cheia'),
  ].filter(Boolean));
}
// fez todos os jogos: pode abrir uma rodada nova (a antiga fica gravada para o líder)
function telaReiniciar() {
  const n = jogador().rodada || 1, msg = el('p', { class: 'erro', role: 'alert' });
  const sim = el('button', { id: 'reinicia', onclick: async () => {
    sim.disabled = true; const r = await reiniciar(); sim.disabled = false;
    if (!r.ok) { msg.textContent = r.erro || 'Não deu certo. Tente de novo.'; return; }
    tela.close(); redesenha();
  } }, `Reiniciar e começar a ${n + 1}ª rodada`);
  abre('reiniciar', el('p', { class: 'rotulo' }, `${n}ª rodada completa`), el('h2', {}, `Você fez ${total()} de 600 pontos!`),
    el('p', {}, 'Se reiniciar, seus pontos no ranking voltam a zero e você joga tudo de novo. A rodada antiga e quantas vezes você reiniciou ficam gravadas.'), msg,
    el('button', { id: 'fica', class: 'principal', onclick: () => tela.close() }, 'Ficar com estes pontos'), sim);
  tela.querySelector('#fica').focus();
}
function redesenha() { rotulos(); topo(); menu(); quadroEu = ''; }

function vai(i, fim = () => telaProva(i)) {
  if (andando) return;
  const de = onde; onde = i; guarda.grava('parada', i); rotulos();
  if (de === i || calmo) { poeEu(lugar(i)); quadroEu = ''; return fim(); }
  const cs = curvas(plano), passo = i > de ? 1 : -1, pontos = [posicao];
  for (let k = de; k !== i; k += passo) {
    const c = cs[passo > 0 ? k : k - 1];
    for (let n = 1; n <= 20; n++) pontos.push(bezier(c, passo > 0 ? n / 20 : 1 - n / 20));
  }
  pontos.push(lugar(i));
  andando = { pontos, t0: performance.now(), dur: Math.min(2200, 500 + 350 * Math.abs(i - de)), fim };
  aqui.hidden = true;
  // no celular em pé a tela acompanha
  if (plano === PLANOS.pe) paradas[i].scrollIntoView({ block: 'center', behavior: 'smooth' });
}
const cacheBoneco = new Map();
const desenhoDe = (chave, faz) => (cacheBoneco.size > 400 && cacheBoneco.clear(), cacheBoneco.get(chave)) || cacheBoneco.set(chave, faz()).get(chave);
function pinta2d(cv, s, espelho) {
  const g = cv.getContext('2d'); g.clearRect(0, 0, 80, 112); g.save(); g.imageSmoothingEnabled = false;
  if (espelho) { g.translate(80, 0); g.scale(-1, 1); }
  // sombra
  g.fillStyle = 'rgba(25,8,40,.38)'; g.beginPath(); g.ellipse(40, 107, 22, 4.5, 0, 0, 7); g.fill();
  g.drawImage(s, (80 - s.width) / 2, 112 - s.height); g.restore();
}
let quadroEu = '', quadroEla = -1, virado = false, previa = null;
function laco(agora) {
  if (aberto) return requestAnimationFrame(laco); // com um jogo aberto o mapa descansa
  if (andando) {
    const { pontos, t0, dur, fim } = andando, u = Math.min(1, (agora - t0) / dur), f = u * (pontos.length - 1), k = Math.min(pontos.length - 2, f | 0), a = pontos[k], b = pontos[k + 1];
    if (Math.abs(b[0] - a[0]) > .2) virado = b[0] < a[0];
    poeEu([a[0] + (b[0] - a[0]) * (f - k), a[1] + (b[1] - a[1]) * (f - k)]);
    if (u === 1) { andando = null; aqui.hidden = false; quadroEu = ''; fim(); }
  }
  const v = meuVisual(), n = andando ? Math.floor(agora / 70) % 8 : Math.floor(agora / 260) % 10, pose = andando ? 'correr' : 'frente';
  const chave = [v.chave, pose, n, andando && virado].join();
  if (chave !== quadroEu) { quadroEu = chave; pinta2d(eu, desenhoDe(chave, () => personagem(v, pose, { t: andando ? n / 8 : n / 10 })), andando && virado); }
  // alguém querido acenando no acampamento
  const m = calmo ? 0 : Math.floor(agora / 420) % 2;
  if (m !== quadroEla) { quadroEla = m; pinta2d(ela, desenhoDe('ela' + m, () => personagem(CLUBE.convidada, 'festa', { t: m ? .74 : .62, um: true }))); }
  previa?.(agora);
  requestAnimationFrame(laco);
}

addEventListener('keydown', e => {
  const passo = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!passo || $('tela').open || !entrada.hidden) return;
  e.preventDefault();
  const i = paradas.indexOf(document.activeElement);
  paradas[i < 0 ? onde : Math.max(0, Math.min(5, i + passo))].focus();
});

// ---------- janelas ----------
const tela = $('tela');
let relogio = 0;
tela.addEventListener('close', () => { if (tela.open) return; clearInterval(relogio); previa = null; redesenha(); });
function abre(classe, ...filhos) {
  clearInterval(relogio); previa = null;
  tela.className = classe;
  const painel = el('div', { class: 'painel' }, ...filhos);
  tela.replaceChildren(painel);
  if (!tela.open) tela.showModal();
  return painel;
}
const fecha = (texto = 'Voltar ao mapa') => el('button', { class: 'fecha', onclick: () => tela.close() }, texto);

function telaProva(i) {
  const p = PROVAS[i];
  abre('prova', el('p', { class: 'rotulo' }, `Prova ${i + 1} · ${Math.round(nota(p))} de 100 pontos`), el('h2', {}, p.h),
    p.jogos.map(([id, nome, max = 100, link]) => {
      const r = recorde(id), n = estrelas(r, max), href = link || `jogos/${id}/`;
      return el('a', { class: 'botao jogo', href, 'data-jogo': id, onclick: e => { e.preventDefault(); abreJogo(id, nome, href); } }, el('b', {}, nome),
        el('span', { class: 'estrelas', role: 'img', 'aria-label': `${n} de 3 estrelas` }, desenhoEstrelas(n)), el('span', {}, r === null ? 'Você ainda não jogou' : umaVez() ? `${id === 'uniforme' ? 'Melhor minigame' : 'Feito'}: ${r} de ${max}` : `Seu recorde: ${r} de ${max}`));
    }), umaVez() && el('p', { class: 'aviso' }, 'Cada jogo vale uma vez por rodada.' + (faltam() ? ` Faltam ${faltam()} de ${JOGOS_RODADA.length} para poder reiniciar.` : ' Você já fez todos: dá para reiniciar no mapa.')), fecha());
  tela.querySelector('.jogo').focus();
}

// ---------- vamos jogar: todos os jogos, um atrás do outro ----------
// O personagem anda até a próxima parada e o jogo abre sozinho. Quem para no meio continua de onde estava.
let jornada = false, seguinte = false, vezAtual = 0;
const ondeParou = () => Math.min(guarda.le('jornada', 0) || 0, JOGOS.length);
function vamosJogar() { if (aberto || andando) return; if (tela.open) tela.close(); if (ondeParou() >= JOGOS.length) guarda.grava('jornada', 0); liga(); telaCheia(); jornada = true; proximoJogo(); }
function proximoJogo() {
  let k = ondeParou(); while (k < JOGOS.length && jaJogou(JOGOS[k][0])) k++;
  guarda.grava('jornada', k); redesenha();
  if (k >= JOGOS.length) { jornada = false; return telaFinal(); }
  vezAtual = k; const [id, nome, , link] = JOGOS[k];
  vai(PROVAS.findIndex(p => p.jogos.includes(JOGOS[k])), () => abreJogo(id, nome, link || `jogos/${id}/`, k));
}
function telaFinal() {
  som.certo(); som.torcida();
  abre('final', el('p', { class: 'rotulo' }, 'Você jogou os 10 jogos!'), el('h2', {}, `${total()} de 600 pontos`),
    el('ul', { class: 'provas' }, PROVAS.map((p, i) => { const n = Math.round(nota(p)); return el('li', {}, el('span', {}, `P${i + 1} ${p.h}`), el('b', {}, n), el('i', { style: `width:${Math.max(2, n)}%` })); })),
    el('button', { id: 'final-ranking', class: 'principal', onclick: telaRanking }, '🏆 Ver o ranking'),
    umaVez() ? el('button', { onclick: telaReiniciar }, 'Reiniciar') : el('button', { id: 'final-denovo', onclick: vamosJogar }, 'Jogar tudo de novo'), fecha());
}

// ---------- jogo por dentro da plataforma ----------
// O jogo abre num quadro por cima do mapa: a página não troca e a tela cheia continua.
let aberto = null, fechou = false; // fechou: a rodada já estava completa quando o jogo abriu
const VERSAO = document.querySelector('meta[name=versao]')?.content || '';
const com = (href, q) => href + (href.includes('?') ? '&' : '?') + q;
function abreJogo(id, nome, href, vez) {
  if (vez !== undefined) href = com(href, `fluxo=${vez + 1}-${JOGOS.length}`);
  if (VERSAO) href = com(href, 'v=' + VERSAO);
  if (aberto) return;
  fechou = !faltam();
  telaCheia().then(() => { if (aberto && DEITADOS.includes(id)) screen.orientation?.lock?.('landscape')?.catch(() => {}); });
  aberto = el('iframe', { id: 'jogo', src: href, title: nome, allow: 'fullscreen; autoplay' });
  if (id === 'uniforme' || id === 'bandeiras') { // não conhecem a conta: recebem o que já foi feito nesta rodada
    const m = resultados()[id]?.modos || {}; if (umaVez()) aberto.src = `${href}&feitos=${Object.entries(m).map(([k, v]) => `${k || (id === 'bandeiras' ? 'mastros' : '')}:${v}`).join()}`;
  }
  liga(); tocaMusica(id, { vol: .22 });
  tela.close(); $('app').inert = true; document.body.append(aberto); aberto.focus();
  history.pushState({ jogo: id }, '');
}
function fechaJogo() {
  if (!aberto) return;
  aberto.remove(); aberto = null; tocaMusica('inicio'); try { screen.orientation?.unlock?.(); } catch {}
  $('app').inert = false; redesenha(); paradas[onde].focus({ preventScroll: true });
  const faltava = fechou; fechou = !faltam(); if (seguinte) { seguinte = false; setTimeout(proximoJogo, 300); } else { jornada = false; if (umaVez() && fechou && !faltava) telaReiniciar(); }
  sincroniza();
}
addEventListener('popstate', fechaJogo); // o "voltar" do celular fecha o jogo
addEventListener('message', e => {
  if (e.origin !== location.origin || !aberto || e.source !== aberto.contentWindow) return;
  const m = e.data || {};
  if (m.campori === 'sair') history.back();
  if (m.campori === 'terminou' && jornada) guarda.grava('jornada', vezAtual + 1);
  if (m.campori === 'proximo' && jornada) { seguinte = true; history.back(); }
  // Uniforme e Bandeiras não conhecem a conta: mandam o resultado para cá
  if (m.campori === 'resultado' && ['uniforme', 'bandeiras'].includes(m.jogo) && m.pontos >= 0 && m.pontos <= 100) salva(m.jogo, m.pontos, +m.tempo_ms || 0, m.jogo === 'uniforme' && /^[a-z]{1,12}$/.test(m.modo) ? m.modo : '');
  if (m.campori === 'comecou' && ['uniforme', 'bandeiras'].includes(m.jogo)) comecou(m.jogo, m.jogo === 'uniforme' ? m.modo : '');
});
// o iPhone não deixa a página esconder a barra: só aberta pelo ícone da Tela de Início
function telaInstalar() {
  abre('instalar', el('h2', {}, 'Jogar em tela cheia'), el('p', {}, 'No iPhone, a barra do navegador só some abrindo o jogo por um ícone:'),
    el('ol', { class: 'passos' }, ['Toque no botão Compartilhar do Safari (o quadrado com a seta para cima).', 'Escolha “Adicionar à Tela de Início”.', 'Abra o jogo pelo ícone novo e entre com seu nome e PIN.'].map(x => el('li', {}, x))), fecha());
}
// no celular, o primeiro toque já esconde a barra do navegador
if (matchMedia('(pointer: coarse)').matches) addEventListener('click', telaCheia);

// ---------- entrada ----------
const entrada = $('porta'), campos = { nome: '', unidade: '', classe: '', pin: '', codigo: '' };
let unidades = null;
// o código do clube vem no link do convite (…/campori/#clube=CODIGO) e fica no aparelho; sem ele, o cadastro mostra o campo
function convite() {
  const c = location.hash.match(/clube=([^&]+)/)?.[1];
  if (c) { let v = c; try { v = decodeURIComponent(c); } catch {} guarda.grava('convite', v.trim()); }
  return guarda.le('convite') || '';
}
function abreEntrada(modo) {
  $('app').inert = true; entrada.hidden = false;
  if (tela.open) tela.close();
  const erro = el('p', { class: 'erro', role: 'alert' }), aviso = el('p', { class: 'aviso', role: 'status' }, unidades ? '' : 'Procurando as unidades…');
  const campo = (rotulo, chave, attrs) => el('label', { class: 'campo' }, rotulo, el('input', { id: 'c-' + chave, ...attrs, value: campos[chave], oninput: e => {
    if (attrs.inputmode === 'numeric') e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4);
    campos[chave] = e.target.value;
  }, onkeydown: e => { if (e.key === 'Enter') envia(); } }));
  const lista = (rotulo, chave, ops) => el('label', { class: 'campo' }, rotulo, el('select', { id: 'c-' + chave, onchange: e => { campos[chave] = e.target.value; } },
    el('option', { value: '' }, 'Escolha…'), ops.map(([v, t]) => el('option', { value: v, selected: campos[chave] === v }, t))));
  const novo = modo === 'cadastrar', doLink = novo ? convite() : '';
  const cabe = u => u !== 'Direção' || !novo; // desbravador não se cadastra na Direção
  if (!cabe(campos.unidade)) campos.unidade = '';
  const selUnidade = lista('Sua unidade', 'unidade', (unidades || []).filter(cabe).map(u => [u, u]));
  const manda = el('button', { id: 'enviar', class: 'principal', onclick: () => envia() }, novo ? 'Criar minha conta' : 'Entrar');
  entrada.replaceChildren(el('div', { class: 'ficha painel' },
    el('div', { class: 'centro' }, el('p', { class: 'rotulo' }, 'Guerreiros de Davi'), el('h1', {}, 'Jogos do Campori')),
    el('div', { class: 'abas' }, [['entrar', 'Entrar'], ['cadastrar', 'Criar conta']].map(([m, t]) => el('button', { id: 'aba-' + m, 'aria-pressed': String(m === modo), onclick: () => abreEntrada(m) }, t))),
    aviso,
    campo(novo ? 'Seu primeiro nome' : 'Seu nome (como você cadastrou)', 'nome', { type: 'text', autocomplete: novo ? 'given-name' : 'name', autocapitalize: 'words', maxlength: 40 }),
    novo && lista('Sua classe', 'classe', CLASSES.map(c => [c.id, c.nome])),
    selUnidade,
    campo(novo ? 'Crie um PIN de 4 números' : 'PIN (4 números)', 'pin', { type: 'password', inputmode: 'numeric', autocomplete: novo ? 'new-password' : 'current-password', maxlength: 4 }),
    novo && !doLink && campo('Código do clube (peça ao seu líder)', 'codigo', { type: 'text', autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false' }),
    erro, manda,
    el('button', { id: 'sem-conta', onclick: telaClasse }, 'Jogar sem conta (não conta no ranking)')));

  if (unidades) poeAviso(); else api('unidades').then(r => {
    if (!aviso.isConnected) return;
    if (Array.isArray(r)) { unidades = r; selUnidade.querySelector('select').append(...r.filter(cabe).map(u => el('option', { value: u, selected: campos.unidade === u }, u))); poeAviso(); }
    else aviso.textContent = (r.erro || 'Não deu para falar com o cadastro.') + ' Você pode tocar em “Jogar sem conta” agora.';
  });
  function poeAviso() { aviso.textContent = unidades.length ? '' : 'Peça ao líder para cadastrar as unidades. Enquanto isso, dá para jogar sem conta.'; }

  async function envia() {
    if (manda.disabled) return;
    const c = campos, falta = !c.nome.trim() ? 'Escreva seu nome.' : novo && !c.classe ? 'Escolha a sua classe.'
      : !c.unidade ? 'Escolha a sua unidade.' : !/^\d{4}$/.test(c.pin) ? 'O PIN tem 4 números.' : novo && !doLink && !c.codigo.trim() ? 'Escreva o código que o líder passou.' : '';
    erro.textContent = falta; if (falta) return erro.scrollIntoView({ block: 'nearest' });
    manda.disabled = true; manda.textContent = 'Aguarde…';
    const r = await entra(modo, novo
      ? { p_nome: c.nome, p_tipo: 'desbravador', p_classe: c.classe, p_unidade: c.unidade, p_funcao: '', p_pin: c.pin, p_codigo: doLink || c.codigo }
      : { p_nome: c.nome, p_unidade: c.unidade, p_pin: c.pin });
    manda.disabled = false; manda.textContent = novo ? 'Criar minha conta' : 'Entrar';
    if (doLink && /^Código errado/.test(r.erro)) { // convite velho ou digitado errado: volta a pedir o código
      guarda.grava('convite', null); history.replaceState(history.state, '', location.pathname + location.search); abreEntrada(modo);
      const e = entrada.querySelector('.erro'); e.textContent = 'O código do link não valeu. Peça o código ao seu líder.'; return e.scrollIntoView({ block: 'nearest' });
    }
    if (!r.token) { erro.textContent = r.erro || 'Não deu certo. Tente de novo.'; return erro.scrollIntoView({ block: 'nearest' }); }
    campos.pin = campos.codigo = ''; guarda.grava('jaEntrou', true);
    entrou(); if (!escolheu()) telaPersonagem();
  }
}
function telaClasse() {
  entrada.replaceChildren(el('div', { class: 'ficha painel' }, el('h2', { class: 'centro' }, 'Qual é a sua classe?'),
    el('p', { class: 'aviso' }, 'Sem conta, seus pontos não aparecem no ranking.'),
    el('div', { class: 'classes' }, CLASSES.map(c => el('button', { 'data-classe': c.id, style: `border-left-color:${c.cor}`, onclick: () => {
      guarda.grava('visual', { ...guarda.le('visual', {}), classe: c.id }); guarda.grava('convidado', true); entrou();
    } }, c.nome))),
    el('button', { onclick: () => abreEntrada('entrar') }, 'Voltar')));
  entrada.querySelector('[data-classe]').focus();
}
function entrou() { entrada.hidden = true; entrada.replaceChildren(); $('app').inert = false; redesenha(); }

// ---------- meu personagem ----------
const escolheu = () => !!guarda.le('visual', {})?.corte;
let abaVisual = 'Cabelo';
function telaPersonagem(depois) {
  const primeira = !escolheu(), cv = el('canvas', { class: 'previa-grande', width: 80, height: 112, role: 'img', 'aria-label': 'Seu personagem' }), opcoes = el('div', { class: 'opcoes' }), jaTem = !jogador() && depois;
  let mudou = primeira;
  const muda = novo => { guarda.grava('visual', { ...visual(), ...novo }); mudou = true; pintaOpcoes(); };
  const grupo = (titulo, classe, botoes) => el('fieldset', { class: 'grupo' }, el('legend', {}, titulo), el('div', { class: classe }, botoes));
  const cores = chave => grupo(CORES[chave][0], 'cores', CORES[chave][1].map(([v, nome]) => el('button', { ['data-' + chave]: v, style: `background:${v}`, 'aria-label': nome, onclick: () => muda({ [chave]: v }) })));
  // cada ficha mostra o próprio jogador com aquela opção
  const fichas = (titulo, chave, ops, corpo) => grupo(titulo, 'cartas' + (corpo ? ' corpo' : ''), Object.entries(ops).map(([v, nome]) => el('button', { ['data-' + chave]: v, onclick: () => muda({ [chave]: v }) }, el('canvas', corpo ? { width: 80, height: 112 } : { width: 56, height: 56 }), el('span', {}, nome))));
  const ABAS = {
    Cabelo: () => [cores('cabelo'), ...Object.entries(CORTES).map(([t, ops]) => fichas(t, 'corte', ops))],
    Rosto: () => [cores('pele'), cores('iris'), ...Object.entries(ROSTO).map(([k, [t, ops]]) => fichas(t, k, ops))],
    Corpo: () => Object.entries(CORPO).map(([k, [t, ops]]) => fichas(t, k, ops, true)),
  };
  const abas = Object.keys(ABAS).map(a => el('button', { id: 'v-' + a.toLowerCase(), onclick: () => { abaVisual = a; troca(); } }, a));
  function troca() { abas.forEach(b => b.setAttribute('aria-pressed', String(b.textContent === abaVisual))); opcoes.replaceChildren(...ABAS[abaVisual]()); pintaOpcoes(); }
  function pintaOpcoes() {
    const v = meuVisual(), padrao = { iris: CORES.iris[1][0][0], ...Object.fromEntries(Object.entries(ROSTO).map(([k, [, o]]) => [k, Object.keys(o)[0]])), altura: 'media', corpo: 'medio' };
    for (const b of opcoes.querySelectorAll('button')) {
      const [[k, valor]] = Object.entries(b.dataset), sim = (v[k] ?? padrao[k]) === valor, c = b.querySelector('canvas');
      b.setAttribute('aria-pressed', String(sim));
      if (!c) { b.textContent = sim ? '✓' : ''; continue; }
      const g = c.getContext('2d'), com = { ...v, [k]: valor }; g.clearRect(0, 0, c.width, c.height);
      if (k in ROSTO) { g.imageSmoothingEnabled = false; g.drawImage(cabecinha(com), 14, 24, 28, 28, 0, 0, 56, 56); }
      else g.drawImage(c.width === 56 ? cabecinha(com) : personagem(com, 'frente', { t: 0 }), 0, 0);
    }
  }
  const painel = abre('visual', el('div', { class: 'cabeca' }, el('h2', {}, primeira ? 'Crie o seu personagem' : 'Meu personagem'), jaTem ? el('button', { id: 'ja-tenho', onclick: () => { mudou = false; tela.close(); } }, 'Já tenho conta') : null), el('div', { class: 'duas' }, el('div', { class: 'lado' }, cv, el('div', { class: 'abas' }, abas)), opcoes),
    el('button', { class: 'principal fim', onclick: () => tela.close() }, 'É este!'));
  troca(); painel.scrollTop = 0;
  tela.addEventListener('close', () => { if (mudou) { guarda.grava('visual', visual()); salvaVisual(); } redesenha(); depois?.(); }, { once: true });
  let antes = '';
  previa = agora => {
    const v = meuVisual(), n = Math.floor(agora / 220) % 12, chave = v.chave + n + abaVisual;
    if (chave !== antes) { antes = chave; pinta2d(cv, desenhoDe('p' + chave, () => { const s = personagem(v, 'frente', { t: n / 12 }); if (abaVisual !== 'Rosto') return s; const z = el('canvas', { width: 80, height: 112 }), g = z.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(s, 16, 12, 48, 67.2, 0, 0, 80, 112); return z; })); }
  };
}

// ---------- ranking ----------
let aba = 'jogadores', jogoRanking = '';
const cacheCabeca = new Map();
const cabeca = (v, classe = '') => { const k = JSON.stringify(v); if (!cacheCabeca.has(k)) cacheCabeca.set(k, cabecinha(v || {})); const c = el('canvas', { class: 'cabecinha ' + classe, width: 56, height: 56, 'aria-hidden': true }); c.getContext('2d').drawImage(cacheCabeca.get(k), 0, 0); return c; };
function telaRanking() {
  const lista = el('ol', { class: 'placar' }), aviso = el('p', { class: 'aviso', role: 'status' }, 'Carregando o ranking…'), linhas = new Map();
  const bs = [['jogadores', 'Desbravadores'], ['unidades', 'Unidades']].map(([v, t]) => el('button', { id: 'r-' + v, onclick: () => { aba = v; if (v === 'unidades') sel.value = jogoRanking; lista.replaceChildren(); linhas.clear(); mostra(); } }, t));
  const sel = el('select', { id: 'r-jogo', 'aria-label': 'Ver pontos de', onchange: e => { jogoRanking = e.target.value; dados = null; lista.replaceChildren(); linhas.clear(); carrega(); } },
    el('option', { value: '' }, 'Total das provas'), JOGOS.map(([id, nome]) => el('option', { value: id }, nome)));
  sel.value = jogoRanking;
  abre('cheia', el('div', { class: 'cabeca' }, el('h2', {}, '🏆 Ranking do clube'), fecha('Voltar')), el('div', { class: 'abas' }, bs, sel), aviso, lista);
  let dados = null, pedido = 0;
  function mostra() {
    bs.forEach(b => b.setAttribute('aria-pressed', String(b.id === 'r-' + aba)));
    if (!dados) return;
    const j = jogador(), itens = dados[aba] || [], maior = Math.max(1, ...itens.map(x => x.pontos));
    aviso.textContent = itens.length ? '' : 'Ninguém marcou ponto aqui ainda. Quem vai ser o primeiro?';
    const antes = new Map([...linhas].map(([k, li]) => [k, li.getBoundingClientRect().top])), vistos = new Set();
    itens.forEach((x, i) => {
      const k = aba + (x.chave || x.unidade + (x.nome || '')); vistos.add(k);
      let li = linhas.get(k);
      if (!li) {
        const caras = aba === 'unidades' ? (dados.jogadores || []).filter(q => q.unidade === x.unidade).slice(0, 3).map(q => cabeca(q.visual)) : [cabeca(x.visual)];
        linhas.set(k, li = el('li', {}, el('span', { class: 'pos' }), el('span', { class: 'caras' }, caras), el('span', { class: 'quem' }, x.nome || x.unidade, el('small', {})), el('span', { class: 'pts' }, '0'), el('i', { class: 'barra' })));
        li.dataset.visual = JSON.stringify(x.visual);
      } else if (aba !== 'unidades' && li.dataset.visual !== JSON.stringify(x.visual)) { li.dataset.visual = JSON.stringify(x.visual); li.querySelector('.caras').replaceChildren(cabeca(x.visual)); }
      li.classList.toggle('eu', !!j && (aba === 'unidades' ? x.unidade === j.unidade : !!x.chave && x.chave === j.chave));
      li.querySelector('.pos').textContent = ['🥇', '🥈', '🥉'][i] || `${i + 1}º`;
      li.querySelector('small').textContent = aba === 'unidades' ? `média de ${x.jogadores} ${x.jogadores === 1 ? 'pessoa' : 'pessoas'}` : x.unidade + (x.rodada > 1 ? ` · ${x.rodada}ª rodada` : '');
      li.querySelector('.barra').style.width = Math.max(2, x.pontos / maior * 100) + '%';
      contaAte(li.querySelector('.pts'), x.pontos);
      if (lista.children[i] !== li) lista.insertBefore(li, lista.children[i] || null);
    });
    for (const [k, li] of linhas) if (!vistos.has(k)) { li.remove(); linhas.delete(k); }
    // quem passou alguém desliza até o lugar novo
    if (!calmo) for (const [k, li] of linhas) {
      const de = antes.get(k), dy = de === undefined ? 30 : de - li.getBoundingClientRect().top;
      if (dy) li.animate([{ transform: `translateY(${dy}px)`, opacity: de === undefined ? 0 : 1, zIndex: dy > 0 ? 2 : 1 }, { transform: 'none', opacity: 1, zIndex: dy > 0 ? 2 : 1 }], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' });
      if (de !== undefined && dy > 4) li.animate([{ background: '#b9eca0' }, {}], 1600);
    }
  }
  async function carrega() {
    const meu = ++pedido, r = await api('ranking', { p_jogo: jogoRanking || null });
    if (meu !== pedido || !lista.isConnected) return;
    if (r.erro) { aviso.textContent = r.rede ? 'Sem ligação com o ranking agora. Ele tenta de novo sozinho.' : r.erro; return; }
    if (r.lideres?.length) r.jogadores = [...r.jogadores, ...r.lideres].sort((a, b) => b.pontos - a.pontos); // o jogo não separa mais liderança
    dados = r; mostra();
  }
  mostra(); carrega();
  relogio = setInterval(() => { if (!document.hidden) carrega(); }, 6000);
}
function contaAte(e, fim) { // os números sobem na tela
  const ini = +e.textContent || 0, t0 = performance.now(); if (ini === fim) return;
  if (calmo) { e.textContent = fim; return; }
  const passo = t => { const u = Math.min(1, (t - t0) / 700); e.textContent = Math.round(ini + (fim - ini) * (1 - (1 - u) ** 3)); if (u < 1 && e.isConnected) requestAnimationFrame(passo); else e.textContent = fim; };
  requestAnimationFrame(passo);
}

// ---------- começo ----------
// quem chega neste aparelho escolhe o personagem antes de tudo; depois entra ou treina
// quem chega pelo convite e nunca entrou neste aparelho já cai em "Criar conta"
const abrePorta = () => abreEntrada(convite() && !guarda.le('jaEntrou') ? 'cadastrar' : 'entrar');
function inicio() { if (escolheu()) abrePorta(); else telaPersonagem(() => { if (!jogador()) abrePorta(); }); }
monta(); redesenha();
addEventListener('resize', monta);
addEventListener('hashchange', () => { if (!entrada.hidden) abrePorta(); }); // colou outro convite na mesma aba
// reenvia o que ficou na fila e traz os resultados do banco (também ao voltar de um jogo pelo "voltar" do navegador)
const sincroniza = async () => { const tinha = jogador(); await atualiza(); redesenha(); if (tinha && !jogador()) abreEntrada('entrar'); };
// Saiu versão nova e a página ficou aberta (ou o celular guardou a velha): recarrega sozinho, nunca no meio de um jogo.
async function atualizaVersao() {
  if (!VERSAO || document.hidden || aberto || tela.open || !entrada.hidden) return;
  try {
    const nova = (await (await fetch('./versao.txt?' + Date.now(), { cache: 'no-store' })).text()).trim();
    if (!/^\w{6,20}$/.test(nova) || nova === VERSAO || sessionStorage.getItem('campori-recarregou') === nova) return;
    sessionStorage.setItem('campori-recarregou', nova); if (!aberto && !tela.open && entrada.hidden) location.reload();
  } catch {}
}
document.addEventListener('visibilitychange', atualizaVersao);
// chamado pelo entra.js quando a abertura termina
export function comeca() {
  document.body.append(botaoSom()); tocaMusica('inicio');
  for (const t of ['click', 'keydown']) addEventListener(t, liga); // o navegador só libera o som depois de um toque
  requestAnimationFrame(laco);
  if (!jogador() && !guarda.le('convidado')) inicio(); else if (!escolheu()) telaPersonagem();
  sincroniza(); atualizaVersao();
}
addEventListener('pageshow', e => { if (e.persisted) { if (tela.open) tela.close(); redesenha(); sincroniza(); } });
