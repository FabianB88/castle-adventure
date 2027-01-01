// Wereld 1, tussenbaas: De Driekrul. Drie slaperige neuzen, één kruin. Zijn eigen neus brengt je naar boven.
import { e, r, rij, boog, kring } from '../bouwtaal.js';
const { PI } = Math, H = PI / 2, X = 50;
export default { naam: ['De Driekrul', 'The Triple Curl'], wereld: 'bloem', begin: [-4, 0, 1, H], tijd: 100, lied: 'baas', wolken: -10, onder: -12, dicht: undefined,
  arena: { x: X, z: 0, y: 1.6, r: 15, h: PI * .82, k: .46, a: 22.5, ruim: 5 },
  oog: [{ x: -7, y: 0, z: 0, h: PI * .8, k: .36, a: 14 }, { x: 14, y: 1, z: 0, h: PI * .74, k: .38, a: 16 }, { x: 28, y: 2, z: 0, h: PI * .76, k: .4, a: 17 }, { x: X, y: 1.6, z: 0, h: PI * .82, k: .46, a: 19 }],
  grond: [e(1, 0, 0, 9, 6.6, { d: 5, rond: 4 }), r(14.4, -2.2, 1, 2.6, { d: 5 }), r(20.6, 1.8, 2, 2.4, { d: 6 }), e(29, 0, 2, 4.6, 5, { d: 6, rond: 3 }), r(X, 0, 1.6, 14, { d: 8, wortel: 7 })],
  dingen: [{ n: 'bord', x: -.6, y: 0, z: -4.4, h: -.2, tekst: ['Ligt zijn neus stil? Spring erop en land op zijn kruin!', 'Is his nose lying still? Hop on it and land on his crown!'] }, { n: 'wacht', x: 29, y: 2, z: 3.4, h: H }, { n: 'driekrul', x: X, y: 1.6, z: 0 }, { n: 'doel', x: X, y: 2.9, z: 0, wacht: true },
    { n: 'dauw', x: X + 8, y: 2.6, z: -8.4 }, { n: 'dauw', x: X - 7.6, y: 2.6, z: 8.8 }],
  beesten: [{ n: 'bolletje', x: 5, z: 1, h: -H }, { n: 'krulneus', x: 28.6, z: -2.4, h: -H }],
  zaden: [...rij([-2, .8, 1], [7, .8, 0], 6), ...boog([9.6, 1.4, -.6], [14.4, 2.2, -2.2], 3, 1.6), ...boog([16, 2.4, -1.4], [20.6, 3.2, 1.8], 3, 1.6), ...kring(29, 2.8, 0, 1.6, 6), ...boog([33.4, 2.8, 0], [37.6, 2.6, 0], 4, 1.8), ...kring(X, 2.4, 0, 11.6, 24)],
  deco: [['tulp', -5.6, 0, -4, .4, .9], ['varen', -4, 0, 5, 0, .9], ['klokje', 5.6, 0, -4.8, 1, .9], ['madelief', 7, 0, 4.6, 1, .8], ['sierui', 26.4, 2, -3.6, 1, .8], ...Array.from({ length: 11 }, (_, i) => { const a = PI * .62 + i / 10 * PI * 1.36; return [['klaproos', 'varen', 'tulp', 'klokje', 'varen', 'madelief'][i % 6], X - Math.cos(a - H) * 12.8 * (a > 9 ? 0 : 1), 1.6, -Math.abs(Math.sin(a - H)) * 12.8 - .2, i, .8 + (i % 3) * .15]; })],
  route: [[7, 0, 0], [14.4, 1, -2.2], [20.6, 2, 1.8], [29, 2, 1], [38.4, 1.6, 0], [X, 2.9, 0, 'baas']], zij: { klok0: [], klok1: [], klok2: [], geheim: [] } };
