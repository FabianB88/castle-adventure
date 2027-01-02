// De Zwevende Werelden: waar je op staat, tegenaan loopt en onderdoor springt. Los van het scherm, zodat robots duizenden sprongen kunnen proberen zonder te tekenen.
// Een ding heeft een grondvlak (rechthoek met draai, of cirkel), een onderkant y0 en een bovenkant y1. De bovenkant mag schuin (helling) of bol (heuvel) zijn.
// Bewegende dingen zijn een functie van de tijd: zo kan een robot vooruitkijken, en loopt het op elk toestel gelijk.
const { hypot, sin, cos, abs, min, max, floor, sqrt, sign } = Math;
const CEL = 4;
export const STAP = .34;      // zo hoog stap je zonder springen
export const VOET = .24;      // zo ver mag je midden naast de rand staan
export function ruimte() {
  const vast = new Map(), los = [], alle = [], M = []; let klok = 0, nr = 0;
  const sl = (i, j) => i * 73856093 ^ j * 19349663;
  const straal = (o) => o.r ?? (o.sr ??= hypot(o.hx, o.hz));
  const erin = (o) => { const r = straal(o) + .6; for (let i = floor((o.x - r) / CEL); i <= floor((o.x + r) / CEL); i++) for (let j = floor((o.z - r) / CEL); j <= floor((o.z + r) / CEL); j++) { const k = sl(i, j); let L = vast.get(k); if (!L) vast.set(k, L = []); L.push(o); } };
  /// De baan van een ding: waar het op tijd t staat ten opzichte van zijn beginplek.
  const zet = (o, t) => { const q = o.baan(t); o.vx = o.bx + (q.x || 0); o.vy = q.y || 0; o.vz = o.bz + (q.z || 0); const h = o.bh + (q.h || 0); return [o.vx, o.by0 + o.vy, o.by1 + o.vy, o.vz, h]; };
  const R = {
    alle, los, get t() { return klok; }, /* de maat van wie er nu beweegt: wie klein is stapt minder hoog */ maat: 1,
    /// Een ding erbij. { x, z, y0, y1, hx, hz, h } of { x, z, y0, y1, r }; verder dun (van onderen doorheen), helling (hoogteverschil langs eigen x), bol (extra hoogte in het midden), ton (straal: een liggende ton, rond langs eigen x), baan(t).
    bij(o) { o.nr = nr++; o.h ||= 0; o.c = cos(o.h); o.s = sin(o.h); o.dx = o.dy = o.dz = o.dh = 0; o.bx = o.x; o.bz = o.z; o.by0 = o.y0; o.by1 = o.y1; o.bh = o.h; o.aan = o.aan ?? true; alle.push(o); if (o.baan) { los.push(o); [o.x, o.y0, o.y1, o.z, o.h] = zet(o, klok); o.c = cos(o.h); o.s = sin(o.h); } else erin(o); return o; },
    /// De tijd vooruit: alles wat beweegt schuift mee en onthoudt hoeveel, zodat wie erop staat meegaat.
    tijd(t) { klok = t; for (const o of los) { const [x, y0, y1, z, h] = zet(o, t); o.dx = x - o.x; o.dy = y1 - o.y1; o.dz = z - o.z; o.dh = h - o.h; o.x = x; o.y0 = y0; o.y1 = y1; o.z = z; if (o.dh) { o.h = h; o.c = cos(h); o.s = sin(h); } } },
    /// Alle dingen rond een punt.
    rond(x, z) { const L = vast.get(sl(floor(x / CEL), floor(z / CEL))), B = R.buurt || los; if (!L) return B; if (!B.length) return L; M.length = 0; for (const o of L) M.push(o); for (const o of B) M.push(o); return M.slice(); },
    /// Wat er beweegt rond deze plek: scheelt veel zoeken als er tientallen bladeren en rupsleden in een level zijn. null = alles.
    buurt: null, dichtbij(x, z, d = 4) { const B = R.eigen ||= []; B.length = 0; for (const o of los) if (o.aan && abs(o.x - x) < straal(o) + d && abs(o.z - z) < straal(o) + d) B.push(o); return R.buurt = B; },
    /// Hoogte van de bovenkant op een plek (ook net buiten de rand: dan de hoogte van de rand).
    top(o, x, z) { if (!o.helling && !o.bol && !o.ton) return o.y1; const dx = x - o.x, dz = z - o.z; if (o.ton) { const u = min(o.hx, abs(dx * o.c - dz * o.s)); return o.y1 - o.ton + sqrt(o.ton * o.ton - u * u); } if (o.bol) { const d = o.r ? hypot(dx, dz) / o.r : max(abs(dx * o.c - dz * o.s) / o.hx, abs(dx * o.s + dz * o.c) / o.hz); return o.y1 + o.bol * max(0, 1 - d * d); } const u = max(-1, min(1, (dx * o.c - dz * o.s) / o.hx)); return o.y1 + o.helling * (u + 1) / 2; },
    /// Hoe ver een punt buiten het grondvlak ligt (negatief = erbinnen), met de richting naar buiten.
    uit(o, x, z, q) { const dx = x - o.x, dz = z - o.z; if (o.r) { const d = hypot(dx, dz) || 1e-6; q.nx = dx / d; q.nz = dz / d; return q.d = d - o.r; }
      const u = dx * o.c - dz * o.s, v = dx * o.s + dz * o.c, a = abs(u) - o.hx, b = abs(v) - o.hz; let nu, nv; if (a > 0 && b > 0) { const d = hypot(a, b); nu = sign(u) * a / d; nv = sign(v) * b / d; q.d = d; } else if (a > b) { nu = sign(u) || 1; nv = 0; q.d = a; } else { nu = 0; nv = sign(v) || 1; q.d = b; }
      q.nx = nu * o.c + nv * o.s; q.nz = -nu * o.s + nv * o.c; return q.d; },
    /// De hoogste vloer onder een punt, niet hoger dan y. Een vloer die deze stap omhoog kwam telt mee vanaf zijn vorige hoogte: wie erboven was, staat er nu op. Geeft het ding terug; de hoogte staat in R.gy.
    grond(x, z, y, voet = VOET * R.maat) { let best = null, by = -1e9; for (const o of R.rond(x, z)) { if (!o.aan || o.spook) continue; if (R.uit(o, x, z, Q) > voet) continue; const t = R.top(o, x, z); if (t - (o.dy > 0 ? o.dy : 0) <= y && t > by) { by = t; best = o; } } R.gy = by; return best; },
    gy: -1e9,
    /// Eén stukje bewegen: opzij, omhoog of omlaag, met alles wat ertussen staat. b = { x, y, z, vx, vy, vz, r, h, grond, op }.
    beweeg(b, dt) {
      const mt = R.maat, uit = R.uitslag; uit.land = false; uit.stoot = null; uit.muur = null; const voorY = b.y, wasG = b.grond, op = b.op;
      // 1. meeliften met wat onder je beweegt
      if (wasG && op && op.baan && op.aan) { if (op.dh) { const dx = b.x - (op.x - op.dx), dz = b.z - (op.z - op.dz), c = cos(op.dh), s = sin(op.dh); b.x = op.x + dx * c + dz * s; b.z = op.z - dx * s + dz * c; b.kijk = (b.kijk ?? 0) + op.dh; } else { b.x += op.dx; b.z += op.dz; } b.y += op.dy; }
      // 2. opzij, in stukjes die nooit door een muur heen kunnen
      const afx = b.vx * dt, afz = b.vz * dt, n = max(1, Math.ceil(hypot(afx, afz) / (b.r * .5))); const stap = (wasG ? STAP : b.vy <= 0 ? .26 : .1) * mt;
      for (let i = 0; i < n; i++) { b.x += afx / n; b.z += afz / n; for (let k = 0; k < 2; k++) { let raak = false; for (const o of R.rond(b.x, b.z)) { if (!o.aan || o.dun || o.spook || o.y0 >= b.y + b.h - .04) continue; if (R.uit(o, b.x, b.z, Q) >= b.r) continue; const t = Q.d < 0 ? R.top(o, b.x, b.z) : R.top(o, b.x - Q.nx * Q.d, b.z - Q.nz * Q.d); if (t - b.y <= stap) continue; if (wasG && o === op) continue;
        const { nx, nz, d } = Q; b.x += nx * (b.r - d); b.z += nz * (b.r - d); const vn = b.vx * nx + b.vz * nz; if (vn < 0) { if (vn < -1.5 * mt || !uit.muur) { uit.muur = o; uit.nx = nx; uit.nz = nz; uit.top = t; } b.vx -= vn * nx; b.vz -= vn * nz; } else if (!uit.muur) { uit.muur = o; uit.nx = nx; uit.nz = nz; uit.top = t; } raak = true; } if (!raak) break; } }
      // 3. omhoog en omlaag
      const y1 = b.y + b.vy * dt;
      if (b.vy > 0) { b.y = y1; for (const o of R.rond(b.x, b.z)) { if (!o.aan || o.dun || o.y0 > b.y + b.h || o.y0 < voorY + b.h - .22 * mt - abs(o.dy || 0)) continue; const d = R.uit(o, b.x, b.z, Q); if (d > b.r - .02) continue; /* maar een hoekje geraakt: je glipt erlangs in plaats van je hoofd te stoten */ if (d > b.r - .36 * mt && !o.spook) { b.x += Q.nx * (b.r - d); b.z += Q.nz * (b.r - d); continue; } if (o.spook && d > 0) continue; b.y = o.y0 - b.h; uit.stoot = o; } if (uit.stoot) b.vy = 0; b.grond = false; b.op = null; return uit; }
      const zoek = max(voorY, b.y) + (wasG ? STAP * mt : .02) + max(0, -(op?.dy || 0)), o = R.grond(b.x, b.z, zoek), g = R.gy;
      let dy = 0; for (const m of los) if (m.dy > 0 && m === o) dy = m.dy;
      if (o && (y1 <= g + dy + 1e-6 || wasG && g > b.y - (abs(b.vy) < 3 * mt ? .42 : .1) * mt)) { uit.land = !wasG; uit.val = b.vy; b.y = g; b.vy = 0; b.grond = true; b.op = o; } else { b.y = y1; b.grond = false; b.op = null; }
      return uit;
    },
    uitslag: { land: false, stoot: null, muur: null, nx: 0, nz: 0, top: 0, val: 0 },
    /// Zit hier een muur vlak voor je (voor muursprong en rand pakken)? Geeft ding, richting en hoogte.
    muur(b, dx, dz, ver = .16) { let best = null, bd = ver; for (const o of R.rond(b.x, b.z)) { if (!o.aan || o.dun || o.spook || o.y0 > b.y + b.h * .7) continue; const d = R.uit(o, b.x, b.z, Q) - b.r; if (d > bd || d < -.3 * R.maat) continue; if (dx * Q.nx + dz * Q.nz > -.3) continue; const t = R.top(o, b.x, b.z); if (t < b.y + .3 * R.maat) continue; bd = d; best = R.wand; best.o = o; best.nx = Q.nx; best.nz = Q.nz; best.top = t; } return best; },
    wand: { o: null, nx: 0, nz: 0, top: 0 },
    /// Is er plek om hier te staan?
    vrij(x, y, z, r, h) { for (const o of R.rond(x, z)) { if (!o.aan || o.dun || o.spook || o.y0 >= y + h || R.top(o, x, z) <= y + .02) continue; if (R.uit(o, x, z, Q) < r - .02) return false; } return true; },
  };
  const Q = { nx: 0, nz: 0, d: 0 }; return R;
}
