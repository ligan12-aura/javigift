// Un solo lienzo 3D que se muda entre el ramo (inicio) y el campo (final).
import { THREE, Jardin, crearRamo, TONOS, luz, rng, C, smooth, clamp, geoDe, matPetalo } from './flores.js?v=2';

export function escena({ ramo, campo, quieto, cuenta }) {
  let listaOk; const lista = new Promise(r => listaOk = r), nada = { lista, florecer() { } };
  let render; try { render = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { // sin WebGL: ramo pintado
    ramo.innerHTML = '<img src="assets/flores/girasol-1.webp" alt="" style="position:absolute;width:min(80vw,460px);left:50%;top:58%;transform:translate(-50%,-50%)">'; listaOk(); return nada; }
  render.outputColorSpace = THREE.LinearSRGBColorSpace; // el shader ya entrega sRGB
  let dpr = Math.min(devicePixelRatio || 1, 2); render.setPixelRatio(dpr);
  const lienzo = render.domElement, camR = new THREE.PerspectiveCamera(28, 1, .1, 60), camC = new THREE.PerspectiveCamera(42, 1, .1, 80);
  const E1 = new THREE.Scene(), E2 = new THREE.Scene(); let J, K, activo = null, W = 0, H = 0, abre = -1;

  /* ramo */
  let giro = -.25, vel = 0, tomado = null;
  ramo.addEventListener('pointerdown', e => { if (tomado) return; tomado = { x: e.clientX, id: e.pointerId }; });
  addEventListener('pointermove', e => { if (tomado?.id !== e.pointerId) return; const d = e.clientX - tomado.x; tomado.x = e.clientX; giro += d * .009; vel = d * .009; });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (tomado?.id === e.pointerId) tomado = null; });
  ramo.addEventListener('keydown', e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!s) return; e.preventDefault(); giro += s * .16; });

  /* campo */
  const mira = new THREE.Vector3(0, 1.2, 6), blanco = new THREE.Vector3(0, 1.2, 6), rayo = new THREE.Raycaster(), pt = new THREE.Vector2(); let ultimo = -9e9, plantadas = 0;
  const suelo = (x, z) => .28 * Math.sin(x * .42 + 1) * Math.cos(z * .35) - .012 * (z + 2) * (z + 2) * (z < -2 ? -.6 : 0);
  const apuntar = e => { const r = campo.getBoundingClientRect(); pt.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); rayo.setFromCamera(pt, camC); };
  campo.addEventListener('pointermove', e => { apuntar(e); const o = rayo.ray, t = (3.2 - o.origin.z) / o.direction.z; if (t > 0) blanco.copy(o.origin).addScaledVector(o.direction, t); ultimo = performance.now(); });
  const GUARDA = 'jardin-javi';
  function plantar(tipo, x, z, o = {}) {
    const y = suelo(x, z), R = Math.random, alto = { girasol: 1.55, rosa: .95, tulipan: .85 }[tipo] * (.85 + R() * .35), lx = (R() - .5) * .3;
    const f = K.agregar({ tipo, p0: new THREE.Vector3(x, y - .05, z), p1: new THREE.Vector3(x - lx * .4, y + alto * .6, z), p2: new THREE.Vector3(x + lx, y + alto, z + .04), escala: { girasol: .78, rosa: .72, tulipan: .74 }[tipo] * (.88 + R() * .25),
      tono: TONOS[tipo][R() * TONOS[tipo].length | 0], grosor: tipo === 'girasol' ? .032 : .02, vaiven: .035, dir: new THREE.Vector3((R() - .5) * .5, tipo === 'tulipan' ? 1 : .75, tipo === 'tulipan' ? .1 : .65).normalize(), crece: 0, ...o });
    if (!f) return null; f.t0 = o.t0 ?? 0; f.base = f.dir.clone();
    const n = tipo === 'tulipan' ? 2 : 3; for (let i = 0; i < n; i++) K.hoja({ flor: f, t: tipo === 'tulipan' ? .03 : .16 + i * .16, az: i * 2.4 + R() * 2, caer: tipo === 'tulipan' ? -.15 : .1, largo: tipo === 'tulipan' ? .62 : tipo === 'girasol' ? .6 : .42, ancho: tipo === 'tulipan' ? .55 : tipo === 'girasol' ? 1.6 : 1.2, tono: TONOS.hoja[R() * 3 | 0] });
    return f;
  }
  const decir = () => cuenta.textContent = plantadas === 1 ? 'Plantaste tu primera flor. Aquí te va a esperar.' : `Has plantado ${plantadas} flores. Aquí te van a esperar.`;
  let turno = 0; const guardadas = (() => { try { return JSON.parse(localStorage.getItem(GUARDA)) || []; } catch { return []; } })();
  campo.addEventListener('keydown', e => { // con teclado, la flor cae en cualquier parte del pasto
    if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); if (e.repeat) return; const r = campo.getBoundingClientRect();
    campo.dispatchEvent(new MouseEvent('click', { clientX: r.left + r.width * (.1 + Math.random() * .8), clientY: r.top + r.height * (.68 + Math.random() * .22) })); });
  campo.addEventListener('click', e => {
    if (!K) return; apuntar(e); const o = rayo.ray; let x, z;
    if (o.direction.y < -.02) { const t = (o.origin.y - .1) / -o.direction.y; x = o.origin.x + o.direction.x * t; z = o.origin.z + o.direction.z * t; } else { z = -5; x = o.origin.x + o.direction.x * (o.origin.z + 5) / -o.direction.z; }
    z = clamp(z, -7, 1.9); const ancho = (camC.position.z - z) * Math.tan(camC.fov * Math.PI / 360) * camC.aspect; x = clamp(x, -ancho * .95, ancho * .95);
    const tipo = ['girasol', 'tulipan', 'rosa'][turno++ % 3]; if (!plantar(tipo, x, z, { t0: T })) { cuenta.textContent = 'El jardín está lleno. Así de grande es esto.'; return; }
    plantadas++; decir(); guardadas.push([tipo, +x.toFixed(2), +z.toFixed(2)]); try { localStorage.setItem(GUARDA, JSON.stringify(guardadas)); } catch { }
  });
  function armarCampo() {
    K = new Jardin(210, true); E2.add(K.grupo); const R = rng(9);
    // suelo
    const g = new THREE.PlaneGeometry(44, 18, 60, 30); g.rotateX(-Math.PI / 2); g.translate(0, 0, -5.5); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, suelo(p.getX(i), p.getZ(i)));
    g.computeVertexNormals(); E2.add(new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: luz, vertexShader: 'varying vec3 w;varying float z;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;q=viewMatrix*q;z=-q.z;gl_Position=projectionMatrix*q;}',
      fragmentShader: 'varying vec3 w;varying float z;uniform vec3 niebla;uniform float nieblaD;void main(){vec3 c=mix(vec3(.30,.56,.36),vec3(.50,.74,.48),smoothstep(-.6,.6,sin(w.x*.9+w.z*.6)*.5+w.y));c=mix(c,niebla,1.-exp(-max(0.,z-6.)*nieblaD));gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.);}' })));
    // pasto: briznas instanciadas
    const n = 3400, b = new THREE.BufferGeometry(), pos = [], idx = []; for (let i = 0; i <= 3; i++) { const v = i / 3, w = .02 * (1 - v * .95); pos.push(-w, v, v * v * .35, w, v, v * v * .35); if (i < 3) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    b.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); b.setIndex(idx);
    const pasto = new THREE.InstancedMesh(b, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: luz, vertexShader: 'uniform float tiempo;varying float v,z,s;void main(){v=position.y;vec4 q=modelMatrix*instanceMatrix*vec4(position,1.);s=fract(sin(dot(q.xz,vec2(12.9,78.2)))*.5+instanceMatrix[3].x*3.1);q.x+=sin(tiempo*1.3+instanceMatrix[3].x*.9+instanceMatrix[3].z)*.07*v*v;q=viewMatrix*q;z=-q.z;gl_Position=projectionMatrix*q;}',
      fragmentShader: 'varying float v,z,s;uniform vec3 niebla;uniform float nieblaD;void main(){vec3 c=mix(vec3(.30,.56,.36),mix(vec3(.46,.76,.48),vec3(.70,.86,.56),s),v);c=mix(c,niebla,1.-exp(-max(0.,z-6.)*nieblaD));gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.);}' }), n);
    const o = new THREE.Object3D(); for (let i = 0; i < n; i++) { const z = 3.2 - Math.pow(R(), .8) * 11, x = (R() - .5) * (9 + (3.2 - z) * 1.6); o.position.set(x, suelo(x, z) - .03, z); o.rotation.y = R() * 6.3; o.scale.set(1 + R(), .22 + R() * .34, 1); o.updateMatrix(); pasto.setMatrixAt(i, o.matrix); }
    pasto.frustumCulled = false; E2.add(pasto);
    // cerros, lago y araucarias, como en las fotos del paseo
    const capa = (forma, z, col) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(forma), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).convertLinearToSRGB(), toneMapped: false })); m.position.z = z; E2.add(m); };
    const cerro = (alto, z, col, onda) => { const f = new THREE.Shape(); f.moveTo(-32, -4); for (let x = -32; x <= 32; x += .4) f.lineTo(x, onda(x) + (Math.sin(x * 5.3) + Math.sin(x * 8.9 + 1)) * alto); f.lineTo(32, -4); capa(f, z, col); };
    cerro(.008, -30, '#e6d3f6', x => 4.5 + 1.3 * Math.sin(x * .24 + .6) + .45 * Math.sin(x * .55 + 2));
    cerro(.016, -28, '#cfc6f3', x => 3.4 + .9 * Math.sin(x * .31 + 3.4) + .3 * Math.sin(x * .8));
    cerro(.03, -26, '#b9d8e6', x => 2.35 + .5 * Math.sin(x * .27 + 1.2) + .22 * Math.sin(x * .9 + 1));
    const agua = new THREE.Shape(); agua.moveTo(-32, -4); agua.lineTo(-32, 1.95); agua.lineTo(32, 1.95); agua.lineTo(32, -4); capa(agua, -24, '#a9d8f7');
    cerro(.035, -22, '#aee0bd', x => 1.05 + .5 * Math.sin(x * .33 + 4.2) + .16 * Math.sin(x * 1.1));
    const araucarias = [0, 1, 2].map(k => dibujarAraucaria(40 + k * 17));
    [[-2.5, -9.5, 4.3, 0], [2.75, -12, 4.0, 1], [.75, -16, 2.6, 2], [-6.6, -12.5, 3.9, 2], [6.9, -9.5, 4.4, 0], [10.4, -14, 3.6, 2], [-10.6, -10.5, 4.5, 1], [-4.6, -16, 2.6, 0], [14.5, -12, 4.3, 1], [-15, -14, 3.9, 0]].forEach(([x, z, alto, k], i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(alto * .9, alto), new THREE.MeshBasicMaterial({ map: araucarias[k], transparent: true, alphaTest: .08, depthWrite: false, toneMapped: false }));
      m.position.set(x, suelo(x, z) + alto / 2 - .15, z); if (i % 2) m.rotation.y = Math.PI, m.material.side = THREE.DoubleSide; E2.add(m); });
    // plantación inicial
    const pone = []; for (let i = 0; i < 420; i++) { const z = 1.5 - Math.pow(R(), .75) * 9.5, x = (R() - .5) * (3.4 + (4 - z) * 1.15); if (pone.some(q => Math.hypot(q[0] - x, q[1] - z) < .44 + Math.max(0, -z) * .035) || pone.length > (innerWidth < 700 ? 90 : 125)) continue; pone.push([x, z]); }
    pone.forEach(([x, z], i) => plantar(['girasol', 'tulipan', 'rosa', 'tulipan', 'rosa'][i % 5], x, z, { demora: R() * 1.6 + (1.5 - z) * .12 }));
    guardadas.slice(K.flores.length - K.cupo).forEach(([t, x, z]) => { if (TONOS[t] && isFinite(x) && isFinite(z)) { plantar(t, x, z, { demora: 1.5 + R() }); plantadas++; } }); if (plantadas) cuenta.textContent = `Tus ${plantadas === 1 ? 'flor sigue' : plantadas + ' flores siguen'} aquí. Toca el pasto y planta más.`.replace('Tus flor', 'Tu flor');
  }

  function medir() {
    if (!activo) return; W = activo.clientWidth; H = activo.clientHeight; render.setSize(W, H, false); const a = W / H;
    camR.aspect = a; const alto = a > 1.15 ? 6.5 : Math.max(9.2, 4.25 / a); /* encuadre: el ramo cabe a lo ancho y entre el nombre y el texto */ const d = alto / 2 / Math.tan(14 * Math.PI / 180); camR.position.set(0, .7, d); camR.position.y = a <= 1.15 ? -.05 : .35; camR.lookAt(0, a <= 1.15 ? -.62 : -.5, 0); if (J) J.grupo.position.x = a > 1.15 ? alto * a * .215 : 0; camR.updateProjectionMatrix();
    camC.aspect = a; camC.position.set(0, 2.05, a < .8 ? 7.4 : 6.2); camC.lookAt(0, a < .8 ? 2.1 : 1.75, -4); camC.updateProjectionMatrix();
  }
  new ResizeObserver(medir).observe(ramo);
  const t0 = performance.now(); let T = 0, prev = 0, cuadros = 0, suma = 0, naceCampo = -1;
  const io = new IntersectionObserver(es => { for (const e of es) { if (e.isIntersecting) { activo = e.target; activo.append(lienzo); medir(); cuadros = suma = 0; pedir(); } else if (activo === e.target) activo = null; } }, { rootMargin: '10% 0px' });
  let raf = 0; const pedir = () => raf ||= requestAnimationFrame(cuadro);
  const nace = x => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
  function cuadro(ahora) {
    raf = 0; T = (ahora - t0) / 1000; const dt = Math.min(.05, T - prev); prev = T; luz.tiempo.value = quieto ? 0 : T; if (!activo || document.hidden) return;
    if (activo === ramo && J) {
      luz.nieblaD.value = 0; if (!tomado) { vel *= Math.pow(.05, dt); giro += vel * dt * 18 + (quieto ? 0 : dt * .14 * (Math.abs(vel) < .002)); }
      J.grupo.rotation.y = giro; J.grupo.position.y = -.35 + (quieto ? 0 : Math.sin(T * .9) * .03);
      for (const f of J.flores) f.bloom = abre < 0 ? .06 : quieto ? 1 : .06 + .94 * nace((T - abre - f.orden * .75 - f.semilla * .35) / 2.1);
      J.actualizar(quieto ? 0 : T); render.render(E1, camR);
    } else if (activo === campo && K) {
      luz.nieblaD.value = .035; const vista = campo.getBoundingClientRect().top < innerHeight * .55; if (vista && naceCampo < 0) naceCampo = T;
      if (ahora - ultimo > 3500 && !quieto) blanco.set(Math.sin(T * .35) * 3.2, 2 + Math.sin(T * .5) * .6, 4);
      mira.lerp(blanco, 1 - Math.pow(.02, dt));
      for (const f of K.flores) {
        const ini = f.t0 || (naceCampo < 0 ? 1e9 : naceCampo + (f.demora || 0)); f.crece = quieto ? 1 : nace((T - ini) / 1.5); f.bloom = quieto ? 1 : nace((T - ini - .75) / 1.7);
        if (f.tipo === 'girasol') { v.copy(mira).sub(f.cabeza).normalize(); v.y = clamp(v.y, -.25, .8); f.dir.lerp(v.lerp(f.base, .18).normalize(), 1 - Math.pow(.04, dt)).normalize(); }
      }
      K.actualizar(quieto ? 0 : T); render.render(E2, camC);
    }
    // si el teléfono sufre, baja la resolución antes que la fluidez
    cuadros++; suma += dt; if (cuadros === 50) { if (suma / 50 > .026 && dpr > 1) { dpr = Math.max(1, dpr - .5); render.setPixelRatio(dpr); medir(); } cuadros = suma = 0; }
    pedir();
  }
  const v = new THREE.Vector3(); addEventListener('visibilitychange', pedir);
  setTimeout(() => { J = crearRamo(); E1.add(J.grupo); activo = ramo; ramo.append(lienzo); medir(); J.actualizar(0); render.compile(E1, camR); render.render(E1, camR); io.observe(ramo); io.observe(campo); listaOk(); setTimeout(armarCampo, 3500); pedir(); }, 60);
  return { lista, florecer() { abre = T || .001; } };
}

// Araucaria pintada: tronco alto y copa de paraguas con ramas que suben en la punta
function dibujarAraucaria(semilla) {
  const R = rng(semilla), W = 460, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.lineCap = 'round';
  const cx = W / 2, tr = g.createLinearGradient(cx - 9, 0, cx + 9, 0); tr.addColorStop(0, '#c9a9a6'); tr.addColorStop(1, '#a3828a'); g.fillStyle = tr;
  g.beginPath(); g.moveTo(cx - 11, H); g.quadraticCurveTo(cx - 5, 300, cx - 3, 84); g.lineTo(cx + 3, 84); g.quadraticCurveTo(cx + 5, 300, cx + 11, H); g.fill();
  const verdes = ['#5d9a86', '#6fae93', '#82c09f', '#9bd1ae', '#b9e3bf'], ramas = [], P = 6;
  for (let k = 0; k < P; k++) { const v = k / (P - 1), y = 196 - v * 116, L = [168, 212, 218, 196, 152, 92][k], n = 11 - (k > 3 ? 3 : 0); // pisos separados, copa plana
    for (let i = 0; i < n; i++) { const q = Math.sin((-1 + 2 * i / (n - 1)) * 1.45) + (R() - .5) * .16; ramas.push({ y: y + (R() - .5) * 8, x: q * L * (.9 + R() * .16), cae: 26 * (1 - v * .7) * Math.abs(q), sube: 12 + R() * 14 + 26 * v * (1 - Math.abs(q) * .5), luz: Math.min(4, Math.max(0, Math.round(v * 2.4 - q * .7 + R() * 1.5))) }); } }
  ramas.sort((a, b) => a.luz - b.luz);
  for (const r of ramas) {
    const px = cx + r.x * .62, py = r.y + r.cae, x = cx + r.x, y = r.y - r.sube; g.strokeStyle = '#94787f'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(cx, r.y + 6); g.quadraticCurveTo(px, py, x, y); g.stroke();
    g.strokeStyle = verdes[r.luz]; g.lineWidth = 2.2;
    for (let t = .34; t <= 1.001; t += .03) { // penacho espinudo, más denso hacia la punta
      const u = 1 - t, a = u * u * cx + 2 * u * t * px + t * t * x, b = u * u * r.y + 2 * u * t * py + t * t * y, s = 5 + 5 * t;
      g.beginPath(); for (const w of [-2.5, -1.9, -1.25, -.6]) { const d = w + (R() - .5) * .5; g.moveTo(a, b); g.lineTo(a + Math.cos(d) * s, b + Math.sin(d) * s); } g.moveTo(a, b); g.lineTo(a + (R() - .5) * s, b + s * .5); g.stroke(); }
  }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}
