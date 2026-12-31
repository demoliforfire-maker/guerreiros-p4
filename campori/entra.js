// Porta de entrada do site: a abertura, sempre, e depois o mapa. Só os testes a pulam.
const raiz = document.getElementById('abertura'), app = document.getElementById('app');
const pula = () => { try { return sessionStorage.getItem('campori-sem-abertura') === '1'; } catch { return false; } };
const carregaMapa = () => import('./mapa.js?v=02a47350ad');
try {
  let mapa;
  if (!pula()) {
    app.inert = true;
    try { mapa = await (await import('./abertura.js?v=02a47350ad')).abertura(carregaMapa); } catch (e) { console.warn(e); } // a abertura nunca impede de jogar
    app.inert = false;
  }
  mapa ||= await carregaMapa(); raiz.remove();
  mapa.comeca();
} catch (e) {
  console.error(e);
  document.getElementById('ab-aviso')?.replaceChildren('Não deu para carregar. Confira a internet e abra de novo.');
}
