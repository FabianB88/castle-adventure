// De Zwevende Werelden: de levels zijn gegevens. Hoogtes zijn bovenkanten, in meters. Eén renstap is 8 m per tel, een sprong komt 3 m hoog en 6,6 m ver.
import { e, r } from './bouwtaal.js'; import b1 from './w/bloem1.js'; import b2 from './w/bloem2.js'; import b3 from './w/bloem3.js'; import b4 from './w/bloem4.js'; import b5 from './w/bloem5.js'; import b6 from './w/bloem6.js'; import bd from './w/bloemdrie.js'; import bs from './w/bloemstrak.js'; import './bazen.js'; import './groot.js'; import './koek.js'; import maan from './w/maan.js'; import k1 from './w/koek1.js'; import k2 from './w/koek2.js';
const { sin, cos, PI } = Math;
export const LEVELS = {
  b1, b2, b3, b4, b5, b6, bd, bs, maan,
  k1, k2,
  /// Het proefveld: van alles om op te springen. Hier wordt het gevoel afgesteld, daarna pas komen de levels.
  weide: { naam: ['De Oefenwei', 'The Practice Meadow'], wereld: 'bloem', begin: [0, 0, 0, PI / 2], onder: -14,
    oog: [{ x: -8, z: 0, h: PI * .86, k: .40, a: 15 }, { x: 40, z: 0, h: PI * .86, k: .40, a: 15 }, { x: 74, z: -4, h: PI * .8, k: .42, a: 16 }, { x: 118, z: -8, h: PI * .86, k: .42, a: 16 }],
    grond: [
      e(4, 0, 0, 15, 9, { d: 3, rond: 5 }), r(-3, -4.4, .55, 2.6, { d: 1.2, bol: 1.1, wortel: 0 }), e(8, -5.4, 0, 3, 2.2, { d: 1, y0: -1, helling: 1.8, wortel: 0 }), e(13.2, -5.4, 1.8, 2.2, 2.2, { y0: -1, wortel: 0 }),
      // trapjes: 1, 2, 3 en 4 m hoog
      e(22.4, 3, 1, 2, 2.4), e(27.2, 3, 2.2, 2, 2.4), e(32, 3, 4.4, 2, 2.4), e(36.8, 3, 7.6, 2, 2.4, { d: 3 }),
      // gaten: 3, 5, 7 en 9 m
      e(22.4, -4, 0, 2, 2.4), e(31.4, -4, 0, 2, 2.4), e(42.4, -4, 0, 2, 2.4), e(55.6, -4, 0, 2.2, 2.4),
      // paaltjes
      r(46, 3, 4, .8, { d: 1.4 }), r(49.6, 2, 4.6, .8, { d: 1.4 }), r(53, 3.4, 5.2, .7, { d: 1.4 }), r(56.4, 2.2, 5.8, .7, { d: 1.4 }), e(42.4, 3, 5, 1.6, 2, { d: 2 }),
      // plein met een schacht om je tussen de muren omhoog te springen
      e(68, -3, 0, 7, 7, { d: 3, rond: 3 }), e(67.2, -7.2, 9, 1, 2.6, { y0: 0, d: 9, wortel: 0, rond: .5 }), e(72.6, -7.2, 9, 1, 2.6, { y0: 0, d: 9, wortel: 0, rond: .5 }), e(69.9, -11.4, 9, 4, 1.6, { d: 3 }),
      // bewegend: heen en weer, op en neer, draaiend
      e(80, -3, 0, 1.8, 1.8, { d: 1, baan: (t) => ({ x: 3.4 * sin(t * .9) }) }), e(91, -3, 0, 1.8, 1.8, { d: 1, baan: (t) => ({ y: 2.6 + 2.6 * sin(t * .8 - PI / 2) }) }), e(99, -6, 5, 5, 1.1, { d: 1, rond: .7, baan: (t) => ({ h: t * .5 }) }), e(110, -8, 5, 5, 5, { d: 3, rond: 3 }) ],
    zaden: [[5, 1.2, 3], [6.5, 2, 3], [8, 2.3, 3], [9.5, 2, 3], [11, 1.2, 3]] },
};
