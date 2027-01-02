// Wereld 2, de baas: Kapitein Kruimel. Zijn schip is een theepot, en die gaat alleen open als de zee hoog staat. Een ronde wafelkade, drie steigers, drie kranen, en de zee zelf als wapen.
import { e, r, rij, boog, kring } from '../bouwtaal.js'; import { zee } from '../koek.js'; import { ZEE } from '../bazen2.js';
const { PI, sin, cos } = Math, H = PI / 2, X = 62, Q = 6, BODEM = -1.6, N = 30, TAU = PI * 2, op = (h, s, dx = 0) => [X + sin(h) * s + cos(h) * dx, cos(h) * s - sin(h) * dx];
/// De drie steigers: naar de ingang, en links- en rechtsachter. Daartussen een trede van biscuit, een vlot en een bruistablet op de bodem.
const S = [0, 1, 2].map((i) => -H + i * TAU / 3), W = { verf: 'wafel', kaal: true, wortel: 0 };
const kade = Array.from({ length: N }, (_, i) => { const h = i / N * TAU, [x, z] = op(h, 13.2); return e(x, z, Q, 13.2 * Math.tan(PI / N) + .14, 1.75, { h, d: 1.1, rond: .12, ...W }); });
const steiger = S.map((h) => { const [x, z] = op(h, 9); return e(x, z, Q, 1.7, 3, { h, d: 1, rond: .3, ...W }); }), trede = S.map((h) => { const [x, z] = op(h + .5, 9.7); return r(x, z, 2.5, 1.9, { d: 4.4, rond: .3, wortel: 0 }); });
/// Zoute stokjes: daar staat de kade op.
const palen = Array.from({ length: 12 }, (_, i) => { const [x, z] = op(-H + (i + .5) * TAU / 12, 13.2); return r(x, z, Q - 1, .42, { d: 7.2, rond: .1, verf: 'stok', kaal: true, wortel: 0 }); });
const bij = (n, dh, s, y, o) => S.map((h, i) => { const [x, z] = op(h + dh, s); return { n, x, y, z, ...o?.(i, h) }; });
export default { naam: ['Kapitein Kruimel', 'Captain Crumble'], wereld: 'koek', begin: [-4, 2.4, 1, H], tijd: 180, lied: 'kapitein', wolken: null, onder: -16,
  water: [zee({ eb: ZEE.laag, vloed: ZEE.hoog, eigen: (K) => K.kruimel?.s.peil ?? ZEE.laag }, { diep: 12 })],
  arena: { x: X, z: 0, y: Q + 1, r: 15.6, h: PI * .92, k: .58, a: 25, ruim: 6 },
  oog: [{ x: -7, y: 2.4, z: 0, h: PI * .84, k: .36, a: 15 }, { x: 14, y: 4, z: 0, h: PI * .84, k: .38, a: 17 }, { x: 33, y: 8, z: 0, h: PI * .86, k: .42, a: 19 }, { x: X, y: Q + 1, z: 0, h: PI * .92, k: .58, a: 24 }],
  grond: [e(1, 0, 2.4, 9, 6.6, { d: 12, rond: 4 }), r(14.4, -2.2, 4, 2.5, { d: 13 }), r(21, 1.8, 5.8, 2.4, { d: 15 }), e(31.4, 0, 8.4, 5.4, 5, { d: 18, rond: 3 }), e(42.6, 0, 7.4, 3.2, 1.7, { d: 1, rond: .3, ...W }), r(X, 0, BODEM, 18, { d: 4, wortel: 0 }), ...kade, ...steiger, ...trede, ...palen],
  dingen: [{ n: 'bord', x: -.6, y: 2.4, z: -4.4, h: -.2, tekst: ['Haven van Kapitein Kruimel. Gesloten bij eb!', 'Harbour of Captain Crumble. Closed at low tide!'] }, { n: 'wacht', x: 31.4, y: 8.4, z: 3.4, h: H }, { n: 'bord', x: 34.6, y: 8.4, z: -3.6, h: -.2, tekst: ['Zijn deksel gaat pas open als de zee hoog staat. Wie laat hem stijgen?', 'His lid only opens when the sea is high. Who makes it rise?'] },
    { n: 'kruimel', x: X, y: 0, z: 0 }, ...bij('stopkraan', 0, 13.5, Q, (i, h) => ({ h: h + PI, nr: i })), ...bij('spek', 1.32, 9, 0, () => ({ r: 1.6 })), ...bij('bruis', .92, 8.6, BODEM, () => ({ stil: true, duur: 5, ronde: 1.9, top: 15.4 })),
    { n: 'doel', x: X, y: ZEE.hoog + 3.4, z: 0, wacht: true, kort: true }, ...bij('dauw', .5, 9.7, 3.4)],
  beesten: [{ n: 'soesje', x: 5, z: 1, h: -H }, { n: 'kaakje', x: 31, z: -2, h: -H }],
  zaden: [...rij([-2, 3.2, 1], [7, 3.2, 0], 6), ...boog([9.6, 3.8, -.6], [14.4, 5, -2.2], 3, 1.6), ...boog([16.4, 5.4, -1], [21, 6.8, 1.8], 3, 1.6), ...boog([23, 7.2, 1.4], [27.4, 9.4, 0], 3, 1.5), ...rij([38, 9, 0], [44, 8.2, 0], 4), ...kring(X, Q + .8, 0, 13.2, 36)],
  deco: [['theekop', 8, -4, -17, .4, 1.1], ['kers', -5, 2.4, -4.6, 0, 1], ['lolly', 6, 2.4, -5, 0, 1], ['cupcake', 28, 8.4, -3.6, 0, .9], ['zuurstok', 34.6, 8.4, 3.6, .4, .9], ['donut', 22, -1, -15, 0, 1.4], ['aardbei', X - 16, -2.4, -20, 0, 2.2], ['macaron', X + 14, -2.4, -20, 0, 2], ['theekop', X + 25, -3.4, -4, 1, 1.5],
    /* de haven achter de kade: groot gebak in zee, zodat er altijd iets te zien is achter de theepot */ ['cupcake', X - 4, -3.2, -30, .3, 5], ['donut', X - 15, -1.4, -27, .2, 3.4], ['kers', X + 9, -2.6, -27, .6, 4], ['cupcake', X + 23, -3.2, -26, 1, 4], ['macaron', X - 27, -2.6, -24, .3, 4], ['lolly', X + 15, -3, -23, .1, 4], ['zuurstok', X - 9, -3, -24, .5, 4], ['theekop', X + 2, -4, -44, 2, 3.4], ['aardbei', X + 32, -3, -14, .4, 3.4]],
  route: [[7, 2.4, 0], [14.4, 4, -2.2], [21, 5.8, 1.8], [31.4, 8.4, 0], [42.6, 7.4, 0], [X - 13.2, Q, 1.9], [X, ZEE.hoog + 3.4, 0, 'baas']], zij: { klok0: [], klok1: [], klok2: [], geheim: [] } };
