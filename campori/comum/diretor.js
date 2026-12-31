// Diretor do clube, na mesma base do heroi.js: pixel do mesmo tamanho, ~1,4x a altura da criança e bem mais largo.
// Desenha em 64x80 e entrega em 128x160. DL x DA é o tamanho lógico que o cenário usa para medir.
import { Grade, mistura, escuro, claro } from './pixel.js?v=02a47350ad';
export const DL = 64, DA = 80, PE_EM_PE = 70, ASSENTO = 54; // linha dos pés (em pé) e do assento (sentado)
export const EXPRESSOES = ['tranquilo', 'desconfiado', 'susto', 'gargalhada', 'caindo', 'joinha', 'aceno', 'orgulhoso', 'risada', 'calado'];
const PT = '#120c10', PELE = '#b97a50';
const C = { s: PELE, S: mistura(PELE, '#6a2028', .28), t: claro(PELE, .24), h: '#3a2822', H: '#241715', g: '#5c4238', b: '#38251f', B: '#231614', d: '#543a30',
  W: '#efede8', v: '#c9c5c4', q: '#a9a4a8', e: '#4a4d52', P: '#24232b', p: '#43424f', r: '#c8362a', R: '#8c211c', o: '#ea6a30', y: '#f8c022', Y: '#c98a10', z: '#ffe07a',
  j: '#4b5578', J: '#343b59', l: '#6a76a0', n: '#1c2a5e', a: '#ffd860', G: '#2f9950', c: '#b9bec4', V: '#7a1f3c', x: '#7a1e26', X: '#e0707a', w: '#ffffff', k: PT, f: '#8a5c3c', F: '#5c3b2a' };
const cola = (g, m, x, y) => m.forEach((l, j) => [...l].forEach((k, i) => { if (k !== '.') g.poe(x + i, y + j, C[k]); }));
const CABECA = [
  '......hhhhhhhhhh......', '....hhghhghhghhhhh....', '...hghhghhghhhhhhhh...', '..hhhghhghhhhhhhhhHh..', '..hghhhhhhhhhhhhhhHh..', '..hhHHHHHHHHHHHHHHHh..',
  '..hHssssssssssssssHH..', '..hHstttsssssssssSHH..', '..HHsssssssssssssSHH..', 'SsHHsssssssssssssSHHsS', 'SsHHsssssssssssssSHHsS', '.sHssssssssssssssSSHs.',
  '.SHsssssssssssssSSSHS.', '..bbsssssSsSssssSSbb..', '..bbbssssSSSsssSSbBB..', '..bbdbbbbbbbbbbbbbBB..', '..bdbbbbbbbbbbbbbbBB..', '..bbbdbbbbbbbbbbbBBB..', '...bbbbbbbbbbbbbbBB...', '....bbbdbbbbbbBBBB....', '......bbbbbbBBBB......'];
function cabeca(g, x, y, expr, molhado) {
  g.peca(q => {
    cola(q, CABECA, x, y);
    const L = 5, D = 14, m = (l, a, b) => cola(q, l, x + a, y + b);
    // sobrancelha: dentro/fora = altura das pontas (a de dentro mais baixa = bravo)
    const sobr = (dentro, fora, d2 = dentro, f2 = fora) => { for (const [a, i, o, s] of [[L - 1, dentro, fora, 1], [D - 1, d2, f2, -1]]) for (let k = 0; k < 5; k++) { const u = s > 0 ? k / 4 : 1 - k / 4; q.ret(C.H, x + a + k, y + 7 + Math.round(o + (i - o) * u), 1, 2); } };
    const aberto = (a, lado = 0) => { q.ret(C.w, x + a, y + 9, 3, 4); q.ret(PT, x + a + (lado < 0 ? 0 : 1), y + 9, 2, 4); q.ret(PT, x + a, y + 9, 3, 1); if (!lado) { q.ret(PT, x + a, y + 9, 3, 4); q.ret(C.w, x + a, y + 10); } };
    const feliz = a => m(['.kk.', 'k..k'], a - (a === L ? 1 : 0), 10);
    const susto = a => { q.ret(C.w, x + a - 1, y + 9, 5, 4); q.ret(PT, x + a, y + 10, 2, 2); };
    const boca = l => m(l, 11 - Math.floor(l[0].length / 2), 15);
    const grande = ['wwwwwwww', 'xxxxxxxx', 'xxXXXXxx', '.xXXXXx.'];
    if (expr === 'tranquilo') { sobr(0, 0); aberto(L); aberto(D); boca(['wwwwww', '.xxxx.']); }
    if (expr === 'desconfiado') { sobr(2, 0, -1, -2); q.ret(PT, x + L - 1, y + 10, 5, 1); q.ret(C.w, x + L - 1, y + 11, 4, 1); q.ret(PT, x + L - 1, y + 11, 2, 1); aberto(D, -1); boca(['......', 'XXXXX.', '.....X']); }
    if (expr === 'susto') { sobr(-2, -1); susto(L); susto(D); boca(['.xxxx.', 'xxxxxx', 'xXXXXx', '.xXXx.']); }
    if (expr === 'gargalhada') { sobr(-1, 1); feliz(L); feliz(D); boca(grande); for (const [a, s] of [[L - 2, -1], [D + 3, 1]]) { q.ret('#8fdcff', x + a, y + 11, 2, 3); q.poe(x + a + (s > 0 ? 1 : 0), y + 14, '#8fdcff'); } }
    if (expr === 'risada' || expr === 'aceno') { sobr(-1, 0); feliz(L); feliz(D); boca(expr === 'risada' ? ['wwwwww', 'xXXXXx', '.xxxx.'] : grande.slice(0, 3)); }
    if (expr === 'orgulhoso') { sobr(-1, 0); aberto(L); aberto(D); boca(['wwwwwwww', 'xXXXXXXx', '.xxxxxx.']); }
    if (expr === 'caindo') { sobr(-2, 1); susto(L); susto(D); boca(['wwwwwwww', 'xxxxxxxx', 'xxxxxxxx', 'xXXXXXXx', '.xXXXXx.']); }
    if (expr === 'joinha') { sobr(-1, 0, 0, 0); aberto(L); feliz(D); boca(['wwwwwwww', 'xXXXXXXx', '.xxxxxx.']); }
    if (expr === 'calado') { sobr(-2, 0); susto(L); susto(D); }
    if (molhado) { for (const [a, b] of [[4, 6], [5, 7], [9, 6], [9, 7], [10, 8], [14, 6], [15, 7]]) q.poe(x + a, y + b, C.H); for (const [a, b] of [[7, 2], [13, 1], [17, 5], [6, 17], [15, 18]]) { q.poe(x + a, y + b, '#dff6ff'); q.poe(x + a, y + b + 1, '#7fd0f5'); } }
  }, PT);
}
function tronco(g, Y) {
  g.peca(q => {
    q.forma([[22, 30], [42, 30], [46.5, 33], [46.5, 40], [45, 46], [45, 51.5, 1], [19, 51.5, 1], [19, 46], [17.5, 40], [17.5, 33]].map(([x, y, k]) => [x, y + Y, k]), C.W);
    q.forma([[42, 38], [48, 36], [48, 53], [41, 53]].map(([x, y]) => [x, y + Y]), C.v, true); q.ret(C.q, 19, 51 + Y, 26, 1);
    for (const s of [-1, 1]) { const m = p => p.map(([x, y]) => [32 + s * x - (s < 0 ? 0 : 0), y + Y]); q.forma(m([[8, 29], [16, 31], [16, 41], [11, 41]]), C.P, true); q.linha(m([[15, 41], [11.4, 41]]), C.r, true); }
    for (const y of [43, 47]) for (let i = 0; i < 6; i++) { q.ret(C.e, 26 + i, y + 5 - i + Y, 1, 2); q.ret(C.e, 37 - i, y + 5 - i + Y, 1, 2); }
    for (const x of [21, 42]) q.ret(C.q, x, 47 + Y, 1, 1);
    cola(q, ['kkkkk', 'krrrk', 'kwrwk', '.krk.', '..k..'], 37, 36 + Y);
  }, PT);
}
// lenço de líder: amarelo, borda vermelha, listras das classes e prendedor azul com o globo
function lenco(g, Y) {
  g.peca(q => cola(q, ['yyyy........yyyy', 'ryzyyy....yyyzyr', 'rryzyyyyyyyyzyrr', '.rGyyyyyyyyyyGr.', '.rrVGyyyyyyGVrr.', '..rrcVyyyyVcrr..', '....rrGyyGrr....', '......rrrr......'], 24, 29 + Y), PT);
  g.peca(q => cola(q, ['yr..ry', 'yyrryy', 'ryr.yr', 'rr..rr'], 29, 38 + Y), PT);
  g.peca(q => cola(q, ['.nn.', 'naan', 'naan', '.nn.'], 30, 35 + Y), PT);
}
const sapato = (g, x, y) => g.peca(q => cola(q, ['..ffff..', '.fffFFF.', 'fFFFFFFF', 'kkkkkkkk'], Math.round(x) - 4, Math.round(y) - 3), PT);
const canela = (g, a, b) => { g.peca(q => { q.mecha([a, b], 6, 5.4, C.s); q.linha([[a[0] + 1.8, a[1]], [b[0] + 1.6, b[1]]], C.S, true); }, PT); g.peca(q => q.ret('#e9e6dc', Math.round(b[0]) - 3, Math.round(b[1]) - 1, 6, 2), PT); };
function pernas(g, modo) {
  if (modo === 'sentado') {
    for (const s of [-1, 1]) { const x = 32 + s * 10.5; canela(g, [x, 60], [x - s * .5, 71]); sapato(g, x - s * .5, 76); }
    return;
  }
  if (modo === 'caindo') {
    for (const [a, j, p] of [[[27, 51], [17, 57], [16, 67]], [[37, 51], [47, 59], [52, 67]]]) { canela(g, j, p); g.peca(q => { q.mecha([a, j], 9.4, 8.6, C.j); q.linha([[a[0], a[1] - 3], [j[0], j[1] - 3]], C.l, true); }, PT); sapato(g, p[0] + (p[0] > 32 ? 1 : -1), p[1] + 5); }
    g.peca(q => q.ret(C.j, 20, 49, 24, 4), PT); return;
  }
  for (const s of [-1, 1]) {
    const x = 32 + s * 6.2;
    canela(g, [x + s, 60], [x + s * 1.4, 66]); sapato(g, x + s * 2, 70);
    g.peca(q => { q.forma([[x - 6, 50, 1], [x + 6, 50, 1], [x + 6 + s, 61, 1], [x - 6 + s, 61, 1]], C.j); q.ret(C.l, Math.round(x) - 4, 53, 1, 6); q.ret(C.J, Math.round(x) + 4, 53, 1, 8); q.ret(C.J, Math.round(x + s) - 6, 60, 12, 1); }, PT);
  }
}
function colo(g) { // coxas vistas de frente, joelhos dobrados na beira da prancha
  g.peca(q => q.ret(C.j, 21, 52, 22, 3), PT);
  for (const s of [-1, 1]) { const x = 32 + s * 10; g.peca(q => { q.forma([[x - s * 7, 51], [x + s * 4, 51], [x + s * 6, 56], [x + s * 5.5, 62], [x - s * 5, 62], [x - s * 6, 56]], C.j); q.elipse(x - .5, 55.5, 4, 2.6, C.l); q.ret(C.J, x - 6, 61, 12, 2, true); }, PT); }
}
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function manga(g, om, cot) {
  g.peca(q => q.mecha([om, cot], 6.8, 6.4, C.s), PT);
  g.peca(q => { const f = lerp(om, cot, .66), dx = cot[0] - om[0], dy = cot[1] - om[1], n = Math.hypot(dx, dy) || 1; let nx = -dy / n, ny = dx / n; if (ny < 0) { nx = -nx; ny = -ny; }
    q.mecha([om, f], 9.4, 8.4, C.P); for (const [k, cor] of [[2.6, C.r], [3.4, C.R], [-1.6, C.o]]) q.linha([[om[0] + nx * k, om[1] + ny * k], [f[0] + nx * k, f[1] + ny * k]], cor, true); }, PT);
}
function mao(g, x, y, tipo) {
  const M = { aberta: ['.s.s.s..', '.s.s.s.s', '.sssssss', 'ssssssss', 'ssssssS.', '.ssssS..'], joinha: ['..ss...', '..ss...', '..ssss.', 'sssssss', 'sSSSSss', 'ssssssS', 'sSSSSs.'], solta: ['.ssss.', 'ssssss', 'ssssss', 'sSsSsS', '.S.S.S'] }[tipo || 'solta'];
  g.peca(q => cola(q, M, Math.round(x - M[0].length / 2), Math.round(y - M.length / 2 - (tipo ? 1 : 0))), PT);
}
function braco(g, om, cot, fim, tipo) {
  g.peca(q => { q.mecha([cot, fim], 6, 5.4, C.s); q.linha([[cot[0] + 1.4, cot[1] + 1.4], [fim[0] + 1.4, fim[1]]], C.S, true); }, PT);
  manga(g, om, cot); mao(g, fim[0], fim[1], tipo);
}
// sentado: true na prancha; false em pé
export function diretor(e, { sentado = true } = {}) {
  const g = new Grade(DL, DA), caindo = e === 'caindo', Y = sentado ? 2 : 0, E = (x, y) => [32 - x, y + Y], D = (x, y) => [32 + x, y + Y], om = 14.5, j = sentado ? 5 : 0;
  pernas(g, caindo ? 'caindo' : sentado ? 'sentado' : 'pe');
  tronco(g, Y); if (sentado && !caindo) colo(g);
  lenco(g, Y); cabeca(g, 21, 9 + Y, e, e === 'joinha');
  const par = (c1, f1, t1, c2 = c1, f2 = f1, t2 = t1) => { braco(g, E(om, 35), E(...c1), E(...f1), t1); braco(g, D(om, 35), D(...c2), D(...f2), t2); };
  if (e === 'tranquilo' || e === 'risada') par([20, 43], [16 - j, 50]);
  if (e === 'susto') par([23, 41], [23, 49]);
  if (e === 'caindo') par([24, 29], [24, 16], 'aberta');
  if (e === 'orgulhoso') par([22, 43], [15, 49], '', [24, 41], [24, 30], 'joinha');
  if (e === 'joinha') par([21, 43], [17, 48], '', [23, 42], [23, 32], 'joinha');
  if (e === 'aceno') par([21, 43], [15 - j / 2, 50], '', [24, 38], [24, 24], 'aberta');
  if (e === 'gargalhada') { braco(g, D(om, 35), D(22, 43), D(6, 44)); braco(g, E(om, 35), E(24, 41), E(26, 30), 'aberta'); }
  if (e === 'desconfiado') { manga(g, E(om, 35), E(18, 43)); manga(g, D(om, 35), D(18, 43)); for (const [a, b] of [[D(17, 45), E(5, 43)], [E(17, 45), D(6, 43)]]) g.peca(q => { q.mecha([a, b], 6, 5.6, C.s); q.linha([[a[0], a[1] + 2], [b[0], b[1] + 2]], C.S, true); }, PT); mao(g, ...D(8, 43)); }
  if (e === 'calado') { braco(g, E(om, 35), E(20, 43), E(15 - j, 50)); manga(g, D(om, 35), D(20, 42)); g.peca(q => q.mecha([D(20, 42), D(5, 27)], 6, 5.4, C.s), PT); g.peca(q => cola(q, ['.sssssssss.', 'SSSSSSsssss', 'sssssssssss', 'SSSSSSsssss', 'sssssssssS.', '.SSSSSssS..'], 25, 24 + Y), PT); }
  const gota = (x, y) => g.peca(q => { q.ret('#7fd0f5', x, y + 1, 3, 3); q.poe(x + 1, y, '#7fd0f5'); q.poe(x, y + 2, '#eafaff'); }, PT);
  if (e === 'susto') { gota(50, 10); gota(10, 13); } if (e === 'calado') gota(48, 11); if (e === 'joinha') { gota(12, 14); gota(50, 8); gota(8, 30); }
  if (e === 'orgulhoso') for (const [x, y] of [[9, 12], [46, 7]]) { g.ret('#ffd23f', x + 2, y, 1, 5); g.ret('#ffd23f', x, y + 2, 5, 1); g.poe(x + 2, y + 2, '#ffffff'); }
  const cv = document.createElement('canvas'); cv.width = DL * 2; cv.height = DA * 2; const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(g.tela(), 0, 0, DL * 2, DA * 2);
  return cv;
}
