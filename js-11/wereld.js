// Wereld: tekenen, licht, lucht en modellen. Alle spelsoorten gebruiken deze ene basis.
import * as T from '../lib/drie.js'; import { seizoen, naar } from './basis.js';
export { T };
const V = window.VERSIE ? '?v=' + window.VERSIE : '';
export const LICHT = { lente: { boven: '#7fb8ff', onder: '#ffe0ec', zon: '#fff0d0', mist: '#cfe0ff' }, zomer: { boven: '#4a9cff', onder: '#ffe9b8', zon: '#fff2c8', mist: '#d8ecff' }, herfst: { boven: '#6a7fc8', onder: '#ffc48a', zon: '#ffd8a0', mist: '#e8c8a8' }, winter: { boven: '#2f4a9a', onder: '#c8b8f0', zon: '#ffe0b8', mist: '#a8b4e8' } };
export function maakWereld(doek) {
  const R = new T.WebGLRenderer({ canvas: doek, antialias: true, powerPreference: 'high-performance' }); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const S = new T.Scene(), C = new T.PerspectiveCamera(38, 16 / 9, .2, 760), laders = new Map(), stoffen = new Map(), pm = new T.PMREMGenerator(R); S.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture; S.environmentIntensity = .22; pm.dispose();
  const W = { R, S, C, T, schaal: Math.min(devicePixelRatio || 1, 1.5), seizoen: seizoen() };
  const hemel = new T.HemisphereLight('#b8c4ff', '#6a4650', 1.0), zon = new T.DirectionalLight('#ffe2b8', 2.0); zon.castShadow = true; zon.shadow.mapSize.set(2048, 2048); zon.shadow.bias = -.0004; zon.shadow.normalBias = .03; zon.shadow.radius = 5; S.add(hemel, zon, zon.target); Object.assign(W, { hemel, zon });
  /// Zon met schaduw rond een punt: hoek waaruit het licht komt en hoe groot het gebied is.
  W.zonOp = (x, y, z, dx = -6, dy = 14, dz = 9, r = 14) => { zon.target.position.set(x, y, z); zon.position.set(x + dx, y + dy, z + dz); const c = zon.shadow.camera; if (c.right !== r) { c.left = c.bottom = -r; c.right = c.top = r; c.near = 1; c.far = 60; c.updateProjectionMatrix(); } };
  const lucht = new T.Mesh(new T.SphereGeometry(735, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() }, t: { value: 0 }, nacht: { value: .55 } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 p;uniform vec3 a,b;uniform float t,nacht;float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}
    void main(){float y=clamp(p.y*1.3+.12,0.,1.);vec3 k=mix(b,a,pow(y,.6));vec2 q=vec2(atan(p.x,p.z)*40.,p.y*46.),i=floor(q),f=fract(q)-.5;float r=h(i),s=smoothstep(.13,.0,length(f-(vec2(h(i+3.),h(i+7.))-.5)*.6))*step(.9,r)*(.6+.4*sin(t*2.+r*60.));k+=s*nacht*smoothstep(.05,.4,p.y)*1.3;gl_FragColor=vec4(k,1.);
    #include <colorspace_fragment>
    }` })); lucht.frustumCulled = false; S.add(lucht);
  W.sfeer = (s = W.seizoen, nacht = .55) => { const L = LICHT[s], d = new T.Color('#141a48'); lucht.material.uniforms.a.value.set(L.boven).lerp(d, nacht); lucht.material.uniforms.b.value.set(L.onder).lerp(new T.Color('#4a3f8a'), nacht); lucht.material.uniforms.nacht.value = nacht; zon.color.set(L.zon).lerp(new T.Color('#b8c0ff'), nacht * .6); };
  /// Materiaal op naam: stof, glans, gloed (geeft zelf licht) en kleur (in het spel te verven).
  W.stof = (soort, kleur = '#ffffff') => { const k = soort + kleur; if (!stoffen.has(k)) stoffen.set(k, soort === 'gloed' ? new T.MeshBasicMaterial({ vertexColors: true, color: kleur, toneMapped: false }) : new T.MeshStandardMaterial({ vertexColors: true, color: kleur, side: T.DoubleSide, roughness: { glans: .24, kleur: .72 }[soort] ?? .84, metalness: soort === 'glans' ? .12 : 0 })); return stoffen.get(k); };
  W.laad = (naam) => { if (!laders.has(naam)) laders.set(naam, new T.GLTFLoader().loadAsync(new URL(`beeld/${naam}.glb${V}`, document.baseURI).href).then((g) => { const M = {}; for (const o of [...g.scene.children]) { M[o.name] = o; o.traverse((m) => { if (!m.isMesh) return; m.userData.soort = (m.material.name || 'stof').split('.')[0]; m.material = W.stof(m.userData.soort); m.castShadow = m.userData.soort !== 'gloed'; m.receiveShadow = true; }); } return M; })); return laders.get(naam); };
  /// Een kopie van een model, eventueel geverfd.
  W.stuk = (bron, kleur) => { const o = bron.clone(true); o.position.set(0, 0, 0); if (kleur) o.traverse((m) => { if (m.isMesh && m.userData.soort === 'kleur') m.material = W.stof('kleur', kleur); }); return o; };
  /// Portaal: draaiend sterrenlicht in een spitsboog van b breed met rechte zijden tot h.
  W.portaal = (b, h, k1, k2, open = 1) => { const r = b * 1.05, mx = r - b / 2, top = Math.acos(mx / r), v = new T.Shape(); v.moveTo(-b / 2, 0); v.lineTo(-b / 2, h); v.absarc(mx, h, r, Math.PI, Math.PI - top, true); v.absarc(-mx, h, r, top, 0, true); v.lineTo(b / 2, 0); const u = { t: { value: 0 }, a: { value: new T.Color(k1) }, b: { value: new T.Color(k2) }, open: { value: open } }; const m = new T.Mesh(new T.ShapeGeometry(v, 14), new T.ShaderMaterial({ side: T.DoubleSide, uniforms: u, vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 p;uniform float t,open;uniform vec3 a,b;float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){vec2 q=p-vec2(0.,${(h * .72).toFixed(2)});float r=length(q),w=atan(q.y,q.x)+r*1.7-t*.7;vec2 s=vec2(cos(w),sin(w))*r;float v=n(s*2.2+t*.15)*.6+n(s*5.-t*.2)*.4;vec3 k=mix(a,b,smoothstep(.25,.8,v+.18*r));k+=pow(v,5.)*1.9+smoothstep(.75,.0,r)*.55;vec2 g=floor(s*7.);k+=step(.94,h(g))*smoothstep(.32,.0,length(fract(s*7.)-.5))*(.7+.5*sin(t*3.+h(g+2.)*30.));gl_FragColor=vec4(mix(vec3(.05,.05,.12),k,open),1.);
    #include <colorspace_fragment>
    }` })); m.userData.u = u; return m; };
  W.maat = () => { const b = doek.clientWidth || innerWidth, h = doek.clientHeight || innerHeight; R.setPixelRatio(W.schaal); R.setSize(b, h, false); W.b = b; W.h = h; C.aspect = b / h; C.updateProjectionMatrix(); }; addEventListener('resize', W.maat); W.maat(); W.sfeer();
  let traag = 0; R.info.autoReset = false;
  /// Begin van een beeld: meet de snelheid en maakt het beeld iets minder scherp als de computer het niet bijhoudt.
  W.begin = (dt) => { R.info.reset(); lucht.material.uniforms.t.value += dt; traag = naar(traag, dt, dt, 1); if (traag > .024 && W.schaal > .75) { W.schaal = Math.max(.75, W.schaal - .15); traag = .016; W.maat(); } };
  /// Tekent met de camera in W.C in een deel van het scherm: r = [links, boven, breedte, hoogte], elk 0 tot 1.
  W.deel = (r) => { const b = Math.round(r[2] * W.b), h = Math.round(r[3] * W.h), x = Math.round(r[0] * W.b), y = Math.round((1 - r[1] - r[3]) * W.h); if (b < 2 || h < 2) return; const K = W.C; if (Math.abs(K.aspect - b / h) > .001) { K.aspect = b / h; K.updateProjectionMatrix(); } lucht.position.copy(K.position); R.setViewport(x, y, b, h); R.setScissor(x, y, b, h); R.setScissorTest(true); R.render(S, K); };
  W.teken = (dt) => { W.begin(dt); W.deel([0, 0, 1, 1]); };
  return W;
}
