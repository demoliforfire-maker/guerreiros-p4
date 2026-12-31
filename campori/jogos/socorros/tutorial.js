import { entre, mistura, CHAO } from '../../comum/tutorial.js?v=02a47350ad';
import { CLUBE } from '../../comum/personagem.js?v=02a47350ad';
const dupla = d => { d.fundo('#6f7a38'); d.quem('sentado', 104, CHAO + 8, { quem: { ...CLUBE.franja, classe: '#2f9950' } }); d.quem('ajoelhar', 178, CHAO + 8, { espelho: true }); };
export const tutorial = [
  { texto: 'Um colega se machucou! Primeiro, calma: segure quando o círculo cresce e solte quando ele encolhe.', pc: 'Um colega se machucou! Primeiro, calma: segure o clique (ou o Espaço) quando o círculo cresce e solte quando ele encolhe.', dur: 5, cena(d, u) {
    dupla(d); const cresce = u < .5, r = mistura(18, 44, cresce ? entre(u, 0, .5) : 1 - entre(u, .5, 1)); d.bola(230, 66, r, 'rgba(120,200,255,.55)'); d.anel(230, 66, r, '#dff3ff', 4);
    d.botao(cresce ? 'SEGURE' : 'SOLTE', 78, 40, 124, 40, cresce); d.ponteiro(104, 46, cresce);
  } },
  { texto: 'Depois, tire os perigos de perto dele.', cena(d, u) {
    dupla(d); const f = 1 - entre(u, .45, .6); if (f > 0) { d.g.globalAlpha = f; d.bola(262, CHAO + 8, 24, '#6e5e68', 6); for (const [c, r, h] of [['#d8431f', 17, 46], ['#f58a1f', 12, 34], ['#ffd23f', 7, 20]]) { d.g.fillStyle = c; d.g.beginPath(); d.g.moveTo(262 - r, CHAO + 6); d.g.quadraticCurveTo(262 - r, CHAO - h * .5, 262 + Math.sin(u * 40) * 4, CHAO - h); d.g.quadraticCurveTo(262 + r, CHAO - h * .4, 262 + r, CHAO + 6); d.g.fill(); } d.g.globalAlpha = 1; d.anel(262, CHAO - 12, 36, '#ffd34d', 3); } else d.sim(262, CHAO - 10, 1.4);
    if (u < .6) d.ponteiro(mistura(300, 264, entre(u, .05, .38)), mistura(60, CHAO - 14, entre(u, .05, .38)), u > .4);
  } },
  { texto: 'Hora de pedir ajuda: disque 192, o número do SAMU.', cena(d, u) {
    d.noite(); d.caixa(96, 4, 128, 192, '#2a2230', '#8a7098', 4); const n = ['', '1', '19', '192'][Math.min(3, u * 5 | 0)]; d.caixa(108, 12, 104, 28, '#1b3a2c', '#7ae0b0'); d.texto(n, 160, 27, 22, '#c8ffd0', false);
    const xy = i => [124 + (i % 3) * 36, 62 + (i / 3 | 0) * 38], alvos = [0, 8, 1], p = Math.min(2, u * 5 | 0), k = u * 5 % 1; for (let i = 0; i < 9; i++) { const [x, y] = xy(i); d.caixa(x - 15, y - 15, 30, 30, u < .6 && alvos[p] === i && k > .6 ? '#ffc83d' : '#fff3da'); d.texto(i + 1, x, y + 1, 18, '#2a1430', false); }
    const [x, y] = xy(alvos[p]), [ox, oy] = xy(alvos[Math.max(0, p - 1)]); if (u < .62) d.ponteiro(mistura(ox, x, entre(k, 0, .5)) + 4, mistura(oy, y, entre(k, 0, .5)) + 4, k > .6); if (n === '192') d.sim(246, 28, 1.2);
  } },
  { texto: 'Quando pedir para segurar, mantenha o dedo no botão até encher. É treino: não substitui um curso de primeiros socorros.', pc: 'Quando pedir para segurar, mantenha o clique (ou o Espaço) até encher. É treino: não substitui um curso de primeiros socorros.', cena(d, u) {
    dupla(d); const p = entre(u, .15, .8); d.caixa(40, 16, 240, 44, '#ffc83d'); d.g.fillStyle = '#a9e59a'; d.g.fillRect(43, 19, 234 * p, 38); d.texto(p === 1 ? 'Pronto!' : 'Segure…', 160, 39, 20, '#2a1430', false); if (u < .85) d.ponteiro(232, 42, u > .13); else d.sim(280, 18);
  } },
];
