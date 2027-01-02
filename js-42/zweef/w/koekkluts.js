// Wereld 2, tussenbaas: De Kluts. Een garde in een beslagkom zo groot als een plein. Hoe harder hij klopt, hoe hoger de melk langs de wand klimt, en jij klimt mee.
import { e, r, rij, boog, kring } from '../bouwtaal.js'; import { zee } from '../koek.js'; import { kom, KOM } from '../bazen2.js';
const { PI, sin, cos } = Math, H = PI / 2, X = 56, Y = 1, N = 26, rand = KOM.R + .75, top = Y + 8.2;
/// De wand van de kom: stukken porselein in een kring. De bovenkant is breed genoeg om op te lopen.
const wand = Array.from({ length: N }, (_, i) => { const h = i / N * PI * 2; return e(X + sin(h) * rand, cos(h) * rand, top, rand * Math.tan(PI / N) + .12, .75, { h, d: 9.4, rond: .1, verf: 'porselein', kaal: true, wortel: 0 }); });
export default { naam: ['De Kluts', 'The Whisk'], wereld: 'koek', begin: [-4, 2.2, 1, H], tijd: 120, lied: 'kapitein', wolken: null, onder: -16,
  water: [{ ...zee({ eb: -1.3, vloed: -.6, ronde: 20 }), vang: (x, z, y) => x > 12 && y < .6 }, kom(X, Y, 0)],
  arena: { x: X, z: 0, y: Y + 4, r: KOM.R + .4, h: PI * .94, k: .8, a: 26, ruim: 5 },
  oog: [{ x: -7, y: 2.2, z: 0, h: PI * .84, k: .36, a: 15 }, { x: 14, y: 4, z: 0, h: PI * .84, k: .38, a: 17 }, { x: 31, y: 7, z: 0, h: PI * .86, k: .42, a: 18 }, { x: X, y: Y + 4, z: 0, h: PI * .94, k: .74, a: 24 }],
  grond: [e(1, 0, 2.2, 9, 6.6, { d: 12, rond: 4 }), r(14.6, -2, 3.6, 2.5, { d: 13 }), r(21, 1.8, 5.4, 2.4, { d: 15 }), e(30.4, 0, 7.4, 4.8, 5, { d: 17, rond: 3 }), e(40, 0, top, 3.4, 2.6, { d: 3, rond: .6, verf: 'wafel', wortel: 0 }), r(X, 0, Y, KOM.R + .5, { d: 3, rond: .4, verf: 'porselein', kaal: true, wortel: 0 }), ...wand],
  dingen: [{ n: 'bord', x: -.6, y: 2.2, z: -4.4, h: -.2, tekst: ['Klopt hij? Dan klimt de melk. Blijf op je spekje!', 'When he whisks, the milk climbs. Stay on your marshmallow!'] }, { n: 'wacht', x: 30.4, y: 7.4, z: 3.4, h: H }, { n: 'bord', x: 33.4, y: 7.4, z: -3.4, h: -.2, tekst: ['Wordt hij duizelig? Spring op de rode knop!', 'Getting dizzy? Jump on the red knob!'] },
    { n: 'kluts', x: X, y: Y, z: 0 }, { n: 'doel', x: X, y: Y + KOM.peil + 1.5, z: 0, wacht: true, kort: true }, { n: 'dauw', x: X, y: top + 1, z: -rand }, { n: 'dauw', x: X, y: top + 1, z: rand }],
  beesten: [{ n: 'soesje', x: 5, z: 1, h: -H }, { n: 'kaakje', x: 30, z: -2, h: -H }],
  zaden: [...rij([-2, 3, 1], [7, 3, 0], 6), ...boog([9.6, 3.6, -.6], [14.6, 4.6, -2], 3, 1.6), ...boog([16.4, 5, -1], [21, 6.4, 1.8], 3, 1.6), ...kring(30.4, 8.2, 0, 2.6, 8), ...boog([35.4, 8.6, 0], [39.4, 10, 0], 4, 1.4), ...kring(X, top + .8, 0, rand, 28)],
  deco: [['theekop', 8, -3, -16, .4, 1.1], ['kers', -5, 2.2, -4.6, 0, 1], ['lolly', 6, 2.2, 4.8, 0, 1], ['cupcake', 27.4, 7.4, -3.6, 0, .9], ['zuurstok', 33.4, 7.4, 3.6, .4, .9], ['donut', 24, -1, 14, 0, 1.4], ['aardbei', X - 10, -2, -17, 0, 2.2], ['macaron', X + 12, -2, -16, 0, 2], ['theekop', X + 19, -3, 6, 1, 1.4], ['lepel', X + 10.6, 6, -10, .6, 1.3]],
  route: [[7, 2.2, 0], [14.6, 3.6, -2], [21, 5.4, 1.8], [30.4, 7.4, 0], [40, top, 0], [X - rand, top, 0], [X, Y + KOM.peil + .6, 0, 'baas']], zij: { klok0: [], klok1: [], klok2: [], geheim: [] } };
