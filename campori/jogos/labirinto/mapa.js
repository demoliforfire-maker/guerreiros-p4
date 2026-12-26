// Labirinto: geração e caminhos, sem DOM (o jogo e o teste usam o mesmo).
export const COLS = 13, LINS = 9;
export const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // cima, direita, baixo, esquerda; bit 1<<d = passagem aberta

export const vizinho = (i, d) => {
  const x = i % COLS + DIRS[d][0], y = (i / COLS | 0) + DIRS[d][1];
  return x < 0 || y < 0 || x >= COLS || y >= LINS ? -1 : y * COLS + x;
};
const saidas = (abre, i) => [0, 1, 2, 3].filter(d => abre[i] & 1 << d);

export function distancias(abre, de) {
  const dist = Array(abre.length).fill(-1), fila = [de]; dist[de] = 0;
  for (const i of fila) for (const d of saidas(abre, i)) { const j = vizinho(i, d); if (dist[j] < 0) { dist[j] = dist[i] + 1; fila.push(j); } }
  return dist;
}
export function caminho(abre, de, ate) { // casas depois de `de` até `ate`
  const dist = distancias(abre, ate), sai = [];
  for (let i = de; i !== ate;) { i = saidas(abre, i).map(d => vizinho(i, d)).find(j => dist[j] === dist[i] - 1); sai.push(i); }
  return sai;
}
// comprimento do beco que começa na casa sem saída i (até o primeiro cruzamento)
export function beco(abre, i) {
  if (saidas(abre, i).length !== 1) return 0;
  let n = 0, veio = -1;
  while (n < abre.length) {
    const s = saidas(abre, i).filter(d => vizinho(i, d) !== veio);
    if (n && s.length !== 1) break;
    veio = i; i = vizinho(i, s[0]); n++;
  }
  return n;
}

export function gera(rnd = Math.random) {
  const N = COLS * LINS, abre = new Uint8Array(N), sorteia = a => a[rnd() * a.length | 0];
  const liga = (i, d) => { abre[i] |= 1 << d; abre[vizinho(i, d)] |= 1 << (d + 2) % 4; };
  const fechadas = i => [0, 1, 2, 3].filter(d => vizinho(i, d) >= 0 && !(abre[i] & 1 << d));
  // árvore que cresce: quase sempre da ponta, às vezes do meio (mais cruzamentos)
  const vista = new Set([rnd() * N | 0]), ativas = [...vista];
  while (ativas.length) {
    const k = rnd() < .7 ? ativas.length - 1 : rnd() * ativas.length | 0, i = ativas[k];
    const livres = [0, 1, 2, 3].filter(d => vizinho(i, d) >= 0 && !vista.has(vizinho(i, d)));
    if (!livres.length) { ativas.splice(k, 1); continue; }
    const d = sorteia(livres); liga(i, d); vista.add(vizinho(i, d)); ativas.push(vizinho(i, d));
  }
  // atalhos: abre a maioria dos becos e algumas paredes soltas; nenhum beco passa de 3 casas
  for (let i = 0; i < N; i++) if (saidas(abre, i).length === 1 && rnd() < .65) liga(i, sorteia(fechadas(i)));
  for (let k = 0; k < 7;) { const i = rnd() * N | 0, f = fechadas(i); if (f.length) { liga(i, sorteia(f)); k++; } }
  for (let i = 0; i < N; i++) if (beco(abre, i) > 3) liga(i, sorteia(fechadas(i)));

  const meio = LINS / 2 | 0;
  const entradas = [{ casa: meio * COLS, lado: 3 }, { casa: COLS / 2 | 0, lado: 0 }, { casa: meio * COLS + COLS - 1, lado: 1 }];
  // esferas longe das entradas e umas das outras
  const dists = entradas.map(e => distancias(abre, e.casa)), perto = Array.from({ length: N }, (_, i) => Math.min(...dists.map(d => d[i])));
  const esferas = [];
  while (esferas.length < 6) {
    let melhor = -1, nota = -1;
    for (let i = 0; i < N; i++) {
      if (perto[i] < 3 || esferas.includes(i)) continue;
      const n = Math.min(perto[i] * 1.2, ...esferas.map(e => Math.hypot(i % COLS - e % COLS, (i / COLS | 0) - (e / COLS | 0)) * 2)) * (.6 + rnd() * .4);
      if (n > nota) { nota = n; melhor = i; }
    }
    esferas.push(melhor);
  }
  return { abre, entradas, esferas };
}
