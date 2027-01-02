// De opwindsleutel: een messing vleugelsleutel op je rug. Buk je, dan draait hij zich op; spring je, dan ratelt hij leeg.
/// Zes losse vormen tot één gemaakt, zodat vier spelers samen één tekenopdracht kosten.
export function maakSleutels(T, S, n) {
  const P = [], N = [], bij = (g) => { const q = g.toNonIndexed(); P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); };
  bij(new T.CylinderGeometry(.045, .045, .34, 10).rotateX(Math.PI / 2).translate(0, 0, -.12)); bij(new T.CylinderGeometry(.085, .085, .07, 14).rotateX(Math.PI / 2).translate(0, 0, .02)); for (const s of [-1, 1]) bij(new T.TorusGeometry(.135, .05, 9, 22).scale(1, 1.12, 1).translate(s * .15, 0, -.32)); bij(new T.SphereGeometry(.075, 12, 9).translate(0, 0, -.32));
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  const m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: '#ffcf5a', roughness: .28, metalness: .25, emissive: '#6a3a08', emissiveIntensity: .35 }), n), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(0, 0, 0, 'YXZ'), A = new T.Vector3(), B = new T.Vector3(); m.castShadow = true; m.frustumCulled = false; m.name = 'sleutels'; for (let i = 0; i < n; i++) m.setMatrixAt(i, M.makeScale(0, 0, 0)); S.add(m);
  return { zet(i, x, y, z, h, rol, s = 1, kantel = 0) { m.setMatrixAt(i, M.compose(A.set(x, y, z), Q.setFromEuler(E.set(kantel, h, rol)), B.setScalar(s))); m.instanceMatrix.needsUpdate = true; }, weg(i) { m.setMatrixAt(i, M.makeScale(0, 0, 0)); m.instanceMatrix.needsUpdate = true; } };
}
