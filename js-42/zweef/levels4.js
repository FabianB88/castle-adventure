// De acht levels van het Paddenstoelendiep.
import p1 from './w/diep1.js'; import p2 from './w/diep2.js'; import p3 from './w/diep3.js'; import p4 from './w/diep4.js'; import p5 from './w/diep5.js'; import p6 from './w/diep6.js'; import pd from './w/diepkoning.js'; import ps from './w/diepgravin.js'; import './bazen4.js';
export const LEVELS4 = { p1, p2, p3, p4, p5, p6, pd, ps };
/// De grot eromheen: reuzenzwammen in de verte en wortels van boven, langs het hele spoor van de camera. Vast van plaats, zodat ieder toestel hetzelfde ziet.
const { sin, floor } = Math, gok = (n) => { const q = sin(n * 127.1 + 3.7) * 43758.5453; return q - floor(q); };
for (const L of Object.values(LEVELS4)) { const O = L.oog, hoogte = (x) => { let i = 0; while (i < O.length - 2 && O[i + 1].x < x) i++; const a = O[i], b = O[i + 1], f = Math.max(0, Math.min(1, (x - a.x) / (b.x - a.x || 1))); return a.y + (b.y - a.y) * f; };
  for (let x = -24, n = 1; x < O.at(-1).x + 50; x += 19 + 9 * gok(n), n++) { const y = hoogte(x), m = 1 + .9 * gok(n + 50); L.dingen.push({ n: 'reuzenzwam', x, y: y - 9 - 7 * m + 7 * gok(n + 9), z: -34 - 34 * gok(n + 20), maat: m }); if (n % 2) L.dingen.push({ n: 'hangwortel', x: x + 9, y: y + 20 + 5 * gok(n + 31), z: -17 - 18 * gok(n + 40), maat: 1.1 + .7 * gok(n + 60) }); } }
