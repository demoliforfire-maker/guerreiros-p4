import { entre, mistura } from '../../comum/tutorial.js?v=02a47350ad';
import { pinta, peca } from '../../comum/pintura.js?v=02a47350ad';
import { ICONES } from './icones.js?v=02a47350ad';
const icone = (d, id, x, y, esc = 1) => { const s = d.sprite('i:' + id, () => pinta(() => peca(q => ICONES[id](q, 21, 19), { s: 1 }), 42, 38)); d.g.drawImage(s, x - 21 * esc, y - 19 * esc, 42 * esc, 38 * esc); };
function bolsa(d, x, giro = 0, acende = -1) {
  const g = d.g; g.save(); g.translate(x, 184); g.rotate(giro); d.caixa(-62, -168, 124, 168, '#4f7a3a'); d.caixa(-54, -158, 108, 150, '#c9b07a');
  ['EM CIMA', 'COSTAS', 'EMBAIXO'].forEach((n, i) => { if (acende === i) { g.fillStyle = 'rgba(255,240,140,.8)'; g.fillRect(-52, -156 + i * 50, 104, 47); } d.texto(n, 0, -146 + i * 50, 13, ['#a9e59a', '#ffc0a8', '#bcd0ff'][i]); if (i) d.linha([[-53, -158 + i * 50], [53, -158 + i * 50]], '#e0602f', 3); });
  return () => g.restore();
}
const cartao = (d, id, x, y) => { d.caixa(x - 28, y - 25, 56, 50, '#fff3da', '#b9780c', 3); if (id) icone(d, id, x, y); };
export const tutorial = [
  { texto: 'Arraste cada coisa para o lugar certo: em cima o que usa muito, nas costas o que pesa.', pc: 'Arraste cada coisa com o mouse para o lugar certo: em cima o que usa muito, nas costas o que pesa.', cena(d, u) {
    d.noite('#4a6a80'); const k = entre(u, .22, .62), solto = u > .66; bolsa(d, 222, 0, u > .45 && !solto ? 0 : -1)(); cartao(d, u < .2 ? 'lanterna' : null, 50, 56); cartao(d, 'agua', 116, 56); cartao(d, 'roupas', 50, 122); cartao(d, 'saco', 116, 122);
    const x = mistura(50, 226, k), y = mistura(56, 56, k) - Math.sin(k * 3.14) * 14; if (u >= .2) icone(d, 'lanterna', x, y); if (!solto) d.ponteiro(x + 8, y + 8, u > .18); else { d.sim(290, 48); d.texto('+5', 290, 22, 22, '#ffd34d'); }
  } },
  { texto: 'Nem tudo vai para o acampamento! O que não precisa fica em casa.', cena(d, u) {
    d.noite('#4a6a80'); d.caixa(60, 124, 200, 62, '#5a3a6a', '#ffc93c', 4); d.texto('DEIXAR EM CASA', 160, 112, 18); const k = entre(u, .2, .6); d.caixa(124, 18, 72, 60, '#fff3da', '#b9780c', 3); const y = mistura(48, 158, k); icone(d, 'videogame', 160, y, 1.3);
    if (u < .66) d.ponteiro(170, y + 8, u > .16); else d.sim(236, 128);
  } },
  { texto: 'Divida o peso entre o lado esquerdo e o direito, para a mochila não ficar torta.', cena(d, u) {
    d.noite('#4a6a80'); const k = entre(u, .5, .75), t = mistura(.16, 0, k), fim = bolsa(d, 160, t); icone(d, 'agua', 28, -84); icone(d, 'calcado', 30, -30); if (k > .9) icone(d, 'pessoais', -28, -84), icone(d, 'saco', -30, -30); fim();
    if (k > 0 && k <= .9) { icone(d, 'pessoais', mistura(30, 132, k), 90); icone(d, 'saco', mistura(30, 130, k), 150); } else if (!k) { icone(d, 'pessoais', 34, 90); icone(d, 'saco', 34, 150); }
    d.caixa(228, 10, 84, 16, '#26142e', '#fff3da'); d.g.fillStyle = '#2f9950'; d.g.fillRect(256, 13, 28, 10); d.caixa(266 + t * 180, 5, 7, 26, '#ffc93c'); k > .95 ? d.sim(288, 62) : d.nao(288, 62);
  } },
];
