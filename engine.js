// Motor de Ojo de Lince: escenas, diferencias, toques y curva de dificultad, sin DOM (node test.js).
// Una escena es una lista de objetos { k (clase), x, y (centro), s (lado de su caja), shelf (y de la balda o null), col [h,s,l], rot, flip }
// en unidades de escena (la ventana mide VW×VH; con zoom la escena mide más y se mueve). Cada diferencia cambia un objeto en
// uno de los dos dibujos (side 0 = arriba, 1 = abajo) y tiene un círculo de toque (cx, cy, r) que vale en los dos.
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a;
  t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

const VW = 160, VH = 110, RMIN = 13, PAD = 3.5, DMIN = 9, MARGIN = 1.4;
// clases de objeto: nombre, asym = espejado se nota, round = girado no se nota (el dibujo está en game.js, mismo orden)
const KINDS = [
  ['botella'], ['tarro'], ['llave', 1], ['gafas'], ['pelota', 0, 1], ['regalo'], ['cuadro', 1], ['despertador'], ['ovillo', 0, 1], ['sombrero'],
  ['bufanda', 1], ['manzana'], ['vela'], ['dado', 0, 1], ['tijeras', 1], ['cinta', 1], ['carta'], ['móvil'], ['cartera', 1], ['patito', 1],
  ['paraguas'], ['radio', 1], ['peonza'], ['bolso'], ['taza', 1], ['tetera', 1], ['pera'], ['limón'], ['zanahoria', 1], ['pez', 1],
  ['flor'], ['seta'], ['mariposa'], ['caracol', 1], ['concha'], ['estrella'], ['cubo'], ['barco', 1], ['helado'], ['osito'],
  ['libro', 1], ['maceta'], ['zapatilla', 1], ['pájaro', 1], ['sandía'], ['uvas'], ['cangrejo'], ['pala', 1], ['queso', 1], ['cesta'],
].map(([name, asym, round]) => ({ name, asym: !!asym, round: !!round }));
const K = n => KINDS.findIndex(k => k.name === n), Ks = s => s.split(' ').map(n => { const i = K(n.replace(/_/g, ' ')); if (i < 0) throw new Error(n); return i });
// escenas: baldas (lines: x0, y, x1, en fracciones de la escena) donde los objetos se apoyan y zonas (areas: x, y, w, h)
// donde se reparten; k = qué clases caben ahí (si no, las de la escena). game.js dibuja el fondo con estas mismas medidas.
const THEMES = [
  { id: 'salon', name: 'el salón', kinds: Ks('botella tarro gafas pelota regalo despertador ovillo sombrero vela dado cinta carta móvil radio peonza bolso taza osito libro maceta paraguas'),
    lines: [[.58, .25, .95], [.58, .47, .95], [.05, .47, .36], [.38, .42, .56], [.4, .64, .56]], areas: [[.37, .04, .2, .22, Ks('cuadro despertador')], [.03, .7, .94, .28]] },
  { id: 'cocina', name: 'la cocina', kinds: Ks('botella tarro manzana taza tetera pera limón zanahoria queso sandía uvas vela carta llave tijeras cesta pez'),
    lines: [[.04, .2, .46], [.04, .4, .46], [.54, .2, .96], [.54, .4, .96], [.02, .6, .98]], areas: [[.04, .76, .92, .22, Ks('cesta pelota zapatilla cubo gafas')]] },
  { id: 'jardin', name: 'el jardín', kinds: Ks('flor seta caracol maceta pelota manzana pera cubo pala sombrero paraguas patito cesta peonza zapatilla'),
    lines: [[.62, .5, .96]], areas: [[.06, .04, .62, .18, Ks('mariposa pájaro')], [.03, .56, .94, .42]] },
  { id: 'playa', name: 'la playa', kinds: Ks('concha estrella cubo pala pelota gafas sombrero helado cangrejo botella patito zapatilla bolso'),
    lines: [], areas: [[.3, .05, .5, .14, Ks('pájaro')], [.04, .37, .92, .14, Ks('pez barco patito')], [.03, .58, .94, .4]] },
  { id: 'mercado', name: 'el mercado', kinds: Ks('manzana pera limón zanahoria pez sandía uvas queso cesta botella tarro flor tetera helado'),
    lines: [[.03, .26, .47], [.53, .26, .97], [.03, .5, .47], [.53, .5, .97], [.03, .74, .47], [.53, .74, .97]], areas: [[.03, .78, .94, .2, Ks('cesta cubo bolso')]] },
  { id: 'dormitorio', name: 'el dormitorio', kinds: Ks('osito despertador libro zapatilla gafas ovillo móvil carta regalo bolso sombrero bufanda vela cuadro peonza dado cartera radio taza'),
    lines: [[.04, .3, .4], [.74, .32, .97], [.74, .55, .97], [.3, .55, .7], [.04, .6, .26]], areas: [[.45, .05, .25, .25, Ks('cuadro despertador')], [.03, .76, .94, .22]] },
  { id: 'desvan', name: 'el desván', kinds: Ks('regalo osito libro despertador vela radio paraguas sombrero bufanda ovillo dado peonza pelota barco zapatilla cesta llave tarro botella cartera tijeras'),
    lines: [[.04, .3, .36], [.64, .3, .96], [.04, .52, .36], [.64, .52, .96], [.39, .56, .61]], areas: [[.41, .06, .18, .26, Ks('cuadro despertador')], [.03, .71, .94, .27]] },
  { id: 'picnic', name: 'el picnic', kinds: Ks('manzana pera uvas queso sandía cesta taza tetera limón zanahoria helado botella tarro sombrero gafas libro pelota flor seta caracol zapatilla'),
    lines: [], areas: [[.06, .04, .55, .16, Ks('mariposa pájaro')], [.2, .62, .6, .3, Ks('manzana pera uvas queso sandía taza tetera limón tarro botella helado cesta')], [.03, .56, .94, .42]] },
];
const HUES = [0, 18, 36, 52, 95, 140, 175, 200, 220, 255, 285, 320];
function hsl2rgb([h, s, l]) { s /= 100; l /= 100; const f = n => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) }; return [f(0), f(8), f(4)] }
const colorDist = (a, b) => { const p = hsl2rgb(a), q = hsl2rgb(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) };
const box = o => [o.x - o.s / 2, o.y - o.s / 2, o.s, o.s];
const hits = (a, b, m = 0) => a[0] < b[0] + b[2] + m && b[0] < a[0] + a[2] + m && a[1] < b[1] + b[3] + m && b[1] < a[1] + a[3] + m;
const inside = (b, RW, RH) => b[0] >= .5 && b[1] >= .5 && b[0] + b[2] <= RW - .5 && b[1] + b[3] <= RH - .5;

// la escena: muchos objetos que no se pisan (así ninguno queda escondido detrás de otro)
function makeScene(p, r) {
  const th = THEMES[p.theme], RW = p.pan ? VW * 1.5 : VW, RH = p.pan ? VH * 1.5 : VH;
  const spots = [...th.lines.map(([a, y, b]) => ({ line: 1, x: a * RW, y: y * RH, w: (b - a) * RW, wt: (b - a) * 3 })),
    ...th.areas.map(([x, y, w, h, k]) => ({ x: x * RW, y: y * RH, w: w * RW, h: h * RH, k, wt: w * h * 6 }))];
  // cada visita a la escena usa solo parte de sus clases (con alguna asimétrica para los espejados), para que no se vea igual
  const mix = th.kinds.map(k => [r(), k]).sort((a, b) => a[0] - b[0]).map(a => a[1]), some = mix.slice(0, Math.max(9, Math.ceil(mix.length * .6)));
  mix.slice(some.length).filter(k => KINDS[k].asym).slice(0, Math.max(0, 4 - some.filter(k => KINDS[k].asym).length)).forEach(k => some.push(k));
  const tot = spots.reduce((a, s) => a + s.wt, 0), objs = [];
  for (let t = 0; t < 4000 && objs.length < p.nObj; t++) {
    let q = r() * tot, sp = spots[0]; for (const s of spots) { q -= s.wt; if (q <= 0) { sp = s; break } }
    const kinds = sp.k || some, k = kinds[Math.floor(r() * kinds.length)], s = p.smin + r() * (p.smax - p.smin);
    if ((sp.line ? sp.w : Math.min(sp.w, sp.h)) < s) continue;
    const x = sp.x + s / 2 + r() * (sp.w - s), y = sp.line ? sp.y - s / 2 : sp.y + s / 2 + r() * (sp.h - s);
    const o = { k, x, y, s, sp: spots.indexOf(sp), shelf: sp.line ? sp.y : null, col: [HUES[Math.floor(r() * HUES.length)], 58 + Math.floor(r() * 18), 50 + Math.floor(r() * 12)], rot: 0, flip: r() < .5 };
    if (inside(box(o), RW, RH) && !objs.some(u => hits(box(u), box(o), MARGIN))) objs.push(o);
  }
  return { RW, RH, theme: p.theme, objs, spots };
}

// cada tipo de diferencia: cambia una copia del objeto (o devuelve null si no se puede con ese objeto)
function change(t, o, p, r) {
  const q = p.subtle, c = { ...o, col: o.col.slice() };
  if (t === 'gone') return c;
  if (t === 'color') {
    if (p.soft) { if (r() < .5) c.col[0] = (o.col[0] + (r() < .5 ? -1 : 1) * (32 + r() * 14) + 360) % 360; else c.col[2] = o.col[2] + (o.col[2] > 56 ? -16 : 16) }
    else c.col[0] = (o.col[0] + 100 + r() * 160) % 360;
    return c }
  if (t === 'size') { const f = r() < .5 ? 1.5 - .2 * q : .62 + .1 * q; c.s = o.s * f; if (o.shelf != null) c.y = o.shelf - c.s / 2; return c.s < DMIN - 1 ? null : c }
  if (t === 'flip') return KINDS[o.k].asym ? (c.flip = !o.flip, c) : null;
  if (t === 'rot') return KINDS[o.k].round ? null : (c.rot = r() < .5 ? 90 : -90, c); // 180° no se nota en lo simétrico
  if (t === 'move') { const d = o.s * (1.1 - .45 * q) + r() * 3, a = o.shelf != null ? (r() < .5 ? 0 : Math.PI) : r() * 6.28; c.x = o.x + Math.cos(a) * d; c.y = o.y + Math.sin(a) * d; return c }
  if (t === 'add') { c.deco = 1 + Math.floor(r() * 3); c.ds = Math.max(5, o.s * (.5 - .1 * q)); return c } // lado del detalle, ≥ 5 unidades
  return null;
}
const DTYPES = ['gone', 'color', 'size', 'flip', 'rot', 'move', 'add'];
// lo movido o agrandado sigue en su balda (sin pasarse del borde) o en su zona
const onSpot = (sp, c) => c.x - c.s / 2 >= sp.x - .5 && c.x + c.s / 2 <= sp.x + sp.w + .5 && (sp.line || c.y - c.s / 2 >= sp.y - .5 && c.y + c.s / 2 <= sp.y + sp.h + .5);
function makeDiffs(sc, p, r) {
  const diffs = [], used = new Set(), ok = DTYPES.filter(t => p.types.includes(t));
  const order = [...p.must]; // las reglas del mundo salen sí o sí
  while (order.length < p.n) order.push(ok[Math.floor(r() * ok.length)]);
  for (let j = 0; j < order.length; j++) {
    let t = order[j], done = false;
    for (let tries = 0; tries < 60 && !done; tries++) {
      if (tries === 30 && j >= p.must.length) t = ok[Math.floor(r() * ok.length)];
      const i = Math.floor(r() * sc.objs.length), o = sc.objs[i];
      if (used.has(i) || o.s < DMIN) continue;
      const c = change(t, o, p, r); if (!c) continue;
      if (t === 'color' && colorDist(o.col, c.col) < (p.soft ? 55 : 110)) continue;
      const bc = box(c);
      if ((t === 'size' || t === 'move') && (!inside(bc, sc.RW, sc.RH) || !onSpot(sc.spots[o.sp], c) || sc.objs.some((u, k) => k !== i && hits(box(u), bc, .6)))) continue;
      // círculo de toque: cubre el objeto antes y después, con holgura
      const bo = box(o), x0 = Math.min(bo[0], bc[0]), y0 = Math.min(bo[1], bc[1]), x1 = Math.max(bo[0] + bo[2], bc[0] + bc[2]), y1 = Math.max(bo[1] + bo[3], bc[1] + bc[3]);
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rr = Math.max(RMIN, Math.hypot(x1 - x0, y1 - y0) / 2 + PAD);
      if (diffs.some(d => Math.hypot(d.cx - cx, d.cy - cy) < d.r + rr + 1)) continue;
      used.add(i); done = true;
      diffs.push({ t, i, side: r() < .5 ? 0 : 1, to: c, cx, cy, r: rr, soft: t === 'color' && p.soft, blink: false });
    }
    if (!done) return null;
  }
  // parpadeo: algunas faltas no faltan del todo, el objeto aparece y desaparece
  diffs.filter(d => d.t === 'gone').slice(0, p.blink).forEach(d => d.blink = true);
  return diffs;
}
// lo que se dibuja en un lado: los objetos con las diferencias de ese lado aplicadas
function render(st, side) {
  const out = [];
  st.objs.forEach((o, i) => { const d = st.byObj[i];
    if (!d || d.side !== side) return out.push(o);
    if (d.t === 'gone') return d.blink ? out.push({ ...o, blink: true }) : null;
    out.push(d.to) });
  return out;
}
// toque en (x, y) del dibujo side (unidades de escena, ya con el desplazamiento del zoom): índice de la diferencia
// encontrada, -2 si cae en una ya encontrada (no cuenta como fallo) o -1 si es un fallo
function locate(st, side, x, y) { return side === 1 && st.mirror ? [st.RW - x, y] : [x, y] }
function hitAt(st, side, x, y) {
  [x, y] = locate(st, side, x, y); let best = -1, bd = 1e9, old = false;
  st.diffs.forEach((d, i) => { const g = Math.hypot(d.cx - x, d.cy - y); if (g > d.r) return; if (d.found) old = true; else if (g < bd) { bd = g; best = i } });
  return best >= 0 ? best : old ? -2 : -1;
}
// colocación de los dos dibujos en un tablero de bw×bh px: uno encima de otro o uno al lado de otro, lo que los deje más grandes.
// Devuelve el viewBox (vbw×vbh), dónde va cada ventana (ox, oy) y los px por unidad (k) con su margen (mx, my)
const GAP = 5;
function layout(bw, bh) {
  const opts = [[VW, 2 * VH + GAP, [[0, 0], [0, VH + GAP]]], [2 * VW + GAP, VH, [[0, 0], [VW + GAP, 0]]]].map(([vbw, vbh, views]) => ({ vbw, vbh, views, k: Math.min(bw / vbw, bh / vbh) }));
  const L = opts[0].k >= opts[1].k * .9 ? opts[0] : opts[1]; // en vertical, uno encima de otro
  return { ...L, mx: (bw - L.vbw * L.k) / 2, my: (bh - L.vbh * L.k) / 2 };
}
// px del tablero (desde su esquina) → { side, x, y } en unidades de escena (con el desplazamiento del zoom), o null fuera de los dibujos
function pick(L, pan, px, py) {
  const ux = (px - L.mx) / L.k, uy = (py - L.my) / L.k, side = L.views.findIndex(([ox, oy]) => ux >= ox && ux <= ox + VW && uy >= oy && uy <= oy + VH);
  return side < 0 ? null : { side, x: ux - L.views[side][0] + pan[0], y: uy - L.views[side][1] + pan[1] };
}
// y al revés: dónde se ve en px el punto (x, y) de la escena en el dibujo side (para las pruebas y la pista)
function toPx(st, L, pan, side, x, y) { if (side === 1 && st.mirror) x = st.RW - x; return [L.mx + (L.views[side][0] + x - pan[0]) * L.k, L.my + (L.views[side][1] + y - pan[1]) * L.k] }
const tap = (st, side, x, y) => { const i = hitAt(st, side, x, y); if (i >= 0) st.diffs[i].found = true; return i };
const won = st => st.diffs.every(d => d.found);

// Curva de dificultad: el mundo decide qué reglas hay; el modo desplaza la dificultad y fija ayudas y castigos.
const WORLD_LEN = 30;
const MECH_AT = { flip: 1, move: 2, soft: 3, blink: 4, pan: 5, more: 6, night: 7, mirror: 8, final: 9 };
const MODE_TUNE = { facil: { off: 0, hints: 3, lives: 0, pen: 5, per: 30 }, medio: { off: 20, hints: 2, lives: 5, pen: 0, per: 22 }, dificil: { off: 45, hints: 1, lives: 3, pen: 0, per: 16 } };
function levelSpec(l, mode = 'facil') {
  const M = MODE_TUNE[mode] || MODE_TUNE.facil, w = Math.min(10, Math.floor((l - 1) / WORLD_LEN)), boss = (l - 1) % WORLD_LEN === WORLD_LEN - 1, d = l + M.off, has = m => w >= MECH_AT[m];
  const view = w === 5 ? 'pan' : w === 7 ? 'night' : w === 8 ? 'mirror' : w >= 9 ? ['', 'pan', 'night', 'mirror'][l % 4] : '';
  const types = ['gone', 'color', 'size', ...(has('flip') ? ['flip', 'rot'] : []), ...(has('move') ? ['move', 'add'] : [])];
  const must = w === 1 ? ['flip', 'flip'] : w === 2 ? ['move', 'add'] : w === 3 ? ['color', 'color'] : w === 4 ? ['gone', 'gone'] : [];
  const n = Math.min(10, 5 + (d >= 100) + (d >= 220) + (has('more') ? 2 : 0) + (boss ? 1 : 0)), pan = view === 'pan';
  const smin = Math.max(8.5, 13 - d / 50);
  return { w, boss, d, view, pan, night: view === 'night', mirror: view === 'mirror', types, must, n, theme: (l - 1 + w) % THEMES.length,
    nObj: Math.round((Math.min(16 + Math.floor(d / 8), 40) + (boss ? 5 : 0) + (has('more') ? 4 : 0)) * (pan ? 1.9 : 1)), smin, smax: smin + 6,
    subtle: Math.min(1, d / 300), soft: has('soft'), blink: has('blink') ? (w === 4 ? 2 : 1) : 0,
    hints: M.hints, lives: M.lives, pen: M.pen, sec: Math.round(15 + n * M.per * (1 + (pan || view === 'night' ? .35 : 0) + (d > 200 ? .15 : 0))) };
}
// reto diario (semilla AAAAMMDD): cada día una escena distinta, en orden
const dayNum = s => Math.round(Date.UTC(Math.floor(s / 10000), Math.floor(s / 100) % 100 - 1, s % 100) / 864e5);
function makeLevel(l, mode, seed, daily) {
  let p = levelSpec(l, mode);
  if (daily) p = { ...p, theme: dayNum(seed) % THEMES.length };
  for (let t = 0; ; t++) {
    // si no sale, se relaja: una diferencia menos (nunca menos de 5) y sin obligatorias
    if (t && t % 25 === 0) p = { ...p, n: Math.max(5, p.n - 1), must: t >= 50 ? [] : p.must.slice(0, 1), smin: Math.max(8.5, p.smin - .5) };
    if (t > 400) throw new Error('nivel imposible ' + l); // no pasa: test.js recorre todos los niveles
    const r = rng(seed * 31 + t * 7919), sc = makeScene(p, r), diffs = sc.objs.length >= p.n * 2 && makeDiffs(sc, p, r);
    if (!diffs) continue;
    const byObj = {}; diffs.forEach(d => byObj[d.i] = d);
    return { ...sc, diffs, byObj, spec: p, mirror: p.mirror, night: p.night, pan: p.pan, seconds: p.sec };
  }
}
if (typeof module !== 'undefined') module.exports = { dayNum, rng, KINDS, THEMES, VW, VH, RMIN, DMIN, box, hits, inside, colorDist, makeScene, makeDiffs, render, locate, hitAt, tap, layout, pick, toPx, GAP, won, levelSpec, makeLevel, WORLD_LEN, MECH_AT, MODE_TUNE };
