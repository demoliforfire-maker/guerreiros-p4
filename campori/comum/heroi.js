// Personagem na base escolhida pelo usuário (26/12/2026): pixel graúdo, 44 px de altura, contorno preto entre as partes,
// rosto simples (só o olho), cabelo em pontas e o lenço no lugar do pescoço. Só DE FRENTE, DE PERFIL e DE COSTAS.
// Desenha em 40x56 e entrega em 80x112 (cada pixel dobrado), com os pés a 4 px da base.
import { Grade, mistura, escuro, claro } from './pixel.js?v=02a47350ad';
const LG = 40, AL = 56, CHAO = 54, PT = '#120c10';
const lum = h => [1, 3, 5].reduce((s, i, k) => s + parseInt(h.slice(i, i + 2), 16) * [.3, .6, .1][k], 0);
function tintas({ pele, cabelo, classe, iris }) {
  if (lum(cabelo) < 60) cabelo = mistura(cabelo, '#7a4c34', .22); // separa o cabelo escuro do contorno
  const claroK = .16;
  return { s: pele, S: mistura(pele, '#7a2a30', .28), t: claro(pele, .3), h: cabelo, H: escuro(cabelo, .34), g: claro(cabelo, claroK), k: PT, w: '#ffffff', I: iris || PT,
    c: classe, C: escuro(classe, .34), W: '#efede8', v: '#c9c5c4', q: '#a9a4a8', d: '#4a4d52', P: '#24232b', p: '#3f3e4a', r: '#c8362a', R: '#8c211c', o: '#ea6a30',
    y: '#f8c022', Y: '#c98a10', z: '#ffe07a', j: '#4b5578', J: '#343b59', l: '#6a76a0', b: '#e9e5dc', B: '#5a5668', m: '#7a4a26', u: mistura(pele, '#5a1a24', .5), x: mistura(pele, cabelo, .62), X: mistura(pele, cabelo, .8), n: mistura(pele, '#7a2a30', .42), L: mistura(pele, '#c23a52', .6), e: escuro(cabelo, .45) };
}
// ---- cabeças: 18 colunas; a última linha é o queixo ----
export const CABECAS = {
  curto: {
    L: [
      '......hhhh...h....',
      '...hhhhghhh.hh.h..',
      '..hhggghhhhhhhhh..',
      '.hhggghhhhhhhhhhh.',
      'hhhhghhhhhhhghhhh.',
      '.hhhhhhhhhhgghhhhh',
      'hhhhhhhhhhghhhhhhh',
      '.hhhhhhhhhhhhhhhHh',
      '.HhhhhhhhhhHhhsHsH',
      'HHhhhHhhhHhskkkt.H',
      '.HHhhssHhHsswkks..',
      'HHHhhsSsHssswkks..',
      '.HHHHSssssssskkss.',
      '..HHH.Ssssssssss..',
      '.......SSssssss...',
    ],
    F: [
      '......hh...h......',
      '...h.hhhh.hhhh....',
      '..hhhhgghhhhhhhh..',
      '.hhhhggghhhhhhhhh.',
      'hhhhgghhhhhhhhhhh.',
      '.hhhghhhhhhghhhhhh',
      'hhhhhhhhhghhhhhhh.',
      '.hhhhhhhhhhhhhhhhh',
      'hhhHhhhhsHhhhhHhh.',
      '.hHhhsHhssHhsHhHhh',
      'hHHhssssssssssHHH.',
      '.HHsswksssswkssHHh',
      'HHSsskksssskkssSHH',
      '.HHsskksssskkssHH.',
      '...SssssuussssS...',
      '....SssssssssS....',
    ],
    C: [
      '......hhhhh.h.....',
      '...hhhghhhhhhhh...',
      '..hhggghhhhhhhhh..',
      '.hhgghhhhhhhhhhhh.',
      '.hhhhhhhghhhhhhhh.',
      'hhhhhhhghhhhhhhhhh',
      'hhhhhhghhhghhhhhhh',
      'hhhhhhhhhhhghhhhhh',
      'hhhghhhhhhhhhhhhhh',
      'hhhhhhhhhhhhhhhHhh',
      'shhhhHhhhhhhHhhhHs',
      'SHhhHhhhhHhhhhHhHS',
      '.HHhhHhhHhhHhhHHH.',
      '..HHhHhHHhHhHHHH..',
      '...HHHHhHHHhHHH...',
    ],
  },
};
// touca lisa: base de vários cortes
const TL = ['......hhhhhh......', '...hhhgghhhhhh....', '..hhggghhhhhhhh...', '.hhggghhhhhhhhhh..', '.hhghhhhhhhhhhhhh.', '.hhhhhhhhhhhhhhhh.', '.hhhhhhhhhhhhhhHs.', '.hhhhhhhhhhhhHss..', '.Hhhhhhhhhhhssss..',
  '.HhhhhhhhhHskkkt..', '.HHhhhssHhsswkks..', '..HHhhsShssswkks..', '...HHHSsssssskkss.', '....HHSsssssssss..', '.......SSsssssss..'];
const TF = ['......hhhhhh......', '....hhgghhhhhh....', '..hhhgghhhhhhhhh..', '.hhhgghhhhhhhhhhh.', '.hhhhhhhhhhhhhhhh.', '.hhhhhhhHHhhhhhhh.', '.hhhhhhHssHhhhhhh.', '.hhhhhHssssHhhhhh.', '.hhhhHssssssHhhhh.', '.hhhHssssssssHhhh.', '.hHHssssssssssHHh.',
  'sSHsswksssswkssHSs', '.SSsskksssskkssSS.', '...sskksssskkss...', '...SssssuussssS...', '....SssssssssS....'];
const LONGO_L = ['.....hhhhhhh......', '...hhhgghhhhhh....', '..hhggghhhhhhhh...', '.hhggghhhhhhhhhh..', '.hhghhhhhhhhhhhhh.', 'hhhghhhhhhhhhhhhh.', 'hhhhhhhhhhhgghhhhh', 'hhhhhhhhhhhhhhhhhh', 'hhhhhhhhhhhHhhhsHh',
  'hhhghhhhhhHskkkt.H', 'hhhghhhhhhHswkks..', 'hhhhhhghhhHswkks..', 'hhhhhhghhHssskkss.', 'hhHhhhhhhHssssss..', 'hhHhhhhhhhHssss...'];
const LONGO_F = ['......hhhhhh......', '....hhhgghhhhh....', '..hhhggghhhhhhhh..', '.hhhgghhhhhhhhhhh.', '.hhgghhhhhhhhhhhh.', 'hhhghhhhhhhhhhhhhh', 'hhhhhhhhhHhhhhhhhh', 'hhhhhhhhHsHhhhhhhh', 'hhhhhhhHsssHhhhhhh', 'hhhhhhHsssssHhhhhh', 'hhhhHssssssssHhhhh',
  'hhhHswksssswksHhhh', 'hhhHskksssskksHhhh', 'hhhHskksssskksHhhh', 'hhhHSsssuusssSHhhh', 'hhhhHSssssssSHhhhh'];
Object.assign(CABECAS, {
  topete: {
    L: ['..........hhhh....', '....hhhh.hhhhhhh..', '..hhgghhhhhgghhhhh', '.hhgghhhhhggghhhhh', '.hhhhhhhhhhhhhhhh.', '.hhhhhhhhhhhhhhh..', '.HhhhhhhhhhhhHss..', '.HhhhhhhhhhhHsss..', '.HHhhhhhhhhHssss..', '.HHhhhhhhHhskkkt..', ...TL.slice(10)],
    F: ['.......hhhhhh.....', '.....hhhhhhhhhh...', '...hhhgghhhhhhhh..', '..hhhgghhhhhhhhhh.', '.hhhhhhhhhhhhhhhh.', '.hhhHhhhhhhhhHhhh.', '.hhhHhhhhhhhhHhhh.', '.hhHsHhhhhhhHsHhh.', '.hhHssHHhhHHssHhh.', '.HHssssHHHssssHHH.', '.HHssssssssssssHH.', ...TF.slice(11)] },
  franja: {
    L: [...TL.slice(0, 6), '.hhhhhhhhhhhhhhhhh', 'hhhhhhhhhhhhhhhhhh', '.Hhhhhhhhhhhhhhhh.', '.HHhhhhhhhhskkkHH.', ...TL.slice(10)],
    F: [...TF.slice(0, 5), '.hhhhhhhhhhhhhhhhh', 'hhhhhhhhhhhhhhhhhh', 'hhhhhhhhhhhhhhhhhh', 'hhhhhhhhhhhhhhhHhh', '.HhhhhhhhhhhhHsHhh', '.HHhhhhhhhHHsssHH.', '.HHsswksssswkssHH.', ...TF.slice(12)] },
  cacheado: { L: TL, F: TF, cachosL: [[4, 11, 2], [2, 8, 2.2], [2, 4.5, 2.4], [5, 2, 2.4], [9, 1, 2.4], [13, 2, 2.4], [15.5, 5, 2.2], [15, 7.5, 1.6], [6, 6, 2.2], [10.5, 5.5, 2.4], [6, 9.5, 1.8]], cachosF: [[1.5, 8, 2], [1.5, 4.5, 2.3], [4.5, 2, 2.4], [8.5, 1, 2.4], [12.5, 2, 2.4], [15.5, 4.5, 2.3], [15.5, 8, 2], [5, 6.5, 2.2], [8.5, 5.5, 2.2], [12, 6.5, 2.2]] },
  longo: {
    L: [...LONGO_L, 'hhhhhhghhhH.......', 'hhhhhhghhhH.......', 'hhhHhhghhhH.......', '.hhHhhhhhhH.......', '.hhHhhhhhH........', '.hhhhHhhhH........', '..hhhHhhH.........', '..hh.hhhH.........', '..h...hh..........'],
    F: [...LONGO_F, 'hhhhH........Hhhhh', 'hhghH........Hhhhh', 'hhghH........Hhghh', 'hhhhH........Hhghh', 'hhHhH........HhHhh', '.hHhH........HhHh.', '.hhH..........Hhh.', '..hH..........Hh..'] },
  liso: {
    L: [...LONGO_L, ...Array(9).fill('hhghhhghhH........'), 'HHHHHHHHHH........'],
    F: [...LONGO_F, ...Array(8).fill('hghhH........Hhhgh'), 'HHHHH........HHHHH'] },
  ondulado: { onda: true,
    L: [...LONGO_L, 'hhhhhhghhhH.......', 'hhghhhhghhH.......', 'hhghhHhghhH.......', 'hhhghHhhhhH.......', '.hhghhHhhH........', '.hhhhhHghH........', '.hhHhhhghH........', '..hHhhhhH.........', '..hh.hhH..........', '...h..h...........'],
    F: [...LONGO_F, 'hhghH........Hhghh', 'hhhgH........Hghhh', 'hhhgH........Hghhh', 'hhghH........Hhghh', 'hghhH........Hhhgh', 'hghhH........Hhhgh', 'hhghH........Hhghh', '.hhH..........Hhh.', '.hh............hh.'] },
  convidada: {
    L: [...LONGO_L, 'hhhhhhghhhH.......', 'hhhghhghhhH.......', 'hhhghHghhhH.......', 'hhhhhHhhhhH.......', '.hhhhHhghhH.......', '.hhHhhhghH........', '.hhHhhhghH........', '.hhHhhhhH.........', '..hhhHhhH.........', '..hh.hhh..........', '...h..h...........'],
    F: [...LONGO_F, 'hhhhH........Hhhhh', 'hhghH........Hhghh', 'hhghH........Hhghh', 'hhghHH.......Hhghh', 'hHhhhH.......HhHhh', 'hHhghH.......HhHhh', '.hhghH........Hhh.', '.hhhH.........Hhh.', '..hhH..........h..', '...h..............'] },
  cachos: { L: TL, F: TF, volume: true,
    cachosL: [[1, 14, 2.8], [5, 16.5, 2.8], [-1, 10, 2.8], [-1, 6, 2.8], [1.5, 2.5, 2.8], [5, 0, 2.8], [9.5, -1, 2.8], [13.5, .5, 2.8], [16, 4, 2.3], [15.5, 7, 1.6], [6, 13, 2.6], [4, 9, 2.6], [8, 9.5, 2], [6, 5, 2.6], [11, 4.5, 2.6], [1.5, 17.5, 2.2]],
    cachosF: [[0, 15.5, 2.7], [17, 15.5, 2.7], [-1.5, 11.5, 2.8], [18.5, 11.5, 2.8], [-1, 7.5, 2.8], [18, 7.5, 2.8], [1, 3.5, 2.8], [16, 3.5, 2.8], [4.5, .5, 2.8], [12.5, .5, 2.8], [8.5, -.5, 2.8], [3, 6.5, 2.4], [14, 6.5, 2.4], [6.5, 4.5, 2.5], [10.5, 4.5, 2.5], [1.8, 18, 2], [15.2, 18, 2]] },
  puffs: { L: TL, F: TF, cachosL: [[1, -1, 3.2], [3, -3, 2.2]], cachosF: [[-.5, 0, 3.4], [17.5, 0, 3.4]], laco: { L: [[3, 1]], F: [[2, 2], [14, 2]] } },
  trancas: { trancas: true,
    L: [...TL, '..hhhh............', '..hghH............', '...hhHh...........', '...hhgH...........', '..hhHh............', '..hghH............', '...cc.............', '...hh.............', '...h..............'],
    F: [...TF.slice(0, 11), 'hhHsswksssswkssHhh', 'hHSsskksssskkssSHh', 'hh.sskksssskkss.hh', 'hHhSssssuussssShHh', '.hhhSssssssssShhh.', '.hgH..........Hgh.', '.hhh..........hhh.', '.Hhg..........ghH.', '.hhH..........Hhh.', '.hgh..........hgh.', '..cc..........cc..', '..hh..........hh..', '..h............h..'] },
});

// ---- cortes da segunda leva (pedido do usuário, 26/12/2026): `alto` = linhas acima da cabeça; `fio` = mechas soltas atrás da cabeça [pontos, largura, cor?] ----
const raspa = m => m.map((l, j) => j === 0 ? '.'.repeat(18) : l.replace(/[hgH]/g, k => k === 'H' ? 'X' : 'x'));
const lados = (m, de, ate, a) => m.map((l, j) => j < de || j > ate ? l : [...l].map((k, i) => 'hgH'.includes(k) && a(i) ? 'x' : k).join(''));
const CHAO_F = ['hhhhH........Hhhhh', 'hhghH........Hhghh', '.HHH..........HHH.'], CHAO_L = ['hhhhhhghhhH.......', 'hhghhhghhH........', '.HHHHHHHH.........'];
Object.assign(CABECAS, {
  raspado: { raspa: 0, L: raspa(TL), F: raspa(TF) },
  degrade: { raspa: 7, L: lados(CABECAS.topete.L, 6, 14, i => i < 9), F: lados(CABECAS.topete.F, 5, 13, i => i < 4 || i > 13) },
  moicano: { raspa: 0, L: raspa(TL), F: raspa(TF), alto: { F: ['.......h.hh.......', '.......hhgh.......', '.......hghh.......', '.......hghh.......'], L: ['...h..h..h..h.....', '..hhhhhhhhhhhhh...', '.hhghhhghhhghhhh..', '.hhhhhhhhhhhhhhhh.'] },
    risca: { F: [[7, 1, 4, 6], [8, 7, 2, 1]], L: [[1, 1, 15, 2], [0, 3, 3, 5]] } },
  espetado: { L: CABECAS.curto.L, F: CABECAS.curto.F, alto: { F: ['....h....h....h...', '...hh...hhh..hh...', '.h.hhh.hhghh.hhh.h', '.hhhghhhghhhhghhhh'], L: ['....h....h........', '.h..hh..hhh..hh...', '.hhhhgh.hghhhhhhh.', '.hhghhhhghhhhghhhh'] } },
  social: {
    L: [...TL.slice(0, 5), '.hhhhhhhhhhhhhhhh.', '.hhhhhhhhhhhhhHs..', '.hhhhhhhhhhHHss...', '.Hhhhhhhhhhssss...', ...TL.slice(9)],
    F: ['......hhhhhhh.....', '...hhHhhgghhhhh...', '..hhhHhghhhhhhhh..', '.hhhHhghhhhhhhhhh.', '.hhhHhhhhhhhhhhhh.', '.hhHshhhhhhhhhhhh.', '.hhHssHhhhhhhhhhh.', '.hhHssssHHhhhhhHh.', '.hhHsssssssHHhHhh.', '.HHssssssssssssHH.', '.HHssssssssssssHH.', ...TF.slice(11)] },
  blackpower: { L: TL, F: TF, volume: true,
    cachosL: [[-1, 11, 2.8], [-2, 7, 3], [-1.5, 3, 3], [1.5, -.5, 3], [5.5, -2.5, 3], [10, -2.5, 3], [14, -.5, 3], [16.5, 3, 2.6], [3, 12, 2.6], [4, 8, 2.8], [8, 9, 2.2], [5, 4, 2.8], [10, 3, 2.8], [13, 5.5, 2], [1, 6, 2.4]],
    cachosF: [[-1, 11, 2.6], [18, 11, 2.6], [-2, 7, 3], [19, 7, 3], [-1, 3, 3], [18, 3, 3], [2.5, -.5, 3], [14.5, -.5, 3], [6.5, -2.5, 3], [10.8, -2.5, 3], [3, 6, 2.5], [14, 6, 2.5], [6, 3, 2.8], [11, 3, 2.8], [8.5, 5.5, 2.3]] },
  medio: { L: [...LONGO_L, 'hhhhhhghhhH.......', 'hhghhhghhH........', '.hhhHhhhH.........', '..h.hh.h..........'], F: [...LONGO_F, 'hhhhH........Hhhhh', 'hhghH........Hhghh', '.hhH..........Hhh.', '..h............h..'] },
  chanel: { L: [...LONGO_L, ...CHAO_L], F: [...LONGO_F, ...CHAO_F] },
  chanelonda: { onda: true, L: [...LONGO_L, ...CHAO_L], F: [...LONGO_F, ...CHAO_F] },
  franjao: { L: [...LONGO_L.slice(0, 6), 'hhhhhhhhhhhhhhhhhh', 'hhhhhhhhhhhhhhhhhh', 'hhhhhhhhhhhhhhhhh.', 'hhhghhhhhhhskkkHH.', ...CABECAS.longo.L.slice(10)],
    F: [...LONGO_F.slice(0, 6), 'hhhhhhhghhhhhhhhhh', 'hhhhhhhhhhhhhhhhhh', 'hhhhhghhhhhhghhhhh', 'hhhhhhhhhhhhhhhhhh', 'hhhhHhhhHhhhHhHhhh', ...CABECAS.longo.F.slice(11)] },
  rabo: { L: TL, F: TF, fio: { L: [[[[2, 3], [-2, 5], [-3.5, 11], [-3, 18], [-1.5, 22]], 4.4]], F: [[[[13, 2], [18.5, 4], [20.5, 11], [19.5, 18]], 4]] }, laco: { L: [[0, 4]], F: [[15, 1]] } },
  coque: { L: TL, F: TF, solto: true, cachosL: [[3.5, -.5, 3.4], [2, 1, 2.4]], cachosF: [[8.5, -1.5, 3.6]] },
  chiquinhas: { L: TL, F: TF, fio: { L: [[[[3, 12], [0, 15], [0, 20], [2, 24]], 4.4]], F: [[[[1.5, 11], [-2, 14], [-2, 19], [-.5, 23]], 4], [[[15.5, 11], [19, 14], [19, 19], [17.5, 23]], 4]] }, laco: { L: [[2, 12]], F: [[-1, 12], [16, 12]] } },
  tranca: { L: LONGO_L, F: LONGO_F, frente: { L: [[7, 15]], F: [[13, 15]] } },
});
for (const m of Object.values(CABECAS)) {
  if (m.F[13]) m.F = m.F.map((l, j) => j === 13 ? l.replaceAll('kk', 'II') : l); // cor dos olhos embaixo
  m.L = m.L.map((l, j) => j === 12 ? l.replace('kk', 'II') : l);
  m.C ||= m.raspa !== undefined ? TF.map((l, j) => l.replace(/[^.]+.*[^.]/, x => x.replace(/./g, (q, i) => j >= m.raspa ? 'x' : (i + j) % 6 === 0 ? 'g' : 'h'))) : m.F.map((l, j) => j < 16 ? l.replace(/[^.]+.*[^.]/, x => x.replace(/[^hHgc]/g, (q, i) => (i + j) % 6 === 0 ? 'g' : 'h')) : m.trancas ? l : l.replace(/H\.+H/, x => x.replace(/./g, (q, i) => (i + j) % 5 === 0 ? 'H' : 'h')));
}
// ---- rosto personalizado: mexe só nas letras da cabeça (olhos nas colunas 5-6 e 11-12, linhas 11-13; boca na 14; queixo na 15) ----
const OLHOS = { redondo: ['wk', 'kk', 'II'], grande: ['wk', 'Ik', 'IIw'], puxado: ['ss', 'kk', 'wI'], calmo: ['kk', 'wI', 'ss'], cilios: ['wk', 'kk', 'II'] };
const guardaRosto = new Map();
function doRosto(o, vista) {
  const base = CABECAS[o.corte][vista], meu = [o.olho, o.sobrancelha, o.boca, o.nariz, o.rosto, o.queixo, o.iris];
  if (vista === 'C' || !meu.some(Boolean)) return base;
  const chave = [vista, o.corte, ...meu].join(); if (guardaRosto.has(chave)) return guardaRosto.get(chave);
  const m = base.map(l => [...l]), pele = k => 'sSt'.includes(k), poe = (i, j, k, so = true) => { if (m[j] && (!so || pele(m[j][i]))) m[j][i] = k; };
  if (vista === 'F') {
    const olho = OLHOS[o.olho] || OLHOS.redondo;
    for (let j = 11; j < 14; j++) for (const [x, e] of [[5, 0], [11, 1]]) for (let i = 0; i < 2; i++) {
      let k = olho[j - 11][i];
      if (o.iris && j === 12 && i === (e ? 1 : 0) && k === 'k') k = 'I'; // a cor aparece mais
      m[j][x + i] = k;
    }
    if (o.olho === 'puxado') { poe(4, 11, 'k'); poe(13, 11, 'k'); m[11][5] = m[11][12] = 's'; }
    if (o.olho === 'grande') { poe(4, 12, 'w'); poe(13, 12, 'w'); }
    if (o.olho === 'cilios') { poe(4, 11, 'k'); poe(13, 11, 'k'); }
    const b = o.sobrancelha;
    if (b === 'fina') for (const i of [5, 6, 11, 12]) poe(i, 10, 'X');
    if (b === 'grossa') for (const i of [4, 5, 6, 11, 12, 13]) poe(i, 10, 'e');
    if (b === 'brava') { for (const i of [5, 6, 11, 12]) poe(i, 10, 'e'); poe(7, 11, 'e'); poe(10, 11, 'e'); }
    if (b === 'erguida') { for (const i of [5, 6, 11, 12]) poe(i, 10, 'e'); poe(4, 11, 'e'); poe(13, 11, 'e'); }
    const n = o.nariz;
    if (n === 'redondo') m[12][8] = m[12][9] = 'n';
    if (n === 'comprido') { m[11][8] = m[11][9] = 't'; m[12][8] = m[12][9] = 'n'; m[11][7] = 'S'; }
    if (n === 'largo') { m[12][7] = m[12][10] = 'n'; m[12][8] = m[12][9] = 'S'; }
    const q = o.boca, r = m[14];
    if (q) for (let i = 6; i < 12; i++) r[i] = 's';
    if (q === 'pequena') r[8] = r[9] = 'u';
    if (q === 'sorriso') { r[8] = r[9] = 'u'; m[13][7] = m[13][10] = 'u'; }
    if (q === 'dentes') { m[13][7] = m[13][10] = 'u'; r[7] = r[10] = 'u'; r[8] = r[9] = 'w'; }
    if (q === 'larga') for (let i = 7; i < 11; i++) r[i] = 'u';
    if (q === 'labios') { r[7] = r[10] = 'S'; r[8] = r[9] = 'L'; }
    // formato: mexe nos cantos do maxilar; por dentro do cabelo comprido, o canto vira cabelo
    const some = (i, j, fora) => { if (pele(m[j][i])) m[j][i] = 'hHg'.includes(m[j][fora]) ? 'H' : '.'; };
    const f = o.rosto, w = m[15];
    if (f === 'redondo') { if (w[3] === '.') w[3] = 'S'; if (w[14] === '.') w[14] = 'S'; w[4] = w[13] = 's'; }
    if (f === 'quadrado') { for (const i of [3, 14]) { if (w[i] === '.') w[i] = 'n'; if (pele(m[14][i])) m[14][i] = 's'; } w[4] = w[13] = 'S'; }
    if (f === 'fino') { some(4, 15, 3); some(13, 15, 14); some(3, 14, 2); some(14, 14, 15); w[5] = w[12] = 'S'; }
    if (f === 'triangular') { some(4, 15, 3); some(13, 15, 14); some(5, 15, 4); some(12, 15, 13); w[6] = w[11] = 'S'; }
    const larg = f === 'triangular' ? [7, 10] : [6, 11];
    if (o.queixo === 'comprido') { m[16] ||= [...'.'.repeat(18)]; for (let i = larg[0]; i <= larg[1]; i++) m[16][i] = i === larg[0] || i === larg[1] ? 'S' : 's'; }
    if (o.queixo === 'furinho') { w[8] = w[9] = 'n'; }
    if (o.queixo === 'curto') { for (let i = 0; i < 18; i++) if (pele(w[i])) some(i, 15, i < 9 ? 3 : 14); }
  } else {
    if (o.iris) m[11] = [...m[11].join('').replace('wkk', 'wIk')];
    if (o.sobrancelha === 'fina') m[9] = [...m[9].join('').replace('kkk', 'skk')];
    if (o.sobrancelha === 'grossa' || o.sobrancelha === 'brava') { const i = m[9].join('').indexOf('kkk'); if (i > 0) poe(i - 1, 9, 'k'); }
    if (['sorriso', 'dentes', 'larga', 'labios'].includes(o.boca)) { const k = o.boca === 'labios' ? 'L' : 'u', fim = m[13].findLastIndex(pele); if (fim > 10) { m[13][fim] = k; m[13][fim - 1] = o.boca === 'dentes' ? 'w' : k; } }
    if (o.queixo === 'comprido') { m[15] ||= [...'.'.repeat(18)]; for (let i = 11; i < 15; i++) if (m[15][i] === '.') m[15][i] = i === 11 ? 'S' : 's'; }
  }
  const pronto = m.map(l => l.join('')); guardaRosto.set(chave, pronto); return pronto;
}
// textura leve do cabelo, sempre igual no mesmo lugar da cabeça
const fio = (c, cor, i, j) => cor !== 'h' ? c[cor] : (i * 7 + j * 13 + i * j) % 11 === 0 ? c.g : (i * 5 + j * 3 + i * j) % 9 === 0 ? mistura(c.h, c.H, .45) : c.h;
const cola = (g, m, x, y, c) => m.forEach((l, j) => [...l].forEach((k, i) => { if (k !== '.') g.poe(x + i, y + j, fio(c, k, i, j)); }));
const desl = (pts, dx, dy = 0) => pts.map(([x, y, k]) => [x + dx, y + dy, k]);
// coordenadas das poses (80x96, chão em 92) -> grade graúda
const G = ([x, y]) => [x / 2, y / 2 + 8];

function perna(g, c, q, j, p, longe) {
  const A = longe ? c.J : c.j, [px, py] = p;
  // tênis grande, apontando para a direita; de pé levantado ele gira para trás
  const alto = py < CHAO - 1.5 && j[0] > px + 1.5;
  g.peca(k => {
    k.mecha([q, j], 5.6, 5, A); k.mecha([j, [px, py - 3]], 5, 4.4, A);
    if (!longe) k.linha([[q[0] - 1, q[1] + 1], [j[0] - 1, j[1]]], c.l, true);
    if (longe) k.linha([[j[0] - 1, j[1] + 1], [px - 1, py - 4]], mistura(c.J, PT, .25), true);
  }, PT);
  g.peca(k => {
    if (alto) { cola(k, ['BBb', 'BBb', 'BBb', 'wBb', 'BBb', '.Bb'], Math.round(px) - 3, Math.round(py) - 5, { ...c, w: '#d9d5e0' }); return; }
    cola(k, longe ? ['.BBB...', 'BBBBBB.', 'bbbbbbb'] : ['.BBB...', 'BBwBBB.', 'BBBBBBB', 'bbbbbbb'], Math.round(px) - 3, Math.round(py) - (longe ? 3 : 4), { ...c, w: '#d9d5e0' });
  }, PT);
}
// manga raglã curta (preta com vermelho e laranja), antebraço, pulseira da classe e punho
function braco(g, c, om, cot, pul, tipo, longe) {
  const s = longe ? c.S : c.s, dx = pul[0] - cot[0], dy = pul[1] - cot[1], n = Math.hypot(dx, dy) || 1, mx = pul[0] + dx / n, my = pul[1] + dy / n;
  g.peca(k => {
    k.mecha([cot, pul], 3.8, 3.4, s);
    k.mecha([[pul[0] - dx / n * 1.6, pul[1] - dy / n * 1.6], [pul[0] - dx / n * .6, pul[1] - dy / n * .6]], 3.8, 3.8, longe ? c.C : c.c);
    if (tipo === 'aberta') cola(k, dy <= 0 ? ['.ss.', 'ssss', 'sssS', '.sS.'] : ['.ss.', 'ssss', '.ss.'], Math.round(mx - 1.5), Math.round(my - (dy <= 0 ? 2 : 0)), { ...c, s });
    else { k.elipse(mx, my, 2.1, 2.1, s); if (!longe) k.poe(Math.round(mx) + 1, Math.round(my) + 1, c.S); }
  }, PT);
  const f = [om[0] + (cot[0] - om[0]) * .8, om[1] + (cot[1] - om[1]) * .8];
  g.peca(k => { k.mecha([om, f], 5, 4.6, longe ? PT : c.P); if (!longe) { k.linha(desl([om, f], -1.4, .4), c.r, true); k.linha(desl([om, f], .8, -.4), c.o, true); } }, PT);
}
const TRONCO_L = ['..vWWWWW..', '.vWWWWWWW.', '.vWWWWWWd.', '.vWWWWWdW.', '.vvWWWWWd.', '.vvWWWWdW.', '.vvvWWWWW.', '..vvWWWW..', '..qvvvvv..'];
const TRONCO_C = ['..PWWWWWWP..', '.PPWWrrWWPP.', '.PPWWrrWWPP.', '..WWWrrWWW..', '..WWWddWWW..', '..vWddddWv..', '..vddWWddv..', '..vWWddWWv..', '..vWddddWv..', '..qvvvvvvq..'];
export const MENINAS = ['longo', 'liso', 'ondulado', 'convidada', 'cachos', 'puffs', 'trancas', 'rabo', 'coque', 'chiquinhas', 'tranca', 'chanel', 'chanelonda', 'franjao'];
// desenha a cabeça inteira; v = vento no cabelo que cai sobre a blusa
function cabeca(k, o, c, vista, x, y, v = 0) {
  topoCapacete = [x, y];
  const m = CABECAS[o.corte], cai = vista === 'L' ? 15 : 16, volta = vista === 'C' ? 'F' : vista;
  const cor = (ch, i, j) => { const q = fio(c, ch, i, j); return o.corte === 'convidada' && j > 11 && 'hHg'.includes(ch) ? mistura(q, ch === 'H' ? '#b98848' : '#e6ba6c', Math.min(.9, (j - 11) / 9)) : q; };
  const cachos = m['cachos' + volta] || [];
  const bola = ([a, b, raio]) => k.peca(q => { q.elipse(x + a, y + b, raio, raio, c.h); const n = Math.round(a * 3 + b * 5) & 1; q.poe(x + a - 1, y + b - n, c.g); q.poe(x + a, y + b - 1, c.g); if (n) q.poe(x + a + 1, y + b, c.g); q.poe(x + a + n, y + b + 1, c.H); }, c.H);
  if (m.volume || o.corte === 'puffs' || (m.solto && !o.capacete)) cachos.forEach(bola);
  const nomeFio = vista === 'C' ? 'F' : vista;
  if (!o.capacete || !m.alto) {
    for (const [pts, larg] of m.fio?.[nomeFio] || []) k.peca(q => { q.mecha(pts.map(([a, b]) => [x + a - v * Math.max(0, b - 6) / 12, y + b]), larg, larg * .7, c.h); q.linha(pts.map(([a, b]) => [x + a - 1 - v * Math.max(0, b - 6) / 12, y + b]), c.g, true); }, c.H);
    m.alto?.[nomeFio].forEach((l, j, a) => [...l].forEach((ch, i) => { if (ch !== '.') k.poe(x + i, y + j - a.length + 1, cor(ch, i, j)); }));
  }
  const matriz = doRosto(o, vista);
  matriz.forEach((l, j) => { const d = j >= cai ? Math.round(v * (j - cai + 2) / 6) : 0, w = m.onda && j > 7 ? [0, 1, 1, 0][(j >> 1) % 4] : 0;
    [...l].forEach((ch, i) => { if (ch === '.') return; if (w && 'hHg'.includes(ch) && (i < 3 || (i > 14 && vista !== 'L'))) k.poe(x + i - d + (i < 9 ? -w : w), y + j, cor(ch, i, j)); k.poe(x + i - d, y + j, cor(ch, i, j)); }); });
  if (o.corte === 'cacheado') cachos.forEach(bola);
  if (m.volume) cachos.filter(([a, b]) => b < (vista === 'C' ? 99 : 8) && (vista === 'C' || b < 7)).forEach(bola);
  if (vista === 'C' && (m.volume || o.corte === 'cacheado')) for (let b = 4; b < 15; b += 3.6) for (let a = 2 + (b % 2) * 1.5; a < 16; a += 3.8) bola([a, b, 2.3]);
  if (!o.capacete) for (const [a, b, w, h] of m.risca?.[nomeFio] || []) for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) k.poe(x + a + i, y + b + j, fio(c, 'h', i, j));
  for (const [a, b] of m.frente?.[nomeFio] || []) { // trança única por cima do ombro
    for (let j = 0; j < 9; j++) { const w = j > 6 ? 2 : 3; for (let i = 0; i < w; i++) k.poe(x + a + i + (j > 6 ? .5 : 0), y + b + j, j === 7 ? c.c : (i + j) % 3 === 0 ? c.H : (i + j) % 3 === 1 ? c.g : c.h); }
  }
  for (const [a, b] of m.laco?.[volta] || []) k.ret(c.c, x + a, y + b, 2, 2);
  if (MENINAS.includes(o.corte) && !o.olho && vista === 'F') { k.poe(x + 4, y + 11, PT); k.poe(x + 13, y + 11, PT); }
}
let topoCapacete = null; // onde a cabeça foi desenhada, para o capacete
const capacete = (g, cor, [x, y]) => g.peca(k => {
  const e = { a: cor, b: escuro(cor, .3), d: claro(cor, .45), k: escuro(cor, .55) };
  ['......aaaaaa......', '....aaaaaaaaab....', '..aaddakaakaakbb..', '.aaddaakaakaakabb.', '.aadaaakaakaakabb.', 'aaaaaaaaaaaaaaaabb', 'aaaaaaaaaaaaaaaabb', 'bbbbbbbbbbbbbbbbbb'].forEach((l, j) => [...l].forEach((q, i) => { if (q !== '.') k.poe(x + i, y + j - 1, e[q]); }));
}, PT);
const vazio = () => new Grade(LG, AL);
const junta = (g, u, desvio = () => 0, dy = 0) => u.p.forEach((cor, i) => { if (cor) { const y = Math.floor(i / LG); g.poe(i % LG + desvio(y), y + dy, cor); } });

// ---- corpo: largura (colunas a mais de cada lado do meio, antes de desenhar a cabeça) e altura (linhas a mais entre o pescoço e os tênis) ----
const LARGURA = { magro: -1, forte: 1, grande: 2 }, ALTURA = { baixa: -3, alta: 3 };
function alarga(g, o, cx) {
  const n = LARGURA[o.corpo] || 0; if (!n) return;
  const p = g.p, novo = Array(p.length).fill(null), e = Math.floor(cx - 2.5), d = Math.ceil(cx + 2.5);
  for (let y = 0; y < AL; y++) for (let x = 0; x < LG; x++) {
    const q = n > 0 ? (x < cx ? (x > e ? x : x > e - n ? e : x + n) : (x < d ? x : x < d + n ? d : x - n)) : (x < cx ? (x > e ? x : x - 1) : (x < d ? x : x + 1));
    if (q >= 0 && q < LG) novo[y * LG + x] = p[y * LG + q];
  }
  g.p = novo;
}
function estica(g, o) {
  if (!ALTURA[o.altura] || !topoCapacete) return;
  const pesc = Math.round(topoCapacete[1]) + 16, L = CHAO - pesc, n = Math.round(ALTURA[o.altura] * Math.min(1, L / 26)); if (L < 14 || !n) return;
  // linhas repetidas (ou tiradas): barriga, coxa e canela; o tênis fica inteiro
  const marcas = [.3, .56, .72].slice(0, Math.abs(n)).map(f => pesc + Math.round(L * f)), ordem = [];
  for (let y = 0; y < AL; y++) { if (marcas.includes(y)) { if (n < 0) continue; ordem.push(y); } ordem.push(y); }
  const novo = Array(g.p.length).fill(null);
  for (let y = AL - 1, i = ordem.length - 1; y >= 0 && i >= 0; y--, i--) for (let x = 0; x < LG; x++) novo[y * LG + x] = g.p[ordem[i] * LG + x];
  g.p = novo;
}

function cabecaL(g, o, c, x, y, { feliz, pisca } = {}, v = 0) {
  g.peca(k => {
    cabeca(k, o, c, 'L', x, y, v);
    const h = 15;
    if (feliz || pisca) { k.ret(c.s, x + 12, y + h - 6, 3, 4); if (feliz) { k.ret(PT, x + 12, y + h - 5, 3, 1); k.poe(x + 12, y + h - 4, PT); k.poe(x + 14, y + h - 4, PT); } else k.ret(PT, x + 12, y + h - 4, 3, 1); }
    if (feliz) { k.ret('#7a1e26', x + 13, y + h - 2, 2, 1); }
  }, PT);
}
// lenço de perfil: gola em volta do pescoço, nó no peito e as duas pontas na frente (com vento elas balançam para trás)
function lencoL(g, c, x, y, vento) {
  const v = Math.min(2, Math.round(vento));
  g.peca(k => cola(k, [['.yy', '.yy', 'yyY', 'yY.'], ['.yy', 'yyY', 'yY.', 'Y..'], ['yyy', 'yyY', 'Y..']][v], x + 5, y + 5, c), PT);
  g.peca(k => cola(k, ['yyzzyyy..', 'yyyyzzyyy', 'YyyyyyyyY', '.YYYyyyY.', '....Yyyy.', '.....mm..'], x, y, c), PT);
}
const AR = { // o que muda em relação às poses gerais
  lado: t => ({ dy: t > .3 && t < .8 ? -1 : 0, pernas: [[[43, 79], [43, 92]], [[39, 79], [37, 92]]], bracos: [[[45, 55], [48, 64], 'solta'], [[37, 56], [38, 65], 'solta']] }),
  andar(t) {
    const s = Math.sin(t * 2 * Math.PI), co = Math.cos(t * 2 * Math.PI), pe = (a, m, sobe) => [[41 + m + a * 6 + 1.5, 79], [41 + m + a * 13, 92 - Math.max(0, sobe) * 5]];
    return { dy: Math.abs(s) > .6 ? 1 : 0, incl: 1, vento: -1 - co * .6, pernas: [pe(-s, 1, -co), pe(s, -1, co)], bracos: [[[46 + s * 4, 55], [47 + s * 11, 62 - Math.max(0, s) * 3], 'solta'], [[38 - s * 5, 55], [39 - s * 11, 62 - Math.max(0, -s) * 3], 'solta']] };
  },
};
function perfil(g, o, c, p) {
  const { dx = 0, dy = 0, incl = 0, qx = 41 + dx, qy = 67 + dy } = p, X = dx / 2, Y = dy / 2, qG = G([qx, qy]), hY = Math.round(Y), v = Math.max(0, -(p.vento || 0) / 2 + (incl > 0 ? incl / 4 : 0));
  const desvio = y => Math.round(incl / 2 * Math.min(1.3, Math.max(0, qG[1] - y) / 11)), om = x => [x + X + desvio(31 + hY), 31.5 + Y];
  const [pl, pp] = p.pernas, [bl, bp] = p.bracos;
  if (!p.arco) braco(g, c, om(22), G(bl[0]), G(bl[1]), bl[2], true);
  perna(g, c, [qG[0] + 1, qG[1] - .5], G(pl[0]), G(pl[1]), true);
  perna(g, c, [qG[0] - 1, qG[1] - .5], G(pp[0]), G(pp[1]), false);
  const u = vazio(), tx = Math.round(15 + X), ty = 29 + hY;
  u.peca(k => { cola(k, TRONCO_L, tx, ty, c); for (let y = ty + 9; y < qG[1]; y++) k.ret(c.j, tx + 2, y, 6, 1); }, PT);
  junta(g, u, desvio);
  p.arco?.();
  const w = vazio(), hx = Math.round(11 + X + desvio(20 + hY)), topo = 11 + hY, meio = tx + 5;
  if (!p.porCima) braco(g, c, om(20), G(bp[0]), G(bp[1]), bp[2], false);
  alarga(g, o, meio);
  lencoL(g, c, hx + 5, 25 + hY, v);
  cabecaL(w, o, c, hx, topo, p, v); junta(g, w);
  if (p.porCima) { const b = vazio(); braco(b, c, om(20), G(bp[0]), G(bp[1]), bp[2], false); alarga(b, o, meio); junta(g, b); if (CABECAS[o.corte].L.length > 15) w.p.forEach((cor, i) => { if (cor && i >= (topo + 14) * LG && i % LG < hx + 12) g.p[i] = cor; }); } // o cabelo fica por cima da manga
}
function rastejar(g, o, c, t) {
  const s = Math.sin(t * 2 * Math.PI), sobe = s > 0 ? 1 : 0;
  braco(g, c, [25, 45], [27 + s * 1.5, 49], [29 + s * 2, 52], 'punho', true);
  perna(g, c, [10, 47], [14 - s * 2, 51], [7 - s * 1.5, CHAO], true);
  g.peca(k => { k.forma([[7, 45], [12, 42.5], [20, 42], [26, 41], [27, 47], [20, 49.5], [9, 50.5]], c.W); k.forma([[7, 48], [27, 45], [27, 52], [7, 52]], c.v, true); k.forma([[22, 40], [28, 40], [28, 50], [23, 50]], c.P, true); }, PT);
  perna(g, c, [9, 47], [12 + s * 2, 51], [5 + s * 1.5, CHAO], false);
  braco(g, c, [23, 45], [24 - s * 1.5, 49.5], [26 - s * 2, 52], 'punho', false);
  lencoL(g, c, 21, 39 - sobe, 1); cabecaL(g, o, c, 18, 25 - sobe);
}
function atirar(g, o, c, t) {
  const TIRO = [[0, 56, 64, 46, 62, 28, 57], [.14, 60, 55, 50, 55, 28, 56], [.28, 66, 46, 58, 46, 38, 54], [.42, 66, 45, 50, 45, 26, 52], [.55, 66, 45, 43, 45, 19, 50], [.72, 66, 45, 43, 45, 19, 50], [.78, 67, 45, 34, 46, 14, 50], [.86, 67, 48, 32, 48, 14, 53], [1, 56, 64, 46, 62, 28, 57]];
  let i = 0; while (i < TIRO.length - 2 && t >= TIRO[i + 1][0]) i++;
  const a = TIRO[i], b = TIRO[i + 1], u = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))), e = u * u * (3 - 2 * u), [, bx, by, hx, hy, ex, ey] = a.map((q, k) => q + (b[k] - q) * e);
  const puxa = t >= .34 && t < .75, solto = t >= .75 && t < .93, A = G([bx, by]), M = G([hx, hy]);
  perfil(g, o, c, { dx: -5, pernas: [[[45, 79], [49, 92]], [[29, 79], [25, 92]]], bracos: [[[(44 + bx) / 2 - 2, (46 + by) / 2], [bx - 3, by], 'punho'], [[ex, ey], [hx, hy], 'punho']], porCima: true, arco: () => {
    braco(g, c, [20.5, 31.5], [(20.5 + A[0]) / 2, (31.5 + A[1]) / 2], [A[0] - 1.5, A[1]], 'punho', true);
    const topo = [A[0] - 3, A[1] - 11], base = [A[0] - 3, A[1] + 11], n = puxa ? [M[0] + 2, M[1]] : [topo[0] + (solto ? Math.round(Math.sin(t * 160)) : 0), A[1]];
    g.linha([[...topo, 1], [...n, 1], [...base, 1]], '#f4ecd8');
    g.peca(k => { k.linha([topo, [A[0] + .5, A[1] - 7], [A[0] + 1, A[1]], [A[0] + .5, A[1] + 7], base], '#b9752f'); k.linha(desl([topo, [A[0] + .5, A[1] - 7], [A[0] + 1, A[1]], [A[0] + .5, A[1] + 7], base], 1), '#7c4a20'); k.ret('#4a2c1c', A[0], A[1] - 2, 2, 4); }, PT);
    if (t > .26 && !solto) { const x0 = Math.round(puxa ? n[0] : A[0] - 9), y0 = Math.round(puxa ? M[1] : A[1]), x1 = Math.round(A[0] + 4); g.ret('#e8b868', x0, y0, x1 - x0, 1); g.ret(c.c, x0, y0 - 1, 2, 1); g.ret(c.C, x0, y0 + 1, 2, 1); g.ret('#eef2f6', x1, y0, 1, 1); g.poe(x1 - 1, y0 - 1, '#c8d0d8'); g.poe(x1 - 1, y0 + 1, '#c8d0d8'); }
  } });
}
// ---- de frente: desenhado à mão, sem ossos; os braços só se soltam na festa ----
const FRENTE = {
  corpo: [
    '....yyyyyyyy....',
    '..PyyzyyyyzyyP..',
    '.PPPYyyzzyyYPPP.',
    '.PrPWYyyyyYWPrP.',
    '.PrrWWYmmYWWrrP.',
    '.PorWWyYYyWWroP.',
    '.PoPWyyWWyyWPoP.',
    '.sskWWWddWWWkss.',
    '.sskWWddddWWkss.',
    '.cckvWdWWdWvkcc.',
    '.sskvWWddWWvkss.',
    '.sSkvWddddWvkSs.',
    '..kkjjjjjjjjkk..'],
  semBraco: [
    '....yyyyyyyy....',
    '...yyzyyyyzyy...',
    '..PPYyyzzyyYPP..',
    '..PPWYyyyyYWPP..',
    '...rWWYmmYWWr...',
    '...rWWyYYyWWr...',
    '....WyyWWyyW....',
    '....WWWddWWW....',
    '....WWddddWW....',
    '....vWdWWdWv....',
    '....vWWddWWv....',
    '....vWddddWv....',
    '....jjjjjjjj....'],
  pe: [
    '....jjjjjjjj....', '....ljjjjljj....', '...ljjjkkljjj...', '...ljjjkkljjj...', '...ljjjkkljjj...', '...ljjJkkljjJ...', '...ljjJkkljjJ...', '...jjjJkkjjjJ...', '...jjjJkkjjjJ...', '...JJJJkkJJJJ...',
    '...BBBBkkBBBB...', '..BBwwBkkBwwBB..', '..BBBBBkkBBBBB..', '..bbbbbkkbbbbb..'],
  agacha: [
    '...jjjjjjjjjj...', '..ljjjjjjljjjj..', '..ljjjjkkljjjj..', '..ljjjk..kjjjj..', '..jjjJk..kjjjJ..', '..jjJJk..kjjJJ..', '..JJJJk..kJJJJ..',
    '..BBBBk..kBBBB..', '.BBwwBk..kBwwBB.', '.BBBBBk..kBBBBB.', '.bbbbbk..kbbbbb.'],
  salto: [
    '....jjjjjjjj....', '...ljjjjjljjj...', '..ljjjjkkljjjj..', '..ljjjk..kljjj..', '.ljjjk....kljjj.', '.ljjJk....kjjjJ.', '.jjJJk....kjjJJ.',
    '.BBBBk....kBBBB.', 'BBwwBk....kBwwBB', 'BBBBBk....kBBBBB', 'bbbbbk....kbbbbb'],
};
function frente(g, o, c, { t, festa, um, dy = 0 }) {
  const f = t === undefined ? .45 : t, cor = { ...c };
  // festa: agacha, salta com os braços para cima, cai e amortece
  const fase = !festa ? 'pe' : f < .18 || f > .82 ? 'agacha' : f < .72 && f > .26 ? 'salto' : 'pe';
  const alto = fase === 'salto' ? Math.round(1 + 4 * Math.sin((f - .26) / .46 * Math.PI)) : 0;
  const pernas = FRENTE[fase], chao = CHAO - alto - dy, yp = chao - pernas.length, resp = !festa && t > .3 && t < .8 ? 1 : 0, yc = yp - 13 + (fase === 'pe' ? resp : 0);
  const abre = !festa ? 0 : fase === 'agacha' ? .35 : fase === 'pe' ? .75 : 1;
  g.peca(k => cola(k, pernas, 12, yp, { ...cor, w: '#d9d5e0' }), PT);
  g.peca(k => { cola(k, abre ? FRENTE.semBraco : FRENTE.corpo, 12, yc, cor); if (um && abre) cola(k, FRENTE.corpo.map(l => l.slice(0, 4)), 12, yc, cor); }, PT);
  const hy = yc - 15; // a gola do lenço aparece embaixo do queixo
  if (abre) for (const s of um ? [1] : [-1, 1]) {
    const e = (a, b) => a + (b - a) * abre, m = (x, y) => [19.5 + s * x, yc + y], om = m(5.6, 4), cot = m(e(10, 10), e(6, -.5)), pul = m(e(11.5, 11.5), e(2, -7));
    g.peca(k => { k.mecha([cot, pul], 3.4, 3.2, c.s); k.mecha([[cot[0] + (pul[0] - cot[0]) * .55, cot[1] + (pul[1] - cot[1]) * .55], [cot[0] + (pul[0] - cot[0]) * .75, cot[1] + (pul[1] - cot[1]) * .75]], 3.6, 3.6, c.c); cola(k, ['.ss.', 'ssss', 'ssss', '.sS.'], Math.round(pul[0] - 1.5), Math.round(pul[1] - 3), c); }, PT);
    g.peca(k => { k.mecha([om, [om[0] + (cot[0] - om[0]) * .85, om[1] + (cot[1] - om[1]) * .85]], 4.4, 4, c.P); k.linha([[om[0], om[1] + .8], [cot[0] - s, cot[1] + 1]], c.r, true); }, PT);
  }
  alarga(g, o, 19.5);
  g.peca(k => {
    cabeca(k, o, c, 'F', 11, hy);
    if (festa) { for (const x of [15, 21]) { k.ret(c.s, x, hy + 11, 4, 3); k.ret(PT, x + 1, hy + 11, 2, 1); k.poe(x, hy + 12, PT); k.poe(x + 3, hy + 12, PT); } k.ret('#ffffff', 18, hy + 13, 4, 1); k.ret('#7a1e26', 18, hy + 14, 4, 1); k.ret('#d8606a', 19, hy + 14, 2, 1); }
    else if (t > .86 && t < .95) for (const x of [16, 22]) { k.ret(c.s, x, hy + 11, 2, 3); k.ret(PT, x, hy + 13, 2, 1); }
  }, PT);
}
function costas(g, o, c, t) {
  const s = Math.sin(t * 2 * Math.PI), m = (a, b) => a + (b - a) * (s + 1) / 2;
  for (const [k, y] of [[-1, m(CHAO, 49)], [1, m(49, CHAO)]]) {
    g.peca(q => q.mecha([[20 + k * 2.8, 40], [20 + k * 6.5, (40 + y) / 2 - .5], [20 + k * 6.5, y - 3]], 5, 4.6, c.j), PT);
    g.peca(q => cola(q, ['.BBBB.', 'BBBBBB', 'bbbbbb'], Math.round(20 + k * 6.5) - 3, Math.round(y) - 3, c), PT);
  }
  g.peca(k => { cola(k, TRONCO_C, 14, 29, c); k.ret(c.j, 16, 39, 8, 1); }, PT);
  for (const [k, y] of [[-1, m(18, 25)], [1, m(25, 18)]]) braco(g, c, [20 + k * 5.6, 31.5], [20 + k * 11, y + 9], [20 + k * 10.5, y], 'punho', false);
  g.peca(k => cola(k, ['yyyyyyyyyyyy', '.yyyzzyyyyY.', '..YyyyyyyY..', '....YyyY....', '.....YY.....'], 14, 26, c), PT);
  alarga(g, o, 19.5);
  g.peca(k => cabeca(k, o, c, 'C', 11, 11), PT);
}
export function heroi(o, pose, extra, ACOES) {
  o = { ...o, corte: CABECAS[o.corte] ? o.corte : 'curto', capacete: extra.capacete };
  const c = tintas(o), g = vazio(), t = extra.t; topoCapacete = null;
  if (o.corte === 'convidada') Object.assign(c, { Y: '#d01f1f', z: '#2f9950', m: '#1c2a5e' }); // lenço de líder
  if (pose === 'frente' || pose === 'festa') frente(g, o, c, { t, festa: pose === 'festa', um: extra.um, dy: extra.dy || 0 });
  else if (pose === 'atirar') atirar(g, o, c, t ?? [.28, .6, .8][extra.i ?? 1]);
  else if (pose === 'rastejar') rastejar(g, o, c, t || 0);
  else if (pose === 'escalar') costas(g, o, c, t || 0);
  else perfil(g, o, c, { ...(AR[pose] || ACOES[pose])(t || 0), pisca: pose === 'lado' && t > .86 && t < .95 });
  if (extra.capacete && topoCapacete) capacete(g, extra.capacete, topoCapacete);
  estica(g, o);
  return dobra(g);
}
function dobra(g) {
  const LG = g.w, AL = g.h, cv = document.createElement('canvas'); cv.width = LG * 2; cv.height = AL * 2; const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(g.tela(), 0, 0, LG * 2, AL * 2);
  return cv;
}
// Visto de cima, engatinhando para CIMA da tela (o jogo gira). Canvas 64x72.
export function deCima({ pele = '#c98a5c', cabelo = '#2a1b14', classe = '#2f6fd0', corte = 'curto', iris } = {}, t = 0) {
  if (!CABECAS[corte]) corte = 'curto';
  const c = tintas({ pele, cabelo, classe, iris }), g = new Grade(32, 36), s = Math.round(Math.sin(t * 2 * Math.PI) * 2), longo = CABECAS[corte].F.length > 16 && corte !== 'trancas';
  for (const k of [-1, 1]) {
    const f = k * s, x = v => 15.5 + k * v;
    g.peca(q => q.mecha([[x(3), 24], [x(4.5), 28 + f], [x(3.8), 31 + f]], 4.6, 4, c.j), PT);
    g.peca(q => { q.ret(c.B, Math.round(x(3.8)) - 1, 31 + f, 4, 3); q.ret(c.b, Math.round(x(3.8)) - 1, 33 + f, 4, 1); }, PT);
    g.peca(q => { q.mecha([[x(7.5), 14], [x(9), 9 - f], [x(7.5), 5 - f]], 3.4, 3.2, c.s); q.elipse(x(7.5), 4 - f, 1.8, 1.8, c.s); }, PT);
    g.peca(q => { q.mecha([[x(4), 17], [x(8), 13]], 5.4, 4.4, c.P); q.linha([[x(5), 17], [x(8.6), 14]], c.r, true); }, PT);
  }
  g.peca(q => cola(q, ['..WWWWWWWW..', '.WWWWWWWWWW.', '.WWWWddWWWv.', '.WWWddddWWv.', '.WWddWWddWv.', '.WWWWddWWWv.', '.WWWddddWWv.', '.WWddWWddvv.', '..WWWWWWvv..', '..jjjjjjjj..'], 10, 15, c), PT);
  g.peca(q => cola(q, ['yyyyyyyyyy', '.yyzzyyyY.', '..YyyyyY..', '...YyyY...', '....YY....'], 11, 13, c), PT);
  if (longo) g.peca(q => cola(q, ['hhghhhhhhH', 'hhghhghhhH', 'hhghhghhhH', '.hghhghhH.', '.hhhhghhH.', '..hhhhhH..', '...hh.H...'].map((l, j) => corte === 'convidada' && j > 2 ? l.replace(/[hgH]/g, 'z') : l), 11, 13, corte === 'convidada' ? { ...c, z: '#e6ba6c' } : c), PT);
  if (corte === 'puffs') for (const k of [-1, 1]) g.peca(q => q.elipse(15.5 + k * 6, 6, 3, 3, c.h), PT);
  if (corte === 'trancas') for (const k of [-1, 1]) g.peca(q => { q.mecha([[15.5 + k * 4, 11], [15.5 + k * 6, 16], [15.5 + k * 5, 20]], 2.6, 2, c.h); q.ret(c.c, Math.round(15.5 + k * 5), 18, 1, 1); }, PT);
  const v = corte === 'cachos' ? 1.6 : corte === 'cacheado' ? .6 : 0;
  g.peca(q => { q.elipse(15.5, 9.5, 5.6 + v, 5.8 + v, c.h); for (let y = 3; y < 17; y++) for (let x = 8; x < 24; x++) if (q.le(x, y)) q.poe(x, y, x + y > 30 ? c.H : fio(c, 'h', x, y)); q.linha([[12.5, 7], [15, 5.5]], c.g, true); }, PT);
  return dobra(g);
}
