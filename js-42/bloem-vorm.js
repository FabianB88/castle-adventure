// De vorm van de Bloemenvelden rond de molen: lavendel in het westen, tulpen in het noorden, zonnebloemen in het zuiden, het bloementapijt in het oosten,
// de molshopen, de reuzenpaardenbloemen en de ringen rond de molen. Alleen rekenwerk: land, bloemen, model en spel lezen allemaal hieruit.
import { klem, glad } from './basis.js';
const { PI, sin, cos, atan2, hypot, min, max, abs, floor } = Math, lerp = (a, b, t) => a + (b - a) * t;
export const BLOEM = { x: 12, z: 207, b: 62, d: 46 };
/// Hoort deze plek bij de velden (0..1)? Een golvende rand van een meter of tien.
export const bloemMaat = (x, z) => { if (x < -56 || x > 78 || z < 158 || z > 256) return 0; const u = (x - BLOEM.x) / BLOEM.b, v = (z - BLOEM.z) / BLOEM.d, a = atan2(u, v); return glad((1.0 - (abs(u) ** 3 + abs(v) ** 3) ** (1 / 3) + .05 * sin(a * 5 + 1) + .03 * sin(a * 9)) * 5); };
/// De bloemkleuren van het tapijt: wat er in de potten zit.
export const KLEUREN = [['#ff3048', 'rood', 'red'], ['#ff8a1e', 'oranje', 'orange'], ['#ffd21e', 'geel', 'yellow'], ['#ffffff', 'wit', 'white'], ['#ff86c6', 'roze', 'pink'], ['#8a46ea', 'paars', 'purple'], ['#3a86ff', 'blauw', 'blue'], ['#86dc34', 'groen', 'green']];
/// Het bloementapijt: 24 bij 16 vakken van een meter op een schuine vlakte, zodat je de tekening vanaf de grond al ziet.
export const TAPIJT = { x: 50, z: 192, n: 24, m: 16, y: 4.25, hel: .115 };
export const tapijtHoogte = (z) => TAPIJT.y + (z - TAPIJT.z) * TAPIJT.hel;
/// Vak 0 ligt linksonder voor wie van de poort komt aanlopen: die kijkt naar het zuiden, dus links is +x en onder is de noordkant.
export const vakPlek = (i) => [TAPIJT.x + TAPIJT.n / 2 - .5 - i % TAPIJT.n, TAPIJT.z - TAPIJT.m / 2 + .5 + floor(i / TAPIJT.n)];
export const vakBij = (x, z) => { const a = floor(TAPIJT.x + TAPIJT.n / 2 - x), b = floor(z - TAPIJT.z + TAPIJT.m / 2); return a < 0 || b < 0 || a >= TAPIJT.n || b >= TAPIJT.m ? -1 : b * TAPIJT.n + a; };
export const tapijtAf = (x, z) => hypot(max(0, abs(x - TAPIJT.x) - TAPIJT.n / 2), max(0, abs(z - TAPIJT.z) - TAPIJT.m / 2));
/// De potten: aan de lange kanten, elke kleur twee keer. [x, z, kleur]; kleur -1 is de hark.
export const POTTEN = [-1, 1].flatMap((k) => [...KLEUREN.keys(), -1].map((c, i) => [TAPIJT.x + (k > 0 ? 1 : -1) * (i - 4) * 2.75, TAPIJT.z + k * (TAPIJT.m / 2 + 1.7), c]));
export const EZEL = { x: TAPIJT.x, z: TAPIJT.z + TAPIJT.m / 2 + 5.2, h: PI };
/// Acht platen, met vormen getekend: elke regel vult (kleur, waar). x van -12 tot 12, y van -8 tot 8, omhoog is weg van de poort.
const plaat = (nl, en, L) => { let s = ''; for (let b = TAPIJT.m - 1; b >= 0; b--) for (let a = 0; a < TAPIJT.n; a++) { const x = a + .5 - TAPIJT.n / 2, y = TAPIJT.m / 2 - .5 - b; let k = 0; for (const [c, f] of L) if (f(x, -y)) k = c; s += k; } /* regel 0 is de bovenste */ return { nl, en, vak: s.match(new RegExp(`.{${TAPIJT.n}}`, 'g')).reverse().join('') }; };
const rond = (a, b, r, k = 1) => (x, y) => hypot((x - a) / k, y - b) < r, doos = (a, b, c, d) => (x, y) => x > a && x < c && y > b && y < d, alles = () => true;
export const PLATEN = [
  plaat('Hart', 'Heart', [[4, alles], [3, (x, y) => (abs(x) * 1.0 + abs(y)) % 6 < 1], [0, (x, y) => { const u = x / 7.2, v = (y + .6) / 6.6; return (u * u + v * v - .62) ** 3 - u * u * v ** 3 * 1.5 < 0; }], [3, rond(-3.2, 2.9, 1.25, 1.2)]]),
  plaat('Kikker', 'Frog', [[6, alles], [2, (x, y) => y < -6], [7, rond(0, -1.2, 5.6, 1.55)], [7, rond(-5, 4.2, 2.9)], [7, rond(5, 4.2, 2.9)], [3, rond(-5, 4.4, 1.9)], [3, rond(5, 4.4, 1.9)], [5, rond(-4.6, 4.3, 1.05)], [5, rond(4.6, 4.3, 1.05)], [0, (x, y) => abs(y + 2.2 - x * x * .045) < .62 && abs(x) < 6], [4, rond(-6.4, -.6, 1.15)], [4, rond(6.4, -.6, 1.15)]]),
  plaat('Zonsondergang', 'Sunset', [[1, alles], [4, (x, y) => y > 4.5 + sin(x * .5)], [2, rond(0, -.5, 5.4)], [3, rond(0, -.5, 2.6)], [6, (x, y) => y < -1.6 + .5 * sin(x * .9)], [3, (x, y) => abs(y + 3.6 - .5 * sin(x * .9 + 1)) < .55 && sin(x * .7) > -.2], [5, (x, y) => y < -5.6 + .5 * sin(x * .8 + 2)]]),
  plaat('Regenboog', 'Rainbow', [[6, alles], ...[[0, 11], [1, 9.6], [2, 8.2], [7, 6.8], [5, 5.4]].map(([c, r]) => [c, (x, y) => hypot(x, y + 5.6) < r]), [6, (x, y) => hypot(x, y + 5.6) < 4], [3, rond(-8.4, -5.4, 2.4, 1.4)], [3, rond(8.4, -5.4, 2.4, 1.4)], [3, rond(0, -7.4, 1.4, 2.4)], [2, rond(9.8, 6, 1.6)]]),
  plaat('Vis', 'Fish', [[6, alles], [2, (x, y) => y < -6.2 + .5 * sin(x)], [1, rond(-1.4, 0, 4.7, 1.45)], [1, (x, y) => x > 4 && x < 9.8 && abs(y) < (x - 3.6) * .82 && abs(y) > (x - 7.6) * 1.2], [3, (x, y) => rond(-1.4, 0, 4.7, 1.45)(x, y) && (abs(x + 3.2) < .8 || abs(x - 1.8) < .8)], [3, rond(-5.4, 1.2, 1.35)], [5, rond(-5.7, 1.2, .75)], [0, (x, y) => x > -2.6 && x < 1.6 && y > 4 && y < 6 - abs(x) * .5], [3, rond(-9.6, 3.6, .9)], [3, rond(-10.4, 6, .7)]]),
  plaat('Molen', 'Windmill', [[6, alles], [3, rond(8.6, 5, 1.6, 1.7)], [7, (x, y) => y < -4.6], [0, (x, y) => y < -6.2 && floor(x + 20) % 3 === 0], [2, (x, y) => y < -6.2 && floor(x + 20) % 3 === 1], [1, (x, y) => y < 1.6 && y > -5.6 && abs(x) < 2.0 - y * .32], [0, rond(0, 1.6, 2.3)], [5, doos(-1, -5.8, 1, -3.4)], [3, (x, y) => { const u = x, v = y - 2, a = (u + v) * .7071, b = (u - v) * .7071; return min(abs(a), abs(b)) < .75 && max(abs(a), abs(b)) < 6.4; }], [2, rond(0, 2, 1)]]),
  plaat('Vlinder', 'Butterfly', [[7, alles], [4, rond(-5, 3, 3.9, 1.25)], [4, rond(5, 3, 3.9, 1.25)], [1, rond(-4.2, -3.2, 3.2, 1.15)], [1, rond(4.2, -3.2, 3.2, 1.15)], [3, rond(-5.6, 3.4, 1.9)], [3, rond(5.6, 3.4, 1.9)], [2, rond(-4.4, -3.2, 1.3)], [2, rond(4.4, -3.2, 1.3)], [5, (x, y) => abs(x) < 1.05 && y > -5.6 && y < 5], [5, (x, y) => y > 4.4 && y < 7.6 && abs(abs(x) - (y - 3.8) * .75) < .62]]),
  plaat('Paddenstoel', 'Mushroom', [[2, alles], [7, (x, y) => y < -6.1], [3, (x, y) => abs(x) < 3.2 - (y + 6) * .1 && y < 0 && y > -7], [0, (x, y) => y > -.8 && hypot(x / 1.45, y + .8) < 7.2], [3, rond(0, 3.6, 1.9)], [3, rond(-6.4, 1.5, 1.6)], [3, rond(6.4, 1.5, 1.6)], [5, doos(-1.9, -4.4, -.7, -1.9)], [5, doos(.7, -4.4, 1.9, -1.9)], [4, rond(-2.6, -4.7, .7)], [4, rond(2.6, -4.7, .7)]]) ];
/// Molshopen: drie bij drie, met een bel erbij.
export const HOPEN = Array.from({ length: 9 }, (_, i) => [-35.4 + (i % 3 - 1) * 3.5 + (floor(i / 3) % 2 ? .5 : -.5), 201 + (floor(i / 3) - 1) * 3.4]), MOLBEL = { x: -28.2, z: 202.6, h: -1.57 };
/// Reuzenpaardenbloemen: hier pak je een pluisje. [x, z]
export const PLUIZEN = [[3.2, 226], [33.5, 226], [-15, 197.6], [65.2, 205.5], [20.5, 174.8]];
/// Acht ringen in de lucht, in een kring om de molen.
export const RINGEN = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 2 * PI + .25; return { x: 16 + 35 * sin(a), z: 211 + 33 * cos(a), h: a + PI / 2, op: [9.5, 11, 9, 11.5, 9.5, 11, 9, 11.5][i] }; });
export const WAFEL = { x: 26.4, z: 204.4, h: PI * .86 };
/// Rijen in het veld: { x, z, a: halve lengte, b: halve breedte, soort, k1, k2 }. Soort 4 is lavendel, 0 is tulp. De paden snijden er vanzelf doorheen.
const TULP = ['#ff3f5e', '#ffd02e', '#ff7fc0', '#ffffff', '#ff8a2c', '#a052ee'];
export const RIJEN = [
  ...Array.from({ length: 12 }, (_, i) => ({ x: -14.5, z: 177.6 + i * 2.35, a: 11.5 - .5 * abs(i - 6), b: .55, soort: 4, k1: '#8a56f2', k2: '#b98aff' })),
  ...Array.from({ length: 10 }, (_, i) => ({ x: -21, z: 218.5 + i * 2.35, a: 13.5 - .7 * abs(i - 4), b: .55, soort: 4, k1: '#7a4cf0', k2: '#c494ff' })),
  ...Array.from({ length: 6 }, (_, i) => ({ x: 52.5 + .8 * i, z: 212 + i * 2.5, a: 12 - i * .9, b: .82, soort: 0, k1: TULP[i], k2: TULP[i] })),
  ...Array.from({ length: 4 }, (_, i) => ({ x: -36 + i, z: 184 + i * 2.5, a: 7 - .5 * i, b: .82, soort: 0, k1: TULP[(i * 2 + 1) % 6], k2: TULP[(i * 2 + 1) % 6] })) ].map((q) => ({ ...q, h: 0, rij: true }));
/// Zonnebloemen, manshoog, in vijf rijen op de zuidhelling: [x, z, draaiing, maat]. Ze kijken naar het zuiden, naar de zon boven zee.
const h2 = (a, b) => { const s = sin(a * 127.1 + b * 311.7 + 5) * 43758.5; return s - floor(s); };
export const ZONNEN = Array.from({ length: 5 }, (_, r) => Array.from({ length: 21 - r }, (_, i) => [-2 + i * 2.0 + (r % 2) + .5 * (h2(r, i) - .5) + r, 231.5 + r * 2.5 + .5 * (h2(i, r) - .5), .5 * (h2(i + 9, r) - .5), .86 + .3 * h2(i, r + 5)])).flat().filter(([x, z]) => hypot(x - 17, z - 236.5) > 2.6 && hypot(x - 50, z - 238) > 5);
export const ZONKIST = { x: 17, z: 236.5, h: 0 };
/// De reuzenzonnebloem aan het oosteind van het zonnebloemenveld: een stengel om in te klimmen, zes bladeren als trap om op uit te rusten, en boven een bloem zo groot als een kamer.
/// Hoogtes boven de grond. De bloem hangt naar het zuiden, naast de top van de stengel, dus je stapt er zo op.
export const REUS = { x: 50, z: 238, r: .72, top: 17, kop: { d: 3.75, r: 3.1, y: 17.55 } };
export const REUSBLAD = Array.from({ length: 6 }, (_, i) => { const a = -.83 + i * 2.2; return { i, a, y: 2.5 + 2.5 * i, d: 1.05, r: .82 }; });
/// De botsing, voor het spel en voor de klimrobot. y = de grond.
export const legReus = (R, y) => { const q = REUS; R.rond(q.x, q.z, q.r, y + q.top, { y0: y - 1 }); R.rond(q.x, q.z, 1.2, y + .24, { y0: y - 1 }); const L = REUSBLAD.map((b) => R.rond(q.x + sin(b.a) * b.d, q.z + cos(b.a) * b.d, b.r, y + b.y, { y0: y + b.y - .22, dak: true })); R.rond(q.x, q.z + q.kop.d, q.kop.r, y + q.kop.y, { y0: y + q.kop.y - .7, dak: true }); return L; };
/// De paden erheen: [breedte, punten].
export const BLOEMPADEN = [[1.6, [[8.2, 165.5], [16, 169.6], [27, 171.6], [37, 175], [42.4, 178.4]]], [1.4, [[-26, 213], [-28.6, 209.4], [-30, 206.6]]]];
/// Het land: de schuine vlakte van het tapijt en de rest zoals het was.
export const metBloem = (x, z, h) => { const d = tapijtAf(x, z); return d > 9 ? h : lerp(tapijtHoogte(klem(z, TAPIJT.z - 12, TAPIJT.z + 12)), h, glad((d - 3.2) / 5.8)); };
/// Mag hier een bron, struik of boom staan?
export const bloemVrij = (x, z, af = 1) => bloemMaat(x, z) > .5 && tapijtAf(x, z) > 6.5 + af && !HOPEN.some(([a, b]) => hypot(x - a, z - b) < 2.6 + af) && !PLUIZEN.some(([a, b]) => hypot(x - a, z - b) < 2.4 + af) && !RIJEN.some((q) => abs(x - q.x) < q.a + af && abs(z - q.z) < q.b + af) && !(x > -5 - af && x < 47 + af && z > 229 - af && z < 244 + af) && !(x > 10 - af && x < 38 + af && z > 175 - af && z < 199 + af) && hypot(x - 16, z - 212) > 15 + af && hypot(x - MOLBEL.x, z - MOLBEL.z) > 2 + af && hypot(x - REUS.x, z - REUS.z) > 4 + af;
