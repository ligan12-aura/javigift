// Cupones raspables. El avance queda guardado en el teléfono de quien los raspa.
const GUARDA = 'cupones-javi', quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (t, p = {}, ...h) => { const e = Object.assign(document.createElement(t), p); e.append(...h); return e; };

const DIBUJO = {
  cine: '<path d="M14 26h36l-5 32H19z" fill="#fff4dc"/><path d="M14 26h7l3 32h-5zM29 26h6l-1 32h-4zM43 26h7l-5 32h-5z" fill="#f27aa5"/><g fill="#fff0b8" stroke="#d9b264" stroke-width="1.2"><circle cx="18" cy="22" r="6"/><circle cx="46" cy="22" r="6"/><circle cx="25" cy="15" r="6.5"/><circle cx="39" cy="15" r="6.5"/><circle cx="32" cy="21" r="7"/><circle cx="32" cy="9" r="5"/></g>',
  parque: '<path d="M4 54h56" stroke="#93cfa4" stroke-width="5" stroke-linecap="round"/><path d="M20 30h5l1 23h-7z" fill="#b58d80"/><circle cx="14" cy="22" r="10" fill="#a3dcb0"/><circle cx="29" cy="21" r="11" fill="#8fcea0"/><circle cx="21" cy="13" r="10" fill="#bdeac5"/><path d="M36 36h23M36 41h23" stroke="#f27aa5" stroke-width="3.6" stroke-linecap="round"/><path d="M39 42v11M56 42v11M35 45h25" stroke="#8a6bb8" stroke-width="2.6" stroke-linecap="round"/>',
  helado: '<path d="M20 34h24L32 61z" fill="#f6cf9d"/><path d="m24 36 12 16M33 35l6 10M40 36 28 52M31 35l-6 10" stroke="#d9a36c" stroke-width="1.6"/><circle cx="32" cy="14" r="11" fill="#ffd9e2"/><path d="M18 27a14 11 0 0 1 28 0c0 4-3 6-6 5-2 5-6 5-8 1-3 3-7 3-8-1-4 1-6-2-6-5z" fill="#f58fb0"/><circle cx="37" cy="4.500" r="3.500" fill="#f27aa5"/>',
  sushi: '<ellipse cx="21" cy="44" rx="17" ry="15" fill="#5d6f86"/><ellipse cx="21" cy="41" rx="14.500" ry="12" fill="#fffaf0"/><ellipse cx="21" cy="41" rx="6.500" ry="5" fill="#ffa58c"/><path d="M36 38c0-4 4-7 12-7s13 3 13 8v5c0 4-5 6-12 6s-13-2-13-6z" fill="#fffaf0"/><path d="M33 34c2-8 10-11 17-10s13 5 13 11c-5-3-9-3-14-2s-10 4-16 1z" fill="#ffa58c"/><path d="M41 26c1 3 1 5 0 8M49 24c1 3 1 6 0 9M56 26c1 3 1 4 1 7" stroke="#ffc3a6" stroke-width="1.800" fill="none"/><path d="M8 8 58 15M9 14l49 4" stroke="#b98a78" stroke-width="2.600" stroke-linecap="round"/>',
  burger: '<path d="M8 28C8 14 19 8 32 8s24 6 24 20z" fill="#f3c489"/><g fill="#fff0cc"><ellipse cx="22" cy="18" rx="2.200" ry="1.400"/><ellipse cx="33" cy="14" rx="2.200" ry="1.400"/><ellipse cx="43" cy="19" rx="2.200" ry="1.400"/></g><path d="M6 31q6.500 7 13 0t13 0 13 0 13 0v4H6z" fill="#a5dc9f"/><path d="M8 35h48l-9 7-8-5H8z" fill="#ffe08c"/><rect x="7" y="39" width="50" height="8" rx="4" fill="#a97868"/><path d="M9 49h46v2c0 4-3 6-7 6H16c-4 0-7-2-7-6z" fill="#f3c489"/>',
  templo: '<path d="M22 14 52 7v9l-30 7z" fill="#a78be6"/><path d="M23.500 15v32M50.500 9v31" stroke="#a78be6" stroke-width="4" stroke-linecap="round"/><ellipse cx="17" cy="48" rx="9" ry="7" transform="rotate(-18 17 48)" fill="#f27aa5"/><ellipse cx="44" cy="41" rx="9" ry="7" transform="rotate(-18 44 41)" fill="#8fc6f5"/>',
  regaloneo: '<rect x="10" y="18" width="44" height="28" rx="10" fill="#cdb2f5"/><rect x="4" y="29" width="14" height="24" rx="7" fill="#b698ea"/><rect x="46" y="29" width="14" height="24" rx="7" fill="#b698ea"/><rect x="14" y="38" width="36" height="13" rx="4" fill="#e0cffb"/><path d="M12 53v5M52 53v5" stroke="#9a7cd0" stroke-width="3.500" stroke-linecap="round"/><path d="M32 44C20 35 20 25 26.500 24c3 0 4.500 2 5.500 4 1-2 2.500-4 5.500-4C44 25 44 35 32 44z" fill="#ff8fb3"/>'
};
const FLORES = ['girasol-1', 'rosa-1', 'tulipan-1', 'girasol-2', 'rosa-3', 'tulipan-3', 'rosa-2'];
const foto = {}; const flor = n => foto[n] ??= new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = `assets/flores/${n}.webp`; });

export function cupones(caja, lista, whatsapp) {
  let datos; try { datos = JSON.parse(localStorage.getItem(GUARDA)) || {}; } catch { datos = {}; }
  const guardar = (id, d) => { datos[id] = { ...datos[id], ...d }; try { localStorage.setItem(GUARDA, JSON.stringify(datos)); } catch { } };
  lista.forEach((c, n) => {
    const nf = FLORES[n % FLORES.length], premio = el('div', { className: 'premio' });
    premio.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true">${DIBUJO[c.dibujo] || DIBUJO.regaloneo}</svg><div><h3></h3><p></p><a target="_blank" rel="noopener"></a></div><span class="timbre" aria-hidden="true">Cobrado</span>`;
    premio.querySelector('h3').textContent = c.titulo; premio.querySelector('p').textContent = c.texto;
    const a = premio.querySelector('a'); a.href = `https://wa.me/${String(whatsapp).replace(/\D/g, '')}?text=${encodeURIComponent(c.mensaje || `Mi amor, quiero cobrar mi cupón: *${c.titulo}* ¿Cuándo vamos?`)}`;
    const capa = el('canvas', { className: 'raspa', tabIndex: 0 }); capa.setAttribute('role', 'button'); capa.setAttribute('aria-label', `Raspar el cupón ${n + 1}`);
    const t = el('li', { className: 'cupon' }, el('div', { className: 'boleto' }, el('div', { className: 'talon' }, el('img', { src: `assets/flores/${nf}.webp`, alt: '', width: 72, height: 72, loading: 'lazy' }), el('span', { textContent: 'Vale por' })), el('div', { className: 'cuerpo' }, premio, capa)));
    t.classList.add('c-' + nf.split('-')[0]); caja.append(t);

    const pintar = () => { const d = datos[c.id] || {}; t.classList.toggle('raspado', !!d.r); t.classList.toggle('cobrado', !!d.c); premio.inert = !d.r; a.textContent = d.c ? 'Enviar otra vez' : 'Cobrar por WhatsApp'; if (d.r) capa.remove(); };
    a.onclick = () => { guardar(c.id, { c: 1 }); setTimeout(pintar, 400); };
    pintar(); if (datos[c.id]?.r) return;

    /* ---- capa para raspar ---- */
    const g = capa.getContext('2d'), NX = 18, NY = 9; let W = 0, H = 0, tocadas = new Set(), previo = null, tocado = false, polvo = 0;
    async function cubrir() {
      const w = capa.clientWidth, h = capa.clientHeight; if (!w || tocado || (w === W && h === H)) return; W = w; H = h; const k = Math.min(devicePixelRatio || 1, 2), f = await flor(nf); if (tocado) return;
      capa.width = W * k; capa.height = H * k; g.setTransform(k, 0, 0, k, 0, 0);
      const m = g.createLinearGradient(0, 0, W, H); [[0, '#ffc9dd'], [.2, '#fff1f6'], [.4, '#dccbfb'], [.6, '#c9e6fd'], [.78, '#d3f3dd'], [1, '#ffd3e3']].forEach(q => m.addColorStop(...q)); g.fillStyle = m; g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgb(255 255 255/.5)'; g.lineWidth = 1; for (let x = -H; x < W; x += 7) { g.beginPath(); g.moveTo(x, H); g.lineTo(x + H, 0); g.stroke(); }
      if (f) [[.04, .1, 74, -.4], [.97, .92, 92, .5], [.9, .04, 50, 1.2], [.13, 1, 56, 2]].forEach(([x, y, s, r]) => { g.save(); g.translate(x * W, y * H); g.rotate(r); g.drawImage(f, -s / 2, -s / 2, s, s); g.restore(); });
      g.fillStyle = '#a3285c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '400 30px Caprasimo, serif'; g.fillText('Ráspame', W / 2, H / 2);
    }
    document.fonts.load('30px Caprasimo').finally(() => new ResizeObserver(cubrir).observe(capa));
    const abrir = () => { if (datos[c.id]?.r) return; guardar(c.id, { r: 1 }); navigator.vibrate?.(30); capa.classList.add('fuera'); t.classList.add('gana'); premio.inert = false; setTimeout(pintar, quieto ? 0 : 520); };
    const viruta = (x, y) => { if (quieto) return; const v = el('i', { className: 'viruta' }), s = 5 + Math.random() * 8; v.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s * .7}px;background:${Math.random() < .55 ? '#fff' : `var(--tono)`}`; capa.parentNode.append(v);
      v.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${(Math.random() - .5) * 90}px,${70 + Math.random() * 70}px) rotate(${Math.random() * 600 - 300}deg)`, opacity: 0 }], { duration: 650 + Math.random() * 450, easing: 'cubic-bezier(.3,.1,.8,.7)' }).onfinish = () => v.remove(); };
    function raspar(x, y) {
      const p = previo || { x: x - .1, y }, d = Math.hypot(x - p.x, y - p.y), pasos = Math.max(1, Math.ceil(d / 6)); g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineWidth = 36; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(x, y); g.stroke();
      for (let i = 1; i <= pasos; i++) { const a = p.x + (x - p.x) * i / pasos, b = p.y + (y - p.y) * i / pasos, r = Math.random() * 6.3; g.beginPath(); g.arc(a + Math.cos(r) * 18, b + Math.sin(r) * 18, 2 + Math.random() * 4, 0, 7); g.fill(); // borde irregular
        for (let i2 = 0; i2 < NX; i2++) for (let j = 0; j < NY; j++) if (Math.hypot((i2 + .5) * W / NX - a, (j + .5) * H / NY - b) < 19) tocadas.add(i2 * NY + j); }
      polvo += d; if (polvo > 14) { polvo = 0; viruta(x, y); } previo = { x, y }; if (tocadas.size > NX * NY * .52) { previo = null; abrir(); }
    }
    const punto = e => { const r = capa.getBoundingClientRect(); raspar((e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height); };
    let activo = false, inicio = null; // con el dedo se raspa de lado; hacia arriba o abajo, la página se desplaza
    capa.addEventListener('pointerdown', e => { if (!W) return; previo = null; if (e.pointerType === 'touch') { if (e.isPrimary) inicio = e; return; } activo = tocado = true; capa.setPointerCapture(e.pointerId); punto(e); });
    capa.addEventListener('pointermove', e => { if (inicio?.pointerId === e.pointerId && Math.abs(e.clientX - inicio.clientX) > 6) { activo = tocado = true; punto(inicio); inicio = null; } if (!activo || datos[c.id]?.r) return; const l = e.getCoalescedEvents?.() || []; (l.length ? l : [e]).forEach(q => { if (!datos[c.id]?.r) punto(q); }); });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) capa.addEventListener(n, () => { activo = false; previo = inicio = null; });
    capa.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(); setTimeout(() => a.focus(), 560); } });
  });
}
