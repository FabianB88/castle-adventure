// Vaste plekken op het eiland voor de grot, de reuzenboom en het boothuis: [x, z, halve breedte, halve diepte, hoogte].
// Het land maakt de grond daar vlak en zet er geen bomen, stenen of lantaarns. Zo verschuift er nooit meer iets als het landschap verandert.
import { BAKENS } from './eiland-plan.js'; import { stadBezet } from './markt-grond.js';
export const PLEKKEN = { grot: [-46, 96, 10.5, 17, 2.9], reuzenboom: [46, 102, 6.5, 7.5, 2], boothuis: [82, 102, 5.5, 5, 1.25] };
const L = [...Object.values(PLEKKEN), ...Object.values(BAKENS)], RAND = 9, glad = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
/// De hoogte met de vlakke plekken erin.
export const effen = (x, z, h) => { for (const [a, b, r, d, y] of L) { const p = Math.abs(x - a) - r, q = Math.abs(z - b) - d; if (p < RAND && q < RAND) h = y + (h - y) * glad(Math.hypot(Math.max(p, 0), Math.max(q, 0)) / RAND); } return h; };
/// Hoort deze plek bij een van de vaste plekken?
export const bezet = (x, z, m = 1.5) => L.some(([a, b, r, d]) => Math.abs(x - a) < r + m && Math.abs(z - b) < d + m) || stadBezet(x, z, m);
/// Waar een vloer ligt groeit geen gras: [x0, z0, x1, z1].
export const BODEMS = [['grot', 7.6, 16], ['boothuis', 3.8, 3.4]].map(([n, r, d]) => { const [x, z] = PLEKKEN[n]; return [x - r, z - d, x + r, z + d]; });
