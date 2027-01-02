// Wat tussen de camera en jou staat (lantaarnpaal, bedhemel, boomkruin, kast) lost op in een zachte cirkel om je heen. Muren, vloeren en daken doen niet mee: daar blijft de camera zelf voor weg.
/// Per beeld: waar iemand staat zoals de camera hem ziet (x, y, z) en hoe groot de cirkel is; w = 0 is niemand.
export const GAT = { value: [] };
/// van, tot: hoe ver iets voor je moet staan om op te lossen. Een tafel waar je aan staat blijft heel; een deurblad in de deuropening niet.
const DEEL = (van = '.75', tot = '1.5') => `
  { vec3 q=vGat;float d=-q.z,a=smoothstep(.25,1.05,d);
    for(int i=0;i<4;i++){vec4 g=uGat[i];if(g.w<=0.)break;float D=-g.z,v=D-d;if(v>${van}){vec2 e=(q.xy*(D/d)-g.xy)*vec2(1.,.82);a=min(a,max(smoothstep(g.w*.62,g.w,length(e)),1.-smoothstep(${van},${tot},v)));}}
    if(a<.985&&a<fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))+.015)discard; }`;
/// Geeft een materiaal het gat. Mag bovenop een eigen onBeforeCompile.
export const metGat = (T, m, van, tot) => { if (!GAT.value.length) for (let i = 0; i < 4; i++) GAT.value.push(new T.Vector4()); const eigen = m.onBeforeCompile, sleutel = m.customProgramCacheKey?.bind(m); m.onBeforeCompile = (s, r) => { eigen?.call(m, s, r); s.uniforms.uGat = GAT;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGat;').replace('#include <project_vertex>', '#include <project_vertex>\nvGat=mvPosition.xyz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGat;uniform vec4 uGat[4];').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>' + DEEL(van, tot)); };
  m.customProgramCacheKey = () => 'gat' + (van || '') + (sleutel ? sleutel() : ''); return m; };
/// Een materiaal met een gat kost extra tekentijd (de kaart kan dan minder overslaan). Daarom krijgt per beeld alleen wat er echt tussen staat het, en meteen na het tekenen weer zijn eigen stof.
const VAST = /^(vloer|wand|kap|dak|loper|kleed|glas|mozaiek|raam|hoograam|boog|groot|lijst|bodem|trap(?!kap)|balkon)/; // de bouw zelf blijft heel
const tweeling = new Map(), wissel = []; let lijst = [], lijstT = -1e9;
export const heeftGat = (m) => { tweeling.set(m, null); return m; };
/// De stof voor een deurblad: lost al op als het een handbreedte voor je hangt.
const deuren = new Map(); export const deurStof = (T, m) => { let d = deuren.get(m); if (!d) { deuren.set(m, d = m.clone()); d.onBeforeCompile = m.onBeforeCompile; if (Object.hasOwn(m, 'customProgramCacheKey')) d.customProgramCacheKey = m.customProgramCacheKey; const g = d.clone(); g.onBeforeCompile = m.onBeforeCompile; if (Object.hasOwn(m, 'customProgramCacheKey')) g.customProgramCacheKey = m.customProgramCacheKey; tweeling.set(d, metGat(T, g, '.12', '.45')); } return d; };
const gatVan = (T, m) => { let g = tweeling.get(m); if (!g) tweeling.set(m, g = metGat(T, m.clone())); return g; };
/// Zet de cirkels klaar voor dit beeld en geef wat ervoor staat het gat. L = [{ x, y, z, r }].
export function zetGat(W, C, L) {
  const T = W.T, nu = performance.now(); if (nu - lijstT > 1000) { lijstT = nu; lijst = []; W.S.traverse((m) => { if (m.isMesh && tweeling.has(m.material) && !VAST.test(m.name)) lijst.push(m); }); }
  if (!GAT.value.length) for (let i = 0; i < 4; i++) GAT.value.push(new T.Vector4());
  GAT.value.forEach((v, i) => { const q = L[i]; if (!q) { v.set(0, 0, -1, 0); return; } v.set(q.x, q.y, q.z, 1).applyMatrix4(C.matrixWorldInverse); v.w = q.r; });
  const c = C.position; /// Afstand van een punt tot het lijntje camera - speler, minus hoe breed de kegel daar is.
  const ervoor = (x, y, z, r) => { for (const q of L) { const dx = q.x - c.x, dy = q.y - c.y, dz = q.z - c.z, l2 = dx * dx + dy * dy + dz * dz, k = Math.max(0, Math.min(.93, ((x - c.x) * dx + (y - c.y) * dy + (z - c.z) * dz) / l2)); if (Math.hypot(x - c.x - dx * k, y - c.y - dy * k, z - c.z - dz * k) < r + .3 + q.r * k) return true; } return false; };
  if (L.length) for (const m of lijst) { if (!m.visible || !tweeling.has(m.material)) continue; if (m.userData.ervoor) { /* een bundel weet zelf welke stukken ervoor staan */ if (m.userData.ervoor(ervoor)) { wissel.push(m, m.material); m.material = gatVan(T, m.material); } continue; } const g = m.geometry, e = m.matrixWorld.elements; if (!g.boundingSphere) g.computeBoundingSphere(); const b = g.boundingSphere;
    if (m.isInstancedMesh) { if (!m.boundingSphere) m.computeBoundingSphere(); const s = m.boundingSphere; if (!ervoor(s.center.x + e[12], s.center.y + e[13], s.center.z + e[14], s.radius)) continue; let raak = false; const a = m.instanceMatrix.array; for (let i = 0; i < m.count && !raak; i++) { const j = i * 16, w = Math.max(Math.hypot(a[j], a[j + 1], a[j + 2]), Math.hypot(a[j + 4], a[j + 5], a[j + 6]), Math.hypot(a[j + 8], a[j + 9], a[j + 10])), p = b.center; raak = ervoor(a[j] * p.x + a[j + 4] * p.y + a[j + 8] * p.z + a[j + 12] + e[12], a[j + 1] * p.x + a[j + 5] * p.y + a[j + 9] * p.z + a[j + 13] + e[13], a[j + 2] * p.x + a[j + 6] * p.y + a[j + 10] * p.z + a[j + 14] + e[14], b.radius * w); } if (!raak) continue; }
    else { const p = b.center, w = Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10])); if (!ervoor(e[0] * p.x + e[4] * p.y + e[8] * p.z + e[12], e[1] * p.x + e[5] * p.y + e[9] * p.z + e[13], e[2] * p.x + e[6] * p.y + e[10] * p.z + e[14], b.radius * w)) continue; }
    wissel.push(m, m.material); m.material = gatVan(T, m.material); }
  return wissel.length / 2;
}
/// Na het tekenen: alles weer in zijn eigen stof.
export const wegGat = () => { for (let i = 0; i < wissel.length; i += 2) wissel[i].material = wissel[i + 1]; wissel.length = 0; };
