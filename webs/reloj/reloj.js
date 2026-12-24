/* El reloj es una secuencia de fotogramas ya renderizados: la bajada decide cuál se ve.
   f/a = apaisado, f/l = vertical, p00-p11 = primeros planos de cada pieza. Los hace render/secuencia.py. */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], ES = document.documentElement.lang === 'es';
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches, tactil = matchMedia('(pointer: coarse)').matches, ahorro = navigator.connection?.saveData;
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mez = (a, b, t) => a + (b - a) * t;

const PIEZAS = ES ? [
  ['Cristal', 'Abombado y de un milímetro y medio. Una junta de goma lo sella al bisel.'],
  ['Agujas', 'Acero azulado: al calentarlo a unos 300 grados coge este color.'],
  ['Esfera', 'Blanca esmaltada, con el segundero hundido un poco para que la aguja no roce.'],
  ['Caja', 'Costado satinado y cantos pulidos. Las asas nacen de la propia caja.'],
  ['Platina', 'La base de todo. Cada pieza se atornilla o gira sobre ella.'],
  ['Barrilete', 'El tambor del muelle. Tiene 88 dientes y da una vuelta cada siete horas.'],
  ['Tren de ruedas', 'Tres ruedas de 128, 105 y 110 dientes que cambian fuerza por velocidad.'],
  ['Escape', 'El áncora para y suelta la rueda cinco veces por segundo.'],
  ['Volante', 'Con su espiral, hace de péndulo: 18.000 medias oscilaciones por hora.'],
  ['Puentes', 'Sujetan las ruedas por arriba. Las franjas se llaman Côtes de Genève.'],
  ['Rochete', 'Es la rueda que gira al dar cuerda. Un trinquete impide que vuelva atrás.'],
  ['Fondo', 'Se enrosca por detrás y lleva otro cristal para ver el mecanismo.'] ] : [
  ['Crystal', 'Domed and one and a half millimeters thick. A rubber gasket seals it to the bezel.'],
  ['Hands', 'Blued steel: it takes on this color when heated to about 300 °C.'],
  ['Dial', 'White enamel, with the seconds subdial slightly recessed so the hand does not touch it.'],
  ['Case', 'Brushed sides and polished edges. The lugs grow out of the case itself.'],
  ['Mainplate', 'The base for everything. Every part is screwed to it or turns on it.'],
  ['Barrel', 'The drum that holds the spring. It has 88 teeth and turns once every seven hours.'],
  ['Gear train', 'Three wheels with 128, 105 and 110 teeth that trade force for speed.'],
  ['Escapement', 'The pallet fork stops and releases the wheel five times per second.'],
  ['Balance wheel', 'With its hairspring, it works like a pendulum: 18,000 beats per hour.'],
  ['Bridges', 'They hold the wheels from above. The stripes are called Côtes de Genève.'],
  ['Ratchet wheel', 'The wheel that turns when you wind the watch. A click stops it from turning back.'],
  ['Case back', 'It screws in from behind and has a second crystal that shows the movement.'] ];

/* ---------- fotogramas: primero unos pocos repartidos y luego los de en medio, para poder bajar enseguida */
const lienzo = $('#lienzo'), x = lienzo.getContext('2d', { alpha: false }), TIEMPOS = await (await fetch('f/tiempos.json')).json(), juegos = {};
const reves = (i, n) => { let r = 0; for (; n; n--, i >>= 1) r = r << 1 | i & 1; return r; };
function juego(k) {
  if (juegos[k]) return juegos[k]; const t = TIEMPOS[k], j = juegos[k] = { k, t, im: Array(t.length), lista: Array(t.length).fill(false), pz: [] };
  const cola = t.map((_, i) => i).sort((a, b) => reves(a, 8) - reves(b, 8)).filter(i => !ahorro || i % 2 === 0); let fallos = 0;
  const sigue = () => { const i = cola.shift(); if (i === undefined || J !== j) { if (i !== undefined) { cola.unshift(i); j.sigue = sigue; } return; }
    const m = j.im[i] = new Image(); m.decoding = 'async'; m.onload = () => { j.lista[i] = true; if (!i) listo(); sucio = true; pide(); sigue(); }; m.onerror = () => { if (!i && ++fallos > 2) $('#carga').textContent = ES ? 'No se ha podido cargar el reloj. Recarga la página.' : 'The watch could not be loaded. Please reload the page.'; else { if (++fallos < 12) cola.push(i); setTimeout(sigue, 500); } }; m.src = `f/${k}/${String(i).padStart(3, '0')}.webp`; };
  j.arranca = () => { for (let n = 0; n < 6; n++) sigue(); }; return j; }
const listo = () => document.documentElement.classList.add('listo');
function primer(j, n) { if (!j.pz[n]) { const m = j.pz[n] = new Image(); m.onload = () => { m.ya = true; sucio = true; pide(); }; m.src = `f/${j.k}/p${String(n).padStart(2, '0')}.webp`; } return j.pz[n]; }

/* ---------- medidas y scroll */
const pasos = $$('.paso'), textos = pasos.map(p => p.querySelector('.texto')); let J = null, topes = [0], meta = 0, t = 0, W = 1, H = 1, sucio = true;
function medir() {
  W = lienzo.clientWidth; H = lienzo.clientHeight; const pr = Math.min(devicePixelRatio || 1, 2), w = Math.round(W * pr), h = Math.round(H * pr); if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
  const k = W / H < 1 ? 'l' : 'a'; if (J?.k !== k) { const nuevo = !juegos[k]; J = juego(k); if (nuevo || !J.lista.every(Boolean)) J.arranca(); }
  topes = pasos.map(p => p.offsetTop); topes[topes.length - 1] = Math.min(topes.at(-1), document.documentElement.scrollHeight - innerHeight); leer(); if (calma) t = meta; sucio = true; pide(); }
function leer() {
  const y = scrollY; let i = 0; while (i < topes.length - 2 && y >= topes[i + 1]) i++;
  meta = lim(i + (y - topes[i]) / (topes[i + 1] - topes[i]), 0, pasos.length - 1); document.documentElement.style.setProperty('--p', meta / (pasos.length - 1));
  textos.forEach((e, k) => { const v = k === pasos.length - 1 ? lim((meta - k + .14) / .12) : k ? lim(1 - (Math.abs(meta - k - .1) - .24) / .14) : lim(1 - (meta - .2) / .18); e.style.setProperty('--ver', v); e.inert = v < .05; });
  if (meta < pasos.length - 1.4) senala(null); if (meta > 3.6) PIEZAS.forEach((_, n) => primer(J, n)); pide(); }
addEventListener('scroll', leer, { passive: true }); addEventListener('resize', medir);

/* ---------- dibujo */
function busca(v) { const a = J.t; let i = 0, f = a.length - 1; while (f - i > 1) { const m = i + f >> 1; a[m] <= v ? i = m : f = m; } i = v - a[i] > a[f] - v ? f : i; for (let d = 0; d < a.length; d++) { if (J.lista[i - d]) return i - d; if (J.lista[i + d]) return i + d; } return -1; }
function cubre(m, alfa) {
  /* llena la pantalla sin deformar; al recortar se guarda el lado del reloj: la derecha en ancho, arriba en vertical */
  const w = lienzo.width, h = lienzo.height, e = Math.max(w / m.naturalWidth, h / m.naturalHeight), a = m.naturalWidth * e, b = m.naturalHeight * e; x.globalAlpha = alfa;
  x.imageSmoothingQuality = 'high'; x.drawImage(m, (w - a) * (J.k === 'a' ? .86 : .5), (h - b) * (J.k === 'a' ? .5 : .12), a, b); x.globalAlpha = 1; }
let pedido = 0, antes = 0, foco = null, sale = null, mezcla = 0, ultimo = -1;
function pide() { if (!pedido) pedido = requestAnimationFrame(pinta); }
function pinta(ms) {
  pedido = 0; const dt = Math.min(.05, (ms - antes) / 1000 || .016); antes = ms; t = calma ? meta : mez(t, meta, 1 - Math.exp(-dt * 7.5)); if (Math.abs(t - meta) < .0006) t = meta;
  const p = foco === null ? null : primer(J, foco), va = p?.ya ? 1 : 0, m0 = mezcla; mezcla = calma ? va : va > mezcla ? Math.min(1, mezcla + dt * 3.2) : Math.max(0, mezcla - dt * 3.2); if (p?.ya) sale = p;
  const i = busca(t); if (i < 0) return;
  if (i !== ultimo || sucio || mezcla !== m0) { sucio = false; ultimo = i; if (mezcla < 1) cubre(J.im[i], 1); if (mezcla > 0 && sale) cubre(sale, mezcla * mezcla * (3 - 2 * mezcla)); for (const d of [1, 2, 3]) { const s = Math.sign(meta - t) || 1; J.lista[i + d * s] && J.im[i + d * s].decode().catch(() => {}); } }
  if (t !== meta || mezcla !== va) pide(); }

/* ---------- señalar una pieza */
const lista = $('#lista'), ficha = $('#ficha'), reposo = ficha.textContent; let fijo = null;
function senala(n) { if (n === foco) return; if (n !== null && foco !== null) { mezcla = Math.min(mezcla, .25); } foco = n; ficha.textContent = n === null ? reposo : PIEZAS[n][1]; if (n === null) fijo = null; marca(); sucio = true; pide(); }
const marca = () => { document.documentElement.classList.toggle('senala', foco !== null); lista.querySelectorAll('button').forEach((b, n) => b.setAttribute('aria-pressed', String(n === foco))); };
PIEZAS.forEach((p, n) => {
  const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = p[0]; b.setAttribute('aria-pressed', 'false'); li.append(b); lista.append(li);
  b.addEventListener('pointerenter', e => e.pointerType === 'mouse' && senala(n)); b.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { const q = fijo; senala(q); fijo = q; } });
  b.addEventListener('focus', () => b.matches(':focus-visible') && senala(n)); b.addEventListener('click', () => { const q = fijo === n ? null : n; senala(q); fijo = q; }); });

/* ---------- abrir y cerrar: recorren la página a paso constante */
let viaje = 0;
function viaja(y, seg) {
  cancelAnimationFrame(viaje); if (calma) return scrollTo(0, y); const y0 = scrollY; let i0;
  const paso = ms => { i0 ??= ms; const u = lim((ms - i0) / seg / 1000); scrollTo(0, mez(y0, y, u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2)); if (u < 1) viaje = requestAnimationFrame(paso); }; viaje = requestAnimationFrame(paso); }
for (const e of ['wheel', 'touchstart', 'keydown']) addEventListener(e, () => cancelAnimationFrame(viaje), { passive: true });
$('[data-abrir]').addEventListener('click', () => viaja(topes.at(-1), 14)); $('[data-cerrar]').addEventListener('click', () => { senala(null); viaja(0, 6); });

/* botón magnético (s11) */
if (!tactil && !calma) for (const b of $$('.v-iman')) {
  b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5) * 2); b.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5) * 2); });
  b.addEventListener('pointerleave', () => { b.style.setProperty('--mx', 0); b.style.setProperty('--my', 0); }); }
medir(); document.fonts?.ready.then(medir);
