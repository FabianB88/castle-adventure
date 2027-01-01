// Wat je in de Kometenbeker draagt: een racepak en een helm met stofbril, in je eigen kleur. Wie in het kasteel een eigen hoed of bril op heeft, houdt die op: daaraan herken je elkaar. Alleen hier; thuis heb je gewoon je eigen kleren weer aan.
import { KLEREN } from '../doelen-kleren.js'; import { KLEED } from '../markt-waren.js'; import { LANDKLEED } from '../landcat.js';
const PLEK = new Map([...KLEREN.map((k) => [k[0], k[1]]), ...[...KLEED, ...LANDKLEED].map((q) => [q.id, q.plek])]);
/// Wat houdt iemand aan van zijn eigen kleren, en wat komt erbij?
export const wat = (eigen) => { const op = eigen.filter((id) => ['hoofd', 'gezicht'].includes(PLEK.get(id))); return ['racepak', ...(op.some((id) => PLEK.get(id) === 'hoofd') ? [] : ['racehelm']), ...op]; };
/// Maakt van een kledingstuk met losse kleuren één vorm: twaalf rijders in vier beelden kosten anders honderden tekenopdrachten.
export function enkel(T, w) {
  const L = [], inv = new T.Matrix4(), M = new T.Matrix4(); w.updateMatrixWorld(true); inv.copy(w.matrixWorld).invert(); w.traverse((o) => { if (o.isMesh && !o.material.transparent && !o.geometry.attributes.color) L.push(o); }); if (L.length < 2) return 0;
  const G = L.map((o) => { const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); q.applyMatrix4(M.multiplyMatrices(inv, o.matrixWorld)); return q; }), n = G.reduce((a, q) => a + q.attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3); let i = 0;
  G.forEach((q, j) => { const c = L[j].material.color, m = q.attributes.position.count; P.set(q.attributes.position.array, i * 3); N.set(q.attributes.normal.array, i * 3); for (let k = 0; k < m; k++) { C[(i + k) * 3] = c.r; C[(i + k) * 3 + 1] = c.g; C[(i + k) * 3 + 2] = c.b; } i += m; });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); for (const o of L) o.removeFromParent(); const e = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .42, side: T.DoubleSide })); e.castShadow = true; w.add(e); return L.length;
}
/// Het stuur hangt aan de rijder zelf, precies tussen zijn handen (maten uitgerekend: de hand blijft binnen drie centimeter van de rand): dan klopt het in elk voertuig en bij elk dier.
export const STUUR = { y: .64, z: .46, r: .23, kantel: 0, arm: .2, draai: .4 };
const maakStuur = (T, kleur) => { const g = new T.Group(), q = new T.Group(), d = new T.MeshStandardMaterial({ color: '#2a2450', roughness: .45 }), k = new T.MeshStandardMaterial({ color: kleur, roughness: .35 }), zet = (geo, m) => { const o = new T.Mesh(geo, m); o.castShadow = true; q.add(o); return o; }; zet(new T.TorusGeometry(STUUR.r, .034, 10, 30), d); for (let i = 0; i < 3; i++) { const o = zet(new T.BoxGeometry(.034, STUUR.r, .022).translate(0, STUUR.r / 2, 0), d); o.rotation.z = i * 2.094 + Math.PI; } zet(new T.CylinderGeometry(.062, .062, .05, 20).rotateX(Math.PI / 2), k); const as = new T.Mesh(new T.CylinderGeometry(.026, .034, .34, 10).rotateX(Math.PI / 2).translate(0, 0, .18), d); enkel(T, q); g.add(q, as); g.position.set(0, STUUR.y, STUUR.z); g.rotation.x = STUUR.kantel; return g; };
export async function maakRenkleding(T) {
  const SP = (await import('../spullen.js')).maakSpullen(T);
  return { SP,
    aan(A, wie, kleur) { if (!A?.o) return; const f = A.kleed ??= { o: A.o, d: A.D, g: A.g, tal: {} }; A.o.name = wie; for (const k in A.D) if (A.D[k].isObject3D && !A.D[k].userData.r) A.D[k].userData.r = new T.Euler(); for (const k of ['racepak', 'racehelm']) if (f.tal[k]) { f.tal[k].removeFromParent(); delete f.tal[k]; } SP.draag(f, wat(Object.keys(f.tal))); for (const k of ['racepak', 'racehelm']) if (f.tal[k]) { SP.verf(f.tal[k], kleur); enkel(T, f.tal[k]); } A.kleedK = 'ren'; A.stuurtje?.removeFromParent(); A.stuurtje = maakStuur(T, kleur); A.o.add(A.stuurtje); },
    uit(A) { if (!A) return; A.stuurtje?.removeFromParent(); A.stuurtje = null; if (!A.kleed || A.kleedK !== 'ren') return; SP.draag(A.kleed, []); A.kleedK = ''; } };
}
