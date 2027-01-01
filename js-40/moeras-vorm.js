// De vorm van het Kikkermoeras in het dal in het westen: ondiep groen water met pollen en eilandjes, een diepe vijver met leliebladeren, en de ronde van de stelthut.
// Alleen rekenwerk: land, botsing, model en spel lezen allemaal hieruit.
import { klem, glad } from './basis.js';
const { PI, sin, cos, atan2, hypot, min, max, abs, floor } = Math, lerp = (a, b, t) => a + (b - a) * t;
export const MOERAS = { x: -174, z: 112, r: 39 }, WATER = -.5;
/// De diepe vijver waar de reuzenlelie drijft: [x, z, straal, diepte].
export const VIJVERS = [[-179, 119, 17.5, -3.2], [-158, 97, 8.5, -2.4], [-193, 94, 9, -2.4]];
/// Eilandjes: [x, z, straal, hoogte]. Het eerste is de aanlegplek van de stelthut, daarna de wilgen met de lianen, het kikkerstrandje en de uitkijk.
export const EILAND = [[-141, 113, 9, 1.1], [-166.5, 104.5, 5.2, 1.0], [-186.5, 106.5, 4.8, 1.0], [-163, 128.5, 6.4, .8], [-208.5, 117, 5.6, 1.1], [-179, 91, 5.4, 1.0], [-172, 142, 6.2, 1.3], [-150, 128, 4.6, .8]];
const h2 = (i, k) => { const q = sin(i * 127.1 + k * 311.7) * 43758.5; return q - floor(q); }, laag = (x, z) => { const i = floor(x), j = floor(z), u = glad(x - i), v = glad(z - j), q = (a, b) => h2(i + a + 57 * (j + b), 3); return lerp(lerp(q(0, 0), q(1, 0), u), lerp(q(0, 1), q(1, 1), u), v); }, /* waardenruis: onregelmatige pollen in plaats van een patroon */ ruis = (x, z) => 2 * (.68 * laag(x / 5.2, z / 5.2) + .32 * laag(x / 2.1 + 9, z / 2.1)) - 1;
/// Hoeveel moeras is hier (0..1).
export const moerasMaat = (x, z) => { if (x > -118 || x < -226 || z < 58 || z > 166) return 0; const dx = x - MOERAS.x, dz = z - MOERAS.z, a = atan2(dx, dz); return glad((MOERAS.r + 5 - hypot(dx, dz) + 3.2 * sin(a * 3 + .6) + 1.8 * sin(a * 7)) / 8); };
/// De ronde van de stelthut: een lus door het moeras, begint en eindigt bij de aanlegplek. { x, z, s, h }.
export const RONDE = (() => { const P = [[-146.5, 115], [-153, 116.5], [-161, 119], [-168, 124.5], [-176, 131], [-187, 131.5], [-194, 128], [-201, 113], [-197, 102], [-187, 98.5], [-176, 99.5], [-170, 93], [-160, 88.5], [-150.5, 92], [-147.5, 101], [-144.5, 108.5]], n = P.length, L = []; for (let i = 0; i < n; i++) for (let k = 0; k < 10; k++) { const t = k / 10, q = (j, c) => P[(i + j + n) % n][c], f = (c) => .5 * (2 * q(0, c) + (q(1, c) - q(-1, c)) * t + (2 * q(-1, c) - 5 * q(0, c) + 4 * q(1, c) - q(2, c)) * t * t + (3 * q(0, c) - q(-1, c) - 3 * q(1, c) + q(2, c)) * t * t * t); L.push({ x: f(0), z: f(1) }); } let s = 0; L.forEach((p, i) => { const q = L[(i + 1) % L.length]; p.s = s; p.h = atan2(q.x - p.x, q.z - p.z); s += hypot(q.x - p.x, q.z - p.z); }); L.lang = s; return L; })();
export const opRonde = (s) => { s = ((s % RONDE.lang) + RONDE.lang) % RONDE.lang; let i = 0, j = RONDE.length - 1; while (i < j) { const m = (i + j + 1) >> 1; if (RONDE[m].s <= s) i = m; else j = m - 1; } const a = RONDE[i], b = RONDE[(i + 1) % RONDE.length], l = (i + 1 < RONDE.length ? b.s : RONDE.lang) - a.s, t = (s - a.s) / (l || 1); let d = b.h - a.h; d = atan2(sin(d), cos(d)); return { x: lerp(a.x, b.x, t), z: lerp(a.z, b.z, t), h: a.h + d * t }; };
export const rondeAf = (x, z) => { let m = 99; for (const p of RONDE) m = min(m, hypot(p.x - x, p.z - z)); return m; };
/// De reuzenlelie, en de leliebladeren: [x, z, straal, soort] met soort 0 = stevig, 1 = zakt, 2 = veert.
export const LELIE = { x: -179, z: 119 };
export const BLADEN = (() => { const L = []; const rij = (P, soorten, r0) => P.forEach(([x, z], i) => L.push([x, z, r0 + .28 * h2(i, P.length), soorten[i % soorten.length]]));
  rij([[-169.6, 125.3], [-172.2, 122.8], [-174.6, 120.6]], [0, 1, 2], 1.12); rij([[-168.6, 109.5], [-171.2, 112.4], [-174.2, 114.8]], [1, 0, 2], 1.12); rij([[-191.6, 120.6], [-188.2, 120.4], [-184.6, 119.8]], [0, 1, 2], 1.12); rij([[-184.6, 110.6], [-182.6, 113.8]], [1, 0], 1.15);
  rij([[-161.5, 99.4], [-158.8, 96.6], [-155.6, 94.2], [-153.4, 98.6]], [2, 1, 2, 0], 1.15); rij([[-190.8, 97.6], [-193.6, 94.4], [-196.4, 91.4], [-190.2, 90.8]], [1, 2, 1, 0], 1.15); rij([[-168, 135], [-181.5, 129.5], [-186, 126]], [2, 0, 2], 1.15); return L; })();
/// Hoogte van het land met het moeras erin. h is de grond zoals die was.
export const metMoeras = (x, z, h) => { const w = moerasMaat(x, z); if (w <= 0) return h; let m = -1.02 + .62 * glad((ruis(x, z) - .16) / .3) + .55 * glad((ruis(x, z) - .40) / .2); for (const [a, b, r, d] of VIJVERS) { const q = hypot(x - a, z - b) + 1.2 * sin(atan2(x - a, z - b) * 5 + a); m = lerp(m, d, glad((r - q) / 4)); } for (const [a, b, r, y] of EILAND) { const q = hypot(x - a, z - b) + .5 * sin(atan2(x - a, z - b) * 4 + b); m = lerp(m, y, glad((r - q) / 2.6)); } /* de hut stapt door water, niet door pollen */ const ra = moerasMaat(x, z) > .5 ? rondeAf(x, z) : 99; if (ra < 3 && hypot(x - EILAND[0][0], z - EILAND[0][1]) > 8) m = min(m, lerp(-.95, m, glad((ra - 1.4) / 1.6))); return lerp(h, m, glad(w * 1.25)); };
/// De lantaarnboom op het uitkijkeiland in het westen: een holle oude stam met elfenbankjes als trap, en boven een kraaiennest met een lantaarn die elk vuurvliegje roept. Hoogtes boven de grond.
export const LAMP = { x: -210.2, z: 119.4, h: 1.25, r: 1.0, nest: { r: 1.95, y: 14 } };
export const BANKJES = Array.from({ length: 5 }, (_, i) => { const a = .4 + i * 2.05; return { i, a, y: 2.6 + 2.35 * i, d: LAMP.r + .33, r: .82 }; });
/// De botsing van de boom, voor het spel en voor de klimrobot. y = de grond.
export const legLamp = (R, y) => { const q = LAMP; R.rond(q.x, q.z, q.r, y + q.nest.y - .1, { y0: y - 1 }); for (const b of BANKJES) R.rond(q.x + sin(b.a) * b.d, q.z + cos(b.a) * b.d, b.r, y + b.y, { y0: y + b.y - .24, dak: true }); R.rond(q.x, q.z, q.nest.r, y + q.nest.y, { y0: y + q.nest.y - .35, dak: true }); };
/// Waar een boom, struik of steen mag: op het droge, niet op de ronde, niet bij de lianen of het kikkerstrandje.
export const moerasVrij = (x, z, af = 1) => { if (moerasMaat(x, z) < .5) return false; if (rondeAf(x, z) < 3.4 + af || hypot(x - EILAND[0][0], z - EILAND[0][1]) < 8.5 + af || hypot(x - LELIE.x, z - LELIE.z) < 6 + af || hypot(x - LAMP.x, z - LAMP.z) < 3.4 + af) return false; return !BLADEN.some(([a, b, r]) => hypot(x - a, z - b) < r + .6 + af) && !KIKKERS.some(([a, b]) => hypot(x - a, z - b) < 2.2 + af) && !LIANEN.some(([a, b]) => hypot(x - a, z - b) < 2.5 + af); };
/// Waar de vijf rijkikkers zitten: [x, z, draaiing].
export const KIKKERS = [[-145.6, 121.2, -1.9], [-147.8, 108.0, -1.4], [-163.6, 131.0, -2.4], [-207, 115.6, 1.6], [-179.6, 89.4, .3]];
/// Lianen: [x, z, hoogte van het ophangpunt, lengte], tussen de twee reuzenwilgen.
export const LIANEN = [[-170.2, 103.4, 10.4, 7.6], [-174.6, 103.0, 10.8, 8.0], [-179.2, 104.0, 10.8, 8.0], [-183.2, 105.0, 10.4, 7.6]];
/// De ketel van het moeras staat op het eilandje in het noorden, met de opening naar het water.
export const KETEL = { x: -172, z: 142.4, h: PI };
/// Waar vuurvliegjes en gouden libellen dansen: [x, z, straal, hoogte boven het water].
export const ZWERMEN = [[-176.5, 104, 6, 2.6], [-163, 121, 5, 2.2], [-191, 129, 5, 2.4], [-199, 106, 5, 2.4], [-153, 92.5, 4.5, 2.2]];
