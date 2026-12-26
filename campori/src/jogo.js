import * as THREE from '../vendor/three.module.js';
import { quadros, CLASSES, LARG, ALT } from './sprite.js';
import { criaCena, ALVO } from './cena.js';
import { RAIO, pontos } from './alvo.js';
import { rodada } from './perguntas.js';
import { som, liga, alternaMudo, estaMudo } from './som.js';

const V = THREE.Vector3;
const $ = id => document.getElementById(id);
const FLECHAS = 5, POR_ACERTO = 5;
const TRAVA = .6; // um toque duplo em “Mirar” não dispara
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

let C;
try { C = criaCena($('palco')); } catch (e) {
  console.warn(e);
  $('sem-webgl').hidden = false; $('inicio').hidden = $('som').hidden = true;
}
if (C) inicia();

function inicia() {
  const { camera, cena } = C;
  const J = window.__jogo = { fase: 'inicio', tiros: [], acertos: 0, mira: { x: 0, y: 0 }, classe: CLASSES[0], qualidade: n => { C.qualidade = n; } };
  let perguntas = [], q = null, t = 0, fps = 0;
  let base = { x: 0, y: 0 }, fator = 1, preso = 0, segurando = false, tempoMira = 0, voo = null, zoom = 0, tremor = 0, espera = 0, fase0 = 0;

  // ---- arqueiro ----
  let sprites, arqueiro, previa;
  const texturas = new Map();
  const texDe = cv => {
    if (!texturas.has(cv)) {
      const x = new THREE.CanvasTexture(cv);
      x.magFilter = x.minFilter = THREE.NearestFilter; x.generateMipmaps = false; x.colorSpace = THREE.SRGBColorSpace;
      texturas.set(cv, x);
    }
    return texturas.get(cv);
  };
  const ALTURA = 2.3, geo = new THREE.PlaneGeometry(ALTURA * LARG / ALT, ALTURA);
  geo.translate(0, ALTURA * (.5 - 2 / ALT), 0);
  arqueiro = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ alphaTest: .5, color: '#f4e6da', fog: false }));
  arqueiro.castShadow = true;
  cena.add(arqueiro);
  // sombra de contato, para o boneco não parecer flutuar
  const sombra = new THREE.Mesh(new THREE.CircleGeometry(.5, 20), new THREE.MeshBasicMaterial({ color: '#160a10', transparent: true, opacity: .38, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2; sombra.scale.y = .45; cena.add(sombra);
  function pose(cv) {
    const x = texDe(cv);
    if (arqueiro.material.map !== x) {
      arqueiro.material.map = x;
      arqueiro.material.needsUpdate = !arqueiro.material.userData.pronto;
      arqueiro.material.userData.pronto = true;
      C.refazSombra();
    }
  }
  function veste(classe) {
    J.classe = classe;
    sprites = quadros({ classe: classe.cor });
    texturas.forEach(x => x.dispose()); texturas.clear();
    pose(sprites.atirar[0]);
  }

  // ---- câmera: o enquadramento muda com o formato da tela ----
  const camBase = { pos: new V(), alvo: new V(), fov: 30 };
  function enquadra() {
    C.ajusta();
    const a = innerWidth / innerHeight, retrato = a < .9;
    const dist = 17;
    // meia altura visível na distância do alvo
    const meia = retrato ? Math.max(RAIO / .5 / a, 5.4) : RAIO / .36;
    const fov = 2 * Math.atan(meia / dist);
    const elev = THREE.MathUtils.degToRad(retrato ? 10.5 : 9);
    const alvoNdc = retrato ? .18 : -.1;
    const pitch = elev + alvoNdc * fov / 2;
    camBase.pos.set(0, ALVO.y + dist * Math.sin(elev), ALVO.z + dist * Math.cos(elev));
    camBase.alvo.set(0, camBase.pos.y - dist * Math.sin(pitch), camBase.pos.z - dist * Math.cos(pitch));
    camBase.fov = THREE.MathUtils.radToDeg(fov);
    camera.fov = camBase.fov; camera.position.copy(camBase.pos); camera.lookAt(camBase.alvo);
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    // arqueiro: pés num ponto fixo da tela, projetado no chão
    const r = new THREE.Raycaster();
    r.setFromCamera(new THREE.Vector2(retrato ? -.5 : -.48, retrato ? -.55 : -.8), camera);
    const p = r.ray.intersectPlane(new THREE.Plane(new V(0, 1, 0), 0), new V());
    arqueiro.position.copy(p); sombra.position.set(p.x, .02, p.z);
    C.foco.set(retrato ? .17 : .15, .8);
  }
  addEventListener('resize', () => {
    enquadra();
    if (J.fase === 'pergunta' && !$('q-segue').hidden) $('q-segue').scrollIntoView({ block: 'nearest' });
  });

  // ---- flechas ----
  const flechas = [];
  const haste = new THREE.CylinderGeometry(.033, .033, 1.05, 6).rotateX(Math.PI / 2);
  const pena = new THREE.PlaneGeometry(.24, .32).rotateX(Math.PI / 2);
  const cabo = new THREE.BoxGeometry(.08, .08, .09);
  function limpaFlechas() {
    flechas.splice(0).forEach(g => { g.children.forEach(x => x.material.dispose()); cena.remove(g); });
    C.refazSombra();
  }
  function novaFlecha() {
    const g = new THREE.Group();
    const m = (geo, cor, z, rz = 0) => {
      const x = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: cor, side: THREE.DoubleSide, emissive: cor, emissiveIntensity: .25 }));
      x.position.z = z; x.rotation.z = rz; x.castShadow = true; g.add(x);
    };
    // a ponta fica na origem do grupo; o +z aponta para trás
    m(haste, '#f0c878', .52);
    for (let i = 0; i < 3; i++) m(pena, i ? J.classe.cor : '#fff6e0', .93, i * Math.PI / 3);
    m(cabo, '#3a2418', 1.06);
    cena.add(g); flechas.push(g);
    return g;
  }
  const naTela = v => {
    const p = v.clone().project(camera);
    return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight];
  };

  // ---- telas ----
  function mostra(fase) {
    J.fase = fase;
    document.body.dataset.fase = fase;
    for (const id of ['inicio', 'pergunta', 'mira', 'resultado']) $(id).hidden = id !== fase;
    $('placar').hidden = fase === 'inicio';
    $('cruz').hidden = fase !== 'mira';
  }
  const pontaria = () => J.tiros.reduce((s, x) => s + x.pontos, 0);
  function placar() {
    const n = J.tiros.length, total = pontaria() + J.acertos * POR_ACERTO;
    $('n-flecha').textContent = `${Math.min(n + 1, FLECHAS)}/${FLECHAS}`;
    $('n-pontos').textContent = total;
    return total;
  }
  function pergunta() {
    q = perguntas[J.tiros.length];
    $('q-classe').textContent = `${J.classe.nome} · flecha ${J.tiros.length + 1} de ${FLECHAS}`;
    $('q-texto').textContent = q.p;
    $('q-aviso').textContent = '';
    $('q-segue').hidden = true;
    $('q-opcoes').replaceChildren(...q.ops.map(op => {
      const b = document.createElement('button');
      b.className = 'opcao'; b.textContent = op;
      b.onclick = () => responde(b, op);
      return b;
    }));
    pose(sprites.atirar[0]);
    mostra('pergunta'); placar();
    $('q-texto').focus({ preventScroll: true });
    $('pergunta').scrollTop = 0;
  }
  function responde(botao, op) {
    q.certo = op === q.c;
    if (q.certo) J.acertos++;
    placar();
    for (const b of $('q-opcoes').children) {
      b.disabled = true;
      if (b.textContent === q.c) b.classList.add('certa');
    }
    if (!q.certo) botao.classList.add('errada');
    $('q-aviso').textContent = q.certo ? 'Certo! +5 pontos, mira mais firme e mais fôlego.' : 'Resposta certa em verde. A mira vai tremer mais e o fôlego será curto.';
    q.certo ? som.certo() : som.errado();
    $('q-segue').hidden = false;
    $('q-segue').focus({ preventScroll: true });
    $('q-segue').scrollIntoView({ block: 'nearest' });
  }
  $('q-segue').onclick = () => {
    const a = Math.random() * 6.28, d = RAIO * (.45 + Math.random() * .3);
    base = { x: Math.cos(a) * d, y: Math.sin(a) * d };
    fator = 1; preso = 0; segurando = false; tempoMira = 0; fase0 = Math.random() * 9;
    som.clique(); mostra('mira');
    pose(sprites.atirar[1]);
    $('dica-mira').hidden = J.tiros.length > 0; // a explicação só na 1ª flecha
    $('dica-mira').textContent = matchMedia('(pointer: fine)').matches
      ? 'Mova o mouse para mirar. Espaço prende a respiração. Clique para soltar.'
      : 'Arraste para mirar. Segure “Prender” para acalmar e toque em “Soltar”.';
  };

  // ---- mira ----
  // o que a memória muda: balanço, quanto a mira acalma e quanto dura o fôlego
  const firme = () => q.certo ? 1 : 2.2;
  const piso = () => q.certo ? .3 : .6;
  const folego = () => q.certo ? 2.5 : 1.2;
  function miraAgora() {
    const s = t + fase0, A = RAIO * .13 * firme() * fator;
    const tremido = preso > folego() ? RAIO * .035 * Math.min(2, preso - folego()) * firme() : 0;
    return {
      x: base.x + A * (.75 * Math.sin(s * 1.9) + .45 * Math.sin(s * 3.3 + 1)) + tremido * Math.sin(s * 29),
      y: base.y + A * (.55 * Math.sin(s * 2.5 + 2) + .25 * Math.sin(s * 4.7)) + A * 1.1 * Math.sin(s * 1.75) + tremido * Math.sin(s * 37),
    };
  }
  function move(dx, dy) {
    const porPx = 2 * camera.position.distanceTo(ALVO) * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / innerHeight;
    const lim = RAIO * 1.5;
    base.x = Math.max(-lim, Math.min(lim, base.x + dx * porPx));
    base.y = Math.max(-lim * .9, Math.min(lim, base.y - dy * porPx));
  }
  const segura = v => {
    if (J.fase !== 'mira' || v === segurando) return;
    segurando = v;
    $('prender').setAttribute('aria-pressed', v);
  };
  function solta() {
    if (J.fase !== 'mira' || tempoMira < TRAVA) return;
    const m = miraAgora();
    J.ultima = { certo: q.certo, folego: folego(), preso: segurando ? preso : 0, tempo: tempoMira, x: m.x, y: m.y };
    segurando = false; $('prender').setAttribute('aria-pressed', false);
    const de = arqueiro.position.clone().add(new V(.75, 1.25, 0));
    voo = { de, para: ALVO.clone().add(new V(m.x, m.y, .02)), u: 0, f: novaFlecha() };
    pose(sprites.atirar[2]);
    som.solta(); mostra('voo');
  }
  const ponto = (u, v) => new V().lerpVectors(v.de, v.para, u).add(new V(0, Math.sin(u * Math.PI) * .5, 0));
  function crava() {
    const d = Math.hypot(J.ultima.x, J.ultima.y), p = pontos(d);
    J.tiros.push({ ...J.ultima, pontos: p, flecha: voo.f.position.toArray() });
    voo = null;
    som.crava();
    tremor = calmo ? 0 : 1; zoom = calmo ? 0 : 1; espera = 2.1;
    const aviso = $('ponto');
    aviso.textContent = p ? `+${p}` : 'Fora';
    aviso.hidden = false;
    mostra('acerto'); placar();
    $('n-flecha').textContent = `${J.tiros.length}/${FLECHAS}`;
  }

  // ---- resultado ----
  function dica() {
    const n = f => J.tiros.filter(f).length;
    const media = k => J.tiros.reduce((s, x) => s + x[k], 0) / J.tiros.length / RAIO;
    const casos = [
      [n(x => x.preso === 0), 'Prenda a respiração antes de soltar: a mira acalma por pouco tempo; solte antes de a barra acabar.'],
      [n(x => x.preso > 0 && x.preso < .4), 'Você soltou cedo. Depois de prender o ar, espere a mira assentar um instante.'],
      [n(x => x.preso > x.folego), 'Você ficou sem ar. Se a mira começar a tremer, solte o ar e tente de novo.'],
      [n(x => x.tempo < 1.2), 'Calma! Arrume a mira primeiro e só depois solte a flecha.'],
    ].sort((a, b) => b[0] - a[0]);
    if (casos[0][0] >= 2) return casos[0][1];
    const mx = media('x'), my = media('y');
    if (Math.hypot(mx, my) > .18) {
      return Math.abs(mx) > Math.abs(my)
        ? `Suas flechas foram mais para a ${mx > 0 ? 'direita' : 'esquerda'}. Corrija a mira para o outro lado.`
        : `Suas flechas foram mais para ${my > 0 ? 'cima' : 'baixo'}. ${my > 0 ? 'Mire um pouco mais baixo' : 'Mire um pouco mais alto'}.`;
    }
    return J.tiros.every(x => x.pontos >= 8) ? 'Excelente! Agora ensine um colega a prender a respiração na hora certa.'
      : 'Boa pontaria. Solte quando a mira estiver passando pelo centro.';
  }
  function resultado() {
    const total = placar();
    $('r-pontos').textContent = total;
    $('r-memoria').textContent = J.acertos * POR_ACERTO;
    $('r-pontaria').textContent = pontaria();
    $('r-acertos').textContent = `${J.acertos} de ${FLECHAS}`;
    $('r-tiros').replaceChildren(...J.tiros.map(x => {
      const li = document.createElement('li'); li.textContent = x.pontos;
      li.style.background = x.pontos >= 9 ? '#ffd93b' : x.pontos >= 7 ? '#ff9c8a' : x.pontos >= 5 ? '#a9d6ff' : '#e9e2d4';
      return li;
    }));
    $('r-dica').textContent = dica() + (J.acertos < 4 ? ' Revise o conteúdo da sua classe: cada acerto vale 5 pontos e firma a mira.' : '');
    pose(sprites.frente_parado[0]);
    mostra('resultado');
    $('de-novo').focus({ preventScroll: true });
  }
  function comeca() {
    liga(); som.clique();
    limpaFlechas();
    J.tiros = []; J.acertos = 0;
    perguntas = rodada(J.classe.id, FLECHAS);
    pergunta();
  }

  // ---- entrada ----
  const palco = $('palco');
  const dedos = new Map();
  palco.addEventListener('pointerdown', e => {
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY, andou: 0, quando: t });
    try { palco.setPointerCapture(e.pointerId); } catch {}
  });
  palco.addEventListener('pointermove', e => {
    let d = dedos.get(e.pointerId);
    if (e.pointerType === 'mouse' && !d) { d = J.sobre || { x: e.clientX, y: e.clientY, andou: 0 }; J.sobre = d; }
    if (!d) return;
    if (J.fase === 'mira') move(e.clientX - d.x, e.clientY - d.y);
    d.andou += Math.hypot(e.clientX - d.x, e.clientY - d.y);
    d.x = e.clientX; d.y = e.clientY;
  });
  palco.addEventListener('pointerleave', () => { J.sobre = null; });
  palco.addEventListener('pointerup', e => {
    const d = dedos.get(e.pointerId);
    dedos.delete(e.pointerId);
    if (!d || e.pointerType !== 'mouse') return;
    J.sobre = d; // continua daqui, sem salto
    if (e.button === 0) solta();
  });
  palco.addEventListener('pointercancel', e => dedos.delete(e.pointerId));
  const prender = $('prender');
  prender.addEventListener('pointerdown', e => { e.preventDefault(); try { prender.setPointerCapture(e.pointerId); } catch {} segura(true); });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) prender.addEventListener(ev, () => segura(false));
  prender.addEventListener('contextmenu', e => e.preventDefault());
  $('soltar').addEventListener('pointerup', solta);
  $('soltar').addEventListener('click', e => { if (e.detail === 0) solta(); }); // teclado
  let espacoNaMira = false;
  addEventListener('keydown', e => {
    if (e.repeat && (e.code === 'Space' || e.key === 'Enter')) { e.preventDefault(); return; }
    if (J.fase !== 'mira') return;
    const seta = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key];
    if (seta) { e.preventDefault(); move(...seta); }
    if (e.code === 'Space') { e.preventDefault(); espacoNaMira = true; segura(true); }
    if (e.key === 'Enter' && e.target.id !== 'soltar') solta();
  });
  addEventListener('keyup', e => {
    if (e.code !== 'Space') return;
    // o espaço apertado na mira não pode acionar o botão que aparecer depois do tiro
    if (J.fase === 'mira' || espacoNaMira) e.preventDefault();
    espacoNaMira = false; segura(false);
  });
  addEventListener('blur', () => segura(false));

  const botaoSom = $('som');
  const pintaSom = () => { botaoSom.setAttribute('aria-pressed', estaMudo()); botaoSom.setAttribute('aria-label', estaMudo() ? 'Ligar o som' : 'Desligar o som'); botaoSom.classList.toggle('mudo', estaMudo()); };
  botaoSom.onclick = () => { liga(); alternaMudo(); pintaSom(); som.clique(); };
  pintaSom();

  palco.addEventListener('webglcontextlost', () => { $('perdeu').hidden = false; });
  palco.addEventListener('webglcontextrestored', () => { $('perdeu').hidden = true; C.refazSombra(); });
  $('perdeu').onclick = () => location.reload();

  // ---- início ----
  $('classes').replaceChildren(...CLASSES.map((c, i) => {
    const l = document.createElement('label');
    l.innerHTML = `<input type="radio" name="classe" value="${c.id}" ${i ? '' : 'checked'}><span><i style="background:${c.cor}"></i>${c.nome}</span>`;
    l.firstChild.onchange = () => { liga(); veste(c); som.clique(); };
    return l;
  }));
  previa = $('previa').getContext('2d');
  $('comecar').onclick = comeca;
  $('de-novo').onclick = comeca;
  $('trocar').onclick = () => { limpaFlechas(); mostra('inicio'); };
  veste(CLASSES[0]);
  enquadra();
  mostra('inicio');

  // ---- laço ----
  let antes = performance.now();
  C.renderer.setAnimationLoop(agora => {
    const real = (agora - antes) / 1000, dt = Math.min(.05, Math.max(0, real));
    antes = agora; t += dt;
    const parado = (t * 2.2 | 0) % 4;
    if (J.fase === 'inicio') {
      previa.clearRect(0, 0, LARG, ALT);
      previa.drawImage(sprites.frente_parado[parado], 0, 0);
    }
    if (J.fase === 'mira') {
      // o tempo de fôlego conta pelo relógio real, mesmo com fps baixo
      const passo = Math.min(.25, Math.max(0, real));
      tempoMira += passo;
      const max = folego();
      // soltar o ar não devolve tudo de uma vez
      preso = segurando ? Math.min(max + 2, preso + passo) : Math.max(0, preso - passo * 1.2);
      const quer = !segurando ? 1 : preso > max ? Math.min(2.4, piso() + (preso - max) * 1.3) : piso();
      fator += (quer - fator) * Math.min(1, passo * (segurando ? 7 : 2.5));
      const m = miraAgora();
      J.mira.x = m.x; J.mira.y = m.y;
      const [x, y] = naTela(ALVO.clone().add(new V(m.x, m.y, 0)));
      $('cruz').style.transform = `translate(${x}px, ${y}px)`;
      $('folego').style.transform = `scaleX(${Math.max(0, 1 - preso / max)})`;
      $('folego-txt').textContent = segurando ? (preso > max ? 'Sem ar! Solte o botão' : 'Segurando o ar…') : preso > 0 ? 'Recuperando o fôlego' : 'Fôlego';
      prender.classList.toggle('sem-ar', segurando && preso > max);
    }
    if (voo) {
      C.refazSombra();
      voo.u = Math.min(1, voo.u + Math.max(0, real) / .42);
      const p = ponto(voo.u, voo);
      // o +z do grupo é a cauda: olhar para o ponto anterior
      voo.f.position.copy(p);
      voo.f.lookAt(ponto(voo.u - .06, voo));
      // cravada, a haste fica inclinada para dar para ver de frente
      if (voo.u === 1) voo.f.lookAt(p.clone().add(new V(-.5, -.28, .8)));
      if (voo.u === 1) crava();
    }
    if (J.fase === 'acerto') {
      if (!J.pausa) espera -= Math.max(0, real); // pausa: só para os prints do teste
      const u = J.tiros.at(-1);
      const [x, y] = naTela(ALVO.clone().add(new V(u.x, u.y, 0)));
      $('ponto').style.transform = `translate(${x}px, ${y - 46}px)`;
      if (espera <= 0) { $('ponto').hidden = true; J.tiros.length < FLECHAS ? pergunta() : resultado(); }
    }
    // câmera: aproxima no acerto e treme de leve
    zoom += ((J.fase === 'acerto' && !calmo ? 1 : 0) - zoom) * Math.min(1, dt * 5);
    tremor = Math.max(0, tremor - dt * 3.5);
    const retrato = camera.aspect < .9; // no retrato aproxima pouco, para não cortar o arqueiro
    camera.fov = camBase.fov * (1 - (retrato ? .05 : .2) * zoom);
    camera.position.copy(camBase.pos);
    camera.position.x += Math.sin(t * 61) * .07 * tremor;
    camera.position.y += Math.cos(t * 47) * .05 * tremor;
    camera.lookAt(camBase.alvo.clone().lerp(ALVO, zoom * (retrato ? .2 : .7)));
    camera.updateProjectionMatrix();
    if (J.fase === 'pergunta') pose(sprites.atirar[0]);
    if (J.fase === 'resultado') pose(sprites.frente_parado[parado]);
    // respiração também na pose de tiro
    arqueiro.scale.y = J.fase === 'mira' && !segurando || J.fase === 'pergunta' ? 1 + Math.sin(t * 1.75) * .008 : 1;
    C.desenha(t, real);
  });
}
