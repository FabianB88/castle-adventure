// De gouden noten: in elk level hangt er één waar je alleen komt met een kracht die je later pas krijgt. Dat is de reden om terug te gaan.
// In de Bloeivelden vlieg je erheen met de lampion, op de Koekjeskust met een bel die je zelf blaast, op de Uurwerkhoogte met de opwindsleutel. Alle zes van een wereld, en iedereen draagt voortaan een gouden mantel.
import { OPEN4, OPEN5, OPEN6, OPEN7 } from './open.js';
export const NOOT = { b1: [46.2, 8.1, -10.8], b2: [84.3, 7, -18.9], b3: [160, 17.6, 11.5], b4: [61.8, 9.2, -19], b5: [147.7, -11.5, -19.6], b6: [63.4, 10.1, -21.8], k1: [90, 7.4, -12], k2: [60, 6, -14], k3: [69, 6, -12], k4: [78, 6, -14], k5: [96, 6, -14], k6: [102, 15.4, -16],
  u1: [32, 11.6, -9.4], u2: [27, 11.8, -9], u3: [52, 15.4, -9.4], u4: [2, 57.6, -17], u5: [21, 20.4, -9.6], u6: [57, 22.6, -9.6] };
/// Voor het Paddenstoelendiep, zodra dat opengaat.
export const NOOT4 = { p1: [91, 26, -19.6], p2: [105.6, 31.6, -13.2], p3: [75.4, 18.6, -17.4], p4: [97.8, 22.8, -13.8], p5: [87.8, 11.8, -18.4], p6: [99.4, 29.8, -16.8] };
export const WERELDNOTEN = [['b1', 'b2', 'b3', 'b4', 'b5', 'b6'], ['k1', 'k2', 'k3', 'k4', 'k5', 'k6'], ['u1', 'u2', 'u3', 'u4', 'u5', 'u6']], KRACHT = { b: 'lamp', k: 'adem', u: 'wind', p: 'glim', v: 'laars', z: 'fluit', w: 'zeil' };
/// Voor de Verffabriek: recht boven een gewoon stuk grond, zo hoog dat alleen de verflaarzen erbij komen.
export const NOOT5 = { v1: [55.4, 22.7, -8.2], v2: [147.4, 7.3, -8.2], v3: [46, 39.7, -8.2], v4: [74.6, 42.7, -8.2], v5: [100.6, 43.3, -8.2], v6: [54, 13.7, -8.2] };
/// Voor de Speelgoedzolder: in een kistje met een muizengat, op een blok. Een muis springt niet op het blok en wie gewoon is past niet door het gat: dat kan alleen met het krimpfluitje.
export const KIST = { z1: [90, -2, -2.5], z2: [74.5, 6.6, -5.5], z3: [51, .2, -5.5], z4: [-4.5, 0, -3.6], z5: [-6.5, 0, -2.6], z6: [13.5, 0, -4.4] }, KISTHOOG = 2.2, NOOT6 = Object.fromEntries(Object.entries(KIST).map(([k, [x, y, z]]) => [k, [x, y + KISTHOOG + .45, z - .45]]));
export const kist = ([x, y, z]) => { const v = y + KISTHOOG, w = { verf: 'plint', kaal: 1, rond: .12, wortel: 0 }, e = (a, b, y1, hx, hz, y0) => ({ x: a, z: b, y1, hx, hz, y0, d: y1 - y0, ...w }); return [e(x, z, v, 1.5, 1.7, y - .2), e(x, z - 1.5, v + 1.9, 1.4, .16, v), e(x - 1.24, z - .5, v + 1.9, .16, 1.0, v), e(x + 1.24, z - .5, v + 1.9, .16, 1.0, v), e(x, z + .4, v + 1.9, 1.4, .16, v + .72), e(x, z - .55, v + 2.15, 1.55, 1.25, v + 1.9)]; };
/// Voor de Stormzee: ver achter een eiland, boven zee, danst een vlieghaan. Met het zeil haal je hem net; hij schopt je langs de noot omhoog en draait de wind naar huis. [x, y, z van de haan]
export const ZEEHAAN = { w1: [-3, -7.4, -36], w2: [149, -7.4, -11.4], w3: [86, -7.4, -20], w4: [-5, -7.4, -35], w5: [-3, -7.4, -35], w6: [-7, -1.4, -35] }, NOOT7 = Object.fromEntries(Object.entries(ZEEHAAN).map(([k, [x, y, z]]) => [k, [x, y + 13.4, z - .6]]));
if (OPEN4) { Object.assign(NOOT, NOOT4); WERELDNOTEN.push(Object.keys(NOOT4)); }
if (OPEN5) { Object.assign(NOOT, NOOT5); WERELDNOTEN.push(Object.keys(NOOT5)); }
if (OPEN6) { Object.assign(NOOT, NOOT6); WERELDNOTEN.push(Object.keys(NOOT6)); }
if (OPEN7) { Object.assign(NOOT, NOOT7); WERELDNOTEN.push(Object.keys(NOOT7)); }
/// Hoeveel noten heb je in de wereld van dit level, en is de wereld compleet?
export const stand = (S, id) => { const L = WERELDNOTEN.find((q) => q.includes(id)) || []; return [L.filter((q) => S[q]?.noot).length, L.length]; }, goud = (S) => WERELDNOTEN.some((L) => L.every((q) => S[q]?.noot));
export const NOOTJE = '<svg viewBox="0 0 40 40"><path d="M16 6 33 3v21c0 4-3 7-7 7s-6-3-5-6 4-5 7-4V11l-8 2v16c0 4-3 7-7 7s-6-3-5-6 4-5 7-4Z" fill="#ffc21f" stroke="#5a2a96" stroke-width="3" stroke-linejoin="round"/></svg>';
/// De vorm: een dikke noot van goud met ronde randen. al: je hebt hem al, dan hangt er een lichte schaduw van.
export function maakNoten(T, S, n) {
  const kop = new T.Shape(); kop.absellipse(-.24, -.46, .33, .25, 0, Math.PI * 2, false, .35); const steel = new T.Shape([[-.02, -.46], [.1, -.46], [.1, .34], [.5, .12], [.54, .36], [.1, .74], [-.02, .74]].map(([a, b]) => new T.Vector2(a, b))), g = new T.ExtrudeGeometry([kop, steel], { depth: .16, bevelEnabled: true, bevelThickness: .06, bevelSize: .055, bevelSegments: 3, curveSegments: 14 }).translate(.02, 0, -.08);
  const st = new T.MeshStandardMaterial({ color: '#ffffff', roughness: .24, metalness: .3 }); st.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*.34;'); };
  const m = new T.InstancedMesh(g, st, n), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), A = new T.Vector3(), B = new T.Vector3(), K = new T.Color(); m.frustumCulled = false; m.castShadow = true; m.name = 'goudnoot'; m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); for (let i = 0; i < n; i++) m.setMatrixAt(i, M.makeScale(0, 0, 0)); S.add(m);
  return { zet(i, x, y, z, h, s, kleur = '#ffc21f') { m.setMatrixAt(i, M.compose(A.set(x, y, z), Q.setFromEuler(E.set(0, h, .12)), B.setScalar(s))); m.setColorAt(i, K.set(kleur)); m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }, weg(i) { m.setMatrixAt(i, M.makeScale(0, 0, 0)); m.instanceMatrix.needsUpdate = true; } };
}
