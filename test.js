// node test.js: cada nivel muestreado es justo y ganable con las mismas funciones de toque que usa la interfaz
const E = require('./engine.js');
let fails = 0, worst = 0, worstAt = '', checked = 0; const bad = m => { fails++; if (fails < 25) console.log('FALLO', m) };
const PX = E.layout(340, 390).k; // px por unidad en un móvil de 375×667 (tablero de unos 340×390 px, dibujos uno encima de otro)
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function check(st, tag) {
  checked++;
  const n = st.diffs.length, { RW, RH } = st;
  if (n < 5 || n > 10) bad(`${tag}: ${n} diferencias`);
  if (st.objs.length < Math.min(st.spec.nObj * .55, 3 * n)) bad(`${tag}: pocos objetos ${st.objs.length}/${st.spec.nObj}`);
  // en cada lado los objetos no se pisan (nada escondido) y caben en la escena
  for (const side of [0, 1]) { const o = E.render(st, side);
    o.forEach((a, i) => { if (!E.inside(E.box(a), RW, RH)) bad(`${tag}: objeto fuera`); o.forEach((b, j) => { if (j > i && E.hits(E.box(a), E.box(b))) bad(`${tag}: objetos que se pisan`) }) }) }
  // los dos dibujos difieren exactamente en las diferencias, cada una dentro de su círculo
  st.objs.forEach((o, i) => { const d = st.byObj[i], a = E.render(st, 0).includes(o), b = E.render(st, 1).includes(o);
    if (!d && !(a && b)) bad(`${tag}: cambio sin diferencia`);
    if (d) { if (a && b) bad(`${tag}: diferencia ${d.t} que no cambia nada`);
      const c = d.to, far = p => Math.hypot(p.x - d.cx, p.y - d.cy) + p.s * .5 > d.r + 1;
      if (far(o) || far(c)) bad(`${tag}: ${d.t} fuera de su círculo`) } });
  st.diffs.forEach((d, i) => {
    const o = st.objs[d.i];
    if (2 * d.r * PX < 44 || d.r < E.RMIN) bad(`${tag}: círculo de toque pequeño`);
    if (o.s < E.DMIN) bad(`${tag}: diferencia en objeto diminuto`);
    st.diffs.forEach((e, j) => { if (j > i && Math.hypot(d.cx - e.cx, d.cy - e.cy) < d.r + e.r) bad(`${tag}: círculos que se pisan`) });
    if (d.t === 'color' && E.colorDist(o.col, d.to.col) < (d.soft ? 55 : 110)) bad(`${tag}: color casi igual`);
    if (d.t === 'size' && Math.abs(d.to.s - o.s) < 2) bad(`${tag}: tamaño casi igual`);
    if (d.t === 'move' && Math.hypot(d.to.x - o.x, d.to.y - o.y) < 5) bad(`${tag}: movido muy poco`);
    if (d.t === 'add' && d.to.ds < 5) bad(`${tag}: detalle diminuto`);
    if (d.t === 'flip' && !E.KINDS[o.k].asym) bad(`${tag}: espejo en algo simétrico`);
    if (d.t === 'rot' && (E.KINDS[o.k].round || Math.abs(d.to.rot) !== 90)) bad(`${tag}: giro que no se nota`);
    if (d.blink && d.t !== 'gone') bad(`${tag}: parpadeo raro`);
  });
  // el bot: toca el centro de cada diferencia en su dibujo (o en el otro), con hitAt/tap como la interfaz
  const s = { ...st, diffs: st.diffs.map(d => ({ ...d })) };
  if (E.tap(s, 0, -50, -50) !== -1) bad(`${tag}: toque fuera cuenta`);
  s.diffs.forEach((d, i) => { const side = i % 2, x = side === 1 && s.mirror ? s.RW - d.cx : d.cx;
    if (E.tap(s, side, x, d.cy) !== i) bad(`${tag}: no encuentra la diferencia ${i}`);
    if (E.tap(s, side, x, d.cy) !== -2) bad(`${tag}: repetir cuenta`) });
  if (!E.won(s)) bad(`${tag}: el bot no gana`);
}
for (const mode of ['facil', 'medio', 'dificil'])
  for (const l of [...Array.from({ length: 70 }, (_, i) => 1 + i * 5), 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 301, 450, 777]) {
    const t = Date.now(), st = E.makeLevel(l, mode, l * 7919), ms = Date.now() - t;
    if (ms > worst) { worst = ms; worstAt = `${mode} nivel ${l}` }
    check(st, `${mode} ${l}`);
  }
// reto diario: la semilla cambia cada día (AAAAMMDD)
for (let k = 0; k < 300; k++) { const day = 20260101 + Math.floor(k / 28) * 100 + k % 28, st = E.makeLevel(140, 'medio', day, true); check(st, `diario ${day}`) }
// el diario cambia de escena cada día (también al cambiar de mes) y cada escena tiene su fondo en game.js
{ const th = [20261229, 20261230, 20261231, 20270101, 20270102, 20270103, 20270104, 20270105].map(d => E.makeLevel(140, 'medio', d, true).theme); if (new Set(th).size !== E.THEMES.length) bad('diario repite escena: ' + th) }
{ const src = require('fs').readFileSync(__dirname + '/game.js', 'utf8'); E.THEMES.filter(t => t.id !== 'dormitorio').forEach(t => { if (!src.includes(`case '${t.id}'`)) bad('escena sin fondo ' + t.id) }) }
// en ninguna escena se repite la escena del nivel anterior
for (const m of ['facil', 'medio', 'dificil']) for (let l = 2; l <= 330; l++) if (E.levelSpec(l, m).theme === E.levelSpec(l - 1, m).theme) bad(`misma escena seguida ${m} ${l}`)
// la regla de cada mundo existe de verdad en sus niveles
const L = (l, m = 'facil') => E.makeLevel(l, m, l * 7919), ts = st => st.diffs.map(d => d.t);
for (let l = 1; l <= 30; l++) if (ts(L(l)).some(t => !['gone', 'color', 'size'].includes(t))) bad('mundo 1 solo básico');
for (let l = 31; l <= 60; l++) if (!ts(L(l)).includes('flip')) bad('mundo 2 sin espejados ' + l);
for (let l = 61; l <= 90; l++) if (!ts(L(l)).includes('move') || !ts(L(l)).includes('add')) bad('mundo 3 sin movidos/añadidos ' + l);
for (let l = 91; l <= 120; l++) if (!L(l).diffs.some(d => d.soft)) bad('mundo 4 sin color sutil ' + l);
for (let l = 121; l <= 150; l++) if (!L(l).diffs.some(d => d.blink)) bad('mundo 5 sin parpadeo ' + l);
for (let l = 151; l <= 180; l++) { const s = L(l); if (!s.pan || s.RW <= E.VW || s.RH <= E.VH) bad('mundo 6 sin zoom ' + l) }
if (L(185).diffs.length < L(175).diffs.length + 1) bad('mundo 7 sin más diferencias');
for (let l = 211; l <= 240; l++) if (!L(l).night) bad('mundo 8 sin linterna ' + l);
for (let l = 241; l <= 270; l++) if (!L(l).mirror) bad('mundo 9 sin espejo ' + l);
{ const v = new Set(); for (let l = 271; l <= 300; l++) v.add(L(l).spec.view); if (v.size < 4) bad('mundo 10 no mezcla') }
// espejo: el mismo toque en el dibujo de abajo cae al otro lado
{ const s = L(245), d = s.diffs[0]; if (E.hitAt(s, 1, s.RW - d.cx, d.cy) !== 0 || (Math.abs(s.RW - 2 * d.cx) > 2 * d.r && E.hitAt(s, 1, d.cx, d.cy) === 0)) bad('espejo') }
// la escena se carga más al avanzar y los modos cambian la dificultad
const avg = (a, b, m) => { let t = 0; for (let l = a; l <= b; l += 3) t += L(l, m).objs.length; return t / Math.ceil((b - a + 1) / 3) };
if (avg(271, 300) <= avg(1, 30) * 1.3) bad('no se carga más');
{ const f = E.levelSpec(50, 'facil'), d = E.levelSpec(50, 'dificil'); if (!(f.sec > d.sec && f.hints > d.hints && !f.lives && d.lives === 3 && f.pen > 0)) bad('modos') }
// colocación en px: se toca lo que se ve
{ const Lh = E.layout(360, 520), Lw = E.layout(800, 400), s = L(20);
  if (Lh.views[1][1] <= 0 || Lw.views[1][0] <= 0) bad('uno encima de otro en vertical, al lado en horizontal');
  for (const Lx of [Lh, Lw]) s.diffs.forEach(d => [0, 1].forEach(side => { const [px, py] = E.toPx(s, Lx, [0, 0], side, d.cx, d.cy), p = E.pick(Lx, [0, 0], px, py);
    if (!p || p.side !== side || Math.abs(p.x - d.cx) > .01) bad('px ida y vuelta') })) }
// todos los niveles de la historia en los tres modos: generación rápida
for (const mode of ['facil', 'medio', 'dificil']) for (let l = 1; l <= 330; l++) { const t = Date.now(); E.makeLevel(l, mode, l * 7919); const ms = Date.now() - t; if (ms > worst) { worst = ms; worstAt = `${mode} nivel ${l}` } }
if (worst >= 300) bad('generación lenta');
for (let w = 0; w < 11; w++) { const p = E.levelSpec(w * 30 + 1), s = L(w * 30 + 1); console.log(`mundo ${w + 1}: ${p.n} diferencias (${ts(s).join(', ')}), ${s.objs.length} objetos, ${p.view || 'normal'}, ${p.sec}s`) }
console.log(`niveles comprobados: ${checked} · fallos: ${fails} · generación más lenta: ${worst}ms (${worstAt})`);
process.exit(fails ? 1 : 0);
