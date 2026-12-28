// O braço e o vento, sem tela: o jogo desenha com isto e o robô do testes/tiro.cjs calibra com isto.
// Tudo em frações do raio do alvo.
export const CANSA = 4.5; // segundos mirando até o braço cansar

export function sorteiaVento(flecha, rnd = Math.random) {
  if (flecha < 2) return { x: 0, y: 0, forca: 0 };
  const forca = 1 + (rnd() * 3 | 0), ang = (rnd() < .5 ? 0 : Math.PI) + (rnd() - .5) * 1.1;
  return { x: Math.cos(ang) * forca * VENTO, y: Math.sin(ang) * forca * VENTO, forca, ang };
}
export const VENTO = .15; // desvio por nível de força

// para onde a mão balança t segundos depois de puxar o arco (flecha 1 a 5); nunca para
// firme (0 a 1): o quanto está segurando a mira (botão direito ou Shift); mirando: segundos de braço esticado sem firmar
export const FOLEGO = 3.5, FIRMA = .84; // segundos que dá para segurar; quanto do balanço some
export function balanco(t, { flecha, certo, semente, firme = 0, mirando = t }) {
  const cansaco = Math.max(0, mirando - CANSA), A = (certo ? .54 : .95) * (1 + .12 * (flecha - 1)) * (1 + Math.min(1, .45 * cansaco)) * (1 - FIRMA * firme);
  const s = (t + semente) * (certo ? 2.1 : 2.9), treme = Math.min(.09, .05 * cansaco) * (1 - firme) * Math.sin(t * 23);
  return {
    x: A * (.75 * Math.sin(s) + .45 * Math.sin(s * 1.73 + 1)) + treme,
    y: A * (.7 * Math.sin(s * 1.31 + 2) + .4 * Math.sin(s * 2.47)) + treme,
  };
}
