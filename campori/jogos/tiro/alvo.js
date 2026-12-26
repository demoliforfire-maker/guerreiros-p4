// Uma tabela só: desenha os anéis e calcula os pontos.
export const RAIO = 1.45; // raio do alvo, em unidades do cenário
export const ANEIS = [ // do centro para fora; raio em fração de RAIO
  [10, .1, '#ffd93b'], [9, .2, '#ffc61a'], [8, .3, '#e8432f'], [7, .4, '#c92f22'], [6, .5, '#2f8fd8'],
  [5, .6, '#2470b5'], [4, .7, '#34303a'], [3, .8, '#221f27'], [2, .9, '#f4efe2'], [1, 1, '#ddd5c2'],
];
export const anel = d => ANEIS.find(a => d <= a[1] * RAIO);
export const pontos = d => anel(d)?.[0] ?? 0;

export function desenhaAlvo(n = 200) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = n;
  const ctx = cv.getContext('2d'), m = n / 2;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const d = Math.hypot(x + .5 - m, y + .5 - m) / m * RAIO;
    const a = anel(d);
    if (!a) continue;
    const borda = anel(d + RAIO * 1.3 / n) !== a;
    ctx.fillStyle = borda ? (a[0] === 3 || a[0] === 4 ? '#8d8794' : '#3a2a20') : a[2];
    ctx.fillRect(x, y, 1, 1);
    if (!borda && (x * 7 + y * 13) % 11 === 0) { ctx.fillStyle = 'rgba(70,30,10,.13)'; ctx.fillRect(x, y, 1, 1); }
  }
  ctx.fillStyle = '#5a3a14'; ctx.fillRect(m - 1, m - 4, 2, 8); ctx.fillRect(m - 4, m - 1, 8, 2);
  return cv;
}
