// Flores modeladas a mano: cada pétalo es una superficie con una pose "capullo"
// y otra "abierta"; el shader mezcla ambas para que la flor se abra de verdad.
import * as THREE from './vendor/three.module.min.js';

const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export function rng(seed) {
  return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* ---------- constructor de superficies ---------- */
class Malla {
  constructor() { this.p = []; this.n = []; this.p0 = []; this.n0 = []; this.c = []; this.x = []; this.i = []; }
  // f(u,v,b) -> [x,y,z]  u∈[-1,1] v∈[0,1] b∈{0,1};  tono(u,v) -> {m, ao, c?}
  // m: mezcla entre los dos colores de la flor. c: color propio (ignora los de la flor).
  hoja(nu, nv, f, tono, demora = 0) {
    const base = this.p.length / 3, e = 1e-3;
    for (let j = 0; j <= nv; j++) for (let k = 0; k <= nu; k++) {
      const u = -1 + 2 * k / nu, v = j / nv;
      for (const b of [0, 1]) {
        const v0 = clamp(v, 2 * e, 1 - 2 * e);
        const q = f(u, v, b), a1 = f(u + e, v0, b), a2 = f(u - e, v0, b), b1 = f(u, v0 + e, b), b2 = f(u, v0 - e, b);
        const ax = a1[0] - a2[0], ay = a1[1] - a2[1], az = a1[2] - a2[2], bx = b1[0] - b2[0], by = b1[1] - b2[1], bz = b1[2] - b2[2];
        let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const l = Math.hypot(nx, ny, nz) || 1;
        (b ? this.p : this.p0).push(...q); (b ? this.n : this.n0).push(nx / l, ny / l, nz / l);
      }
      const t = tono(u, v), c = t.c;
      this.c.push(...(c ? [c.r, c.g, c.b, 1] : [0, 0, 0, 0]));
      this.x.push(demora, t.ao ?? 1, t.m ?? v, v);
    }
    for (let j = 0; j < nv; j++) for (let k = 0; k < nu; k++) {
      const a = base + j * (nu + 1) + k, d = a + nu + 1;
      this.i.push(a, a + 1, d, a + 1, d + 1, d);
    }
  }
  geo() {
    const g = new THREE.BufferGeometry(), A = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n));
    A('position', this.p, 3); A('normal', this.n, 3); A('p0', this.p0, 3); A('n0', this.n0, 3); A('tinte', this.c, 4); A('aux', this.x, 4);
    g.setIndex(this.i); return g;
  }
}
const C = h => new THREE.Color(h);

// Recorre un perfil: devuelve [r,y] tras avanzar largo L con inclinación lean(s)
function perfil(v, L, lean) {
  let r = 0, y = 0; const N = 10, d = v / N;
  for (let k = 0; k < N; k++) { const a = lean((k + .5) * d); r += Math.sin(a) * L * d; y += Math.cos(a) * L * d; }
  return [r, y];
}

/* ---------- especies ---------- */
function rosa(ligera) {
  const m = new Malla(), R = rng(7), N = 32, verde = C('#3f7a35');
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1), az = i * 2.39996 + R() * .25, H = mix(.40, .47, t) * (1 + (R() - .5) * .08);
    const lean0 = Math.pow(t, 1.25) * 1.32, W = mix(.17, .36, Math.pow(t, .7)), rb = .012 + .085 * t, fase = R() * TAU;
    const f = (u, v, b) => {
      const ap = mix(.10, 1, b), borde = 1 - .13 * u * u - .05 * t * Math.exp(-u * u * 18), vv = v * borde;
      const [dr, dy] = perfil(vv, H, s => {
        const copa = .55 * (1 - s * 1.55) * mix(.45, 1, t);                      // panza y cierre
        return (lean0 * (.45 + .62 * s) * ap + copa * mix(.8, 1, b)) + smooth(.72, 1, s) * (.25 + 1.25 * t) * ap;
      });
      const r = Math.max(.012, rb + dr + .022 * u * (1 - t * .6) + .014 * t * b * Math.sin(u * 5 + fase) * v * v);
      const w = W * Math.pow(Math.sin(Math.PI * (.13 + .72 * Math.pow(v, .85))), .7);
      const ph = az + u * Math.min(2.1, w / Math.max(r, .06));
      return [Math.cos(ph) * r, dy - .055 * t + .012 * t * Math.sin(u * 7 + fase) * v * v, Math.sin(ph) * r];
    };
    m.hoja(ligera ? 6 : 8, ligera ? 6 : 9, f, (u, v) => ({ m: clamp(v * .75 + .25 * t + .12 * u * u), ao: mix(.18 + .3 * t, 1, Math.pow(v, 1.5)) * mix(.62, 1, t) }), 1 - t);
  }
  for (let i = 0; i < 5; i++) { // sépalos
    const az = i * TAU / 5;
    m.hoja(2, 4, (u, v, b) => { const [r, y] = perfil(v, .3, s => mix(.5, 1.9, b) + s * .5), w = .055 * (1 - v * v);
      return [Math.cos(az) * (r + .03) - Math.sin(az) * u * w, y - .05, Math.sin(az) * (r + .03) + Math.cos(az) * u * w]; }, (u, v) => ({ c: verde, ao: .8 }), 0);
  }
  return m.geo();
}

function tulipan() {
  const m = new Malla(), R = rng(3);
  for (let i = 0; i < 6; i++) {
    const fuera = i % 2, az = i * TAU / 6 + R() * .1, H = .74 + R() * .05 + (fuera ? 0 : .03), fase = R() * TAU;
    const f = (u, v, b) => {
      const vv = v * (1 - .05 * u * u), k = clamp((vv - .36) / .64);
      const cierre = mix(.86, fuera ? .22 : .42, b), labio = b * smooth(.8, 1, vv) * (fuera ? .085 : .03);
      let r = .265 * Math.pow(Math.sin(Math.min(1, vv / .42 + .06) * Math.PI / 2), .8) * (1 - cierre * k * k) * (fuera ? 1 : .9) + labio;
      r += -.03 * u * u * k + .013 * Math.exp(-u * u * 40) * (1 - k * .5);
      const w = .92 * mix(.72, 1, smooth(0, .4, v)) * Math.pow(1 - Math.pow(k, 2.6), .62);
      const ph = az + u * w * (1 + .1 * k);
      return [Math.cos(ph) * r, vv * H + .01 * Math.sin(u * 6 + fase) * k, Math.sin(ph) * r];
    };
    m.hoja(10, 12, f, (u, v) => ({ m: clamp(v * 1.05 - .12 + .3 * u * u - .22 * Math.exp(-u * u * 9) * v), ao: fuera ? mix(.88, 1, smooth(0, .3, v)) : mix(.6, 1, v) }), fuera ? 0 : .4);
  }
  for (let i = 0; i < 6; i++) { // estambres
    const az = i * TAU / 6;
    m.hoja(2, 2, (u, v) => [Math.cos(az) * .05 + u * .014, .05 + v * .3, Math.sin(az) * .05 + u * .014], (u, v) => ({ c: C(v > .6 ? '#2a1030' : '#d8c25a'), ao: .7 }), 0);
  }
  return m.geo();
}

function girasol(ligera) {
  const m = new Malla(), R = rng(11), Rd = .235;
  const verde = C('#4f8233');
  for (let capa = 0; capa < 3; capa++) for (let i = 0; i < 17; i++) {
    const az = (i + capa / 3 + (R() - .5) * .35) * TAU / 17, L = (.44 - capa * .025) * (1 + (R() - .5) * .16), W = .078 * (1 + (R() - .5) * .2);
    const caida = (R() - .5) * .22, giro = (R() - .5) * .7, ladeo = (R() - .5) * .12;
    const f = (u, v, b) => {
      const [r, y] = perfil(v, L, s => mix(-.15 - 1.0 * s, 1.18 + caida - capa * -.12 + .42 * s - .55 * smooth(.6, 1, s) * (capa % 2), b));
      const w = W * Math.pow(Math.sin(Math.PI * Math.pow(mix(.14, 1, v), 1.0)), .72), lat = u * w + ladeo * v * v * L;
      const rr = Rd * .93 + r, h = y - .02 * capa + (.03 * u * u - .016 * Math.exp(-u * u * 30)) * Math.sin(Math.PI * v) + giro * u * w * v;
      return [Math.cos(az) * rr - Math.sin(az) * lat, h, Math.sin(az) * rr + Math.cos(az) * lat];
    };
    m.hoja(ligera ? 2 : 4, ligera ? 6 : 8, f, (u, v) => ({ m: clamp(v * 1.25), ao: mix(.5, 1, smooth(0, .5, v)) * (1 - capa * .13) }), capa * .25 + R() * .3);
  }
  const alto = r => .075 * (1 - Math.pow(r / Rd, 4)) - .035 * Math.exp(-r * r / .006);
  m.hoja(24, 5, (u, v) => { const r = v * Rd * 1.03, a = u * Math.PI; return [Math.cos(a) * r, alto(Math.min(r, Rd)) - .012, -Math.sin(a) * r]; }, () => ({ c: C('#2a1207'), ao: .7 }), 0);
  const N = ligera ? 210 : 330, c1 = C('#6d6a1e'), c2 = C('#2b1208'), c3 = C('#a4560f');
  for (let i = 0; i < N; i++) { // semillas en espiral áurea
    const q = Math.sqrt((i + .5) / N), r = q * Rd, a = i * 2.39996, s = (.0125 + .003 * q) * (ligera ? 1.25 : 1), h = mix(.014, .042, smooth(.55, 1, q));
    const cx = Math.cos(a) * r, cz = Math.sin(a) * r, cy = alto(r) - .012, col = (q < .42 ? c1.clone().lerp(c2, smooth(.15, .42, q)) : c2.clone().lerp(c3, smooth(.62, .95, q)));
    const claro = col.clone().lerp(C(q > .6 ? '#f2a71b' : '#a89a3a'), .5);
    m.hoja(4, 1, (u, v, b) => { const g = u * Math.PI, k = s * (1 - v * .75); return [cx * (1 + v * .06) + Math.cos(g) * k, cy + v * h, cz * (1 + v * .06) - Math.sin(g) * k]; }, (u, v) => ({ c: v > .5 ? claro : col, ao: v > .5 ? 1 : .55 }), 0);
  }
  for (let i = 0; i < 16; i++) { // brácteas
    const az = i * TAU / 16;
    m.hoja(2, 4, (u, v, b) => { const [r, y] = perfil(v, .3, s => mix(.3, 1.75, b) - s * .3), w = .06 * (1 - v * v);
      return [Math.cos(az) * (r + .15) - Math.sin(az) * u * w, y - .06, Math.sin(az) * (r + .15) + Math.cos(az) * u * w]; }, () => ({ c: verde, ao: .7 }), 0);
  }
  m.hoja(16, 4, (u, v) => { const a = u * Math.PI, r = .02 + v * .22; return [Math.cos(a) * r, -.09 + v * .07, Math.sin(a) * r]; }, () => ({ c: verde, ao: .6 }), 0);
  return m.geo();
}

function nube() { // ramita blanca de relleno
  const m = new Malla(), R = rng(5), tallo = C('#6f9a5c');
  for (let i = 0; i < 20; i++) {
    const a = i * 2.4, r = .30 * Math.sqrt(i / 20), h = .3 + R() * .16 - r * .3, cx = Math.cos(a) * r, cz = Math.sin(a) * r, s = .034 + R() * .02;
    m.hoja(1, 2, (u, v) => [cx * v + u * .004, h * v, cz * v], () => ({ c: tallo, ao: .8 }), 0);
    for (let k = 0; k < 5; k++) { const g = k * TAU / 5 + i;
      m.hoja(2, 2, (u, v, b) => { const q = v * s * mix(.3, 1, b), w = u * s * .55 * Math.sin(Math.PI * (.15 + .75 * v)) * mix(.4, 1, b);
        return [cx + Math.cos(g) * q - Math.sin(g) * w, h + v * s * mix(1, .35, b), cz + Math.sin(g) * q + Math.cos(g) * w]; }, (u, v) => ({ m: v, ao: mix(.7, 1, v) }), R()); }
  }
  return m.geo();
}

function hoja() { // hoja genérica: base en el origen, crece hacia +Y y cae hacia +Z
  const m = new Malla();
  m.hoja(4, 9, (u, v) => { const [z, y] = perfil(v, 1, s => .35 + s * 1.15), w = .2 * Math.pow(Math.sin(Math.PI * Math.pow(mix(.05, 1, v), .8)), .8);
    return [u * w, y + .05 * u * u, z - .10 * u * u]; }, (u, v) => ({ m: clamp(v * .8 + .3 * (1 - Math.exp(-u * u * 40)) - .1), ao: mix(.55, 1, v) }), 0);
  return m.geo();
}

const GEO = {}, HACER = { rosa, tulipan, girasol, nube, hoja, rosaL: () => rosa(true), girasolL: () => girasol(true) };
const geoDe = k => GEO[k] ??= HACER[k]();
export const RADIO = { rosa: .44, tulipan: .34, girasol: .66, nube: .32 };

/* ---------- materiales ---------- */
export const luz = {
  tiempo: { value: 0 }, sol: { value: new THREE.Vector3(.38, .62, .72).normalize() },
  colSol: { value: C('#fff0d2').multiplyScalar(1.15) }, cielo: { value: C('#a9c8ff').multiplyScalar(.62) }, suelo: { value: C('#b98f8a').multiplyScalar(.55) },
  niebla: { value: C('#a9c6ef') }, nieblaD: { value: 0 }
};
const FRAG_LUZ = `
uniform vec3 sol,colSol,cielo,suelo,niebla; uniform float nieblaD;
vec3 iluminar(vec3 base, vec3 N, vec3 V, float ao, float trans){
  float d=dot(N,sol), w=clamp((d+.35)/1.35,0.,1.); w*=w*.35+.65;
  vec3 amb=mix(suelo,cielo,N.y*.5+.5);
  vec3 b=pow(base,vec3(1.+(1.-ao)*.55));
  vec3 c=b*(amb*mix(.35,1.,ao)+colSol*w*mix(.25,1.,ao));
  c+=b*colSol*trans*clamp(-d,0.,1.)*.75*ao;
  float f=pow(1.-clamp(dot(N,V),0.,1.),3.); c+=mix(b,vec3(1.),.12)*cielo*f*.4*ao;
  vec3 H=normalize(sol+V); c+=colSol*pow(max(dot(N,H),0.),26.)*.10*ao;
  return c;
}
vec3 salida(vec3 c, float z){ c=mix(c,niebla,1.-exp(-max(0.,z-6.)*nieblaD)); c=c/(1.+max(vec3(0.),c-.75)*.55); return pow(clamp(c,0.,1.),vec3(1./2.2)); }`;

const matPetalo = new THREE.ShaderMaterial({
  side: THREE.DoubleSide, uniforms: luz,
  vertexShader: `
attribute vec3 p0,n0; attribute vec4 tinte,aux; attribute vec3 iA,iB; attribute vec2 iF; uniform float tiempo;
varying vec3 vN,vP,vA,vB; varying vec4 vT,vX; varying float vZ;
void main(){
  float b=clamp(iF.x*1.6-aux.x*.6,0.,1.08); vec3 p=mix(p0,position,b), n=normalize(mix(n0,normal,clamp(b,0.,1.))+1e-5);
  p+=n*sin(tiempo*1.7+iF.y*40.+p.x*7.+p.z*5.)*.007*aux.w;
  vec4 w=modelMatrix*instanceMatrix*vec4(p,1.); vP=w.xyz; vN=mat3(modelMatrix)*mat3(instanceMatrix)*n;
  vA=iA; vB=iB; vT=tinte; vX=aux; vec4 q=viewMatrix*w; vZ=-q.z; gl_Position=projectionMatrix*q;
}`,
  fragmentShader: FRAG_LUZ + `
varying vec3 vN,vP,vA,vB; varying vec4 vT,vX; varying float vZ;
void main(){
  vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N; vec3 V=normalize(cameraPosition-vP);
  vec3 base=mix(mix(vA,vB,smoothstep(0.,1.,vX.z)),vT.rgb,vT.a);
  gl_FragColor=vec4(salida(iluminar(base,N,V,vX.y,1.-vT.a*.7),vZ),1.);
}`
});
const matTallo = new THREE.ShaderMaterial({
  uniforms: luz,
  vertexShader: `
attribute vec3 iP0,iP1,iP2; attribute vec2 iR; varying vec3 vN,vP; varying float vZ,vH;
void main(){
  float t=position.y*iR.y; vec3 c=mix(mix(iP0,iP1,t),mix(iP1,iP2,t),t), T=normalize(mix(iP1-iP0,iP2-iP1,t)+1e-5);
  vec3 a=normalize(cross(T,vec3(.31,.1,.94))), b=cross(T,a); vec3 n=a*position.x+b*position.z;
  vec4 w=modelMatrix*vec4(c+n*iR.x,1.); vP=w.xyz; vN=mat3(modelMatrix)*n; vH=position.y; vec4 q=viewMatrix*w; vZ=-q.z; gl_Position=projectionMatrix*q;
}`,
  fragmentShader: FRAG_LUZ + `varying vec3 vN,vP; varying float vZ,vH;
void main(){ vec3 N=normalize(vN); gl_FragColor=vec4(salida(iluminar(mix(vec3(.035,.12,.03),vec3(.12,.27,.07),vH),N,normalize(cameraPosition-vP),.95,.2),vZ),1.); }`
});

/* ---------- colores ---------- */
export const TONOS = {
  rosa: [['#5e0011', '#d3112c'], ['#7a0520', '#ee2f45'], ['#c41648', '#ff8497'], ['#4c000d', '#b80a22']],
  tulipan: [['#ffc530', '#ff4a2b'], ['#ffd9b0', '#ff5f9c'], ['#f0c4ff', '#8e2cc8'], ['#fff0a0', '#fff6ea'], ['#ff8a1e', '#e2183a']],
  girasol: [['#e87900', '#ffc311'], ['#d95f00', '#ffb000'], ['#ef8a00', '#ffd53a']],
  nube: [['#e8efff', '#ffffff']],
  hoja: [['#1c4a1c', '#4f8f35'], ['#173f22', '#3f7f3a'], ['#2c5a1e', '#74a540']]
};

/* ---------- jardín: grupo de flores instanciadas ---------- */
const Y = new THREE.Vector3(0, 1, 0), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _s = new THREE.Vector3(), _v = new THREE.Vector3();
export class Jardin {
  constructor(cupo = 60, ligero = false) {
    this.ligero = ligero;
    this.grupo = new THREE.Group(); this.cupo = cupo; this.flores = []; this.lotes = {}; this.hojas = [];
    const tg = new THREE.CylinderGeometry(1, 1, 1, 6, 12, true); tg.translate(0, .5, 0);
    const ig = new THREE.InstancedBufferGeometry(); ig.index = tg.index; ig.setAttribute('position', tg.attributes.position);
    for (const [k, n] of [['iP0', 3], ['iP1', 3], ['iP2', 3], ['iR', 2]]) ig.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(cupo * n), n));
    ig.instanceCount = 0; this.tallos = new THREE.Mesh(ig, matTallo); this.tallos.frustumCulled = false; this.grupo.add(this.tallos);
  }
  lote(k, cupo = this.cupo) {
    if (this.lotes[k]) return this.lotes[k];
    return this.lotes[k] = this.loteGeo(geoDe(this.ligero && HACER[k + 'L'] ? k + 'L' : k), cupo);
  }
  loteGeo(geo, cupo) {
    const g = new THREE.BufferGeometry(); g.index = geo.index; for (const a in geo.attributes) g.setAttribute(a, geo.attributes[a]);
    for (const [k, n] of [['iA', 3], ['iB', 3], ['iF', 2]]) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(cupo * n), n));
    const im = new THREE.InstancedMesh(g, matPetalo, cupo); im.count = 0; im.frustumCulled = false; this.grupo.add(im); return im;
  }
  pintar(im, i, tono, bloom, semilla) {
    const a = im.geometry.attributes, A = C(tono[0]), B = C(tono[1]);
    a.iA.setXYZ(i, A.r, A.g, A.b); a.iB.setXYZ(i, B.r, B.g, B.b); a.iF.setXY(i, bloom, semilla); a.iA.needsUpdate = a.iB.needsUpdate = a.iF.needsUpdate = true;
  }
  // o: {tipo,p0,p1,p2,dir,escala,tono,grosor}
  agregar(o) {
    const im = this.lote(o.tipo); if (this.flores.length >= this.cupo || im.count >= this.cupo) return null;
    const f = { giro: Math.random() * TAU, escala: 1, grosor: .035, bloom: 0, crece: 1, semilla: Math.random(), dir: Y.clone(), vaiven: .03, tono: TONOS[o.tipo][0], ...o };
    f.i = im.count++; f.n = this.flores.length; f.im = im; f.cabeza = f.p2.clone(); this.flores.push(f); this.tallos.geometry.instanceCount = this.flores.length;
    this.pintar(im, f.i, f.tono, 0, f.semilla); return f;
  }
  // hoja pegada al tallo de una flor (t) o suelta (pos)
  hoja(o) {
    const im = this.lote('hoja', this.cupo * 3); if (im.count >= this.cupo * 3) return;
    const h = { t: .4, az: 0, caer: .5, largo: .6, ancho: 1, tono: TONOS.hoja[0], ...o }; h.i = im.count++; this.hojas.push(h); this.pintar(im, h.i, h.tono, 1, Math.random());
  }
  actualizar(T) {
    const s = this.tallos.geometry.attributes;
    for (const f of this.flores) {
      const g = f.crece, viento = Math.sin(T * 1.1 + f.p0.x * .9 + f.semilla * 2) * f.vaiven + Math.sin(T * 2.3 + f.semilla * 9) * f.vaiven * .35;
      const p2 = f.cabeza.copy(f.p2); p2.x += viento * (f.p2.y - f.p0.y); p2.z += viento * .4 * (f.p2.y - f.p0.y);
      s.iP0.setXYZ(f.n, f.p0.x, f.p0.y, f.p0.z); s.iP1.setXYZ(f.n, f.p1.x, f.p1.y, f.p1.z); s.iP2.setXYZ(f.n, p2.x, p2.y, p2.z); s.iR.setXY(f.n, f.grosor, g);
      // punta actual del tallo
      const a = 1 - g; _v.set(0, 0, 0).addScaledVector(f.p0, a * a).addScaledVector(f.p1, 2 * a * g).addScaledVector(p2, g * g); f.punta = (f.punta ??= new THREE.Vector3()).copy(_v);
      _q.setFromUnitVectors(Y, f.dir).multiply(_qy.setFromAxisAngle(Y, f.giro));
      const e = f.escala * (.12 + .88 * Math.min(1, f.bloom * 1.4 + (g - .6) * .5)) * smooth(0, .3, g);
      _m.compose(_v, _q, _s.setScalar(Math.max(e, 1e-4))); f.im.setMatrixAt(f.i, _m); f.im.geometry.attributes.iF.setX(f.i, f.bloom);
    }
    for (const h of this.hojas) {
      let k = 1; if (h.flor) { const f = h.flor, t = h.t * f.crece, a = 1 - t; _v.set(0, 0, 0).addScaledVector(f.p0, a * a).addScaledVector(f.p1, 2 * a * t).addScaledVector(f.cabeza, t * t); k = smooth(h.t * .8, 1, f.crece); } else _v.copy(h.pos);
      if (h.dir) _q.setFromUnitVectors(Y, h.dir).multiply(_qy.setFromAxisAngle(Y, h.az)); else _q.setFromAxisAngle(Y, h.az + Math.sin(T + h.az) * .04).multiply(_qy.setFromAxisAngle(X, h.caer));
      const L = Math.max(h.largo * k, 1e-4); _m.compose(_v, _q, _s.set(L * h.ancho, L, L)); this.lotes.hoja.setMatrixAt(h.i, _m);
    }
    for (const k in this.lotes) { const im = this.lotes[k]; im.instanceMatrix.needsUpdate = true; im.geometry.attributes.iF.needsUpdate = true; }
    for (const k of ['iP0', 'iP1', 'iP2', 'iR']) s[k].needsUpdate = true;
  }
}
const _qy = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0);

/* ---------- ramo ---------- */
export function crearRamo() {
  const J = new Jardin(64), R = rng(21), elige = a => a[R() * a.length | 0];
  // posiciones pensadas a mano: [tipo, ángulo°, distancia al eje 0..1, escala, tono]
  const plan = [
    ['girasol', 100, .16, .98, 0], ['girasol', 212, .60, .92, 2], ['girasol', 325, .60, .92, 1], ['girasol', 150, .92, .88, 0], ['girasol', 30, .95, .88, 2],
    ['rosa', 268, .42, 1.12, 0], ['rosa', 165, .50, 1.05, 1], ['rosa', 15, .52, 1.05, 0], ['rosa', 272, .92, 1, 2], ['rosa', 188, .95, .95, 3], ['rosa', 88, .72, 1, 2], ['rosa', 350, .95, .95, 1],
    ['tulipan', 125, .60, 1.05, 1], ['tulipan', 55, .60, 1.05, 2], ['tulipan', 305, .30, 1, 0], ['tulipan', 235, .28, 1, 3], ['tulipan', 105, .98, 1.05, 0], ['tulipan', 75, .98, 1.05, 4], ['tulipan', 240, .85, .95, 2], ['tulipan', 302, .88, .95, 1],
    ['nube', 135, .4, 1, 0], ['nube', 40, .4, 1.1, 0], ['nube', 195, .74, 1, 0], ['nube', 345, .74, 1, 0], ['nube', 255, .66, .9, 0], ['nube', 90, .45, 1.1, 0], ['nube', 172, 1, 1, 0], ['nube', 8, 1, 1, 0]
  ];
  // se empujan entre sí sobre la cúpula hasta que ninguna tape a otra
  const radio = { girasol: .56, rosa: .42, tulipan: .29, nube: .13 }, polar = (g, d) => { const a = g * Math.PI / 180, t = d * 1.2; return new THREE.Vector3(Math.cos(a) * Math.sin(t), Math.cos(t), -Math.sin(a) * Math.sin(t)); };
  const pts = plan.map(q => ({ v: polar(q[1], q[2]), r: radio[q[0]] * q[3] / 1.38 }));
  for (let n = 0; n < 160; n++) for (let i = 0; i < pts.length; i++) for (let j = 0; j < i; j++) {
    const A = pts[i], B = pts[j], falta = (A.r + B.r) * .93 - A.v.distanceTo(B.v); if (falta <= 0) continue; const e = A.v.clone().sub(B.v).normalize().multiplyScalar(falta * .2);
    A.v.addScaledVector(e, B.r / (A.r + B.r)).normalize(); B.v.addScaledVector(e, -A.r / (A.r + B.r)).normalize(); for (const P of [A, B]) if (P.v.y < .2) { P.v.y = .2; P.v.normalize(); } }
  // la cúpula mira hacia arriba y un poco hacia la cámara
  const eje = new THREE.Quaternion().setFromAxisAngle(X, .62);
  const poner = (tipo, ang, d, esc, tono, punto) => {
    const dir = (punto || polar(ang, d)).clone().applyQuaternion(eje);
    const alza = { girasol: .13, rosa: .1, tulipan: .06, nube: .14 }[tipo] + (R() - .5) * .08;
    const p2 = dir.clone().multiplyScalar(1.36 + alza); p2.x *= 1.08;
    const mira = dir.clone().lerp(tipo === 'tulipan' ? new THREE.Vector3(0, 1, .1) : new THREE.Vector3(0, .25, 1), tipo === 'girasol' ? .42 : tipo === 'tulipan' ? .55 : .1).normalize();
    J.agregar({ tipo, p0: new THREE.Vector3(-p2.x * .22, -3.05 - R() * .2, -p2.z * .22), p1: new THREE.Vector3(p2.x * .12, -1.35, p2.z * .12), p2, dir: mira, escala: esc, tono: TONOS[tipo][tono % TONOS[tipo].length], grosor: .034, vaiven: .008, orden: d });
  };
  plan.forEach((p, i) => poner(...p, pts[i].v));
  for (let i = 0; i < 9; i++) poner(['rosa', 'tulipan', 'girasol'][i % 3], i * 20 + 10, 1.42 + R() * .12, .9, i); // parte trasera, se ve al girar
  for (let i = 0; i < 30; i++) { const a = i * 2.4, d = new THREE.Vector3(Math.cos(a), .15 + R() * .5, Math.sin(a)).normalize();
    J.hoja({ pos: d.clone().multiplyScalar(.75).setY(-.35 + R() * .3), dir: d, az: R() * TAU, largo: .95 + R() * .45, ancho: 1.1, tono: elige(TONOS.hoja) }); }

  // papel y cinta
  const papel = (r0, r1, y0, y1, onda, desf) => { const m = new Malla(), c1 = C('#dfe9ff').multiplyScalar(1.25), c2 = C('#ffffff').multiplyScalar(1.45);
    m.hoja(120, 8, (u, v) => { const a = u * Math.PI, frente = Math.sin(a) * .5 + .5, pl = Math.sin(a * 13 + desf) * .045 * (.3 + v) + Math.sin(a * 5 + desf) * .03 * v;
      const r = mix(r0, r1, Math.pow(v, .85)) * (1 + pl), yy = mix(y0, y1 - frente * onda + Math.abs(Math.sin(a * 4 + desf)) * .08, v); return [Math.cos(a) * r, yy, Math.sin(a) * r]; },
      (u, v) => ({ c: c1.clone().lerp(c2, .5 + .5 * Math.sin(u * Math.PI * 13 + desf)), ao: mix(.86, 1, v) })); return m.geo(); };
  const suelto = g => { const im = J.loteGeo(g, 1); im.count = 1; im.setMatrixAt(0, new THREE.Matrix4()); J.pintar(im, 0, ['#fff', '#fff'], 1, 0); };
  suelto(papel(.27, 1.42, -1.95, .3, 1.0, 0)); suelto(papel(.25, 1.22, -1.95, .05, .85, 1.7)); suelto(papel(.27, .62, -1.95, -2.72, 0, .6));
  const cinta = new Malla(), rojo = C('#c2122b'), cl = C('#e83a4c'), tc = (u, v) => ({ c: rojo.clone().lerp(cl, .5 + .5 * Math.sin(v * 9)), ao: 1 });
  cinta.hoja(40, 2, (u, v) => { const a = u * Math.PI, r = .30 + .02 * Math.sin(v * Math.PI); return [Math.cos(a) * r, -2.05 + v * .2, Math.sin(a) * r]; }, tc);
  for (const s of [-1, 1]) {
    cinta.hoja(3, 24, (u, v) => { const a = v * TAU, k = .44; const g = 1 + u * .24, q = Math.sin(a * .5); return [s * (k * (1 - Math.cos(a)) * .5 * (1 + u * .1 * q) + .02), -1.95 + Math.sin(a) * .19 * g * (.6 + .4 * q) + .07 * (1 - Math.cos(a)), .36 + u * .06 * q - .08 * Math.sin(a)]; }, tc);
    cinta.hoja(3, 14, (u, v) => [s * (.03 + v * .36 + .05 * Math.sin(v * 7)) + u * .075, -1.98 - v * .95 + (v > .99 ? -Math.abs(u) * .08 : 0), .34 + .1 * Math.sin(v * 5) + .02 * u], tc);
  }
  cinta.hoja(10, 6, (u, v) => { const a = u * Math.PI, b = (v - .5) * Math.PI; return [Math.cos(a) * Math.cos(b) * .08, -1.95 + Math.sin(b) * .085, .36 + Math.sin(a) * Math.cos(b) * .07]; }, tc);
  suelto(cinta.geo());
  return J;
}
export { THREE, Malla, mix, clamp, smooth, C, geoDe, matPetalo };
