import { entre, mistura, CHAO } from '../../comum/tutorial.js?v=02a47350ad';
import { CLUBE } from '../../comum/personagem.js?v=02a47350ad';
const X = 104, PISTA = CHAO - 26;
const chao = (d, u) => { d.fundo('#a9713f'); d.g.fillStyle = '#a9713f'; d.g.fillRect(0, PISTA, 320, 60); d.g.fillStyle = '#7f5230'; for (let i = 0; i < 9; i++) d.g.fillRect(((i * 47 - u * 520) % 420 + 420) % 420 - 40, PISTA + 8 + i % 3 * 6, 14, 3); };
export const tutorial = [
  { texto: 'Você corre sozinho. Toque em PULAR para passar o madeirite e a lama. Segure para pular mais alto.', pc: 'Você corre sozinho. Pule com o botão esquerdo do mouse, Espaço ou seta para cima. Segure para pular mais alto.', cena(d, u) {
    chao(d, u); const x = mistura(350, -60, u), p = Math.max(0, Math.min(1, (u - .42) / .34)), y = 200 * p * (1 - p); d.caixa(x - 13, PISTA - 32, 26, 34, '#d9a860'); d.linha([[x - 11, PISTA - 18], [x + 11, PISTA - 18]], '#8a5a34', 3);
    d.quem(p > 0 && p < 1 ? 'pular' : 'correr', X, PISTA + 4 - y, { t: u * 6, sombra: !y }); d.comando('▲ PULAR', 256, d.pc ? 158 : 172, u > .4 && u < .56);
  } },
  { texto: 'Nas cordas, segure ABAIXAR até passar tudo. Se soltar antes, você bate.', pc: 'Nas cordas, segure o botão direito do mouse (ou a seta para baixo) até passar tudo. Se soltar antes, você bate.', cena(d, u) {
    chao(d, u); const x = mistura(340, -330, u), on = u > .24 && u < .82; for (let i = 0; i < 4; i++) d.linha([[x + i * 76, PISTA + 2], [x + i * 76, PISTA - 74]], '#d0a45a', 6);
    d.quem(on ? 'rastejar' : 'correr', X, PISTA + 4, { t: u * 6 }); for (const h of [72, 63]) d.linha([[x, PISTA - h], [x + 228, PISTA - h]], '#f0d8a0', 3); d.comando('▼ ABAIXAR', 66, d.pc ? 158 : 172, on, 'd', 112);
  } },
  { texto: 'No sarrafo, pendeu para um lado? Toque no lado oposto.', pc: 'No sarrafo, pendeu para um lado? Aperte o lado oposto: botões do mouse ou setas.', cena(d, u) {
    chao(d, 0); d.caixa(0, PISTA - 14, 320, 12, '#f0c478'); const b = u < .4 ? entre(u, .05, .4) * .8 : u < .5 ? mistura(.8, 0, entre(u, .4, .5)) : u < .85 ? -entre(u, .52, .85) * .8 : mistura(-.8, 0, entre(u, .85, .95));
    d.quem('equilibrar', 160, PISTA - 10, { t: u * 3, giro: b * .5, sombra: false }); d.caixa(90, 14, 140, 16, '#e9b41c'); d.g.fillStyle = '#4fae62'; d.g.fillRect(134, 16, 52, 12); d.caixa(156 + b * 66, 8, 8, 28, '#fff3da');
    const e = u > .36 && u < .5, f = u > .81 && u < .95; if (d.pc) { d.mouse(160, 172, e ? 'e' : 'd', e || f); } else { d.botao('◀', 52, 172, 76, 36, e); d.botao('▶', 268, 172, 76, 36, f); d.dedo(u < .55 ? 64 : 280, 178, e || f); }
  } },
  { texto: 'Na ponte e no pneu, toque quando os círculos se juntarem. No pneu: UM na esquerda, DOIS na direita.', pc: 'Na ponte e no pneu, aperte quando os círculos se juntarem. No pneu: UM no lado esquerdo, DOIS no direito.', dur: 5, cena(d, u) {
    chao(d, u); const i = u < .5 ? 0 : 1, k = u * 2 % 1, on = k > .72 && k < .9, x = i ? 268 : 52; d.quem('carregar', 110, PISTA + 4, { t: u * 4 }); d.quem('carregar', 210, PISTA + 4, { t: u * 4, espelho: true, quem: { ...CLUBE.franja, classe: '#cf3b32' } });
    d.bola(160, PISTA - 30, 27, '#1b1620'); d.bola(160, PISTA - 30, 12, '#6e6474'); d.bola(160, 44, 24, on ? '#6fe08a' : 'rgba(42,20,48,.85)'); d.anel(160, 44, 24, '#fff3da', 4); d.anel(160, 44, mistura(70, 24, Math.min(1, k / .78)), '#ffc83d', 4); d.texto(i ? 'DOIS' : 'UM', 160, 45, 16);
    if (d.pc) d.mouse(160, 174, i ? 'd' : 'e', on); else { d.botao('① UM', 52, 172, 84, 36, on && !i); d.botao('DOIS ②', 268, 172, 84, 36, on && !!i); d.dedo(x + 14, 178, on); }
  } },
];
