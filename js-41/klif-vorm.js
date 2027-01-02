// De vorm van de Wolkenrotsen in het noorden: een plateau aan land en vier zuilen in zee, vijf hangbruggen, de waterval met de grot erachter, de duikplanken, de jury, de hoorns en de spuitgaten.
// Alleen rekenwerk: land, model, botsing en spel lezen allemaal hieruit. bron/landklif.py bouwt met dezelfde getallen.
import { klem, glad } from './basis.js';
const { PI, sin, cos, atan2, hypot, min, max, abs } = Math, lerp = (a, b, t) => a + (b - a) * t;
export const KLIF = { x: 26, z: -146, b: 60, d: 50 };
/// Hoort deze plek bij de rotsen (0..1)? Het pad achter het kasteel om blijft er net buiten.
export const klifMaat = (x, z) => { if (x < -44 || x > 96 || z > -100) return 0; const u = (x - KLIF.x) / KLIF.b, v = (z - KLIF.z) / KLIF.d; return glad((1 - (abs(u) ** 3 + abs(v) ** 3) ** (1 / 3) + .04 * sin(atan2(u, v) * 6)) * 5); };
/// Rond de zuilen is de zee ondiep en hoort hij bij het eiland: geen wolk die je terughaalt.
export const klifZee = (x, z) => { const d = hypot((x - 28) / 62, (z + 170) / 34); return d < 1 ? 1.07 : d < 1.25 ? 1.07 + (d - 1) * .9 : 99; };
/// Het plateau aan land: hier begin je. Vlak binnen r, steil tot r + rand.
export const PLATEAU = { x: 24, z: -131, r: 10, y: 11, rand: 2.6 };
/// De oprit: [x, z, hoogte].
export const OPRIT = [[45.5, -107.5, 3.4], [50, -116, 5.6], [46.5, -125.5, 8.4], [36, -130, 11]];
const opOprit = (x, z) => { let m = 99, y = 0; for (let i = 1; i < OPRIT.length; i++) { const [a, b, h] = OPRIT[i - 1], [c, d, k] = OPRIT[i], dx = c - a, dz = d - b, t = klem(((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)), q = hypot(x - a - dx * t, z - b - dz * t); if (q < m) { m = q; y = lerp(h, k, t); } } return [m, y]; };
/// Hoeveel van het plateau of de oprit is hier (0..1)?
export const klifHoog = (x, z) => { if (x < 6 || x > 60 || z < -148 || z > -102) return 0; const d = hypot(x - PLATEAU.x, z - PLATEAU.z) * (1 + .03 * sin(atan2(x - PLATEAU.x, z - PLATEAU.z) * 7)), [m] = opOprit(x, z); return max(1 - klem((d - PLATEAU.r) / PLATEAU.rand), 1 - klem((m - 2.1) / 2.6)); };
/// De poel waar de waterval in valt: uitgegraven in het strand, open naar zee.
export const POEL = { x: 27, z: -155.4, a: 8.4, b: 6.6, y: -2.6 };
const poel = (x, z) => { const d = hypot((x - POEL.x) / POEL.a, (z - POEL.z) / POEL.b) * (1 + .05 * sin(atan2(x - POEL.x, z - POEL.z) * 5)), g = z < POEL.z ? hypot(max(0, abs(x - POEL.x) - 5) / 5, 0) : 9; return max(1 - glad((d - .72) / .45), (1 - glad((g - .4) / .8)) * glad((POEL.z - z) / 5)); };
export const metKlif = (x, z, h) => { if (z < -142 && x > 8 && x < 46) { const p = poel(x, z); if (p > 0) h = lerp(h, min(h, POEL.y), p); } const k = klifHoog(x, z); if (k <= 0) return h; const d = hypot(x - PLATEAU.x, z - PLATEAU.z) * (1 + .03 * sin(atan2(x - PLATEAU.x, z - PLATEAU.z) * 7)), a = 1 - klem((d - PLATEAU.r) / PLATEAU.rand), [m, y] = opOprit(x, z), b = 1 - klem((m - 2.1) / 2.6); return max(h, lerp(h, PLATEAU.y, a), lerp(h, max(h, y), glad(b))); };
/// De zuilen: x, z, straal, hoogte. Onderaan een rotsrand waar je uit zee op klautert (voet = hoogte, rv = straal), dan een rechte schacht om tegenop te klimmen, bovenaan een groene kap die net uitsteekt.
export const ZUIL = { west: { x: -4, z: -162, r: 7.5, y: 14, f: 1.1, voet: .4, rv: 8.7 }, val: { x: 27, z: -170, r: 9.5, y: 19, f: 2.7, voet: 5.4, rv: 9.6 }, oost: { x: 60, z: -164, r: 7.5, y: 14, f: 4.2, voet: .4, rv: 8.7 }, top: { x: 47, z: -191, r: 6, y: 23, f: 5.6, voet: .4, rv: 7.2 } }, SCHACHT = .88, KAP = 1.1;
const aan = (Z, a, r, y) => ({ x: Z.x + sin(a) * r, z: Z.z + cos(a) * r, y, h: a });
/// Klimroutes: per zuil een kleur, en [hoek, hoogte] van voet naar richel naar rand. Op elke richel kun je uitrusten; wie durft klimt ernaast.
export const ROUTE = { west: { k: '#3a9aff', L: [[.2, .4], [.2, 5], [-.25, 9.5], [.05, 14]] }, oost: { k: '#35c64a', L: [[.5, .4], [.5, 5], [.05, 9.5], [.35, 14]] }, val: { k: '#ffc21e', L: [[.62, 5.4], [.62, 9.9], [1.0, 14.4], [.72, 19]] }, top: { k: '#ff4a3a', L: [[.2, .4], [.2, 5], [.68, 9.5], [.25, 14], [.72, 18.5], [.42, 23]] } };
/// De steen onder aan de grotzuil, waar je route begint.
export const VOETSTEEN = [31.1, -160.3, 1.15];
export const RICHEL = [...Object.entries(ROUTE).flatMap(([n, q]) => q.L.slice(1, -1).map(([a, y]) => ({ n, ...aan(ZUIL[n], a, ZUIL[n].r * SCHACHT - .1, y), r: 1.25 }))), { n: 'val', geheim: true, ...aan(ZUIL.val, 2.85, ZUIL.val.r * SCHACHT - .5, 11.2), r: 1.7 } /* breder: er staat een kist op */];
/// De gekleurde grepen die de weg wijzen: { x, y, z, h, k }.
export const GREEP = (() => { const U = [], been = (Z, r, k, [a, y], [b, z]) => { const n = Math.ceil((z - y - .9) / .72); for (let i = 0; i < n; i++) { const t = (i + .5) / n, h = lerp(a, b, t) + (i % 2 ? .6 : -.6) * .5 / r * (1 + .3 * sin(i * 2.3)); U.push({ ...aan(Z, h, r, y + .9 + (z - y - 1.1) * t), k }); } }; for (const [n, q] of Object.entries(ROUTE)) for (let i = 1; i < q.L.length; i++) been(ZUIL[n], ZUIL[n].r * SCHACHT + .05, q.k, q.L[i - 1], q.L[i]); been(ZUIL.val, ZUIL.val.rv + .02, ROUTE.val.k, [.42, .1], [.52, 5.4]); return U; })();
/// Edelweiss groeit alleen aan de wand, naast de routes: daar moet je dus voor klimmen.
export const EDEL = Object.entries({ west: [[-.95, 7.4], [1.28, 8.6], [2.9, 6.2]], oost: [[1.25, 7.8], [2.95, 9.6], [-2.6, 6.6]], val: [[-.8, 11.2], [1.95, 9.6], [-2.5, 13], [2.6, 15.6]], top: [[-.35, 8.2], [1.55, 12], [2.8, 17], [-1.3, 19.2], [-2.5, 7]] }).flatMap(([n, L]) => L.map(([a, y]) => ({ n, ...aan(ZUIL[n], a, ZUIL[n].r * SCHACHT + .04, y) })));
/// Een klok per zuil, naast waar je boven komt. Branden ze alle vier, dan komt de wolk met zijn treden tevoorschijn.
export const KLOK = Object.entries({ west: -.42, oost: .82, val: 1.06, top: .88 }).map(([n, a], i) => ({ n, i, ...aan(ZUIL[n], a, ZUIL[n].r - 1.7, ZUIL[n].y) }));
export const WOLK = { ...aan(ZUIL.top, 1.25, 16.6, 28.3), r: 4.4 }, TREDE = [[6.9, 24.3], [8.7, 25.6], [10.5, 26.95]].map(([d, y]) => ({ ...aan(ZUIL.top, 1.25, d, y), r: .95 }));
/// Zitten: een vuur met kookpot en een schommelbank met uitzicht op de waterval, en een bank onder de roze boom op de hoogste zuil.
export const KAMP = { x: 21.6, z: -128.2, h: .4 }, BANK = [{ x: 24.2, z: -138.4, y: 11, h: PI }, { x: 49.2, z: -191.3, y: 23, h: -.37 }];
/// De bruggen, van rand tot rand: { a, b, l, h, y0, y1, zak }. h = richting van a naar b.
const brug = (P, Q) => { const h = atan2(Q.x - P.x, Q.z - P.z), s = sin(h), c = cos(h), ax = P.x + s * (P.r - .55), az = P.z + c * (P.r - .55), bx = Q.x - s * (Q.r - .55), bz = Q.z - c * (Q.r - .55), l = hypot(bx - ax, bz - az); return { ax, az, bx, bz, x: (ax + bx) / 2, z: (az + bz) / 2, l, h, y0: P.y, y1: Q.y, zak: .045 * l }; };
export const BRUG = [brug(PLATEAU, ZUIL.west), brug(PLATEAU, ZUIL.oost), brug(ZUIL.west, ZUIL.val), brug(ZUIL.val, ZUIL.oost), brug(ZUIL.val, ZUIL.top)];
export const brugHoogte = (q, t) => lerp(q.y0, q.y1, t - .10 * sin(2 * PI * t)) + .06 - 4 * q.zak * t * (1 - t); /* bij de palen vlakker, zodat je er zo op en af loopt */
/// De waterval aan de kant van het kasteel, en de grot erachter in de voet van de zuil.
export const VAL = { h: 0, breed: 4.6 }, GROT = { x: ZUIL.val.x, z: ZUIL.val.z, r: 6.1, y: .35, hoog: 5.4, deur: .235 };
/// Stapstenen van het strand naar de grot: [x, z, straal].
export const STAP = [[27.6, -150.6, 1.1], [26.2, -153.0, 1.0], [27.7, -155.4, 1.1], [26.6, -157.7, 1.0]];
/// Duikplanken: voet op de rand, kijkrichting, lengte over de rand heen.
const plank = (Z, h) => ({ x: Z.x + sin(h) * (Z.r - 1.3), z: Z.z + cos(h) * (Z.r - 1.3), y: Z.y, h, l: 4.6 });
export const PLANK = [plank(ZUIL.val, -PI / 2 - .12), plank(ZUIL.top, -PI / 2 - .25), plank(ZUIL.oost, 2.1)];
/// De jury: een lage rots met drie papegaaiduikers, tussen de westelijke zuil en de waterval.
export const JURY = { x: 11.5, z: -183.5, y: 1.5, h: .12 };
export const HOORN = [0, 1, 2, 3].map((i) => { const a = -.75 + i * .5 + PI; return { x: ZUIL.west.x + sin(a) * 4.7, z: ZUIL.west.z + cos(a) * 4.7, h: a, i }; }), ECHO = { x: ZUIL.west.x, z: ZUIL.west.z + .4 };
/// Spuitgaten in zee: wie erin zwemt vliegt terug naar het plateau.
export const SPUIT = [[21.4, -156.2], [47.5, -152], [38, -184], [3, -181]];
/// De papegaaiduikers op de oostelijke zuil doen je na.
export const NEST = [[-3.6, -2.4], [-1.2, -4.3], [2.0, -4.0], [4.2, -1.6]].map(([a, b]) => [ZUIL.oost.x + a, ZUIL.oost.z + b]);
export const TOPBOOM = { x: ZUIL.top.x + 1.6, z: ZUIL.top.z - 2.2 }, TOPKIST = { x: ZUIL.top.x - 1.2, z: ZUIL.top.z - 3.4, h: .3 }, RICHELKIST = { ...aan(ZUIL.val, 2.965, ZUIL.val.r * SCHACHT + .40, 11.2) }, GROTKIST = { x: GROT.x - 3.6, z: GROT.z - 2.6, h: .95 }, STEENPLEK = { x: GROT.x + 2.6, z: GROT.z - 3.2 };
export const KLIFPADEN = [[1.5, [[42.5, -106.4], [45.5, -108], [50, -116], [46.5, -125.5], [36, -130], [29, -131]]], [1.2, [[45.5, -108], [36, -112.5], [20, -114.5], [8.5, -122], [8, -134], [14.5, -143.5], [27, -147.4]]]];
/// Mag hier een bron of struik staan?
export const klifVrij = (x, z, af = 1) => z < -103 && hypot(x - POEL.x, z - POEL.z) > 10.5 + af && !Object.values(ZUIL).some((q) => hypot(x - q.x, z - q.z) < q.rv * 1.05 + af) && !BRUG.some((q) => hypot(x - q.ax, z - q.az) < 3 + af) && klifHoog(x, z) % 1 === 0 && hypot(x - 29, z + 131) > 1.6 + af && !(x > 22 && x < 40 && abs(z + 130.5) < 1.6 + af);
/// Keien om de voet van elke zuil, half in het water: je klimt er zo op uit zee. Dezelfde lijst staat in bron/voetkei.json voor het model (node gereedschap/eiland/voetkei.mjs na elke wijziging). { n, a, d, r, top }, vrij van routes, waterval, duikplanken en spuitgaten.
export const VOETKEI = Object.entries(ZUIL).flatMap(([n, Z]) => { const N = Math.round(Z.rv * 2.7), U = [], gek = (a) => abs(atan2(sin(a), cos(a))), deel = (v) => v - Math.floor(v); for (let i = 0; i < N; i++) { const a = i / N * 2 * PI + .16 * sin(i * 2.3 + Z.f), r = .72 + 1.15 * deel(i * .618 + Z.f) ** 1.7, d = Z.rv + .22 * r, x = Z.x + sin(a) * d, z = Z.z + cos(a) * d; if (gek(a - ROUTE[n].L[0][0]) < .34 || (n === 'val' && gek(a) < .8) || PLANK.some((q) => hypot(q.x - Z.x, q.z - Z.z) < Z.r && gek(a - q.h) < .32) || SPUIT.some(([u, v]) => hypot(u - x, v - z) < 3) || sin(i * 1.9 + Z.f) < -.78) continue; U.push({ n, a, d, r, x, z, top: -.5 + .52 * r }); } return U; });
/// De botsing van de zuilen, de grot, de richels en de voetsteen. Ook zonder beeld te gebruiken (proef/toets-klif-klim.mjs).
export const legZuilen = (R) => { for (const [n, Z] of Object.entries(ZUIL)) { if (n !== 'val') R.rond(Z.x, Z.z, Z.rv, Z.voet, { y0: -4 }); R.rond(Z.x, Z.z, Z.r * SCHACHT, Z.y - .3, { y0: n === 'val' ? Z.voet - .3 : -4 }); R.rond(Z.x, Z.z, Z.r, Z.y, { y0: Z.y - KAP, dak: true }); }
  { const Z = ZUIL.val, n = 24, gek = (a) => atan2(sin(a), cos(a)); for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + PI / n; if (abs(gek(a)) < .36) continue; R.rond(Z.x + sin(a) * 7.8, Z.z + cos(a) * 7.8, 1.8, GROT.hoog, { y0: -4 }); } for (const s of [-1, 1]) R.schuin(Z.x + s * 2.05, Z.z + 8.1, 1.2, 4.9, 0, -4, GROT.hoog, GROT.hoog); R.rond(Z.x, Z.z, 6.2, GROT.y, { y0: -4 }); R.schuin(Z.x, Z.z + 8.2, 3.0, 5.4, 0, -4, GROT.y, GROT.y); /* boven de deur loopt de rand gewoon door */ R.schuin(Z.x, Z.z + 8.3, 5.2, 2.5, 0, 4, GROT.hoog, GROT.hoog); }
  for (const q of RICHEL) R.rond(q.x, q.z, q.r, q.y, { y0: q.y - .5, dak: true }); R.rond(VOETSTEEN[0], VOETSTEEN[1], VOETSTEEN[2], .1, { y0: -4 }); for (const q of VOETKEI) R.rond(q.x, q.z, q.r * .93, q.top - .04, { y0: -4 }); };
