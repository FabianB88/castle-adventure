// De Zwevende Werelden: de levels zijn gegevens. Hoogtes zijn bovenkanten, in meters. Eén renstap is 8 m per tel, een sprong komt 3 m hoog en 6,6 m ver.
import './tweetal.js'; import './finale1.js'; import { e, r } from './bouwtaal.js'; import b1 from './w/bloem1.js'; import b2 from './w/bloem2.js'; import b3 from './w/bloem3.js'; import b4 from './w/bloem4.js'; import b5 from './w/bloem5.js'; import b6 from './w/bloem6.js'; import bd from './w/bloemdrie.js'; import bs from './w/bloemstrak.js'; import './bazen.js'; import './groot.js'; import './koek.js'; import maan from './w/maan.js'; import { NOOT, KIST, ZEEHAAN, kist } from './noten.js'; import k1 from './w/koek1.js'; import k2 from './w/koek2.js'; import k3 from './w/koek3.js'; import k4 from './w/koek4.js'; import k5 from './w/koek5.js'; import k6 from './w/koek6.js'; import kd from './w/koekkluts.js'; import ks from './w/koekkruimel.js';
import u1 from './w/uur1.js'; import u2 from './w/uur2.js'; import u3 from './w/uur3.js'; import u4 from './w/uur4.js'; import u5 from './w/uur5.js'; import u6 from './w/uur6.js'; import ud from './w/uurtol.js'; import us from './w/uurkoekoek.js';
import { OPEN4, OPEN5, OPEN6, OPEN7 } from './open.js'; import { LEVELS7 } from './levels7.js'; import { LEVELS6 } from './levels6.js'; import { LEVELS5 } from './levels5.js'; import { LEVELS4 } from './levels4.js';
const { sin, cos, PI } = Math;
export const LEVELS = {
  b1, b2, b3, b4, b5, b6, bd, bs, maan,
  k1, k2, k3, k4, k5, k6, kd, ks,
  // wereld 3, in aanbouw: nog niet op de kaart
  u1, u2, u3, u4, u5, u6, ud, us,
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
if (OPEN4) Object.assign(LEVELS, LEVELS4); if (OPEN5) Object.assign(LEVELS, LEVELS5); if (OPEN6) Object.assign(LEVELS, LEVELS6); if (OPEN7) Object.assign(LEVELS, LEVELS7);
for (const [id, [x, y, z]] of Object.entries(NOOT)) LEVELS[id].dingen.push({ n: 'noot', x, y, z, ...(id[0] === 'z' ? { nauw: .78 } : {}) }); if (NOOT.z1) for (const [id, q] of Object.entries(KIST)) LEVELS[id].grond.push(...kist(q)); if (NOOT.w1) for (const [id, [x, y, z]] of Object.entries(ZEEHAAN)) LEVELS[id].dingen.push({ n: 'vlieghaan', x, y, z, naar: 1, hoog: 36, ver: true });
