import { saludo, firma, canciones, fotos, carta, whatsapp, cupones as vales } from '../contenido.js?v=6';
import { cupones } from './cupones.js?v=7';
import { escena } from './escena.js?v=6';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const espera = ms => new Promise(r => setTimeout(r, ms));
const el = (t, p = {}, ...h) => { const e = Object.assign(document.createElement(t), p); e.append(...h); return e; };
document.documentElement.classList.add('vivo');
history.scrollRestoration = 'manual';

/* ---------- fotos y enredadera ---------- */
const vid = $('#enredadera');
fotos.forEach((f, i) => {
  const img = el('img', { src: `assets/fotos/${f.src}.webp`, width: f.w, height: f.h, alt: f.texto, loading: 'lazy', decoding: 'async' });
  if (f.grande) return vid.append(el('figure', { className: 'vasta' }, img, el('figcaption', { textContent: f.texto })));
  const fig = el('figure', { className: 'foto' + (f.w > f.h * 1.2 ? ' ancha' : '') }, el('div', { className: 'marco' }, img), el('figcaption', { textContent: f.texto }));
  const flor = (n, c) => el('img', { src: `assets/flores/${n}.webp`, alt: '', className: 'flor ' + c, width: 512, height: 512 });
  const a = flor(f.flor, ''), otra = { g: 'rosa-2', r: 'tulipan-1', t: 'girasol-2' }[f.flor[0]], b = flor(otra, 'dos');
  fig.append(a, b); vid.append(fig);
});
const caminos = $$('path', vid);
function trazar() {
  const figs = $$('.foto', vid), W = vid.clientWidth;
  figs.forEach((f, i) => {
    const der = f.offsetLeft + f.offsetWidth / 2 > W / 2, pie = $('figcaption', f).offsetHeight + 16, [a, b] = $$('.flor', f), t = a.offsetWidth;
    f.style.setProperty('--fy', pie - t * .38 + 'px');
    a.style.left = der ? -t * .34 + 'px' : 'auto'; a.style.right = der ? 'auto' : -t * .34 + 'px';
    b.style.left = der ? t * .46 + 'px' : 'auto'; b.style.right = der ? 'auto' : t * .46 + 'px';
    b.style.bottom = pie - b.offsetWidth * .16 + 'px'; $('figcaption', f).style.setProperty('--hueco', t * .72 + 8 + 'px');
    f._n = [der ? f.offsetLeft + t * .16 : f.offsetLeft + f.offsetWidth - t * .16, f.offsetTop + f.offsetHeight - pie - t * .12];
  });
  const x0 = W * (W < 900 ? .5 : .56); let d = `M${x0} -30`, p = [x0, -30]; // en pantallas anchas nace fuera del borde de la primera foto
  for (const f of figs) { const n = f._n, k = (n[1] - p[1]) * .5; d += ` C${p[0]} ${p[1] + k} ${n[0]} ${n[1] - k} ${n[0]} ${n[1]}`; p = n; }
  caminos.forEach(c => { c.setAttribute('d', d); c.setAttribute('pathLength', 1); });
}
new ResizeObserver(trazar).observe(vid);

/* ---------- carta ---------- */
{
  let n = 0; const papel = $('#papel');
  const linea = (t, c = '') => { const p = el('p', { className: c }); t.split(' ').forEach((w, i) => { const s = el('span', { className: 'w', textContent: w }); s.style.setProperty('--i', n++); p.append(i ? ' ' : '', s); }); return p; };
  papel.append(linea(saludo), ...carta.map((t, i) => linea(t, i === carta.length - 1 ? 'amo' : '')));
  if (firma) papel.append(linea(firma, 'firma'));
  for (const f of ['tulipan-3', 'rosa-1', 'girasol-1']) papel.append(el('img', { src: `assets/flores/${f}.webp`, alt: '', loading: 'lazy', width: 512, height: 512 }));
}

cupones($('#cuponera'), vales, whatsapp);

/* ---------- atajo a los cupones: salta con un fundido, así las fotos y la carta siguen siendo sorpresa ---------- */
const atajo = $('#atajo');
async function irACupones() {
  const todo = $('#todo'), titulo = $('#cupones h2'), funde = (a, b) => quieto ? null : todo.animate({ opacity: [a, b] }, { duration: 200, easing: 'ease-out', fill: 'both' });
  const sale = funde(1, 0); if (sale) await espera(200); $('#cupones').scrollIntoView({ behavior: 'instant' }); titulo.tabIndex = -1; titulo.focus({ preventScroll: true });
  const entra = funde(0, 1); if (entra) await espera(220); sale?.cancel(); entra?.cancel();
}
atajo.onclick = irACupones;

/* ---------- apariciones y cielo ---------- */
const ver = (sel, clase, margen) => { const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add(clase); o.unobserve(e.target); } }), { rootMargin: margen }); $$(sel).forEach(e => o.observe(e)); };
ver('.foto', 'abierta', '0px 0px -28% 0px'); ver('.papel', 'leida', '0px 0px -35% 0px');

const secciones = $$('main>section'), capas = Object.fromEntries($$('.cielo i').map(i => [i.dataset.c, i])), meta = $('meta[name=theme-color]');
const barra = { ramo: '#c5dffb', canciones: '#ffc2d8', nosotros: '#e3d4fc', carta: '#c0abee', cupones: '#c7eed5', jardin: '#bddbfb' };
let pedido = 0;
function alDesplazar() {
  pedido = 0; const H = innerHeight; let actual = 'ramo';
  secciones.forEach((s, i) => {
    const t = s.getBoundingClientRect().top; if (t < H * .5) actual = s.id;
    if (i) capas[s.id].style.opacity = Math.min(1, Math.max(0, (H * .92 - t) / (H * .62))); // cada cielo tapa al anterior
  });
  atajo.classList.toggle('oculto', actual !== 'ramo' && actual !== 'jardin'); // en medio taparía las canciones y la carta
  if (meta.content !== barra[actual]) meta.content = barra[actual];
  const r = vid.getBoundingClientRect(), k = quieto ? 1 : Math.min(1, Math.max(0, (H * .74 - r.top) / r.height)); vid.style.setProperty('--resta', 1 - k);
  const v = $('.vasta'), q = v.getBoundingClientRect(); if (!quieto && q.bottom > 0 && q.top < H) $('img', v).style.setProperty('--par', ((q.top + q.height / 2 - H / 2) / H * -7).toFixed(2) + '%');
}
addEventListener('scroll', () => pedido ||= requestAnimationFrame(alDesplazar), { passive: true });
addEventListener('resize', () => { alDesplazar(); if (cielo.width !== cielo.clientWidth || cielo.height !== cielo.clientHeight) estrellas(); });

const cielo = $('#estrellas');
function estrellas() {
  const g = cielo.getContext('2d'), w = cielo.width = cielo.clientWidth, h = cielo.height = cielo.clientHeight;
  for (let i = 0; i < w * h / 3800; i++) { const m = Math.random(); g.globalAlpha = .25 + m * .75; g.fillStyle = '#fff'; const x = Math.random() * w, y = Math.random() * h, r = m > .86 ? 4 + Math.random() * 7 : 0; g.beginPath(); if (r) { g.moveTo(x, y - r); for (const [a, b] of [[r, 0], [0, r], [-r, 0], [0, -r]]) g.quadraticCurveTo(x, y, x + a, y + b); } else g.arc(x, y, .6 + m * 1.2, 0, 7); g.fill(); }
}
estrellas();

/* ---------- canciones ---------- */
const TOCA = '<svg class="i-toca" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="22" fill="#fff"/><path d="M17.5 13.6v16.8a1.4 1.4 0 0 0 2.1 1.2l14-8.4a1.4 1.4 0 0 0 0-2.4l-14-8.4a1.4 1.4 0 0 0-2.1 1.2z" fill="#7a2a5c"/></svg>';
const PAUSA = '<svg class="i-pausa" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="22" fill="#ff9dbd"/><path d="M15 13h5v18h-5zM24 13h5v18h-5z" fill="#7a2a5c"/></svg>';
const seccion = $('#canciones'), lista = $('#lista'), mini = $('#mini'), aviso = $('#aviso'), casete = $('#casete');
let yt, listo = false, actual = -1, sonando = false, pendiente = -1, aLaVista = true, reloj = 0;
canciones.forEach((c, i) => {
  const b = el('button', { type: 'button' }); b.innerHTML = `<img src="assets/flores/${c.img}.webp" alt="" width="64" height="64"><span><b></b><small></small></span><span>${TOCA}${PAUSA}</span><em><span></span></em>`;
  $('b', b).textContent = c.titulo; $('small', b).textContent = c.artista; $('em span', b).textContent = c.nota; b.setAttribute('aria-label', `Tocar ${c.titulo}, de ${c.artista}`);
  b.onclick = () => tocar(i); lista.append(el('li', {}, b));
});
const colores = { rosa: '#ff8fb5', girasol: '#c9b0f7', tulipan: '#a5d2f8' };
for (let i = 0; i < 16; i++) { const p = el('i'); p.style.cssText = `--x:${(i * 61) % 100}%;--t:${14 + (i * 7) % 16}px;--d:${11 + (i * 5) % 9}s;--r:${-(i * 3.7) % 18}s`; $('.petalos').append(p); }

function cargarYT() {
  if (cargarYT.ya) return; cargarYT.ya = true;
  window.onYouTubeIframeAPIReady = () => {
    yt = new YT.Player('video', { host: 'https://www.youtube-nocookie.com', videoId: canciones[0].video, playerVars: { playsinline: 1, rel: 0, origin: location.origin },
      events: { onReady: () => { listo = true; clearTimeout(reloj); if (pendiente >= 0) { const p = pendiente; pendiente = -1; actual = -1; tocar(p); } }, onStateChange: e => estado(e.data), onError: () => { if (actual >= 0) falla(); }, onAutoplayBlocked: () => { sonando = false; pintar(); aviso.textContent = 'Toca la canción otra vez para que suene.'; } } });
  };
  const s = el('script', { src: 'https://www.youtube.com/iframe_api' }); s.onerror = () => { cargarYT.ya = false; s.remove(); if (pendiente >= 0) falla(); }; document.head.append(s);
}
function falla() {
  clearTimeout(reloj); pendiente = -1; const c = canciones[Math.max(0, actual)]; sonando = false; pintar(); aviso.textContent = 'Esta no quiso sonar aquí. ';
  aviso.append(el('a', { href: 'https://www.youtube.com/watch?v=' + c.video, target: '_blank', rel: 'noopener', textContent: 'Escúchala en YouTube' })); if (!listo) actual = -1; // si YouTube llega tarde, reintentar carga esta canción y no la primera
}
function estado(s) {
  if (s === 1) { sonando = true; aviso.textContent = ''; if (actual < 0) elegir(0); } else if (s === 2) sonando = false;
  else if (s === 0) { sonando = false; if (actual < canciones.length - 1) return tocar(actual + 1); }
  pintar();
}
function ajustar(t, base) { t.style.fontSize = ''; const w = t.getComputedTextLength(); if (w > 290) t.style.fontSize = base * 290 / w + 'px'; } // que el título quepa en la etiqueta
function elegir(i) {
  actual = i; const c = canciones[i]; $('#c-titulo').textContent = c.titulo; $('#c-artista').textContent = c.artista; ajustar($('#c-titulo'), 26); ajustar($('#c-artista'), 18); $('.petalos').style.setProperty('--color', colores[c.flor]);
  $$('li', lista).forEach((l, k) => l.classList.toggle('activa', k === i)); $('span', mini).textContent = c.titulo; $('img', mini).src = `assets/flores/${c.img}.webp`;
  casete.classList.remove('cambia'); void casete.getBoundingClientRect(); casete.classList.add('cambia');
}
function tocar(i) {
  if (!listo) { pendiente = i; elegir(i); aviso.textContent = 'Poniendo la cinta…'; clearTimeout(reloj); reloj = setTimeout(falla, 12000); cargarYT(); return; }
  if (i === actual) return sonando ? yt.pauseVideo() : yt.playVideo();
  elegir(i); yt.loadVideoById(canciones[i].video);
}
function pintar() {
  seccion.classList.toggle('sonando', sonando); mini.hidden = actual < 0 || aLaVista || !(sonando || !mini.hidden);
  const b = $('button', mini); b.setAttribute('aria-label', sonando ? 'Pausar' : 'Seguir'); b.innerHTML = `<svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><path d="${sonando ? 'M3 2h4v14H3zM11 2h4v14h-4z' : 'M4 1.5v15l12-7.5z'}"/></svg>`;
  $$('li', lista).forEach((l, k) => $('button', l).setAttribute('aria-pressed', sonando && k === actual));
}
$('button', mini).onclick = () => sonando ? yt.pauseVideo() : yt.playVideo();
new IntersectionObserver(([e]) => { aLaVista = e.isIntersecting; pintar(); }, { rootMargin: '-20% 0px' }).observe(seccion);
setInterval(() => { // la cinta pasa de un carrete al otro
  if (!sonando || !yt?.getDuration) return; const k = yt.getCurrentTime() / (yt.getDuration() || 1);
  $('#cinta-a').setAttribute('r', 58 - 24 * k); $('#cinta-b').setAttribute('r', 34 + 24 * k);
}, 1000);

/* ---------- apertura: el sobre se abre y las flores lo cubren todo ---------- */
const jardin = escena({ ramo: $('#lienzo-ramo'), campo: $('#lienzo-jardin'), quieto, cuenta: $('#cuenta') });
const nombresFlor = ['rosa-1', 'girasol-1', 'tulipan-1', 'rosa-2', 'tulipan-2', 'girasol-2', 'rosa-3', 'tulipan-3', 'rosa-1', 'girasol-1'];
const sprites = nombresFlor.map(n => { const i = new Image(); i.src = `assets/flores/${n}.webp`; return i; });

async function inundar(alCubrir) {
  await Promise.all(sprites.map(s => s.decode().catch(() => { })));
  const cv = $('#lluvia'), g = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 1.5), W = innerWidth, H = innerHeight;
  cv.width = W * dpr; cv.height = H * dpr; cv.style.display = 'block';
  const paso = Math.max(74, Math.sqrt(W * H) / 7.6), L = [], cx = W / 2, cy = H / 2, R = Math.hypot(W, H) / 2; let fila = 0;
  for (let y = -paso * .3; y < H + paso * .8; y += paso * .78, fila++) for (let x = -paso * .3 + (fila % 2) * paso * .5; x < W + paso * .8; x += paso) {
    const px = x + (Math.random() - .5) * paso * .3, py = y + (Math.random() - .5) * paso * .3, d = Math.hypot(px - cx, py - cy) / R;
    L.push({ x: px, y: py, d, t: paso * (1.75 + Math.random() * .5), a: Math.random() * 6.3, s: sprites[Math.random() * sprites.length | 0], g: (Math.random() - .5) * 5, v: Math.random() });
  }
  L.sort((a, b) => b.d - a.d); // las del centro quedan encima
  const sale = t => 1 - Math.pow(1 - t, 4), entra = t => t * t * t, c01 = x => Math.min(1, Math.max(0, x));
  const ENTRA = 1500; let t0 = performance.now(), fin = Infinity, avisado = false;
  await new Promise(ok => { (function cuadro(ahora) {
    const T = ahora - t0; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    if (T > ENTRA && !avisado) { avisado = true; alCubrir().then(() => fin = performance.now() + 250); }
    const S = ahora - fin, fondo = T < ENTRA - 400 ? 0 : S > 0 ? 1 - c01(S / 300) : c01((T - ENTRA + 400) / 350);
    if (fondo) { g.globalAlpha = fondo; g.fillStyle = '#ffc9dc'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    let vivas = 0;
    for (const f of L) {
      const e = sale(c01((T - f.d * 640 - f.v * 130) / 820)); if (!e) { vivas++; continue; }
      const o = S > 0 ? entra(c01((S - (f.x / W * .55 + (1 - f.y / H) * .45) * 620 - f.v * 160) / 950)) : 0; if (o >= 1) continue; vivas++;
      const k = f.t * e * (1 - o * .45), x = cx + (f.x - cx) * (.15 + .85 * e) + o * W * (.9 + f.v * .5), y = cy + (f.y - cy) * (.15 + .85 * e) - o * H * (.55 + f.v * .5) + Math.sin(o * 5 + f.v * 6) * 30 * o;
      g.save(); g.translate(x, y); g.rotate(f.a + (1 - e) * f.g + o * f.g); g.drawImage(f.s, -k / 2, -k / 2, k, k); g.restore();
    }
    vivas ? requestAnimationFrame(cuadro) : ok();
  })(t0); });
  cv.remove();
}
function destapar() { $('#intro').remove(); document.body.classList.remove('cerrado'); $('#todo').inert = false; scrollTo(0, 0); alDesplazar(); cargarPronto(); $('h1').focus({ preventScroll: true }); }
function cargarPronto() { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { cargarYT(); o.disconnect(); } }, { rootMargin: '120% 0px' }); o.observe(seccion); }
const abrir = async () => {
  const s = $('#sobre'); s.disabled = true; $('#intro').classList.remove('esperando'); $('#intro').classList.add('abriendo');
  if (quieto) { await espera(400); destapar(); return jardin.florecer(); }
  await espera(560);
  await inundar(async () => { destapar(); await Promise.race([jardin.lista, espera(6000)]); setTimeout(jardin.florecer, 450); });
};
$('#sobre').onclick = abrir; if ($('#intro').classList.contains('esperando')) abrir();
if (location.hash === '#jardin' || location.hash === '#ya') { destapar(); jardin.florecer(); $('#lluvia').remove(); if (location.hash === '#jardin') setTimeout(() => $('#jardin').scrollIntoView(), 300); }
