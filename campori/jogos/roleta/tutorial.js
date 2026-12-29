import { entre, mistura, CHAO } from '../../comum/tutorial.js';
import { roda, foguete, alvo } from './arte.js';
const nave = (d, x, y, a) => { const g = d.g; g.save(); g.translate(x, y); g.rotate(a); g.drawImage(d.sprite('tut-fog', foguete), -32, -15, 64, 30); g.restore(); };
const kit = (d, x) => d.g.drawImage(d.sprite('tut-kit', alvo), x - 52, CHAO - 10, 104, 34);
const base = d => { d.linha([[46, CHAO + 4], [62, 132]], '#2a1430', 8); d.linha([[80, CHAO + 4], [62, 132]], '#2a1430', 8); d.linha([[46, CHAO + 4], [62, 132]], '#d0a45a', 5); d.linha([[80, CHAO + 4], [62, 132]], '#d0a45a', 5); };
export const tutorial = [
  { texto: 'Gire a roleta. Ela sorteia uma classe e você responde uma pergunta sobre ela.', pc: 'Gire a roleta (botão GIRAR, arrastando a roda ou Espaço) e responda com o mouse ou com as teclas 1 a 4.', dur: 5, cena(d, u) {
    d.fundo(); const g = d.g, a = u < .2 ? 0 : entre(u, .2, .85) ** .6 * 6.283 * 3; g.save(); g.translate(112, 98); g.rotate(a); g.drawImage(d.sprite('tut-roda', () => roda([])), -90, -90, 180, 180); g.restore();
    g.fillStyle = '#fff3da'; g.strokeStyle = '#2a1430'; g.lineWidth = 3; g.beginPath(); g.moveTo(100, 4); g.lineTo(124, 4); g.lineTo(112, 26); g.closePath(); g.stroke(); g.fill();
    d.botao('GIRAR', 256, 150, 96, 38, u > .12 && u < .24); if (u < .4) d.ponteiro(276, 156, u > .12 && u < .24); if (u > .87) { d.caixa(212, 46, 90, 56, '#fff3da'); d.texto('?', 257, 76, 38, '#b42d22', false); }
  } },
  { texto: 'Depois vem o foguete: segure BOMBEAR para dar pressão e arraste o ângulo.', pc: 'Depois vem o foguete: segure Espaço para bombear e mude o ângulo com as setas ou a roda do mouse.', dur: 5, cena(d, u) {
    d.fundo(); base(d); const p = entre(u, .08, .48), a = mistura(-.45, -.85, entre(u, .58, .85)); nave(d, 72, 120, a); d.quem('bombear', 146, CHAO + 4, { t: u < .5 ? u * 10 : .75, espelho: true });
    for (let i = 1; i < 6; i++) d.bola(72 + Math.cos(a) * (34 + i * 13), 120 + Math.sin(a) * (34 + i * 13), 3, '#fff6d0');
    d.texto('Pressão', 250, 24, 16); d.caixa(200, 36, 100, 20, '#2a1430', '#fff3da'); d.g.fillStyle = '#ffc83d'; d.g.fillRect(203, 39, 94 * p * .7, 14); d.texto('Ângulo', 250, 76, 16); d.linha([[204, 98], [296, 98]], '#2a1430', 7); d.linha([[204, 98], [296, 98]], '#fff3da', 3); const x = mistura(222, 262, entre(u, .58, .85)); d.bola(x, 98, 9, '#ffc83d');
    d.botao(d.pc ? 'Espaço' : 'BOMBEAR', 250, 146, 106, 36, u < .5); if (u > .54) { if (d.pc) d.cursor(x, 98, true); else d.dedo(x, 98, true); } else if (!d.pc) d.dedo(284, 152, true);
  } },
  { texto: 'Olhe o vento e toque em LANÇAR. Tente cair no kit de cordas! São 2 lançamentos.', pc: 'Olhe o vento e aperte LANÇAR (ou Enter). Tente cair no kit de cordas! São 2 lançamentos.', cena(d, u) {
    d.fundo(); kit(d, 250); base(d); const k = Math.max(0, Math.min(1, (u - .25) / .45)), x = mistura(72, 250, k), y = mistura(120, CHAO, k) - 330 * k * (1 - k), a = Math.atan2(48 - 330 * (1 - 2 * k), 178);
    d.texto('VENTO', 42, 20, 16, '#bfe6f2'); d.seta(18, 40, 66, 40, '#bfe6f2'); if (k < 1) nave(d, x, y, k ? a : -.85); else { d.texto('+20', 250, 130 - entre(u, .7, .85) * 24, 28, '#ffd34d'); }
    d.botao('LANÇAR', 256, 36, 100, 36, u > .16 && u < .27); if (u < .4) d.ponteiro(282, 42, u > .16 && u < .27);
  } },
  { texto: 'Cada resposta certa deixa a linha de mira do foguete mais comprida. Capriche nas perguntas!', cena(d, u) {
    d.fundo(); kit(d, 262); base(d); nave(d, 72, 120, -.85); const n = Math.min(6, u * 8 | 0), t = 3 + n * 2; for (let i = 1; i <= t; i++) { const k = .14 + i * .046; d.bola(mistura(72, 262, k), mistura(120, CHAO, k) - 330 * k * (1 - k), 3.5, '#fff6d0'); }
    d.texto(`${n} de 6 certas`, 160, 22, 22, '#a9e59a');
  } },
];
