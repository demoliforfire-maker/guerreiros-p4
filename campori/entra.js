// Porta de entrada do site: abertura (uma vez por visita) e depois o mapa.
const raiz = document.getElementById('abertura'), app = document.getElementById('app');
const jaEntrou = () => { try { return sessionStorage.getItem('campori-entrou') === '1'; } catch { return false; } };
const carregaMapa = () => import('./mapa.js');
try {
  let mapa;
  if (!jaEntrou()) {
    app.inert = true;
    try { mapa = await (await import('./abertura.js')).abertura(carregaMapa); } catch (e) { console.warn(e); } // a abertura nunca impede de jogar
    app.inert = false;
  }
  mapa ||= await carregaMapa(); raiz.remove();
  try { sessionStorage.setItem('campori-entrou', '1'); } catch {}
  mapa.comeca();
} catch (e) {
  console.error(e);
  document.getElementById('ab-aviso')?.replaceChildren('Não deu para carregar. Confira a internet e abra de novo.');
}
