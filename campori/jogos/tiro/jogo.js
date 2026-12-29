// Tiro ao Alvo da Memória: cinco flechas, uma pergunta antes de cada uma e o diretor na prancha do tanque.
import * as THREE from '../../vendor/three.module.js';
import { monta } from './cenario.js';
import { frente } from './frente.js';
import { RAIO, pontos } from './alvo.js';
import { balanco, sorteiaVento, CANSA, FOLEGO } from './mira.js';
import { jogo, meuVisual, el, calmo, pc, $ } from '../../comum/moldura.js';
import { rodada } from '../../comum/perguntas.js';
import { som, preparaSons } from '../../comum/som.js';
preparaSons('arco', 'flecha', 'mergulho', 'torcida', 'risada');

// META calibrada no testes/tiro.cjs: jogador médio com 4 de 5 perguntas derruba cerca de metade das vezes
const FLECHAS = 5, POR_ACERTO = 5, META = 51, MAXIMO = 75;
// falas do diretor, na ordem da tabela do roteiro: quando vale mais de uma, vence a de baixo
const FALAS = [
  ['demora', 'desconfiado', 'Tá marcando, ó azideia!'],
  ['pouco', 'risada', 'Tá moscando!'],
  ['feio', 'gargalhada', 'Pra ficar ruim tem que melhorar muito!'],
  ['bem', 'susto', 'VIIIIXE!'],
  ['falta', 'calado', 'Eu vou ficar é calado…'],
  ['centro', 'orgulhoso', 'O GUERREIROS É OUTRO NÍVEL!'],
];

const canvas = $('palco'), frenteCv = $('frente'), camada = $('camada');
const balao = el('div', { class: 'balao', hidden: true, role: 'status' }), cruz = el('div', { id: 'cruz', hidden: true }, el('i')), gritos = el('div', { id: 'gritos', 'aria-live': 'polite' }), dica = el('div', { id: 'dica-mira', hidden: true }), mao = el('canvas', { id: 'mao', width: 12, height: 14, hidden: true });
const firmar = el('button', { id: 'firmar', type: 'button', hidden: true }, 'FIRMAR'); // celular: um polegar segura, o outro dedo mira
camada.append(cruz, gritos, balao, dica, mao, firmar);
{ // mãozinha em pixel art que ensina o gesto
  const c = mao.getContext('2d');
  ['...kk.......', '..kwwk......', '..kwwk......', '..kwwk......', '..kwwkkk....', '..kwwkwwkk..', 'kkkwwkwwkwkk', 'kwkwwwwwwwwk', 'kwwwwwwwwwwk', '.kwwwwwwwwwk', '.kwwwwwwwwk.', '..kwwwwwwwk.', '...kvvvvvk..', '...kkkkkkk..']
    .forEach((l, j) => [...l].forEach((k, i) => { if (k !== '.') { c.fillStyle = { k: '#2b1a2e', w: '#fff6e0', v: '#e0b890' }[k]; c.fillRect(i, j, 1, 1); } }));
}

let renderer, cena;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); } catch (e) { console.warn(e); }
if (!renderer) {
  $('carregando').hidden = true; $('sem-webgl').hidden = false;
} else {
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  // dois quadros para o esqueleto aparecer antes do trabalho pesado
  requestAnimationFrame(() => requestAnimationFrame(inicia));
}

function inicia() {
  const eu = meuVisual(), toque = matchMedia('(pointer: coarse)').matches;
  const fixa = new URLSearchParams(location.search).get('q');
  let J, fase = 'capa', partida = 0, t = 0;
  let tiros = [], acertos = 0, perguntas = [], q = null, ultimaFala = '';
  let base = { x: 0, y: 0 }, parada = false, semente = 0, vento = null, naMira = 0, mirando = 0, firme = 0, folego = 1, exausto = false, voo = null, escala = 1, semDesenho = false, pausado = false;
  let relogios = [];
  const espera = s => new Promise(ok => relogios.push({ s, ok, partida }));

  const tamanhoTela = () => [canvas.clientWidth || innerWidth, canvas.clientHeight || innerHeight];
  const constroi = () => {
    const [W, H] = tamanhoTela();
    cena = monta(renderer, { W, H, eu, calmo });
    if (fixa !== null) cena.qualidade(+fixa);
  };
  constroi();

  const pontaria = () => tiros.reduce((s, x) => s + x.pontos, 0);
  const total = () => acertos * POR_ACERTO + pontaria();

  // ---- placar e tanque ----
  const tanque = el('div', { class: 'chip tanque' });
  tanque.innerHTML = '<span class="linha"><span>Tanque</span><b></b></span><span class="tubo"><i></i><u></u></span><small></small>';
  tanque.querySelector('u').style.left = `${META / MAXIMO * 100}%`;
  function placar(flecha = Math.min(tiros.length + 1, FLECHAS)) {
    J.placar({ Flecha: `${flecha}/${FLECHAS}`, Pontos: total() });
    if ($('hud').lastElementChild !== tanque) $('hud').append(tanque);
    const n = total(), falta = META - n;
    tanque.querySelector('b').textContent = `${Math.min(n, META)}/${META}`;
    tanque.querySelector('i').style.width = `${Math.min(100, n / MAXIMO * 100)}%`;
    tanque.querySelector('small').textContent = falta > 0 ? `faltam ${falta} para o diretor cair` : 'META ATINGIDA!';
  }

  // ---- diretor fala ----
  let fimFala = 0;
  function fala(...momentos) {
    if (cena.caiu) return;
    const valem = FALAS.filter(f => momentos.includes(f[0])).reverse();
    if (!valem.length) return;
    const nova = valem.find(f => f[2] !== ultimaFala) || valem[0];
    cena.diretor(nova[1], 'prancha');
    if (nova[2] === ultimaFala) return;
    ultimaFala = nova[2]; diz(nova[2], 4);
  }
  function diz(texto, segundos) { balao.textContent = texto; balao.hidden = !texto; fimFala = t + segundos; }

  function grito(texto, sub, x, y, grande = true) {
    gritos.replaceChildren(el('div', { class: 'grito' + (grande ? '' : ' menor') }, el('span', {}, texto), sub && el('small', {}, sub)));
    const g = gritos.firstChild, meia = g.offsetWidth / 2 + 8;
    g.style.left = `${Math.max(meia, Math.min(cena.W - meia, x))}px`; g.style.top = `${y}px`;
  }

  // ---- partida ----
  async function proxima() {
    const minha = partida;
    fase = 'pergunta'; gritos.replaceChildren(); cena.vai('jogo'); cena.arqueiro(.28);
    q = perguntas[tiros.length]; q.certo = undefined;
    placar();
    await J.pergunta(q, `Flecha ${tiros.length + 1} de ${FLECHAS} · acertar vale +5`);
    if (minha !== partida) return;
    if (total() >= META && !cena.caiu) await derruba();
    if (minha === partida) mirar();
  }
  // o resultado da resposta aparece na hora do toque, antes do Continuar
  document.addEventListener('click', e => {
    const b = e.target.closest?.('#pergunta .opcao');
    if (!b || fase !== 'pergunta' || q.certo !== undefined) return;
    q.certo = !b.classList.contains('errada');
    if (q.certo) acertos++;
    placar();
    if (total() < META) fala(!q.certo && 'feio', META - total() <= 10 && 'falta');
  });
  function mirar() {
    const a = Math.random() * 6.28, d = RAIO * (.45 + Math.random() * .3);
    base = { x: Math.cos(a) * d, y: Math.sin(a) * d }; parada = false; semente = Math.random() * 9;
    vento = sorteiaVento(tiros.length + 1);
    fase = 'mira'; naMira = mirando = firme = 0; folego = 1; exausto = false; dedo = null;
    cena.vai('jogo');
    escreveDica(false);
    dica.hidden = false; firmar.hidden = pc; mao.hidden = !(toque && tiros.length === 0); cruz.hidden = false;
    placar();
  }
  // a faixa de baixo: o vento desta flecha e o que fazer
  function escreveDica(cansado) {
    const f = vento.forca;
    const biruta = f ? el('span', { id: 'vento' }, 'Vento ', el('i', { style: `rotate: ${-vento.ang}rad`, 'aria-hidden': true }, '➜'),
      el('span', { class: 'so-leitor' }, Math.cos(vento.ang) > 0 ? ' para a direita,' : ' para a esquerda,'), el('b', {}, ` ${['', 'fraco', 'médio', 'forte'][f]} ${f}`)) : null;
    const texto = cansado ? [pc ? 'O braço está cansando! Segure o botão direito ou atire.' : 'O braço está cansando! Segure FIRMAR ou atire.'] : pc ? ['Botão direito (ou Shift) ', el('b', {}, 'segura a mira'), ' · botão esquerdo (ou Espaço) ', el('b', {}, 'atira')] : ['Um dedo segura ', el('b', {}, 'FIRMAR'), ' · outro arrasta e ', el('b', {}, 'solta para atirar')];
    dica.replaceChildren(el('span', { class: cansado ? 'chip cansado' : 'chip' }, biruta, ...texto));
  }
  // o braço balança sempre (mira.js); "parada" só existe para os testes
  function miraAgora() {
    if (parada) return { ...base };
    const b = balanco(naMira, { flecha: tiros.length + 1, certo: q.certo, semente, firme, mirando });
    return { x: base.x + b.x * RAIO, y: base.y + b.y * RAIO };
  }
  function move(dx, dy) {
    const porPx = 2 * 20 * Math.tan(THREE.MathUtils.degToRad(cena.camera.fov / 2)) / cena.H * (cena.camera.view?.enabled ? cena.camera.view.width / cena.camera.view.fullWidth : 1);
    const lim = RAIO * 1.35;
    base.x = Math.max(-lim, Math.min(lim, base.x + dx * porPx));
    base.y = Math.max(-lim, Math.min(lim, base.y - dy * porPx));
    parada = false;
  }
  function atira() {
    if (fase !== 'mira') return;
    const m = miraAgora();
    if (!parada) { m.x += vento.x * RAIO; m.y += vento.y * RAIO; } // o vento leva a flecha, não a mira
    fase = 'voo'; cruz.hidden = true; dica.hidden = firmar.hidden = true; mao.hidden = true;
    const de = cena.mao.clone(), para = cena.ponto(m.x, m.y);
    voo = { m, de, para, u: 0, f: cena.novaFlecha() };
    som.solta();
  }
  const noAr = u => new THREE.Vector3().lerpVectors(voo.de, voo.para, u).add(new THREE.Vector3(0, Math.sin(u * Math.PI) * .55, 0));

  async function acerta() {
    const minha = partida, { m, f } = voo; voo = null;
    cena.crava(m.x, m.y, f); cena.refazSombra();
    const p = pontos(Math.hypot(m.x, m.y));
    tiros.push({ ...m, pontos: p, certo: q.certo });
    fase = 'acerto'; som.crava(); placar(tiros.length);
    const falta = META - total(), cai = falta <= 0 && !cena.caiu;
    const [ax, ay] = cena.naTela(cena.ponto(0, 0)), [, baixo] = cena.naTela(cena.ponto(0, -RAIO));
    const x = cena.pe ? cena.W * .7 : ax - cena.W * .15, y = cena.pe ? Math.min(cena.H * .76, baixo + cena.H * .3) : ay - cena.H * .16;
    grito(p ? `+${p}` : 'Fora!', falta > 0 && falta <= 10 ? `Faltam ${falta}!` : p === 10 ? 'NO AMARELO!' : p && p <= 3 ? 'Quase fora!' : '', x, y, p >= 7);
    if (p >= 7) { cena.aproxima(1); cena.festa(1.6); som.torcida(p === 10 ? .4 : .2); } else if (p <= 3) som.risada();
    if (!cai) {
      fala(p === 10 && 'centro', p >= 7 && p <= 9 && 'bem', p >= 4 && p <= 6 && 'pouco', p <= 3 && 'feio', falta <= 10 && 'falta');
      if (p >= 7 && p <= 9) cena.balanca();
    }
    await espera(cai ? .9 : 2.2);
    if (minha !== partida) return;
    cena.aproxima(0);
    if (cai) await derruba();
    if (minha !== partida) return;
    tiros.length < FLECHAS ? proxima() : fim();
  }

  async function derruba() {
    const minha = partida;
    fase = 'queda'; gritos.replaceChildren(); diz(''); cruz.hidden = true; dica.hidden = firmar.hidden = true;
    cena.vai('queda');
    await espera(.5);
    if (minha !== partida) return;
    escala = calmo ? 1 : .45; // câmera lenta curta
    await new Promise(ok => cena.derruba(ok));
    if (minha !== partida) return;
    escala = 1; cena.festa(5); som.mergulho(); som.torcida(.6); setTimeout(() => som.risada(), 1300);
    grito('TCHIBUM!', '', cena.W / 2, cena.H * (cena.pe ? .2 : .17));
    gritos.firstChild.classList.add('tchibum');
    await espera(3);
    if (minha !== partida) return;
    gritos.replaceChildren(); cena.vai('jogo');
  }

  function fim() {
    const n = total(), caiu = cena.caiu, falta = META - n;
    fase = 'fim'; gritos.replaceChildren();
    cena.diretor(caiu ? 'joinha' : 'aceno', caiu ? 'agua' : 'prancha');
    cena.vai(caiu ? 'caiu' : 'seco', true);
    diz(caiu ? 'O GUERREIROS É OUTRO NÍVEL!' : '', 1e9);
    J.fim(n, {
      titulo: caiu ? 'Você derrubou o diretor!' : `Faltaram ${falta} pontos`,
      linhas: [['Memória', `${acertos * POR_ACERTO} de ${FLECHAS * POR_ACERTO}`], ['Pontaria', `${pontaria()} de ${FLECHAS * 10}`]],
      extra: el('ol', { class: 'tiros', 'aria-label': 'Pontos de cada flecha' }, tiros.map(x => el('li', {}, x.pontos))),
      dica: caiu ? '' : 'Cada resposta certa vale 5 pontos e firma o braço. Mire contra o vento e atire antes de cansar.',
    });
  }

  function comeca(j) {
    J = j; partida++; relogios = []; tiros = []; acertos = 0; voo = null; escala = 1; ultimaFala = '';
    perguntas = rodada(eu.classeId, FLECHAS);
    cena.limpa(); cena.aproxima(0); cena.diretor('desconfiado', 'prancha'); cena.vai('jogo', true);
    gritos.replaceChildren();
    fala('demora');
    proxima();
  }

  // ---- entrada ----
  let dedo = null, rato = null, segurando = false;
  // mouse: a mira fica embaixo do cursor, o botão direito firma e o esquerdo atira.
  // (mousedown, porque com um botão apertado o segundo não gera pointerdown)
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { rato = { x: e.clientX, y: e.clientY }; segueRato(); } });
  function segueRato() {
    if (!rato || fase !== 'mira') return;
    const [x, y] = cena.naTela(cena.ponto(base.x, base.y)); move(rato.x - x, rato.y - y);
  }
  canvas.addEventListener('mousedown', e => {
    if (e.button === 2) segurando = true;
    if (e.button === 0 && fase === 'mira' && naMira >= .25 && !e.sourceCapabilities?.firesTouchEvents && pc) atira();
  });
  addEventListener('mouseup', e => { if (e.button === 2) segurando = false; });
  let polegar = null;
  const larga = e => { if (e.type === 'blur' || e.pointerId === polegar) { polegar = null; segurando = false; firmar.classList.remove('aperta'); } };
  firmar.addEventListener('pointerdown', e => { e.preventDefault(); if (polegar !== null) return; polegar = e.pointerId; segurando = true; firmar.classList.add('aperta'); });
  // na janela: o botão some quando a flecha sai, e o dedo ainda está nele
  for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, larga);
  addEventListener('keydown', e => { if (e.key === 'Shift') segurando = true; });
  addEventListener('keyup', e => { if (e.key === 'Shift') segurando = false; });
  canvas.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && pc) return;
    // o toque do botão Continuar (ou um toque duplo nele) não chega a atirar
    if (fase !== 'mira' || e.button || dedo || naMira < .25) return;
    dedo = { id: e.pointerId, x: e.clientX, y: e.clientY, andou: 0, quando: performance.now() };
    try { canvas.setPointerCapture(e.pointerId); } catch {}
  });
  canvas.addEventListener('pointermove', e => {
    const d = dedo; if (d?.id !== e.pointerId) return;
    if (fase === 'mira') { move(e.clientX - d.x, e.clientY - d.y); mao.hidden = true; }
    d.andou += Math.hypot(e.clientX - d.x, e.clientY - d.y);
    d.x = e.clientX; d.y = e.clientY;
  });
  canvas.addEventListener('pointerup', e => {
    if (dedo?.id !== e.pointerId) return;
    const d = dedo; dedo = null;
    if (performance.now() - d.quando >= 150 || d.andou > 10) atira();
  });
  canvas.addEventListener('pointercancel', () => { dedo = null; });
  addEventListener('keydown', e => {
    if (fase !== 'mira' || e.target.closest?.('button, a')) return;
    const seta = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key];
    if (seta) { e.preventDefault(); rato = null; move(...seta); }
    if ((e.code === 'Space' || e.key === 'Enter') && !e.repeat && naMira >= .25) { e.preventDefault(); atira(); }
  });

  // ---- tela: encaixe, balão e primeiro plano ----
  // o pedaço da tela que os painéis não cobrem
  function livre() {
    const W = cena.W, H = cena.H, painel = !$('folha').hidden ? $('folha').firstElementChild : $('pergunta');
    const hud = $('hud'), topo = hud.hidden ? 64 : hud.getBoundingClientRect().bottom + 4;
    const r = painel?.getBoundingClientRect();
    if (cena.pe) return { l: 4, r: W - 4, t: topo + (balao.hidden ? 0 : Math.min(balao.offsetHeight + 8, 84)), b: r ? r.top - 6 : H };
    return { l: r ? r.right + 6 : 0, r: W - 12, t: hud.hidden ? 8 : topo, b: H };
  }
  function poeBalao(l) {
    if (balao.hidden) return;
    const r = cena.rosto(), w = balao.offsetWidth, h = balao.offsetHeight, W = cena.W;
    let x = r.lado[0] - w - 12, y = r.meio[1] - h / 2, lado = !cena.pe && x > l.l + 4;
    if (!lado) {
      const acima = r.topo[1] - h - 12, teto = $('hud').hidden ? 62 : $('hud').getBoundingClientRect().bottom + 2;
      x = Math.max(l.l + 4, Math.min(W - w - 6, r.topo[0] - w / 2)); y = acima;
      // sem lugar em cima: vai para o lado do rosto, nunca por cima dele
      if (acima < teto) { if (r.lado[0] - w - 10 > l.l) { x = r.lado[0] - w - 10; y = Math.max(teto, r.meio[1] - h / 2); lado = true; } else y = teto; }
    }
    balao.classList.toggle('lado', lado);
    balao.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    balao.style.setProperty('--bico', `${Math.max(14, Math.min(w - 26, r.topo[0] - x - 6))}px`);
  }
  let pintado = '';
  function primeiroPlano() {
    const quadro = cena.estado === 'caiu' || cena.estado === 'seco' ? 6 : 1, chave = `${quadro}:${cena.W}x${cena.H}`;
    if (chave === pintado) return;
    pintado = chave; frente(frenteCv, quadro, { W: cena.W, H: cena.H, pe: cena.pe });
  }

  let tAjuste = 0;
  addEventListener('resize', () => {
    clearTimeout(tAjuste);
    tAjuste = setTimeout(() => {
      const [W, H] = tamanhoTela();
      if (W === cena.W && H === cena.H) return;
      if (W < H === cena.pe && Math.abs(W / H / (cena.W / cena.H) - 1) < .2) return cena.tamanho(W, H);
      const { estado, expressao, caiu, q: nivel } = cena;
      cena.fim(); constroi(); cena.qualidade(nivel);
      tiros.forEach(x => cena.crava(x.x, x.y));
      cena.diretor(expressao === 'caindo' ? 'joinha' : expressao, caiu ? 'agua' : 'prancha'); cena.vai(estado, true);
      voo = null; if (fase === 'voo') { fase = 'mira'; cruz.hidden = false; } // flecha no ar: atira de novo
    }, 250);
  });
  canvas.addEventListener('webglcontextlost', () => { $('perdeu').hidden = false; });
  canvas.addEventListener('webglcontextrestored', () => location.reload());
  $('perdeu').onclick = () => location.reload();

  // ---- qualidade cai sozinha ----
  let conta = 0, soma = 0, ignora = 2;
  document.addEventListener('visibilitychange', () => { ignora = 1; conta = soma = 0; });
  function mede(dt) {
    if (fixa !== null || semDesenho || !cena.q) return;
    if (ignora > 0) { ignora -= dt; return; }
    soma += Math.min(dt, .5); conta++;
    if (soma < 2.5) return;
    if (conta / soma < (cena.q === 2 ? 48 : 36)) { cena.qualidade(cena.q - 1); ignora = 1; }
    conta = soma = 0;
  }

  // ---- laço ----
  let antes = performance.now(), quadros = 0;
  renderer.setAnimationLoop(agora => {
    const real = Math.max(0, (agora - antes) / 1000); antes = agora;
    const dt = pausado ? 0 : Math.min(.1, real) * escala;
    t += dt; mede(real);
    const terminou = document.body.dataset.fase === 'inicio';
    if (terminou && fase !== 'capa') { fase = 'capa'; partida++; cena.limpa(); cena.diretor('desconfiado', 'prancha'); cena.vai('jogo'); diz('Tá marcando, ó azideia!', 1e9); }
    for (const r of [...relogios]) if ((r.s -= pausado ? 0 : Math.min(.25, real)) <= 0) { relogios.splice(relogios.indexOf(r), 1); r.ok(); }
    document.body.classList.toggle('mirando', fase === 'mira');
    if (fase === 'mira') {
      const passou = Math.min(.25, real); naMira += passou;
      const segura = segurando && !exausto;
      firme += ((segura ? 1 : 0) - firme) * Math.min(1, passou * 9);
      folego = Math.max(0, Math.min(1, folego + (segura ? -passou / FOLEGO : passou / 2.5)));
      if (folego === 0) exausto = true; else if (folego > .35) exausto = false; // acabou: precisa recuperar um pouco
      const antesCansa = mirando; if (!segura) mirando += passou;
      if (rato && !parada) segueRato();
      cruz.classList.toggle('firme', segura); cruz.classList.toggle('exausto', exausto); cruz.style.setProperty('--f', folego.toFixed(3)); firmar.classList.toggle('exausto', exausto);
      if (naMira > 8 && naMira - passou <= 8) fala('demora');
      if (mirando > CANSA && antesCansa <= CANSA) escreveDica(true);
      cena.arqueiro(naMira < .12 ? .42 : naMira < .24 ? .55 : .72);
      const m = miraAgora(), [x, y] = cena.naTela(cena.ponto(m.x, m.y));
      cruz.style.transform = `translate(${x}px, ${y}px)`;
    }
    if (voo) {
      voo.u = Math.min(1, voo.u + Math.min(.1, real) / .4);
      // o +z do grupo é a cauda: olhar para o ponto anterior
      voo.f.position.copy(noAr(voo.u)); voo.f.lookAt(noAr(voo.u - .06));
      cena.arqueiro(voo.u < .35 ? .76 : voo.u < .7 ? .8 : .84);
      if (voo.u === 1) acerta();
    }
    if (fase === 'acerto' || fase === 'queda') cena.arqueiro(.84);
    if (fase === 'capa') cena.arqueiro(.28);
    if (fimFala && t > fimFala) { balao.hidden = true; fimFala = 0; }
    const l = livre();
    cena.enquadra(cena.estado === 'queda' ? null : l);
    cena.passo(dt);
    poeBalao(l);
    primeiroPlano();
    if (!semDesenho) cena.desenha();
    if (++quadros === 2) $('carregando').hidden = true;
  });

  jogo({
    id: 'tiro', prova: 1, titulo: 'Tiro ao Alvo da Memória', maximo: MAXIMO,
    como: ['Responda antes de cada flecha: errou, o braço treme muito.', 'Segure FIRMAR com um dedo. Com o outro, arraste e solte para atirar.', 'O fôlego do anel dourado acaba! Mire contra o vento.', `Faça ${META} pontos e o diretor cai no tanque!`],
    pc: ['Responda antes de cada flecha: errou, o braço treme muito.', 'Mire com o mouse. Segure o BOTÃO DIREITO (ou Shift) para firmar a mira e clique com o ESQUERDO para atirar.', 'O fôlego do anel dourado acaba! Mire contra o vento.', `Faça ${META} pontos e o diretor cai no tanque!`],
    comeca,
  });
  diz('Tá marcando, ó azideia!', 1e9);

  // usado só pelos testes
  window.__tiro = {
    get fase() { return fase; }, get certa() { return q?.c; }, get tiros() { return tiros; }, get total() { return total(); }, get caiu() { return cena.caiu; }, get estado() { return cena.estado; },
    get pronta() { return fase === 'mira' && naMira >= .25; },
    mira(x, y) { base = { x: x * RAIO, y: y * RAIO }; parada = true; }, // a flecha cai exatamente aqui (frações do raio)
    get vento() { return vento; }, get naMira() { return naMira; }, get cruz() { const m = miraAgora(); return { x: m.x / RAIO, y: m.y / RAIO }; },
    get base() { return { ...base }; }, get firme() { return firme; }, get folego() { return folego; },
    desenho(v) { semDesenho = !v; }, pausa(v) { pausado = v; }, get assentada() { return cena.assentada; }, rapido(v) { escala = v; }, qualidade: n => cena.qualidade(n),
    centro() { const [x, y] = cena.naTela(cena.ponto(0, 0)); return { x, y }; },
    rosto() { const r = cena.rosto(); return { x0: r.lado[0], x1: 2 * r.topo[0] - r.lado[0], y0: r.topo[1], y1: r.queixo[1] }; },
    convidada() { return cena.convidada(); },
  };
}
