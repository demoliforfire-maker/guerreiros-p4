// Mapa das 6 missões: trilha com as provas, entrada (login), personagem, ranking e painel do líder.
import { api, entra, sai, atualiza, sessao, jogador, resultados, visual, guarda } from './comum/conta.js';
import { el, $, meuVisual, calmo } from './comum/moldura.js';
import { personagem, CLUBE } from './comum/personagem.js';
import { CLASSES } from './comum/classes.js';
import * as P from './comum/pintura.js';

const PROVAS = [
  { nome: 'Memória', sub: 'Tiro ao Alvo', h: 'Memória', jogos: [['tiro', 'Tiro ao Alvo da Memória', 75]] },
  { nome: 'Escalada', sub: 'Equipe', h: 'Escalada em Equipe', jogos: [['escalada', 'Escalada em Equipe']] },
  { nome: 'Labirinto', sub: 'e Estilingue', h: 'Labirinto e Estilingue', jogos: [['labirinto', 'Labirinto das Classes'], ['estilingue', 'Estilingue Gigante']] },
  { nome: 'Uniforme', sub: 'e Bandeiras', h: 'Uniforme e Bandeiras', jogos: [['uniforme', 'Uniforme', 100, '../'], ['bandeiras', 'Bandeiras', 100, '../bandeiras/']] },
  { nome: 'Foguete', sub: 'e Roleta', h: 'Foguete e Roleta', jogos: [['roleta', 'Roleta e Foguete']] },
  { nome: 'Cross', sub: 'e mais', h: 'Cross e mais', jogos: [['cross', 'Desbrava Cross'], ['mochila', 'Arrumando a Mochila'], ['socorros', 'Primeiros Socorros']] },
];
// os jogos prontos da P4 guardam o placar neles mesmos (link próprio)
const COM_PLACAR = PROVAS.flatMap(p => p.jogos).filter(j => !j[3]);

// ---------- pontos ----------
const estrelas = (pontos, max = 100) => [.4, .7, .9].filter(m => (pontos ?? 0) >= m * max - 1e-9).length;
const desenhoEstrelas = n => '★'.repeat(n) + '☆'.repeat(3 - n);
const melhor = id => { const r = resultados()[id] || {}; return Math.max(r.treino ?? 0, r.valendo ?? 0); };
const estrelasDa = p => p.jogos.filter(j => !j[3]).reduce((s, [id, , max]) => s + estrelas(melhor(id), max), 0);
const total = () => COM_PLACAR.reduce((s, [id, , max = 100]) => s + Math.round((resultados()[id]?.valendo ?? 0) * 100 / max), 0);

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
const selo = el('span', { class: 'selo', 'aria-hidden': true }, 'PRONTO');
cena.append(...paradas, selo);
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
  pos(selo, plano.nos[3][0], plano.nos[3][1] - 51);
  for (const c of [eu, ela]) c.style.width = plano.boneco / plano.w * 100 + '%';
  pos(ela, ...plano.ela);
  andando = null; poeEu(lugar(onde));
  if (emPe && onde > 1) paradas[onde].scrollIntoView({ block: 'center' });
}
function rotulos() {
  PROVAS.forEach((p, i) => {
    const b = paradas[i], n = estrelasDa(p), max = p.jogos.filter(j => !j[3]).length * 3;
    b.replaceChildren(el('b', {}, `P${i + 1} ${p.nome}`), el('small', {}, p.sub), max ? el('span', { class: 'est', 'aria-label': `${n} de ${max} estrelas` }, `★ ${n}/${max}`) : '');
    b.classList.toggle('atual', i === onde); b.classList.toggle('pronta', i === 3);
    b.setAttribute('aria-current', i === onde ? 'location' : 'false');
  });
}
function topo() {
  const j = jogador(), pts = total(), est = PROVAS.reduce((s, p) => s + estrelasDa(p), 0);
  $('topo').replaceChildren(
    el('div', { class: 'chip', id: 'quem' }, j ? j.nome.split(' ')[0] + ' ' : 'Treino ', el('b', {}, j ? j.unidade : '')),
    el('h1', {}, '★ Mapa das 6 missões'),
    el('div', { class: 'chip', id: 'total' }, j ? 'Pontos ' : '', j ? el('b', {}, pts) : '', el('b', {}, ` ★${est}`)));
}
function menu() {
  const j = jogador();
  $('menu').replaceChildren(...[
    el('button', { id: 'm-eu', onclick: () => telaPersonagem() }, 'Meu personagem'),
    el('button', { id: 'm-ranking', onclick: telaRanking }, 'Ranking'),
    j?.tipo === 'lideranca' && el('button', { id: 'm-painel', onclick: telaPainel }, 'Painel do líder'),
    el('button', { id: 'm-sair', onclick: async () => { if (j) { await sai(); guarda.grava('visual', null); } guarda.grava('convidado', null); redesenha(); inicio(); } }, j ? 'Sair' : 'Entrar'),
  ].filter(Boolean));
}
function redesenha() { rotulos(); topo(); menu(); quadroEu = ''; }

function vai(i) {
  if (andando) return;
  const de = onde; onde = i; guarda.grava('parada', i); rotulos();
  if (de === i || calmo) { poeEu(lugar(i)); quadroEu = ''; return telaProva(i); }
  const cs = curvas(plano), passo = i > de ? 1 : -1, pontos = [posicao];
  for (let k = de; k !== i; k += passo) {
    const c = cs[passo > 0 ? k : k - 1];
    for (let n = 1; n <= 20; n++) pontos.push(bezier(c, passo > 0 ? n / 20 : 1 - n / 20));
  }
  pontos.push(lugar(i));
  andando = { pontos, t0: performance.now(), dur: Math.min(2200, 500 + 350 * Math.abs(i - de)), fim: () => telaProva(i) };
  aqui.hidden = true;
  // no celular em pé a tela acompanha
  if (plano === PLANOS.pe) paradas[i].scrollIntoView({ block: 'center', behavior: 'smooth' });
}
const cacheBoneco = new Map();
const desenhoDe = (chave, faz) => cacheBoneco.get(chave) || cacheBoneco.set(chave, faz()).get(chave);
function pinta2d(cv, s, espelho) {
  const g = cv.getContext('2d'); g.clearRect(0, 0, 80, 112); g.save(); g.imageSmoothingEnabled = false;
  if (espelho) { g.translate(80, 0); g.scale(-1, 1); }
  // sombra
  g.fillStyle = 'rgba(25,8,40,.38)'; g.beginPath(); g.ellipse(40, 107, 22, 4.5, 0, 0, 7); g.fill();
  g.drawImage(s, (80 - s.width) / 2, 112 - s.height); g.restore();
}
let quadroEu = '', quadroEla = -1, virado = false, previa = null;
function laco(agora) {
  if (andando) {
    const { pontos, t0, dur, fim } = andando, u = Math.min(1, (agora - t0) / dur), f = u * (pontos.length - 1), k = Math.min(pontos.length - 2, f | 0), a = pontos[k], b = pontos[k + 1];
    if (Math.abs(b[0] - a[0]) > .2) virado = b[0] < a[0];
    poeEu([a[0] + (b[0] - a[0]) * (f - k), a[1] + (b[1] - a[1]) * (f - k)]);
    if (u === 1) { andando = null; aqui.hidden = false; quadroEu = ''; fim(); }
  }
  const v = meuVisual(), n = andando ? Math.floor(agora / 70) % 8 : Math.floor(agora / 260) % 10, pose = andando ? 'correr' : 'frente';
  const chave = [v.corte, v.pele, v.cabelo, v.classe, pose, n, andando && virado].join();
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
  abre('prova', el('p', { class: 'rotulo' }, `Prova ${i + 1}`), el('h2', {}, p.h),
    p.jogos.map(([id, nome, max = 100, link]) => {
      const r = resultados()[id] || {}, n = estrelas(melhor(id), max);
      return el('a', { class: 'botao jogo', href: link || `jogos/${id}/`, 'data-jogo': id }, el('b', {}, nome),
        link ? el('span', {}, 'Placar no próprio jogo') : [
          el('span', { class: 'estrelas', role: 'img', 'aria-label': `${n} de 3 estrelas` }, desenhoEstrelas(n)),
          el('span', {}, `Melhor treino: ${r.treino ?? '—'} · Valendo: ${r.valendo ?? '—'}${max === 100 ? '' : ` (de ${max})`}`)]);
    }), fecha());
  tela.querySelector('.jogo').focus();
}

// ---------- entrada ----------
const entrada = $('porta'), campos = { tipo: 'desbravador', nome: '', unidade: '', classe: '', funcao: '', pin: '', codigo: '' };
let unidades = null;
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
  const novo = modo === 'cadastrar', lider = campos.tipo === 'lideranca';
  const cabe = u => u !== 'Direção' || !novo || lider; // desbravador não se cadastra na Direção
  if (!cabe(campos.unidade)) campos.unidade = '';
  const selUnidade = lista('Sua unidade', 'unidade', (unidades || []).filter(cabe).map(u => [u, u]));
  const manda = el('button', { id: 'enviar', class: 'principal', onclick: () => envia() }, novo ? 'Criar minha conta' : 'Entrar');
  entrada.replaceChildren(el('div', { class: 'ficha painel' },
    el('div', { class: 'centro' }, el('p', { class: 'rotulo' }, 'Guerreiros de Davi'), el('h1', {}, 'Jogo do Campori')),
    el('div', { class: 'abas' }, [['entrar', 'Entrar'], ['cadastrar', 'Criar conta']].map(([m, t]) => el('button', { id: 'aba-' + m, 'aria-pressed': String(m === modo), onclick: () => abreEntrada(m) }, t))),
    aviso,
    novo && el('div', { class: 'abas', role: 'group', 'aria-label': 'Você é' }, [['desbravador', 'Desbravador'], ['lideranca', 'Liderança']].map(([v, t]) =>
      el('button', { id: 'tipo-' + v, 'aria-pressed': String(campos.tipo === v), onclick: () => { campos.tipo = v; abreEntrada(modo); } }, t))),
    campo(novo ? 'Nome completo' : 'Nome completo (como você cadastrou)', 'nome', { type: 'text', autocomplete: 'name', autocapitalize: 'words', maxlength: 40 }),
    novo && !lider && lista('Sua classe', 'classe', CLASSES.map(c => [c.id, c.nome])),
    selUnidade,
    novo && campo('Função (se tiver)', 'funcao', { type: 'text', autocomplete: 'off', maxlength: 40 }),
    campo(novo ? 'Crie um PIN de 4 números' : 'PIN (4 números)', 'pin', { type: 'password', inputmode: 'numeric', autocomplete: novo ? 'new-password' : 'current-password', maxlength: 4 }),
    novo && campo(lider ? 'Código da liderança' : 'Código do clube (peça ao seu líder)', 'codigo', { type: 'text', autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false' }),
    erro, manda,
    el('button', { id: 'sem-conta', onclick: telaClasse }, 'Jogar sem entrar (treino)')));

  if (unidades) poeAviso(); else api('unidades').then(r => {
    if (!aviso.isConnected) return;
    if (Array.isArray(r)) { unidades = r; selUnidade.querySelector('select').append(...r.filter(cabe).map(u => el('option', { value: u, selected: campos.unidade === u }, u))); poeAviso(); }
    else aviso.textContent = (r.erro || 'Não deu para falar com o cadastro.') + ' Você pode tocar em “Jogar sem entrar” e treinar agora.';
  });
  function poeAviso() { aviso.textContent = unidades.length ? '' : 'Peça ao líder para cadastrar as unidades. Enquanto isso, dá para treinar.'; }

  async function envia() {
    if (manda.disabled) return;
    const c = campos, falta = !c.nome.trim() ? 'Escreva seu nome.' : novo && c.tipo === 'desbravador' && !c.classe ? 'Escolha a sua classe.'
      : !c.unidade ? 'Escolha a sua unidade.' : !/^\d{4}$/.test(c.pin) ? 'O PIN tem 4 números.' : novo && !c.codigo.trim() ? 'Escreva o código que o líder passou.' : '';
    erro.textContent = falta; if (falta) return erro.scrollIntoView({ block: 'nearest' });
    manda.disabled = true; manda.textContent = 'Aguarde…';
    const r = await entra(modo, novo
      ? { p_nome: c.nome, p_tipo: c.tipo, p_classe: c.tipo === 'desbravador' ? c.classe : null, p_unidade: c.unidade, p_funcao: c.funcao, p_pin: c.pin, p_codigo: c.codigo }
      : { p_nome: c.nome, p_unidade: c.unidade, p_pin: c.pin });
    manda.disabled = false; manda.textContent = novo ? 'Criar minha conta' : 'Entrar';
    if (!r.token) { erro.textContent = r.erro || 'Não deu certo. Tente de novo.'; return erro.scrollIntoView({ block: 'nearest' }); }
    campos.pin = campos.codigo = '';
    entrou();
  }
}
function telaClasse() {
  entrada.replaceChildren(el('div', { class: 'ficha painel' }, el('h2', { class: 'centro' }, 'Qual é a sua classe?'),
    el('p', { class: 'aviso' }, 'No treino nada vai para o ranking.'),
    el('div', { class: 'classes' }, CLASSES.map(c => el('button', { 'data-classe': c.id, style: `border-left-color:${c.cor}`, onclick: () => {
      guarda.grava('visual', { ...guarda.le('visual', {}), classe: c.id }); guarda.grava('convidado', true); entrou();
    } }, c.nome))),
    el('button', { onclick: () => abreEntrada('entrar') }, 'Voltar')));
  entrada.querySelector('[data-classe]').focus();
}
function entrou() { entrada.hidden = true; entrada.replaceChildren(); $('app').inert = false; redesenha(); }

// ---------- meu personagem ----------
const PRONTOS = [ // corte, pele, cabelo, nome
  ['curto', '#c98a5c', '#3a2418', 'Curtinho'], ['topete', '#f6c9a0', '#a9763e', 'Topete'], ['franja', '#e0ab7c', '#1c1418', 'Franja'], ['cacheado', '#8a5334', '#1c1418', 'Cacheadinho'], ['trancas', '#66391f', '#1c1418', 'Tranças'],
  ['longo', '#e0ab7c', '#3a2418', 'Comprido'], ['liso', '#c98a5c', '#1c1418', 'Liso longo'], ['ondulado', '#fad3b4', '#d8ae60', 'Ondulado'], ['cachos', '#8a5334', '#3a2418', 'Cachos soltos'], ['puffs', '#66391f', '#1c1418', 'Coquinhos'],
];
const TONS = [['#fad3b4', 'muito claro'], ['#f6c9a0', 'claro'], ['#e0ab7c', 'médio claro'], ['#c98a5c', 'médio'], ['#8a5334', 'escuro'], ['#66391f', 'muito escuro']];
const FIOS = [['#1c1418', 'preto'], ['#3a2418', 'castanho escuro'], ['#6e4528', 'castanho'], ['#a9763e', 'castanho claro'], ['#d8ae60', 'loiro'], ['#a8452a', 'ruivo']];
const escolheu = () => !!guarda.le('visual', {})?.corte;
function telaPersonagem(depois) {
  const cv = el('canvas', { class: 'previa-grande', width: 80, height: 112, role: 'img', 'aria-label': 'Seu personagem' });
  const muda = novo => { guarda.grava('visual', { ...visual(), ...novo }); marca(); };
  const cartas = PRONTOS.map(([corte, pele, cabelo, nome]) => el('button', { 'data-corte': corte, 'aria-label': nome, onclick: () => { if (visual().corte !== corte) muda({ corte, pele, cabelo }); } }, el('canvas', { width: 58, height: 94 })));
  const cores = (chave, ops) => ops.map(([v, nome]) => el('button', { ['data-' + chave]: v, style: `background:${v}`, 'aria-label': nome, onclick: () => muda({ [chave]: v }) }));
  const peles = cores('pele', TONS), fios = cores('cabelo', FIOS);
  const grupo = (titulo, classe, botoes) => el('fieldset', { class: 'grupo' }, el('legend', {}, titulo), el('div', { class: classe }, botoes));
  // a carta escolhida mostra as cores atuais; as outras, as cores de fábrica
  function marca() {
    const v = visual(), classe = meuVisual().classe;
    cartas.forEach((b, i) => {
      const [corte, pele, cabelo] = PRONTOS[i], eu = corte === v.corte, c = eu ? { corte, pele: v.pele, cabelo: v.cabelo } : { corte, pele, cabelo };
      b.setAttribute('aria-pressed', String(eu));
      const x = b.firstChild.getContext('2d'); x.clearRect(0, 0, 58, 94); x.drawImage(personagem({ ...c, classe }, 'frente', { t: 0 }), -11, -18);
    });
    for (const [bs, chave] of [[peles, 'pele'], [fios, 'cabelo']]) for (const b of bs) { const sim = b.dataset[chave] === v[chave]; b.setAttribute('aria-pressed', String(sim)); b.textContent = sim ? '✓' : ''; }
  }
  abre('visual', el('h2', {}, 'Escolha o seu personagem'), el('div', { class: 'duas' }, cv, el('div', { class: 'opcoes' },
    grupo('Personagem', 'cartas', cartas), grupo('Tom de pele', 'cores', peles), grupo('Cor do cabelo', 'cores', fios))),
    el('button', { class: 'principal fim', onclick: () => tela.close() }, 'É este!'));
  marca();
  tela.addEventListener('close', () => { if (!escolheu()) muda({}); depois?.(); }, { once: true });
  let antes = '';
  previa = agora => {
    const v = meuVisual(), n = Math.floor(agora / 220) % 12, chave = [v.corte, v.pele, v.cabelo, v.classe, n].join();
    if (chave !== antes) { antes = chave; pinta2d(cv, desenhoDe('p' + chave, () => personagem(v, 'frente', { t: n / 12 }))); }
  };
}

// ---------- ranking ----------
let aba = '', jogoRanking = 'tiro';
function telaRanking() {
  const lista = el('div', {}, el('p', { class: 'aviso' }, 'Carregando o ranking…'));
  const b = (v, t) => el('button', { id: 'r-' + (v || 'todos'), onclick: () => { aba = v; carrega(); } }, t);
  const bs = [b('', 'Desbravadores'), b('unidades', 'Unidades')];
  const sel = el('select', { id: 'r-jogo', 'aria-label': 'Ranking por jogo', onchange: e => { aba = 'jogo'; jogoRanking = e.target.value; carrega(); } },
    el('option', { value: '', disabled: true }, 'Por jogo…'), COM_PLACAR.map(([id, nome]) => el('option', { value: id }, nome)));
  abre('cheia', el('div', { class: 'cabeca' }, el('h2', {}, '🏆 Ranking do clube'), fecha('Voltar')), el('div', { class: 'abas' }, bs, sel), lista);
  let pedido = 0;
  async function carrega() {
    bs.forEach((x, i) => x.setAttribute('aria-pressed', String(aba === ['', 'unidades'][i])));
    sel.value = aba === 'jogo' ? jogoRanking : '';
    const meu = ++pedido, qual = aba, r = await api('ranking', { p_jogo: qual === 'jogo' ? jogoRanking : null });
    if (meu !== pedido || !lista.isConnected) return;
    if (r.erro) return lista.replaceChildren(el('p', { class: 'aviso' }, r.rede ? 'Sem ligação com o ranking agora. Ele tenta de novo sozinho.' : r.erro));
    const j = jogador(), linhas = (qual === 'unidades' ? r.unidades : r.jogadores) || [];
    if (!linhas.length) return lista.replaceChildren(el('p', { class: 'aviso' }, 'Ninguém marcou ponto valendo ainda. Quem vai ser o primeiro?'));
    lista.replaceChildren(el('ol', { class: 'placar' }, linhas.map((x, i) => {
      const meuItem = j && (qual === 'unidades' ? x.unidade === j.unidade : x.nome === j.nome.split(' ')[0] && x.unidade === j.unidade && j.tipo === 'desbravador');
      return el('li', { class: meuItem ? 'eu' : null }, el('span', { class: 'pos' }, `${i + 1}º`),
        el('span', { class: 'quem' }, qual === 'unidades' ? x.unidade : x.nome, el('small', {}, qual === 'unidades' ? `média de ${x.jogadores} ${x.jogadores === 1 ? 'desbravador' : 'desbravadores'}` : x.unidade)),
        el('span', { class: 'pts' }, x.pontos));
    })));
  }
  carrega();
  relogio = setInterval(() => { if (!document.hidden) carrega(); }, 20000);
}

// ---------- painel do líder ----------
async function telaPainel() {
  const corpo = el('div', {}, el('p', { class: 'aviso' }, 'Carregando…'));
  abre('cheia', el('div', { class: 'cabeca' }, el('h2', {}, 'Painel do líder'), fecha('Voltar')), corpo);
  const r = await api('painel', { p_token: sessao()?.token });
  if (!corpo.isConnected) return;
  if (!Array.isArray(r)) return corpo.replaceChildren(el('p', { class: 'erro' }, r.erro || 'Não deu para carregar.'));
  const classe = id => CLASSES.find(c => c.id === id)?.nome || '—';
  corpo.replaceChildren(el('p', {}, `${r.length} no clube. Em cada jogo: melhor / valendo.`), el('div', { class: 'rolagem', tabindex: 0 }, el('table', {},
    el('thead', {}, el('tr', {}, ['Nome', 'Unidade', 'Classe', ...COM_PLACAR.map(j => j[1]), 'PIN'].map(t => el('th', { scope: 'col' }, t)))),
    el('tbody', {}, r.map(x => el('tr', {}, el('th', { scope: 'row' }, x.nome), el('td', {}, x.unidade), el('td', {}, x.tipo === 'lideranca' ? 'Liderança' : classe(x.classe)),
      COM_PLACAR.map(([id]) => { const d = x.jogos?.[id]; return el('td', {}, d ? `${d.melhor} / ${d.valendo ?? '—'}` : '—'); }),
      el('td', {}, x.tipo === 'desbravador' && el('button', { class: 'pin', onclick: () => trocaPin(x) }, 'Trocar PIN'))))))));
}
function trocaPin(x) {
  const msg = el('p', { class: 'aviso', role: 'status' });
  const campo = el('input', { id: 'novo-pin', type: 'text', inputmode: 'numeric', autocomplete: 'off', maxlength: 4, oninput: e => { e.target.value = e.target.value.replace(/\D/g, ''); }, onkeydown: e => { if (e.key === 'Enter') salvar(); } });
  abre('pin', el('h2', {}, `Novo PIN de ${x.nome.split(' ')[0]}`), el('label', { class: 'campo' }, 'PIN de 4 números', campo), msg,
    el('button', { id: 'salva-pin', class: 'principal', onclick: () => salvar() }, 'Salvar PIN'), el('button', { onclick: telaPainel }, 'Voltar ao painel'));
  campo.focus();
  async function salvar() {
    if (!/^\d{4}$/.test(campo.value)) { msg.textContent = 'O PIN tem 4 números.'; return; }
    const r = await api('trocar_pin', { p_token: sessao()?.token, p_jogador: x.id, p_pin: campo.value });
    msg.textContent = r.ok ? 'PIN trocado. Avise o desbravador.' : r.erro || 'Não deu certo.';
  }
}

// ---------- começo ----------
// quem chega neste aparelho escolhe o personagem antes de tudo; depois entra ou treina
function inicio() { if (escolheu()) abreEntrada('entrar'); else telaPersonagem(() => abreEntrada('entrar')); }
monta(); redesenha();
addEventListener('resize', monta);
requestAnimationFrame(laco);
if (!jogador() && !guarda.le('convidado')) inicio(); else if (!escolheu()) telaPersonagem();
// reenvia o que ficou na fila e traz os resultados do banco (também ao voltar de um jogo pelo "voltar" do navegador)
const sincroniza = async () => { const tinha = jogador(); await atualiza(); redesenha(); if (tinha && !jogador()) abreEntrada('entrar'); };
sincroniza();
addEventListener('pageshow', e => { if (e.persisted) { if (tela.open) tela.close(); redesenha(); sincroniza(); } });
