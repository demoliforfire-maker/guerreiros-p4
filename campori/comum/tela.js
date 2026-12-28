// Tela cheia. No iPhone a página não esconde a barra: só abrindo pelo ícone da Tela de Início.
export const instalado = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true;
export const semBarra = !instalado && !document.documentElement.requestFullscreen;
export const telaCheia = () => { if (instalado || document.fullscreenElement) return Promise.resolve(); try { return Promise.resolve(document.documentElement.requestFullscreen?.({ navigationUI: 'hide' })).catch(() => {}); } catch { return Promise.resolve(); } };
