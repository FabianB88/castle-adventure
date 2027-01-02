// Wereld 4, tussenbaas: Koning Donker. Eén lamp blaast hij uit. Van twee tegelijk wordt hij slaperig, en dan is zijn buik voor jou.
import { e, r, rij, kring } from '../bouwtaal.js'; import '../donker.js'; import '../bazen4.js';
const { PI, sin, cos } = Math, H = PI / 2, X = 58, Y = 6, R = 13, hoed = (x, y, z, o = {}) => ({ n: 'hoed', x, y, z, ...o }), LAMP = [0, 1, 2].map((i) => { const a = -H + i * PI * 2 / 3 + PI / 3; return { n: 'lampzwam', x: X + sin(a) * 8.6, y: Y, z: cos(a) * 8.6, duur: 15, r: 10.6, maat: 1.25 }; });
export default { naam: ['Koning Donker', 'King Gloom'], wereld: 'diep', begin: [-4, 2, 1, H], tijd: 120, lied: 'diepbaas', onder: -12, wolken: -14,
  arena: { x: X, z: 0, y: Y + 1, r: R + 1.4, h: PI * .9, k: .66, a: 24, ruim: 5 },
  oog: [{ x: -7, y: 2, z: 0, h: PI * .84, k: .36, a: 15 }, { x: 14, y: 3, z: 0, h: PI * .82, k: .38, a: 18 }, { x: 34, y: 5, z: 0, h: PI * .86, k: .4, a: 18 }, { x: 44, y: 6, z: 0, h: PI * .88, k: .46, a: 20 }, { x: X, y: Y + 1, z: 0, h: PI * .9, k: .66, a: 24 }],
  grond: [e(1, 0, 2, 9, 6.6, { d: 10, rond: 3.4 }), e(34, 0, 5, 5, 5.4, { d: 10, rond: 2.8 }), r(X, 0, Y, R, { d: 13 })],
  dingen: [{ n: 'bord', x: -.6, y: 2, z: -4.4, h: -.2, tekst: ['De Koning is bang in het licht, maar één lamp blaast hij uit.', 'The King is shy of light, but a single lamp he blows out.'] }, { n: 'lampzwam', x: 7.4, y: 2, z: -2, duur: 12, r: 20 }, hoed(13.4, 2.8, 0, { r: 1.8 }), hoed(17.8, 3.4, .8, { r: 1.7 }), hoed(22, 4, -.4, { r: 1.7 }), hoed(26, 4.6, 0, { r: 1.7 }),
    { n: 'wacht', x: 34, y: 5, z: 3.4, h: H }, { n: 'bord', x: 35.6, y: 5, z: -3.6, h: -.2, tekst: ['Twee lampen tegelijk op hem, en hij valt in slaap. Spring dan op zijn buik!', 'Two lamps on him at once, and he falls asleep. Then jump on his belly!'] }, { n: 'lampzwam', x: 38, y: 5, z: -2, aan: 1, r: 9 }, hoed(42.4, 5.6, 0, { r: 1.6 }),
    ...LAMP, { n: 'moederlamp', x: X, y: Y + 22, z: -12, r: 60 }, { n: 'koning', x: X, y: Y, z: 0, R }, { n: 'doel', x: X, y: Y + .1, z: 0, wacht: true, kort: true }, { n: 'dauw', x: X + 10.4, y: Y + 1, z: -4.6 }, { n: 'dauw', x: X - 3, y: Y + 1, z: 10.6 }],
  beesten: [{ n: 'donkerling', x: 33, y: 5, z: -1.4, h: -H }],
  zaden: [...rij([-2, 2.8, 1], [6, 2.8, 0], 5), ...rij([13.4, 3.7, 0], [26, 5.5, 0], 7), ...kring(X, Y + .8, 0, 10.6, 18)],
  deco: [], route: [[7.2, 2, .4, 'stamp'], [13.4, 2.8, 0], [17.8, 3.4, .8], [22, 4, -.4], [26, 4.6, 0], [31.4, 5, 0], [37.6, 5, 0], [42.4, 5.6, 0], [X - 10.6, Y, 0], [X, Y + .1, 0, 'baas']], zij: { klok0: [], klok1: [], klok2: [], geheim: [] } };
