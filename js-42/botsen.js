// Botsen: niemand loopt door een ander heen. Lopen is opzij duwen, rennen is een por, een rol of glijpartij is een echte beuk. Alleen rekenen, dus zonder scherm te toetsen (proef/toets-botsen.mjs).
// s = speler { id, b: lichaam, rit, vlucht, trap, klim }. Wie zit, rijdt of vliegt is wel stevig, maar wordt zelf niet verschoven. Dat geldt ook voor wie even weg is (telefoon in slaap, ander programma): die staat bij terugkomst precies waar hij stond.
const { hypot, min, max, abs } = Math;
/// maat: zo dicht kun je bij elkaar komen. hoog: verder uit elkaar in hoogte is langs elkaar heen. Snelheden in meters per seconde.
export const BOTS = { maat: .7, hoog: 1.25, por: 3.4, beuk: 10.5, smal: .16, klem: .5, rust: .38 };
const weg = (s) => !!(s.weg || s.pauze || s.aan === false), vast = (s) => !!(weg(s) || s.b.zit || s.rit || s.vlucht || s.trap || s.b.hang), telt = (s) => !s.gw && !s.b.weg;
/// opties: kracht < 1 = zachter duwen, klem = na hoeveel tellen je langs elkaar glipt, beuk = vanaf welke snelheid iemand echt omver gaat.
export function maakBotsers(R, meld = () => {}, { kracht = 1, klem = BOTS.klem, beuk = BOTS.beuk } = {}) {
  const paren = new Map(), sleutel = (a, b) => a.id < b.id ? a.id + '|' + b.id : b.id + '|' + a.id;
  /// Schuift s een stukje op, maar nooit door een muur: geeft terug hoeveel er echt gelukt is.
  const schuif = (s, x, z) => { const p = s.b.p, x0 = p.x, z0 = p.z, q = { x: p.x + x, y: p.y, z: p.z + z }; R.duw?.(q, s.b.r, s.b.h, false, s); if (hypot(q.x - x0, q.z - z0) > hypot(x, z) * 1.6 + .02) return 0; p.x = q.x; p.z = q.z; const l = hypot(x, z) || 1; return max(0, ((p.x - x0) * x + (p.z - z0) * z) / l); };
  return { paren, stap(S, dt) {
    const L = []; for (const s of S) if (telt(s)) { L.push(s); if (s.b.grond) s.b.hoofd = 0; } else s.botsP = null;
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const s = L[i], o = L[j], a = s.b, b = o.b, k = sleutel(s, o); let P = paren.get(k); if (P) P.wacht = max(0, P.wacht - dt);
      if (abs(a.p.x - b.p.x) > 6 || abs(a.p.z - b.p.z) > 6) { if (P) paren.delete(k); continue; }
      let dx = b.p.x - a.p.x, dz = b.p.z - a.p.z, d = hypot(dx, dz); if (P?.smal > 0 && d < 1 && d > 1e-3) { /* allebei een stapje naar rechts */ const z = min(.11, dt * 1.6); /* ook bij weinig beelden per tel even snel opzij */ if (!vast(s)) schuif(s, dz / d * z, -dx / d * z); if (!vast(o)) schuif(o, -dz / d * z, dx / d * z); dx = b.p.x - a.p.x; dz = b.p.z - a.p.z; d = hypot(dx, dz); } const m = P?.smal > 0 ? BOTS.smal : BOTS.maat;
      // heel snel langs of door elkaar in één beeldje: kijk ook onderweg
      if (d >= m && s.botsP && o.botsP) { const ax = s.botsP.x, az = s.botsP.z, bx = o.botsP.x, bz = o.botsP.z, rx = bx - ax, rz = bz - az, vx = dx - rx, vz = dz - rz, vv = vx * vx + vz * vz; if (vv > .01 && vv < 9 && hypot(rx, rz) >= m) { const t = -(rx * vx + rz * vz) / vv; if (t > 0 && t < 1 && hypot(rx + vx * t, rz + vz * t) < m * .86 && abs(a.p.y - b.p.y) < BOTS.hoog) { const A = vx * vx + vz * vz, B = rx * vx + rz * vz, C = rx * rx + rz * rz - m * m, t0 = max(0, (-B - Math.sqrt(max(0, B * B - A * C))) / A); a.p.x = ax + (a.p.x - ax) * t0; a.p.z = az + (a.p.z - az) * t0; b.p.x = bx + (b.p.x - bx) * t0; b.p.z = bz + (b.p.z - bz) * t0; dx = b.p.x - a.p.x; dz = b.p.z - a.p.z; d = min(m - .001, hypot(dx, dz)); } } }
      const dy = a.p.y - b.p.y; if (d >= m) { if (P) { P.tijd = max(0, P.tijd - dt); P.smal = max(0, (P.smal || 0) - dt); } continue; }
      // op elkaars hoofd: een springplank
      { const [boven, onder] = dy > 0 ? [s, o] : [o, s], h = abs(dy); if (h > .75 && h < 1.75 && boven.b.v.y < -1.5 && !boven.b.grond && !boven.b.stamp && !vast(boven)) { const c = boven.b.hoofd || 0; /* de tweede keer achter elkaar minder hoog, daarna glij je ervan af: anders stuitert een volle kring eeuwig door */ if (c < 2) { boven.b.hoofd = c + 1; boven.b.v.y = (boven.I?.houd?.spring ? 10.4 : 8.2) * (c ? .7 : 1); boven.b.keer = 1; boven.b.stuit = true; onder.b.deuk = .3; meld('hoofd', boven, onder, 4); continue; } const kx = boven === s ? -dx : dx, kz = boven === s ? -dz : dz, l = hypot(kx, kz) || 1, w = l > .01 ? [kx / l, kz / l] : [Math.sin(boven.b.kijk), Math.cos(boven.b.kijk)]; boven.b.v.x = w[0] * 4.2; boven.b.v.z = w[1] * 4.2; boven.b.los = .3; schuif(boven, w[0] * .05, w[1] * .05); continue; } }
      if (abs(dy) > BOTS.hoog) continue; if (!P) paren.set(k, P = { wacht: 0, tijd: 0, smal: 0 });
      if (d < 1e-3) { dx = Math.sin(a.kijk + 1.57); dz = Math.cos(a.kijk + 1.57); d = 1; } const nx = dx / d, nz = dz / d, va = vast(s), vb = vast(o); d = min(d, m);
      const dicht = (a.v.x - b.v.x) * nx + (a.v.z - b.v.z) * nz; // hoe hard ze op elkaar af gaan
      // uit elkaar: ieder de helft; staat de één klem, dan de ander alles
      { const te = m - d, wa = va ? 0 : vb ? 1 : .5, wb = vb ? 0 : va ? 1 : .5, ga = wa ? schuif(s, -nx * te * wa, -nz * te * wa) : 0, gb = wb ? schuif(o, nx * te * wb, nz * te * wb) : 0, rest = te - ga - gb; if (rest > .01) { const h = !va && schuif(s, -nx * rest, -nz * rest); if (rest - h > .01 && !vb) schuif(o, nx * (rest - h), nz * (rest - h)); } }
      // twee mensen in een deur die allebei de andere kant op willen: na een tel wurmen ze zich langs elkaar
      const wil = (q, x, z) => { const I = q.I, l = I ? hypot(I.x, I.y) : 0; return l > .3 && (I.x * x + I.y * z) / l > .55; }; /* wie even weg is, doet niets terug maar mag ook geen deur versperren */ const ws = weg(s), wo = weg(o); if ((ws || wil(s, nx, nz)) && (wo || wil(o, -nx, -nz)) && !(ws && wo)) { P.tijd += dt; if (P.tijd > klem) { P.smal = 1.1; P.tijd = 0; } } else P.tijd = max(0, P.tijd - dt * 2); if (P.smal > 0) { P.smal -= dt; continue; }
      if (dicht < BOTS.por || P.wacht > 0) continue; P.wacht = BOTS.rust;
      const klimt = !!(s.klim || o.klim), rolt = a.rol > 0 || b.rol > 0 || a.glij > 0 || b.glij > 0, hard = !klimt && (dicht >= beuk || rolt && dicht > 5); // op een klimroute nooit iemand eraf beuken
      const naA = max(0, -(b.v.x * nx + b.v.z * nz)), naB = max(0, a.v.x * nx + a.v.z * nz), som = naA + naB || 1; // wie aankomt deelt uit, de ander vangt het op
      const kr = kracht * (klimt ? 1.2 : hard ? min(12.5, 5.5 + dicht * .42) : 1.5 + dicht * .34), geef = (q, x, z, deel, eigen) => { if (vast(q)) return; const c = q.b, f = kr * deel; if (eigen > .5 && (c.rol > 0 || c.glij > 0)) { c.rol = 0; c.glij = 0; c.v.x = x * 2.4; c.v.z = z * 2.4; } else { const l = c.v.x * x + c.v.z * z; if (l < f) { c.v.x += x * (f - l); c.v.z += z * (f - l); } } if (hard && deel > .4) { c.v.y = max(c.v.y, 3.6); c.grond = false; c.los = .3; c.rol = 0; } c.wankel = hard ? .62 : .34; c.wankelX = x; c.wankelZ = z; };
      geef(o, nx, nz, .3 + .7 * naB / som, naA / som); geef(s, -nx, -nz, .3 + .7 * naA / som, naB / som); meld(hard ? 'beuk' : 'por', naB >= naA ? s : o, naB >= naA ? o : s, dicht);
    }
    for (const s of L) (s.botsP ||= {}, s.botsP.x = s.b.p.x, s.botsP.z = s.b.p.z);
  } };
}
