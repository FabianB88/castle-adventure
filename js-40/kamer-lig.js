// Liggen in je eigen bed: de camera glijdt naar het voeteneinde, zodat je jezelf onder de dekens ziet en niet de binnenkant van een beddengordijn. Alleen als je je beeld voor jezelf hebt.
import { klem } from './basis.js';
const zacht = (t) => { t = klem(t); return t * t * (3 - 2 * t); }, pt = (x, z, h, u, v) => ({ x: x + u * Math.cos(h) + v * Math.sin(h), z: z - u * Math.sin(h) + v * Math.cos(h) });
export function maakLig({ eigen }) {
  let V = null; /// De plek met het vrijste zicht op het kussen, één keer uitgezocht per bed.
  const plek = (o) => o.ligCam ||= [[2.2, 3.6, 2.2], [-2.2, 3.6, 2.2], [1.1, 4.1, 2.35], [-1.1, 4.1, 2.35], [0, 3.9, 2.5], [1.6, 2.7, 2.6], [-1.6, 2.7, 2.6], [0, 2.7, 2.8]].map(([u, v, y]) => { const e = pt(o.bx, o.bz, o.h, u, v), k = pt(o.bx, o.bz, o.h, 0, -.2), C = { x: e.x, y: o.by + y, z: e.z }; return { ...C, n: eigen.dicht(C, { x: k.x, y: o.by + 1.2, z: k.z }) }; }).reduce((a, b) => b.n < a.n ? b : a);
  /// Wat er na een tijdje liggen te zien is (het sterrenraam): geeft { van, naar, e } of null.
  let boven = null;
  const camera = (z, L, dt) => { const s = L.length === 1 && L[0]; if (!s) return; const q = s.b.zit, o = q?.lig && q.eigen && !s.wek && eigen.Q[q.eigen]; s.ligE = klem((s.ligE || 0) + (o ? dt / 1.2 : -dt / .55)); if (o) { s.ligO = o; s.ligT = (s.ligT || 0) + dt; } else s.ligT = 0; if (!s.ligE || !s.ligO) return; const C = z.C, p = plek(s.ligO), b = s.ligO, a = Math.sin((s.ligT || 0) * .16) * .16; V ||= C.clone(); const k = pt(b.bx, b.bz, b.h, 0, -.15), dx = p.x - k.x, dz = p.z - k.z; V.position.set(k.x + dx * Math.cos(a) + dz * Math.sin(a), p.y, k.z + dz * Math.cos(a) - dx * Math.sin(a)); V.lookAt(k.x * .4 + s.b.p.x * .6, b.by + 1.05, k.z * .4 + s.b.p.z * .6);
    const e = zacht(s.ligE), w = boven?.(s, b); if (w?.e > 0) { V.updateMatrixWorld(); const P = V.position.clone(), Q0 = V.quaternion.clone(); V.up.set(Math.sin(b.h), 0, Math.cos(b.h)).negate(); V.position.set(w.van.x, w.van.y, w.van.z); V.lookAt(w.naar.x, w.naar.y, w.naar.z); V.up.set(0, 1, 0); const f = zacht(w.e); V.position.lerp(P, 1 - f); V.quaternion.slerp(Q0, 1 - f); }
    C.position.lerp(V.position, e); C.quaternion.slerp(V.quaternion, e); C.updateMatrixWorld(); z.af = Math.max(z.af, 2); };
  return { camera, plek, opBoven(f) { boven = f; } };
}
