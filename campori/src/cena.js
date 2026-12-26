// Acampamento HD-2D: cenário, luz, pós-processamento e qualidade automática.
import * as THREE from '../vendor/three.module.js';
import * as T from './texturas.js';
import { RAIO, desenhaAlvo } from './alvo.js';
import { CLASSES } from './sprite.js';

export const ALVO = new THREE.Vector3(0, 1.85, -6);
const V = THREE.Vector3;
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function criaCena(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const cena = new THREE.Scene();
  cena.background = T.ceu();
  cena.fog = new THREE.Fog('#e9a878', 30, 85);
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 200);
  const anima = [];

  // ---- luz de fim de tarde ----
  cena.add(new THREE.HemisphereLight('#b9a6e8', '#6a5230', 1.5));
  const sol = new THREE.DirectionalLight('#ffbd74', 2.8);
  sol.position.set(-14, 11, 6); sol.target.position.set(0, 0, -4);
  sol.castShadow = true;
  // a sombra só é recalculada quando algo muda (pose, voo, tela)
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const celular = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 600;
  sol.shadow.mapSize.setScalar(celular ? 1024 : 2048);
  Object.assign(sol.shadow.camera, { left: -15, right: 15, top: 14, bottom: -14, near: 1, far: 45 });
  sol.shadow.bias = -.0008; sol.shadow.normalBias = .03;
  cena.add(sol, sol.target);

  const mat = (opts) => new THREE.MeshLambertMaterial(opts);
  function mesh(geo, material, x = 0, y = 0, z = 0, pai = cena, sombra = true) {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z);
    m.castShadow = sombra; m.receiveShadow = true;
    pai.add(m);
    return m;
  }
  const caixa = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const cil = (r1, r2, h, n = 7) => new THREE.CylinderGeometry(r1, r2, h, n);
  // peças repetidas viram uma InstancedMesh por par geometria+material (uma chamada de desenho)
  const lotes = new Map(), boneco = new THREE.Object3D();
  function repete(geo, material, matriz, sombra = true) {
    const chave = geo.uuid + material.uuid + sombra;
    if (!lotes.has(chave)) lotes.set(chave, { geo, material, sombra, lista: [] });
    lotes.get(chave).lista.push(matriz.clone());
  }
  function matriz(pos, giro, escala) {
    boneco.position.copy(pos); boneco.quaternion.copy(giro); boneco.scale.copy(escala); boneco.updateMatrix();
    return boneco.matrix;
  }
  const GIRO0 = new THREE.Quaternion(), UM = new V(1, 1, 1), CIMA = new V(0, 1, 0);
  const giroEm = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));

  // ---- chão ----
  const chao = mesh(new THREE.PlaneGeometry(48, 48), mat({ map: T.chao(1024, 48) }), 0, 0, 0, cena, false);
  chao.rotation.x = -Math.PI / 2;
  const longe = mesh(new THREE.PlaneGeometry(200, 120), mat({ color: '#5c6e34' }), 0, -.03, -20, cena, false);
  longe.rotation.x = -Math.PI / 2;

  // ---- morros em três planos ----
  [[-62, '#94708e', 9, 3.6, .11], [-50, '#6e5670', 6.2, 2.8, .16], [-40, '#4f5446', 3.4, 2, .23]].forEach(([z, cor, base, amp, f], i) => {
    const s = new THREE.Shape();
    s.moveTo(-70, -2);
    for (let x = -70; x <= 70; x += .9) {
      const y = base + Math.sin(x * f + i * 2) * amp * .7 + Math.sin(x * f * 2.7 + i) * amp * .35 - 1.5;
      s.lineTo(x, y); s.lineTo(x + .9, y);
    }
    s.lineTo(70, -2);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: cor, fog: false }));
    m.position.z = z; cena.add(m);
    const borda = new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial({ color: ['#d8928f', '#a8766e', '#86824e'][i], fog: false }));
    borda.position.set(0, .22, z - .1); cena.add(borda);
  });
  const halo = T.brilho();
  function glow(x, y, z, tam, opac = 1, pai = cena) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, blending: THREE.AdditiveBlending, depthWrite: false, opacity: opac, fog: false }));
    s.position.set(x, y, z); s.scale.setScalar(tam); pai.add(s);
    return s;
  }
  glow(-10, 10.5, -61, 22, .9);
  const texNuvem = T.nuvem();
  [[-24, 13, 16], [-3, 15, 11], [13, 12.5, 18], [31, 15.5, 13], [6, 19, 9]].forEach(([x, y, l]) => {
    const n = new THREE.Mesh(new THREE.PlaneGeometry(l, l / 4), new THREE.MeshBasicMaterial({ map: texNuvem, transparent: true, opacity: .75, fog: false, depthWrite: false }));
    n.position.set(x, y, -68); cena.add(n);
  });

  // ---- pinheiros ----
  const copas = [['#24493a', '#346345', '#5f8a4a'], ['#2e5238', '#47703e', '#7f9b46']].map(c => mat({ map: T.folhagem(c) }));
  const tronco = mat({ map: T.madeira([1, 2]) });
  const cones = [0, 1, 2, 3].map(i => new THREE.ConeGeometry(1.35 - i * .27, 1.35 - i * .12, 9));
  const geoTronco = cil(.16, .24, 1.2);
  function pinheiro(x, z, e) {
    const g = matriz(new V(x, 0, z), giroEm(0, T.acaso() * 6, 0), new V(e, e, e)).clone();
    const parte = y => new THREE.Matrix4().makeTranslation(0, y, 0).premultiply(g);
    repete(geoTronco, tronco, parte(.5));
    const m = copas[T.acaso() * 2 | 0];
    cones.forEach((c, i) => repete(c, m, parte(1.45 + i * .62)));
  }
  [[-6.6, -7, 1.05], [-6, -13, 1.15], [6.4, -9, 1.2], [5, -14, .9], [-9, -2, 1.2], [9, -3, 1.15], [-10.5, -10, 1.5], [10.5, -12, 1.45], [-7.5, 3, 1], [8, 2.5, 1.1]].forEach(a => pinheiro(...a));
  for (let i = 0; i < 34; i++) {
    const x = (i - 17) * 1.7 + T.acaso() * 1.2, meio = Math.abs(x) < 7;
    pinheiro(x, -22 - T.acaso() * 8 - (meio ? 6 : 0), meio ? .5 + T.acaso() * .35 : .7 + T.acaso() * .75);
  }

  // ---- barracas ----
  function barraca(x, z, giro, cores, e = 1) {
    const g = new THREE.Group();
    g.position.set(x, 0, z); g.rotation.y = giro; g.scale.setScalar(e); cena.add(g);
    const forma = new THREE.Shape([[-1.4, 0], [1.4, 0], [0, 1.85]].map(p => new THREE.Vector2(...p)));
    const geo = new THREE.ExtrudeGeometry(forma, { depth: 2.4, bevelEnabled: false });
    const t = T.lona(...cores); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(.5, .5);
    mesh(geo, mat({ map: t }), 0, 0, -1.2, g);
    const porta = new THREE.Shape([[-.62, 0], [.62, 0], [0, 1.32]].map(p => new THREE.Vector2(...p)));
    mesh(new THREE.ShapeGeometry(porta), mat({ color: '#2a1a24' }), 0, .01, 1.215, g, false);
    const aba = new THREE.Shape([[0, 0], [.68, 0], [.05, 1.36]].map(p => new THREE.Vector2(...p)));
    mesh(new THREE.ShapeGeometry(aba), mat({ color: cores[2] }), .03, .02, 1.23, g, false);
    mesh(caixa(.1, .1, 2.7), mat({ color: '#6d4526' }), 0, 1.87, 0, g);
  }
  barraca(-4.4, -5.2, .55, ['#c9452f', '#9c2f27', '#e56b45']);
  barraca(4.5, -6.2, -.6, ['#d9b162', '#b08a43', '#f0d28c']);
  barraca(-3.9, -11.5, .2, ['#3e7390', '#2c566f', '#62a0b4']);
  barraca(7, -1.5, -1, ['#c9452f', '#9c2f27', '#e56b45'], .85);

  // ---- cercas de bambu com amarras ----
  const texBambu = T.bambu(), matBambu = mat({ map: texBambu }), corda = mat({ color: '#e8d2a0' });
  const geoVara = cil(1, 1, 1), geoAmarra = caixa(.26, .055, .26);
  // pai: só deslocado, sem giro nem escala
  function vara(a, b, r, pai = cena) {
    const d = new V().subVectors(b, a), meio = a.clone().addScaledVector(d, .5).add(pai.position);
    repete(geoVara, matBambu, matriz(meio, new THREE.Quaternion().setFromUnitVectors(CIMA, d.clone().normalize()), new V(r, d.length(), r)));
  }
  function amarra(x, y, z, pai = cena) {
    for (const r of [.7, -.7]) repete(geoAmarra, corda, matriz(new V(x, y, z).add(pai.position), giroEm(0, 0, r), UM), false);
  }
  function cerca(x, z0, z1, passo = 1.5) {
    for (let z = z0; z <= z1 + .01; z += passo) {
      vara(new V(x, 0, z), new V(x, 1.05, z), .085);
      amarra(x, .82, z); amarra(x, .42, z);
    }
    for (const y of [.82, .42]) vara(new V(x, y, z0 - .2), new V(x, y, z1 + .2), .06);
  }
  cerca(-3.4, -5, -3.6, 1.4); cerca(3.4, -5, .5, 1.375);

  // ---- alvo num cavalete de bambu ----
  const alvo = new THREE.Group();
  alvo.position.copy(ALVO); cena.add(alvo);
  const disco = mesh(cil(RAIO * 1.05, RAIO * 1.05, .34, 28), mat({ map: T.palha() }), 0, 0, -.19, alvo);
  disco.rotation.x = Math.PI / 2;
  const face = T.tex(2, 2, () => {});
  face.image = desenhaAlvo();
  mesh(new THREE.CircleGeometry(RAIO, 48), new THREE.MeshBasicMaterial({ map: face, color: '#e6dcd0', fog: false }), 0, 0, 0, alvo, false);
  const aro = mesh(new THREE.TorusGeometry(RAIO * 1.04, .07, 6, 40), mat({ color: '#8a5a2a' }), 0, 0, -.03, alvo);
  aro.castShadow = false;
  for (const s of [-1, 1]) {
    vara(new V(s * 1.75, -ALVO.y, .1), new V(s * .55, 1.55, -.45), .09, alvo);
    amarra(s * 1.02, -.6, -.14, alvo);
  }
  vara(new V(0, -ALVO.y, -1.8), new V(0, 1.55, -.5), .09, alvo);
  vara(new V(-1.7, -1.55, .08), new V(1.7, -1.55, .08), .07, alvo);

  // ---- bandeirinhas e mastro ----
  const bandeirinhas = [];
  function varal(a, b, n, queda) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const p = new V().lerpVectors(a, b, t); p.y -= Math.sin(t * Math.PI) * queda;
      pts.push(p);
      if (i === n) break;
      const geo = new THREE.BufferGeometry().setFromPoints([new V(-.17, 0, 0), new V(.17, 0, 0), new V(0, -.42, 0)]);
      geo.computeVertexNormals();
      const m = mesh(geo, mat({ color: CLASSES[i % 6].cor, side: THREE.DoubleSide, emissive: CLASSES[i % 6].cor, emissiveIntensity: .25 }), 0, 0, 0, cena, false);
      m.position.lerpVectors(a, b, t + .5 / n); m.position.y -= Math.sin((t + .5 / n) * Math.PI) * queda;
      bandeirinhas.push(m);
    }
    cena.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#4a3226' })));
  }
  for (const s of [-1, 1]) { vara(new V(s * 2.9, 0, -6.6), new V(s * 2.9, 4.5, -6.6), .09); amarra(s * 2.9, 4.3, -6.6); }
  varal(new V(-2.9, 4.4, -6.6), new V(2.9, 4.4, -6.6), 13, .55);
  varal(new V(-2.9, 4.4, -6.6), new V(-7, 2.8, -3), 8, .5);
  varal(new V(2.9, 4.4, -6.6), new V(7, 2.8, -3), 8, .5);
  vara(new V(-5.6, 0, -8), new V(-5.6, 5.6, -8), .07);
  const bandeira = mesh(new THREE.PlaneGeometry(1.5, .95, 8, 1), mat({ map: T.tex(24, 16, c => {
    c.fillStyle = '#e8e6e1'; c.fillRect(0, 0, 24, 16); c.fillStyle = '#c03326'; c.fillRect(0, 10, 24, 6);
    c.fillStyle = '#17161b'; c.fillRect(0, 0, 24, 4);
    for (let i = 0; i < 4; i++) { c.fillStyle = '#e0602f'; c.fillRect(11 - i, 5 + i, 2, 1); c.fillRect(11 + i, 5 + i, 2, 1); }
  }), side: THREE.DoubleSide }), -4.82, 5.05, -8);

  // ---- lampiões ----
  const chamas = [];
  function lampiao(x, z, luz) {
    vara(new V(x, 0, z), new V(x, 2.1, z), .075);
    amarra(x, 1.9, z);
    const s = x < 0 ? 1 : -1;
    vara(new V(x, 2, z), new V(x + s * .45, 2.05, z), .04);
    const lx = x + s * .45;
    mesh(caixa(.26, .3, .26), new THREE.MeshBasicMaterial({ color: '#ffe39a' }), lx, 1.72, z, cena, false);
    for (const y of [1.9, 1.55]) mesh(caixa(.36, .07, .36), mat({ color: '#2b2024' }), lx, y, z);
    const g = glow(lx, 1.72, z + .15, 1.5, .8);
    let l = null;
    if (luz) { l = new THREE.PointLight('#ffa53d', 6, 6, 1.6); l.position.set(lx, 1.7, z + .3); cena.add(l); }
    chamas.push({ g, l, f: T.acaso() * 9, base: 1.5, forca: 6 });
  }
  lampiao(-2.8, -3.2, true); lampiao(2.8, -3.2, true); lampiao(-5, 1.5, false); lampiao(4.4, 2.2, false);

  // ---- fogueira ----
  const fx = 2.25, fz = -.6;
  const geoPedra = new THREE.DodecahedronGeometry(1, 0), matPedra = mat({ color: '#8f8480' });
  const pedra = (x, y, z, r) => repete(geoPedra, matPedra, matriz(new V(x, y, z), GIRO0, new V(r, r, r)));
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * 6.28;
    pedra(fx + Math.cos(a) * .55, .08, fz + Math.sin(a) * .55, .16);
  }
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * 6.28;
    const m = mesh(cil(.08, .1, .8), tronco, fx + Math.cos(a) * .18, .24, fz + Math.sin(a) * .18);
    m.rotation.set(Math.sin(a) * .9, 0, -Math.cos(a) * .9);
  }
  const frames = [0, 1, 2, 3].map(T.chama);
  const fogo = new THREE.Sprite(new THREE.SpriteMaterial({ map: frames[0], fog: false }));
  fogo.center.set(.5, .05); fogo.position.set(fx, .2, fz); fogo.scale.set(.85, 1.28, 1); cena.add(fogo);
  const luzFogo = new THREE.PointLight('#ff7a26', 14, 9, 1.5);
  luzFogo.position.set(fx, .9, fz); cena.add(luzFogo);
  chamas.push({ g: glow(fx, .7, fz + .2, 3, .55), l: luzFogo, f: 0, base: 3, forca: 14 });

  // troncos para sentar, caixas, pedras e tufos
  const t1 = mesh(cil(.22, .22, 1.3, 8), tronco, 2.5, .2, .75); t1.rotation.z = Math.PI / 2; t1.rotation.y = .3;
  [[-4.3, -.6, .7], [-4.9, -1.2, .55], [-4.35, -.65, .45]].forEach(([x, z, l], i) => mesh(caixa(l, l, l), mat({ map: T.madeira() }), x, i === 2 ? .92 : l / 2, z).rotation.y = i * .7);
  const tufo = T.tex(12, 8, c => {
    [['#4c6a2c', 1, 3], ['#6f8f38', 3, 1], ['#93ac48', 5, 0], ['#6f8f38', 8, 2], ['#4c6a2c', 10, 4], ['#93ac48', 7, 4]].forEach(([cor, x, y]) => { c.fillStyle = cor; c.fillRect(x, y, 1, 8 - y); });
    c.fillStyle = '#54702e'; c.fillRect(1, 6, 10, 2);
  });
  const matTufo = mat({ map: tufo, alphaTest: .5, side: THREE.DoubleSide }), geoTufo = new THREE.PlaneGeometry(.42, .28);
  for (let i = 0; i < 420; i++) {
    const x = (T.acaso() - .5) * 17, z = -13 + T.acaso() * 26;
    if (Math.abs(x + .3) < 2.3) continue;
    const e = .6 + T.acaso();
    repete(geoTufo, matTufo, matriz(new V(x, .12, z), GIRO0, new V(e, e, e)), false);
  }
  for (let i = 0; i < 40; i++) {
    const s = i % 2 ? 1 : -1;
    const r = .07 + T.acaso() * .14;
    pedra(s * (2.4 + T.acaso() * 3), .04, -9 + T.acaso() * 17, r);
  }
  for (const { geo, material, sombra, lista } of lotes.values()) {
    const m = new THREE.InstancedMesh(geo, material, lista.length);
    lista.forEach((x, i) => m.setMatrixAt(i, x));
    m.castShadow = sombra; m.receiveShadow = true;
    cena.add(m);
  }

  // ---- poeira dourada e fagulhas ----
  function particulas(n, cor, tam, gera) {
    const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) p.set(gera(i), i * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: cor, size: tam, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false }));
    cena.add(pts);
    return { p, geo, base: p.slice() };
  }
  const poeira = particulas(220, '#ffd9a0', .045, () => [(T.acaso() - .5) * 11, .2 + T.acaso() * 4, -9 + T.acaso() * 17]);
  const fagulhas = particulas(26, '#ffa040', .07, () => [fx, .5, fz]);

  anima.push(t => {
    chamas.forEach(c => {
      const k = calmo ? 1 : 1 + Math.sin(t * 9 + c.f) * .07 + Math.sin(t * 23 + c.f * 3) * .05;
      c.g.scale.setScalar(c.base * k);
      if (c.l) c.l.intensity = c.forca * k;
    });
    fogo.material.map = frames[calmo ? 0 : (t * 9 | 0) % 4];
    if (calmo) return;
    bandeirinhas.forEach((m, i) => { m.rotation.x = .25 + Math.sin(t * 2.6 + i * .6) * .3; m.rotation.y = Math.sin(t * 1.7 + i) * .2; });
    const bp = bandeira.geometry.attributes.position;
    for (let i = 0; i < bp.count; i++) bp.setZ(i, Math.sin(t * 3 - bp.getX(i) * 4) * .1 * (bp.getX(i) + .75));
    bp.needsUpdate = true;
    for (let i = 0; i < poeira.p.length; i += 3) {
      poeira.p[i] = poeira.base[i] + Math.sin(t * .25 + i) * .5;
      poeira.p[i + 1] = poeira.base[i + 1] + Math.sin(t * .4 + i * 2) * .25;
    }
    poeira.geo.attributes.position.needsUpdate = true;
    for (let i = 0; i < fagulhas.p.length; i += 3) {
      const v = (t * .55 + i * .137) % 1;
      fagulhas.p[i] = fx + Math.sin(i * 7 + t * 2) * v * .45;
      fagulhas.p[i + 1] = .5 + v * 2.4;
      fagulhas.p[i + 2] = fz + Math.cos(i * 5) * v * .3;
    }
    fagulhas.geo.attributes.position.needsUpdate = true;
  });

  // ---- pós: desfoque em cima e embaixo, brilho, cor e vinheta ----
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  const cam2 = new THREE.Camera();
  const vs = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  const borra = new THREE.ShaderMaterial({
    uniforms: { t: { value: null }, d: { value: new THREE.Vector2() }, corte: { value: 0 } },
    vertexShader: vs, depthTest: false,
    fragmentShader: `uniform sampler2D t; uniform vec2 d; uniform float corte; varying vec2 vUv;
      vec3 le(float k){ vec3 c = texture2D(t, vUv + d * k).rgb; return max(c - corte, 0.); }
      void main(){ vec3 c = le(0.) * .227;
        c += (le(1.385) + le(-1.385)) * .316; c += (le(3.231) + le(-3.231)) * .070;
        gl_FragColor = vec4(c, 1.); }`,
  });
  const junta = new THREE.ShaderMaterial({
    uniforms: { nitida: { value: null }, suave: { value: null }, luz: { value: null }, foco: { value: new THREE.Vector2(.25, .78) } },
    vertexShader: vs, depthTest: false,
    fragmentShader: `uniform sampler2D nitida, suave, luz; uniform vec2 foco; varying vec2 vUv;
      void main(){
        float borda = max(smoothstep(foco.x, foco.x - .22, vUv.y), smoothstep(foco.y, foco.y + .2, vUv.y));
        vec3 c = mix(texture2D(nitida, vUv).rgb, texture2D(suave, vUv).rgb, borda);
        c += texture2D(luz, vUv).rgb * .75;
        float l = dot(c, vec3(.3, .6, .1));
        c = mix(vec3(l), c, 1.08);
        c *= mix(vec3(.94, .92, 1.08), vec3(1.08, 1., .9), smoothstep(0., .5, l));
        vec2 q = vUv - .5;
        c *= mix(vec3(.28, .2, .34), vec3(1.), smoothstep(.86, .3, length(q * vec2(.95, 1.05))));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  });
  const rt = (samples = 0) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples });
  const alvos = { cena: rt(4), meio: rt(), suave: rt(), luz: rt(), luz2: rt() };
  function passe(material, saida) {
    quad.material = material;
    renderer.setRenderTarget(saida);
    renderer.render(quad, cam2);
  }
  function desfoca(de, para, px, corte = 0) {
    borra.uniforms.t.value = de.texture; borra.uniforms.corte.value = corte;
    borra.uniforms.d.value.set(px / alvos.meio.width, 0);
    passe(borra, alvos.meio);
    borra.uniforms.t.value = alvos.meio.texture; borra.uniforms.corte.value = 0;
    borra.uniforms.d.value.set(0, px / alvos.meio.height);
    passe(borra, para);
  }

  // qualidade: 2 = tudo, 1 = sem pós, 0 = sem sombra e menos pixels
  const fixo = new URLSearchParams(location.search).get('q');
  let q = fixo === null ? 2 : +fixo;
  function ajusta() {
    const w = innerWidth, h = innerHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, q === 2 ? 1.5 : q === 1 ? 1.25 : 1));
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const s = renderer.getDrawingBufferSize(new THREE.Vector2());
    alvos.cena.setSize(s.x, s.y);
    for (const k of ['meio', 'suave']) alvos[k].setSize(s.x >> 1, s.y >> 1);
    for (const k of ['luz', 'luz2']) alvos[k].setSize(s.x >> 2, s.y >> 2);
    document.body.classList.toggle('sem-pos', q < 2);
    sol.castShadow = q !== 0;
    renderer.shadowMap.needsUpdate = true;
  }
  let conta = 0, soma = 0, ignora = 2, antesDe1 = 0, parou = false, pula = false;
  document.addEventListener('visibilitychange', () => { pula = true; });
  function mede(dt) {
    if (fixo !== null || parou || q <= 0) return;
    if (pula) { pula = false; return; } // o primeiro quadro ao voltar para a aba não conta
    dt = Math.min(dt, .5);
    if (ignora > 0) { ignora -= dt; return; }
    soma += dt; conta++;
    if (soma < 3) return;
    const fps = conta / soma;
    soma = conta = 0;
    if (q === 2) {
      if (fps < 45) { antesDe1 = fps; q = 1; ignora = 1; ajusta(); }
      return;
    }
    if (antesDe1 && fps < antesDe1 * 1.1 && fps >= 27) parou = true; // tirar o pós não ajudou: não piora mais
    else if (fps < 27) { q = 0; ignora = 1; ajusta(); }
    antesDe1 = 0;
  }

  function desenha(t, dt) {
    mede(dt);
    anima.forEach(f => f(t));
    if (q < 0) return; // o teste desliga o desenho entre os prints
    if (q < 2) { renderer.setRenderTarget(null); renderer.render(cena, camera); return; }
    renderer.setRenderTarget(alvos.cena); renderer.render(cena, camera);
    desfoca(alvos.cena, alvos.suave, 1.6);
    // brilho só do que passa de branco-claro: lampiões, fogo e sol
    borra.uniforms.t.value = alvos.cena.texture; borra.uniforms.corte.value = .9; borra.uniforms.d.value.set(0, 0);
    passe(borra, alvos.luz2);
    desfoca(alvos.luz2, alvos.luz, 2.2);
    junta.uniforms.nitida.value = alvos.cena.texture;
    junta.uniforms.suave.value = alvos.suave.texture;
    junta.uniforms.luz.value = alvos.luz.texture;
    passe(junta, null);
  }

  const refazSombra = () => { renderer.shadowMap.needsUpdate = true; };

  return { renderer, cena, camera, refazSombra, ajusta, desenha, foco: junta.uniforms.foco.value, get qualidade() { return q; }, set qualidade(n) { q = n; ajusta(); } };
}
