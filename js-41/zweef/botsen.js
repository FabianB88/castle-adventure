// Iedereen is stevig: niemand loopt door een ander heen. Lopen duwt opzij, rennen is een por, een rol, duik of verre sprong is een beuk waar je van wankelt.
// Het blijft een grapje. Je wordt nooit van een rand geduwd waar je zelf niet af wilde, een sprong mislukt nooit door een ander, en na een halve tel wurm je je langs elkaar.
// In vaste stapjes, net als de rest van de kern; met één speler gebeurt hier niets.
import { DT, nul } from './loop.js';
const { hypot, min, max, abs, sin, cos } = Math;
export const BOTS = { marge: .04, por: 4.6, beuk: 8.6, rust: .42, klem: .5, wurm: 1.1, schuif: .09 };
const VAST = .95, NIET = new Set(['hang', 'optrek', 'zit', 'zweef', 'zwaai', 'gedragen']), HARD = new Set(['rol', 'rolsprong', 'duw', 'duik', 'ver', 'druppel']);
export function maakBotsen(K) {
  const R = K.R, paren = new Map();
  /// Wie hangt, rijdt, gedragen wordt of in een bel zit, doet even niet mee.
  const doet = (P) => !P.rust && !P.bel && !P.dood && !P.weg && !P.klaar && !P.hang && !P.rit && !P.gedragen && !NIET.has(P.b.staat), vloer = (b, x, z, diep) => !!R.grond(x, z, b.y + .35) && R.gy > b.y - diep, wil = (P, x, z) => { const I = P.in, l = hypot(I.x, I.z); return l > .3 && (I.x * x + I.z * z) / l > .5; }, zwemt = (b) => b.staat === 'zwem';
  /// Schuif iemand op. Niet door een muur, en niet over een rand waar hij zelf niet overheen wil.
  const schuif = (P, x, z) => { const l = hypot(x, z); if (l < 1e-6) return true; const b = P.b, X = b.x + x, Z = b.z + z; if (!R.vrij(X, b.y + .3, Z, b.r, b.h - .4)) return false; if (b.grond && !zwemt(b) && !vloer(b, X + x / l * .12, Z + z / l * .12, .7) && !wil(P, x, z)) return false; b.x = X; b.z = Z; return true; };
  /// Een zet in richting (x, z). Op een bewegend stuk of in de lucht nooit meer dan een por.
  const geef = (P, x, z, kracht, hard) => { const b = P.b, los = !b.grond && !zwemt(b), rijdt = !!b.op?.baan, k = min(kracht, los ? 2.2 : rijdt ? 3.2 : 99), v = b.vx * x + b.vz * z; if (v < k) { b.vx += x * (k - v); b.vz += z * (k - v); } P.wankel = hard ? .6 : .3; P.houvast = b.grond ? VAST : 0; if (hard && b.grond) { nul(b); if (!rijdt && !zwemt(b)) { b.vy = 3.4; b.grond = false; b.op = null; } b.vast = max(b.vast || 0, .16); } };
  /// Wie een zet kreeg, stopt vóór de rand. Loop je zelf, dan verdwijnt alleen het stuk opzij: vooruit mag je natuurlijk springen of vallen.
  const houvast = (P) => { if (P.wankel > 0) P.wankel -= DT; if (!(P.houvast > 0)) return; P.houvast -= DT; const b = P.b, I = P.in, l = hypot(I.x, I.z); if (b.vy > 6) { P.houvast = 0; return; } /* je springt zelf */ let vx = b.vx, vz = b.vz, langs = 0, ix = 0, iz = 0; if (l > .3) { ix = I.x / l; iz = I.z / l; langs = vx * ix + vz * iz; if (langs > 0) { vx -= ix * langs; vz -= iz * langs; } else langs = 0; }
    const s = hypot(vx, vz); if (s < .15) return; const w = .16 + s * .035; if (!vloer(b, b.x + vx / s * w, b.z + vz / s * w, 1.3)) { b.vx = ix * langs; b.vz = iz * langs; } };
  return { paren, stap(S) {
    for (const P of S) houvast(P);
    for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
      const A = S[i], B = S[j], a = A.b, b = B.b, k = A.id + '|' + B.id; let p = paren.get(k), dx = b.x - a.x, dz = b.z - a.z; if (abs(dx) > 3 || abs(dz) > 3) { if (p) paren.delete(k); continue; }
      const m = a.r + b.r - BOTS.marge; let d = hypot(dx, dz); const dy = a.y - b.y, langs = d >= m || dy > b.h - .23 || -dy > a.h - .23;
      if (p) { p.wacht = max(0, p.wacht - DT); if (langs) { p.t = max(0, p.t - DT); if (p.wurm > 0 && d > m * 1.15) p.wurm = 0; } } if (langs || !doet(A) || !doet(B)) continue; if (!p) paren.set(k, p = { wacht: 0, t: 0, wurm: 0 });
      if (d < 1e-3) { dx = sin(i * 2.1 + j); dz = cos(i * 2.1 + j); d = 1e-3; } const l = hypot(dx, dz), x = dx / l, z = dz / l, la = !a.grond && !zwemt(a), lb = !b.grond && !zwemt(b), wa = wil(A, x, z), wb = wil(B, -x, -z);
      if (p.wurm > 0) { p.wurm -= DT; const q = .011; schuif(A, z * q, -x * q); schuif(B, -z * q, x * q); continue; }
      // uit elkaar. Wie springt houdt zijn baan, wie staat gaat opzij
      const va = hypot(A.in.x, A.in.z) > .2, vb = hypot(B.in.x, B.in.z) > .2, te = min(m - d, la && lb ? .012 : BOTS.schuif), deel = la && !lb ? 0 : lb && !la ? 1 : va === vb ? .5 : va ? .3 : .7;
      const opzij = (P, vx, vz, r) => { const c = vx * z - vz * x, s = c > 0 ? 1 : -1; /* niet recht voor je uit, maar naast je */ return schuif(P, x * r * te + s * z * te * .55, z * r * te - s * x * te * .55); };
      let ga = deel === 0 || (!va && vb && !la ? opzij(A, b.vx, b.vz, -deel) : schuif(A, -x * te * deel, -z * te * deel)), gb = deel === 1 || (!vb && va && !lb ? opzij(B, a.vx, a.vz, 1 - deel) : schuif(B, x * te * (1 - deel), z * te * (1 - deel)));
      if (!gb && !la) ga = schuif(A, -x * te * (1 - deel), -z * te * (1 - deel)) && ga; if (!ga && !lb) gb = schuif(B, x * te * deel, z * te * deel) && gb;
      if (wa && (wb || !gb) || wb && !ga) { p.t += DT; if (p.t > BOTS.klem) { p.wurm = BOTS.wurm; p.t = 0; } } else p.t = max(0, p.t - DT * 2);
      const dicht = (a.vx - b.vx) * x + (a.vz - b.vz) * z; if (la && lb || p.wacht > 0 || dicht < BOTS.por) continue; p.wacht = BOTS.rust;
      const na = max(0, a.vx * x + a.vz * z), nb = max(0, -(b.vx * x + b.vz * z)), [P, Q, X, Z, v] = na >= nb ? [A, B, x, z, na] : [B, A, -x, -z, nb], c = P.b, hard = dicht >= BOTS.beuk && HARD.has(c.staat), bal = c.staat === 'druppel', kracht = hard ? min(9.6, 3.4 + dicht * .42) : min(7, 2.4 + dicht * .52), beide = min(na, nb) > 2;
      geef(Q, X, Z, beide && !hard ? kracht * .4 : kracht, hard && Q.b.staat !== 'druppel'); // wie eroverheen vliegt, haalt gewoon de overkant
      if (c.grond || vloer(c, c.x, c.z, 1.8)) { const rem = v * (beide ? 1.25 : hard ? bal ? .3 : .7 : .45); c.vx -= X * rem; c.vz -= Z * rem; if (hard && !bal && c.grond) nul(c); P.wankel = .22; P.houvast = c.grond ? VAST : 0; }
      K.meld(hard ? 'beuk' : 'por', { P, q: Q, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + .8, z: (a.z + b.z) / 2, v: dicht });
    } } };
}
