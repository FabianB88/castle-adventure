// Het sterrenraam: een rond raam in het dak bij je bed. Ga liggen en je blik zweeft omhoog; er tekent zich een sterrenbeeld af (elke avond een ander) en er valt een ster waar je iets bij mag wensen.
import { klem } from './basis.js'; import { vandaag } from './kamer-kast.js';
/// Waar het raam zit: midden tussen twee balken, zo dicht mogelijk bij het bed.
const PLEK = { slaap4: [-50, -32], slaap3: [-64, -20], slaap2: [-48, -2], slaap1: [-50, 10], slaap5: [50, 10], slaap6: [50, -2], zolder1: [51.8, -16], zolder2: [62.2, -16] };
/// Onze eigen sterrenbeelden: [naam, punten, lijnen]. lus(n) = een gesloten rondje over de eerste n punten.
const lus = (n) => Array.from({ length: n }, (_, i) => [i, (i + 1) % n]);
export const BEELDEN = [
  [['De Slimme Vos', 'The Clever Fox'], [[-.7, .75], [-.35, .35], [.35, .35], [.7, .75], [.62, -.1], [0, -.75], [-.62, -.1]], lus(7)],
  [['De Theepot', 'The Teapot'], [[-.3, .35], [.3, .35], [.5, -.1], [.3, -.5], [-.3, -.5], [-.5, -.1], [.95, .35], [0, .68], [-.92, .15], [-.85, -.32]], [...lus(6), [2, 6], [0, 7], [7, 1], [5, 8], [8, 9], [9, 4]]],
  [['De Walvis met Haast', 'The Whale in a Hurry'], [[-.95, .5], [-.6, .08], [-1, -.12], [-.2, .3], [.4, .34], [.88, 0], [.4, -.38], [-.2, -.26], [.45, .62], [.24, .88], [.68, .86]], [[0, 1], [2, 1], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 1], [4, 8], [8, 9], [8, 10]]],
  [['Het Sleuteltje', 'The Little Key'], [[-.6, .36], [-.24, 0], [-.6, -.36], [-.96, 0], [.92, 0], [.52, 0], [.52, -.36], [.92, -.4]], [...lus(4), [1, 5], [5, 4], [5, 6], [4, 7]]],
  [['Het Scheve Kroontje', 'The Crooked Crown'], [[-.78, -.5], [-.94, .32], [-.42, -.02], [.06, .7], [.42, .08], [.92, .5], [.8, -.38]], lus(7)],
  [['De Uil zonder Bril', 'The Owl without Glasses'], [[-.5, .85], [-.2, .56], [.2, .56], [.5, .85], [.62, 0], [.3, -.78], [-.3, -.78], [-.62, 0], [0, .02], [-.26, .28], [.26, .28]], [...lus(8), [9, 8], [8, 10]]],
  [['Het Zeilbootje', 'The Little Sailing Boat'], [[-.85, -.28], [.85, -.28], [.46, -.7], [-.46, -.7], [0, -.28], [0, .86], [.68, -.08]], [[0, 4], [4, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 4]]],
  [['De Verloren Pantoffel', 'The Lost Slipper'], [[-.92, .36], [-.88, -.42], [.7, -.42], [.96, -.12], [.52, .14], [.02, .1], [-.36, .52]], lus(7)],
  [['Het Hart van het Kasteel', 'The Heart of the Castle'], [[0, .36], [.4, .74], [.84, .46], [.7, -.06], [0, -.8], [-.7, -.06], [-.84, .46], [-.4, .74]], lus(8)],
];
const START = 2.6, TEKEN = 5, VAL = 9.5, OM = 11;
export function maakSterrenraam(K, eigen, lig, { zet, kleur, D }) {
  const { W, H, S, geluid, spat, veld } = K, T = W.T, { F, Q } = eigen, ramen = new Map(); let t = 0;
  const hemel = new T.ShaderMaterial({ uniforms: { t: { value: 0 } }, vertexShader: 'varying vec2 p;void main(){p=position.xy/1.66;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 p;uniform float t;
    float hs(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}
    float vn(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
    void main(){float b=vn(p*2.2+vec2(t*.02,0.))*.6+vn(p*5.+7.)*.4;vec3 c=mix(vec3(.012,.016,.13),vec3(.09,.03,.30),smoothstep(-1.1,1.1,p.y+p.x*.4));float m=smoothstep(.55,.0,abs(p.y-p.x*.7+.25*sin(p.x*3.)));c+=vec3(.16,.10,.42)*m*b;
      for(int k=0;k<3;k++){float z=k==0?7.:k==1?13.:24.;vec2 q=p*z+float(k)*3.1,i=floor(q);float h=hs(i+float(k)*17.);if(h>.52){vec2 f=fract(q)-.5-(vec2(hs(i+2.),hs(i+5.))-.5)*.6;float R=(k==0?.15:.12)*(.5+h*.6),tw=.62+.38*sin(t*(1.2+3.*hs(i+9.))+h*40.);c+=mix(vec3(.75,.86,1.),vec3(1.,.85,.55),hs(i+4.))*tw*(1.-smoothstep(R*.15,R,length(f)))*(k==0?1.3:.8);}}
      c*=1.-.35*smoothstep(.8,1.,length(p));gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }` });
  /// De ster als vlak vormpje, en een lijn als dun strookje.
  const vorm = (() => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i, r = i % 2 ? .036 : .085; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } return new T.ShapeGeometry(s); })(), goud = new T.MeshBasicMaterial({ color: '#fff3b8', toneMapped: false }), lijn = new T.MeshBasicMaterial({ color: '#9fc4ff', transparent: true, opacity: .85, toneMapped: false }), streep = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, toneMapped: false, blending: T.AdditiveBlending, depthWrite: false }), M4 = new T.Matrix4(), NUL = new T.Matrix4().makeScale(0, 0, 0);
  const nummer = (k) => { const [, m, d] = vandaag().split('-').map(Number); return (m * 31 + d + eigen.IDS.indexOf(k) * 4) % BEELDEN.length; };
  const maak = (k) => { const [x, z] = PLEK[k], g = new T.Group(), h = (a) => H.dakhoogte(a, z, Q[k].y0 - 3), y0 = h(x), hl = (h(x + .5) - h(x - .5)), n = Math.hypot(hl, 1), op = { x: -hl / n, y: 1 / n }, m = { x: x - op.x * .42, y: y0 - op.y * .42, z }, fi = Math.atan2(-op.x, op.y); W.S.add(g);
    const ring = zet(g, 'gsterraam', m.x, m.y, m.z, 0, kleur(k)); ring.rotation.set(0, 0, fi); const dak = new T.Group(); W.S.add(dak); const buiten = zet(dak, 'gkoepel', m.x + op.x * 1.35, m.y + op.y * 1.35, m.z, 0, kleur(k)); buiten.rotation.set(0, 0, fi);
    const vl = new T.Group(); vl.rotation.x = Math.PI / 2; ring.add(vl); const lucht = new T.Mesh(new T.CircleGeometry(1.66, 48), hemel); lucht.position.z = -.02; vl.add(lucht);
    const [naam, P, E] = BEELDEN[nummer(k)], st = new T.InstancedMesh(vorm, goud, P.length), ln = new T.InstancedMesh(new T.PlaneGeometry(1, .022), lijn, E.length), val = new T.Mesh(new T.PlaneGeometry(1.15, .045), streep.clone()); st.frustumCulled = ln.frustumCulled = false; st.position.z = .06; ln.position.z = .05; val.position.z = .07; /* rechtop voor wie er ligt: de tekening draait mee met het bed */ const tek = new T.Group(); tek.rotation.z = Math.PI - Q[k].h; tek.add(st, ln, val); vl.add(tek);
    const teken = (e) => { for (let i = 0; i < P.length; i++) { const a = klem((e - .5 * i / P.length) * 6), q = a * (1 + .5 * Math.sin(Math.min(1, a) * Math.PI)); st.setMatrixAt(i, M4.makeScale(q || .0001, q || .0001, 1).setPosition(P[i][0] * 1.32, P[i][1] * 1.32, 0)); } for (let i = 0; i < E.length; i++) { const a = klem((e - .3 - .6 * i / E.length) * 8), [p, q] = E[i].map((j) => P[j]); if (!a) { ln.setMatrixAt(i, NUL); continue; } const dx = (q[0] - p[0]) * 1.32, dy = (q[1] - p[1]) * 1.32, l = Math.hypot(dx, dy); ln.setMatrixAt(i, new T.Matrix4().makeRotationZ(Math.atan2(dy, dx)).multiply(new T.Matrix4().makeScale(l * a, 1, 1)).setPosition(p[0] * 1.32 + dx * a / 2, p[1] * 1.32 + dy * a / 2, 0)); } st.instanceMatrix.needsUpdate = ln.instanceMatrix.needsUpdate = true; }; teken(0);
    const by = Q[k].by, af = Math.min(4.05, (m.y - by - 1.3) / op.y), o = { soort: 'raam', k, g, dak, L: [], licht: [], x, y: Q[k].y0, z, naam, val, teken, e: 0, was: -1, midden: m, van: { x: m.x - op.x * af, y: m.y - op.y * af, z: m.z }, wis() { ramen.delete(k); }, stap() {} }; ramen.set(k, o); return o; };
  /// Het raam van wie er in zijn eigen bed ligt, na een paar tellen.
  const bij = (s) => { const q = s.b.zit; return q?.lig && q.eigen && !s.wek ? ramen.get(q.eigen) : null; };
  lig.opBoven((s, b) => { const o = ramen.get(b.k); if (!o || !bij(s)) { s.sterE = Math.max(0, (s.sterE || 0) - .03); return o && s.sterE ? { van: o.van, naar: o.midden, e: s.sterE } : null; } s.sterE = klem((s.ligT - START) / 2.4); return { van: o.van, naar: o.midden, e: s.sterE }; });
  const magWens = (s) => F[s.id]?.wens !== vandaag(), nuVal = (s) => (s.ligT || 0) > VAL && ((s.ligT - VAL) % OM) < 4.6;
  return { maak, ramen, hemel,
    hier(s) { const o = bij(s); if (!o || (s.ligT || 0) < START + 1) return null; if (nuVal(s) && magWens(s)) return { tekst: ['Een vallende ster!', 'A shooting star!'], kan: true, knop: ['Doe een wens', 'Make a wish'] }; return s.ligT > START + TEKEN * .6 && s.ligT < VAL + 5 ? { tekst: [`Vanavond: ${o.naam[0]}`, `Tonight: ${o.naam[1]}`], kan: false, stil: true } : null; },
    gebruik(s) { const o = bij(s); if (!o || !nuVal(s) || !magWens(s)) return false; F[s.id].wens = vandaag(); veld.krijg('ster', 1); geluid('perfect'); K.tril(s); spat(o.midden.x, o.midden.y - .8, o.midden.z, ['#fff3b8', '#ffffff', '#9fc4ff'], 40, 1.6, 1.4); s.zegt = { t: 4, tekst: ['Gewenst! En er viel meteen een ster in je zak: +1', 'Wished! And a star fell right into your pocket: +1'] }; return true; },
    stap(dt) { t += dt; hemel.uniforms.t.value = t; for (const o of ramen.values()) { let T0 = 0; for (const s of S.values()) if (s.aan && bij(s) === o) T0 = Math.max(T0, s.ligT || 0); /* overdag zie je hem ook gewoon van onderaf, half getekend is raar: dan staat hij er helemaal */ const e = T0 ? klem((T0 - START) / TEKEN) : 1; if (Math.abs(e - o.was) > .004) { if (T0 && o.was < 1 && e >= 1) geluid('erbij'); o.was = e; o.teken(e); } const v = T0 > VAL ? ((T0 - VAL) % OM) / 2.1 : 2; o.val.visible = v < 1; if (v < 1) { if (!o.viel) { o.viel = true; geluid('staf'); } o.val.position.set(1.2 - 2.4 * v, .95 - 1.2 * v, .07); o.val.rotation.z = Math.atan2(1.2, 2.4); o.val.material.opacity = Math.sin(v * Math.PI); } else o.viel = false; } } };
}
