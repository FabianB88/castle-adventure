// De Zwevende Werelden: je eigen geest. De snelste keer dat een level is gehaald, loopt doorzichtig met je mee. Tien keer per tel een plek, dus een heel level past in een paar kilobyte.
import { maakHeld } from './held.js';
const TIK = .1, ST = ['', 'hang', 'optrek', 'stamp', 'plat', 'zweef', 'lamp', 'druppel', 'zit', 'rol', 'rolsprong', 'ver', 'duik', 'zwaai', 'gedragen', 'duw', 'glij', 'buk', 'zeil'], { floor, round, min, max, sin, cos, atan2, hypot } = Math;
/// Neemt van iedereen op waar hij is. Wie als eerste de doelbloem haalt, levert de geest.
export function maakOpname() {
  const B = new Map(), tijden = {}; let n = 0;
  return { tijden, wacht(i, t) { tijden[i] ??= +t.toFixed(2); },
    stap(K) { while (n * TIK <= K.t) { for (const P of K.spelers) { let L = B.get(P.id); if (!L) B.set(P.id, L = []); while (L.length < n) L.push(L.length ? L[L.length - 1] : null); const b = P.b, s = max(0, ST.indexOf(P.bel ? 'zweef' : b.staat)); L.push([round(b.x * 50), round(b.y * 50), round(b.z * 50), round(b.kijk * 20) % 126, s * 2 + (b.grond ? 1 : 0)]); } n++; } },
    /// Alleen het verschil met de vorige stap bewaren: dat zijn kleine getallen.
    klaar(id) { const L = (B.get(id) || []).filter(Boolean), uit = []; let v = [0, 0, 0, 0]; for (const q of L) { uit.push(...v.map((w, i) => q[i] - w), q[4]); v = q; } return L.length > 20 ? uit : null; } };
}
/// g = { w: dier, k: kleur, n: naam, t: tijd, L: band, s: tussentijden }
export function maakGeest(W, F, S, g) {
  const N = [], v = [0, 0, 0, 0]; for (let i = 0; i + 4 < g.L.length; i += 5) { for (let k = 0; k < 4; k++) v[k] += g.L[i + k]; N.push([v[0] / 50, v[1] / 50, v[2] / 50, v[3] / 20, g.L[i + 4]]); }
  const H = maakHeld(W, F, g.w, g.k), b = { x: 0, y: 0, z: 0, kijk: N[0]?.[3] || 0, vx: 0, vy: 0, vz: 0, staat: '', grond: true, sprong: 'spring', nx: 0, nz: 0, slip: 0, t: 0 }, stof = []; H.kijk = b.kijk;
  H.g.traverse((m) => { if (!m.isMesh) return; m.castShadow = false; m.receiveShadow = false; m.renderOrder = 4; const zet = (q) => { const n = q.clone(); n.transparent = true; n.opacity = 0; n.depthWrite = true; if (n.color) n.color.lerp(new W.T.Color('#d8f4ff'), .45); if (n.emissive) { n.emissive.set('#7fd0ff'); n.emissiveIntensity = .22; } stof.push(n); return n; }; m.material = Array.isArray(m.material) ? m.material.map(zet) : zet(m.material); }); S.add(H.g);
  return { g, H, b, weg() { H.g.removeFromParent(); stof.forEach((q) => q.dispose()); },
    /// t = de tijd in het level. Dicht bij jou wordt hij bijna onzichtbaar, zodat hij nooit in de weg zit.
    stap(t, dt, spelers) { const f = max(0, min(t / TIK, N.length - 1.001)), i = floor(f), u = f - i, p = N[i], q = N[min(N.length - 1, i + 1)]; if (!p) return; const spring = hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) > 4; const x = spring ? p[0] : p[0] + (q[0] - p[0]) * u, y = spring ? p[1] : p[1] + (q[1] - p[1]) * u, z = spring ? p[2] : p[2] + (q[2] - p[2]) * u; Object.assign(b, { x, y, z, vx: spring ? 0 : (q[0] - p[0]) / TIK, vy: spring ? 0 : (q[1] - p[1]) / TIK, vz: spring ? 0 : (q[2] - p[2]) / TIK, grond: !!(p[4] & 1), staat: ST[p[4] >> 1] || '' }); b.t += dt; const d = atan2(sin(q[3] - p[3]), cos(q[3] - p[3])); b.kijk = p[3] + d * u; H.stap(b, x, y, z, dt);
      let dicht = 9; for (const V of spelers) dicht = min(dicht, hypot(V.b.x - x, V.b.y - y, V.b.z - z)); const klaar = t > (N.length - 1) * TIK, o = klaar ? max(0, .4 - (t - (N.length - 1) * TIK) * .4) : .4 * max(.12, min(1, (dicht - .5) / 1.8)) * min(1, t * 2); for (const m of stof) m.opacity = o; H.g.visible = o > .01; } };
}
