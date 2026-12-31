// Porta de entrada dos personagens: personagem(opções, pose, { t, i, um, dy, capacete }) devolve um canvas de 80x112 com os pés a 4 px da base.
// Poses: frente, festa, lado, andar, correr, pular, abaixar, rastejar, equilibrar, carregar, puxar, bombear, ajoelhar, sentado, atirar, escalar (de costas).
import { heroi, deCima, MENINAS } from './heroi.js?v=02a47350ad';
export { deCima, MENINAS };
export const LARG = 80, ALT = 96;
export const PELES = ['#f6c9a0', '#c98a5c', '#8a5334'];
// tudo que o jogador escolhe em "Meu personagem". O primeiro de cada lista de rosto é o rosto simples da base.
export const CORTES = {
  Meninos: { curto: 'Curtinho', topete: 'Topete', franja: 'Franja', social: 'De lado', espetado: 'Espetado', raspado: 'Raspado', degrade: 'Degradê', moicano: 'Moicano', cacheado: 'Cacheado', blackpower: 'Black power', trancas: 'Tranças', medio: 'Até o ombro' },
  Meninas: { longo: 'Comprido', liso: 'Liso', ondulado: 'Ondulado', franjao: 'Com franja', cachos: 'Cachos soltos', puffs: 'Coquinhos', chanel: 'Chanel', chanelonda: 'Chanel ondulado', rabo: 'Rabo de cavalo', coque: 'Coque', chiquinhas: 'Maria-chiquinha', tranca: 'Trança de lado' },
};
export const CORES = {
  pele: ['Tom de pele', [['#fad3b4', 'muito claro'], ['#f6c9a0', 'claro'], ['#e0ab7c', 'médio claro'], ['#c98a5c', 'médio'], ['#8a5334', 'escuro'], ['#66391f', 'muito escuro']]],
  cabelo: ['Cor do cabelo', [['#1c1418', 'preto'], ['#3a2418', 'castanho escuro'], ['#6e4528', 'castanho'], ['#a9763e', 'castanho claro'], ['#d8ae60', 'loiro'], ['#a8452a', 'ruivo']]],
  iris: ['Cor dos olhos', [['#120c10', 'pretos'], ['#6b3f22', 'castanhos'], ['#b07a2c', 'cor de mel'], ['#3f8a4e', 'verdes'], ['#3b7fc4', 'azuis'], ['#7d8a96', 'cinzentos']]],
};
export const ROSTO = {
  olho: ['Olhos', { redondo: 'Redondos', grande: 'Grandes', puxado: 'Puxados', calmo: 'Calmos', cilios: 'Com cílios' }],
  sobrancelha: ['Sobrancelha', { nenhuma: 'Discreta', fina: 'Fina', grossa: 'Grossa', brava: 'Brava', erguida: 'Caída' }],
  nariz: ['Nariz', { pequeno: 'Pequeno', redondo: 'Redondo', comprido: 'Comprido', largo: 'Largo' }],
  boca: ['Boca', { pequena: 'Pequena', sorriso: 'Sorriso', dentes: 'Risada', larga: 'Larga', labios: 'Lábios' }],
  rosto: ['Formato do rosto', { oval: 'Oval', redondo: 'Redondo', quadrado: 'Quadrado', fino: 'Fino', triangular: 'Triangular' }],
  queixo: ['Queixo', { normal: 'Normal', curto: 'Curto', comprido: 'Comprido', furinho: 'Com furinho' }],
};
export const CORPO = { altura: ['Altura', { baixa: 'Mais baixo', media: 'Médio', alta: 'Mais alto' }], corpo: ['Peso', { magro: 'Magro', medio: 'Médio', forte: 'Forte', grande: 'Grande' }] };
export const CLUBE = {
  convidada: { corte: 'convidada', pele: '#fad3b4', cabelo: '#6e4528', iris: '#6f9c84', sobr: '#7a5136', labios: '#c2566a' },
  ondulado: { corte: 'ondulado', pele: '#eeb98e', cabelo: '#a9763e' },
  liso: { corte: 'liso', pele: '#d9a072', cabelo: '#3f2618' },
  franja: { corte: 'franja', pele: '#b87a4c', cabelo: '#2a1c22' },
  cachos: { corte: 'cachos', pele: '#a66c46', cabelo: '#2a1c24' },
};
const CHAO = ALT - 4;
// p: dx/dy do tronco, incl = inclinação, pernas [longe, perto] = [joelho, pé], braços [longe, perto] = [cotovelo, pulso, tipo], em 80x96
const passo = (q, a, dobra) => { const j = [q[0] + 11 * Math.sin(a), q[1] + 11 * Math.cos(a)], b = a - dobra; return [j, [j[0] + 14 * Math.sin(b), j[1] + 14 * Math.cos(b)]]; };
const ACOES = {
  correr(t) {
    const f = t * 2 * Math.PI, dy = Math.round(-1.5 + 1.5 * Math.cos(f * 2)), q = [41, 67 + dy], s = Math.sin(f);
    const pe = (a, m) => { const [j, p] = passo([q[0] + m, q[1]], a * .85, a > 0 ? .25 : .5 + (1 + a) * .9); return [j, [p[0], Math.min(CHAO, p[1])]]; };
    const br = (x, a) => [[x - 2 + a * 6, 55 + dy], [x + 5 + a * 11, 56 + dy - Math.max(0, a) * 6], 'punho'];
    return { dy, incl: 4, vento: -3 - 2 * Math.cos(f), pernas: [pe(-s, 3), pe(s, -3)], bracos: [br(49, s), br(32, -s)] };
  },
  pular: () => ({ dy: -2, vento: -2, feliz: true, pernas: [[[53, 71], [51, 83]], [[42, 77], [31, 82]]], bracos: [[[58, 36], [62, 25], 'aberta'], [[22, 39], [18, 28], 'aberta']] }),
  // agachado de verdade: quadril baixo atrás, joelhos à frente, tronco inclinado, mãos prontas
  abaixar(t) {
    const r = Math.sin(t * 2 * Math.PI) > 0 ? 1 : 0;
    return { dx: -5, dy: 13 + r, incl: 8, qx: 34, qy: 81 + r * .5, vento: -1, pernas: [[[52, 79], [47, CHAO]], [[46, 82], [36, CHAO]]], bracos: [[[60, 69 + r], [65, 76 + r], 'solta'], [[33, 70 + r], [44, 78 + r], 'solta']], porCima: true };
  },
  equilibrar(t) {
    const s = Math.sin(t * 2 * Math.PI), dy = Math.round(-.5 - Math.abs(s));
    return { dy, vento: s, pernas: [passo([44, 67 + dy], -s * .3, .12), passo([38, 67 + dy], s * .3, .12)].map(([j, p]) => [j, [p[0], CHAO]]), bracos: [[[60, 45 + s * 3], [70, 41 + s * 4], 'aberta'], [[21, 45 - s * 3], [11, 42 - s * 4], 'aberta']] };
  },
  carregar(t) {
    const p = ACOES.equilibrar(t), dy = p.dy;
    return { ...p, bracos: [[[55, 53 + dy], [66, 52 + dy], 'punho'], [[35, 56 + dy], [58, 57 + dy], 'punho']], porCima: true };
  },
  // puxa o elástico: peso no pé de trás, tronco para trás, mãos juntas no peito
  puxar(t) {
    const f = Math.sin(t * 2 * Math.PI) > 0 ? 1 : 0;
    return { dx: -2 - f, dy: 3, incl: -5, pernas: [[[53, 78], [62, CHAO]], [[33, 80], [28, CHAO]]], bracos: [[[55 - f, 56], [62 - f, 52], 'punho'], [[24 - f, 56], [54 - f, 54], 'punho']], porCima: true };
  },
  // bomba de encher: desce com o peso do corpo e sobe
  bombear(t) {
    const d = Math.round(4 + 4 * Math.sin(t * 2 * Math.PI));
    return { dx: -2, dy: Math.round(d * .7), incl: 5 + d * .4, qx: 38, qy: 67 + d * .7, pernas: [[[50, 78 + d * .2], [47, CHAO]], [[36, 79 + d * .2], [32, CHAO]]], bracos: [[[61, 53 + d], [64, 62 + d], 'punho'], [[40, 58 + d], [60, 63 + d], 'punho']], porCima: true };
  },
  ajoelhar: () => ({ dx: -2, dy: 13, incl: 4, qx: 39, qy: 79, pernas: [[[55, 78], [55, CHAO]], [[38, 89], [24, CHAO]]], bracos: [[[56, 66], [65, 70], 'solta'], [[35, 69], [58, 74], 'solta']], porCima: true }),
  sentado: () => ({ dx: -8, dy: 21, incl: 3, qx: 32, qy: 87, pernas: [[[48, 80], [59, CHAO]], [[46, 88], [62, CHAO]]], bracos: [[[50, 74], [54, 81], 'solta'], [[29, 77], [48, 82], 'solta']], porCima: true }),
};
export function personagem(v = {}, pose = 'frente', extra = {}) {
  return heroi({ pele: PELES[1], cabelo: '#2a1b14', classe: '#2f6fd0', corte: 'curto', ...v }, pose, extra, ACOES);
}
// só a cabeça, para o ranking e as fichas de escolha: canvas de 56x56
export function cabecinha(v) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 56; const g = cv.getContext('2d');
  const desce = { alta: -6, baixa: 6 }[v?.altura] || 0;
  try { g.drawImage(personagem(v, 'frente', { t: 0 }), -12, -8 - desce); } catch (e) { console.warn(e); }
  return cv;
}
