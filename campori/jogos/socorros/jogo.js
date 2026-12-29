// Primeiros socorros (prova 6): os 6 passos do caderno, na ordem, numa cena que muda a cada escolha.
import { jogo, el, calmo, meuVisual } from '../../comum/moldura.js';
import { criaPalco, sprite, anima, boneco } from '../../comum/palco.js';
import { personagem, CLUBE } from '../../comum/personagem.js';
import { pinta, peca, cenario, acabamento, lampiao, placa, escreve, mede, ret, poli, bola, linha } from '../../comum/pintura.js';
import { sorteia } from '../../comum/perguntas.js';
import { som, preparaSons } from '../../comum/som.js';
preparaSons('bate');

const PASSOS = ['Manter a calma', 'Ambiente seguro', 'Pedir ajuda: 192', 'Responde e respira?', 'Sangramento', 'Não mexer'];
// três situações; a ordem e os passos são sempre os do caderno
const CASOS = [
  { id: 'tornozelo', fala: 'Ai, meu tornozelo!', onde: 'torceu o tornozelo na trilha', ferida: [56, 89], mexer: ['Mexer no tornozelo para testar', 'Sem necessidade, não mexa: espere quem sabe cuidar.'] },
  { id: 'joelho', fala: 'Ai, cortei o joelho!', onde: 'cortou o joelho', ferida: [50, 82], mexer: ['Ficar dobrando o joelho machucado', 'Sem necessidade, não mexa: espere quem sabe cuidar.'] },
  { id: 'tontura', fala: 'Que tontura...', onde: 'ficou tonto no sol', ferida: [38, 46], mexer: ['Puxar o colega para ficar em pé', 'Sem necessidade, não mexa: levantar pode fazer cair.'] },
];
const ESCOLHAS = c => [
  { p: 'Seu colega se machucou. O que você faz primeiro?', certo: 'Respirar e manter a calma', erradas: [['Gritar sem parar', 'Gritaria assusta ainda mais. Primeiro, mantenha a calma.'], ['Sair correndo sem pensar', 'Correndo sem pensar você não ajuda. Primeiro, calma.']] },
  { p: 'Calma! E agora, antes de chegar mais perto?', certo: 'Ver se o lugar está seguro', erradas: [['Correr até o colega sem olhar', 'Você também pode se machucar. Olhe em volta antes.'], ['Chamar a turma toda para perto', 'Muita gente em volta atrapalha. Primeiro veja se o lugar é seguro.']] },
  { p: 'O lugar está seguro. Qual é o próximo passo?', certo: 'Pedir ajuda e ligar para o SAMU', erradas: [['Resolver tudo sozinho', 'Você não precisa fazer tudo sozinho: peça ajuda cedo.'], ['Tirar foto e postar', 'Foto não ajuda. Chame um adulto e o serviço de emergência.']] },
  { p: 'A ajuda já foi chamada. O que observar?', certo: 'Se responde e respira', erradas: [['Dar água para beber', 'Antes de tudo, veja se responde e respira.'], ['Sacudir com força', 'Sacudir pode machucar. Chame e observe, sem se colocar em risco.']] },
  { p: 'Responde e respira. O que procurar agora?', certo: 'Procurar sangramento importante', erradas: [['Deixar para olhar mais tarde', 'Sangramento importante precisa ser visto logo.'], ['Amarrar qualquer coisa bem apertada', 'Nada de improviso. Primeiro veja se há sangramento importante.']] },
  { p: 'E enquanto a ajuda não chega?', certo: 'Ficar ao lado, sem mexer no colega', erradas: [[c.mexer[0], c.mexer[1]], ['Carregar nas costas até a barraca', 'Transporte só como o instrutor ensinar. Nunca improvise.']] },
];
const PERIGOS = { galho: 'Tirar o galho', fogueira: 'Apagar a fogueira', lampiao: 'Tirar o lampião caído' };
const ROSTOS = [{ corte: 'curto', pele: '#8a5334', cabelo: '#1c1216' }, { corte: 'cachos', pele: '#a66c46', cabelo: '#2a1c24' }, { corte: 'topete', pele: '#f6c9a0', cabelo: '#8a5a2a' }, { corte: 'franja', pele: '#b87a4c', cabelo: '#2a1c22' }];

let J = null, S = null, T = {};
const cv = document.getElementById('palco');
const painel = el('section', { id: 'acoes', class: 'painel', hidden: true, 'aria-live': 'polite' });
document.body.append(painel, el('style', {}, `
#acoes { position: fixed; left: 50%; transform: translateX(-50%); bottom: calc(10px + env(safe-area-inset-bottom)); width: min(calc(100% - 16px), 940px); max-height: 62dvh; overflow-y: auto; padding: 10px 12px 14px; display: grid; gap: 9px; z-index: 4; text-align: center }
#acoes .pede { font-weight: 800; margin: 0 }
#acoes .linha { display: grid; gap: 9px; grid-template-columns: 1fr }
#acoes button { min-height: 52px; font-size: 17px }
#acoes button.errada:disabled { background: #ffc0b5; color: var(--tinta); opacity: .75 }
#acoes button.tenta { box-shadow: 0 0 0 4px #ff8a3c, 0 4px 0 var(--tinta); animation: tenta 1s ease-in-out infinite }
@keyframes tenta { 50% { box-shadow: 0 0 0 9px #ffd0a0, 0 4px 0 var(--tinta) } }
#acoes .visor { font: 900 30px/1.2 ui-monospace, monospace; background: #2b1a2e; color: #c8ffd0; border-radius: 6px; min-height: 40px; letter-spacing: 8px }
#acoes .teclado { display: grid; grid-template-columns: repeat(3, minmax(64px, 96px)); gap: 7px; justify-content: center }
#acoes .teclado button { min-height: 46px; padding: 2px; font-size: 22px }
#acoes .segura { touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; background: linear-gradient(90deg, #b9eca0 var(--p, 0%), #ffc83d var(--p, 0%)) }
/* o resultado deixa livre a faixa onde está a homenagem */
@media (orientation: portrait) { body[data-fase="fim"] #folha { bottom: 120px } }
@media (orientation: landscape) and (max-height: 500px) { body[data-fase="fim"] #folha { right: calc(50vw - 36vh + 4px); padding-left: 66px } body[data-fase="fim"] #folha > .painel { width: 100% } }
body[data-fase="jogo"] #aviso { top: calc(190px + env(safe-area-inset-top)) }
@media (orientation: landscape) { #acoes .teclado { grid-template-columns: repeat(6, minmax(52px, 80px)) } #acoes .linha { grid-auto-flow: column; grid-auto-columns: 1fr; grid-template-columns: none } body[data-fase="jogo"] #aviso { top: calc(122px + env(safe-area-inset-top)) } }
@media (orientation: landscape) and (max-height: 500px) {
  #acoes { padding: 6px 8px 10px; gap: 5px; max-height: 66dvh } #acoes button { min-height: 46px; font-size: 16px; padding: 4px 8px }
  #acoes .visor { font-size: 22px; min-height: 28px } #acoes .teclado { grid-template-columns: repeat(10, minmax(48px, 68px)) }
  #acoes [data-tecla="*"], #acoes [data-tecla="#"] { display: none } body[data-fase="jogo"] #aviso { top: calc(68px + env(safe-area-inset-top)) } }`));

// ---- desenhos prontos ----
const fundo = sprite('fundo', () => pinta(() => {
  cenario({ horizonte: 96, sol: [236, 50], trilha: true });
  lampiao(22, 190, 46);
  acabamento({ poeira: 45 });
}));
const coisa = (id, w, h, fn) => sprite('c:' + id, () => pinta(() => peca(fn, { s: 1 }), w, h));
const DESENHOS = {
  galho: () => coisa('galho', 66, 30, x => { linha(x, '#5a3420', [[4, 24], [30, 17], [62, 19]], 7); linha(x, '#8d5a34', [[5, 22], [30, 15], [60, 17]], 3); linha(x, '#6d4128', [[22, 19], [14, 6]], 4); linha(x, '#6d4128', [[40, 17], [50, 4]], 4); for (const [a, b] of [[14, 6], [50, 5], [46, 11]]) bola(x, '#5d8a34', a, b, 5, 3); }),
  fogueira: f => coisa('fog' + f, 40, 44, x => {
    linha(x, '#5a3420', [[8, 39], [30, 33]], 5); linha(x, '#6d4128', [[32, 39], [10, 33]], 5);
    for (const [cor, l, h] of [['#d8431f', 9, 26], ['#f58a1f', 7, 20], ['#ffd23f', 4, 13]]) poli(x, cor, [[20 - l, 34], [20 - l * .8, 34 - h * .5], [20 - l * .1 + f * 3 - 3, 34 - h], [20 + l * .5, 34 - h * .55], [20 + l, 34 - h * .6], [20 + l * .85, 34]]);
    for (let i = 0; i < 6; i++) bola(x, i % 2 ? '#8b7a80' : '#6e5e68', 7 + i * 5.2, 40, 3.4, 2.6);
  }),
  lampiao: () => coisa('lamp', 56, 26, x => { linha(x, '#b9a843', [[4, 22], [40, 14]], 5); ret(x, '#3a2418', 37, 6, 15, 13); ret(x, '#ffd76a', 40, 9, 9, 7); ret(x, '#fff4c4', 42, 10, 4, 4); }),
};
const telefone = () => coisa('fone', 16, 26, x => { ret(x, '#2a2230', 1, 1, 14, 24); ret(x, '#7ae0b0', 3, 4, 10, 16); ret(x, '#cf3b32', 7, 8, 2, 8); ret(x, '#cf3b32', 4, 11, 8, 2); });
const texto = (txt, t, o = {}) => sprite(`t:${txt}:${t}:${o.fundo}:${o.cor}`, () => {
  let w; pinta(() => { w = Math.ceil(mede(txt, t)) + 40; }, 4, 4);
  return pinta(() => { placa(0, 0, w - 8, t + 28, { borda: '#b9780c', ...o }); escreve(txt, (w - 8) / 2, (t + 30) / 2, { t, cor: o.cor || '#fff3da', sombra: false }); }, w, t + 40);
});
const fala = (txt, max) => sprite(`f:${txt}:${max}`, () => {
  const t = 40, linhas = []; let w;
  pinta(() => {
    for (const p of txt.split(' ')) { const u = linhas.length && linhas.at(-1) + ' ' + p; if (u && mede(u, t) <= max - 40) linhas[linhas.length - 1] = u; else linhas.push(p); }
    w = Math.ceil(Math.max(...linhas.map(l => mede(l, t)))) + 40;
  }, 4, 4);
  const h = linhas.length * (t + 4) + 24;
  return pinta(() => { placa(0, 0, w - 8, h, { fundo: '#fff3da', borda: '#b9780c' }); linhas.forEach((l, i) => escreve(l, (w - 8) / 2, 13 + t / 2 + i * (t + 4), { t, cor: '#2a1430', sombra: false })); }, w, h + 12);
});
const passoPlaca = (i, w, h, est) => sprite(`pp:${i}:${w}:${h}:${est}`, () => pinta(() => {
  placa(0, 0, w - 8, h - 10, { fundo: est === 'ok' ? '#2f7a48' : 'rgba(38,20,46,.93)', borda: est === 'ok' ? '#c8ffd0' : est === 'agora' ? '#fff6d0' : '#8a7098', esp: est === 'agora' ? 7 : 3 });
  const txt = est === 'ok' ? PASSOS[i] : est === 'agora' ? 'Agora?' : '···';
  escreve(`${i + 1}º`, 36, (h - 8) / 2, { t: 34, cor: '#ffc93c' });
  const lw = w - 86, palavras = txt.split(' '); let linhas = [txt];
  if (mede(txt, 37) > lw && palavras.length > 1) { const m = Math.ceil(palavras.length / 2); linhas = [palavras.slice(0, m).join(' '), palavras.slice(m).join(' ')]; }
  linhas.forEach((l, k) => escreve(l, 62 + lw / 2, (h - 8) / 2 + (k - (linhas.length - 1) / 2) * 38, { t: Math.min(37, 37 * lw / mede(l, 37)) }));
}, w, h));

// ---- a partida ----
function comeca(j) {
  J = j;
  const caso = sorteia(CASOS)[0], vit = sorteia(ROSTOS)[0];
  S = { caso, vit: { ...vit, classe: '#2f9950' }, escolhas: ESCOLHAS(caso), n: 0, tentativas: 0, erros: 0, pontos: 0, t: 0, chega: 0, faz: null, f: 0,
    perigos: sorteia(Object.keys(PERIGOS)).slice(0, 2).map((id, i) => ({ id, lado: i, fora: 0 })), feito: new Set(), balao: caso.fala, tremer: 0 };
  J.placar({ Passo: '1/6', Pontos: 0 });
  cartoes();
}
function mostra(...x) { painel.replaceChildren(...x.filter(Boolean)); painel.hidden = false; painel.scrollTop = 0; }
function cartoes() {
  const e = S.escolhas[S.n]; S.faz = null; S.tentativas = 0;
  const ops = sorteia([[e.certo], ...e.erradas]);
  mostra(el('p', { class: 'pede' }, e.p), el('div', { class: 'linha' }, ops.map(([t, porque], i) => el('button', {
    class: S.n === 5 && porque === S.caso.mexer[1] ? 'tenta' : 'cartao', 'data-certo': porque ? null : 'sim', onclick: ev => escolhe(ev.currentTarget, porque),
  }, t))));
}
function escolhe(botao, porque) {
  if (!J.jogando || S.faz || S.fim) return;
  if (porque) {
    S.tentativas++; S.erros++; S.tremer = .6; som.errado(); botao.disabled = true; botao.classList.remove('tenta'); botao.classList.add('errada');
    return J.avisa(porque, 3200, 'ruim');
  }
  const p = [15, 7, 3][S.tentativas] ?? 3; S.pontos += p; J.placar({ Pontos: S.pontos }); som.certo(); J.avisa(`Isso! +${p}`, 1100, 'bom');
  ACAO[S.n]();
}
function proximo() {
  S.faz = null; S.n++; S.feito.add(S.n); som.bate();
  if (S.n < 6) { J.placar({ Passo: `${S.n + 1}/6` }); return cartoes(); }
  S.fim = 0; painel.hidden = true;
}
const espera = (ms, fn) => { const s = S; setTimeout(() => { if (S === s && J.jogando) fn(); }, calmo ? ms / 3 : ms); };

// o que cada passo certo pede para fazer na cena
const ACAO = [
  () => { S.faz = { tipo: 'respira', t: 0 }; S.balao = null; mostra(el('p', { class: 'pede' }, 'Respire junto: puxe o ar quando o círculo cresce e solte quando ele encolhe.')); },
  () => {
    S.faz = { tipo: 'perigos' };
    mostra(el('p', { class: 'pede' }, 'Toque nos 2 perigos da cena para deixar o lugar seguro.'), el('div', { class: 'linha' }, S.perigos.map((q, i) => el('button', { 'data-perigo': q.id, onclick: () => tira(i) }, PERIGOS[q.id]))));
  },
  () => {
    S.faz = { tipo: 'disca', num: '' };
    const visor = el('p', { class: 'visor', role: 'status' }, ' ');
    const disca = d => {
      if (S.faz?.tipo !== 'disca' || S.faz.num.length >= 3) return;
      if (d !== '192'[S.faz.num.length]) { som.errado(); S.faz.num = ''; visor.textContent = ' '; return J.avisa('O SAMU é 192. Tente de novo.', 1800, 'ruim'); }
      S.faz.num += d; visor.textContent = S.faz.num; som.clique();
      if (S.faz.num === '192') espera(500, () => { som.certo(); S.balao = 'SAMU chamado! Um adulto está vindo.'; mostra(el('p', { class: 'pede' }, 'Ligação feita: diga onde vocês estão e o que aconteceu.')); espera(1800, () => { S.balao = null; proximo(); }); });
    };
    S.faz.disca = disca;
    mostra(el('p', { class: 'pede' }, 'Ligue para o SAMU: disque o número.'), visor, el('div', { class: 'teclado' }, [1, 2, 3, 4, 5, 6, 7, 8, 9, '*', 0, '#'].map(d => el('button', { 'data-tecla': d, onclick: () => disca(String(d)) }, String(d)))));
  },
  () => {
    S.faz = { tipo: 'ver', feitos: 0 };
    const faz = (b, fala) => { b.disabled = true; S.balao = fala; som.clique(); if (++S.faz.feitos === 2) espera(1900, () => { S.balao = null; proximo(); }); };
    mostra(el('p', { class: 'pede' }, 'Sem se colocar em risco, faça as duas coisas:'), el('div', { class: 'linha' },
      el('button', { 'data-ver': 1, onclick: e => faz(e.currentTarget, 'Sim, estou ouvindo...') }, 'Perguntar: "Você me ouve?"'),
      el('button', { 'data-ver': 2, onclick: e => { S.faz.peito = 1; faz(e.currentTarget, 'O peito sobe e desce: está respirando.'); } }, 'Olhar se o peito se mexe')));
  },
  () => {
    const corte = S.caso.id === 'joelho';
    S.faz = { tipo: 'segura', p: 0, apertado: false };
    const b = el('button', { class: 'principal segura', id: 'segura' }, 'Segure para olhar com cuidado');
    const liga = v => e => { if (S.faz?.tipo === 'segura') S.faz.apertado = v; if (v) { try { b.setPointerCapture(e.pointerId); } catch {} } };
    b.onpointerdown = liga(true); b.onpointerup = b.onpointercancel = b.onblur = liga(false);
    b.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); S.faz.apertado = true; } }; b.onkeyup = liga(false);
    b.oncontextmenu = e => e.preventDefault();
    S.faz.botao = b;
    mostra(el('p', { class: 'pede' }, corte ? 'Há sangramento no joelho. Olhe com cuidado, sem improvisar, e avise quem chegar.' : 'Olhe o colega com cuidado, sem mexer.'), b);
    b.focus({ preventScroll: true });
  },
  () => { S.faz = { tipo: 'espera', t: 0 }; S.balao = 'Estou aqui com você.'; mostra(el('p', { class: 'pede' }, 'Muito bem: ninguém mexe sem necessidade. A ajuda está chegando.')); },
];
function tira(i) {
  const q = S.perigos[i]; if (S.faz?.tipo !== 'perigos' || q.fora) return;
  q.fora = .001; som.bate(); painel.querySelector(`[data-perigo="${q.id}"]`).disabled = true;
  if (S.perigos.every(x => x.fora)) espera(900, proximo);
}
function termina() {
  const bonus = S.erros ? 0 : 10;
  J.fim(S.pontos + bonus, { titulo: S.erros ? 'Atendimento feito!' : 'Atendimento sem nenhum erro!', linhas: [['Passos', `${S.pontos} de 90`], ['Sem nenhum erro', `${bonus} de 10`]], extra: el('ol', { class: 'como' }, PASSOS.map(x => el('li', {}, x))), dica: 'Isto é treino. Numa emergência de verdade, chame um adulto e ligue 192.' });
}

function passo(dt) {
  if (!J?.jogando || !S) return;
  S.t += dt; S.chega = Math.min(1, S.chega + dt / (calmo ? .2 : 1.4)); S.tremer = Math.max(0, S.tremer - dt);
  for (const q of S.perigos) if (q.fora) q.fora = Math.min(1, q.fora + dt * 1.6);
  const f = S.faz;
  if (f?.tipo === 'respira') { f.t += dt; const dur = calmo ? 3 : 10; if (f.t >= dur) proximo(); }
  if (f?.tipo === 'segura') {
    f.p = Math.max(0, Math.min(1, f.p + (f.apertado ? dt / 2.4 : -dt / 3)));
    f.botao.style.setProperty('--p', f.p * 100 + '%');
    if (f.p >= 1) { J.avisa(S.caso.id === 'joelho' ? 'Sangramento visto. Avise quem chegar.' : 'Nenhum sangramento importante.', 1800, 'bom'); S.faz = { tipo: 'pronto' }; mostra(el('p', { class: 'pede' }, 'Pronto.')); espera(1200, proximo); }
  }
  if (f?.tipo === 'espera') { f.t += dt; if (f.t > (calmo ? 1.2 : 3)) proximo(); }
  if (S.fim !== undefined) { S.fim += dt; if (S.fim > (calmo ? .4 : 1.6) && !S.ja) { S.ja = true; termina(); } }
}

// ---- cena ----
function medidas(v) {
  const em = v.h > v.w, topo = v.y + 70 / v.k, cx = v.x + v.w / 2;
  const cols = em ? 3 : 6, pw = Math.floor(Math.min(em ? 300 : 320, (v.w - 24) / cols - 6)), ph = 108;
  const fimTrilha = topo + Math.ceil(6 / cols) * ph;
  const base = painel.hidden ? v.y + v.h * .82 : v.y + v.h - (painel.offsetHeight + 16) / v.k;
  const alto = Math.max(260, base - fimTrilha), chao = base - Math.min(60, alto * .08), esc = Math.max(2, Math.min(5.2, alto * .62 / 96, v.w / 210));
  return { em, topo, cx, cols, pw, ph, fimTrilha, base, chao, esc, alto };
}
function desenha(g, v) {
  const antes = T.chao, m = medidas(v);
  if (antes && !calmo && Math.abs(m.chao - antes) < v.h * .3) { const d = (antes - m.chao) * .85; m.chao += d; m.base += d; }
  T = m;
  const { cx, chao, esc } = T, horizonte = fundo.height * .44, e = Math.max(v.w / fundo.width, v.h / fundo.height);
  // o horizonte fica atrás da cabeça dos personagens
  const h = fundo.height * e, fy = Math.min(v.y, Math.max(v.y + v.h - h, chao - 70 * esc - horizonte * e));
  g.drawImage(fundo, v.x + (v.w - fundo.width * e) / 2, fy, fundo.width * e, h);
  if (!S) return;
  const t = S.t, vx = cx - 33 * esc, f = S.faz;
  // plateia: fica atrás, dos lados, sem nada por cima
  const atras = chao - 62 * esc, longe = Math.min(v.w * .4, 130 * esc);
  const faixa = m.em && S.ja; // celular em pé com o resultado aberto: a homenagem desce para a faixa livre
  [[CLUBE.liso, -1], [CLUBE.convidada, 1]].forEach(([vis, lado]) => {
    const embaixo = faixa && vis === CLUBE.convidada;
    boneco(g, sprite('pl:' + vis.corte, () => personagem({ ...vis, classe: '#cf3b32' }, 'frente')), embaixo ? cx : cx + lado * longe, embaixo ? v.y + v.h - 10 / v.k : atras, { esc: esc * .55 });
  });
  // vítima
  const tonto = S.caso.id === 'tontura' && S.n < 6 && !calmo ? Math.sin(t * 2) * .025 : 0, treme = S.tremer ? Math.sin(t * 45) * 6 : 0;
  const respira = f?.peito && !calmo ? Math.round(Math.sin(t * 3) * 1.5) : 0;
  boneco(g, sprite('vit:' + S.vit.corte, () => personagem(S.vit, 'sentado')), vx + treme, chao - respira * esc, { esc, giro: tonto });
  // onde dói
  const [fa, fb] = S.caso.ferida, px = vx + (fa - 40) * esc, py = chao - (92 - fb) * esc;
  if (S.caso.id === 'tontura') { g.fillStyle = '#ffe070'; for (let i = 0; i < 3; i++) { const a = (calmo ? 0 : t * 3) + i * 2.1; g.fillRect(vx - 6 * esc + Math.cos(a) * 16 * esc - 6, chao - 72 * esc + Math.sin(a) * 4 * esc - 6, 12, 12); } }
  else {
    if (S.caso.id === 'joelho') { g.fillStyle = '#c0564a'; g.fillRect(px - 2 * esc, py - esc, 4 * esc, 2 * esc); }
    g.strokeStyle = '#ff5a3c'; g.lineWidth = 6; g.setLineDash([14, 10]); g.lineDashOffset = calmo ? 0 : -t * 30; g.beginPath(); g.arc(px, py, 8 * esc, 0, 7); g.stroke(); g.setLineDash([]);
  }
  // quem socorre chega andando e ajoelha
  const eu = meuVisual(), k = S.chega, ex = cx + 30 * esc + (1 - k) * v.w * .5;
  const eus = k < 1 ? anima('vem:' + eu.chave, 8, t * 1.5, u => personagem(eu, 'correr', { t: u })) : sprite('aj:' + eu.chave, () => personagem(eu, 'ajoelhar'));
  boneco(g, eus, ex, chao, { esc, espelho: true });
  // perigos (passo 2)
  S.perigos.forEach((q, i) => {
    if (q.fora >= 1) return;
    const s = DESENHOS[q.id](calmo ? 0 : (t * 8 | 0) % 3), r = lugarPerigo(i, s);
    g.globalAlpha = 1 - q.fora; g.drawImage(s, r.x + (i ? 1 : -1) * q.fora * 260, r.y - q.fora * 80, r.w, r.h); g.globalAlpha = 1;
    if (f?.tipo === 'perigos' && !q.fora) { g.strokeStyle = '#fff6d0'; g.lineWidth = 7; g.setLineDash([18, 12]); g.lineDashOffset = -t * 40; g.strokeRect(r.x - 8, r.y - 8, r.w + 16, r.h + 16); g.setLineDash([]); }
  });
  if (S.n > 1) selo(g, cx, T.fimTrilha + 34, 'Lugar seguro ✓');
  if (S.n > 2 || (f?.tipo === 'disca' && f.num === '192')) { const s = telefone(); g.drawImage(s, ex - 22 * esc, chao - 34 * esc, s.width * esc * .7, s.height * esc * .7); }
  if (f?.tipo === 'segura' || f?.tipo === 'pronto') {
    const p = f.tipo === 'pronto' ? 1 : f.p;
    g.strokeStyle = '#2a1430'; g.lineWidth = 22; g.beginPath(); g.arc(px, py, 12 * esc, 0, 7); g.stroke();
    g.strokeStyle = '#7ae07a'; g.lineWidth = 14; g.beginPath(); g.arc(px, py, 12 * esc, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); g.stroke();
  }
  if (f?.tipo === 'respira') {
    const dur = calmo ? 3 : 10, ciclo = (f.t / (dur / 2)) % 1, puxa = ciclo < .5, a = puxa ? ciclo * 2 : 2 - ciclo * 2, suave = a * a * (3 - 2 * a);
    const maior = Math.max(110, Math.min(200, T.alto * .24)), r = maior * (.5 + .5 * suave), y = T.fimTrilha + maior + 16;
    g.fillStyle = 'rgba(120,200,255,.35)'; g.beginPath(); g.arc(cx, y, r, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#dff3ff'; g.stroke();
    const p = texto(puxa ? 'Puxe o ar...' : 'Solte o ar...', 52, { fundo: '#2c4a6c' }); g.drawImage(p, cx - p.width / 2, y - 40);
    const n = texto(`${Math.min(2, 1 + (f.t / (dur / 2) | 0))} de 2`, 36); g.drawImage(n, cx - n.width / 2, y + 50);
  }
  if (S.balao && k >= 1) { // entre as duas cabeças da plateia, quebrando a linha em vez de encolher
    const ini = Math.max(v.x + 8, cx - longe + 15 * esc), fim = cx + longe - 15 * esc, p = fala(S.balao, Math.floor(fim - ini)), w = Math.min(p.width, fim - ini), hb = p.height * w / p.width;
    g.drawImage(p, Math.max(ini, Math.min(fim - w, vx - w / 2)), Math.max(T.fimTrilha, chao - 78 * esc - hb), w, hb); // nunca por baixo da trilha
  }
  // trilha dos 6 passos
  for (let i = 0; i < 6; i++) {
    const col = i % T.cols, lin = i / T.cols | 0, x = cx - (T.cols * (T.pw + 6)) / 2 + col * (T.pw + 6);
    g.drawImage(passoPlaca(i, T.pw, T.ph, i < S.n ? 'ok' : i === S.n ? 'agora' : ''), x, T.topo + lin * T.ph);
  }
}
const selo = (g, x, y, txt) => { const p = texto(txt, 34, { fundo: '#2f9950', borda: '#d8ffd8' }); g.drawImage(p, x - p.width / 2, y - p.height / 2); };
function lugarPerigo(i, s) {
  const e = T.esc * .75, w = s.width * e, h = s.height * e;
  return { x: T.cx + (i ? 1 : -1) * Math.min(V.w / 2 - w / 2 - 20, 80 * T.esc) - w / 2, y: T.chao - h + 12, w, h };
}

const palco = criaPalco(cv, {
  larg: 900, alt: 900, passo, desenha,
  toca(p) {
    if (!J?.jogando || S?.faz?.tipo !== 'perigos') return;
    S.perigos.forEach((q, i) => { const r = lugarPerigo(i, DESENHOS[q.id](0)), m = 30; if (p.x > r.x - m && p.x < r.x + r.w + m && p.y > r.y - m && p.y < r.y + r.h + m) tira(i); });
  },
});
const V = palco.v;
addEventListener('keydown', e => {
  if (!J?.jogando || !S || e.ctrlKey || e.metaKey || e.altKey) return;
  if (S.faz?.tipo === 'disca') { if (/^\d$/.test(e.key)) S.faz.disca(e.key); return; }
  if (S.faz?.tipo === 'perigos') { if (e.key === '1' || e.key === '2') tira(+e.key - 1); return; }
  const b = !S.faz && painel.querySelectorAll('.linha button')[+e.key - 1];
  if (b && !b.disabled) b.click();
});

jogo({
  id: 'socorros', prova: 6, titulo: 'Primeiros socorros', maximo: 100,
  como: ['Um colega se machucou. Escolha o que fazer, um passo de cada vez, na ordem do caderno.', 'Acertar de primeira vale mais.', 'É treino: não substitui um curso de primeiros socorros.'],
  pc: ['Um colega se machucou. Escolha o que fazer, um passo de cada vez, na ordem do caderno.', 'Clique ou use as teclas 1, 2 e 3. Para segurar, mantenha o clique ou o Espaço.', 'Acertar de primeira vale mais.', 'É treino: não substitui um curso de primeiros socorros.'],
  comeca,
});
// o painel some junto com a partida
new MutationObserver(() => { if (document.body.dataset.fase !== 'jogo') painel.hidden = true; }).observe(document.body, { attributes: true, attributeFilter: ['data-fase'] });
// para os testes
window.__socorros = {
  get n() { return S?.n ?? 0; }, get tipo() { return S?.faz?.tipo || (S?.fim !== undefined ? 'fim' : 'cartoes'); }, get caso() { return S?.caso.id; },
  perigos: () => S.perigos.map((q, i) => { const r = lugarPerigo(i, DESENHOS[q.id](0)); return { fora: !!q.fora, x: (r.x + r.w / 2 - V.x) * V.k, y: (r.y + r.h / 2 - V.y) * V.k }; }),
};
