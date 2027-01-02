// De lucht van een renbaan: verloop, zon of maan met gloed, wolken die traag schuiven, sterren en verre heuvels in twee lagen.
// Alles in één tekenopdracht en altijd om de kijker heen, dus je rijdt er nooit naartoe en hij valt nooit buiten beeld. (De oude luchtbol was groter dan de camera ver kan zien: dan zat er een hoekig gat in de lucht.)
const VERT = 'varying vec3 r; void main(){ r = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }';
const FRAG = `varying vec3 r; uniform vec3 boven, onder, warm, zon, h1, h2, wolk, schaduw; uniform vec3 plek; uniform float t, nacht, dek, hoog, maat;
/* rekent met gehele getallen: met breuken rondde de grafische chip links en rechts van een ruitje net anders af, en dat gaf rechte sneden in de wolken */
float hs(vec2 p){ ivec2 q = ivec2(floor(p + .5)); uint n = uint(q.x) * 1597334677u ^ uint(q.y) * 3812015801u; n = (n ^ (n >> 15)) * 2654435769u; n ^= n >> 13; return float(n >> 8) / 16777216.; }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + vec2(1, 1)), f.x), f.y); }
/* elke laag gedraaid, en eerst een beetje vervormd: anders zie je de ruitjes van de ruis als rechte strepen */
float fb(vec2 p){ const mat2 M = mat2(.8, .6, -.6, .8); p += .55 * vec2(ns(p * .9 + 11.), ns(p * .9 + 29.)); float v = 0., a = .52; for (int i = 0; i < 4; i++) { v += a * ns(p); p = M * p * 2.07 + 5.3; a *= .5; } return v / .975; }
float berg(float a, float s){ return .5 + .24 * sin(3. * a + s) + .15 * sin(7. * a + s * 2.3) + .08 * sin(13. * a + s * 4.1) + .04 * sin(29. * a + s * 1.7); }
void main(){ vec3 d = normalize(r); float h = d.y, a = atan(d.z, d.x), s = max(dot(d, plek), 0.);
  vec3 c = mix(onder, boven, smoothstep(-.02, .62, h)); c = mix(c, warm, exp(-max(h, 0.) * 6.) * .38);
  if (nacht > .5 && h > .02) { vec2 q = vec2(a * 26., asin(h) * 30.), i = floor(q); float w = hs(i), x = length(fract(q) - .5 - .35 * (vec2(hs(i + 3.), hs(i + 9.)) - .5)); c += vec3(1., .95, .82) * step(.80, w) * smoothstep(.09, .02, x) * (.55 + .45 * sin(t * (1. + 3. * hs(i + 5.)) + w * 40.)); }
  c += zon * (pow(s, 7.) * .16 + pow(s, 90.) * .38) * (1. - .45 * nacht); c = mix(c, zon * 1.12, smoothstep(maat, maat + .0007, s));
  if (h > .015) { vec2 p = d.xz / (h + .3) * 1.9 + vec2(t * .008, t * .003); float n = fb(p), l = fb(p + plek.xz * .16), m = smoothstep(dek, dek + .11, n) * smoothstep(.02, .2, h); c = mix(c, mix(schaduw, wolk, smoothstep(-.05, .09, n - l + .02)), m * .92); }
  float b2 = berg(a, 1.7) * hoog + .012, b1 = berg(a, 5.2) * hoog * .62; c = mix(c, mix(h2, onder, .48), smoothstep(b2 + .0016, b2 - .0016, h)); c = mix(c, mix(h1, onder, .24), smoothstep(b1 + .0016, b1 - .0016, h));
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
/// def.hemel: { zon: [x, y, z] waar de zon staat, heuvels: [dichtbij, ver], hoog, wolk: hoeveel (0 weinig, 1 veel), warm }.
export function maakHemel(T, def) { const q = def.hemel || {}, K = (k) => new T.Color(k), n = !!def.nacht, dek = .66 - .2 * (q.wolk ?? .5), mat = new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: T.BackSide, depthWrite: false, depthTest: true, fog: false, uniforms: { boven: { value: K(def.lucht[0]) }, onder: { value: K(def.lucht[1]) }, warm: { value: K(q.warm || (n ? '#8a6ad8' : '#fff1d6')) }, zon: { value: K(n ? '#fff6d8' : def.zon) }, h1: { value: K(q.heuvels?.[0] || def.grond) }, h2: { value: K(q.heuvels?.[1] || def.grond) }, wolk: { value: K(q.wolkKleur || (n ? '#6a6ac8' : '#ffffff')) }, schaduw: { value: K(q.schaduw || (n ? '#3a3a90' : '#c9dcf6')) }, plek: { value: new T.Vector3(...(q.zon || [.55, .4, .5])).normalize() }, t: { value: 0 }, nacht: { value: n ? 1 : 0 }, dek: { value: dek }, hoog: { value: q.hoog ?? .085 }, maat: { value: n ? .9975 : .9987 } } });
  const m = new T.Mesh(new T.SphereGeometry(10, 32, 20), mat); m.frustumCulled = false; m.renderOrder = -10; m.name = 'hemel'; return { m, stap(dt) { mat.uniforms.t.value += dt; } }; }
/// Bomen in een ander seizoen: alles wat groen is krijgt een tint uit het palet, de stam blijft. Geeft een kopie terug.
export function hertint(T, o, kleur) { const uit = o.clone(true), c = new T.Color(kleur); uit.traverse((m) => { if (!m.isMesh || !m.geometry.attributes.color) return; const g = m.geometry = m.geometry.clone(), P = g.attributes.color; for (let i = 0; i < P.count; i++) { const r = P.getX(i), v = P.getY(i), b = P.getZ(i); if (v > r * 1.04 && v > b * 1.04) { const l = Math.min(1.5, v / .34); P.setXYZ(i, Math.min(1, c.r * l), Math.min(1, c.g * l), Math.min(1, c.b * l)); } } P.needsUpdate = true; }); return uit; }
