// Het wegdek van een renbaan, getekend in de shader: scherp van dichtbij, rustig in de verte, en zonder plaatjes. Elke baan heeft zijn eigen soort.
// vWeg = (dwars in meters, langs in meters, soort: 1 weg, .5 berm, 0 de rest). De punten krijgen dat mee in js/ren/weg.js.
const SOORT = { aarde: 1, planken: 2, blad: 3, tegels: 4, glazuur: 5 };
const HULP = `varying vec3 vWeg; uniform float dekT; uniform vec3 dekK[4];
float dh(vec2 p){ ivec2 q = ivec2(floor(p + .5)); uint n = uint(q.x) * 1597334677u ^ uint(q.y) * 3812015801u; n = (n ^ (n >> 15)) * 2654435769u; n ^= n >> 13; return float(n >> 8) / 16777216.; }
float dn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(dh(i), dh(i + vec2(1, 0)), f.x), mix(dh(i + vec2(0, 1)), dh(i + vec2(1, 1)), f.x), f.y); }
/* losse blaadjes: in elk vakje hooguit één, gedraaid en in een kleur uit het palet */
vec4 blaadje(vec2 p, float dicht){ vec2 g = floor(p), f = fract(p) - .5; float h = dh(g); if (h > dicht) return vec4(0.); float a = dh(g + 17.) * 6.28; f -= .34 * (vec2(dh(g + 5.), dh(g + 9.)) - .5); f = mat2(cos(a), sin(a), -sin(a), cos(a)) * f; float v = length(f * vec2(1., 1.9 + .8 * abs(f.x) * 4.)); return vec4(dekK[int(dh(g + 31.) * 3.99)] * (.8 + .4 * dh(g + 3.)), smoothstep(.34, .29, v)); }
`;
const KLEUR = `
{ float u = vWeg.x, s = vWeg.y, fw = max(fwidth(u), fwidth(s)), fijn = 1. - smoothstep(.06, .4, fw), a = abs(u); vec3 c = diffuseColor.rgb;
  if (vWeg.z > .9) {
#if DEK == 1 || DEK == 3
    c *= .88 + .24 * dn(vec2(u * .55, s * .22)); c *= 1. + (dn(vec2(u, s) * 6.) - .5) * .2 * fijn;
    float spoor = smoothstep(.62, .16, abs(a - 1.9)) + .7 * smoothstep(.55, .14, abs(a - 4.7)); c *= 1. - .17 * spoor * (.55 + .6 * dn(vec2(u * 1.7, s * .4)));
    { vec2 p = vec2(u, s) * 1.9, g = floor(p), f = fract(p) - .5 - .5 * (vec2(dh(g + 7.), dh(g + 13.)) - .5); float h = dh(g), r = .05 + .11 * dh(g + 3.); c = mix(c, c * 1.3 + .02, step(.7, h) * smoothstep(r, r * .55, length(f)) * fijn); c *= 1. - .22 * step(.7, h) * smoothstep(r * 1.5, r * .8, length(f + vec2(.03, .05))) * (1. - smoothstep(r, r * .6, length(f))) * fijn; }
#endif
#if DEK == 3
    { float d = .16 + .62 * smoothstep(2.2, 7., a) + .2 * dn(vec2(u * .3, s * .12)); vec4 b = blaadje(vec2(u, s) * 1.5 + 3., d); c = mix(c, b.rgb, b.a * fijn); b = blaadje(vec2(u, s) * 2.3, d * .8); c = mix(c, b.rgb, b.a * fijn); c = mix(c, dekK[1] * .75, (1. - fijn) * d * .35); }
#endif
#if DEK == 2
    { float p = s / .62, id = floor(p), q = fract(p), h = dh(vec2(id, 3.)); c *= .8 + .36 * h; c *= 1. - .2 * dn(vec2(u * .9 + h * 40., s * 16.)) * fijn; float r = min(q, 1. - q) * .62; c *= mix(1., .5, (1. - smoothstep(.012, .04 + fw, r)) * min(1., .06 / (fw + .03))); float l = fract((u + h * 5.) / 5.), j = min(l, 1. - l) * 5.; c *= mix(1., .55, (1. - smoothstep(.01, .035 + fw, j)) * fijn); vec2 n = vec2(j - .16, abs(q - .5) * .62 - .19); c = mix(c, vec3(.16, .13, .12), smoothstep(.034, .02, length(n)) * fijn); }
#endif
#if DEK == 4
    { vec2 p = vec2(u, s) / 1.75; p.x += .5 * mod(floor(p.y), 2.); vec2 id = floor(p), q = fract(p); float h = dh(id); c *= .78 + .42 * h; c *= .94 + .12 * dn(vec2(u, s) * 3.); vec2 r = min(q, 1. - q) * 1.75; float j = min(r.x, r.y); c *= .72 + .28 * smoothstep(.03, .16 + fw, j); dekGloed = dekK[int(mod(id.y * .25, 4.))] * (1. - smoothstep(.02, .07 + fw, j)) * min(1., .1 / (fw + .05)) * (.32 + .3 * sin(dekT * 1.6 - s * .16)); dekGloed += dekK[1] * step(.93, h) * (.12 + .1 * sin(dekT * 2. + h * 90.)) * smoothstep(.1, .3, j); }
#endif
#if DEK == 5
    { /* suikerglazuur: zachte kwaststreken en hagelslag in vier kleuren */ c *= .93 + .12 * dn(vec2(u * .5 + 2.2 * sin(s * .07), s * .1)); c *= 1. + (dn(vec2(u * 3., s * 1.1)) - .5) * .07 * fijn; for (int i = 0; i < 2; i++) { vec2 p = vec2(u, s) * (i == 0 ? 1.2 : 1.75) + float(i) * 7.3, g = floor(p), f = fract(p) - .5; float h = dh(g), a2 = dh(g + 11.) * 3.14; if (h > .7) { f -= .3 * (vec2(dh(g + 5.), dh(g + 9.)) - .5); f = mat2(cos(a2), sin(a2), -sin(a2), cos(a2)) * f; f.x -= clamp(f.x, -.2, .2); float v = length(f), e = fw * 1.2; vec3 k = h > .93 ? vec3(1.) : dekK[int(dh(g + 31.) * 3.99)]; c = mix(c, c * .72, smoothstep(.13 + e, .08, length(f - vec2(.02, .035))) * fijn); c = mix(c, k * (.9 + .5 * smoothstep(.06, .0, length(f - vec2(0., -.025)))), smoothstep(.085 + e, .07 - e * .3, v) * min(1., .16 / (fw + .05))); } } }
#endif
  } else if (vWeg.z > .3) { c *= .84 + .32 * dn(vec2(u * 1.3, s * 1.1)); c *= 1. + (dn(vec2(u, s) * 9.) - .5) * .34 * fijn; }
  diffuseColor.rgb = c; }
`;
/// Maakt van een gewone stof een wegdek. dek = { soort, kleuren: [vier] }. Geeft { stof, stap(dt) } terug.
export function maakDek(T, stof, dek = {}) { const n = SOORT[dek.soort] || 1, U = { dekT: { value: 0 }, dekK: { value: (dek.kleuren || ['#e8622a', '#f0a52a', '#c8382a', '#e8c23a']).map((k) => new T.Color(k)) } }; stof.defines = { ...stof.defines, DEK: n }; stof.customProgramCacheKey = () => 'dek' + n; stof.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 weg; varying vec3 vWeg;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWeg = weg;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + HULP + 'vec3 dekGloed = vec3(0.);').replace('#include <color_fragment>', '#include <color_fragment>\n' + KLEUR).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += dekGloed;'); }; return { stof, stap(dt) { U.dekT.value += dt; } }; }
