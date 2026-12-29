// Estilingue gigante (P3): lançar as esferas nos espaços, na ordem das classes.
import { jogo, el, calmo, meuVisual } from '../../comum/moldura.js';
import { criaPalco, sprite, boneco } from '../../comum/palco.js';
import { personagem, CLUBE } from '../../comum/personagem.js';
import { pinta, peca, ret, bola, linha, vara, amarra, placa, escreve, cenario, lampiao, folhas, acabamento, semear, mede, g as tinta } from '../../comum/pintura.js';
import { CLASSES } from '../../comum/classes.js';
import { sorteia } from '../../comum/perguntas.js';
import { som, preparaSons } from '../../comum/som.js';
preparaSons('arco', 'bate');

const G = 1400, K = 6.8, PUXA = 230, MINIMO = 50, P0 = { x: 456, y: 510 }, REPOUSO = { x: -110, y: 122 };
const CHAO = 725, ALVO_Y = 368, RAIO = [50, 50, 50, 43, 37, 32], LIMITE = 180, VALE = [15, 10, 5];
const limita = (v, a, b) => Math.max(a, Math.min(b, v));
let J, e = null, pal;

// ---- cenário e peças pintados uma vez ----
const fundo = () => sprite('est-fundo', () => pinta(() => {
  semear(31); cenario({ horizonte: 112, sol: [190, 66], trilha: false });
  lampiao(206, 186, 40); lampiao(397, 190, 40);
  folhas(); acabamento({ poeira: 70 });
}));
const armacao = () => sprite('est-armacao', () => pinta(() => peca(x => {
  semear(7);
  for (const a of [220, 388]) { vara(x, [a, 186], [a, 62], 6); amarra(x, a, 70, 5); amarra(x, a, 120, 5); }
  vara(x, [214, 68], [394, 68], 5); vara(x, [214, 122], [394, 122], 5);
  for (let i = 0; i < 6; i++) linha(x, '#e8d2a0', [[236 + 27 * i, 68], [236 + 27 * i, 81]], 1.4);
})));
const forquilha = () => sprite('est-forquilha', () => pinta(() => peca(x => {
  semear(9);
  vara(x, [112, 182], [112, 158], 11); vara(x, [112, 160], [96, 128], 8); vara(x, [112, 160], [132, 127], 8); amarra(x, 112, 159, 9); amarra(x, 99, 135, 5); amarra(x, 128, 134, 5);
  for (const a of [96, 130]) vara(x, [a, 183], [112, 166], 6);
})));
const PONTAS = [[388, 516], [524, 512]];
const anel = () => sprite('est-anel', () => pinta(() => peca(x => { bola(x, '#8a5a34', 16, 16, 14.5); bola(x, '#d9a860', 16, 16, 12.5); bola(x, '#2a1420', 16, 16, 9.5); bola(x, '#f4d488', 11, 8, 2.5, 1.4); }), 128, 128));
const esfera = cor => sprite('est-bola-' + cor, () => pinta(() => peca(x => {
  bola(x, cor, 8, 8, 6.6); bola(x, 'rgba(20,6,35,.35)', 9, 10, 4.5); bola(x, cor, 7.4, 7.4, 4.6); ret(x, '#fff', 5, 4, 3, 2); ret(x, '#fff', 5, 6, 1, 1);
}), 64, 64));
const bolaEm = (g, c, x, y, r = 34) => g.drawImage(esfera(CLASSES[c].cor), x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4);
const brilho = cor => sprite('est-luz-' + cor, () => pinta(() => {
  const gr = tinta.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, `rgba(${cor},.75)`); gr.addColorStop(.5, `rgba(${cor},.25)`); gr.addColorStop(1, `rgba(${cor},0)`);
  tinta.fillStyle = gr; tinta.fillRect(0, 0, 128, 128);
}, 128, 128));
const rotulo = (i, estadoR) => sprite(`est-rotulo-${i}${estadoR}`, () => pinta(() => {
  placa(4, 4, 80, 56, { borda: estadoR === 'vez' ? '#fff6d0' : '#ffc93c', esp: estadoR === 'vez' ? 7 : 3 });
  escreve(`${i + 1}º`, 44, 33, { t: 38, cor: estadoR === 'feito' ? '#8ff0a0' : '#fff3da' });
}, 100, 72));
const pergunta = n => sprite('est-pergunta' + n, () => pinta(() => {
  const txt = `Qual classe vem no ${n}º?`, w = mede(txt, 40) + 56;
  placa(590 - w, 4, w, 72, { fundo: '#fff3da' }); escreve(txt, 590 - w / 2, 41, { t: 40, cor: '#2a1430', sombra: false });
}, 610, 90));

// ---- gente ----
const PLATEIA = [ // a quarta figura é a homenagem: fica no meio, sem nada na frente
  [965, { ...CLUBE.ondulado, classe: '#2f9950' }], [1085, { ...CLUBE.franja, classe: '#cf3b32' }],
  [1345, { ...CLUBE.liso, classe: '#8d939c' }], [1215, { ...CLUBE.convidada, classe: '#e9b41c' }], [1465, { ...CLUBE.cachos, classe: '#2f6fd0' }],
];
const quadro = (chave, v, pose, t, n) => { const i = t === null ? 0 : Math.floor((t % 1) * n); return sprite(`est-p-${chave}-${pose}-${i}`, () => personagem(v, pose, t === null ? {} : { t: i / n })); };
let eu = null, chaveEu = '';
// desenha os quadros aos poucos, antes de precisar, para não engasgar no primeiro acerto
function adianta() {
  const fila = [];
  PLATEIA.forEach(([x, v]) => { for (let i = 0; i < 12; i++) { fila.push(() => quadro(x, v, 'festa', i / 12, 12)); if (i < 8) fila.push(() => quadro(x, v, 'frente', i / 8, 8)); } });
  (function um() { fila.shift()?.(); if (fila.length) setTimeout(um, 30); })();
}

// ---- regras ----
const balanco = t => calmo ? 0 : 22 * Math.sin(t * 1.3);
const alvo = (i, t) => ({ x: 944 + 108 * i + balanco(t), y: ALVO_Y, r: RAIO[i] });
const relogio = s => { s = Math.max(0, Math.ceil(s)); return `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; };
function comeca(j) {
  J = j; eu = meuVisual(); chaveEu = JSON.stringify(eu);
  let ordem = sorteia([0, 1, 2, 3, 4, 5]);
  if (ordem.every((c, i) => c === i)) ordem.reverse();
  e = { ordem, vez: 0, sel: null, tent: [0, 0, 0, 0, 0, 0], pontos: 0, t: 0, relogio: 0, voo: null, puxa: null, arrasto: null, forca: .65, ang: 42, teclado: false, festa: 0, espera: 0, acaba: null, fim: false, particulas: [], certas: 0 };
  bandeja.replaceChildren(...ordem.map((c, i) => el('button', { 'data-c': CLASSES[c].id, 'aria-pressed': 'false', 'aria-label': `${CLASSES[c].nome} (tecla ${i + 1})`, onclick: ev => { escolhe(c); ev.currentTarget.blur(); } },
    el('i', { style: `background:${CLASSES[c].cor}` }), el('span', {}, CLASSES[c].nome))));
  bandeja.hidden = false;
  J.placar({ Tempo: relogio(LIMITE), Esferas: '0/6' });
  J.avisa('Escolha a esfera do 1º espaço. Depois puxe para trás e solte.', 4000);
}
function escolhe(c) {
  if (!e || e.fim || !J.jogando || e.voo || c < e.vez || e.acaba !== null) return;
  e.sel = c; e.puxa = null; e.arrasto = null; e.teclado = false; marca(); som.clique();
}
function marca() {
  [...bandeja.children].forEach((b, i) => {
    const c = e.ordem[i], usada = c < e.vez;
    b.setAttribute('aria-pressed', c === e.sel); b.disabled = usada;
    b.classList.toggle('usada', usada);
  });
}
// puxada (o quanto arrastou, a partir da forquilha) -> velocidade
const velocidade = d => ({ x: -d.x * K, y: -d.y * K });
function puxada(dx, dy) { // só para trás, com limite
  dx = Math.min(dx, -20); dy = limita(dy, -60, 205);
  const n = Math.hypot(dx, dy), f = Math.min(1, PUXA / n);
  return { x: dx * f, y: dy * f };
}
const puxadaTeclado = () => ({ x: -Math.cos(e.ang * Math.PI / 180) * e.forca * PUXA, y: Math.sin(e.ang * Math.PI / 180) * e.forca * PUXA });
function lanca(d) {
  e.arrasto = null;
  if (Math.hypot(d.x, d.y) < MINIMO) { e.puxa = null; return; }
  const v = velocidade(d), alvoVez = e.vez;
  // leve ajuda: se o tiro passaria perto do espaço da vez, puxa um pouco para o centro
  let perto = 1e9, quando = 0;
  for (let t = .2; t < 2.5; t += 1 / 60) {
    const x = P0.x + v.x * t, y = P0.y + v.y * t + G * t * t / 2, a = alvo(alvoVez, e.relogio + t), dist = Math.hypot(x - a.x, y - a.y);
    if (dist < perto) { perto = dist; quando = t; }
  }
  if (perto < RAIO[alvoVez] + 80) {
    const a = alvo(alvoVez, e.relogio + quando);
    v.x += ((a.x - P0.x) / quando - v.x) * .75; v.y += ((a.y - P0.y - G * quando * quando / 2) / quando - v.y) * .75;
  }
  e.voo = { x: P0.x, y: P0.y, vx: v.x, vy: v.y, c: e.sel }; e.puxa = null; e.tent[e.vez]++; som.solta();
}
function solta(x, y, cor, n, forca = 260) {
  for (let i = 0; i < (calmo ? n / 4 : n); i++) { const a = Math.random() * 7, f = forca * (.3 + Math.random()); e.particulas.push({ x, y, vx: Math.cos(a) * f, vy: Math.sin(a) * f - 80, v: .5 + Math.random() * .6, cor: i % 3 ? cor : '#fff6d0', t: 6 + Math.random() * 8 }); }
}
function volta(errou) { // a esfera não ficou no espaço
  const c = e.voo.c, certa = c === e.vez; e.voo = null; e.espera = .35;
  if (certa) { J.avisa(errou ? 'Quase! Tente de novo.' : 'Tente de novo.', 1800); return; }
  e.sel = null; som.errado(); marca();
  J.avisa(e.vez ? `Qual vem depois de ${CLASSES[e.vez - 1].nome}?` : 'Qual é a primeira classe?', 3000, 'ruim');
}
function acertou() {
  const a = alvo(e.vez, e.relogio), t = e.tent[e.vez];
  e.pontos += VALE[Math.min(t, 3) - 1]; e.certas++; e.voo = null; e.sel = null; e.vez++; e.festa = 1.8; e.espera = .5;
  som.bate(); som.certo(); solta(a.x, a.y, CLASSES[e.vez - 1].cor, 34);
  J.avisa(`${CLASSES[e.vez - 1].nome} no ${e.vez}º!`, 1500, 'bom');
  J.placar({ Esferas: `${e.vez}/6` }); marca();
  if (e.vez === 6) { e.acaba = e.relogio + 2; e.festa = 9; bandeja.hidden = true; }
}
function acabar() {
  if (e.fim) return; e.fim = true; bandeja.hidden = true;
  const completo = e.vez === 6, tempo = completo ? Math.round(10 * limita((LIMITE - e.t) / 120, 0, 1)) : 0;
  J.fim(e.pontos + tempo, {
    titulo: completo ? 'Sequência completa!' : 'O tempo acabou!',
    linhas: [['Espaços certos', `${e.vez} de 6`], ['Pontos das esferas', e.pontos], ['Bônus de tempo', tempo]],
    dica: 'A ordem é: ' + CLASSES.map(c => c.nome).join(', ') + '.',
  });
}
function tique(dt) {
  e.relogio += dt; if (e.acaba === null) e.t += dt;
  e.festa -= dt; e.espera -= dt;
  const v = e.voo;
  if (v) {
    v.x += v.vx * dt; v.y += v.vy * dt + G * dt * dt / 2; v.vy += G * dt;
    const a = alvo(e.vez, e.relogio), dist = Math.hypot(v.x - a.x, v.y - a.y);
    if (dist < a.r * .9) {
      if (v.c === e.vez) acertou();
      else { solta(a.x, a.y, '#d9a860', 14, 180); volta(false); }
    } else if (v.y > CHAO - 20 || v.x > 1900 || v.x < -300) { solta(v.x, Math.min(v.y, CHAO - 10), '#c8a060', 16, 150); volta(true); }
  }
  if (e.acaba !== null) { if (e.relogio >= e.acaba) acabar(); }
  else if (e.t >= LIMITE) { e.t = LIMITE; e.voo = null; acabar(); }
}
function passo(dt) {
  if (!e || e.fim || !J.jogando || (pal.v.retrato && innerWidth < 700)) return;
  for (let resto = dt * lab.acel; resto > 1e-6 && !e.fim; resto -= 1 / 120) tique(Math.min(1 / 120, resto));
  if (!e.fim) J.placar({ Tempo: relogio(LIMITE - e.t) });
}

// ---- desenho ----
let antes = 0;
function desenha(g, v) {
  const agora = performance.now() / 1000, dt = Math.min(.05, agora - antes); antes = agora;
  const f = fundo(), fk = Math.max(1, v.w / 1600, v.h / 900);
  g.drawImage(f, 800 - 800 * fk, 450 - 450 * fk, 1600 * fk, 900 * fk);
  const rel = e?.relogio ?? 0, dx = e ? balanco(rel) : 0, vez = e?.vez ?? 0;
  g.drawImage(armacao(), dx, 0);
  for (let i = 0; i < 6; i++) {
    const a = alvo(i, rel), r = a.r * 1.15;
    if (e && i === vez) { g.globalCompositeOperation = 'lighter'; const k = calmo ? 1 : 1 + Math.sin(agora * 5) * .08; g.drawImage(brilho('255,220,110'), a.x - r * 2 * k, a.y - r * 2 * k, r * 4 * k, r * 4 * k); g.globalCompositeOperation = 'source-over'; }
    g.drawImage(anel(), a.x - r, a.y - r, r * 2, r * 2);
    if (i < vez) bolaEm(g, i, a.x, a.y, a.r * .62);
    if (e && i === vez) { g.strokeStyle = '#fff6c0'; g.lineWidth = 6; g.beginPath(); g.arc(a.x, a.y, r + 2, 0, 7); g.stroke(); }
    g.drawImage(rotulo(i, i < vez ? 'feito' : i === vez ? 'vez' : ''), a.x - 44, 484);
  }
  if (e && vez < 6) g.drawImage(pergunta(vez + 1), 986, 160);
  // plateia
  const festa = e && e.festa > 0;
  PLATEIA.forEach(([x, vis], i) => {
    const t = calmo ? null : agora * (festa ? 1.1 : .35) + i * .23;
    boneco(g, festa ? quadro(x, vis, 'festa', calmo ? .46 : t, 12) : quadro(x, vis, 'frente', t, 8), x, CHAO + 5 + (i % 2) * 4, { esc: 1.7 });
  });
  // estilingue
  const d = e?.arrasto || e?.puxa || (e?.teclado && e.sel !== null && !e.voo ? puxadaTeclado() : null);
  const bolsa = { x: P0.x + (d ? d.x : REPOUSO.x), y: P0.y + (d ? d.y : REPOUSO.y) };
  const festejo = e && e.festa > 0 && !d, quemX = festejo ? 230 : limita(bolsa.x - 62, 90, 390);
  const vis = eu || { ...CLUBE.liso, classe: '#8d939c' };
  boneco(g, festejo && !calmo ? quadro('eu' + chaveEu, vis, 'festa', agora * 1.1, 12) : quadro('eu' + chaveEu, vis, 'puxar', null, 1), quemX, CHAO + 8, { esc: 2.3 });
  const elastico = ([x, y]) => { g.lineCap = 'round'; for (const [cor, l] of [['#3a1008', 22], ['#7a241c', 16], ['#e0602f', 7]]) { g.strokeStyle = cor; g.lineWidth = l; g.beginPath(); g.moveTo(x, y); g.lineTo(bolsa.x, bolsa.y); g.stroke(); } };
  elastico(PONTAS[1]);
  g.drawImage(forquilha(), 0, 0);
  g.fillStyle = '#3a1c10'; g.beginPath(); g.ellipse(bolsa.x - 6, bolsa.y + 8, 42, 30, -.5, 0, 7); g.fill();
  if (e && e.sel !== null && !e.voo) { g.globalCompositeOperation = 'lighter'; g.drawImage(brilho('255,240,200'), bolsa.x - 80, bolsa.y - 80, 160, 160); g.globalCompositeOperation = 'source-over'; bolaEm(g, e.sel, bolsa.x, bolsa.y); }
  elastico(PONTAS[0]);
  if (!e) return;
  // linha pontilhada
  if (d && e.sel !== null && Math.hypot(d.x, d.y) >= MINIMO) {
    const u = velocidade(d);
    for (let i = 1; i <= 15; i++) {
      const t = i * .052, x = P0.x + u.x * t, y = P0.y + u.y * t + G * t * t / 2, r = 11 - i * .4;
      if (y > CHAO) break;
      g.fillStyle = '#1b0f16'; g.fillRect(x - r - 3, y - r - 3, r * 2 + 6, r * 2 + 6); g.fillStyle = '#fff6d0'; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }
  if (e.voo) {
    bolaEm(g, e.voo.c, e.voo.x, e.voo.y);
    if (!calmo && Math.random() < .7) e.particulas.push({ x: e.voo.x, y: e.voo.y, vx: 0, vy: 0, v: .35, cor: '#fff0b0', t: 9 });
  }
  for (let i = e.particulas.length - 1; i >= 0; i--) {
    const q = e.particulas[i]; q.v -= dt; if (q.v <= 0) { e.particulas.splice(i, 1); continue; }
    q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 500 * dt;
    g.globalAlpha = Math.min(1, q.v * 2.5); g.fillStyle = q.cor; g.fillRect(q.x - q.t / 2, q.y - q.t / 2, q.t, q.t);
  }
  g.globalAlpha = 1;
}

// ---- controles ----
const bandeja = el('div', { id: 'bandeja', hidden: true, 'aria-label': 'Esferas' });
document.head.append(el('style', {}, `
#bandeja { position: fixed; left: 50%; transform: translateX(-50%); bottom: calc(4px + env(safe-area-inset-bottom)); width: min(calc(100% - 16px), 900px); display: flex; gap: 4px; padding: 1px; background: rgba(38,20,46,.93); border: 2px solid #ffc93c; border-radius: 8px; z-index: 3 }
#bandeja button { flex: 1 1 auto; min-width: 0; min-height: 48px; padding: 1px 3px; display: grid; justify-items: center; align-content: center; gap: 1px; background: transparent; color: #fff3da; border: 3px solid transparent; box-shadow: none; font-size: 16px; line-height: 1.1 }
#bandeja i { width: 18px; height: 18px; border-radius: 50%; box-shadow: inset 4px 4px 0 rgba(255,255,255,.35), 0 0 0 2px #1b0f16; font-style: normal }
#bandeja button[aria-pressed="true"] { background: #5a3a70; border-color: #fff6d0 }
#bandeja button.usada { opacity: .4; cursor: default } #bandeja button.usada i::after { content: "✓"; display: block; color: #fff; font-weight: 900; font-size: 13px; line-height: 18px }
/* celular deitado: o resultado fica à esquerda da homenagem */
@media (orientation: landscape) and (max-height: 500px) { body[data-fase="fim"] #folha { right: calc(50vw - 40vh + 8px); padding-left: 66px } body[data-fase="fim"] #folha > .painel { width: 100% } }
body[data-fase="jogo"] #aviso { left: 29%; top: calc(64px + env(safe-area-inset-top)); max-width: 45vw }
`));
document.body.append(bandeja);

addEventListener('keydown', ev => {
  if (!e || e.fim || !J.jogando || ev.ctrlKey || ev.metaKey || ev.altKey) return;
  const k = ev.key;
  if (k >= '1' && k <= '6') escolhe(e.ordem[+k - 1]);
  else if (k === 'Tab') {
    ev.preventDefault();
    const livres = e.ordem.filter(c => c >= e.vez), i = livres.indexOf(e.sel);
    escolhe(livres[(i + (ev.shiftKey ? -1 : 1) + livres.length) % livres.length] ?? livres[0]);
  } else if (k.startsWith('Arrow')) {
    ev.preventDefault(); e.teclado = true;
    if (k === 'ArrowUp') e.ang = Math.min(64, e.ang + 1); if (k === 'ArrowDown') e.ang = Math.max(-10, e.ang - 1);
    if (k === 'ArrowRight') e.forca = Math.min(1, +(e.forca + .01).toFixed(2)); if (k === 'ArrowLeft') e.forca = Math.max(.25, +(e.forca - .01).toFixed(2));
  } else if (k === ' ') {
    ev.preventDefault();
    if (ev.repeat || e.voo || e.espera > 0 || e.acaba !== null) return;
    if (e.sel === null) J.avisa('Escolha uma esfera primeiro.');
    else { e.teclado = true; lanca(puxadaTeclado()); }
  }
});

pal = criaPalco(document.getElementById('palco'), {
  desenha, passo,
  mao: () => !!e && !e.fim && J?.jogando && !e.voo && e.sel !== null,
  toca(p) {
    if (!e || e.fim || !J.jogando || e.voo || e.espera > 0 || e.puxa || e.acaba !== null) return;
    if (e.sel === null) return J.avisa('Escolha uma esfera na bandeja.');
    e.puxa = { id: p.id, x0: p.x, y0: p.y }; e.teclado = false;
  },
  arrasta(p, ativo) { // o arrasto vale de qualquer lugar da tela
    const q = e?.puxa; if (!q || !ativo || p.id !== q.id) return;
    e.arrasto = puxada(p.x - q.x0, p.y - q.y0);
  },
  solta(p, cancelado) {
    const q = e?.puxa; if (!q || p.id !== q.id) return;
    if (cancelado || !e.arrasto || e.sel === null ) { e.puxa = e.arrasto = null; return; }
    lanca(puxada(p.x - q.x0, p.y - q.y0));
  },
});

addEventListener('mousedown', ev => { if (ev.button === 2 && e?.puxa) e.puxa = e.arrasto = null; }); // desistiu da puxada

// estado para os testes; acel = acelerador de tempo (só teste)
const lab = window.__est = { acel: 1, G, K, PUXA, P0, alvo: () => alvo(e.vez, e.relogio), get e() { return e; } };
adianta();

jogo({
  id: 'estilingue', prova: 3, titulo: 'Estilingue Gigante', maximo: 100, deitado: true,
  como: ['Ponha as 6 esferas na ordem das classes.', 'Toque numa esfera, arraste o dedo (ou o mouse) para trás e solte.', 'No teclado: 1 a 6 ou Tab escolhem, setas ajustam, Espaço solta.', 'Acertar de primeira vale mais. Você tem 3 minutos.'],
  pc: ['Ponha as 6 esferas na ordem das classes.', 'Clique numa esfera (ou teclas 1 a 6). Segure o botão esquerdo, puxe para trás e solte.', 'Só no teclado: setas ajustam a força e o ângulo, Espaço solta.', 'Botão direito cancela a puxada. Você tem 3 minutos.'],
  comeca,
});
