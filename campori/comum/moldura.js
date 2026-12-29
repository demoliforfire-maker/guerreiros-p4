// Moldura comum dos jogos: tela inicial, placar, avisos, pergunta, resultado e envio da pontuação.
import { CLASSES } from './classes.js';
import { jogador, recorde, salva, visual, guarda } from './conta.js';
import { telaTutorial } from './tutorial.js';
import { sorteia } from './perguntas.js';
import { som, liga, alternaMudo, aoMudar, estaMudo } from './som.js';
export const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
// computador com mouse: controles e instruções próprios
export const pc = matchMedia('(hover: hover) and (pointer: fine)').matches;
export const $ = id => document.getElementById(id);
// el('p', { class: 'x', onclick }, 'texto', outroElemento): texto nunca vira HTML
export function el(tag, attrs = {}, ...filhos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (k.startsWith('on')) e[k] = v; else if (v !== null && v !== false) e.setAttribute(k, v === true ? '' : v);
  e.append(...filhos.flat().filter(x => x !== null && x !== undefined && x !== false)); return e;
}
export function botaoSom() {
  const b = el('button', { id: 'som', class: 'redondo', onclick: () => { liga(); alternaMudo(); som.clique(); } });
  const pinta = () => { b.textContent = estaMudo() ? '🔇' : '🔊'; b.setAttribute('aria-label', estaMudo() ? 'Ligar o som' : 'Desligar o som'); };
  pinta(); aoMudar(pinta); return b;
}
export const meuVisual = () => { const v = visual(); return { ...v, chave: Object.values(v).join(), classe: CLASSES.find(c => c.id === v.classe).cor, classeId: v.classe }; };

/* jogo({ id, prova, titulo, maximo, tutorial: [passos, ver tutorial.js], deitado, comeca(J) })
   id: o do banco. comeca(J) roda a cada partida (tem de zerar tudo). Chame J.fim(pontos, …) uma vez, no fim. */
export function jogo(def) {
  const raiz = document.body, hud = el('div', { id: 'hud', hidden: true }), aviso = el('div', { id: 'aviso', role: 'status', hidden: true }), folha = el('section', { id: 'folha' });
  // dentro da plataforma (iframe) quem fecha é o mapa; aberto sozinho, é um link comum
  const volta = parent === window ? {} : { onclick: e => { e.preventDefault(); parent.postMessage({ campori: 'sair' }, location.origin); } };
  const casa = el('a', { id: 'casa', class: 'redondo', href: '../../', 'aria-label': 'Voltar ao mapa', ...volta }, '🏠');
  if (pc) raiz.classList.add('pc');
  addEventListener('contextmenu', e => { if (!e.target.closest?.('input')) e.preventDefault(); }); // o botão direito é do jogo
  raiz.append(hud, aviso, folha, casa, botaoSom());
  if (def.deitado) raiz.append(el('div', { id: 'girar' }, el('p', {}, '📱 Vire o celular de lado para jogar')));
  let inicio = 0, parado = 0, desdePausa = 0, avisoT = 0, acabou = true;
  const J = {
    get jogando() { return !acabou; },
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
        const bs = ops.map((op, i) => el('button', { class: 'opcao', 'data-n': i + 1, onclick: e => {
          certo = op === q.c; certo ? som.certo() : som.errado();
          bs.forEach(b => { b.disabled = true; if (b.textContent === q.c) b.classList.add('certa'); }); if (!certo) e.currentTarget.classList.add('errada');
          msg.textContent = certo ? 'Certo!' : 'A resposta certa está em verde.'; segue.hidden = false; segue.focus({ preventScroll: true }); segue.scrollIntoView({ block: 'nearest' });
        } }, op));
        const caixa = el('section', { id: 'pergunta', class: 'painel' }, rotulo && el('p', { class: 'rotulo' }, rotulo), el('h2', { tabindex: -1 }, q.p), el('div', { class: 'opcoes' }, bs), msg, segue);
        const tecla = e => { if (!caixa.isConnected) return removeEventListener('keydown', tecla); const b = bs[+e.key - 1]; if (b && !b.disabled && !e.repeat) { e.preventDefault(); b.click(); } };
        addEventListener('keydown', tecla);
        raiz.append(caixa); caixa.querySelector('h2').focus({ preventScroll: true });
      });
    },
    // fim da partida: pontos de 0 a def.maximo. titulo, dica e linhas (['Memória', '20 de 25']) são opcionais
    async fim(pontos, { titulo = 'Fim da partida', dica = '', linhas = [], extra = null } = {}) {
      if (acabou) return; acabou = true; aviso.hidden = true;
      pontos = Math.max(0, Math.min(def.maximo, Math.round(pontos)));
      const antes = recorde(def.id), novo = antes === null || pontos > antes, estado = el('p', { class: 'estado', role: 'status' }, jogador() ? 'Salvando…' : '');
      hud.hidden = true; raiz.dataset.fase = 'fim';
      mostra(el('p', { class: 'rotulo' }, novo ? 'Novo recorde!' : 'Resultado'), el('div', { class: 'grande' }, pontos), el('p', {}, `de ${def.maximo} pontos` + (novo ? '' : ` · seu recorde: ${antes}`)), el('h2', {}, titulo),
        linhas.length ? el('dl', {}, linhas.map(([a, b]) => el('div', {}, el('dt', {}, a), el('dd', {}, b)))) : null, extra, dica && el('p', { class: 'dica' }, dica), estado,
        el('button', { class: 'principal', onclick: comeca }, 'Jogar de novo'), el('a', { class: 'botao', href: '../../', ...volta }, 'Voltar ao mapa'));
      const r = await salva(def.id, pontos, performance.now() - inicio - parado);
      estado.textContent = r.local ? 'Entre com seu nome no mapa para contar no ranking.' : r.ok ? (novo ? 'Seus pontos já estão no ranking!' : 'No ranking vale o seu recorde.') : r.rede ? 'Sem conexão: os pontos serão enviados quando você abrir o mapa.' : /Entre de novo/.test(r.erro) ? 'Pontos guardados. Volte ao mapa e entre de novo para eles serem enviados.' : /Espere/.test(r.erro) ? 'Pontos guardados. Eles serão enviados quando você abrir o mapa.' : r.erro;
    },
  };
  function mostra(...x) { folha.replaceChildren(el('div', { class: 'painel' }, x)); folha.hidden = false; folha.scrollTop = 0; folha.querySelector('.principal')?.focus({ preventScroll: true }); }
  function comeca() {
    guarda.grava('tutorial-' + def.id, true);
    liga(); som.clique(); acabou = false; inicio = performance.now(); parado = 0;
    hud.replaceChildren(); hud.hidden = false; folha.hidden = true; raiz.querySelectorAll('#pergunta').forEach(p => p.remove()); raiz.dataset.fase = 'jogo';
    def.comeca(J);
  }
  // capa = mini tutorial. Na primeira vez a pessoa passa pelos passos (ou pula); depois o Jogar já fica na mão.
  function capa() {
    raiz.dataset.fase = 'inicio'; hud.hidden = true;
    const passos = def.tutorial, feito = recorde(def.id), visto = guarda.le('tutorial-' + def.id), { cv, mostra: cena } = telaTutorial();
    let i = 0;
    const frase = el('p', { class: 'tuto-texto', 'aria-live': 'polite' }), conta = el('span', { class: 'tuto-conta' });
    const vai = n => { i = n; const p = passos[i]; frase.textContent = pc && p.pc || p.texto; conta.textContent = `${i + 1} de ${passos.length}`; antes.disabled = !i; depois.disabled = i === passos.length - 1; if (!visto) { segue.textContent = depois.disabled ? 'Jogar' : 'Próximo'; pula.hidden = depois.disabled; } cena(p); };
    const muda = s => { if (passos[i + s]) { som.clique(); vai(i + s); } };
    const antes = el('button', { class: 'tuto-seta', 'aria-label': 'Passo anterior', onclick: () => muda(-1) }, '◀'), depois = el('button', { class: 'tuto-seta', 'aria-label': 'Próximo passo', onclick: () => muda(1) }, '▶');
    const segue = el('button', { class: 'principal', onclick: () => visto || i === passos.length - 1 ? comeca() : muda(1) }, 'Jogar'), pula = el('button', { class: 'tuto-pula', hidden: !!visto, onclick: comeca }, 'Pular tutorial');
    mostra(el('div', { class: 'tuto' }, el('div', { class: 'tuto-quadro' }, cv, el('div', { class: 'tuto-passos' }, antes, conta, depois)),
      el('div', { class: 'tuto-lado' }, el('h1', {}, def.titulo), frase, segue, pula, el('p', { class: 'estado' }, !jogador() ? 'Para contar no ranking, entre com seu nome no mapa.' : feito === null ? '' : `Seu recorde: ${feito} pontos.`))));
    addEventListener('keydown', function tecla(e) { if (raiz.dataset.fase !== 'inicio') return removeEventListener('keydown', tecla); if (e.key === 'ArrowRight') muda(1); if (e.key === 'ArrowLeft') muda(-1); });
    vai(0);
  }
  addEventListener('visibilitychange', () => { if (document.hidden) desdePausa = performance.now(); else if (desdePausa) { parado += performance.now() - desdePausa; desdePausa = 0; } });
  capa();
  window.__jogo = J; // usado só pelos testes
  return J;
}
