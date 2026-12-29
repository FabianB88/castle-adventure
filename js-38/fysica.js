// Lopen, springen, botsen. Een lichaam is een staande cilinder; de wereld bestaat uit blokken en ronde dingen waar je tegenaan botst én op kunt staan.
import { klem } from './basis.js';
const STAP = .3;
export class Ruimte {
  constructor(vloer = () => 0) { this.vloer = vloer; this.vast = []; this.vakken = new Map(); this.los = []; this.nr = 0; }
  /// De wereld is verdeeld in vakken van 8 meter, zodat een stap alleen kijkt naar wat in de buurt staat. Wat beweegt (beweegt: true) staat in een eigen lijst.
  over(o, doe) { const m = 1.3 + (o.hb ? Math.hypot(o.hb, o.hd) : 0), x0 = o.r ? o.x - o.r : o.x0, x1 = o.r ? o.x + o.r : o.x1, z0 = o.r ? o.z - o.r : o.z0, z1 = o.r ? o.z + o.r : o.z1; for (let i = Math.floor((x0 - m) / 8); i <= Math.floor((x1 + m) / 8); i++) for (let j = Math.floor((z0 - m) / 8); j <= Math.floor((z1 + m) / 8); j++) doe(i * 4096 + j); }
  erbij(o) { this.vast.push(o); o.nr = this.nr++; if (o.beweegt) this.los.push(o); else this.over(o, (k) => { const L = this.vakken.get(k); if (L) L.push(o); else this.vakken.set(k, [o]); }); return o; }
  /// Alles wat bij (x, z) in de buurt kan staan. De lijst wordt hergebruikt: niet bewaren.
  bij(x, z) { const L = this.vakken.get(Math.floor(x / 8) * 4096 + Math.floor(z / 8)); return !this.los.length ? L || [] : L ? L.concat(this.los) : this.los; }
  blok(x, z, b, d, y1, meer = {}) { const o = { x0: x - b / 2, x1: x + b / 2, z0: z - d / 2, z1: z + d / 2, y0: 0, y1, ...meer }; return this.erbij(o); }
  rond(x, z, r, y1, meer = {}) { const o = { x, z, r, y0: 0, y1, ...meer }; return this.erbij(o); }
  weg(o) { const i = this.vast.indexOf(o); if (i < 0) return; this.vast.splice(i, 1); if (o.beweegt) this.los.splice(this.los.indexOf(o), 1); else this.over(o, (k) => { const L = this.vakken.get(k), n = L ? L.indexOf(o) : -1; if (n >= 0) L.splice(n, 1); }); }
  /// Hoogste plek waar je op (x, z) kunt staan als je voeten op hoogte y zijn.
  grond(x, z, y, r = .16, door = false) {
    let h = this.vloer(x, z); this.laatst = null; for (const o of this.bij(x, z)) { if (o.uit || o.y1 > y + (o.dun ? .06 : STAP) || o.y1 <= h || (o.dun && door)) continue; let op; if (o.draai !== undefined) { const c = Math.cos(o.draai), n = Math.sin(o.draai), dx = x - o.x0, dz = z - o.z0; op = Math.abs(dx * c - dz * n) < o.hb + r && Math.abs(dx * n + dz * c) < o.hd + r; } else op = o.r ? Math.hypot(x - o.x, z - o.z) < o.r + r : x > o.x0 - r && x < o.x1 + r && z > o.z0 - r && z < o.z1 + r; if (op) { h = o.y1; this.laatst = o; } } return h;
  }
  /// Duwt een cirkel uit alle blokken. Geeft terug of er iets geraakt is.
  duw(p, r, h) {
    let raak = false; for (const o of this.bij(p.x, p.z)) {
      if (o.uit || o.dun || p.y >= o.y1 - STAP || p.y + h <= o.y0) continue;
      if (o.r) { const dx = p.x - o.x, dz = p.z - o.z, a = Math.hypot(dx, dz), m = r + o.r; if (a < m) { const k = a > .001 ? m / a : 0; p.x = o.x + (k ? dx * k : m); p.z = o.z + (k ? dz * k : 0); raak = true; this.muurO = o; this.nx = a > .001 ? dx / a : 1; this.nz = a > .001 ? dz / a : 0; } continue; }
      const nx = klem(p.x, o.x0, o.x1), nz = klem(p.z, o.z0, o.z1), dx = p.x - nx, dz = p.z - nz, a = Math.hypot(dx, dz); if (a >= r) continue; raak = true; this.muurO = o; this.nx = a > .0001 ? dx / a : 0; this.nz = a > .0001 ? dz / a : 0;
      if (a > .0001) { p.x = nx + dx / a * r; p.z = nz + dz / a * r; } else { const L = [[p.x - o.x0, -1, 0], [o.x1 - p.x, 1, 0], [p.z - o.z0, 0, -1], [o.z1 - p.z, 0, 1]].sort((q, w) => q[0] - w[0])[0]; if (L[1]) p.x = L[1] < 0 ? o.x0 - r : o.x1 + r; else p.z = L[2] < 0 ? o.z0 - r : o.z1 + r; }
    } return raak;
  }
  /// Vrije lijn op borsthoogte tussen twee punten?
  zicht(a, b, y = 1) { const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / .4); for (let i = 1; i < n; i++) { const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n; for (const o of this.vast) if (!o.uit && !o.dun && !o.breekt && o.y1 > y && (o.r ? Math.hypot(x - o.x, z - o.z) < o.r : x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1)) return false; } return true; }
  /// Alles in de vakken tussen a en b (elk ding één keer). De lijst wordt hergebruikt: niet bewaren.
  langs(a, b) { const L = this.lijst ||= []; L.length = 0; const m = this.merk = (this.merk || 0) + 1, i0 = Math.floor((Math.min(a.x, b.x) - .5) / 8), i1 = Math.floor((Math.max(a.x, b.x) + .5) / 8), j0 = Math.floor((Math.min(a.z, b.z) - .5) / 8), j1 = Math.floor((Math.max(a.z, b.z) + .5) / 8); for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const V = this.vakken.get(i * 4096 + j); if (V) for (const o of V) if (o.merk !== m) { o.merk = m; L.push(o); } } for (const o of this.los) L.push(o); return L; }
  /// Hoe ver kun je van a naar b kijken op hoogte y? 1 = helemaal, .4 = na 40% staat er een muur. Voor de camera.
  straal(a, b, ya, yb) { let q = 1; const dx = b.x - a.x, dz = b.z - a.z; for (const o of this.langs(a, b)) { if (o.uit || o.dun || o.r || o.y1 < Math.min(ya, yb) || o.y0 > Math.max(ya, yb)) continue; let t0 = 0, t1 = q; for (const [p, d, l, h] of [[a.x, dx, o.x0 - .25, o.x1 + .25], [a.z, dz, o.z0 - .25, o.z1 + .25]]) { if (Math.abs(d) < 1e-6) { if (p < l || p > h) t1 = -1; continue; } const u = (l - p) / d, v = (h - p) / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } if (t0 <= t1 && t0 > .001 && t0 < q) { const y = ya + (yb - ya) * t0, w = ya + (yb - ya) * t1; if (Math.max(y, w) > o.y0 && Math.min(y, w) < o.y1) q = t0; } } return q; }
  /// Onderkant van de vloer of galerij boven een punt, anders 99.
  plafond(x, z, y) { let h = 999; for (const o of this.bij(x, z)) if ((o.dun && !o.hoog || o.hut) && o.y0 > y + 1.7 && o.y0 < h && x > o.x0 - .03 && x < o.x1 + .03 && z > o.z0 - .03 && z < o.z1 + .03) h = o.y0; return h; }
  /// Eén stap voor een lichaam {p, v, r, h}. Geeft 'land' terug bij het neerkomen.
  stap(b, dt) {
    const p = b.p, v = b.v, n = Math.max(1, Math.ceil(Math.hypot(v.x, v.z) * dt / .2)); b.muur = false; for (let i = 0; i < n; i++) { p.x += v.x * dt / n; p.z += v.z * dt / n; if (this.duw(p, b.r, b.h)) { b.muur = true; b.nx = this.nx; b.nz = this.nz; b.muurTop = this.muurO.y1; } }
    const oud = p.y; p.y += v.y * dt; const g = this.grond(p.x, p.z, Math.max(oud, p.y), b.voet ?? .16, b.door > 0), was = b.grond, onder = this.laatst; b.vloer = g; b.vloerO = null;
    if (v.y <= 0 && (p.y <= g || (was && oud - g < STAP + .02 && oud >= g - .01))) { const hard = -v.y; p.y = g; v.y = 0; b.grond = true; b.vloerO = onder; b.stuit = false; return was ? '' : hard > 3 ? 'land' : 'zacht'; } b.grond = false; return '';
  }
}
