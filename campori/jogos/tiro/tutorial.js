import { entre, mistura, CHAO } from '../../comum/tutorial.js';
import { desenhaAlvo } from './alvo.js';
import { diretor } from '../../comum/diretor.js';
const X = 178, Y = 84;
function alvo(d) { d.fundo('#4f6a34'); d.linha([[X - 40, CHAO + 8], [X, Y]], '#6d4128', 8); d.linha([[X + 40, CHAO + 8], [X, Y]], '#6d4128', 8); d.g.drawImage(d.sprite('tut-alvo', () => desenhaAlvo(140)), X - 70, Y - 70); }
function mira(d, x, y, folego) {
  for (const [c, l] of [['#2a1430', 5], ['#fff', 2.5]]) { d.anel(x, y, 11, c, l); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) d.linha([[x + a * 7, y + b * 7], [x + a * 17, y + b * 17]], c, l); }
  if (folego !== undefined) { d.g.strokeStyle = '#ffc83d'; d.g.lineWidth = 5; d.g.beginPath(); d.g.arc(x, y, 23, -1.57, -1.57 + 6.28 * folego); d.g.stroke(); }
}
export const tutorial = [
  { texto: 'Antes de cada flecha, responda a pergunta. Acertou? O braço treme menos.', cena(d, u) {
    d.noite(); d.pergunta('Qual é a 1ª classe?', ['Amigo', 'Guia', 'Pioneiro'], u, .45);
    d.ponteiro(mistura(290, 190, entre(u, .1, .4)), mistura(180, 76, entre(u, .1, .4)), u > .42 && u < .52); if (u > .5) d.texto('+5', 288, 60 - entre(u, .5, .75) * 26, 26, '#ffd34d');
  } },
  { texto: 'Segure FIRMAR com um dedo e arraste com o outro para mirar. O fôlego dourado acaba!', pc: 'Mire com o mouse. Segure o botão direito para firmar a mira. O fôlego dourado acaba!', dur: 5, cena(d, u) {
    alvo(d); const f = entre(u, .3, .42), a = mistura(30, 4, f), x = mistura(X + 34, X, entre(u, .4, .75)) + Math.sin(u * 50) * a, y = mistura(Y + 26, Y, entre(u, .4, .75)) + Math.cos(u * 37) * a;
    mira(d, x, y, 1 - entre(u, .35, 1.2)); d.comando('FIRMAR', 58, 160, u > .3, 'd');
    if (!d.pc) d.dedo(mistura(286, 250, entre(u, .4, .75)), mistura(150, 122, entre(u, .4, .75)), u > .38);
  } },
  { texto: 'O vento empurra a flecha: mire um pouco contra ele e solte o dedo para atirar.', pc: 'O vento empurra a flecha: mire um pouco contra ele e clique com o botão esquerdo.', cena(d, u) {
    alvo(d); d.texto('VENTO', 52, 26, 17, '#bfe6f2'); d.seta(22 + Math.sin(u * 25) * 4, 48, 82 + Math.sin(u * 25) * 4, 48, '#bfe6f2');
    const v = entre(u, .5, .68);
    if (u < .5) mira(d, X - 24 + Math.sin(u * 40) * 3, Y); else { const x = mistura(60, X, v) - Math.sin(v * 3.14) * 24, y = mistura(210, Y, v), k = mistura(46, 26, v); d.linha([[x, y], [x - k * .5, y + k]], '#2a1430', 6); d.linha([[x, y], [x - k * .5, y + k]], '#e8d2a0', 3); d.linha([[x - k * .5, y + k], [x - k * .3, y + k * .62]], '#e0483a', 6); }
    if (d.pc) d.mouse(286, 150, 'e', u > .44 && u < .56); else d.dedo(282, 140, u < .48);
    if (u > .7) d.texto('+10', X + 82, 40, 28, '#ffd34d');
  } },
  { texto: 'Junte 51 pontos em 5 flechas e o diretor cai no tanque!', fixo: .4, cena(d, u) {
    d.fundo(); const n = Math.min(51, Math.round(entre(u, 0, .5) * 51)), q = entre(u, .55, .72);
    d.caixa(170, 104, 124, 86, '#5fb4de'); const spr = q > 0 ? (q < 1 ? 'caindo' : 'joinha') : 'desconfiado';
    if (q < .02) { d.linha([[190, 84], [306, 84]], '#2a1430', 11); d.linha([[190, 84], [306, 84]], '#c99a58', 7); }
    d.linha([[304, 84], [304, 188]], '#6d4128', 8);
    d.g.drawImage(d.sprite('tut-dir' + spr, () => diretor(spr)), 200, 30 + q * 38); d.g.globalAlpha = .78; d.caixa(170, 134, 124, 56, '#3f8fc8'); d.g.globalAlpha = 1;
    if (q > .8) for (let i = 0; i < 9; i++) d.bola(178 + i * 13, 132 - Math.abs(Math.sin(i * 2 + u * 20)) * 26 * (1 - entre(u, .75, 1)), 4, '#cfefff');
    d.caixa(24, 40, 28, 144, '#2a1430', '#fff3da'); d.g.fillStyle = '#ffc83d'; d.g.fillRect(28, 180 - 136 * n / 51, 20, 136 * n / 51); d.texto(`${n}/51`, 88, 112, 24, '#ffd34d');
    if (q === 1) d.texto('TCHIBUM!', 110, 24, 28, '#ffd34d');
  } },
];
