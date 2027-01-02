// De Maantuin: het geschenk voor wie een maanbloem vindt. Dertig tellen, een tuin vol zaden, en niemand die bijt.
import { e, r, rij, boog, kring, knop, peul } from '../bouwtaal.js';
const { PI, sin, cos } = Math, S = []; for (let i = 0; i < 5; i++) S.push(...kring(0, .9, 0, 3 + i * 2, 6 + i * 3, i));
export default { naam: ['De Maantuin', 'The Moon Garden'], wereld: 'maan', begin: [0, 0, 5, PI], duur: 32, lied: 'bloem', alles: true,
  oog: [{ x: -14, y: 0, z: 0, h: PI * .97, k: .5, a: 19 }, { x: 0, y: 0, z: 0, h: PI, k: .5, a: 19 }, { x: 14, y: 0, z: 0, h: PI * 1.03, k: .5, a: 19 }],
  grond: [r(0, 0, 0, 13.4, { d: 5 }), r(-6.4, -5.4, .02, 4.6, { d: 1.2, bol: 1.9, wortel: 0 }), e(8.4, -5.4, 2.6, 3.4, 2.6, { d: 3, rond: 1.8 }), r(9.6, 5, 1.4, 2.4, { d: 2 }), r(-17.6, 2, 1.6, 2.6, { d: 4 }), r(17.8, -1, 4.4, 2.6, { d: 6 }), r(0, -17.6, 5, 3, { d: 7 })],
  dingen: [knop(0, 0, 0, { groei: 4.6, duur: 5, groep: 'm', keten: 40, wacht: .3 }), knop(-7.4, 0, 6, { groep: 'm', duur: 8 }), knop(4, 0, -9.6, { groep: 'm', groei: 3, duur: 8 }), { n: 'veer', x: 12, y: 0, z: 1, hoog: 6.4 }, { n: 'veer', x: -12, y: 0, z: 1.4, hoog: 5 }, peul(-2, 2.35, 7.6, { aantal: 6 }), peul(-.9, 2.35, 7.6, { aantal: 6 }), peul(.2, 2.35, 7.6, { aantal: 6 }), { n: 'pluis', route: [[0, 7.4, -14.6], [-8, 9, -10], [-13, 8, -2], [-10, 6, 6]], v: 6 }],
  beesten: [{ n: 'erwtje', x: 5, z: 8, h: PI }],
  zaden: [...S, ...kring(-6.4, 2.8, -5.4, 1.6, 6), ...rij([6, 3.4, -5.4], [11, 3.4, -5.4], 6), ...kring(9.6, 2.2, 5, 1.3, 6), ...kring(-17.6, 2.4, 2, 1.5, 7), ...kring(17.8, 5.2, -1, 1.5, 7), ...kring(0, 5.8, -17.6, 1.9, 9), ...rij([0, 2, 0], [0, 7, 0], 6), ...boog([12.6, 3, 1], [17, 6, -.6], 5, 1.4), ...boog([-12.6, 2.6, 1.4], [-16.4, 3.4, 2], 4, 1.4), ...rij([-6, 7.6, -11.4], [-13, 6.6, -1], 6)],
  deco: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [['klokje', 'madelief', 'tulp', 'sierui'][i % 4], sin(i * PI / 4 + .3) * 12, 0, cos(i * PI / 4 + .3) * 12 * (Math.cos(i * PI / 4 + .3) > .3 ? 0 : 1) - (Math.cos(i * PI / 4 + .3) > .3 ? 11.6 : 0), i, .7]).filter((q) => q[3] < -3),
  route: [] };
