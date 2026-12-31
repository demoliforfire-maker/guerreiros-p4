import { entre, mistura, CHAO } from '../../comum/tutorial.js?v=02a47350ad';
import { CLASSES } from '../../comum/classes.js?v=02a47350ad';
const ORDEM = [3, 0, 5, 1, 4, 2];
function arma(d, bx, by, cor) {
  const el = (x, y) => { d.linha([[x, y], [bx, by]], '#3a1008', 7); d.linha([[x, y], [bx, by]], '#e0602f', 4); };
  el(134, 92); d.linha([[120, CHAO + 6], [120, 128]], '#2a1430', 13); d.linha([[106, 94], [120, 128], [134, 92]], '#2a1430', 12); d.linha([[120, CHAO + 6], [120, 128]], '#d0a45a', 8); d.linha([[106, 94], [120, 128], [134, 92]], '#d0a45a', 7);
  if (cor) d.esfera(cor, bx, by, 11); el(106, 94);
}
const aro = (d, x, y, n) => { d.linha([[x, 0], [x, y - 20]], '#e8d2a0', 3); d.anel(x, y, 21, '#2a1430', 9); d.anel(x, y, 21, '#d9a860', 5); d.texto(n + 'º', x, y + 37, 17); };
export const tutorial = [
  { texto: 'Escolha a esfera da vez, na ordem das classes: Amigo, Companheiro, Pesquisador, Pioneiro, Excursionista e Guia.', pc: 'Clique na esfera da vez (ou teclas 1 a 6), na ordem das classes: Amigo, Companheiro, Pesquisador, Pioneiro, Excursionista e Guia.', dur: 5, cena(d, u) {
    d.fundo(); d.texto('Qual vem primeiro?', 160, 30, 22); d.caixa(12, 82, 296, 66, 'rgba(38,20,46,.95)', '#ffc93c');
    ORDEM.forEach((c, i) => { const x = 38 + i * 49, on = c === 0 && u > .5; if (on) d.caixa(x - 23, 88, 46, 54, '#5a3a70', '#fff6d0'); d.esfera(CLASSES[c].cor, x, 108, 11); d.texto(CLASSES[c].nome.slice(0, 5) + (CLASSES[c].nome.length > 5 ? '.' : ''), x, 131, 13, '#fff3da', false); });
    d.ponteiro(mistura(290, 90, entre(u, .1, .45)), mistura(186, 112, entre(u, .1, .45)), u > .46 && u < .58); if (u > .55) d.sim(87, 78);
  } },
  { texto: 'Arraste o dedo para trás, mire pelos pontinhos e solte.', pc: 'Segure o botão esquerdo, puxe para trás, mire pelos pontinhos e solte. O botão direito cancela.', cena(d, u) {
    d.fundo(); aro(d, 272, 70, 1); const p = entre(u, .1, .5), v = Math.max(0, (u - .58) / .24), solto = v > 0, cor = CLASSES[0].cor, bx = solto ? 118 : mistura(116, 58, p), by = solto ? 96 : mistura(98, 136, p);
    const em = k => [mistura(118, 272, k), 96 - 26 * k - 60 * 4 * k * (1 - k) * .5];
    d.quem('puxar', solto ? 60 : bx - 26, CHAO + 4); if (!solto && u > .3) for (let i = 1; i < 9; i++) d.bola(...em(i / 11), 3, '#fff6d0');
    arma(d, bx, by, solto ? null : cor); if (solto) d.esfera(cor, ...em(Math.min(1, v)), 11);
    if (!solto) d.ponteiro(bx + 4, by + 4, true); if (v >= 1) d.sim(300, 40);
  } },
  { texto: 'Encaixe as 6 em 3 minutos. Acertar de primeira vale mais!', cena(d, u) {
    d.fundo(); const n = Math.min(6, u * 8 | 0); CLASSES.forEach((c, i) => { const x = 35 + i * 50; aro(d, x, 74, i + 1); if (i < n) d.esfera(c.cor, x, 74, 14); });
    d.quem('festa', 160, 196, { t: u * 4, esc: .75 }); d.texto('3:00', 42, 160, 24, '#ffd34d'); if (n === 6) d.sim(290, 158, 1.3);
  } },
];
