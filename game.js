// Ojo de Lince: los dos dibujos, toques, marcas, linterna, zoom y reloj. Las reglas están en engine.js; el armazón (shell.js) pone el resto.
const GAME = (() => {
let st, svgEl, L, pan = [0, 0], lamp = [0, 0], drag = null, found = 0, misses = 0, hintsLeft = 0, hintsUsed = 0, lives = 0, secs = 0, timer = 0, hinted = -1, missAt = null;
let panEls = [], lampEls = [], markEls = [], ring = ['#FF3D7F', '#FFD43B'];
const n1 = v => Math.round(v * 10) / 10;

// ---------- dibujos de los objetos: caja de 24×24, el color principal es --c (mismo orden que KINDS en engine.js) ----------
const FL = 'style="fill:#FFB02E"';
const ART = [
  '<path d="M10 3.5h4v4l2 2.5v10.5a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V10l2-2.5z"/><rect class="w" x="8" y="12" width="8" height="5"/><rect class="h" x="9.8" y="2" width="4.4" height="2.2" rx=".5"/>', // botella
  '<rect class="wd" x="6" y="3" width="12" height="4.2" rx="1"/><rect x="5" y="7" width="14" height="14.5" rx="3"/><rect class="w" x="7.5" y="11" width="9" height="5" rx="1"/>', // tarro
  '<path d="M11 10.7h10.5v2.6h-1.8v3h-2.4v-3h-1.5v2.3h-2.4v-2.3H11z"/><circle cx="7" cy="12" r="4.8"/><circle class="w" cx="6.4" cy="12" r="1.8"/>', // llave
  '<path class="k b" d="M11.3 12.6q.7-1.5 1.4 0M2.8 12.2L1.4 8.4M21.2 12.2l1.4-3.8"/><circle cx="7" cy="13" r="4.4"/><circle cx="17" cy="13" r="4.4"/><circle class="w" cx="7" cy="13" r="2.8"/><circle class="w" cx="17" cy="13" r="2.8"/>', // gafas
  '<circle cx="12" cy="12" r="9"/><path class="w" d="M4.1 7.6h15.8a9 9 0 0 1 1.1 4.4H3a9 9 0 0 1 1.1-4.4z"/><path class="k b" d="M12 3v18"/>', // pelota
  '<rect x="3.5" y="9.5" width="17" height="11.5" rx="1"/><rect x="2.5" y="7" width="19" height="4" rx="1"/><rect class="w" x="10.6" y="7" width="2.8" height="14"/><path class="w" d="M12 7C9 2.5 5 4 7.5 7zM12 7c3-4.5 7-3 4.5 0z"/>', // regalo
  '<rect class="wd" x="3" y="3" width="18" height="18" rx="1"/><rect class="w" x="6" y="6" width="12" height="12"/><path d="M6 18l4-6.5 3 4 2-2.5 3 5z"/><circle cx="14.5" cy="9.3" r="1.6"/>', // marco
  '<circle cx="5.8" cy="5.6" r="2.8"/><circle cx="18.2" cy="5.6" r="2.8"/><path class="k b" d="M7 20l-1.5 2.2M17 20l1.5 2.2"/><circle cx="12" cy="13" r="8.2"/><circle class="w" cx="12" cy="13" r="5.8"/><path class="k b" d="M12 9.3V13l2.6 1.6"/>', // despertador
  '<circle cx="12" cy="12" r="8.5"/><path class="k" d="M5.2 7.5q7 2 11.5 10.8M4 13.2q8-1 12.8-8.2M8 4.4q4 6 3 15.8M14 20.4q2.2-3.4 6.2-5"/><path class="k b" d="M19.6 16.3q3 2.2 1.4 5.7"/>', // ovillo
  '<ellipse cx="12" cy="17" rx="10.5" ry="3.6"/><path d="M6.5 16.6V9.2q0-3.2 5.5-3.2t5.5 3.2v7.4z"/><rect class="h" x="6.5" y="12.8" width="11" height="2.3"/>', // sombrero
  '<path d="M4 3.5h15.5v5.2H10V20H4z"/><path class="k" d="M4 6.1h15.5M4 14h6M7 3.5v5.2"/><path class="k b" d="M5 20v2.6M7 20v2.6M9 20v2.6"/>', // bufanda
  '<path class="k b" d="M12 7.2q0-3 1.6-4.2"/><path class="g" d="M13 5.2q3-3 5.6-1-2.6 2.6-5.6 1z"/><path d="M12 7.2c-3-2-8-1-8 5 0 5 3.5 9 6 9 1 0 1.3-.6 2-.6s1 .6 2 .6c2.5 0 6-4 6-9 0-6-5-7-8-5z"/><ellipse class="w n" cx="8" cy="11" rx="1.1" ry="1.8"/>', // manzana
  '<ellipse class="wd" cx="12" cy="21.3" rx="6.5" ry="1.7"/><rect x="8" y="8.5" width="8" height="12.5" rx="1"/><path class="k" d="M10.2 10.5v5.5"/><path class="k b" d="M12 8.5V6.4"/><path ' + FL + ' d="M12 1.6q2.6 2.6 0 5q-2.6-2.4 0-5z"/>', // vela
  '<rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><g class="h"><circle cx="8" cy="8" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="16" cy="16" r="1.7"/><circle cx="16" cy="8" r="1.7"/><circle cx="8" cy="16" r="1.7"/></g>', // dado
  '<path class="w" d="M8.5 9.6L22 5.8 11 13z"/><path class="w" d="M8.5 14.4L22 18.2 11 11z"/><circle cx="5.6" cy="7.6" r="3.4"/><circle cx="5.6" cy="16.4" r="3.4"/><circle class="w" cx="5.6" cy="7.6" r="1.5"/><circle class="w" cx="5.6" cy="16.4" r="1.5"/><circle class="h" cx="11" cy="12" r=".9"/>', // tijeras
  '<path d="M17.5 16.8l4.5 4.2h-7.5z"/><circle cx="12" cy="12" r="8.5"/><circle class="w" cx="12" cy="12" r="4"/><path class="k" d="M12 5.2a6.8 6.8 0 0 1 6.6 5.2"/>', // cinta
  '<rect x="2.5" y="6" width="19" height="13" rx="1"/><path class="k" d="M3 6.6l9 7 9-7M3 18.4l6.5-5.4M21 18.4l-6.5-5.4"/>', // carta
  '<rect x="6.5" y="2.5" width="11" height="19" rx="2.2"/><rect class="w" x="8" y="5" width="8" height="12.5" rx=".6"/><circle class="h" cx="12" cy="19.5" r=".9"/>', // móvil
  '<rect x="2.5" y="6.5" width="19" height="13" rx="2"/><path class="k b" d="M2.5 10.2h19"/><rect class="wd" x="14" y="11.6" width="7.5" height="5" rx="1.5"/><circle class="h" cx="16.4" cy="14.1" r="1"/>', // cartera
  '<ellipse cx="11" cy="15.2" rx="8.5" ry="5.4"/><circle cx="15.3" cy="8" r="4.3"/><path style="fill:#F08A24" d="M19.1 7.4l3.6 1.1-3.4 1.5z"/><circle class="h" cx="16.4" cy="7" r=".9"/><path class="k" d="M6 14.4q3 3 7 0"/>', // patito
  '<path class="k b" d="M12 12v8a2 2 0 0 1-4 0"/><path d="M2 12a10 9 0 0 1 20 0q-1.7-1.5-3.3 0q-1.7-1.5-3.3 0q-1.7-1.5-3.4 0q-1.7-1.5-3.3 0q-1.7-1.5-3.3 0q-1.7-1.5-3.4 0z"/><path class="k" d="M12 3.4q-3 3-3.4 8.4M12 3.4q3 3 3.4 8.4"/>', // paraguas
  '<path class="k b" d="M5.5 8.2L16 3"/><rect x="2.5" y="8" width="19" height="13" rx="2"/><circle class="w" cx="8" cy="14.5" r="3.9"/><circle class="h" cx="8" cy="14.5" r="1.3"/><rect class="w" x="13.5" y="10.8" width="5.5" height="3"/><circle class="h" cx="16.2" cy="17.6" r="1.3"/>', // radio
  '<rect class="wd" x="10.7" y="2.5" width="2.6" height="6" rx=".8"/><path d="M3 10.5q9-4.5 18 0L12 21.5z"/><path class="k" d="M5 12.3q7-2.6 14 0M8 15.8q4-1.4 8 0"/>', // peonza
  '<path class="k b" d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><path d="M3.5 10h17l-1.6 11.2H5.1z"/><rect class="wd" x="10.4" y="12.6" width="3.2" height="2.2" rx=".5"/>', // bolso
  '<path d="M5 8h11v9a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"/><path class="k b" d="M16 10.5h2a2.5 2.5 0 0 1 0 5h-2"/><path class="k" d="M7 11h7"/><path class="k b" d="M9 5.5q1-1.5 0-3M12.5 5.5q1-1.5 0-3"/>', // taza
  '<path d="M5.5 14.5L1.5 9.5l1.6-.6 4 3.6z"/><path class="k b" d="M18.5 11q3.5 0 3.5 4t-3.5 3.5"/><ellipse cx="12" cy="15.5" rx="7" ry="6"/><path d="M8 10q4-3.5 8 0z"/><rect class="h" x="10.6" y="6" width="2.8" height="2.4" rx="1"/><path class="k" d="M7 15h10"/>', // tetera
  '<path class="k b" d="M12 6q.5-2.5 2-3.5"/><path d="M12 5.5c-2 0-2.5 3-3 5-1 2-4 3.5-4 7a7 7 0 0 0 14 0c0-3.5-3-5-4-7-.5-2-1-5-3-5z"/><path class="g" d="M13 5q3-2.5 5 0-2.5 1.5-5 0z"/><ellipse class="w n" cx="9" cy="15" rx="1" ry="2" opacity=".55"/>', // pera
  '<path d="M21 11l2.5 1-2.5 1zM3 11L.5 12 3 13z"/><ellipse cx="12" cy="12" rx="9.2" ry="6.5"/><ellipse class="w n" cx="9" cy="9.6" rx="2.6" ry="1" opacity=".6"/>', // limón
  '<path d="M3 21.5Q5 15 15 7.5l2.5 2.5Q10 20 3 21.5z"/><path class="g" d="M15.5 8q0-5 2-6 1 3-.5 5.5 3-2 5.5-1-2 3-5.5 3.5z"/><path class="k" d="M8 16l1.5 1M11 12.5l1.5 1"/>', // zanahoria
  '<path d="M15 12l7-5.5v11z"/><path d="M2 12q6.5-8 14 0-7.5 8-14 0z"/><circle class="h" cx="6.5" cy="11" r="1"/><path class="k" d="M10 8.5q1.8 3.5 0 7"/>', // pez
  '<path class="gs" d="M12 12v10"/><path class="g" d="M12 18.5q4-4.5 6.5-2.5-3 3.5-6.5 2.5z"/><circle cx="12" cy="4.6" r="3.3"/><circle cx="15.8" cy="7.4" r="3.3"/><circle cx="14.4" cy="11.8" r="3.3"/><circle cx="9.6" cy="11.8" r="3.3"/><circle cx="8.2" cy="7.4" r="3.3"/><circle class="y" cx="12" cy="8.6" r="2.4"/>', // flor
  '<path class="w" d="M9 12.5h6l1 9H8z"/><path d="M1.5 13a10.5 9.5 0 0 1 21 0z"/><circle class="w" cx="7.5" cy="9" r="1.6"/><circle class="w" cx="14" cy="6.6" r="1.9"/><circle class="w" cx="17.6" cy="10.6" r="1.2"/>', // seta
  '<path d="M12 12C8 3 2 4 3 8.5S9 13 12 12zM12 12c4-9 10-8 9-3.5S15 13 12 12zM12 12c-3 1-7 3-6 6s5 0 6-6zM12 12c3 1 7 3 6 6s-5 0-6-6z"/><circle class="w" cx="6.5" cy="8" r="1.3"/><circle class="w" cx="17.5" cy="8" r="1.3"/><path class="h" d="M11.2 7.5h1.6v10h-1.6z"/><path class="k b" d="M12 7.5L10 4M12 7.5l2-3.5"/>', // mariposa
  '<path class="wd" d="M2 20.5h16q4 0 4-4.5l-1.6-.5q-.4 2.5-3 2.5H3z"/><circle cx="10.5" cy="12.5" r="7"/><path class="k" d="M10.5 12.5a2 2 0 1 1 2 2 4 4 0 1 1-4-4"/><path class="k b" d="M19.8 15.5l-.6-4.5M21.2 15.5l1.3-4.3"/>', // caracol
  '<path d="M9.5 20.5h5l-1 2.5h-3z"/><path d="M12 21L3 9a10 10 0 0 1 18 0z"/><path class="k" d="M12 21L6.5 5.5M12 21V4M12 21l5.5-15.5M12 21L3.6 9.6M12 21l8.4-11.4"/>', // concha
  '<path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z"/><circle class="h" cx="10" cy="10.5" r=".9"/><circle class="h" cx="14" cy="10.5" r=".9"/><path class="k b" d="M10.5 13q1.5 1.2 3 0"/>', // estrella
  '<path class="k b" d="M5 8q7-8 14 0"/><path d="M4.5 8h15l-2 13.5h-11z"/><path class="k" d="M5.5 12h13"/><rect class="w" x="9" y="14" width="6" height="4" rx="1"/>', // cubo
  '<path class="k b" d="M11 15V2"/><path class="w" d="M11.6 3v11h8.5z"/><path class="w" d="M10.4 6.5V14H5z"/><path d="M1.5 15h21l-3.5 6.5H5z"/><path class="k" d="M4 18h16"/>', // barco
  '<path class="wd" d="M7 11.5h10L12 23z"/><path class="k b" d="M8.6 13.5l5.6 6M15.4 13.5l-5.6 6"/><circle cx="12" cy="8" r="5.2"/><path d="M7 9.5q0 3 1.5 2.5t1.5 0 2 0 2 0 2.5 0 1.5-2.5z"/><circle class="w n" cx="10" cy="6.3" r="1.1"/>', // helado
  '<circle cx="6" cy="4.8" r="2.7"/><circle cx="18" cy="4.8" r="2.7"/><ellipse cx="12" cy="19" rx="6.2" ry="4.6"/><circle cx="12" cy="10" r="6.5"/><ellipse class="w" cx="12" cy="12.2" rx="2.7" ry="2.1"/><circle class="h" cx="12" cy="11.5" r=".9"/><circle class="h" cx="9.4" cy="8.6" r=".9"/><circle class="h" cx="14.6" cy="8.6" r=".9"/>', // osito
  '<path class="w" d="M17.5 4h2.2v16h-2.2z"/><path d="M5 3h13v18H5z"/><path class="h" d="M5 3h2.4v18H5z"/><rect class="w" x="9.6" y="7" width="6" height="3.2" rx=".5"/>', // libro
  '<path class="g" d="M12 12.5Q5 11 4 4q6 1 8 8.5zM12 12.5q7-1.5 8-8.5-6 1-8 8.5zM12 12.5q-2-6 0-11 2 5 0 11z"/><path d="M6 14h12l-1.6 8H7.6z"/><rect x="5" y="12.3" width="14" height="2.8" rx=".8"/>', // maceta
  '<path d="M2 19v-6q0-2 2-2 3 0 5-3h2q1 4 6 5 5 1 5 4v2z"/><path class="w" d="M2 19h20v2.5H2z"/><path class="k" d="M9.4 9.6l1.6 2M11.4 9.2l1.8 2"/>', // zapatilla
  '<path d="M4 12.5L.5 9.5l.6 5z"/><ellipse cx="10.5" cy="14" rx="8" ry="5.6"/><circle cx="16.5" cy="9" r="4.2"/><path class="or" d="M20.4 8.3l3.1 1.1-3.1 1.1z"/><circle class="h" cx="17.6" cy="8.2" r=".9"/><path class="w" d="M5.5 13q4-4.5 8.5 1-4.5 2.3-8.5-1z"/><path class="k b" d="M9 19.5v2.5M12 19.5v2.5"/>', // pájaro
  '<path class="g" d="M1.5 8a10.5 10.5 0 0 0 21 0z"/><path d="M3.6 8a8.4 8.4 0 0 0 16.8 0z"/><g class="h"><ellipse cx="8" cy="11" rx=".6" ry="1"/><ellipse cx="12" cy="13" rx=".6" ry="1"/><ellipse cx="16" cy="11" rx=".6" ry="1"/><ellipse cx="10" cy="15.5" rx=".6" ry="1"/><ellipse cx="14" cy="15.5" rx=".6" ry="1"/></g>', // sandía
  '<path class="k b" d="M12 5V2"/><path class="g" d="M12 4q4-3 7-1-3 3-7 1z"/><circle cx="8.5" cy="7.5" r="2.8"/><circle cx="15.5" cy="7.5" r="2.8"/><circle cx="12" cy="8" r="2.8"/><circle cx="10" cy="12" r="2.8"/><circle cx="14" cy="12" r="2.8"/><circle cx="12" cy="16" r="2.8"/><circle cx="12" cy="20" r="2.4"/>', // uvas
  '<path class="k b" d="M5 16l-3 3M5 14l-3.5 1M19 16l3 3M19 14l3.5 1M7.5 9L5 5M16.5 9L19 5"/><circle cx="4.5" cy="4.5" r="2.6"/><circle cx="19.5" cy="4.5" r="2.6"/><ellipse cx="12" cy="14" rx="7.5" ry="5.5"/><circle class="w" cx="10" cy="11" r="1.4"/><circle class="w" cx="14" cy="11" r="1.4"/><circle class="h" cx="10" cy="11" r=".6"/><circle class="h" cx="14" cy="11" r=".6"/>', // cangrejo
  '<g transform="rotate(-30 12 12)"><path class="wd" d="M11 1h2v12h-2z"/><rect class="wd" x="9.5" y="1" width="5" height="2" rx="1"/><path d="M7.5 12h9l-1 7q-3.5 4-7 0z"/></g>', // pala
  '<path d="M2 17.5L19 7l3 3v9.5H2z"/><path class="k" d="M2 17.5h20"/><circle class="hole" cx="9" cy="14.5" r="1.3"/><circle class="hole" cx="15" cy="12" r="1.6"/><circle class="hole" cx="18" cy="16.5" r="1.2"/>', // queso
  '<circle cx="8.5" cy="10" r="3"/><circle cx="14.5" cy="9.4" r="3.4"/><circle cx="11.5" cy="8" r="2.6"/><path class="k b" d="M5.5 11.5q6.5-11 13 0"/><path class="wd" d="M3 11h18l-2 10H5z"/><path class="k b" d="M4 14.5h16M5 18h14"/>', // cesta
];
const ART_DEFS = '<defs>' + ART.map((d, k) => `<symbol id="d${k}" class="sym" viewBox="0 0 24 24" overflow="visible">${d}</symbol>`).join('') +
  '<radialGradient id="dl-soft"><stop offset=".72" stop-color="#05081A" stop-opacity="0"/><stop offset="1" stop-color="#05081A" stop-opacity=".94"/></radialGradient>' +
  `<clipPath id="dv-clip"><rect width="${VW}" height="${VH}" rx="6"/></clipPath></defs>`;
// detalle añadido: estrella, corazón o lazo en una esquina del objeto
const DECO = ['', '<path class="dc1" d="M0-1l.29.6.66.07-.5.44.15.65L0 .43-.6.76-.45.11-.95-.33-.29-.4z"/>',
  '<path class="dc2" d="M0 .9S-1-.1-1-.45Q-1-1 -.5-1Q-.15-1 0-.6Q.15-1 .5-1Q1-1 1-.45Q1-.1 0 .9z"/>',
  '<path class="dc3" d="M0 0L-1-.6v1.2zM0 0l1-.6v1.2z"/><circle class="dc3" r=".3"/>'];
function objSVG(o) {
  const s = o.s, tf = `translate(${n1(o.x)} ${n1(o.y)})${o.rot ? ` rotate(${o.rot})` : ''}${o.flip ? ' scale(-1 1)' : ''}`;
  return `<ellipse class="shd${o.blink ? ' blink' : ''}" cx="${n1(o.x)}" cy="${n1(o.y + s * .47)}" rx="${n1(s * .36)}" ry="${n1(s * .07)}"/>` +
    `<g class="ob${o.blink ? ' blink' : ''}" transform="${tf}" style="--c:hsl(${o.col[0]},${o.col[1]}%,${o.col[2]}%)"><use href="#d${o.k}" x="${n1(-s / 2)}" y="${n1(-s / 2)}" width="${n1(s)}" height="${n1(s)}"/>` +
    (o.deco ? `<g transform="translate(${n1(s * .3)} ${n1(-s * .3)}) scale(${n1(o.ds / 2)})">${DECO[o.deco]}</g>` : '') + '</g>';
}

// ---------- fondos de las escenas: con las mismas baldas y zonas que usa el motor (fracciones de la escena) ----------
function backdrop(th, RW, RH) {
  const X = f => n1(f * RW), Y = f => n1(f * RH), R = (c, x, y, w, h, rx = 0) => `<rect class="${c}" x="${X(x)}" y="${Y(y)}" width="${X(w)}" height="${Y(h)}" rx="${rx}"/>`;
  const plank = ([a, y, b]) => R('wd', a - .01, y, b - a + .02, .025, .6);
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const wallFloor = (wy, wall, floor) => R(wall + ' ns', 0, 0, 1, wy) + R(floor + ' ns', 0, wy, 1, 1 - wy) + R('wdl', 0, wy - .015, 1, .03);
  const win = (x, y, w, h) => R('wdl', x - .01, y - .015, w + .02, h + .03, 1) + R('sky', x, y, w, h) + `<circle class="sun ns" cx="${X(x + w * .7)}" cy="${Y(y + h * .3)}" r="${n1(h * RH * .12)}"/>` +
    `<path class="bar" d="M${X(x + w / 2)} ${Y(y)}V${Y(y + h)}M${X(x)} ${Y(y + h / 2)}H${X(x + w)}"/>` + R('fb', x - .03, y - .03, w * .22, h + .06, 1) + R('fb', x + w * .81, y - .03, w * .22, h + .06, 1);
  const lines = th.lines.map(plank).join('');
  switch (th.id) {
    case 'salon': return wallFloor(.66, 'wl', 'fl') + rep(14, i => R('wl2 ns', i / 14 + .02, 0, .025, .65)) + rep(8, i => `<path class="gr" d="M0 ${Y(.7 + i * .04)}H${RW}"/>`) +
      win(.07, .1, .25, .32) + R('wd', .57, .03, .39, .02) + R('wdd', .57, .03, .015, .63) + R('wdd', .945, .03, .015, .63) +
      `<ellipse class="fb2" cx="${X(.5)}" cy="${Y(.86)}" rx="${X(.36)}" ry="${Y(.1)}"/>` + R('wdd', .41, .64, .01, .13) + R('wdd', .54, .64, .01, .13) + lines;
    case 'cocina': return wallFloor(.74, 'wl', 'fl2') + `<rect x="0" y="0" width="${RW}" height="${Y(.74)}" fill="url(#dp-tile)"/>` + rep(10, i => `<path class="gr" d="M${X(i / 10)} ${Y(.74)}V${RH}"/>`) +
      R('wdl', .02, .6, .96, .15) + rep(4, i => R('wd', .04 + i * .24, .63, .2, .1, 1) + `<circle class="gd" cx="${X(.14 + i * .24)}" cy="${Y(.66)}" r=".8"/>`) +
      R('wdd', .04, .2, .015, .22) + R('wdd', .445, .2, .015, .22) + R('wdd', .54, .2, .015, .22) + R('wdd', .945, .2, .015, .22) + lines + R('mt', .02, .6, .96, .025, .6);
    case 'jardin': return R('sky ns', 0, 0, 1, .55) + `<circle class="sun ns" cx="${X(.85)}" cy="${Y(.12)}" r="${n1(RH * .08)}"/>` +
      `<path class="hill ns" d="M0 ${Y(.5)}Q${X(.25)} ${Y(.32)} ${X(.5)} ${Y(.46)}T${RW} ${Y(.4)}V${Y(.6)}H0z"/>` + R('grass ns', 0, .52, 1, .48) +
      rep(16, i => `<path class="cr" d="M${X(i / 16 + .01)} ${Y(.53)}v-${n1(RH * .13)}l${n1(RW * .012)}-${n1(RH * .03)}l${n1(RW * .012)} ${n1(RH * .03)}v${n1(RH * .13)}z"/>`) + R('cr', 0, .43, 1, .02) +
      rep(30, i => `<path class="gr2" d="M${X((i * 37 % 100) / 100)} ${Y(.6 + (i * 53 % 38) / 100)}l.6-2 .6 2"/>`) + lines + R('wdd', .64, .5, .012, .1) + R('wdd', .93, .5, .012, .1);
    case 'playa': return R('sky ns', 0, 0, 1, .36) + `<circle class="sun ns" cx="${X(.15)}" cy="${Y(.12)}" r="${n1(RH * .07)}"/>` + R('sea ns', 0, .34, 1, .24) +
      rep(9, i => `<path class="wave" d="M${X(i / 9)} ${Y(.42 + (i % 3) * .05)}q${n1(RW * .02)}-2 ${n1(RW * .04)} 0t${n1(RW * .04)} 0"/>`) +
      `<path class="sand ns" d="M0 ${Y(.56)}Q${X(.5)} ${Y(.52)} ${RW} ${Y(.57)}V${RH}H0z"/>` + rep(24, i => `<circle class="dot ns" cx="${X((i * 41 % 100) / 100)}" cy="${Y(.62 + (i * 29 % 36) / 100)}" r=".5"/>`);
    case 'mercado': return wallFloor(.78, 'wl', 'fl2') + rep(2, j => { const x = j ? .52 : .02;
      return R('wdd', x + .01, .05, .015, .72) + R('wdd', x + .43, .05, .015, .72) + rep(6, i => R(i % 2 ? 'awn2' : 'awn', x + i * .0767, .03, .0767, .07)) + R('wd', x, .74, .46, .04) }) + lines;
    case 'desvan': return wallFloor(.7, 'wl', 'fl') + `<path class="wdd" d="M0 0H${X(.3)}L0 ${Y(.35)}zM${RW} 0H${X(.7)}L${RW} ${Y(.35)}z"/>` +
      `<circle class="wdl" cx="${X(.5)}" cy="${Y(.23)}" r="${n1(RH * .17)}"/><circle class="sky" cx="${X(.5)}" cy="${Y(.23)}" r="${n1(RH * .14)}"/><path class="bar" d="M${X(.5)} ${Y(.09)}V${Y(.37)}M${X(.43)} ${Y(.23)}H${X(.57)}"/>` +
      rep(8, i => `<path class="gr" d="M0 ${Y(.73 + i * .035)}H${RW}"/>`) + R('wd', .39, .56, .22, .15, 1) + R('wdd', .39, .61, .22, .02) + `<circle class="gd" cx="${X(.5)}" cy="${Y(.645)}" r="1"/>` +
      R('wdd', .04, .3, .015, .4) + R('wdd', .345, .3, .015, .4) + R('wdd', .64, .3, .015, .4) + R('wdd', .945, .3, .015, .4) + lines;
    case 'picnic': return R('sky ns', 0, 0, 1, .55) + `<circle class="sun ns" cx="${X(.88)}" cy="${Y(.13)}" r="${n1(RH * .08)}"/>` +
      `<path class="hill ns" d="M0 ${Y(.48)}Q${X(.3)} ${Y(.36)} ${X(.6)} ${Y(.47)}T${RW} ${Y(.42)}V${Y(.6)}H0z"/>` + R('grass ns', 0, .52, 1, .48) +
      `<circle class="hill" cx="${X(.8)}" cy="${Y(.3)}" r="${n1(RH * .16)}"/>` + R('wdd', .79, .4, .02, .14) +
      R('awn', .2, .62, .6, .3, 1.5) + rep(5, i => R('awn2', .2 + i * .12 + .03, .62, .06, .3)) +
      rep(24, i => `<path class="gr2" d="M${X((i * 37 % 100) / 100)} ${Y(.56 + (i * 53 % 42) / 100)}l.6-2 .6 2"/>`);
    default: return wallFloor(.76, 'wl', 'fl') + rep(12, i => `<circle class="wl2 ns" cx="${X(i / 12 + .04)}" cy="${Y(.2 + (i % 3) * .18)}" r="1.2"/>`) + rep(8, i => `<path class="gr" d="M0 ${Y(.8 + i * .03)}H${RW}"/>`) +
      R('wd', .29, .32, .42, .26, 2) + R('cr', .3, .5, .4, .16, 1.5) + R('fb', .3, .56, .4, .14, 1.5) + R('fb2', .34, .45, .12, .07, 1.5) + R('fb2', .54, .45, .12, .07, 1.5) +
      R('wd', .74, .55, .23, .2, .8) + `<path class="gr" d="M${X(.75)} ${Y(.65)}H${X(.96)}"/>` + R('wd', .04, .6, .22, .16, .8) + lines;
  }
}
const SCN_DEFS = `<defs><pattern id="dp-tile" width="8" height="8" patternUnits="userSpaceOnUse"><rect x=".4" y=".4" width="7.2" height="7.2" rx="1" fill="#fff" fill-opacity=".45"/></pattern></defs>`;

// ---------- tablero ----------
// el escenario de un lado: fondo + objetos, todo lo de la escena se mueve con el zoom (pan) y el de abajo puede ir en espejo
function sideSVG(side, bg) {
  const objs = E_render(side).map(objSVG).join(''), mir = side === 1 && st.mirror ? ` transform="translate(${st.RW} 0) scale(-1 1)"` : '';
  // las marcas van encima de la oscuridad de la linterna
  return `<g class="pan" transform="translate(${n1(-pan[0])} ${n1(-pan[1])})"><g${mir}>${bg}${objs}</g>` +
    (st.night ? `<g class="lamp" transform="translate(${n1(lamp[0])} ${n1(lamp[1])})">${LAMP}</g>` : '') + `<g${mir}><g class="marks">${marksSVG()}</g></g></g>`;
}
// con movimiento reducido no hay parpadeo: lo que parpadea, simplemente falta
const E_render = side => render(st, side).filter(o => !(o.blink && S.reduce));
let LAMP = '';
function marksSVG() {
  return st.diffs.map((d, i) => d.found ? `<g class="found${i === lastFound ? ' new' : ''}" transform="translate(${n1(d.cx)} ${n1(d.cy)})"><circle r="${n1(d.r * .8)}"/></g>`
    : i === hinted ? `<g class="hint" transform="translate(${n1(d.cx)} ${n1(d.cy)})"><circle r="${n1(d.r)}"/></g>` : '').join('') +
    (missAt ? `<path class="miss" transform="translate(${n1(missAt[0])} ${n1(missAt[1])})" d="M-3-3L3 3M3-3L-3 3"/>` : '');
}
function draw() {
  const bg = backdrop(THEMES[st.theme], st.RW, st.RH);
  svgEl.setAttribute('viewBox', `0 0 ${L.vbw} ${L.vbh}`);
  svgEl.innerHTML = ART_DEFS + SCN_DEFS + L.views.map(([ox, oy], side) => `<g class="view" transform="translate(${ox} ${oy})"><rect class="frame" width="${VW}" height="${VH}" rx="6"/>` +
    `<g class="scn" clip-path="url(#dv-clip)">${sideSVG(side, bg)}<rect class="dim ns" width="${VW}" height="${VH}"/></g><rect class="edge" width="${VW}" height="${VH}" rx="6"/></g>`).join('');
  panEls = [...svgEl.querySelectorAll('.pan')]; lampEls = [...svgEl.querySelectorAll('.lamp')]; markEls = [...svgEl.querySelectorAll('.marks')];
}
// la cruz del fallo y el «pop» del acierto se pintan una sola vez: si otra cosa repinta las marcas (la pista), no vuelven
let lastMarks = '';
const redrawMarks = () => { lastMarks = marksSVG(); markEls.forEach(m => m.innerHTML = lastMarks); missAt = null; lastFound = -1 };
const setPan = (x, y) => { pan = [Math.max(0, Math.min(st.RW - VW, x)), Math.max(0, Math.min(st.RH - VH, y))]; panEls.forEach(g => g.setAttribute('transform', `translate(${n1(-pan[0])} ${n1(-pan[1])})`)) };
const setLamp = (x, y) => { lamp = [x, y]; lampEls.forEach(g => g.setAttribute('transform', `translate(${n1(x)} ${n1(y)})`)) };
function measure() { const b = svgEl.getBoundingClientRect(); L = layout(b.width || 360, b.height || 520); return b }
// el tablero puede cambiar de tamaño (aviso de abajo, barra del navegador, giro): se reajusta la escala sin cambiar la colocación
function refit() { const b = svgEl.getBoundingClientRect(); if (b.width > 0 && b.height > 0) { L.k = Math.min(b.width / L.vbw, b.height / L.vbh); L.mx = (b.width - L.vbw * L.k) / 2; L.my = (b.height - L.vbh * L.k) / 2 } return b }
const where = e => { const b = refit(); return pick(L, pan, e.clientX - b.left, e.clientY - b.top) };
const CLOCK = '<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg>';
function hud(lost) {
  S.hud({ progress: found / st.diffs.length, count: `${found}/${st.diffs.length}`, badge: hintsLeft, actionOff: !hintsLeft || S.done,
    ...(st.spec.lives ? { lives, maxLives: st.spec.lives, lost } : {}),
    meter: `<span aria-label="Segundos">${CLOCK}${Math.max(0, secs)}</span>`, low: secs <= 10 });
}
// el reloj es del juego (en Fácil los fallos quitan segundos); se para con las ventanas abiertas, como el del armazón
function tick() {
  if (S.done || document.querySelectorAll('.modal.open').length || document.getElementById('intro').classList.contains('open')) return;
  secs--; hud(); if (secs <= 0) { stop(); S.end(false, { why: 'time' }) }
}
const stop = () => { clearInterval(timer); timer = 0 };

function tapScene(p) {
  if (S.done || !p) return;
  const [mx, my] = locate(st, p.side, p.x, p.y);
  // de noche, tocar lejos de la luz solo mueve la linterna
  if (st.night && Math.hypot(mx - lamp[0], my - lamp[1]) > LAMP_R) { setLamp(mx, my); S.sfx('soft'); return }
  if (st.night) setLamp(mx, my);
  const i = tap(st, p.side, p.x, p.y);
  if (i === -2) return S.sfx('soft');
  if (i >= 0) {
    found++; lastFound = i; if (hinted === i) hinted = -1; redrawMarks(); S.stat('found'); S.sfx('pop'); S.buzz(10); hud();
    if (won(st)) { stop(); const stars = !hintsUsed && misses <= 1 ? 3 : hintsUsed <= 1 && misses <= 3 ? 2 : 1;
      if (!hintsUsed && !misses) S.stat('clean');
      S.end(true, { stars, sub: misses ? `${misses} ${misses === 1 ? 'fallo' : 'fallos'}${hintsUsed ? `, ${hintsUsed} ${hintsUsed === 1 ? 'pista' : 'pistas'}` : ''}.` : hintsUsed ? `Con ${hintsUsed} ${hintsUsed === 1 ? 'pista' : 'pistas'}.` : CLEAN[st.spec.d % CLEAN.length] }) }
    return }
  misses++; missAt = [mx, my]; redrawMarks(); S.sfx('bump'); S.buzz([20, 30, 20]); S.shake();
  if (st.spec.lives) { lives--; hud(true); if (lives <= 0) { stop(); S.end(false, { why: 'lives', sub: 'Toca solo cuando veas qué cambia. Si te atascas, pulsa Pista.' }) } }
  else { secs = Math.max(1, secs - st.spec.pen); hud(); S.tip(`Ahí no había nada: −${st.spec.pen} segundos.`) }
}
function hint() {
  if (!hintsLeft || S.done || (hinted >= 0 && !st.diffs[hinted].found)) return; // ya hay una pista a la vista
  const i = st.diffs.findIndex(d => !d.found); if (i < 0) return;
  hintsLeft--; hintsUsed++; hinted = i; const d = st.diffs[i];
  if (st.pan) setPan(d.cx - VW / 2, d.cy - VH / 2);
  if (st.night) setLamp(d.cx, d.cy);
  redrawMarks(); S.sfx('spin'); hud(); S.tip('Mira dentro del círculo que parpadea.');
}
let LAMP_R = 26, lastFound = -1;
const CLEAN = ['¡Sin un solo fallo!', '¡Ni un fallo! Qué buen ojo.', 'Lupe aplaude: ni un fallo.', '¡Todo a la primera!', 'Ni Trueque se lo esperaba: sin fallos.'];
function listen() {
  svgEl.addEventListener('pointerdown', e => { refit(); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, p0: pan.slice(), moved: false }; try { svgEl.setPointerCapture(e.pointerId) } catch (_) {} });
  svgEl.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.moved && Math.hypot(dx, dy) > 8) drag.moved = true; if (!drag.moved) return;
    if (st.pan) setPan(drag.p0[0] - dx / L.k, drag.p0[1] - dy / L.k);
    if (st.night) { const p = where(e); if (p) setLamp(...locate(st, p.side, p.x, p.y)) } });
  // un toque quieto es una respuesta; arrastrar solo mueve (zoom o linterna). Sin pointerdown (simulador) también es un toque
  svgEl.addEventListener('pointerup', e => { const d = drag; drag = null; if (!d || !d.moved) tapScene(where(e)) });
  svgEl.addEventListener('pointercancel', () => { drag = null });
}

return {
  key: 'diferencias', title: 'Ojo de Lince', logo: 'Ojo de<br>Lince', tagline: 'Dos dibujos casi iguales. ¿Ves lo que cambia?',
  worldLen: WORLD_LEN, dailyLevel: 140, firstTip: 'Los dos dibujos son casi iguales: toca lo que cambie, en cualquiera de los dos.',
  modeInfo: { facil: '3 pistas · fallo −5 s', medio: '2 pistas · 5 vidas', dificil: '1 pista · 3 vidas' },
  actionLabel: 'Pista', actionIcon: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/><path d="M11 8v3l2 1.5"/>',
  stats: [{ key: 'found', label: 'diferencias encontradas' }, { key: 'clean', label: 'niveles sin fallos ni pistas' }],
  medals: [
    { id: 'f100', name: 'Buen ojo', desc: 'Encuentra 100 diferencias', ok: s => s.found >= 100 },
    { id: 'f1k', name: 'Ojo de lince', desc: 'Encuentra 1.000 diferencias', ok: s => s.found >= 1000 },
    { id: 'c25', name: 'Mirada limpia', desc: '25 niveles sin fallos ni pistas', ok: s => s.clean >= 25 },
    { id: 'c200', name: 'Nada se me escapa', desc: '200 niveles sin fallos ni pistas', ok: s => s.clean >= 200 },
  ],
  // aspectos: color del círculo de acierto y de la pista (nunca tocan los colores del dibujo)
  skins: [
    { id: 'rotulador', name: 'Rotulador', colors: ['#FF3D7F', '#FFB000'], need: null },
    { id: 'tiza', name: 'Tiza', colors: ['#FFFFFF', '#74C0FC'], need: { stars: 30 } },
    { id: 'menta', name: 'Menta', colors: ['#12B886', '#FF922B'], need: { stars: 100 } },
    { id: 'tinta', name: 'Tinta', colors: ['#364FC7', '#F03E3E'], need: { medal: 'd7' } },
    { id: 'oro', name: 'Oro', colors: ['#F59F00', '#7048E8'], need: { medal: 'w5' } },
    { id: 'neon', name: 'Neón', colors: ['#00E5FF', '#FF4FD8'], need: { medal: 'w10' } },
  ],
  introSprite: c => `<svg viewBox="0 0 40 40"><circle cx="17" cy="17" r="11" fill="#fff" stroke="${c}" stroke-width="4"/><path d="M25 25l9 9" stroke="${c}" stroke-width="5" stroke-linecap="round"/><circle cx="13" cy="13" r="3" fill="${c}" opacity=".4"/></svg>`,
  build(ctx) {
    stop(); st = makeLevel(ctx.level, ctx.mode, ctx.seed, ctx.daily);
    found = 0; misses = 0; hintsUsed = 0; hinted = -1; missAt = null; lastFound = -1; lastMarks = ''; drag = null;
    hintsLeft = ctx.daily ? 2 : st.spec.hints; lives = st.spec.lives; secs = st.seconds;
    LAMP_R = 26; // estilo en línea: las reglas de .scn no deben cambiarle el trazo
    LAMP = `<circle r="${LAMP_R + 400}" style="fill:none;stroke:#05081A;stroke-opacity:.94;stroke-width:800"/><circle r="${LAMP_R}" style="fill:url(#dl-soft);stroke:none"/>`;
    ctx.el.innerHTML = '<svg id="pair" role="img" aria-label="Dos dibujos casi iguales"></svg>'; svgEl = ctx.el.firstChild;
    measure(); pan = [(st.RW - VW) / 2, (st.RH - VH) / 2]; lamp = [VW / 2, VH / 2];
    draw(); listen(); hud(); timer = setInterval(tick, 1000);
    const w = st.spec.w, tip = st.night ? 'Es de noche: toca o arrastra para mover la linterna.' : st.pan ? 'El dibujo es más grande: arrástralo para ver el resto y toca sin arrastrar para responder.' : st.mirror ? 'El dibujo de abajo está en espejo.' : '';
    return { tip: w >= 9 && tip ? tip : undefined };
  },
  action: hint,
  skin(k) { ring = k.colors; if (svgEl) { svgEl.style.setProperty('--ring', ring[0]); svgEl.style.setProperty('--hint', ring[1]) } },
  leave() { stop(); drag = null },
  dbg: () => ({ st, L, pan, lamp, found, misses, lives, secs, hintsLeft, art: ART.length, LAMP_R, lastMarks }),
};
})();
