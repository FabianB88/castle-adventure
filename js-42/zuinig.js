// Zuinig tekenen: een reeks (InstancedMesh) waarvan de stukken bewegen, verschijnen en verdwijnen, stond altijd aan, ook leeg of achter je rug. levend(reeks) houdt bij waar de stukken echt zijn,
// zodat de tekenaar hem overslaat als er niets van in beeld is. Kost alleen rekenwerk als er iets veranderd is. Niet gebruiken als de stof zelf de stukken ver verplaatst (dan klopt de plek niet).
const LIJST = new Set();
/// Waar de stukken van een reeks zijn: { leeg, x, y, z, r } in de maat van de reeks zelf. Stukken met maat nul tellen niet mee.
export function waar(reeks) {
  const M = reeks.instanceMatrix.array, n = reeks.count, B = reeks.geometry.boundingSphere, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; let s2 = 0, leeg = true;
  for (let i = 0, k = 0; i < n; i++, k += 16) { const s = Math.max(M[k] * M[k] + M[k + 1] * M[k + 1] + M[k + 2] * M[k + 2], M[k + 4] * M[k + 4] + M[k + 5] * M[k + 5] + M[k + 6] * M[k + 6], M[k + 8] * M[k + 8] + M[k + 9] * M[k + 9] + M[k + 10] * M[k + 10]); if (s < 1e-8) continue; leeg = false; if (s > s2) s2 = s; for (let q = 0; q < 3; q++) { const v = M[k + 12 + q]; if (v < lo[q]) lo[q] = v; if (v > hi[q]) hi[q] = v; } }
  if (leeg) return { leeg }; const g = Math.sqrt(s2) * (Math.hypot(B.center.x, B.center.y, B.center.z) + B.radius); return { leeg, x: (lo[0] + hi[0]) / 2, y: (lo[1] + hi[1]) / 2, z: (lo[2] + hi[2]) / 2, r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 + g };
}
/// Meldt een reeks aan. ruim = extra meters, voor stof die een beetje waait of golft.
export function levend(reeks, ruim = .5) { if (!reeks.geometry.boundingSphere) reeks.geometry.computeBoundingSphere(); reeks.userData.ruim = ruim; reeks.userData.stand = -1; LIJST.add(reeks); return reeks; }
/// Eén keer per beeld, vlak voor het tekenen.
export function zuinig() {
  for (const m of LIJST) { if (!m.parent) { LIJST.delete(m); continue; } const u = m.userData; if (u.stand === m.instanceMatrix.version && u.aantal === m.count) continue; u.stand = m.instanceMatrix.version; u.aantal = m.count; const q = waar(m); m.layers.mask = q.leeg ? 0 : 1; if (q.leeg) continue; if (!m.boundingSphere) m.computeBoundingSphere(); m.boundingSphere.center.set(q.x, q.y, q.z); m.boundingSphere.radius = q.r + u.ruim; m.frustumCulled = true; }
}
export const aantalLevend = () => LIJST.size;
