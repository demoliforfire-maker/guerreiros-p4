import { entre, mistura } from '../../comum/tutorial.js?v=02a47350ad';
import { CLUBE } from '../../comum/personagem.js?v=02a47350ad';
function parede(d) {
  d.noite('#6d4a80'); const g = d.g; g.fillStyle = '#8a5a34'; g.fillRect(36, 0, 248, 200); g.fillStyle = '#74482a'; for (let y = 14; y < 200; y += 24) g.fillRect(36, y, 248, 2); d.linha([[36, 0], [36, 200]], '#d9a860', 7); d.linha([[284, 0], [284, 200]], '#d9a860', 7);
}
function apoio(d, x, y, tipo, u) {
  if (tipo === 'bom') { d.g.globalAlpha = .55; d.bola(x, y, 26, '#ffe06e'); d.g.globalAlpha = 1; }
  const dx = tipo === 'treme' ? Math.sin(u * 160) * 3 : 0; d.bola(x + dx, y + 1, 17, '#2a1420', 14); d.bola(x + dx, y, 14, tipo === 'bom' ? '#ffd34d' : tipo === 'treme' ? '#5aa0c8' : '#e0602f', 11); d.bola(x + dx - 4, y - 4, 5, 'rgba(255,255,255,.6)', 3);
  if (tipo === 'rachado') d.linha([[x - 3, y - 12], [x + 4, y - 4], [x - 4, y + 2], [x + 4, y + 12]], '#1c0c14', 3);
}
const sobe = (d, x, y, t) => { d.linha([[x, 0], [x, y - 40]], '#f0d8a0', 3); d.quem('escalar', x, y, { t, sombra: false, extra: { capacete: '#ffc83d' } }); };
export const tutorial = [
  { texto: 'Toque no apoio dourado e parado: esse é o firme.', pc: 'Clique no apoio dourado e parado: esse é o firme. No teclado, use 1, 2 e 3.', cena(d, u) {
    parede(d); const k = entre(u, .48, .78); apoio(d, 82, 70, 'rachado', u); apoio(d, 238, 64, 'treme', u); apoio(d, 176, 62, 'bom', u); sobe(d, mistura(150, 160, k), mistura(206, 136, k), mistura(.75, .25, k));
    if (u < .62) d.ponteiro(mistura(270, 178, entre(u, .1, .42)), mistura(180, 62, entre(u, .1, .42)), u > .42);
  } },
  { texto: 'Apoio que treme, está rachado ou longe demais escorrega: você perde 5 segundos.', fixo: .6, cena(d, u) {
    parede(d); const c = u > .42 ? Math.sin(entre(u, .42, .9) * 3.14) * 26 : 0; apoio(d, 82, 70, 'rachado', u); apoio(d, 238, 64, 'treme', u); d.texto('rachado', 84, 98, 16); d.texto('treme', 240, 92, 16);
    sobe(d, 160 + (u > .42 ? Math.sin(u * 40) * 5 * (1 - u) : 0), 190 + c, .25); if (u < .42) d.ponteiro(mistura(20, 82, entre(u, .05, .32)), mistura(170, 72, entre(u, .05, .32)), u > .34);
    if (u > .42) { d.nao(82, 44); d.texto('−5 s', 82, 126, 24, '#ff9a86'); }
  } },
  { texto: 'Toque bem na hora em que o anel fecha no apoio: você sobe mais rápido.', cena(d, u) {
    parede(d); const k = entre(u, .55, .72); apoio(d, 176, 62, 'bom', u); sobe(d, mistura(150, 160, k), mistura(206, 136, k), mistura(.75, .25, k));
    if (u < .56) { d.anel(176, 62, mistura(52, 19, u / .5), u > .4 ? '#fff' : 'rgba(255,246,208,.75)', u > .4 ? 5 : 3); d.ponteiro(192, 72, u > .48); } else d.texto('No ritmo!', 176, 28, 24, '#a9e59a');
  } },
  { texto: 'Cada um que chega ao topo ganha mais 8 segundos. Meta: 5 dos 7 no topo em 4 minutos!', cena(d, u) {
    d.fundo('#8a5a34'); const n = Math.min(5, 1 + (u * 7 | 0)), gente = [null, CLUBE.franja, CLUBE.cachos, CLUBE.ondulado, CLUBE.liso], cor = ['', '#cf3b32', '#2f9950', '#8d939c', '#8a2444'];
    for (let i = 0; i < n; i++) d.quem('festa', 40 + i * 60, 172, { t: u * 4 + i * .2, esc: .9, quem: gente[i] && { ...gente[i], classe: cor[i] } });
    d.texto(`${n} de 7`, 160, 26, 26, '#ffd34d'); if (n === 5) d.sim(222, 25); 
  } },
];
