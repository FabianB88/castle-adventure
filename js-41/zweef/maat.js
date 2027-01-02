// De Speelgoedzolder: je wordt klein als een muis of groot als een kast. Alle lengtes en snelheden schalen mee, alle tijden blijven gelijk:
// je beweegt dus altijd even soepel, maar de wereld om je heen wordt een ander level. De beweging (loop.js) rekent gewoon door in jouw eigen maat; hier staat de vertaling.
// Wat je van buiten een zet geeft (een veer, een beest) rekent in echte meters: wie klein is vliegt daar vanzelf veel hoger op dan wie groot is.
export const MINI = .42, REUS = 2.1;
const EIGEN = ['x', 'y', 'z', 'vx', 'vy', 'vz', 'r', 'h'];
const groot = (b, s) => { for (const k of EIGEN) b[k] *= s; }, klein = (b, s) => { for (const k of EIGEN) b[k] /= s; if (b.warm > 0) b.warmV /= s; }, weerom = (b, s) => { groot(b, s); if (b.warm > 0) b.warmV *= s; };
/// De ruimte zoals iemand van maat s hem ziet. Zelfde vragen, zelfde antwoorden, andere meetlat.
function bril(R, s) { const U = {}, W = {}, N = {}; const G = { un: 1 / s, echt: R,
  beweeg(b, dt) { groot(b, s); R.maat = s; const u = R.beweeg(b, dt); R.maat = 1; klein2(b, s); Object.assign(U, u); U.top = u.top / s; U.val = u.val / s; return U; },
  muur(b, dx, dz) { groot(b, s); R.maat = s; const m = R.muur(b, dx, dz, .16 * s); R.maat = 1; klein2(b, s); if (!m) return null; Object.assign(W, m); W.top = m.top / s; return W; },
  top: (o, x, z) => R.top(o, x * s, z * s) / s, vrij: (x, y, z, r, h) => R.vrij(x * s, y * s, z * s, r * s, h * s),
  get water() { return R.water ? (x, y, z) => { const w = R.water(x * s, y * s, z * s); if (!w) return null; Object.assign(N, w); for (const k of ['y', 'vy', 'diep', 'sx', 'sz']) N[k] = (w[k] || 0) / s; return N; } : undefined; } }; return [G, U]; }
const klein2 = (b, s) => { for (const k of EIGEN) b[k] /= s; };
/// Eén stap voor wie niet de gewone maat heeft. loop = de beweging, ev = wat de wereld wil weten (die rekent in echte meters).
export function stapMaat(loop, b, inv, R, ev) { const s = b.maat, L = R.brillen ||= new Map(); let B = L.get(s); if (!B) L.set(s, B = bril(R, s)); const [G, U] = B; klein(b, s); loop(b, inv, G, (naam, u, op) => { weerom(b, s); ev(naam, u === U ? Object.assign(U, { top: U.top * s, val: U.val * s }) : u, op); if (u === U) { U.top /= s; U.val /= s; } klein(b, s); }); weerom(b, s); }
/// Voor het tekenen: de maat van dit moment, met een verend overgangetje.
export const maatNu = (P, t) => { const s = P.b.maat || 1, a = t - (P.maatT ?? -9); if (a > .7 || a < 0) return s; const van = P.maatVan || 1, q = a / .7; return van + (s - van) * (1 - Math.exp(-7 * q) * Math.cos(q * 13)); };
/// Dezelfde held, maar met snelheden in zijn eigen maat: dan kloppen zijn benen.
export const inMaat = (b) => { if (!b.maat) return b; const e = 1 / b.maat; return Object.assign(Object.create(b), { vx: b.vx * e, vy: b.vy * e, vz: b.vz * e }); };
/// Van maat veranderen. Groeien kan alleen waar plek is; anders blijf je zoals je bent en geeft dit false.
export function wordt(R, b, s) { const van = b.maat || 1; if (van === s) return true; const r = .33 * s, h = 1.35 * s; if (s > van) { /* even zoeken: een stapje opzij mag */ let plek = null; for (const [x, z] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r], [r, r], [-r, r], [r, -r], [-r, -r]]) if (R.vrij(b.x + x, b.y + .05, b.z + z, r, h)) { plek = [x, z]; break; } if (!plek) return false; b.x += plek[0]; b.z += plek[1]; } const q = s / van; b.vx *= q; b.vz *= q; b.vy *= Math.sqrt(q); b.r = r; b.h = h; if (b.staat === 'hang' || b.staat === 'optrek' || b.staat === 'glij') { b.staat = ''; b.t = 0; b.zwaar = 0; } if (s === 1) delete b.maat; else b.maat = s; return true; }
