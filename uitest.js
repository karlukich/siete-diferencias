// node uitest.js: el juego completo (armazón + juego) en el simulador de página: ganar tocando en px por todos los mundos,
// zoom arrastrando, linterna, espejo, pistas, perder por vidas y por tiempo, el castigo de Fácil, reto diario y medallas.
const load = require('../_base/harness.js');
let fails = 0; const chk = (c, m) => { if (!c) { fails++; console.log('FALLO', m) } };
const H = load(__dirname, load.preset('diferencias'));
const svg = () => H.$('board').firstChild, g = () => H.GAME.dbg();
const ev = (t, x, y, id = 1) => svg().dispatch(t, { pointerId: id, clientX: x, clientY: y });
const tapPx = (x, y) => { ev('pointerdown', x, y); ev('pointerup', x, y) };
const drag = (x0, y0, x1, y1) => { ev('pointerdown', x0, y0); ev('pointermove', (x0 + x1) / 2, (y0 + y1) / 2); ev('pointermove', x1, y1); ev('pointerup', x1, y1) };
const px = (side, x, y) => { const d = g(); return H.eval('toPx')(d.st, d.L, d.pan, side, x, y) };
const visible = ([x, y], side) => { const d = g(), [ox, oy] = d.L.views[side]; return x >= d.L.mx + ox * d.L.k && x <= d.L.mx + (ox + 160) * d.L.k && y >= d.L.my + oy * d.L.k && y <= d.L.my + (oy + 110) * d.L.k };
// encuentra la diferencia i como una jugadora: mueve el zoom hasta verla y, de noche, la linterna; luego toca quieta
function find(i, side = i % 2) {
  const d = g().st.diffs[i];
  if (g().st.pan) { const [x, y] = px(side, d.cx, d.cy), [cx, cy] = px(side, g().pan[0] + 80, g().pan[1] + 55); drag(cx, cy, cx - (x - cx), cy - (y - cy)) }
  const p = px(side, d.cx, d.cy); chk(visible(p, side), `diferencia ${i} a la vista`);
  if (g().st.night && Math.hypot(g().lamp[0] - d.cx, g().lamp[1] - d.cy) > g().LAMP_R) tapPx(...p); // primer toque: llevar la luz
  tapPx(...p);
}
function win(level, daily = false) { H.play(level, daily); g().st.diffs.forEach((_, i) => { if (!H.ended()) find(i) }); return H.ended() && H.endTitle() }

chk(g().art === H.eval('KINDS.length'), 'un dibujo por clase de objeto');
for (const l of [1, 31, 61, 91, 121, 151, 181, 211, 241, 271, 272, 273, 274, 300, 301, 350]) { const t = win(l); chk(t && !/Sin|tiempo|Casi/.test(t), `ganar nivel ${l}: ${t}`) }
chk(JSON.parse(H.store['diferencias.p.Ana.max']) === 351, 'max avanza');
chk(Object.values(JSON.parse(H.store['diferencias.p.Ana.stars'])).every(s => s === 3), 'sin fallos ni pistas: tres estrellas');
// tamaño en un móvil pequeño (375×667: tablero de unos 350×430): toques ≥ 44 px y diferencias que se ven
{ const El = H.$('board').constructor, gbr = El.prototype.getBoundingClientRect; El.prototype.getBoundingClientRect = () => ({ width: 340, height: 390, left: 0, top: 0 });
  let minR = 1e9, minObj = 1e9;
  for (const l of [1, 100, 200, 300, 400]) { H.play(l); const { st, L } = g(); st.diffs.forEach(d => { minR = Math.min(minR, 2 * d.r * L.k); minObj = Math.min(minObj, st.objs[d.i].s * L.k) }) }
  chk(minR >= 44, `círculo de toque ${minR.toFixed(1)} px`); chk(minObj >= 15, `objeto con diferencia ${minObj.toFixed(1)} px`);
  console.log(`móvil pequeño: toque mínimo ${minR.toFixed(0)} px, objeto mínimo ${minObj.toFixed(0)} px`);
  El.prototype.getBoundingClientRect = gbr }
// si el tablero cambia de tamaño después de empezar, los toques siguen cayendo en su sitio
{ H.play(21); const El = H.$('board').constructor, gbr = El.prototype.getBoundingClientRect; El.prototype.getBoundingClientRect = () => ({ width: 360, height: 470, left: 0, top: 0 });
  const d = g().st.diffs[0], k = Math.min(360 / g().L.vbw, 470 / g().L.vbh); tapPx((360 - g().L.vbw * k) / 2 + d.cx * k, (470 - g().L.vbh * k) / 2 + d.cy * k); chk(d.found && !g().misses, 'reajuste al cambiar el tablero'); El.prototype.getBoundingClientRect = gbr }
// arrastrar no es tocar: en el zoom mueve los dos dibujos y no cuesta nada
{ H.play(155); const p0 = g().pan.slice(), m = g().misses; drag(100, 100, 40, 60); chk(g().pan[0] !== p0[0] && g().misses === m, 'arrastrar mueve el zoom sin fallo') }
// de noche: tocar lejos de la luz solo la mueve; cerca, un fallo cuenta
{ H.store['diferencias.p.Ana.mode'] = '"medio"'; H.play(215); const l0 = g().lives, d = g().st, far = [5, 5];
  const empty = (x, y) => d.diffs.every(q => Math.hypot(q.cx - x, q.cy - y) > q.r);
  chk(empty(...far), 'rincón vacío'); tapPx(...px(0, ...far)); chk(g().lives === l0 && Math.hypot(g().lamp[0] - 5, g().lamp[1] - 5) < .5, 'linterna sin fallo');
  tapPx(...px(0, ...far)); chk(g().lives === l0 - 1, 'fallo a la luz quita vida') }
// espejo: la diferencia se toca en su sitio del reflejo
{ H.play(245); const d = g().st.diffs[0], [x, y] = px(1, d.cx, d.cy); chk(Math.abs(x - px(0, d.cx, d.cy)[0]) > 1 || Math.abs(d.cx - 80) < 1, 'el reflejo cambia de lado'); tapPx(x, y); chk(g().st.diffs[0].found, 'tocar en el espejo') }
// pista: señala una y gasta una (pulsar otra vez con la pista a la vista no gasta); luego tocarla
{ H.play(20); const h = g().hintsLeft; H.click('bAction'); H.click('bAction'); chk(g().hintsLeft === h - 1, 'pista gasta una'); find(0); chk(g().found === 1, 'tocar la pista')
  g().st.diffs.forEach((d, i) => { if (!d.found && !H.ended()) find(i) }); chk(H.ended() && !/Perfecto|Impecable|De diez|Bordado|Fantástico/.test(H.endTitle()), 'con pista no hay tres estrellas: ' + H.endTitle()) }
// la cruz de un fallo se pinta una vez y no vuelve al pedir pista (antes la pista repintaba la cruz guardada)
{ H.store['diferencias.p.Ana.mode'] = '"medio"'; H.play(22); const s = g().st;
  const p = [[3, 3], [157, 3], [3, 107], [157, 107], [80, 3]].find(([x, y]) => s.diffs.every(q => Math.hypot(q.cx - x, q.cy - y) > q.r));
  tapPx(...px(0, ...p)); chk(/class="miss"/.test(g().lastMarks), 'fallo pinta la cruz');
  H.click('bAction'); chk(/class="hint"/.test(g().lastMarks) && !/class="miss"/.test(g().lastMarks), 'la pista no repinta la cruz') }
// perder por vidas (Difícil: 3) tocando donde no hay nada
{ H.store['diferencias.p.Ana.mode'] = '"dificil"'; H.play(25); const s = g().st, spot = [];
  for (let x = 3; x < 157 && spot.length < 5; x += 7) for (let y = 3; y < 107 && spot.length < 5; y += 7) if (s.diffs.every(q => Math.hypot(q.cx - x, q.cy - y) > q.r + 1)) spot.push([x, y]);
  spot.slice(0, 3).forEach(p => tapPx(...px(0, ...p))); chk(/Sin vidas/.test(H.endTitle()), 'perder por vidas: ' + H.endTitle()) }
// Fácil: un fallo quita segundos, sin vidas; y se pierde por tiempo
{ H.store['diferencias.p.Ana.mode'] = '"facil"'; H.play(26); const s0 = g().secs, s = g().st;
  const p = [[3, 3], [157, 3], [3, 107], [157, 107]].find(([x, y]) => s.diffs.every(q => Math.hypot(q.cx - x, q.cy - y) > q.r));
  tapPx(...px(0, ...p)); chk(g().secs === s0 - 5 && !H.ended(), 'fallo en Fácil: −5 s');
  H.tick(400); chk(H.endTitle() === '¡Se acabó el tiempo!', 'perder por tiempo: ' + H.endTitle()) }
// el reloj se para con una ventana abierta
{ H.play(27); const s0 = g().secs; H.$('mStory').classList.add('open'); H.tick(5); chk(g().secs === s0, 'reloj parado con ventana'); H.$('mStory').classList.remove('open'); H.tick(2); chk(g().secs === s0 - 2, 'reloj sigue') }
// reto diario y medallas
{ const t = win(10, true); chk(t, 'diario'); chk(JSON.parse(H.store['diferencias.p.Ana.days']).length === 1, 'racha diaria') }
chk(JSON.parse(H.store['diferencias.p.Ana.medals']).includes('first'), 'medallas');
chk(!Object.keys(H.store).some(k => !(k.startsWith('diferencias.') || k === 'juegos.current')), 'no toca otros juegos');
console.log(`fallos: ${fails}`); process.exit(fails ? 1 : 0);
