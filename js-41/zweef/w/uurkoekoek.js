// Wereld 3, de baas: Mevrouw Koekoek. Een klok zo groot als een plein, met elf huisjes. Ze komt alleen tevoorschijn waar de wijzer net voorbij is.
import { e, rij, boog, kring } from '../bouwtaal.js'; import '../uurwerk.js'; import { KLOK } from '../bazen3.js';
const { PI, sin, cos } = Math, H = PI / 2, X = 60.4, Y = 12;
const huizen = Array.from({ length: 12 }, (_, u) => u).filter((u) => u !== KLOK.poort).map((u) => { const a = u * PI / 6; return { n: 'uurhuis', x: X + sin(a) * (KLOK.huis + .9), y: Y, z: cos(a) * (KLOK.huis + .9), h: a + PI, u }; });
export default { naam: ['Mevrouw Koekoek', 'Madam Cuckoo'], wereld: 'middernacht', begin: [-4, 2, 1, H], tijd: 180, lied: 'uurbaas', onder: -14, wolken: -12,
  arena: { x: X, z: 0, y: Y + 1, r: KLOK.R + 1, h: PI, k: .78, a: 27, ruim: 5 },
  oog: [{ x: -7, y: 2, z: 0, h: PI * .84, k: .34, a: 16 }, { x: 14, y: 6, z: 0, h: PI * .82, k: .34, a: 18 }, { x: 26, y: 9.6, z: 0, h: PI * .86, k: .38, a: 18 }, { x: 40, y: 12, z: 0, h: PI * .92, k: .5, a: 21 }, { x: X, y: Y + 1, z: 0, h: PI, k: .78, a: 27 }],
  grond: [e(1, 0, 2, 9, 6.6, { d: 11, rond: 3.4 }), e(25.6, 0, 9.8, 4.4, 5, { d: 14, rond: 2.6 }), e(39.8, 0, Y, 3.8, 4.4, { d: 14, rond: 2.2 }), e(45.8, 0, Y, 2.6, 1.7, { d: 1, rond: .3, wortel: 0, kaal: true, verf: 'kast' })],
  dingen: [{ n: 'klokkentoren', x: 18, y: -9, z: -30 }, { n: 'klokkentoren', x: 88, y: -4, z: -40, maat: 1.3 }, { n: 'bord', x: -.6, y: 2, z: -4.4, h: -.2, tekst: ['Mevrouw Koekoek slaapt nooit. Stilte graag!', 'Madam Cuckoo never sleeps. Quiet please!'] },
    { n: 'werk', id: 'a', dir: 1 }, { n: 'staprad', werk: 'a', x: 16, y: 6.4, z: 0, r: 4.6 }, { n: 'wacht', x: 39.8, y: Y, z: 3, h: H }, { n: 'bord', x: 41.8, y: Y, z: -3, h: -.2, tekst: ['Ze verschijnt waar de wijzer net geweest is. Stamp, en hij komt terug!', 'She appears where the hand has just been. Stomp, and it comes back!'] },
    { n: 'werk', id: 'k', dir: 1 }, { n: 'werk', id: 'k2', dir: -1 }, { n: 'klokplaat', x: X, y: Y, z: 0 }, { n: 'wijzer', werk: 'k', x: X, y: Y + KLOK.laag, z: 0, l: 12.4, b: .7, w: .62, spil: 0 }, { n: 'wijzer', werk: 'k2', x: X, y: Y + KLOK.hoog, z: 0, l: 7.6, b: .6, w: .62, a: 2, spil: 0 }, ...huizen,
    { n: 'mevrouw', werk: 'k', werk2: 'k2', x: X, y: Y, z: 0 }, { n: 'doel', x: X, y: Y + .1, z: 0, wacht: true, kort: true }, { n: 'dauw', x: X + 8, y: Y + 1, z: 6 }, { n: 'dauw', x: X - 6, y: Y + 1, z: -8 }],
  beesten: [{ n: 'tikkever', x: 5, z: 1, h: -H }, { n: 'zandloper', x: 26.6, y: 9.8, z: -3, h: 0, ver: 16, duur: 5 }],
  zaden: [...rij([-2, 2.8, 1], [7, 2.8, 0], 6), ...boog([11.6, 6, 0], [20.4, 11, 0], 6, 3), ...boog([29.6, 10.8, 0], [36.4, 13, 0], 5, 1.6), ...kring(X, Y + .7, 0, 9.4, 20)],
  deco: [], route: [[7, 2, 0], [22.6, 9.8, 0, 'werk'], [29, 9.8, 0], [39.8, Y, 0], [X - 9, Y, 0], [X, Y + .1, 0, 'baas']], zij: { klok0: [], klok1: [], klok2: [], geheim: [] } };
