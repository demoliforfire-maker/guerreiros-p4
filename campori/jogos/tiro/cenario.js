// Cenário HD-2D do Tiro ao Alvo, vivo: acampamento, tanque, plateia, diretor, flechas, queda e pós-processamento.
import * as THREE from '../../vendor/three.module.js?v=02a47350ad';
import { RAIO, desenhaAlvo } from './alvo.js?v=02a47350ad';
import * as T from './texturas-tiro.js?v=02a47350ad';
import { personagem as desbravador, PELES, CLUBE } from '../../comum/personagem.js?v=02a47350ad';
import { diretor, DL, DA, PE_EM_PE, ASSENTO } from '../../comum/diretor.js?v=02a47350ad';

const V = THREE.Vector3, V2 = THREE.Vector2, { acaso, pega } = T;
export const P = 2.3 / 48; // um pixel de sprite em unidades do cenário (igual para todos)
export const TANQUE = { w: 4.0, d: 1.7, borda: 1.62, agua: 1.48, prancha: 2.95 };
const CORES = ['#2f6fd0', '#d8432f', '#2f9950', '#f4efe2', '#8a2444', '#e9b41c'];

// sprites de gente: cada desenho custa alguns milissegundos, então fica guardado e nascem poucos por quadro
const sprites = new Map();
let folga = 2;
function textura(cv, liso) {
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.magFilter = liso ? THREE.LinearFilter : THREE.NearestFilter; t.anisotropy = 4;
  return t;
}
function sprite(chave, faz, ja) {
  let s = sprites.get(chave);
  if (!s && (ja || folga > 0)) { folga--; sprites.set(chave, s = textura(faz())); }
  return s;
}
const spriteDiretor = (expr, sentado) => sprite(`d:${expr}:${sentado}`, () => diretor(expr, { sentado, luz: .6 }), true);
// quadros do arqueiro (tempo da pose "atirar")
export const TEMPOS = [0, .14, .28, .42, .55, .72, .76, .8, .84, .9];
const spriteArqueiro = (eu, t) => sprite(`eu:${eu.corte}${eu.pele}${eu.cabelo}${eu.classe}:${t}`, () => desbravador(eu, 'atirar', { t, luz: .65 }), true);

export function monta(renderer, { W, H, eu, calmo }) {
  const pe = W < H;
  const cena = new THREE.Scene();
  const texturas = new Map();
  const tx = (cv, liso) => { if (!texturas.has(cv)) texturas.set(cv, textura(cv, liso)); return texturas.get(cv); };
  const rep = (cv, x, y) => { const t = textura(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };
  cena.background = tx(T.ceu(), true);
  cena.fog = new THREE.Fog('#c4809a', 30, 90);

  // ---- posições (mudam na tela em pé) ----
  const POS = pe
    ? { crianca: new V(-1.5, 0, 3.2), alvo: new V(-1.55, 3.0, -8), tanque: new V(1.15, 0, -2) }
    : { crianca: new V(-4.1, 0, .6), alvo: new V(-.55, 2.1, -4), tanque: new V(4.15, 0, -2.4) };
  const tq = POS.tanque;
  const Q = { ...TANQUE, w: pe ? 3.4 : TANQUE.w }, w2 = Q.w / 2, d2 = Q.d / 2;

  // ---- câmera: um enquadramento por momento ----
  const CAMS = {
    jogo: { olha: pe ? new V(0, 2.25, -2) : new V(0, 2.55, -3), meia: pe ? 6.6 : 3.95, elev: pe ? 13 : 7 },
    queda: { olha: new V(tq.x - (pe ? 0 : .15), pe ? 2.0 : 2.7, tq.z), meia: pe ? 5.4 : 2.95, elev: pe ? 12 : 6 },
    caiu: { olha: new V(tq.x - (pe ? .7 : 1.2), 2.15, tq.z), meia: pe ? 4.6 : 2.95, elev: 7 },
    seco: { olha: new V(tq.x - (pe ? .7 : 1.3), 2.6, tq.z), meia: pe ? 4.6 : 3.05, elev: 6 },
  };
  const dist = 20;
  function poeCamera(cam, c, mais = 1) {
    const e = THREE.MathUtils.degToRad(c.elev);
    cam.fov = THREE.MathUtils.radToDeg(2 * Math.atan(c.meia * mais / dist)); cam.aspect = W / H;
    cam.position.set(c.olha.x, c.olha.y + dist * Math.sin(e), c.olha.z + dist * Math.cos(e));
    cam.lookAt(c.olha); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    return cam;
  }
  const nova = () => new THREE.PerspectiveCamera(30, W / H, 1, 220);
  const camera = poeCamera(nova(), CAMS.jogo), fixas = Object.fromEntries(Object.entries(CAMS).map(([k, c]) => [k, poeCamera(nova(), c)]));
  const raio = (cam, x, y) => { const r = new THREE.Raycaster(); r.setFromCamera(new V2(x, y), cam); return r.ray; };
  // ponto da tela (0..1) numa profundidade z, vista por um enquadramento
  const noMundo = (u, v, z, cam = fixas.jogo) => raio(cam, u * 2 - 1, 1 - v * 2).intersectPlane(new THREE.Plane(new V(0, 0, 1), -z), new V());
  const uDe = (x, z, cam = fixas.jogo) => (new V(x, 1.5, z).project(cam).x + 1) / 2;

  // ---- luz ----
  cena.add(new THREE.HemisphereLight('#8478ee', '#4c386c', 1.35));
  const sol = new THREE.DirectionalLight('#ffb05e', 5.2);
  sol.position.set(-10, 8, -14); sol.target.position.set(0, 0, -3);
  sol.castShadow = true; sol.shadow.mapSize.setScalar(Math.min(W, H) < 600 ? 1024 : 2048);
  Object.assign(sol.shadow.camera, { left: -18, right: 18, top: 15, bottom: -15, near: 1, far: 50 });
  sol.shadow.bias = -.0006; sol.shadow.normalBias = .03;
  cena.add(sol, sol.target);
  const frente = new THREE.DirectionalLight('#ffc8a0', .75); frente.position.set(5, 6, 12); cena.add(frente);
  const ponto = (cor, i, alc, x, y, z) => { const l = new THREE.PointLight(cor, i, alc, 1.5); l.position.set(x, y, z); cena.add(l); return l; };

  const mat = o => new THREE.MeshLambertMaterial(o);
  const basico = o => new THREE.MeshBasicMaterial(o);
  function mesh(geo, material, x = 0, y = 0, z = 0, pai = cena, sombra = true) {
    const m = new THREE.Mesh(geo, material); m.position.set(x, y, z); m.castShadow = sombra; m.receiveShadow = true; pai.add(m); return m;
  }
  const caixa = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const plano = (w, h) => new THREE.PlaneGeometry(w, h);
  function vara(a, b, r, material, pai = cena) {
    const d = new V().subVectors(b, a);
    const m = mesh(new THREE.CylinderGeometry(r, r, d.length(), 7), material, 0, 0, 0, pai);
    m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new V(0, 1, 0), d.normalize());
    return m;
  }
  // placa em pé, com a base no chão
  function placa(mapa, larg, x, y, z, { cor = '#ffffff', sombra = true, nevoa = true, pai = cena, ancora = 0 } = {}) {
    const img = mapa.image || mapa, alt = larg * img.height / img.width, g = plano(larg, alt);
    g.translate(0, alt / 2 - ancora, 0);
    const m = new THREE.Mesh(g, basico({ map: mapa.isTexture ? mapa : tx(mapa), alphaTest: .5, color: cor, fog: nevoa, side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.castShadow = sombra; pai.add(m); return m;
  }
  const luzes = T.halo(), verde = T.halo(220, 255, 150);
  function glow(x, y, z, tam, opac = 1, cv = luzes, pai = cena) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx(cv, true), blending: THREE.AdditiveBlending, depthWrite: false, opacity: opac, fog: false }));
    s.position.set(x, y, z); s.scale.setScalar(tam); pai.add(s); return s;
  }
  // mancha de contato arroxeada
  function contato(x, z, rx, rz = rx * .4, o = .5, pai = cena) {
    const m = mesh(new THREE.CircleGeometry(1, 24), basico({ color: '#1c1048', transparent: true, opacity: o, depthWrite: false }), x, .015, z, pai, false);
    m.rotation.x = -Math.PI / 2; m.scale.set(rx, rz, 1); m.receiveShadow = false;
  }

  // ---- céu: sol, nuvens, morros ----
  const solPos = noMundo(pe ? .5 : .36, pe ? .15 : .115, -64);
  const disco = mesh(new THREE.CircleGeometry(1.15, 32), basico({ color: '#fff6cc', fog: false }), solPos.x, solPos.y, solPos.z, cena, false);
  disco.receiveShadow = false;
  glow(solPos.x, solPos.y, -63, 17, .85); glow(solPos.x, solPos.y, -63, 40, pe ? .14 : .22);
  const nv = T.nuvem();
  [[.1, .06, 17], [.56, .04, 13], [.78, .11, 20], [.95, .03, 12], [.3, .02, 10]].forEach(([u, v, l]) => {
    const p = noMundo(u, v, -70);
    mesh(plano(l, l / 4), basico({ map: tx(nv), transparent: true, opacity: .9, fog: false, depthWrite: false }), p.x, p.y, p.z, cena, false);
  });
  [[-66, '#6c4686', '#ffc090', 66, 34, .021, 0, 1, 150], [-54, '#4a3670', '#ff9c72', 44, 24, .031, 6, 4, 130], [-42, '#2c2c58', '#e08a5c', 25, 15, .043, 10, 2.2, 110]].forEach(([z, cor, luz, base, amp, f, arv, fase, larg]) => {
    const cv = T.morro(cor, luz, base, amp, f, arv, fase);
    const m = placa(cv, larg, 0, -.6, z, { sombra: false, nevoa: false });
    m.scale.y = .47;
  });

  // ---- chão, lago e névoa ----
  const c = POS.crianca, a = POS.alvo;
  // chão pintado na grade do enquadramento principal (com margem) e projetado no mundo: os outros enquadramentos não "nadam"
  const MARGEM = 1.5, camChao = poeCamera(nova(), CAMS.jogo, MARGEM);
  const B = Math.max(2, Math.round(P * H / (4 * CAMS.jogo.meia) + .3)), LW = W * MARGEM, LH = H * MARGEM, gw = Math.ceil(LW / B), gh = Math.ceil(LH / B);
  const noChao = (i, j) => { const q = raio(camChao, (i + .5) * B / LW * 2 - 1, 1 - (j + .5) * B / LH * 2).intersectPlane(new THREE.Plane(new V(0, 1, 0), 0), new V()); return q && q.z > -32 ? [q.x, q.z] : null; };
  const naGrade = (x, z) => { const p = new V(x, 0, z).project(camChao); return [(p.x + 1) / 2 * LW / B, (1 - p.y) / 2 * LH / B]; };
  const mapa = tx(T.chao(gw, gh, noChao, naGrade,
    [[c.x - .2, c.z + 6, c.x, c.z, 1.05], [c.x, c.z, a.x, a.z + .7, .9], [a.x, a.z + 1, tq.x - .6, tq.z + 1.7, .65]],
    [[tq.x, tq.z + 1.2, 2.5, 1.2]]));
  mapa.minFilter = THREE.NearestFilter; mapa.generateMipmaps = false;
  const mChao = mat({ map: mapa });
  const ref = { value: new THREE.Matrix4().multiplyMatrices(camChao.projectionMatrix, camChao.matrixWorldInverse) };
  const escala = { value: new V2(LW / (gw * B), LH / (gh * B)) };
  mChao.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { ref, escala });
    sh.vertexShader = 'uniform mat4 ref; varying vec4 vRef;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vRef = ref * modelMatrix * vec4(transformed, 1.);');
    sh.fragmentShader = 'uniform vec2 escala; varying vec4 vRef;\n' + sh.fragmentShader.replace('#include <map_fragment>',
      'vec2 q = vRef.xy / vRef.w * .5 + .5; diffuseColor *= texture2D(map, vec2(q.x * escala.x, 1. - (1. - q.y) * escala.y));');
  };
  const chao = mesh(plano(60, 60), mChao, 0, 0, 0, cena, false);
  chao.rotation.x = -Math.PI / 2;
  const fundo = mesh(plano(240, 140), mat({ color: '#56663c' }), 0, -.04, -30, cena, false); fundo.rotation.x = -Math.PI / 2;
  const xSol = 256 + solPos.x * .28 * 512 / 60;
  const lg = mesh(plano(60, 13), basico({ map: tx(T.lago(Math.max(60, Math.min(450, xSol)))), fog: false }), 0, .02, -21, cena, false); lg.rotation.x = -Math.PI / 2;
  for (const [z, cor, o, y] of [[-12.5, '#e8a8b0', .75, .5], [-27, '#f0b098', 1, 1], [-40, '#d89ab8', 1, 1.6]]) {
    mesh(plano(90, 4.5), basico({ map: tx(T.nevoa(cor), true), transparent: true, opacity: o, depthWrite: false, fog: false }), 0, y, z, cena, false).receiveShadow = false;
  }

  // ---- árvores ----
  const tons = [['#1d3548', '#2b5247', '#4f7a48', '#ffc860'], ['#203046', '#33564a', '#66843f', '#ffb454'], ['#2a2e50', '#45603a', '#8a8c3c', '#ffd56a']];
  const pinhos = [0, 1, 2, 3, 4, 5].map(i => T.pinheiro(tons[i % 3]));
  const copas = [T.arvore(tons[1]), T.arvore(['#46283e', '#7c4a3a', '#b8743c', '#ffd06a'])];
  const arv = (x, z, h, cv = pega(pinhos)) => { placa(cv, h * cv.width / cv.height, x, 0, z, { cor: '#e4dcf0' }); contato(x, z, h * .2, h * .06, .35); };
  [[-9.3, -9, 7.2], [-7.6, -13.5, 6], [-11.5, -5, 6.5], [8.6, -10.5, 6.6], [10.6, -6.5, 7.6], [7.2, -15, 5.5], [-12, -14, 7], [12.5, -13, 7]].forEach(x => arv(...x));
  arv(-8.6, -6.6, 4.4, copas[0]); arv(9.4, -3.4, 4.6, copas[1]);
  for (let i = 0; i < 70; i++) {
    const x = (i - 35) * 1.25 + acaso() * 1.5, meio = x > -9 && x < 6;
    if (meio && i % 3) continue;
    arv(x, -29 - acaso() * 8, meio ? 2 + acaso() * 1.4 : 3.5 + acaso() * 3.5);
  }

  // ---- barracas ----
  const corda = mat({ color: '#d8c090' }), pau = mat({ map: tx(T.madeira('#6d4526')) });
  const cordas = []; // [grupo, topo, pé, estaca]
  // caixa na tela de cada personagem: nada (vaga-lume, mato, corda) passa por cima
  const gente = [];
  function ocupa(m) {
    cena.updateMatrixWorld();
    const b = new THREE.Box3().setFromObject(m), q = new THREE.Box2();
    for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) { const p = new V(x, y, b.max.z).project(camera); q.expandByPoint(new THREE.Vector2(p.x, p.y)); }
    q.expandByScalar(-(q.max.x - q.min.x) * .06);
    gente.push({ q, z: b.max.z });
  }
  // o ponto do mundo aparece na frente de alguém?
  const tapa = (v, folga = 0) => { const p = v.clone().project(camera), q = new THREE.Vector2(p.x, p.y); return gente.some(g => v.z > g.z - .05 && g.q.distanceToPoint(q) <= folga); };
  function barraca(x, z, giro, cores, esc = 1) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = giro; g.scale.setScalar(esc); cena.add(g);
    const forma = (pts) => new THREE.Shape(pts.map(p => new THREE.Vector2(...p)));
    const t = T.lona(...cores), mt = mat({ map: rep(t, .42, .5) });
    // duas águas com beiral e a lona curvada
    mesh(new THREE.ExtrudeGeometry(forma([[-1.45, 0], [-1.3, .42], [0, 1.95], [1.3, .42], [1.45, 0]]), { depth: 2.4, bevelEnabled: false }), mt, 0, 0, -1.2, g);
    mesh(new THREE.ShapeGeometry(forma([[-.66, 0], [.66, 0], [0, 1.4]])), basico({ color: '#7a3820' }), 0, .01, 1.215, g, false);
    mesh(new THREE.ShapeGeometry(forma([[-.5, 0], [.5, 0], [0, 1.08]])), basico({ color: '#ffb45a' }), 0, .01, 1.22, g, false);
    mesh(new THREE.ShapeGeometry(forma([[-.36, 0], [.36, 0], [.3, .2], [-.3, .2]])), basico({ color: '#3a2440' }), 0, .02, 1.225, g, false);
    for (const s of [-1, 1]) mesh(new THREE.ShapeGeometry(forma([[0, 0], [s * .72, 0], [s * .04, 1.46]])), mat({ color: cores[2], side: THREE.DoubleSide }), s * .12, .02, 1.25 + s * .005, g, false);
    vara(new V(0, 2, -1.45), new V(0, 2, 1.45), .05, pau, g);
    for (const s of [-1, 1]) for (const fz of [-1, 1]) {
      cordas.push([g, new V(0, 1.97, fz * 1.25), new V(s * 2, 0, fz * 1.75), new V(s * 2.07, .28, fz * 1.8)]);
    }
    ponto('#ff9a4a', 3.5, 4, x + Math.sin(giro) * 1.9, .7, z + Math.cos(giro) * 1.9);
  }
  barraca(-6.4, -8.6, .55, ['#c8452f', '#8e2a2c', '#f07a48', '#f0d28c'], 1.15);
  barraca(-2.9, -11.8, .18, ['#3d7590', '#27506c', '#6cb0b4', '#f3e2b8'], 1.05);
  barraca(3.0, -11.4, -.22, ['#d9ac5a', '#a87c3e', '#f6d890', '#b04030'], 1.05);
  barraca(7.3, -7.8, -.6, ['#5a7c3c', '#3a5630', '#8aa850', '#f0d28c'], 1.15);

  // ---- bandeirinhas, lampiões ----
  const bambu = mat({ color: '#b9a045' });
  const bandeirinhas = [], lampioes = [];
  function varal(p, q, n, queda) {
    let ant = p;
    for (let i = 1; i <= n; i++) {
      const t = i / n, x = new V().lerpVectors(p, q, t); x.y -= Math.sin(t * Math.PI) * queda;
      vara(ant, x, .012, mat({ color: '#4a3226' }));
      const g = new THREE.BufferGeometry().setFromPoints([new V(-.17, 0, 0), new V(.17, 0, 0), new V((acaso() - .5) * .14, -.42, .05)]); g.computeVertexNormals();
      const meio = new V().addVectors(ant, x).multiplyScalar(.5);
      bandeirinhas.push(mesh(g, mat({ color: CORES[i % 6], side: THREE.DoubleSide, emissive: CORES[i % 6], emissiveIntensity: .38 }), meio.x, meio.y, meio.z, cena, false));
      ant = x;
    }
  }
  for (const x of [-4.9, 5.9]) vara(new V(x, 0, -7), new V(x, 4.9, -7), .09, bambu);
  varal(new V(-4.9, 4.8, -7), new V(5.9, 4.8, -7), 24, .75);
  varal(new V(-4.9, 4.8, -7), new V(-10, 2.9, -3), 10, .5); varal(new V(5.9, 4.8, -7), new V(10.5, 2.9, -3), 10, .5);
  function lampiao(x, z, forca = 7) {
    vara(new V(x, 0, z), new V(x, 2.15, z), .07, pau);
    const s = x < 0 ? 1 : -1, lx = x + s * .42;
    vara(new V(x, 2.05, z), new V(lx, 2.12, z), .035, pau);
    mesh(caixa(.24, .3, .24), basico({ color: '#fff0b0' }), lx, 1.8, z, cena, false);
    for (const y of [1.98, 1.63]) mesh(caixa(.36, .08, .36), mat({ color: '#2b2024' }), lx, y, z);
    lampioes.push(glow(lx, 1.8, z + .2, 1.9, .75)); ponto('#ffa53d', forca, 6.5, lx, 1.75, z + .4);
    contato(x, z, .2);
  }
  if (pe) { lampiao(-4.6, -4, 9); lampiao(3.4, -5.5); }
  else { lampiao(-2.2, -7.6, 9); lampiao(8.1, -4.5, 8); lampiao(1.4, -6.3, 6); lampiao(-6.6, .2, 7); }

  // ---- fogueira ----
  const fx = pe ? -3 : -6.1, fz = pe ? -1 : -2.6;
  for (let i = 0; i < 9; i++) { const an = i / 9 * 6.28; mesh(new THREE.DodecahedronGeometry(.17), mat({ color: '#8f8490' }), fx + Math.cos(an) * .55, .09, fz + Math.sin(an) * .5); }
  for (let i = 0; i < 5; i++) { const an = i / 5 * 6.28; const m = mesh(new THREE.CylinderGeometry(.07, .09, .8, 6), pau, fx + Math.cos(an) * .18, .24, fz + Math.sin(an) * .18); m.rotation.set(Math.sin(an) * .9, 0, -Math.cos(an) * .9); }
  const chamas = [0, 1.9, 4.1].map(fase => tx(T.tela(20, 28, g => {
    for (const [cor, l, al] of [['#d8431f', 9, 26], ['#f58a1f', 6.5, 20], ['#ffd23f', 4.2, 13], ['#fff5c0', 2.2, 7]]) for (let y = 0; y < al; y++) {
      const t = y / al, w = l * (1 - t ** 1.6) * (t < .2 ? .7 + t * 1.5 : 1); g.fillStyle = cor; g.fillRect(Math.round(10 + Math.sin(y * .6 + fase) * t * 3 - w), 27 - y, Math.max(1, Math.round(w * 2)), 1);
    }
  })));
  const fogo = placa(chamas[0], .95, fx, .1, fz, { sombra: false, nevoa: false });
  const brasa = glow(fx, .7, fz + .3, 3, .55), luzFogo = ponto('#ff7a26', 16, 8, fx, .9, fz);

  // ---- plateia atrás de uma corda ----
  const cores = ['#2a1b14', '#5b3620', '#a86a2c', '#14121a'], classes = ['#2f6fd0', '#cf3b32', '#2f9950', '#8d939c', '#8a2444', '#e9b41c'];
  const PL = 40 * P;
  const grupo = () => { const g = new THREE.Group(); cena.add(g); return g; };
  const G = { jogo: grupo(), queda: grupo(), caiu: grupo(), seco: grupo() };
  const gentes = []; // quem se mexe
  function pessoa(opts, x, y, z, { esc = 1, cor = '#d6c6e4', nevoa = true, pai = cena, luz = .6, um = false, festa = false, pula = 0, fase = acaso() } = {}) {
    const chave = 'p:' + Object.values(opts).join() + luz + um;
    const faz = (pose, t) => () => desbravador(opts, pose, { t, luz, um });
    const m = placa(sprite(chave + 'f', faz('frente', 0), true), PL * esc, x, y, z, { cor, ancora: 2 * P, nevoa, pai });
    sprite(chave + 'F', faz('festa', .46), true);
    gentes.push({ m, chave, faz, y, festa, pula, fase, pai });
    return m;
  }
  // grupos com respiro entre eles, para o lago e o alvo aparecerem
  const grupos = pe ? [[-4.6, 3], [2.1, 3]] : [[-9.6, 3], [-5.6, 3], [2.2, 2], [7.2, 3], [10, 2]];
  const noTanque = uDe(tq.x - 2.3, tq.z), noTanqueD = uDe(tq.x + 2.3, tq.z);
  let n = 0;
  for (const [gx, qt] of grupos) for (let k = 0; k < qt; k++, n++) {
    const x = gx + k * .86 + (acaso() - .5) * .2, z = -9.4 - (k % 2) * .8, sobe = (k % 2) * .08;
    const tela = uDe(x, z);
    if (tela > noTanque && tela < noTanqueD) continue; // ninguém atrás do tanque e das pernas do diretor
    const p = pessoa({ pele: PELES[(n * 7 + (n >> 2)) % 3], cabelo: cores[(n * 5 + (n >> 1)) % 4], classe: classes[n % 6], corte: ['curto', 'topete', 'cacheado', 'longo', 'puffs', 'trancas'][(n * 5 + 1) % 6] },
      x, sobe, z, { esc: .84 + (n * 37 % 5) * .035, um: n % 3 === 1 });
    if (n % 2) p.scale.x = -1;
    ocupa(p); contato(x, z, .42);
  }
  // gente do clube em lugar fixo: a convidada aparece SEMPRE, à frente e sem nada por cima.
  // [quem, u da tela (0..1), z, escala]; na queda: [quem, x e z em relação ao tanque]
  const noTq = (q, dx, dz) => [q, uDe(tq.x + dx, tq.z + dz, fixas.queda), tq.z + dz, pe ? .8 : 1];
  const fim = pe ? [['ondulado', uDe(tq.x - 2.5, tq.z + .9, fixas.caiu), tq.z + .9], ['convidada', uDe(tq.x - 1.95, tq.z + 1.7, fixas.caiu), tq.z + 1.7]]
    : [['liso', .815, -6], ['franja', .975, -6], ['ondulado', .955, tq.z - .4], ['convidada', .875, tq.z + .7]];
  const LUGARES = {
    jogo: pe ? [['cachos', .06, -7], ['franja', .4, -7], ['ondulado', .07, -4.6], ['liso', .34, -5], ['convidada', .2, -3.2]]
      : [['cachos', .16, -7], ['franja', .605, -6.5], ['ondulado', .215, -5.2], ['liso', .345, -5.8], ['convidada', .28, -3.8]],
    queda: pe ? [noTq('ondulado', -1.75, 4.4), noTq('franja', 0, 4.1), noTq('cachos', 1.75, 4.4), noTq('convidada', -.85, 5.5), noTq('liso', .9, 5.5)]
      : [noTq('ondulado', -4.3, .5), noTq('convidada', -2.85, 1.2), noTq('cachos', 3.5, -.8), noTq('liso', 2.75, 1), noTq('franja', 4.2, 1.2)],
    caiu: fim, seco: fim,
  };
  const convidada = {};
  for (const [nome, lugares] of Object.entries(LUGARES)) lugares.forEach(([quem, ub, z, esc = 1], i) => {
    const cam = fixas[nome], x = noMundo(ub, .6, z, cam).x, eh = quem === 'convidada';
    const festa = nome === 'queda' || nome === 'caiu';
    const p = pessoa({ ...CLUBE[quem], classe: classes[i % 6] }, x, 0, z, { esc, cor: eh ? '#eee2ee' : '#e6d6ea', nevoa: false, pai: G[nome], luz: eh ? .35 : .55, festa, pula: nome === 'queda' ? (eh ? .12 : .1 + (i % 3) * .12) : 0, fase: i * .21 });
    contato(x, z, .48 * esc, undefined, .5, G[nome]);
    if (nome === 'jogo') ocupa(p);
    if (eh) convidada[nome] = new V(x, 0, z);
  });
  const zc = -8.3;
  for (const [de, ate] of [[-10, -2.5], [1.6, 10]]) {
    for (let x = de; x <= ate + .1; x += (ate - de) / 5) { vara(new V(x, 0, zc), new V(x, .9, zc), .07, pau); mesh(caixa(.18, .1, .18), pau, x, .93, zc); contato(x, zc, .2); }
    for (let x = de; x < ate - .1; x += (ate - de) / 5) { const m = x + (ate - de) / 10; vara(new V(x, .8, zc), new V(m, .62, zc), .035, corda); vara(new V(m, .62, zc), new V(x + (ate - de) / 5, .8, zc), .035, corda); }
  }

  // ---- alvo, flechas ----
  const alvo = new THREE.Group(); alvo.position.copy(POS.alvo); cena.add(alvo);
  const cil = mesh(new THREE.CylinderGeometry(RAIO * 1.06, RAIO * 1.06, .34, 32), mat({ map: rep(T.tela(64, 64, g => { g.fillStyle = '#c99b43'; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 700; i++) { g.fillStyle = pega(['#e2bb5c', '#a67a2e', '#f0d27a', '#8a6224']); g.fillRect(acaso() * 64, acaso() * 64, 5, 1); } }), 1, 1) }), 0, 0, -.19, alvo);
  cil.rotation.x = Math.PI / 2;
  mesh(new THREE.CircleGeometry(RAIO, 56), basico({ map: tx(desenhaAlvo()), color: '#eee2d2', fog: false }), 0, 0, 0, alvo, false);
  mesh(new THREE.TorusGeometry(RAIO * 1.04, .075, 7, 48), mat({ color: '#a86a30', emissive: '#4a2408' }), 0, 0, -.02, alvo, false);
  const h = POS.alvo.y;
  for (const s of [-1, 1]) vara(new V(s * 1.75, -h, .1), new V(s * .55, 1.55, -.45), .095, bambu, alvo);
  vara(new V(0, -h, -1.8), new V(0, 1.55, -.5), .095, bambu, alvo);
  vara(new V(-1.7, -1.55, .08), new V(1.7, -1.55, .08), .075, bambu, alvo);
  contato(POS.alvo.x, POS.alvo.z - .3, 2.1, .7, .4);
  const haste = new THREE.CylinderGeometry(.033, .033, 1, 6).rotateX(Math.PI / 2);
  const flechas = grupo();
  function novaFlecha() {
    const g = new THREE.Group(); flechas.add(g);
    mesh(haste, basico({ color: '#f0c878' }), 0, 0, .5, g);
    for (let i = 0; i < 3; i++) { const m = mesh(plano(.22, .34).rotateX(Math.PI / 2), basico({ color: i ? eu.classe : '#fff6e0', side: THREE.DoubleSide }), 0, 0, .86, g); m.rotation.z = i * Math.PI / 3; }
    mesh(caixa(.09, .09, .09), basico({ color: '#3a2418' }), 0, 0, 1.02, g);
    return g;
  }
  // flecha cravada em (dx, dy) a partir do centro do alvo
  function crava(dx, dy, g = novaFlecha()) {
    g.position.set(POS.alvo.x + dx, POS.alvo.y + dy, POS.alvo.z + .02);
    g.rotation.set(.34 + dy * .1, -.45 - dx * .1, 0); return g;
  }

  // ---- tanque ----
  const tanque = new THREE.Group(); tanque.position.copy(tq); cena.add(tanque);
  const tabua = mat({ map: rep(T.madeira('#8a5230'), 2, 1) }), escura = mat({ map: rep(T.madeira('#5e3624'), 1, 1) });
  const ferro = mat({ map: rep(T.metal(), 3, 1), emissive: '#1c1a2c' });
  mesh(caixa(Q.w, .24, Q.d), tabua, 0, .12, 0, tanque);
  mesh(caixa(Q.w, Q.borda, .14), escura, 0, Q.borda / 2, -d2, tanque);
  mesh(plano(Q.w - .2, Q.agua - .24), basico({ color: '#27557c' }), 0, (Q.agua + .24) / 2, -d2 + .09, tanque, false);
  for (const s of [-1, 1]) {
    mesh(caixa(.14, Q.borda, Q.d), tabua, s * w2, Q.borda / 2, 0, tanque);
    mesh(caixa(.24, Q.borda + .12, .24), escura, s * w2, (Q.borda + .12) / 2, d2, tanque);
    mesh(caixa(.2, Q.prancha + .1, .2), escura, s * (w2 + .02), (Q.prancha + .1) / 2, -d2 * .5, tanque);
    mesh(caixa(.28, .1, .28), ferro, s * (w2 + .02), Q.prancha + .14, -d2 * .5, tanque);
    for (const y of [.3, 1.2]) mesh(caixa(.3, .13, .3), ferro, s * w2, y, d2, tanque);
    mesh(caixa(.18, .13, Q.d + .1), ferro, s * w2, Q.borda, 0, tanque);
  }
  mesh(caixa(Q.w, .15, .2), ferro, 0, .24, d2 + .02, tanque);
  const mapaVidro = rep(T.vidro(), 1, 1), vidro = mesh(plano(Q.w - .2, Q.agua - .3), basico({ map: mapaVidro, transparent: true, depthWrite: false, fog: false }), 0, (Q.agua + .3) / 2, d2 + .06, tanque, false);
  vidro.renderOrder = 3;
  const mapaSup = rep(T.superficie(), 1, 1), sup = mesh(plano(Q.w - .14, Q.d - .1), basico({ map: mapaSup, transparent: true, opacity: .9, depthWrite: false }), 0, Q.agua, 0, tanque, false);
  sup.rotation.x = -Math.PI / 2; sup.renderOrder = 2;
  contato(tq.x + .2, tq.z + .2, 2.1, 1.1, .55);
  ponto('#66d8ff', 3, 4, tq.x, 1.0, tq.z + 1.8);
  // prancha com dobradiça à direita
  const dobra = new THREE.Group(); dobra.position.set(w2, Q.prancha - .08, .1); tanque.add(dobra);
  mesh(caixa(Q.w - .1, .26, .8), mat({ map: rep(T.madeira('#c98a48'), 3, 1), emissive: '#3a1c08' }), -(Q.w - .1) / 2, 0, 0, dobra);
  mesh(caixa(Q.w - .1, .045, .04), basico({ color: '#ffd58a' }), -(Q.w - .1) / 2, .12, .41, dobra, false);
  mesh(caixa(Q.w - .1, .045, .04), basico({ color: '#4a2414' }), -(Q.w - .1) / 2, -.12, .41, dobra, false);
  for (const x of [-.22, -Q.w + .32]) mesh(caixa(.2, .25, .84), ferro, x, 0, 0, dobra);
  // alavanca: do alvo até a trava da prancha (solta e presa)
  const alavanca = [grupo(), grupo()];
  if (!pe) {
    const px = tq.x - w2 - .75, pz = tq.z - .55;
    vara(new V(px, 0, pz), new V(px, 2.05, pz), .1, pau);
    contato(px, pz, .3);
    alavanca.forEach((g, caiu) => {
      const de = caiu ? new V(px - .5, 2.6, pz) : new V(px - .7, 1.95, pz), ate = caiu ? new V(px + .5, 1.55, pz + .1) : new V(tq.x - w2 + .05, Q.prancha - .15, tq.z - .3);
      vara(de, ate, .065, mat({ color: '#c9924e' }), g);
      vara(new V(POS.alvo.x + 1.2, POS.alvo.y - .2, POS.alvo.z - .2), de, .022, corda, g);
    });
    mesh(new THREE.SphereGeometry(.17, 12, 8), mat({ color: '#d8392a', emissive: '#5a0c08' }), px, 2.08, pz + .1);
  } else vara(new V(POS.alvo.x + 1.2, POS.alvo.y - .3, POS.alvo.z), new V(tq.x - w2, Q.prancha - .1, tq.z - .3), .025, corda);
  // placa do tanque
  placa(T.tela(64, 20, g => {
    g.fillStyle = '#3a2018'; g.fillRect(0, 0, 64, 20); g.fillStyle = '#f4dca8'; g.fillRect(2, 2, 60, 16); g.fillStyle = '#b42d22';
    g.font = '900 10px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TCHIBUM!', 32, 11);
  }), 1.15, 0, -.02, d2 + .17, { pai: tanque, sombra: false, cor: '#fff0e0' });

  // ---- diretor ----
  const dir = placa(spriteDiretor('desconfiado', true), DL * P, 0, Q.prancha, .56, { cor: '#fff2ec', nevoa: false, ancora: (DA - ASSENTO) * P, pai: tanque });
  const geoSentado = dir.geometry, geoEmPe = plano(DL * P, DA * P).translate(0, DA * P / 2 - (DA - PE_EM_PE) * P, 0);
  ocupa(dir);
  function vesteDiretor(expr, sentado) {
    dir.material.map = spriteDiretor(expr, sentado);
    dir.geometry = sentado ? geoSentado : geoEmPe;
  }

  // ---- criança ----
  const arqueiro = placa(spriteArqueiro(eu, .28), PL * (pe ? 1.14 : 1.08), c.x, 0, c.z, { cor: '#fff4ea', ancora: 2 * P });
  for (const t of TEMPOS) spriteArqueiro(eu, t);
  ocupa(arqueiro); contato(c.x + .1, c.z, .75, .3, .6);
  const sombraArqueiro = cena.children.at(-1);
  ponto('#ffc070', 4, 4, c.x + .8, 1.8, c.z + 1.2);

  // ---- cordas das barracas, mato em tufos, pedras, caixotes ----
  for (const [g, topo, pe_, estaca] of cordas) {
    g.updateMatrixWorld();
    const A = g.localToWorld(topo.clone()), B_ = g.localToWorld(pe_.clone());
    if (Array.from({ length: 25 }, (_, i) => A.clone().lerp(B_, i / 24)).some(v => tapa(v, .012))) continue;
    vara(topo, pe_, .012, corda, g); vara(pe_, estaca, .045, pau, g);
  }
  const tufos = [['#2f4a26', '#5a7a34', '#a4b450'], ['#2c4430', '#4c6e3a', '#8aa44c'], ['#44522a', '#728238', '#c4b458']].flatMap(tom => [T.tufo(tom, 0), T.tufo(tom, 1)]);
  // um pixel do tufo = um pixel do chão, na profundidade em que ele está
  const pixelEm = (x, z) => B * -new V(x, 0, z).applyMatrix4(camera.matrixWorldInverse).z * 2 * CAMS.jogo.meia / dist / H;
  // o tufo inteiro não pode encostar em personagem que esteja atrás dele
  const livre = (x, z, w, h) => {
    const p = new V(x - w / 2, 0, z).project(camera), q = new V(x + w / 2, h, z).project(camera);
    const cx = new THREE.Box2(new THREE.Vector2(p.x, p.y), new THREE.Vector2(q.x, q.y));
    return !gente.some(g => z > g.z - .1 && g.q.intersectsBox(cx));
  };
  // grupos só nas bordas, na cerca, no tanque, nas barracas e na fogueira: [x, z, quantos]
  const beira = (u, v) => { const p = new THREE.Raycaster(); p.setFromCamera(new THREE.Vector2(u * 2 - 1, 1 - v * 2), camera); const g = p.ray.intersectPlane(new THREE.Plane(new V(0, 1, 0), 0), new V()); return [g.x, g.z]; };
  const moitas = [];
  for (const x of [-10, -8.5, -7, -5.5, -4, -2.5, 1.6, 3.3, 5, 6.7, 8.3, 10]) moitas.push([x + .2, -8.15, 3]);
  const tw = (pe ? 3.4 : TANQUE.w) / 2;
  for (const s of [-1, 1]) moitas.push([tq.x + s * (tw + .15), tq.z + 1.05, 5], [tq.x + s * (tw + .45), tq.z - .2, 3]);
  for (const [x, z] of [[-6.4, -8.6], [-2.9, -11.8], [3, -11.4], [7.3, -7.8]]) moitas.push([x - 1.3, z + 1.3, 3], [x + 1.3, z + 1.3, 3]);
  moitas.push([fx - .9, fz - .3, 3], [fx + .2, fz - .8, 3]);
  for (const [u, v] of [[.02, .7], [.04, .83], [.1, .95], [.41, .99], [.66, .98], [.83, .93], [.91, .86], [.97, .95], [.98, .72]]) moitas.push([...beira(u, v), 5]);
  const gt = plano(1, 1); gt.translate(0, .5, 0);
  const mt = tufos.map(cv => basico({ map: tx(cv), alphaTest: .5, color: '#e0d4e4' }));
  moitas.forEach(([x, z, qt], n) => {
    for (let i = 0; i < qt; i++) {
      const xi = x + (i - (qt - 1) / 2) * .24 + (acaso() - .5) * .14, zi = z + (acaso() - .5) * .6;
      const k = (n % 3) * 2 + (i % 2), px = pixelEm(xi, zi), w = tufos[k].width * px, h = tufos[k].height * px;
      if (Math.abs(xi - tq.x) < tw + .1 && Math.abs(zi - tq.z) < 1) continue;
      if (!livre(xi, zi, w, h)) continue;
      mesh(gt, mt[k], xi, 0, zi, cena, false).scale.set(w, h, 1);
    }
  });
  if (!pe) for (const [x, z, l, y] of [[-6.6, 1.1, .75, 0], [-7.2, .4, .6, 0], [-6.65, 1.05, .45, .75], [7.1, .9, .65, 0]]) { mesh(caixa(l, l, l), mat({ map: tx(T.madeira()) }), x, y + l / 2, z).rotation.y = x * .7; if (!y) contato(x, z, l * .9); }
  // balde ao lado do tanque
  const balde = mesh(new THREE.CylinderGeometry(.3, .23, .45, 12), ferro, tq.x + w2 + .55, .23, tq.z + .9); contato(balde.position.x, balde.position.z, .4);

  // ---- poeira dourada e vaga-lumes ----
  // sorteia um ponto que não fique na frente de ninguém
  const solto = f => { let v; for (let i = 0; i < 40; i++) { v = f(); if (!tapa(v, .035)) break; } return v; };
  const poeira = new Float32Array(200 * 3);
  for (let i = 0; i < 200; i++) solto(() => new V((acaso() - .5) * 13, .2 + acaso() * 4.6, -8 + acaso() * 14)).toArray(poeira, i * 3);
  const gPoeira = new THREE.BufferGeometry(); gPoeira.setAttribute('position', new THREE.BufferAttribute(poeira, 3));
  const po = new THREE.Points(gPoeira, new THREE.PointsMaterial({ color: '#ffd9a0', size: .035, transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false }));
  cena.add(po);
  const vagalumes = Array.from({ length: 22 }, (_, i) => {
    const v = solto(() => new V((acaso() < .5 ? -1 : 1) * (2 + acaso() * 6), .3 + acaso() * 2.4, -9 + acaso() * 12));
    const g = grupo(); g.position.copy(v); glow(0, 0, 0, .28, .95, verde, g); glow(0, 0, 0, .07, 1, verde, g);
    return { g, v, f: i * 1.7 };
  });

  // ---- água voando ----
  // gota redonda em pixel art
  const bolinha = tx(T.tela(8, 8, g => {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const d = Math.hypot(x - 3.5, y - 3.5); if (d > 4) continue;
      g.fillStyle = d > 3 ? '#3f8fc0' : x < 4 && y < 4 && d > 1 ? '#f4feff' : '#9fe6f2'; g.fillRect(x, y, 1, 1);
    }
  }));
  const confete = tx(T.tela(6, 6, g => { g.fillStyle = '#fff'; g.fillRect(1, 0, 4, 6); g.fillRect(0, 1, 6, 4); }));
  const enxames = [];
  function enxame(qt, tam, mapa, cores) {
    const pos = new Float32Array(qt * 3).fill(-99), cor = new Float32Array(qt * 3), vel = new Float32Array(qt * 3), tom = new THREE.Color();
    for (let i = 0; i < qt; i++) tom.set(cores[i % cores.length]).toArray(cor, i * 3);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cor, 3));
    const m = new THREE.Points(g, new THREE.PointsMaterial({ map: mapa, alphaTest: .5, vertexColors: true, fog: false }));
    enxames.push([m.material, tam]);
    m.frustumCulled = false; m.renderOrder = 5; tanque.add(m);
    return {
      solta(origem) { for (let i = 0; i < qt; i++) { const [p, v] = origem(i); p.forEach((x, k) => { pos[i * 3 + k] = x; vel[i * 3 + k] = v[k]; }); } g.attributes.position.needsUpdate = true; },
      anda(dt, chao, gravidade, renasce) {
        let vivos = false;
        for (let i = 0; i < qt; i++) {
          const k = i * 3; if (pos[k + 1] < -50) continue;
          vel[k + 1] -= gravidade * dt; for (let j = 0; j < 3; j++) pos[k + j] += vel[k + j] * dt;
          if (vel[k + 1] < 0 && pos[k + 1] < chao) { if (renasce) { const [p, v] = renasce(i); p.forEach((x, j) => { pos[k + j] = x; vel[k + j] = v[j]; }); } else pos[k + 1] = -99; }
          vivos = true;
        }
        if (vivos) g.attributes.position.needsUpdate = true;
      },
      some() { pos.fill(-99); g.attributes.position.needsUpdate = true; },
    };
  }
  const gotas = [enxame(130, .075, bolinha, ['#ffffff']), enxame(70, .11, bolinha, ['#ffffff']), enxame(30, .16, bolinha, ['#ffffff'])];
  const espuma = enxame(80, .1, bolinha, ['#ffffff', '#d8fbff']);
  const papel = enxame(70, .085, confete, ['#ffc83d', '#2f9950', '#d8432f', '#2f8fd8', '#fff3da']);
  const pingos = enxame(14, .1, bolinha, ['#ffffff']);
  const ondas = [.95, 1.3].map(r => { const m = mesh(new THREE.RingGeometry(r - .05, r, 40), basico({ color: '#d8fbff', transparent: true, opacity: .8, depthWrite: false }), 0, Q.agua + .012, .25, tanque, false); m.rotation.x = -Math.PI / 2; m.scale.y = .42; m.renderOrder = 4; m.visible = false; return m; });
  const jorro = () => [[(Math.random() - .5) * (Q.w - .2), Q.agua + .02, d2 + .1], [(Math.random() - .5) * 1.2, .3 + Math.random() * 1.5, .2]];
  const pingo = () => [[(Math.random() - .5) * 1.8, 2 + Math.random() * 1.2, .75], [0, -.2 - Math.random() * .5, 0]];
  function espirra() {
    gotas.forEach((e, g) => e.solta(() => {
      const lado = Math.random() < .5 ? -1 : 1, r = Math.random();
      return [[lado * (.4 + r * .6), Q.agua + .05, d2 * .5 + Math.random() * .4], [lado * (.6 + Math.random() * 2.6) * (1 - g * .2), 2 + Math.random() * (5.4 - g), (Math.random() - .3) * .8]];
    }));
    // coroa de espuma na borda, que se refaz por um instante
    espuma.solta(jorro);
    if (!calmo) papel.solta(() => [[(Math.random() - .5) * 7, 4.6 + Math.random() * 2.5, 1 + Math.random()], [(Math.random() - .5) * .8, -Math.random() * .6, 0]]);
  }

  // ---- diretor e prancha no tempo ----
  const D = { expr: 'desconfiado', onde: 'prancha', t: 0, balanco: 0, emQueda: 0 };
  let aoEspirrar = null;
  function poeDiretor(expr, onde = D.onde) {
    D.expr = expr; D.onde = onde; D.t = 0; D.emQueda = 0; aoEspirrar = null;
    const caiu = onde === 'agua';
    vesteDiretor(expr, !caiu);
    dir.position.set(0, caiu ? .42 : Q.prancha, caiu ? .25 : .56); dir.rotation.z = 0; dir.scale.y = 1;
    dobra.rotation.z = caiu ? 1.05 : 0;
    alavanca[0].visible = !caiu; alavanca[1].visible = caiu;
    sup.material.opacity = caiu ? .6 : .9;
    ondas.forEach(o => { o.visible = caiu; });
    if (caiu && !calmo) pingos.solta(pingo); else pingos.some();
    if (!caiu) { gotas.forEach(e => e.some()); espuma.some(); papel.some(); }
    sombraSuja = true;
  }
  // a prancha solta; avisa quando ele bate na água
  function derruba(ok) {
    D.emQueda = 1e-6; D.t = 0; D.vy = 0; aoEspirrar = ok;
    vesteDiretor('caindo', true); alavanca[0].visible = false; alavanca[1].visible = true;
  }

  // ---- laço ----
  let tempo = 0, sombraSuja = true, festaAte = 0, aproxima = 0, alvoAproxima = 0;
  const atual = { olha: CAMS.jogo.olha.clone(), meia: CAMS.jogo.meia, elev: CAMS.jogo.elev };
  let estado = 'jogo';
  const vista = { s: 1, x: 0, y: 0 }, vistaQuer = { s: 1, x: 0, y: 0 };
  let cameraSuja = true, assentada = false;
  function mostraGrupo() { for (const k in G) G[k].visible = k === estado; sombraSuja = true; }
  mostraGrupo(); alavanca[1].visible = false;
  function vai(nome, ja) {
    if (nome !== estado) { estado = nome; mostraGrupo(); assentada = false; arqueiro.visible = sombraArqueiro.visible = nome === 'jogo'; }
    if (ja || calmo) { const c2 = CAMS[nome]; atual.olha.copy(c2.olha); atual.meia = c2.meia; atual.elev = c2.elev; }
    cameraSuja = true;
  }
  // caixa na tela (px), no enquadramento do momento sem deslocamento: rosto do diretor, a convidada e o alvo
  function importante(nome) {
    const cam = fixas[nome], b = new THREE.Box2();
    const poe = (x, y, z) => { const p = new V(x, y, z).project(cam); b.expandByPoint(new V2((p.x + 1) / 2 * W, (1 - p.y) / 2 * H)); };
    const agua = nome === 'caiu', base = agua ? .42 + (PE_EM_PE - DA) * P + DA * P : Q.prancha + ASSENTO * P;
    for (const s of [-1, 1]) {
      // o diretor inteiro até o colo, com os braços
      poe(tq.x + s * 29 * P, base - 2 * P, tq.z + .5);
      poe(tq.x + s * 29 * P, base - 50 * P, tq.z + .5);
      const a_ = convidada[nome]; poe(a_.x + s * 15 * P, s < 0 ? .1 : 56 * P, a_.z);
    }
    if (nome === 'jogo') for (const s of [-1, 1]) poe(POS.alvo.x + s * RAIO, POS.alvo.y + s * RAIO, POS.alvo.z);
    return b;
  }
  // encaixa o que importa no pedaço livre da tela (o que sobra dos painéis)
  function enquadra(livre) {
    let s = 1, x = 0, y = 0;
    if (livre) {
      const b = importante(estado), bw = b.max.x - b.min.x, bh = b.max.y - b.min.y;
      s = Math.max(.5, Math.min(1, (livre.r - livre.l) / bw, (livre.b - livre.t) / bh));
      const eixo = (a0, a1, l0, l1) => a0 * s < l0 ? l0 - a0 * s : a1 * s > l1 ? l1 - a1 * s : 0;
      // encolhida, a cena fica no meio do pedaço livre
      x = s < 1 ? (livre.l + livre.r) / 2 - (b.min.x + b.max.x) / 2 * s : eixo(b.min.x, b.max.x, livre.l, livre.r);
      y = eixo(b.min.y, b.max.y, livre.t, livre.b);
    }
    Object.assign(vistaQuer, { s, x, y });
  }

  function passo(dt) {
    tempo += dt; folga = 2;
    const vento = calmo ? 0 : 1;
    // câmera
    const c2 = CAMS[estado], k = Math.min(1, dt * 5);
    const longe = atual.olha.distanceTo(c2.olha) + Math.abs(atual.meia - c2.meia) + Math.abs(vista.s - vistaQuer.s) + Math.abs(vista.x - vistaQuer.x) / 100 + Math.abs(vista.y - vistaQuer.y) / 100;
    assentada = longe < .03;
    if (longe > .002) cameraSuja = true;
    atual.olha.lerp(c2.olha, k); atual.meia += (c2.meia - atual.meia) * k; atual.elev += (c2.elev - atual.elev) * k;
    for (const q of ['s', 'x', 'y']) vista[q] += (vistaQuer[q] - vista[q]) * k;
    const quer = calmo ? 0 : alvoAproxima;
    if (Math.abs(quer - aproxima) > .001) { aproxima += (quer - aproxima) * Math.min(1, dt * 4); cameraSuja = true; }
    camera.clearViewOffset();
    poeCamera(camera, atual, 1 - .07 * aproxima);
    if (vista.s < .999 || Math.abs(vista.x) > .5 || Math.abs(vista.y) > .5) camera.setViewOffset(W, H, -vista.x / vista.s, -vista.y / vista.s, W / vista.s, H / vista.s);

    enxames.forEach(([m, tam]) => { m.size = tam * camera.projectionMatrix.elements[5]; });

    // gente
    for (const g of gentes) {
      if (g.pai !== cena && !g.pai.visible) continue;
      const festa = g.festa || (tempo < festaAte && (g.fase * 7 % 1) > .25);
      const u = festa ? tempo / 1.1 + g.fase : tempo / 3.6 + g.fase, i = calmo ? (festa ? 4 : 0) : (u % 1 * 10) | 0;
      const s = sprite(g.chave + (festa ? 'F' : 'f') + i, g.faz(festa ? 'festa' : 'frente', i / 10));
      if (s) g.m.material.map = s;
      g.m.position.y = g.y + (g.pula && !calmo ? Math.abs(Math.sin(tempo * 6 + g.fase * 9)) * g.pula : 0);
    }
    // diretor
    D.t += dt;
    if (D.emQueda) {
      D.emQueda += dt;
      dobra.rotation.z = Math.min(1.05, D.emQueda * 6);
      D.vy -= 12 * dt; dir.position.y += D.vy * dt; dir.position.z = Math.max(.3, dir.position.z - dt); dir.rotation.z = Math.min(.22, dir.rotation.z + dt * .5);
      if (dir.position.y <= 1.85) { dir.position.y = 1.85; D.emQueda = 0; D.t = 0; D.onde = 'mergulho'; espirra(); aoEspirrar?.(); aoEspirrar = null; }
    } else if (D.onde === 'mergulho') {
      // afunda e volta boiando, já de pé
      dir.position.y = 1.85 - Math.sin(Math.min(1, D.t / .9) * Math.PI) * .5;
      if (D.t > 1.6) { const g = D.t; poeDiretor('joinha', 'agua'); D.t = g; }
    } else if (D.onde === 'agua') {
      dir.position.y = .42 + Math.sin(tempo * 2.2) * .04 * vento;
      ondas.forEach((o, j) => { const u = (tempo * .5 + j * .5) % 1; o.scale.set(.7 + u * .5, (.7 + u * .5) * .42, 1); o.material.opacity = .85 * (1 - u); });
    } else {
      const rindo = D.expr === 'gargalhada' || D.expr === 'risada', tenso = D.expr === 'calado';
      dir.scale.y = 1 + Math.sin(tempo * (rindo ? 17 : 2)) * (rindo ? .018 : .006) * vento;
      dir.position.x = tenso ? Math.sin(tempo * 34) * .012 * vento : 0;
      D.balanco = Math.max(0, D.balanco - dt * .6);
      const b = Math.sin(tempo * 9) * .08 * D.balanco * vento + Math.sin(tempo * 1.3) * .006 * vento;
      dobra.rotation.z = b; dir.rotation.z = b; dir.position.y = Q.prancha - b * w2 * .8;
    }
    gotas.forEach(e => e.anda(dt, Q.agua, 9));
    espuma.anda(dt, Q.agua, 8, D.onde === 'mergulho' && D.t < 1.1 ? jorro : null);
    papel.anda(dt, .05, .9);
    pingos.anda(dt, Q.agua, 5, pingo);
    // água, fogo, vento, vaga-lumes
    if (vento) {
      mapaSup.offset.set(tempo * .035 % 1, Math.sin(tempo * .9) * .03);
      mapaVidro.offset.x = Math.sin(tempo * .7) * .02;
      fogo.material.map = chamas[(tempo * 9 | 0) % 3];
      const f = Math.sin(tempo * 13) * .5 + Math.sin(tempo * 7.3) * .5;
      brasa.material.opacity = .55 + f * .09; luzFogo.intensity = 16 + f * 2.5;
      lampioes.forEach((l, j) => { l.material.opacity = .75 + Math.sin(tempo * 3 + j * 2) * .06; });
      bandeirinhas.forEach((b, j) => { b.rotation.x = Math.sin(tempo * 2.4 + j * .55) * .38 + .12; });
      vagalumes.forEach(({ g, v, f }) => { g.position.set(v.x + Math.sin(tempo * .7 + f) * .25, v.y + Math.sin(tempo * 1.1 + f * 2) * .18, v.z); g.visible = Math.sin(tempo * 1.6 + f * 3) > -.75; });
      po.position.set(Math.sin(tempo * .11) * .5, Math.sin(tempo * .23) * .2, 0);
    }
  }

  // ---- pós: profundidade de campo, brilho, raios de sol, cor ----
  // qualidade: 2 = tudo, 1 = só cor e vinheta, 0 = sem pós e sem sombra
  let q = 2, alvos = null;
  const quad = new THREE.Mesh(plano(2, 2)), cam2 = new THREE.Camera();
  const passe = (material, saida) => { quad.material = material; renderer.setRenderTarget(saida); renderer.render(quad, cam2); };
  const shader = (frag, uniforms) => new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy,0.,1.); }', fragmentShader: 'varying vec2 vUv;\n' + frag });
  const u = v => ({ value: v });
  const mBorra = shader(`uniform sampler2D t; uniform vec2 d; uniform float corte;
    vec3 le(float k){ return max(texture2D(t, vUv + d*k).rgb - corte, 0.); }
    void main(){ vec3 c = le(0.)*.227 + (le(1.385)+le(-1.385))*.316 + (le(3.231)+le(-3.231))*.070; gl_FragColor = vec4(c,1.); }`,
    { t: u(null), d: u(new V2()), corte: u(0) });
  const borra = (de, para, dx, dy, corte = 0) => { mBorra.uniforms.t.value = de.texture; mBorra.uniforms.d.value.set(dx, dy); mBorra.uniforms.corte.value = corte; passe(mBorra, para); };
  const mRaios = shader(`uniform sampler2D prof; uniform vec2 sol; uniform float asp;
    float ceu(vec2 p){
      float z = texture2D(prof, p).x; float lin = 2.*1.*220./(221. - (z*2.-1.)*219.);
      vec2 q = p - sol; q.x *= asp;
      return step(34., lin) * smoothstep(.42, .02, length(q));
    }
    void main(){
      vec2 d = (sol - vUv) / 48.; vec2 p = vUv; float soma = 0., peso = 1.;
      float r = fract(sin(dot(vUv, vec2(12.9898,78.233)))*43758.5453);
      p += d*r;
      for(int i=0;i<48;i++){ p += d; soma += ceu(p)*peso; peso *= .955; }
      vec2 q = vUv - sol; q.x *= asp; float an = atan(q.y, q.x);
      float leque = .55 + .45*smoothstep(-.3,.9, sin(an*17.) * .6 + sin(an*29.+2.) * .4);
      gl_FragColor = vec4(vec3(soma/21.) * leque, 1.);
    }`, { prof: u(null), sol: u(new V2()), asp: u(W / H) });
  const mJunta = shader(`uniform sampler2D nitida, suave, luz, raios, prof; uniform vec2 sol, faixa; uniform float asp, forca, pleno;
    void main(){
      vec3 c = texture2D(nitida, vUv).rgb;
      if (pleno > .5) {
        float z = texture2D(prof, vUv).x; float d = 2.*1.*220./(221. - (z*2.-1.)*219.);
        float longe = smoothstep(faixa.y + 5., faixa.y + 22., d), perto = smoothstep(faixa.x - 1.5, faixa.x - 6., d);
        c = mix(c, texture2D(suave, vUv).rgb, clamp(max(longe*.9, perto), 0., 1.));
        c += texture2D(luz, vUv).rgb * .9;
        c += texture2D(raios, vUv).rgb * vec3(1., .66, .34) * .5 * forca;
      }
      vec2 q = vUv - sol; q.x *= asp;
      c += vec3(1., .55, .25) * pow(max(0., 1. - length(q)*.95), 3.) * .13 * forca;
      float l = dot(c, vec3(.3,.6,.1));
      c = mix(vec3(l), c, 1.14);
      c *= mix(vec3(.9,.9,1.18), vec3(1.1,1.01,.88), smoothstep(.02,.45,l));
      c = c / (1. + max(c - .8, 0.) * .55);
      vec2 v = vUv - .5;
      c *= mix(vec3(.3,.22,.46), vec3(1.), smoothstep(.88,.3, length(v*vec2(.95,1.05))));
      gl_FragColor = vec4(c,1.);
      #include <colorspace_fragment>
    }`, { nitida: u(null), suave: u(null), luz: u(null), raios: u(null), prof: u(null), sol: u(new V2()), faixa: u(new V2()), asp: u(W / H), forca: u(pe ? .55 : 1), pleno: u(1) });
  function solta() { if (!alvos) return; Object.values(alvos).forEach(a_ => { a_.depthTexture?.dispose(); a_.dispose(); }); alvos = null; }
  function qualidade(n2) {
    q = n2; solta();
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, [1, 1.25, 1.5][q])); renderer.setSize(W, H, false);
    sol.castShadow = q > 0; sombraSuja = true; cameraSuja = true;
    if (!q) return;
    const s = renderer.getDrawingBufferSize(new V2());
    const rt = (w, h, extra) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, ...extra });
    alvos = { base: rt(s.x, s.y, { samples: q === 2 ? 4 : 0, depthTexture: new THREE.DepthTexture(s.x, s.y) }) };
    if (q === 2) Object.assign(alvos, { meio: rt(s.x >> 1, s.y >> 1), suave: rt(s.x >> 1, s.y >> 1), luzA: rt(s.x >> 2, s.y >> 2), luzB: rt(s.x >> 2, s.y >> 2), raios: rt(s.x >> 2, s.y >> 2) });
  }
  function desenha() {
    renderer.shadowMap.autoUpdate = false;
    if (sombraSuja) { renderer.shadowMap.needsUpdate = true; sombraSuja = false; }
    if (!q) { renderer.setRenderTarget(null); renderer.render(cena, camera); return; }
    const { base, meio, suave, luzA, luzB, raios } = alvos, s = { x: base.width, y: base.height };
    renderer.setRenderTarget(base); renderer.render(cena, camera);
    const solTela = solPos.clone().project(camera), sunUv = new V2(solTela.x * .5 + .5, solTela.y * .5 + .5);
    if (q === 2) {
      borra(base, meio, 2 / s.x, 0); borra(meio, suave, 0, 2 / s.y); borra(suave, meio, 3 / s.x, 0); borra(meio, suave, 0, 3 / s.y);
      borra(base, luzB, 0, 0, .86); borra(luzB, luzA, 8 / s.x, 0); borra(luzA, luzB, 0, 8 / s.y); borra(luzB, luzA, 14 / s.x, 0); borra(luzA, luzB, 0, 14 / s.y);
      // os raios só mudam quando a câmera muda
      if (cameraSuja) { mRaios.uniforms.prof.value = base.depthTexture; mRaios.uniforms.sol.value.copy(sunUv); passe(mRaios, raios); cameraSuja = false; }
    }
    const U = mJunta.uniforms, foco = camera.position.distanceTo(new V(tq.x, 2, tq.z));
    const perto = estado === 'jogo' ? camera.position.distanceTo(c) : foco - (pe ? 5 : 1.5);
    U.nitida.value = base.texture; U.prof.value = base.depthTexture; U.pleno.value = q === 2 ? 1 : 0;
    U.suave.value = suave?.texture ?? null; U.luz.value = luzB?.texture ?? null; U.raios.value = raios?.texture ?? null;
    U.sol.value.copy(sunUv); U.faixa.value.set(Math.min(foco, perto), Math.max(foco, camera.position.distanceTo(POS.alvo)));
    passe(mJunta, null);
  }
  qualidade(2);

  const naTela = v => { const p = v.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const mao = c.clone().add(new V(pe ? .55 : .5, 1.5, .1)); // onde a flecha sai do arco
  return {
    pe, camera, naTela, get assentada() { return assentada; }, passo, desenha, qualidade, enquadra, vai, derruba,
    get estado() { return estado; }, get caiu() { return D.onde !== 'prancha' || D.emQueda > 0; }, get expressao() { return D.expr; },
    diretor: poeDiretor,
    balanca: () => { D.balanco = 1; },
    festa: s => { festaAte = tempo + s; },
    aproxima: v => { alvoAproxima = v; },
    arqueiro: t => { arqueiro.material.map = spriteArqueiro(eu, t); },
    crava, novaFlecha, limpa: () => flechas.clear(), refazSombra: () => { sombraSuja = true; },
    ponto: (x, y) => POS.alvo.clone().add(new V(x, y, 0)),
    mao,
    // caixa da homenagem na tela (para os testes)
    convidada() {
      const a = convidada[estado], ps = [[-8, 2], [8, 54]].map(([x, y]) => naTela(new V(a.x + x * P, y * P, a.z)));
      return { x0: ps[0][0], y1: ps[0][1], x1: ps[1][0], y0: ps[1][1] };
    },
    // topo e meio do rosto do diretor na tela
    rosto() {
      const y = dir.position.y + (dir.geometry === geoSentado ? ASSENTO : PE_EM_PE) * P;
      const x = tq.x + dir.position.x, z = tq.z + dir.position.z;
      return { topo: naTela(new V(x, y - 2 * P, z)), meio: naTela(new V(x, y - 20 * P, z)), lado: naTela(new V(x - 15 * P, y - 20 * P, z)), queixo: naTela(new V(x, y - 34 * P, z)) };
    },
    // barra do navegador que aparece e some: ajusta sem remontar (virar o aparelho remonta)
    tamanho(w, h) { W = w; H = h; for (const k in CAMS) poeCamera(fixas[k], CAMS[k]); mJunta.uniforms.asp.value = mRaios.uniforms.asp.value = W / H; qualidade(q); },
    get q() { return q; }, get W() { return W; }, get H() { return H; },
    fim() {
      solta();
      cena.traverse(o => { o.geometry?.dispose(); const m = o.material; if (m) { if (m.map && ![...sprites.values()].includes(m.map)) m.map.dispose(); m.dispose(); } });
      geoSentado.dispose(); geoEmPe.dispose(); [quad.geometry, mBorra, mRaios, mJunta].forEach(x => x.dispose()); chamas.forEach(x => x.dispose()); cena.background.dispose(); sol.shadow.map?.dispose();
    },
  };
}
