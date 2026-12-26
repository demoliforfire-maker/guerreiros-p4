// Moldura comum dos jogos: tela inicial (treino ou valendo), placar, avisos, pergunta, resultado e envio da pontuação.
import { CLASSES } from './classes.js';
import { jogador, resultados, salva, visual, tentativas, anotaTentativa } from './conta.js';
import { sorteia } from './perguntas.js';
import { som, liga, alternaMudo, estaMudo } from './som.js';
export const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const $ = id => document.getElementById(id);
// el('p', { class: 'x', onclick }, 'texto', outroElemento): texto nunca vira HTML
export function el(tag, attrs = {}, ...filhos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (k.startsWith('on')) e[k] = v; else if (v !== null && v !== false) e.setAttribute(k, v === true ? '' : v);
  e.append(...filhos.flat().filter(x => x !== null && x !== undefined && x !== false)); return e;
}
export function botaoSom() {
  const b = el('button', { id: 'som', class: 'redondo', onclick: () => { liga(); alternaMudo(); pinta(); som.clique(); } });
  const pinta = () => { b.textContent = estaMudo() ? '🔇' : '🔊'; b.setAttribute('aria-label', estaMudo() ? 'Ligar o som' : 'Desligar o som'); };
  pinta(); return b;
}
export const meuVisual = () => { const v = visual(); return { ...v, classe: CLASSES.find(c => c.id === v.classe).cor, classeId: v.classe }; };

/* jogo({ id, prova, titulo, maximo, como: ['frase', …], deitado, previa(canvas)?, comeca(J), sai()? })
   id: o do banco. comeca(J) roda a cada partida (tem de zerar tudo). Chame J.fim(pontos, …) uma vez, no fim. */
export function jogo(def) {
  const raiz = document.body, hud = el('div', { id: 'hud', hidden: true }), aviso = el('div', { id: 'aviso', role: 'status', hidden: true }), folha = el('section', { id: 'folha' });
  const casa = el('a', { id: 'casa', class: 'redondo', href: '../../', 'aria-label': 'Voltar ao mapa', onclick: e => {
    if (valendo && !acabou && !confirm(tentativas(def.id) > 1 ? 'Se sair agora, você perde a sua chance valendo ponto. Sair?' : 'Esta partida está valendo. Se sair agora, só poderá recomeçar mais uma vez. Sair?')) e.preventDefault();
  } }, '🏠');
  raiz.append(hud, aviso, folha, casa, botaoSom());
  if (def.deitado) raiz.append(el('div', { id: 'girar' }, el('p', {}, '📱 Vire o celular de lado para jogar')));
  let valendo = false, inicio = 0, parado = 0, desdePausa = 0, avisoT = 0, acabou = true;
  const J = {
    get valendo() { return valendo; }, get jogando() { return !acabou; },
    // placar: J.placar({ Tempo: '0:24', Pontos: 30 })
    placar(o) {
      for (const [k, v] of Object.entries(o)) {
        let c = hud.querySelector(`[data-k="${k}"]`);
        if (!c) hud.append(c = el('div', { class: 'chip', 'data-k': k }, k + ' ', el('b')));
        const b = c.lastChild; if (b.textContent !== String(v)) b.textContent = v;
      }
    },
    avisa(texto, ms = 1600, tipo = '') { aviso.textContent = texto; aviso.className = tipo; aviso.hidden = false; clearTimeout(avisoT); avisoT = setTimeout(() => { aviso.hidden = true; }, ms); },
    // pergunta de múltipla escolha; resolve true ou false. q = { p, c, erradas ou ops }
    pergunta(q, rotulo = '') {
      return new Promise(ok => {
        const ops = q.ops || sorteia([q.c, ...q.erradas]);
        const msg = el('p', { class: 'msg', role: 'status' }), segue = el('button', { class: 'principal', hidden: true, onclick: () => { caixa.remove(); som.clique(); ok(certo); } }, 'Continuar');
        let certo = false;
        const bs = ops.map(op => el('button', { class: 'opcao', onclick: e => {
          certo = op === q.c; certo ? som.certo() : som.errado();
          bs.forEach(b => { b.disabled = true; if (b.textContent === q.c) b.classList.add('certa'); }); if (!certo) e.currentTarget.classList.add('errada');
          msg.textContent = certo ? 'Certo!' : 'A resposta certa está em verde.'; segue.hidden = false; segue.focus({ preventScroll: true }); segue.scrollIntoView({ block: 'nearest' });
        } }, op));
        const caixa = el('section', { id: 'pergunta', class: 'painel' }, rotulo && el('p', { class: 'rotulo' }, rotulo), el('h2', { tabindex: -1 }, q.p), el('div', { class: 'opcoes' }, bs), msg, segue);
        raiz.append(caixa); caixa.querySelector('h2').focus({ preventScroll: true });
      });
    },
    // fim da partida: pontos de 0 a def.maximo. titulo, dica e linhas (['Memória', '20 de 25']) são opcionais
    async fim(pontos, { titulo = 'Fim da partida', dica = '', linhas = [], extra = null } = {}) {
      if (acabou) return; acabou = true; aviso.hidden = true;
      pontos = Math.max(0, Math.min(def.maximo, Math.round(pontos)));
      const estado = el('p', { class: 'estado', role: 'status' }, valendo || jogador() ? 'Salvando…' : '');
      hud.hidden = true; raiz.dataset.fase = 'fim';
      const de = valendo; valendo = false; if (de) anotaTentativa(def.id, 0);
      mostra(el('p', { class: 'rotulo' }, de ? 'Resultado valendo' : 'Resultado do treino'), el('div', { class: 'grande' }, pontos), el('p', {}, `de ${def.maximo} pontos`), el('h2', {}, titulo),
        linhas.length ? el('dl', {}, linhas.map(([a, b]) => el('div', {}, el('dt', {}, a), el('dd', {}, b)))) : null, extra, dica && el('p', { class: 'dica' }, dica), estado,
        el('button', { class: 'principal', onclick: () => comeca(false) }, 'Jogar de novo'), el('a', { class: 'botao', href: '../../' }, 'Voltar ao mapa'));
      const r = await salva(def.id, pontos, performance.now() - inicio - parado, de);
      estado.textContent = r.local ? 'Entre com seu nome no mapa para valer no ranking.' : r.ok ? (de ? 'Pontuação no ranking!' : 'Treino guardado.') : r.rede ? 'Sem conexão: o resultado será enviado quando você abrir o mapa.' : /Entre de novo/.test(r.erro) ? 'Resultado guardado. Volte ao mapa e entre de novo para ele ser enviado.' : /Espere/.test(r.erro) ? 'Resultado guardado. Ele será enviado quando você abrir o mapa.' : r.erro;
    },
  };
  function mostra(...x) { folha.replaceChildren(el('div', { class: 'painel' }, x)); folha.hidden = false; folha.scrollTop = 0; folha.querySelector('.principal')?.focus({ preventScroll: true }); }
  function comeca(v) {
    liga(); som.clique(); if (v) anotaTentativa(def.id, tentativas(def.id) + 1); valendo = v; acabou = false; inicio = performance.now(); parado = 0;
    hud.replaceChildren(); hud.hidden = false; folha.hidden = true; raiz.querySelectorAll('#pergunta').forEach(p => p.remove()); raiz.dataset.fase = 'jogo';
    def.comeca(J);
  }
  function capa() {
    raiz.dataset.fase = 'inicio'; hud.hidden = true;
    const j = jogador(), feito = resultados()[def.id]?.valendo, usadas = tentativas(def.id), cv = def.previa && el('canvas', { class: 'previa', 'aria-hidden': true });
    const confirma = () => mostra(el('h2', {}, 'Valendo ponto!'), el('p', {}, usadas ? 'Sua partida valendo parou no meio. Esta é a última vez que dá para recomeçar.' : 'Você só tem uma chance neste jogo. O resultado vai para o ranking do clube.'),
      el('button', { class: 'principal', onclick: () => comeca(true) }, 'Estou pronto'), el('button', { onclick: capa }, 'Treinar mais'));
    mostra(el('p', { class: 'rotulo' }, `Prova ${def.prova} · Guerreiros de Davi`), el('h1', {}, def.titulo), cv, el('ul', { class: 'como' }, def.como.map(x => el('li', {}, x))),
      el('button', { class: 'principal', onclick: () => comeca(false) }, 'Treinar'),
      j && j.tipo === 'desbravador' && (feito ?? null) === null && usadas < 2 ? el('button', { onclick: confirma }, 'Valendo ponto') : null,
      el('p', { class: 'estado' }, feito !== undefined && feito !== null ? `Seu resultado valendo: ${feito} pontos` : j ? (usadas > 1 ? 'Sua partida valendo parou no meio duas vezes. Agora é só treino.' : '') : 'Para valer no ranking, entre com seu nome no mapa.'));
    if (cv) def.previa(cv);
  }
  addEventListener('visibilitychange', () => { if (document.hidden) desdePausa = performance.now(); else if (desdePausa) { parado += performance.now() - desdePausa; desdePausa = 0; } });
  capa();
  window.__jogo = J; // usado só pelos testes
  return J;
}
