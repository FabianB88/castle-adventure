// Wereld 3, tussenbaas: Brom de Bromtol. Hij draait met de schijf mee. Draait de schijf tegen hem in, dan verliest hij vaart en gaat hij wiebelen.
import { e, rij, boog, kring } from '../bouwtaal.js'; import '../uurwerk.js'; import { RAD } from '../uurwerk.js';
const { PI } = Math, H = PI / 2, X = 58, Y = 8, R = RAD.xl.r;
export default { naam: ['Brom de Bromtol', 'Hum the Humming Top'], wereld: 'uur', begin: [-4, 2, 1, H], tijd: 120, lied: 'uurbaas', onder: -14, wolken: -12,
  arena: { x: X, z: 0, y: Y + 1, r: R + 1.4, h: PI * .9, k: .62, a: 23, ruim: 5 },
  oog: [{ x: -7, y: 2, z: 0, h: PI * .84, k: .36, a: 15 }, { x: 13, y: 4, z: 0, h: PI * .82, k: .36, a: 17 }, { x: 30, y: 7, z: 0, h: PI * .86, k: .38, a: 18 }, { x: 44, y: 8.6, z: 0, h: PI * .88, k: .42, a: 19 }, { x: X, y: Y + 1, z: 0, h: PI * .9, k: .62, a: 23 }],
  grond: [e(1, 0, 2, 9, 6.6, { d: 11, rond: 3.4 }), e(28.4, 0, 6.6, 4.6, 5, { d: 13, rond: 2.6 }), e(40.6, 0, 8.4, 3.6, 4.4, { d: 13, rond: 2.2 })],
  dingen: [{ n: 'bord', x: -.6, y: 2, z: -4.4, h: -.2, tekst: ['Brom draait mee met zijn schijf. Heen of terug, dat bepaal jij!', 'Hum spins along with his disc. Which way it turns is up to you!'] }, { n: 'werk', id: 'a', dir: 1 }, { n: 'tandrad', werk: 'a', x: 14.4, y: 3.4, z: 0 }, { n: 'tandrad', werk: 'a', maat: 's', om: -1, x: 20.7, y: 5, z: 0 },
    { n: 'wacht', x: 40.6, y: 8.4, z: 3, h: H }, { n: 'bord', x: 42.6, y: 8.4, z: -3, h: -.2, tekst: ['Draait de schijf tegen hem in? Dan gaat hij wiebelen. Spring dan op zijn knop!', 'Disc turning against him? Then he starts to wobble. Jump on his knob!'] },
    { n: 'werk', id: 'k', dir: 1 }, { n: 'tandrad', werk: 'k', maat: 'xl', x: X, y: Y, z: 0, dik: 1.1 }, { n: 'bromtol', werk: 'k', x: X, y: Y, z: 0 }, { n: 'doel', x: X, y: Y + .1, z: 0, wacht: true, kort: true }, { n: 'dauw', x: X + 7, y: Y + 1, z: -6 }, { n: 'dauw', x: X - 4, y: Y + 1, z: 7.6 }],
  beesten: [{ n: 'tikkever', x: 5, z: 1, h: -H }, { n: 'trommelaar', x: 29.4, y: 6.6, z: -2.6, h: -H }],
  zaden: [...rij([-2, 2.8, 1], [7, 2.8, 0], 6), ...kring(14.4, 4.2, 0, 2.6, 7), ...kring(20.7, 5.8, 0, 1.4, 5), ...boog([32.4, 7.8, 0], [37.6, 9.4, 0], 4, 1.2), ...kring(X, Y + .8, 0, 8.6, 18)],
  deco: [], route: [[7, 2, 0], [14.4, 3.4, 0, 'werk'], [20.7, 5, 0, 'werk'], [28.4, 6.6, 0, 'werk'], [40.6, 8.4, 0], [X - 8, Y, 0], [X, Y + .1, 0, 'baas']], zij: { klok0: [], klok1: [], klok2: [], geheim: [] } };
