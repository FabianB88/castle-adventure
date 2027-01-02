// Zit er iets tussen jou en het beeld (de rand van een kom, een schip, het oppervlak van de melk), dan zie je jezelf erdoorheen: een vlakke vorm in je eigen kleur.
const { min } = Math;
export function maakSchim(T, g, kleur) {
  const M = new T.ShaderMaterial({ uniforms: { K: { value: new T.Color(kleur) } }, depthWrite: false, depthFunc: T.GreaterDepth ?? 6, vertexShader: 'varying vec3 n,c;void main(){vec4 q=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);c=normalize(-q.xyz);gl_Position=projectionMatrix*q;}', fragmentShader: 'varying vec3 n,c;uniform vec3 K;void main(){float r=1.-abs(dot(normalize(n),normalize(c)));gl_FragColor=vec4(mix(K*.82,mix(K,vec3(1.),.75),smoothstep(.35,.95,r)),1.);\n#include <colorspace_fragment>\n}' }), L = [], S = [];
  g.traverse((m) => { if (m.isMesh && !m.isInstancedMesh && !m.isSkinnedMesh) L.push(m); });
  // eerst de wereld, dan de vorm (alleen waar er iets voor zit), dan de held zelf eroverheen
  for (const m of L) { m.renderOrder = 2; const s = new T.Mesh(m.geometry, M); s.renderOrder = 1; s.frustumCulled = false; s.visible = false; s.raycast = () => {}; m.add(s); S.push(s); } let aan = false;
  return { zet(q) { if (q === aan) return; aan = q; for (const s of S) s.visible = q; }, get aan() { return aan; } };
}
/// Is er vaste grond of het oppervlak van de melk tussen de camera en dit punt?
export function verstopt(K, C, x, y, z) {
  const R = K.R, c = C.position, w = K.water?.[0]; if (w) { const zee = K.vlak(w, x, z); if (y + .3 < zee && c.y > zee) return true; }
  const lang = Math.hypot(x - c.x, y - c.y, z - c.z), n = min(40, Math.ceil(lang / .6)); for (let i = 1; i < n - 1; i++) { const f = i / n, a = c.x + (x - c.x) * f, b = c.y + (y - c.y) * f, d = c.z + (z - c.z) * f; for (const o of R.rond(a, d)) { if (!o.aan || o.spook || o.dun) continue; if (b <= o.y0 || b >= o.y1 + (o.bol || 0) || R.uit(o, a, d, NIKS) > 0) continue; if (b < R.top(o, a, d)) return true; } }
  return false;
}
const NIKS = {};
