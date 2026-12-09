// Historia de Las Siete Diferencias: 10 mundos y un final sin fin. Una sola lista para que nada se desalinee.
// news = la regla nueva del mundo (existe en engine.js: MECH_AT / levelSpec), tip = cómo se juega esa regla.
const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const W_GLASS = c => `<circle cx="-3" cy="-3" r="9" fill="#fff" stroke="${c}" stroke-width="3"/><path d="M4 4l8 8" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`;
const W_FRAME = c => `<rect x="-12" y="-9" width="24" height="18" rx="2" fill="#FFF5E4" stroke="#8A5530" stroke-width="3"/><path d="M-9 6l6-8 4 5 3-3 5 6z" fill="${c}"/>`;
const W_TWIN = (a, b) => `<rect x="-14" y="-8" width="12" height="16" rx="2" fill="#fff" stroke="#5A3925" stroke-width="1.5"/><rect x="2" y="-8" width="12" height="16" rx="2" fill="#fff" stroke="#5A3925" stroke-width="1.5"/><circle cx="-8" r="3.5" fill="${a}"/><circle cx="8" r="3.5" fill="${b}"/>`;
const W_LEAF = c => `<path d="M0 12 C-10 2 -6 -10 0 -12 C6 -10 10 2 0 12z" fill="${c}"/><path d="M0 12V-8" stroke="#2F6B2A" stroke-width="1.5"/>`;
const W_STAR = c => `<path d="M0 -9 L2.4 -2.4 L9 0 L2.4 2.4 L0 9 L-2.4 2.4 L-9 0 L-2.4 -2.4z" fill="${c}"/>`;
// el camaleón Trueque, que lo cambia todo de sitio y de color
const W_CHAM = c => `<path d="M-14 4 q0-12 14-12 q12 0 14 8 l-6 2 q-2 6-10 6 h-8z" fill="${c}" stroke="#2B4A1E" stroke-width="1.5"/><path d="M-14 6 q-6 4-2 8 q4 2 4-3" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/><circle cx="6" cy="-3" r="3" fill="#fff" stroke="#2B4A1E"/><circle cx="7" cy="-3" r="1.3" fill="#222"/>`;
const hillsW = (a, b) => `<path d="M0 118 Q100 84 200 110 T400 100 V160 H0Z" fill="${a}"/><path d="M0 138 Q120 112 260 134 T400 128 V160 H0Z" fill="${b}"/>`;

const WORLD_DATA = [
  { name: 'La Casa de los Gemelos', c: '#22B8CF', theme: ['#99E9F2', '#FF8787', '#22B8CF'], news: 'lo básico',
    intro: 'En Villacopia viven Tina y Tano, dos pintores gemelos que lo dibujan todo dos veces. Pero el camaleón Trueque se cuela por las noches y cambia cosas en uno de los dos dibujos. Lupe, una lince con muy buen ojo, te pide ayuda: toca lo que cambie, arriba o abajo. Algo que falta, otro color, otro tamaño…',
    mid: 'Tina se rasca la cabeza: «¡Juraría que el regalo era rojo!». Lupe sonríe: «Trueque ha estado aquí. Seguro».',
    outro: 'La casa vuelve a estar en orden. En la ventana, unas huellas verdes van hacia el jardín…',
    scene: () => hillsW('color-mix(in srgb, var(--t1) 80%, #2b8a3e)', 'color-mix(in srgb, var(--t1) 55%, #1b4d1b)') + `<g transform="translate(150 70)"><rect x="-40" y="0" width="80" height="50" fill="#FFF5E4"/><path d="M-48 2 L0 -34 L48 2z" fill="var(--t2)"/><rect x="-28" y="12" width="18" height="16" fill="#BFE4F6"/><rect x="10" y="18" width="16" height="32" fill="#8A5530"/></g><g transform="translate(270 70)"><rect x="-40" y="0" width="80" height="50" fill="#FFF5E4"/><path d="M-48 2 L0 -34 L48 2z" fill="var(--t3)"/><rect x="-28" y="12" width="18" height="16" fill="#BFE4F6"/><rect x="10" y="18" width="16" height="32" fill="#8A5530"/></g>`,
    decos: [W_GLASS('var(--t3)'), W_FRAME('var(--t2)'), W_TWIN('#FF8787', '#4C8DFF'), W_STAR('#FFD43B')],
    landmark: ['La casa', `<rect x="-16" y="-4" width="32" height="22" fill="#FFF5E4"/><path d="M-20 -4 L0 -20 L20 -4z" fill="var(--t2)"/><rect x="4" y="6" width="7" height="12" fill="#8A5530"/>`] },
  { name: 'El Jardín del Espejo', c: '#40C057', theme: ['#8CE99A', '#F783AC', '#2F9E44'], news: 'objetos espejados',
    intro: 'En el jardín hay un estanque tan quieto que parece un espejo. Trueque ha dado la vuelta a algunas cosas: ahora miran hacia el otro lado o están giradas.',
    mid: 'Un caracol muy lento te cuenta: «Ese camaleón le dio la vuelta a mi concha… o quizá a mí. Ya no lo sé».',
    outro: 'Las flores ya miran al sol. Las huellas verdes se meten por la puerta de la cocina.',
    tip: 'Fíjate hacia dónde mira cada cosa: algunas están dadas la vuelta o giradas.',
    scene: () => hillsW('var(--t1)', 'var(--t3)') + `<ellipse cx="200" cy="132" rx="90" ry="14" fill="#74C0FC"/>` + times(9, i => `<g transform="translate(${30 + i * 44} ${112 - (i % 2) * 8})">${W_LEAF(i % 2 ? 'var(--t2)' : '#FFD43B')}</g>`),
    decos: [W_LEAF('var(--t1)'), W_LEAF('var(--t2)'), W_GLASS('var(--t3)'), W_CHAM('#69DB7C')],
    landmark: ['El estanque', `<ellipse rx="20" ry="9" fill="#74C0FC" stroke="#1971C2" stroke-width="2"/><ellipse cx="-6" cy="-2" rx="6" ry="2" fill="#fff" opacity=".6"/>`] },
  { name: 'La Cocina Revuelta', c: '#FF922B', theme: ['#FFD8A8', '#FF922B', '#E8590C'], news: 'objetos movidos y añadidos',
    intro: 'Huele a bizcocho. Trueque ha movido tazas y frutas de sitio, y a algunas les ha pegado un detalle nuevo: una estrella, un corazón, un lazo.',
    mid: 'La tetera silba: «¡Me han cambiado de balda! Yo siempre estuve a la izquierda».',
    outro: 'Todo en su sitio. Por la ventana se oye el bullicio del mercado.',
    tip: 'Algunas cosas cambian de sitio y otras llevan un detalle de más.',
    scene: () => `<rect x="0" y="40" width="400" height="80" fill="color-mix(in srgb, var(--t1) 60%, #fff)"/><rect x="0" y="118" width="400" height="42" fill="#E9D8BE"/><rect x="20" y="96" width="360" height="24" fill="#B97A47"/>` + times(6, i => `<circle cx="${60 + i * 56}" cy="88" r="8" fill="${['#FF6B6B', '#FFD43B', '#51CF66', '#FF922B', '#845EF7', '#22B8CF'][i]}"/>`),
    decos: [W_STAR('var(--t2)'), W_TWIN('#FFD43B', '#FF922B'), W_GLASS('var(--t3)'), `<path d="M-10 -4h14v8a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5z" fill="var(--t2)"/><path d="M4 -2h3a3 3 0 0 1 0 6h-3" fill="none" stroke="#5A3925" stroke-width="2"/>`],
    landmark: ['El horno', `<rect x="-16" y="-12" width="32" height="30" rx="3" fill="#ADB5BD"/><rect x="-11" y="-2" width="22" height="14" rx="2" fill="#FF922B"/><circle cx="-8" cy="-8" r="2" fill="#333"/><circle cx="0" cy="-8" r="2" fill="#333"/>`] },
  { name: 'El Mercado de los Matices', c: '#E64980', theme: ['#FCC2D7', '#E64980', '#FFD43B'], news: 'colores sutiles',
    intro: 'En el mercado hay mil tonos: rojo, rojo cereza, rojo tomate… Trueque ahora cambia los colores solo un poquito. Mira con calma.',
    mid: 'La frutera se ríe: «Ese limón era amarillo limón, no amarillo pollito. ¡Aquí se nota todo!».',
    outro: 'Los puestos lucen sus colores de verdad. Trueque huye hacia la playa.',
    tip: 'Ahora los colores cambian poco: un tono más claro, más oscuro o un poco distinto.',
    scene: () => `<rect x="0" y="120" width="400" height="40" fill="#E9D8BE"/>` + times(4, i => `<g transform="translate(${20 + i * 96} 50)"><rect x="0" y="0" width="80" height="12" fill="${i % 2 ? 'var(--t2)' : 'var(--t3)'}"/><rect x="4" y="12" width="4" height="60" fill="#8A5530"/><rect x="72" y="12" width="4" height="60" fill="#8A5530"/><rect x="0" y="50" width="80" height="22" fill="#B97A47"/>${times(4, j => `<circle cx="${14 + j * 17}" cy="46" r="6" fill="${['#FF6B6B', '#FFD43B', '#51CF66', '#FF922B'][(i + j) % 4]}"/>`)}</g>`),
    decos: [W_TWIN('#FF6B6B', '#FF8787'), W_STAR('var(--t3)'), `<circle r="8" fill="#FF6B6B"/><path d="M0 -8q2-4 5-4" stroke="#2F9E44" stroke-width="2" fill="none"/>`, W_GLASS('var(--t2)')],
    landmark: ['El puesto', `<rect x="-20" y="-16" width="40" height="8" fill="var(--t2)"/><rect x="-18" y="-8" width="3" height="26" fill="#8A5530"/><rect x="15" y="-8" width="3" height="26" fill="#8A5530"/><rect x="-20" y="6" width="40" height="10" fill="#B97A47"/>`] },
  { name: 'La Playa de los Destellos', c: '#15AABF', theme: ['#99E9F2', '#FFD43B', '#1098AD'], news: 'diferencias que parpadean',
    intro: 'El sol brilla tanto sobre el agua que algunas cosas aparecen y desaparecen como un destello. Si algo se esfuma un momento en un dibujo y en el otro no, esa es la diferencia.',
    mid: 'Un cangrejo te hace señas con las pinzas: «Lo he visto: ¡está, no está, está, no está!».',
    outro: 'En el horizonte se ve un faro con un catalejo enorme. Allí se esconde Trueque.',
    tip: 'Mira un rato: hay cosas que aparecen y desaparecen en uno de los dibujos.',
    scene: () => `<circle cx="320" cy="40" r="24" fill="#FFD43B"/><rect x="0" y="80" width="400" height="40" fill="var(--t3)"/>` + times(8, i => `<path d="M${i * 52} ${92 + (i % 2) * 10}q13-6 26 0t26 0" fill="none" stroke="#fff" stroke-width="2"/>`) + `<path d="M0 118 Q200 104 400 120 V160 H0Z" fill="#F2D9A2"/>`,
    decos: [W_STAR('#FFD43B'), `<path d="M0 10L-9 -2a10 10 0 0 1 18 0z" fill="#FFA8A8"/>`, W_GLASS('var(--t3)'), `<path d="M-12 0q6-6 12 0t12 0" fill="none" stroke="var(--t3)" stroke-width="3"/>`],
    landmark: ['La sombrilla', `<path d="M-20 -6a20 14 0 0 1 40 0z" fill="#FF6B6B"/><path d="M0 -6V18" stroke="#5A3925" stroke-width="2.5"/>`] },
  { name: 'El Faro del Catalejo', c: '#4C6EF5', theme: ['#BAC8FF', '#4C6EF5', '#FFFFFF'], news: 'dibujos con zoom',
    intro: 'Desde el faro todo se ve de cerca, con catalejo: los dibujos son más grandes que la pantalla. Arrastra con el dedo para recorrerlos; los dos se mueven a la vez.',
    mid: 'El farero te presta su catalejo: «Por aquí pasó un bicho verde muy rápido. Iba hacia la feria».',
    outro: 'Desde lo alto ves luces y música: ha llegado la feria a Villacopia.',
    tip: 'Arrastra el dibujo para ver el resto. Un toque quieto es una respuesta.',
    scene: () => `<path d="M0 120 Q200 100 400 125 V160 H0Z" fill="color-mix(in srgb, var(--t1) 60%, #5c7cfa)"/><g transform="translate(300 20)"><path d="M-14 100 L-8 10 H8 L14 100z" fill="#fff"/><rect x="-10" y="30" width="20" height="10" fill="#FF6B6B"/><rect x="-10" y="60" width="20" height="10" fill="#FF6B6B"/><rect x="-10" y="0" width="20" height="12" fill="#FFD43B"/><path d="M-12 0 L0 -12 L12 0z" fill="#FF6B6B"/></g>`,
    decos: [W_GLASS('var(--t2)'), `<rect x="-14" y="-4" width="22" height="8" rx="3" fill="#8A5530"/><rect x="6" y="-5" width="8" height="10" rx="2" fill="#5A3925"/>`, W_STAR('#FFD43B'), W_FRAME('var(--t2)')],
    landmark: ['El faro', `<path d="M-8 18 L-5 -14 H5 L8 18z" fill="#fff" stroke="#4C6EF5" stroke-width="1.5"/><rect x="-5" y="-4" width="10" height="5" fill="#FF6B6B"/><rect x="-6" y="-20" width="12" height="7" fill="#FFD43B"/>`] },
  { name: 'La Feria de las Mil Cosas', c: '#F59F00', theme: ['#FFE066', '#F76707', '#7048E8'], news: 'más diferencias',
    intro: 'En la feria hay puestos llenos hasta arriba, y Trueque se ha venido arriba: ahora hay más diferencias que buscar en cada dibujo.',
    mid: 'Tano gana un osito en la tómbola. Tina gana otro igual… ¿o no tan igual?',
    outro: 'La feria se apaga y cae la noche. Lupe enciende una linterna.',
    tip: 'Ahora hay más diferencias en cada pareja de dibujos.',
    scene: () => hillsW('color-mix(in srgb, var(--t1) 60%, #51CF66)', 'color-mix(in srgb, var(--t1) 30%, #2F9E44)') + `<g transform="translate(120 70)"><circle r="40" fill="none" stroke="var(--t3)" stroke-width="4"/>${times(8, i => `<circle cx="${(Math.cos(i * .785) * 40).toFixed(1)}" cy="${(Math.sin(i * .785) * 40).toFixed(1)}" r="6" fill="${['#FF6B6B', '#FFD43B', '#4C8DFF', '#51CF66'][i % 4]}"/>`)}</g><path d="M250 110 L290 50 L330 110z" fill="var(--t2)"/><path d="M250 110 L290 50 L270 110z" fill="#fff" opacity=".6"/>`,
    decos: [`<circle r="9" fill="var(--t2)"/><path d="M0 9v10" stroke="#333"/>`, `<circle r="9" fill="var(--t3)"/><path d="M0 9v10" stroke="#333"/>`, W_STAR('#FFD43B'), W_TWIN('#4C8DFF', '#845EF7')],
    landmark: ['La noria', `<circle r="18" fill="none" stroke="var(--t3)" stroke-width="3"/><path d="M-18 0H18M0 -18V18" stroke="var(--t3)" stroke-width="2"/><path d="M-10 26 L0 0 L10 26" fill="none" stroke="#5A3925" stroke-width="3"/>`] },
  { name: 'El Bosque de Noche', c: '#5F3DC4', theme: ['#9775FA', '#FFE066', '#2B1F5C'], news: 'de noche, con linterna',
    intro: 'Es de noche y solo se ve lo que alumbra la linterna. Toca o arrastra el dedo para moverla: la luz alumbra el mismo sitio en los dos dibujos. Tocar en lo oscuro solo mueve la luz.',
    mid: 'Un búho bosteza: «Uuh… el camaleón no ve bien de noche. Va dando tumbos hacia el lago».',
    outro: 'Amanece junto a un lago tan liso que refleja el cielo entero. Trueque está en la orilla.',
    tip: 'Mueve la linterna: tocar en lo oscuro solo la lleva allí.',
    scene: () => `<rect width="400" height="160" fill="var(--t3)"/>` + times(20, i => `<circle cx="${(i * 97) % 400}" cy="${(i * 31) % 70 + 6}" r="1.3" fill="#fff"/>`) + `<circle cx="330" cy="36" r="16" fill="#FFF3BF"/>` + times(9, i => { const x = 20 + i * 46, h = 60 + (i * 37 % 35); return `<path d="M${x} ${118 - h} l26 ${h} h-52z" fill="color-mix(in srgb, var(--t1) 40%, #0b2a14)"/>` }) + `<path d="M0 128 Q200 110 400 128 V160 H0Z" fill="#1b2a1b"/><path d="M180 160 L200 90 L220 160z" fill="#FFE066" opacity=".35"/>`,
    decos: [`<circle r="7" fill="#FFE066" opacity=".3"/><circle r="2.6" fill="#FFE066"/>`, `<ellipse rx="10" ry="13" fill="#8A5530"/><circle cx="-4" cy="-4" r="4" fill="#fff"/><circle cx="4" cy="-4" r="4" fill="#fff"/><circle cx="-4" cy="-4" r="1.6" fill="#222"/><circle cx="4" cy="-4" r="1.6" fill="#222"/>`, W_STAR('#FFE066'), W_GLASS('#FFE066')],
    landmark: ['El búho', `<ellipse rx="14" ry="18" fill="#8B5A2B"/><circle cx="-6" cy="-6" r="6" fill="#fff"/><circle cx="6" cy="-6" r="6" fill="#fff"/><circle cx="-6" cy="-6" r="2.5" fill="#333"/><circle cx="6" cy="-6" r="2.5" fill="#333"/><path d="M-3 0 l3 4 l3 -4z" fill="#FFA94D"/>`] },
  { name: 'El Lago del Reflejo', c: '#1C7ED6', theme: ['#A5D8FF', '#1C7ED6', '#FFFFFF'], news: 'dibujo en espejo',
    intro: 'En el lago, el segundo dibujo es un reflejo: todo está al revés, de izquierda a derecha. Compara cada cosa con su gemela del otro lado.',
    mid: 'Trueque asoma la cabeza entre los juncos: «Si lo pongo todo del revés, no me pillaréis». Lupe se ríe: «Eso ya lo veremos».',
    outro: 'Trueque se rinde. «Solo quería que alguien mirara mis cambios con atención», confiesa. Tina y Tano lo invitan al Gran Museo.',
    tip: 'El dibujo de abajo es un espejo del de arriba: lo de la izquierda está a la derecha.',
    scene: () => `<rect y="0" width="400" height="80" fill="color-mix(in srgb, var(--t1) 50%, #fff)"/><rect y="80" width="400" height="80" fill="var(--t2)" opacity=".7"/>` + times(5, i => `<path d="M${40 + i * 80} 80 l20 -40 l20 40z" fill="#2F9E44"/><path d="M${40 + i * 80} 80 l20 40 l20 -40z" fill="#2F9E44" opacity=".45"/>`),
    decos: [W_TWIN('#1C7ED6', '#74C0FC'), `<path d="M-12 0q6-6 12 0t12 0" fill="none" stroke="var(--t2)" stroke-width="3"/>`, W_CHAM('#69DB7C'), W_GLASS('var(--t2)')],
    landmark: ['El muelle', `<rect x="-20" y="0" width="40" height="5" fill="#8A5530"/><rect x="-16" y="5" width="3" height="12" fill="#5A3925"/><rect x="13" y="5" width="3" height="12" fill="#5A3925"/>`] },
  { name: 'El Gran Museo', c: '#7048E8', theme: ['#B197FC', '#FFD43B', '#FFFFFF'], news: 'todo junto',
    intro: 'Tina y Tano exponen sus cuadros dobles en el Gran Museo, y Trueque ha prometido portarse bien… casi. Aquí se mezclan todas las reglas: colores sutiles, espejos, zoom, linterna y destellos.',
    mid: 'El director del museo se ajusta las gafas: «¿Este cuadro tenía una estrella? Ah, no, es la otra versión».',
    outro: 'La exposición es un éxito. Trueque, ahora ayudante oficial, pinta las diferencias a propósito… para que tú las encuentres. ¡Fin de la historia!',
    scene: () => `<rect x="70" y="50" width="260" height="80" fill="#fff"/><path d="M60 52 L200 8 L340 52z" fill="var(--t2)"/>` + times(5, i => `<rect x="${92 + i * 48}" y="60" width="16" height="70" fill="var(--t1)" opacity=".6"/>`) + `<path d="M0 130 H400 V160 H0z" fill="var(--t1)"/>`,
    decos: [W_FRAME('var(--t1)'), W_FRAME('var(--t2)'), W_GLASS('var(--t1)'), W_STAR('var(--t2)')],
    landmark: ['El museo', `<rect x="-18" y="-4" width="36" height="22" fill="#fff"/><path d="M-22 -4 L0 -20 L22 -4z" fill="var(--t2)"/><rect x="-12" y="0" width="4" height="18" fill="var(--t1)"/><rect x="8" y="0" width="4" height="18" fill="var(--t1)"/>`] },
  { name: 'Diferencias sin Fin', c: '#F76707', theme: ['#FFC078', '#7048E8', '#FFF3BF'],
    intro: 'Trueque sigue pintando parejas de dibujos para quien quiera más. Niveles sin fin con todas las reglas mezcladas.',
    scene: () => times(30, i => `<circle cx="${(i * 97) % 400}" cy="${(i * 53) % 110 + 6}" r="${1.5 + i % 3}" fill="${['#FF6B6B', '#FFD43B', '#4C8DFF', '#51CF66', '#fff'][i % 5]}"/>`) + `<path d="M0 130 Q200 100 400 130 V160 H0Z" fill="var(--t2)"/>`,
    decos: [W_TWIN('#FF6B6B', '#4C8DFF'), W_GLASS('var(--t2)'), W_STAR('#FFD43B'), W_FRAME('var(--t1)')], landmark: ['', ''] },
];
const sceneSVG = (w, extra = '') => `<svg viewBox="0 0 400 160" preserveAspectRatio="xMidYMax slice">${WORLD_DATA[w].scene()}${extra}</svg>`;
// Lupe, la lince de buen ojo (misma estructura que usan las animaciones del armazón: <g class="gust"><g>…</g></g>)
const MASCOT = away => `<g class="gust${away ? ' away' : ''}"><g>` +
  `<path d="M-15 -8 L-13 -26 L-5 -14z M15 -8 L13 -26 L5 -14z" fill="#E0A35C" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/><path d="M-13 -26v-5M13 -26v-5" stroke="#3B2A20" stroke-width="2" stroke-linecap="round"/>` +
  `<path d="M-18 0 Q-20 -16 0 -17 Q20 -16 18 0 Q20 14 0 17 Q-20 14 -18 0z" fill="#E0A35C" stroke="#fff" stroke-width="3"/>` +
  `<path d="M-18 6 l-6 3 l6 1 M18 6 l6 3 l-6 1" fill="#FFF3E0" stroke="#3B2A20" stroke-width="1"/><ellipse cy="9" rx="8" ry="6" fill="#FFF3E0"/>` +
  `<circle cx="-7" cy="-2" r="4.2" fill="#fff"/><circle cx="7" cy="-2" r="4.2" fill="#fff"/><circle cx="-6.5" cy="-1.5" r="2.4" fill="#2B5D34"/><circle cx="7.5" cy="-1.5" r="2.4" fill="#2B5D34"/>` +
  `<path d="M-2 5 h4 l-2 2.5z" fill="#C2255C"/><path d="M-4 10 q4 3 8 0" stroke="#3B2A20" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
  `<circle cx="-12" cy="7" r="2.4" fill="#FF8FAB" opacity=".7"/><circle cx="12" cy="7" r="2.4" fill="#FF8FAB" opacity=".7"/></g></g>`;
if (typeof module !== 'undefined') module.exports = { WORLD_DATA, sceneSVG, MASCOT };
