import { entre, mistura } from '../../comum/tutorial.js?v=02a47350ad';
import { deCima, CLUBE } from '../../comum/personagem.js?v=02a47350ad';
import { CLASSES } from '../../comum/classes.js?v=02a47350ad';
const cor = id => CLASSES.find(c => c.id === id).cor;
function chao(d, muros) { d.noite('#7a4a2a'); for (const [x, y, w, h] of muros) { d.caixa(x, y + 4, w, h, '#4a2a18'); d.caixa(x, y, w, h, '#e2b24e'); } }
function gente(d, x, y, giro, t, quem, ativo) {
  const { classe, ...v } = d.visual(), v2 = quem || { ...v, classe: cor(classe) }, i = Math.floor(((t % 1) + 1) % 1 * 8), s = d.sprite(`tut-lab:${JSON.stringify(v2)}:${i}`, () => deCima(v2, i / 8)), g = d.g;
  if (ativo) d.anel(x, y, 34, '#fff6c0', 3); g.save(); g.translate(x, y); g.rotate(giro); g.drawImage(s, -s.width / 2, -s.height / 2); g.restore();
}
const tecla = (d, t, x, y, on) => { d.caixa(x - 13, y - 13, 26, 26, on ? '#ffc83d' : '#fff3da'); d.texto(t, x, y + 1, 16, '#2a1430', false); };
export const tutorial = [
  { texto: 'Arraste o direcional para engatinhar pelo labirinto.', pc: 'Ande com as setas ou com W, A, S e D.', cena(d, u) {
    chao(d, [[118, 0, 202, 26], [118, 98, 118, 102], [306, 26, 14, 174]]); const a = entre(u, .05, .5), b = entre(u, .5, .92), lado = u < .5;
    gente(d, mistura(146, 270, a), mistura(62, 160, b), lado ? 1.57 : 3.14, u * 5);
    if (d.pc) { tecla(d, '▲', 58, 86); tecla(d, '◀', 28, 116); tecla(d, '▼', 58, 116, !lado); tecla(d, '▶', 88, 116, lado); }
    else { d.bola(58, 116, 46, '#d9a441'); d.bola(58, 116, 42, '#15101f'); const x = lado ? 82 : 58, y = lado ? 116 : 140; d.bola(x, y, 17, '#ffc83d'); d.dedo(x, y, true); }
  } },
  { texto: 'Passe por cima das esferas para pegar. São 6, uma de cada classe: com 5 você já vence!', cena(d, u) {
    chao(d, [[0, 0, 320, 38], [0, 132, 320, 68]]); const x = mistura(-30, 350, u); CLASSES.forEach((c, i) => { const ex = 60 + i * 44, pego = x > ex - 14; if (!pego) d.esfera(c.cor, ex, 86, 12); d.anel(60 + i * 40, 168, 13, c.cor, 4); if (pego) d.esfera(c.cor, 60 + i * 40, 168, 11); });
    gente(d, x, 86, 1.57, u * 7); if (x > 60 + 4 * 44) d.texto('5: já venceu!', 160, 20, 20, '#ffd34d');
  } },
  { texto: 'TROCAR muda de participante. São 3, cada um numa entrada: cada um cuida de um lado!', pc: 'Espaço (ou 1, 2 e 3) troca de participante. São 3: cada um cuida de um lado!', cena(d, u) {
    chao(d, [[0, 0, 320, 14], [104, 14, 12, 110], [210, 14, 12, 110]]); const n = u * 3 | 0, q = [null, { ...CLUBE.liso, classe: '#cf3b32' }, { ...CLUBE.franja, classe: '#2f9950' }];
    q.forEach((v, i) => { gente(d, 52 + i * 108, 72, [1.57, 3.14, -1.57][i], i === n ? u * 6 : 0, v, i === n); d.texto(i + 1, 52 + i * 108, 122, 19, i === n ? '#ffd34d' : '#b9a0c8'); });
    const ap = u * 3 % 1 < .22; if (d.pc) { d.botao('Espaço', 160, 166, 130, 34, ap); } else { d.botao('TROCAR', 160, 164, 120, 36, ap); d.dedo(192, 170, ap); }
  } },
  { texto: 'Perdeu o caminho? Abra o Mapa. Você tem 5 minutos.', pc: 'Perdeu o caminho? A tecla M abre o mapa. Você tem 5 minutos.', cena(d, u) {
    chao(d, [[0, 0, 320, 30], [0, 120, 200, 80]]); gente(d, 90, 76, 1.57, 0); const on = u > .4; if (d.pc) tecla(d, 'M', 268, 162, on); else { d.botao('Mapa', 262, 162, 90, 36, on); d.dedo(280, 168, em2(u)); }
    if (on) { d.caixa(74, 24, 172, 116, '#15101f', '#d9a441', 4); for (const l of [[[96, 46], [150, 46], [150, 84]], [[180, 24], [180, 66], [220, 66]], [[96, 110], [130, 110]], [[180, 100], [222, 100]]]) d.linha(l, '#8a6a3a', 5); d.bola(118, 74, 7, '#fff6c0'); d.bola(206, 44, 7, cor('companheiro')); d.bola(206, 122, 7, cor('pesquisador')); d.bola(160, 116, 6, '#b9a0c8'); }
    d.texto('5:00', 36, 18, 20, '#ffd34d');
  } },
];
const em2 = u => u > .36 && u < .52;
