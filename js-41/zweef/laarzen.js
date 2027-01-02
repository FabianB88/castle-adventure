// De verflaarzen: een paar bolle laarsjes dat bij elke stap van kleur verspringt. Zelf gebouwd uit bollen, dus ze werken in elke wereld zonder een extra model.
const KL = ['#ff4f9e', '#ffcb1f', '#2f92ff', '#ff7d1f', '#9a4bf0', '#2fc262'];
export function maakLaarzen(T, S, n) {
  const P = [], N = [], bij = (g) => { const q = g.toNonIndexed(); P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); };
  bij(new T.SphereGeometry(.15, 16, 12).scale(1, .72, 1.5).translate(0, .09, .06)); bij(new T.CylinderGeometry(.105, .115, .2, 16).translate(0, .2, -.03)); bij(new T.TorusGeometry(.11, .04, 8, 20).rotateX(Math.PI / 2).translate(0, .3, -.03)); bij(new T.CylinderGeometry(.17, .17, .035, 18).scale(.95, 1, 1.45).translate(0, .012, .05));
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  const m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ roughness: .3, metalness: 0 }), n * 2), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(0, 0, 0, 'YXZ'), A = new T.Vector3(), B = new T.Vector3(), C = new T.Color(); m.castShadow = true; m.frustumCulled = false; m.name = 'laarzen'; for (let i = 0; i < n * 2; i++) { m.setMatrixAt(i, M.makeScale(0, 0, 0)); m.setColorAt(i, C.set(KL[i % 6])); } S.add(m);
  const zet = (i, x, y, z, h, rx, s) => { m.setMatrixAt(i, M.compose(A.set(x, y, z), Q.setFromEuler(E.set(rx, h, 0)), B.setScalar(s))); m.instanceMatrix.needsUpdate = true; };
  return { KL, weg(i) { for (const j of [0, 1]) m.setMatrixAt(i * 2 + j, M.makeScale(0, 0, 0)); m.instanceMatrix.needsUpdate = true; },
    /// Een paar: stap = de fase van het lopen, k = hoe ver de benen uit elkaar gaan.
    paar(i, x, y, z, h, stap, k, s = 1, kleur = 0) { for (const j of [0, 1]) { const q = Math.sin(stap + j * Math.PI), zij = (j ? 1 : -1) * .15 * s, voor = q * .2 * k * s; zet(i * 2 + j, x + Math.cos(h) * zij + Math.sin(h) * voor, y + Math.max(0, Math.cos(stap + j * Math.PI)) * .12 * k * s, z - Math.sin(h) * zij + Math.cos(h) * voor, h, -q * .35 * k, s); m.setColorAt(i * 2 + j, C.set(KL[(kleur + j) % 6])); } m.instanceColor.needsUpdate = true; } };
}
