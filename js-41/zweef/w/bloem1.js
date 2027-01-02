// Wereld 1, level 1: Stampen en Bloeien. Eén idee: waar je stampt gaat de tuin open.
// Laten zien: een knop tilt je op. Draaien: één stamp wekt een rij, en ze gaan weer dicht. Knippen: wie springt op het moment dat hij landt, wekt twee keer zo ver.
// Samen: bladeren in een schacht. Groot slot: de moederknop. Vier knoppen, en het hele eiland vouwt open en stijgt door de wolken.
import { e, r, rij, boog, kring, klok, knop, peul } from '../bouwtaal.js';
const { sin, cos, PI } = Math, H = PI / 2, SX = 124.6, MX = 148, MY = 21, MR = 9.5, TOP = MY + 26;
/// De schacht: bladeren om en om aan de linker- en de rechtermuur.
const BLAD = [[-1.25, 11.1], [1.25, 13.4], [-1.25, 15.7], [1.25, 18], [-1.25, 20.2]];
const M4 = [0, 1, 2, 3].map((i) => { const a = i * H + PI / 4; return [MX + sin(a) * MR * .74, cos(a) * MR * .74]; });
export default { naam: ['Stampen en Bloeien', 'Stomp and Bloom'], wereld: 'bloem', begin: [-5, 0, 1, H], tijd: 105, toren: { x: SX, z: 0, r: 5, y0: 10.6, y1: 21.6, a: 15.5, k: .3, h: PI }, lied: 'bloem',
  oog: [{ x: -8, y: 0, z: 0, h: PI * .84, k: .36, a: 13 }, { x: 14, y: 0, z: 0, h: PI * .84, k: .38, a: 13.5 }, { x: 22, y: 5, z: 0, h: PI * .84, k: .42, a: 14 }, { x: 33, y: 5, z: 0, h: PI * .74, k: .42, a: 14.5 }, { x: 57, y: 5, z: 0, h: PI * .74, k: .44, a: 15 }, { x: 68, y: 5, z: 0, h: PI * .86, k: .4, a: 14 }, { x: 84, y: 6.5, z: -1, h: PI * .76, k: .42, a: 14.5 }, { x: 108, y: 9.5, z: 0, h: PI * .8, k: .42, a: 15 }, { x: 117, y: 9.5, z: 0, h: PI * .9, k: .36, a: 15 },
    { x: SX, y: 11, z: 0, h: PI * .96, k: .3, a: 15.5 }, { x: SX, y: 21, z: 0, h: PI * .94, k: .32, a: 15.5 }, { x: 131, y: 23, z: 0, h: PI * .84, k: .42, a: 15 }, { x: MX - 6, y: MY, z: 0, h: PI * .82, k: .5, a: 18 }, { x: MX, y: MY + 6, z: 0, h: PI * .84, k: .42, a: 19 }, { x: MX, y: TOP - 4, z: 0, h: PI * .8, k: .4, a: 19 }, { x: MX + 6, y: TOP, z: 0, h: PI * .78, k: .46, a: 18 }, { x: 172, y: TOP - 4, z: 0, h: PI * .78, k: .5, a: 17 }],
  grond: [
    // het begin: een wei met een heuvel
    e(6.5, 0, 0, 17, 8, { d: 4, rond: 5 }), r(1.5, -3.6, .02, 4.2, { d: 1.2, bol: 1.7, wortel: 0 }), e(28, -1, 5, 5.2, 7, { d: 9, rond: 2 }), e(28, -11.6, 1.6, 4.4, 2, { d: 3 }),
    e(64, 0, 5, 6, 6, { d: 4, rond: 3.4 }), e(79, -2, 6.5, 4.5, 5, { d: 5, rond: 2.4 }), e(80, 8.2, 1.4, 3.4, 2.2, { d: 2.6 }), r(56, 13, 1.2, 4, { d: 3 }),
    // de schacht: twee muren, vier meter uit elkaar, open naar het oog toe
    e(116.6, 0, 9.5, 8.2, 6, { d: 4, rond: 3.4 }), e(SX - 3.4, -.4, 24, 1.4, 2.8, { d: 9.6, rond: .8 }), e(131.4, 0, 22.4, 4.8, 4.6, { d: 17, rond: 1.4 }) ],
  dingen: [
    { n: 'bord', x: 15.4, y: 0, z: -3.6, h: -.3, tekst: ['Buk in de lucht: stampen! Dan gaan de knoppen open.', 'Crouch in the air: stomp! Then the buds open.'] },
    peul(5.6, 2.35, 2), peul(6.75, 2.35, 2, { in: 'dauw' }), peul(7.9, 2.35, 2, { aantal: 5 }),
    knop(20.3, 0, 0, { groei: 4.6, duur: 6 }), knop(26.4, 1.6, -11.6, { groei: 4.4, duur: 6 }), klok(30, 2.9, -11.6, 0),
    { n: 'bord', x: 31, y: 5, z: -3.2, h: -.2, tekst: ['Eén stamp wekt de hele rij.', 'One stomp wakes the whole row.'] },
    knop(39, 4.3, 0, { groep: 'a', duur: 8 }), knop(46.2, 4.8, -.6, { groep: 'a', duur: 8 }), knop(53.4, 4.6, .4, { groep: 'a', duur: 8 }), knop(47.6, 7.2, -6, { duur: 6 }), klok(47.6, 10.4, -6, 1),
    { n: 'wacht', x: 60.6, y: 5, z: 2.4, h: H }, peul(63, 7.35, -1.5, { in: 'dauw' }), { n: 'duo', a: [61.4, 5, -4.2], b: [67.4, 5, -4.2] },
    { n: 'bord', x: 80.6, y: 6.5, z: -5.2, h: -.2, tekst: ['Spring precies als je landt: dan bloeit het twee keer zo ver.', 'Jump exactly as you land: the bloom goes twice as far.'] },
    knop(90.6, 6, -1, { duur: 4.8 }), knop(97.4, 7, .4, { duur: 4.8 }), knop(104, 8.2, -.4, { duur: 4.8 }),
    knop(73.4, .8, 11, { groep: 'm', duur: 9 }), knop(65.6, .6, 12.6, { groep: 'm', duur: 9 }), { n: 'maan', x: 55.2, y: 1.2, z: 13 },
    { n: 'wacht', x: 111.4, y: 9.5, z: 2.8, h: H },
    ...BLAD.map(([dx, y], i) => knop(SX + dx, y, -.3, { groep: 's', wacht: .16, keten: 6, duur: 9, r: 1.15, op: y - .3, i_: i })), klok(SX - 3.4, 31.2, -.4, 2),
    { n: 'wacht', x: 129.4, y: 22.4, z: 2.6, h: H }, { n: 'moeder', x: MX, y: MY, z: 0, r: MR, hoog: TOP - MY },
    { n: 'doel', x: 172, y: TOP - 4, z: 0 } ],
  beesten: [{ n: 'bolletje', x: 9, z: -1, h: -H }, { n: 'bolletje', x: 14, z: -3.4, h: H }, { n: 'bolletje', x: 19.6, z: .8, h: H }, { n: 'bolletje', x: 28, z: -3, h: H }, { n: 'bolletje', x: 29, z: 1.4, h: -H }, { n: 'krulneus', x: 67, z: -1.4, h: -H }, { n: 'erwtje', x: 77, z: 0, h: -H }, { n: 'zoemel', x: 94, y: 9.8, z: -.4, h: -H }, { n: 'bolletje', x: 113, z: -2, h: -H }, { n: 'prik', x: 117, z: 2.4, h: -H },
    { n: 'zoemel', x: SX, y: 14.4, z: 1.6, h: 0, pad: (t) => ({ x: 1.3 * sin(t * 1.1) }) }, { n: 'zoemel', x: SX, y: 19.2, z: -1.8, h: 0, pad: (t) => ({ x: -1.3 * sin(t * 1.3) }) }, { n: 'bolletje', x: 133, z: -1.6, h: H },
    { n: 'zoemel', x: MX - 3, y: MY + 12.6, z: 3, h: 0, pad: (t) => ({ x: 2 * sin(t * .8) }) }, { n: 'zoemel', x: MX + 4, y: MY + 18.8, z: -3, h: 0, pad: (t) => ({ z: 2 * sin(t * .9) }) }],
  zaden: [...rij([-2, .8, 2.6], [4, .8, 2.6], 5), ...boog([-1, 1.2, -3.6], [4, 1.2, -3.6], 5, 1.6), ...rij([9.4, .8, .6], [13, .8, .6], 4), ...rij([20.3, 2.2, 0], [20.3, 5.6, 0], 4), ...rij([24.6, 5.8, 0], [31, 5.8, 0], 5), ...rij([28, 4.4, -9], [28, 2.6, -10.4], 3), ...boog([34, 6.4, 0], [38, 6.2, 0], 4, 1.6), ...kring(39, 5.9, 0, 1.2, 4), ...boog([41.4, 6.6, 0], [44.6, 6.8, -.4], 3, 1.4), ...kring(46.2, 6.4, -.6, 1.2, 4), ...boog([48.6, 6.8, -.4], [51.6, 6.8, .2], 3, 1.4), ...kring(53.4, 6.2, .4, 1.2, 4), ...rij([62, 5.8, 1], [66, 5.8, 2.6], 4), ...boog([70.6, 6.6, -.6], [74, 8, -1.4], 4, 1.4), ...rij([80, 5.8, 3.6], [80, 2.6, 6.6], 4), ...rij([78.6, 2.2, 8.2], [81.4, 2.2, 8.2], 3), ...kring(73.4, 2.4, 11, 1.2, 4), ...kring(65.6, 2.2, 12.6, 1.2, 4), ...boog([85, 8, -1.4], [89, 8, -1], 4, 1.4), ...boog([92.6, 8.6, -.6], [95.6, 9.2, 0], 3, 1.6), ...boog([99.4, 9.4, .2], [102.4, 9.8, 0], 3, 1.6), ...rij([112, 10.3, 0], [118, 10.3, 0], 5),
    ...BLAD.map(([dx, y]) => [SX + dx, y + 1.7, -.3]), ...rij([SX - 3.4, 25.6, -.4], [SX - 3.4, 29.6, -.4], 4), ...rij([129, 23.2, 0], [134, 23.2, 0], 4), ...M4.flatMap(([x, z]) => kring(x, MY + .9, z, 1.6, 4)), ...[8, 13, 18, 23].flatMap((h, i) => kring(MX, MY + h + 1.8, 0, 3 + i, 6 + i, i * .5)), ...boog([MX + 10, TOP + 2, 0], [169, TOP, 0], 6, 1.8)],
  deco: [['tulp', 24, 5, -6.4, 0, 1], ['madelief', 31.6, 5, -6.6, 1, 1.1], ['klokje', -7.4, 0, -5, .4, 1.1], ['sierui', 12.6, 0, -6.6, 1, .8], ['klaproos', 18.4, 0, -6.4, 2, 1], ['varen', -4, 0, 5.8, 0, 1], ['grootblad', 16.6, 0, 6.2, 1, .7], ['kei0', 10.6, 0, 6.2, 0, 1], ['kei1', 32, 5, 4.6, 0, .9], ['bloesem', 58.8, 5, -2, 0, .9], ['varen', 68.4, 5, 4.2, 2, .9], ['tulp', 82.4, 6.5, -5.8, 1, .8], ['klokje', 76, 6.5, -5.8, 2.6, .9], ['klokje', 54, 1.2, 10.4, 0, .8], ['grootblad', 58.6, 1.2, 14.6, 2, .7], ['madelief', 113.6, 9.5, -4.8, 0, 1], ['klaproos', 110.2, 9.5, -4.4, 3, 1], ['varen', 122.6, 9.5, -4.6, 1, 1], ['kei0', 119.6, 9.5, 4.8, 1, .9], ['tulp', 134.4, 22.4, -3.6, 0, .9], ['klokje', 128, 22.4, -3.6, 1, .8]],
  route: [[13, 0, 0], [17, 0, 0, 'stamp'], [20.3, 5.3, 0], [27, 5, 0], [31.6, 5, 0, 'stamp'], [39, 5, 0], [46.2, 5.5, -.6], [53.4, 5.3, .4], [60, 5, 1], [69, 5, 1.6], [76, 6.5, -1.4], [82.6, 6.5, -1.4, 'ster'], [90.6, 6.7, -1], [97.4, 7.7, .4, 'stamp'], [104, 8.9, -.4], [111, 9.5, 0], [SX, 9.5, 1.2, 'stamp'], ...BLAD.map(([dx, y]) => [SX + dx, y + .72, -.3]), [128.4, 22.4, 0], [134.6, 22.4, 0], [MX - 7.4, MY, 0], ...M4.map(([x, z]) => [x, MY, z, 'stamp']), [MX, TOP, 0, 'stijg'], [MX + 8, TOP, 0], [172, TOP - 4, 0]],
  zij: { klok0: [[26, 5, -4], [28, 1.6, -11.6], [30, 1.6, -11.6]], klok1: [[46.2, 5.5, -.6, 'stamp'], [47.6, 7.9, -6], [47.6, 7.9, -6, 'hoog']], klok2: [[128.4, 22.4, 0], [SX - 3.4, 24, -.4, 'ster']], geheim: [[80, 6.5, 2.2], [80, 1.4, 8.2], [78, 1.4, 9, 'stamp'], [73.4, 1.5, 11], [65.6, 1.3, 12.6], [55.2, 1.3, 13]] },
};
