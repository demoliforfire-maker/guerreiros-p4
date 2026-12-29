// Arrumando a mochila (prova 6): arrastar (ou tocar, ou teclado) os itens para as partes da mochila.
import { jogo, calmo, meuVisual } from '../../comum/moldura.js';
import { criaPalco, sprite, anima, boneco } from '../../comum/palco.js';
import { personagem, CLUBE } from '../../comum/personagem.js';
import { pinta, peca, cenario, acabamento, lampiao, placa, escreve, mede, ret, poli, linha, luz, W, H } from '../../comum/pintura.js';
import { sorteia } from '../../comum/perguntas.js';
import { som, preparaSons } from '../../comum/som.js';
import { ICONES } from './icones.js';
preparaSons('bate');

// z: onde vale guardar. por: a explicação quando erra o lugar que o caderno manda.
// usual + dica: costume de acampamento, que o caderno não cobra: vale em qualquer parte da mochila e só aparece como dica.
const TODAS = ['cima', 'costas', 'baixo'];
const CADERNO = [
  { id: 'roupas', nome: 'Roupas', peso: 2, usual: ['baixo', 'costas'], dica: 'roupas costumam ir no meio ou embaixo.' },
  { id: 'agasalho', nome: 'Agasalho', peso: 2, usual: ['cima', 'baixo'], dica: 'agasalho costuma ir em cima ou embaixo.' },
  { id: 'meias', nome: 'Meias e íntimas', peso: 1, usual: ['baixo', 'costas'], dica: 'meias e íntimas costumam ir no fundo ou no meio.' },
  { id: 'calcado', nome: 'Calçado', peso: 3, usual: ['baixo', 'costas'], dica: 'calçado pesa e suja: costuma ir embaixo.' },
  { id: 'agua', nome: 'Água', z: ['costas', 'cima'], peso: 4, por: 'Caderno: deixe à mão o que usa muito. Água não vai no fundo.' },
  { id: 'lanterna', nome: 'Lanterna', z: ['cima'], peso: 1, por: 'Caderno: deixe à mão o que usa muito. Lanterna vai em cima.' },
  { id: 'higiene', nome: 'Higiene', peso: 2, usual: ['cima', 'baixo'], dica: 'separe a higiene dos alimentos.' },
  { id: 'capa', nome: 'Capa de chuva', z: ['cima'], peso: 1, por: 'Caderno: deixe à mão. A chuva não espera: capa em cima.' },
  { id: 'saco', nome: 'Saco de dormir', peso: 3, usual: ['baixo'], dica: 'saco de dormir costuma ir embaixo.' },
  { id: 'kit', nome: 'Primeiros socorros', peso: 2, usual: ['cima'], dica: 'o kit costuma ir em cima, fácil de pegar.' },
  { id: 'pessoais', nome: 'Itens pessoais', peso: 2, usual: ['costas', 'cima'], dica: 'itens pessoais costumam ir perto das costas ou em cima.' },
].map(i => ({ z: TODAS, ...i }));
const INTRUSOS = [['videogame', 'Videogame'], ['secador', 'Secador'], ['chapinha', 'Chapinha'], ['skate', 'Skate'], ['bola', 'Bola de futebol'], ['som', 'Caixa de som']];
const ZONAS = [['cima', 'EM CIMA: usa muito', '#2f6a50'], ['costas', 'COSTAS: pesado', '#8a3a24'], ['baixo', 'EMBAIXO', '#3a4a80']];
const TECLAS = { q: ['cima', -1], w: ['cima', 1], a: ['costas', -1], s: ['costas', 1], z: ['baixo', -1], x: ['baixo', 1], c: ['casa', 1] };

let J = null, itens = [], fila = [], vagas = [], guardados = [], casa = [], voos = [], sel = null, mao = null, toque = null, fim = null, t = 0, tempo = 0, inclina = 0, alvoIncl = 0, treme = [];
const cv = document.getElementById('palco');

// ---- desenhos prontos ----
const icone = id => sprite('i:' + id, () => pinta(() => peca(x => ICONES[id](x, 21, 19), { s: 1 }), 42, 38));
const fundo = sprite('fundo', () => pinta(() => {
  cenario({ horizonte: 88, sol: [235, 52], trilha: false });
  peca(x => { // lona no chão
    poli(x, '#3e6a80', [[10, 108], [390, 108], [400, 226], [0, 226]]);
    for (let a = 30; a < 390; a += 30) linha(x, '#35596e', [[a, 108], [200 + (a - 200) * 1.12, 226]], 1.5);
    for (let y = 126; y < 222; y += 24) linha(x, '#4a7a90', [[6, y], [394, y]], 1);
  }, { alfa: .95 });
  lampiao(20, 206, 40); lampiao(372, 206, 40);
  acabamento({ poeira: 50 });
}));
const BW = 140, BH = 170; // mochila em corte, em pixel de arte
const sacola = sprite('sacola', () => pinta(() => peca(x => {
  for (const k of [6, BW - 6]) linha(x, '#2c4a2a', [[k + (k < 70 ? 6 : -6), 30], [k, 60], [k, 130], [k + (k < 70 ? 8 : -8), 152]], 9);
  linha(x, '#2c4a2a', [[52, 16], [58, 5], [82, 5], [88, 16]], 6);
  const r = (cor, a, b, w, h, c) => { x.fillStyle = cor; x.beginPath(); x.roundRect(a, b, w, h, c); x.fill(); };
  r('#4f7a3a', 8, 12, 124, 155, [34, 34, 16, 16]); r('#c9b07a', 16, 20, 108, 139, [26, 26, 10, 10]);
  ret(x, '#e0602f', 16, 63, 108, 3); ret(x, '#e0602f', 16, 111, 108, 3);
  for (let b = 30; b < 156; b += 7) ret(x, '#b89d68', 69, b, 2, 3); // meio: lado esquerdo e direito
}, { s: 1 }), BW, BH));
const vestida = sprite('vestida', () => pinta(() => peca(x => {
  const r = (cor, a, b, w, h, c) => { x.fillStyle = cor; x.beginPath(); x.roundRect(a, b, w, h, c); x.fill(); };
  r('#4f7a3a', 4, 6, 22, 30, [10, 10, 5, 5]); r('#3e6530', 7, 21, 16, 12, 3); ret(x, '#e0602f', 7, 24, 16, 2); ret(x, '#f2b51d', 13, 23, 4, 4);
  r('#2f8a78', 2, 1, 26, 8, 4); for (const a of [8, 20]) ret(x, '#f2b51d', a, 1, 2, 8); ret(x, '#6f9c4e', 7, 11, 3, 8);
}, { s: 1 }), 30, 40));
const placaDe = (txt, t, o = {}) => sprite(`p:${txt}:${t}:${o.fundo}`, () => { const w = Math.ceil(mede0(txt, t)) + 36, h = t + 26; return pinta(() => { placa(0, 0, w - 8, h - 10, { borda: '#fff0c2', esp: 3, ...o }); escreve(txt, (w - 8) / 2, (h - 8) / 2, { t }); }, w, h); });
const mede0 = (txt, t) => { let n; pinta(() => { n = mede(txt, t); }, 4, 4); return n; };
// cartão da bandeja: ícone e nome (até 2 linhas)
const cartao = (it, w, h) => sprite(`c:${it.id}:${w}:${h}`, () => pinta(() => {
  placa(0, 0, w - 8, h - 10, { fundo: '#fff3da', borda: '#b9780c' });
  const linhas = [];
  for (const p of it.nome.split(' ')) { const u = linhas.length && linhas.at(-1) + ' ' + p; if (u && mede(u, 38) <= w - 26) linhas[linhas.length - 1] = u; else linhas.push(p); }
  linhas.forEach((l, i) => escreve(l, (w - 8) / 2, h - 42 - (linhas.length - 1 - i) * 40, { t: Math.min(38, 38 * (w - 22) / mede(l, 38)), cor: '#2a1430', sombra: false }));
}, w, h));

// ---- arrumação da tela (recalculada a cada quadro: o celular pode virar) ----
const comTeclado = !matchMedia('(pointer: coarse)').matches;
function telas(v) {
  const em = v.h > v.w, topo = v.y + 74 / v.k, cx = v.x + v.w / 2;
  let bolsa, caixa, cartoes = [];
  if (em) {
    const h = 260, w = Math.min(214, (v.w - 30) / 4), ty = v.y + v.h - h - 22;
    for (let i = 0; i < 4; i++) cartoes.push({ x: cx - w * 2 - 9 + i * (w + 6), y: ty, w, h });
    caixa = { x: cx - 300, y: ty - 150, w: 600, h: 128 };
    const alto = caixa.y - topo - 92, lw = Math.min(v.w - 60, alto * BW / BH * 1.12, 760), lh = Math.min(alto, lw * BH / BW * 1.3);
    bolsa = { x: cx - lw / 2, y: topo + 74 + (alto - lh) / 2, w: lw, h: lh };
  } else {
    caixa = { x: cx - 280, y: v.y + v.h - (comTeclado ? 164 : 112), w: 560, h: 106 };
    bolsa = { x: cx - 290, y: topo + 44, w: 580, h: caixa.y - topo - 40 };
    const lado = (v.w - bolsa.w) / 2 - 40, w = Math.min(230, lado / 2 - 10), h = Math.min(290, (v.y + v.h - topo - 30) / 2);
    for (let i = 0; i < 8; i++) {
      const dir = i >= 4, j = i % 4, x0 = dir ? bolsa.x + bolsa.w + 24 : bolsa.x - 24 - 2 * w - 10;
      cartoes.push({ x: x0 + (j % 2) * (w + 10), y: topo + 8 + (j >> 1) * (h + 12), w, h });
    }
  }
  const ix = bolsa.x + bolsa.w * 16 / BW, iw = bolsa.w * 108 / BW, iy = k => bolsa.y + bolsa.h * k / BH;
  const zonas = [[20, 63], [66, 111], [114, 159]].map(([a, b]) => ({ x: ix, y: iy(a), w: iw, h: iy(b) - iy(a) }));
  return { em, topo, cx, bolsa, zonas, caixa, cartoes };
}
let T = null;
const dentro = (p, r, m = 0) => r && p.x >= r.x - m && p.x <= r.x + r.w + m && p.y >= r.y - m && p.y <= r.y + r.h + m;
const centro = r => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
function zonaEm(p) {
  const i = T.zonas.findIndex(z => dentro(p, z, 14));
  if (i >= 0) return [ZONAS[i][0], p.x < T.cx ? -1 : 1];
  return dentro(p, T.caixa, 14) ? ['casa', 1] : null;
}
// lugar de cada coisa guardada: fileira dentro da zona, do lado escolhido
function lugar(g) {
  const z = T.zonas[ZONAS.findIndex(q => q[0] === g.zona)], irm = guardados.filter(o => o.zona === g.zona && o.lado === g.lado), n = irm.indexOf(g);
  const meio = z.w / 2 - 8, lw = Math.min(z.h * .66, meio / Math.min(2, Math.max(1, irm.length)) * 1.05), passo = irm.length > 1 ? (meio - lw) / (irm.length - 1) : 0;
  const x = T.cx + g.lado * (irm.length > 1 ? 4 + lw / 2 + n * passo : meio / 2);
  return { x, y: z.y + z.h - lw * .42, w: lw };
}
const balanco = () => { const tot = guardados.reduce((s, g) => s + g.it.peso, 0); return tot ? guardados.reduce((s, g) => s + g.it.peso * g.lado, 0) / tot : 0; };
const nomePeso = b => Math.abs(b) < .18 ? 'ok' : b < 0 ? '⬅ esq.' : 'dir. ➡';

function placar() {
  J.placar({ Itens: `${guardados.length + casa.length}/15`, Peso: nomePeso(balanco()) });
}
function guarda(vaga, zona, lado, de) {
  const it = vagas[vaga]; if (!it || fim) return;
  sel = null;
  const c = centro(T.cartoes[vaga]);
  if (!(zona === 'casa' ? it.fora : it.z?.includes(zona))) {
    it.erros++; som.errado();
    voos.push({ it, de, para: () => c, t: 0, dur: calmo ? .2 : .55, quica: true, vaga }); vagas[vaga] = null;
    J.avisa(it.fora ? `${it.nome}: não faz falta no acampamento. Caderno: evite excesso de peso.` : zona === 'casa' ? `Está na lista do caderno: leve! (${it.nome})` : it.por, 3600, 'ruim');
    return;
  }
  const pts = it.erros === 0 ? 5 : it.erros === 1 ? 2 : 0;
  it.pts = pts; som.bate(); navigator.vibrate?.(20);
  const g = { it, zona, lado, voando: true };
  (zona === 'casa' ? casa : guardados).push(g);
  voos.push({ it, de, para: () => zona === 'casa' ? { x: T.caixa.x + 50 + (casa.indexOf(g)) * ((T.caixa.w - 100) / 3), y: T.caixa.y + T.caixa.h * .62 } : lugar(g), t: 0, dur: calmo ? .1 : .3, g });
  vagas[vaga] = fila.shift() || null;
  const dica = it.usual && !it.usual.includes(zona) ? it.dica : '';
  J.avisa((pts === 5 ? 'Boa! +5' : pts ? 'Isso! +2' : 'Guardado.') + (dica && ` Dica: ${dica}`), dica ? 2800 : 900, 'bom');
  placar();
  if (guardados.length + casa.length === itens.length) acaba();
}
function acaba() {
  const b = Math.abs(balanco()), seg = tempo;
  const lugares = itens.reduce((s, i) => s + i.pts, 0), eq = Math.round(15 * Math.max(0, Math.min(1, (.45 - b) / .3))), rapido = Math.round(10 * Math.max(0, Math.min(1, (180 - seg) / 110)));
  fim = { t: 0, lugares, eq, rapido, dur: calmo ? 1.2 : 4.2 };
  som.certo();
}

function passo(dt) {
  t += dt;
  if (!J?.jogando) return;
  if (!fim) tempo += dt;
  alvoIncl = balanco() * .11; inclina += (alvoIncl - inclina) * Math.min(1, dt * 5);
  for (const f of voos) {
    f.t += dt / f.dur;
    if (f.t >= 1) { if (f.g) f.g.voando = false; else { vagas[f.vaga] = f.it; treme[f.vaga] = .4; } }
  }
  voos = voos.filter(f => f.t < 1);
  treme = treme.map(x => Math.max(0, (x || 0) - dt));
  if (fim) {
    fim.t += dt;
    if (fim.t > fim.dur && !fim.ja) {
      fim.ja = true;
      J.fim(fim.lugares + fim.eq + fim.rapido, { titulo: fim.eq >= 12 ? 'Mochila pronta e equilibrada!' : 'Mochila pronta!', linhas: [['Itens no lugar', `${fim.lugares} de 75`], ['Equilíbrio do peso', `${fim.eq} de 15`], ['Tempo', `${fim.rapido} de 10`]], dica: 'Caderno: distribua o peso, deixe à mão o que usa muito, proteja o que não pode molhar, separe higiene e alimentos, evite o que não precisa.' });
    }
  }
}

function icn(g, id, x, y, w, giro = 0) {
  const s = icone(id), h = w * s.height / s.width;
  g.save(); g.translate(x, y); g.rotate(giro); g.drawImage(s, -w / 2, -h / 2, w, h); g.restore();
}
function mochilaDesenho(g) {
  const b = T.bolsa;
  g.save(); g.translate(T.cx, b.y + b.h); g.rotate(inclina); g.translate(-T.cx, -b.y - b.h);
  g.drawImage(sacola, b.x, b.y, b.w, b.h);
  for (const q of guardados) if (!q.voando) { const l = lugar(q); icn(g, q.it.id, l.x, l.y, l.w); }
  ZONAS.forEach(([, nome, cor], i) => { const p = placaDe(nome, 38, { fundo: cor }), z = T.zonas[i]; g.drawImage(p, T.cx - p.width / 2, z.y - 6); });
  g.restore();
}
function acende(g, z) {
  if (!z) return;
  const [nome, lado] = z, r = nome === 'casa' ? T.caixa : T.zonas[ZONAS.findIndex(q => q[0] === nome)];
  g.save(); g.fillStyle = 'rgba(255,230,120,.38)'; g.strokeStyle = '#fff6d0'; g.lineWidth = 7; g.setLineDash([18, 12]); g.lineDashOffset = calmo ? 0 : -t * 40;
  const x = nome === 'casa' ? r.x : lado < 0 ? r.x : T.cx, w = nome === 'casa' ? r.w : r.w / 2;
  g.fillRect(x, r.y, w, r.h); g.strokeRect(x, r.y, w, r.h); g.restore();
}
function cena(g, v) { // fim: o boneco veste a mochila e sai caminhando, com a turma olhando
  const chao = v.y + v.h * .8, esc = Math.min(v.h > v.w ? 4.6 : 4, v.w / 260), eu = meuVisual(), anda = Math.max(0, fim.t - (calmo ? 0 : .9));
  const em = v.h > v.w, alto = chao - v.h * .14;
  // a homenagem nunca fica no caminho: em pé, embaixo dele (faixa livre do resultado); deitado, atrás da largada
  const turma = [[CLUBE.cachos, em ? -.36 : .12, 'frente'], [CLUBE.liso, .38, 'frente'], [CLUBE.convidada, em ? 0 : -.4, 'festa', em ? v.y + v.h - 10 / v.k : alto]];
  for (const [vis, x, pose, y = alto] of turma) boneco(g, sprite(`t:${vis.corte}`, () => personagem({ ...vis, classe: '#2f9950' }, pose)), v.x + v.w * (.5 + x), y, { esc: esc * .72 });
  const x = v.x + v.w * .3 + (calmo ? v.w * .15 : anda * v.w * .13);
  g.fillStyle = 'rgba(25,8,40,.38)'; g.beginPath(); g.ellipse(x, chao, 30 * esc, 5 * esc, 0, 0, 7); g.fill();
  g.drawImage(vestida, x - 31 * esc, chao - 52 * esc, 27 * esc, 36 * esc);
  const s = anda && !calmo ? anima('anda:' + eu.chave, 8, fim.t * 1.1, u => personagem(eu, 'correr', { t: u })) : sprite('eu:' + eu.chave, () => personagem(eu, 'frente'));
  boneco(g, s, x, chao, { esc, sombra: false });
  const p = placaDe('Pé na trilha!', 52, { fundo: '#2f6a50' }); g.drawImage(p, T.cx - p.width / 2, v.y + v.h * .2);
}

function desenha(g, v) {
  T = telas(v);
  const e = Math.max(v.w / fundo.width, v.h / fundo.height);
  g.drawImage(fundo, v.x + (v.w - fundo.width * e) / 2, v.y + (v.h - fundo.height * e) / 2, fundo.width * e, fundo.height * e);
  if (!J) { T.bolsa && g.drawImage(sacola, T.bolsa.x, T.bolsa.y, T.bolsa.w, T.bolsa.h); return; }
  if (fim && fim.t > (calmo ? 0 : .5)) return cena(g, v);
  const zAlvo = mao?.arrasta ? zonaEm(mao) : null;
  // medidor de equilíbrio
  const mw = Math.min(520, v.w - 120), my = T.topo + 6, b = balanco();
  g.fillStyle = 'rgba(38,20,46,.93)'; g.fillRect(T.cx - mw / 2, my, mw, 40);
  g.fillStyle = '#2f9950'; g.fillRect(T.cx - mw * .09, my + 6, mw * .18, 28);
  g.fillStyle = Math.abs(b) < .18 ? '#c8ffd0' : '#ffc93c'; g.fillRect(T.cx + Math.max(-.5, Math.min(.5, b)) * (mw - 24) - 8, my - 6, 16, 52);
  mochilaDesenho(g); acende(g, zAlvo);
  // deixar em casa
  const c = T.caixa;
  g.fillStyle = 'rgba(38,20,46,.9)'; g.fillRect(c.x, c.y, c.w, c.h); g.strokeStyle = '#ffc93c'; g.lineWidth = 5; g.strokeRect(c.x, c.y, c.w, c.h);
  const rot = placaDe('DEIXAR EM CASA', 38, { fundo: '#5a3a6a' }); g.drawImage(rot, T.cx - rot.width / 2, c.y - 14);
  for (const q of casa) if (!q.voando) icn(g, q.it.id, c.x + 50 + casa.indexOf(q) * ((c.w - 100) / 3), c.y + c.h * .66, 90);
  if (zAlvo?.[0] === 'casa') acende(g, zAlvo);
  // bandeja
  T.cartoes.forEach((r, i) => {
    const it = vagas[i]; if (!it) return;
    const dx = treme[i] ? Math.sin(treme[i] * 45) * 9 : 0, dy = sel === i ? -14 : 0, some = mao?.arrasta && mao.vaga === i;
    g.drawImage(cartao(it, Math.round(r.w), Math.round(r.h)), r.x + dx, r.y + dy);
    g.globalAlpha = some ? .25 : 1; icn(g, it.id, r.x + dx + r.w / 2 - 4, r.y + dy + (r.h - 80) / 2, Math.min(r.w * .86, (r.h - 90) * 1.1)); g.globalAlpha = 1;
    if (sel === i && !some) { g.strokeStyle = '#35c2ff'; g.lineWidth = 9; g.strokeRect(r.x - 3, r.y + dy - 3, r.w, r.h - 4); }
    if (comTeclado) { const n = placaDe(String(i + 1), 26); g.drawImage(n, r.x - 6, r.y - 6 + dy); }
  });
  for (const f of voos) {
    const a = f.de, z = f.para(), k = Math.min(1, f.t), s = k * k * (3 - 2 * k), arco = Math.sin(k * Math.PI) * (f.quica ? 170 : 90) + (f.quica && k > .75 ? Math.abs(Math.sin(k * 12)) * 20 : 0);
    icn(g, f.it.id, a.x + (z.x - a.x) * s, a.y + (z.y - a.y) * s - arco, 190 + ((z.w || 150) - 190) * s, f.quica ? Math.sin(k * 9) * .3 : 0);
  }
  if (mao?.arrasta) { luz0(g, mao.x, mao.y); icn(g, vagas[mao.vaga].id, mao.x, mao.y, 200); }
  else if (sel !== null && vagas[sel]) { const p = placaDe('Agora toque no lugar', 38); g.drawImage(p, T.cx - p.width / 2, T.em ? T.caixa.y - 76 : T.topo + 56); }
  if (comTeclado) { const p = placaDe('Teclas: número do item, depois Q W (em cima), A S (costas), Z X (embaixo), C (casa)', 24); g.drawImage(p, T.cx - p.width / 2, v.y + v.h - 48); }
}
const luz0 = (g, x, y) => { g.fillStyle = 'rgba(255,230,140,.3)'; g.beginPath(); g.arc(x, y, 110, 0, 7); g.fill(); };

// ---- toque, mouse e teclado ----
const acima = (p, dedo) => ({ x: p.x, y: p.y - (dedo ? 100 / V.k : 0) }); // no mouse, o item fica embaixo do cursor
const palco = criaPalco(cv, {
  larg: 900, alt: 900, passo, desenha,
  mao: p => !!J?.jogando && !fim && (!!mao || !!T?.cartoes.some((r, i) => vagas[i] && dentro(p, r)) || (sel !== null && !!zonaEm(p))),
  toca(p, e) {
    if (!J?.jogando || fim || toque) return;
    const i = T.cartoes.findIndex((r, i) => vagas[i] && dentro(p, r));
    toque = { id: p.id, x0: p.x, y0: p.y, vaga: i, dedo: e.pointerType !== 'mouse' };
    if (i >= 0) { som.clique(); mao = { vaga: i, arrasta: false }; }
  },
  arrasta(p, ativo) {
    if (!ativo || toque?.id !== p.id || !mao) return;
    if (mao.arrasta || Math.hypot(p.x - toque.x0, p.y - toque.y0) > 16 / V.k) Object.assign(mao, acima(p, toque.dedo), { arrasta: true });
  },
  solta(p, cancelado) {
    if (toque?.id !== p.id) return;
    const tq = toque, m = mao; toque = mao = null;
    if (cancelado || !J.jogando || fim) return;
    if (m?.arrasta) {
      const pos = acima(p, tq.dedo), z = zonaEm(pos);
      if (z) guarda(m.vaga, z[0], z[1], pos);
    } else if (tq.vaga >= 0) sel = sel === tq.vaga ? null : tq.vaga;
    else if (sel !== null) { const z = zonaEm(p); if (z) guarda(sel, z[0], z[1], centro(T.cartoes[sel])); }
  },
});
const V = palco.v;
addEventListener('keydown', e => {
  if (!J?.jogando || fim || mao || !T || e.ctrlKey || e.metaKey || e.altKey) return;
  const n = +e.key - 1, k = TECLAS[e.key.toLowerCase()];
  if (n >= 0 && n < T.cartoes.length && vagas[n]) { sel = n; som.clique(); J.avisa(`${vagas[n].nome}: escolha o lugar.`, 1500); }
  else if (k && sel !== null) guarda(sel, k[0], k[1], centro(T.cartoes[sel]));
  else if (e.key === 'Escape') sel = null;
});
// o celular virou: o que estava na bandeja continua nela
function cabeVagas(n) {
  if (vagas.length === n) return;
  const tem = vagas.filter(Boolean);
  vagas = Array.from({ length: n }, (_, i) => tem[i] || null);
  fila.unshift(...tem.slice(n));
  vagas = vagas.map(v => v || fila.shift() || null);
  sel = mao = toque = null;
}
addEventListener('resize', () => requestAnimationFrame(() => { if (J?.jogando) { voos.forEach(f => { if (f.quica) { vagas[f.vaga] = f.it; f.t = 2; } }); voos = voos.filter(f => f.t <= 1); cabeVagas(innerHeight > innerWidth ? 4 : 8); } }));

jogo({
  id: 'mochila', prova: 6, titulo: 'Arrumando a mochila', maximo: 100,
  como: ['Arraste cada item para o lugar certo (ou toque nele e depois no lugar).', 'Nem tudo vai para o acampamento: o que não precisa fica em casa.', 'Divida o peso entre o lado esquerdo e o direito.'],
  pc: ['Arraste cada item com o mouse para o lugar certo (ou clique nele e depois no lugar).', 'Teclado: o número escolhe o item; Q W, A S, Z X escolhem a parte da mochila e C deixa em casa.', 'Nem tudo vai para o acampamento: o que não precisa fica em casa.', 'Divida o peso entre o lado esquerdo e o direito.'],
  comeca(j) {
    J = j; tempo = 0; fim = null; sel = mao = toque = null; voos = []; guardados = []; casa = []; treme = []; inclina = 0;
    itens = sorteia([...CADERNO, ...sorteia(INTRUSOS).slice(0, 4).map(([id, nome]) => ({ id, nome, fora: true, peso: 0 }))]).map(i => ({ ...i, erros: 0, pts: 0 }));
    fila = [...itens]; vagas = []; cabeVagas(innerHeight > innerWidth ? 4 : 8);
    placar();
  },
});
// para os testes: posições na tela (px)
const tela = p => ({ x: (p.x - V.x) * V.k, y: (p.y - V.y) * V.k });
window.__mochila = {
  get vagas() { return vagas.map((it, i) => it && { id: it.id, z: it.fora ? ['casa'] : it.z, ...tela(centro(T.cartoes[i])) }); },
  get guardados() { return guardados.length + casa.length; },
  get voando() { return voos.length; },
  get lado() { return guardados.reduce((s, g) => s + g.it.peso * g.lado, 0) > 0 ? -1 : 1; }, // lado mais leve
  alvo(zona, lado, dedo) { const r = zona === 'casa' ? T.caixa : T.zonas[ZONAS.findIndex(q => q[0] === zona)], c = tela({ x: r.x + r.w * (zona === 'casa' ? .5 : .5 + lado * .25), y: r.y + r.h / 2 }); return { toque: c, solta: { x: c.x, y: c.y + (dedo ? 100 : 24) } }; },
};
