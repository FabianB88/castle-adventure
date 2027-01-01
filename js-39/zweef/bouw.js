// De Zwevende Werelden: van leveldata naar grond waar je op staat. Elk stuk grond is een kussen van dik mos op een brok gestreepte aarde, met wortels eronder.
// De patronen (vlekken, sprietjes, lagen, steentjes) rekent de videokaart uit, dus een heel eiland is maar een paar honderd driehoeken.
const { sin, cos, hypot, max, min, PI, abs, floor, sign } = Math;
const ruis = (x) => { const s = sin(x * 127.1 + 11.7) * 43758.5453; return s - floor(s); }, golf = (l, z) => .5 + .5 * sin(l * 1.9 + z) * .6 + .5 * sin(l * 4.3 + z * 2.1) * .4;
/// Kleuren per wereld. mos: drie tinten, rand: het licht op de rand, aarde: de lagen, steen: wat erin zit.
export const KLEUR = {
  bloem: { mos: ['#5fd06a', '#a6ec5a', '#27a98a'], rand: '#d8ff8a', aarde: ['#b06fd6', '#c884dc', '#9a5cc8', '#f0a0c0'], steen: '#fff0d8', onder: '#4a2f86', glans: '#fff3b0' },
  ochtend: { mos: ['#4fd08a', '#9df07a', '#1fa8a4'], rand: '#d6ffb0', aarde: ['#5a8fe0', '#74a8ec', '#4a74cc', '#b8e0f4'], steen: '#ffffff', onder: '#2f3f9a', glans: '#fff8c8' },
  avond: { mos: ['#3aa884', '#8ad85c', '#1f7a90'], rand: '#dcff82', aarde: ['#7a4ab8', '#9462ca', '#5a3aa2', '#e07fb0'], steen: '#ffe0c0', onder: '#33206e', glans: '#ffd890' },
  // de huid van de Slaper, en zijn kussen
  huid: { mos: ['#f0b4cc', '#f8cfe0', '#e69ac0'], rand: '#ffe6f0', aarde: ['#d888b4', '#e8a0c4', '#c874a8', '#f4c0d8'], steen: '#ffe6f0', onder: '#7a3a8a', glans: '#fff0f4' },
  kussen: { mos: ['#8fd4ff', '#c4ecff', '#6fb8f8'], rand: '#ffffff', aarde: ['#6fb8f8', '#ffffff', '#8fd4ff', '#ffffff'], steen: '#ffffff', onder: '#3f6ac8', glans: '#ffffff' },
  // de tuin van Meneer Strak: gemillimeterd gras en geknipte haag
  gazon: { mos: ['#7ccf5a', '#8fdc66', '#6cc04e'], rand: '#c8f58a', aarde: ['#8a7ac8', '#9c8cd6', '#7a68ba', '#c8b8f0'], steen: '#e8e0ff', onder: '#3a2f7a', glans: '#f0ffc0', maai: true },
  haag: { mos: ['#2f9a5c', '#3fb06a', '#25835a'], rand: '#7fe08a', aarde: ['#2f9a5c', '#38a864', '#278a56', '#3fb872'], steen: '#58c884', onder: '#1c5a48', glans: '#c8ffb0' },
  // de Koekjeskust: muntglazuur met spikkels op taartlagen, kale koekjes, en wafels met ruitjes
  koek: { mos: ['#74e6c0', '#a9f6da', '#4fcfb0'], rand: '#ffffff', aarde: ['#d08a42', '#fff0d2', '#8a4c34', '#ff94bc'], steen: '#fff6e4', onder: '#5a2c24', glans: '#fff3d0', hagel: true },
  koekje: { mos: ['#f0b968', '#ffd894', '#dc9c48'], rand: '#fff0c4', aarde: ['#d9943f', '#eab062', '#c47c30', '#f4c67c'], steen: '#7a4028', onder: '#7a4422', glans: '#fff0c0', kaal: true },
  wafel: { mos: ['#eba94e', '#ffca78', '#cf8632'], rand: '#ffe6ac', aarde: ['#d98f3a', '#eba94e', '#c27828', '#f4c06a'], steen: '#ffe6ac', onder: '#7a4422', glans: '#fff0c0', ruit: true },
  maan: { mos: ['#3fae9a', '#7fe0c0', '#2a6fa8'], rand: '#c8fff0', aarde: ['#5a4ac0', '#7a62d8', '#3f3a9a', '#9a8af0'], steen: '#d8e4ff', onder: '#231a5a', glans: '#d8fff4' },
};
/// De omtrek van een stuk grond, met de klok mee: punten met hun richting naar buiten en hoe ver je langs de rand bent.
export function omtrek(q) {
  const P = []; if (q.r) { const n = max(18, min(72, Math.round(q.r * 2 * PI / (q.grof || .55)))); for (let i = 0; i < n; i++) { const a = i / n * PI * 2; P.push({ x: sin(a) * q.r, z: cos(a) * q.r, nx: sin(a), nz: cos(a) }); } }
  else { const r = min(q.rond ?? .9, q.hx * .98, q.hz * .98), m = max(4, Math.round(r * 5)), rechts = (a, b) => { const l = hypot(b.x - a.x, b.z - a.z), n = floor(l / .8); for (let i = 1; i <= n; i++) { const f = i / (n + 1); P.push({ x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f, nx: a.nx, nz: a.nz }); } }; let vorig = null, eerste = null; for (let h = 0; h < 4; h++) { const cx = (h < 2 ? 1 : -1) * (q.hx - r), cz = (h === 0 || h === 3 ? 1 : -1) * (q.hz - r); for (let i = 0; i <= m; i++) { const a = (h + i / m) * PI / 2, p = { x: cx + sin(a) * r, z: cz + cos(a) * r, nx: sin(a), nz: cos(a) }; if (i === 0 && vorig) rechts(vorig, p); P.push(p); eerste ||= p; vorig = p; } } rechts(vorig, eerste); }
  let l = 0; P.forEach((p, i) => { if (i) l += hypot(p.x - P[i - 1].x, p.z - P[i - 1].z); p.l = l; }); return P;
}
/// Eén stuk grond als driehoeken. q: { x, z, y1 (bovenkant), y0 (onderkant), hx, hz | r, h, helling, bol, tint, wortel }.
export function grondVorm(q, top) {
  const O = omtrek(q), N = O.length, V = { p: [], a: [], i: [] }, c = cos(q.h || 0), s = sin(q.h || 0), zd = (q.x || 0) * .7 + (q.z || 0) * 1.3, dik = q.y1 - q.y0, tint = q.tint || 0, lang = O[N - 1].l + .8;
  const punt = (x, z, y, laag, ao, l) => { const X = q.x + x * c + z * s, Z = q.z - x * s + z * c, H = top ? top(X, Z) - q.y1 : 0; V.p.push(X, y > -.9 ? q.y1 + H + y : q.y1 + y + H * max(0, 1 + (y + .9) / max(.5, dik - .9)), Z); V.a.push(laag, ao, tint, l); };
  const ring = (uit, y, laag, ao, f = 1) => { const n = V.p.length / 3; O.forEach((p, i) => { const u = typeof uit === 'function' ? uit(p, i) : uit, w = typeof y === 'function' ? y(p, i) : y; punt((p.x + p.nx * u) * f, (p.z + p.nz * u) * f, w, laag, ao, p.l); }); return n; }, band = (a, b) => { for (let i = 0; i < N; i++) { const j = (i + 1) % N; V.i.push(a + i, b + i, b + j, a + i, b + j, a + j); } };
  // bovenkant: van het midden naar de rand
  const m = V.p.length / 3; punt(0, 0, 0, 0, 1, 0); const stappen = q.bol || q.helling ? [.16, .34, .52, .7, .86] : [.5, .86]; let vorig = null; for (const f of stappen) { const n = ring(-.42, 0, 0, 1, f); if (vorig === null) for (let i = 0; i < N; i++) V.i.push(m, n + i, n + (i + 1) % N); else band(vorig, n); vorig = n; }
  let n = ring(-.42, 0, 0, 1); band(vorig, n); vorig = n; const drip = (p) => .20 + .30 * golf(p.l, zd) * min(1, dik / 1.4);
  for (const [u, y, laag, ao] of [[-.16, .035, .35, 1], [.02, .0, .7, 1], [.11, -.1, 1, 1], [.135, (p) => -.1 - drip(p) * .55, 1, .92], [.09, (p) => -.1 - drip(p), 1, .72], [-.02, (p) => -.12 - drip(p) * 1.02, 1, .4]]) { n = ring(u, y, laag, ao); band(vorig, n); vorig = n; }
  // aarde
  const w = q.wortel ?? min(4.5, .5 + (q.r || min(q.hx, q.hz)) * .75), krom = (p, k) => (ruis(floor(p.l / lang * N) * .37 + k + zd) - .5) * .12; n = ring(-.07, -.14, 2, .3); vorig = n; const D = max(.35, dik); for (const f of [.3, .62, 1]) { const y = -D * f; n = ring((p) => -.07 - .1 * f + krom(p, f * 7), y, 2, min(1, .45 + f * .8)); band(vorig, n); vorig = n; }
  if (w > 0) for (const [f, k] of [[.22, .84], [.5, .6], [.78, .34], [.95, .13]]) { n = ring((p) => krom(p, f * 9) * 3, (p) => -D - w * (f + (ruis(p.l * 3.1 + zd) - .5) * .1), 3, 1 - f * .5, k); band(vorig, n); vorig = n; }
  const e = V.p.length / 3; punt(0, 0, -D - w, w > 0 ? 3 : 2, .5, 0); for (let i = 0; i < N; i++) V.i.push(vorig + i, e, vorig + (i + 1) % N); return V;
}
/// Alle stukken samen tot één ding om te tekenen.
export function samen(T, L) { const P = [], A = [], I = []; for (const v of L) { const n = P.length / 3; for (const k of v.p) P.push(k); for (const k of v.a) A.push(k); for (const k of v.i) I.push(k + n); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aard', new T.Float32BufferAttribute(A, 4)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingSphere(); g.computeBoundingBox(); return g; }
/// De grondstof: mos met vlekken en sprietjes, een lichte rand, en gestreepte aarde vol ronde steentjes.
export function grondStof(T, k = KLEUR.bloem) {
  const u = { M1: k.mos[0], M2: k.mos[1], M3: k.mos[2], RA: k.rand, A1: k.aarde[0], A2: k.aarde[1], A3: k.aarde[2], A4: k.aarde[3], ST: k.steen, ON: k.onder, GL: k.glans }, m = new T.MeshStandardMaterial({ roughness: .9, metalness: 0 });
  m.onBeforeCompile = (s) => { for (const [n, h] of Object.entries(u)) s.uniforms[n] = { value: new T.Color(h) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aard;varying vec4 vA;varying vec3 vP;varying vec3 vN2;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvA=aard;vP=position;vN2=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vA;varying vec3 vP;varying vec3 vN2;uniform vec3 M1,M2,M3,RA,A1,A2,A3,A4,ST,ON,GL;
float zh(vec2 q){vec3 p=fract(vec3(q.xyx)*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float zn(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(zh(i),zh(i+vec2(1,0)),f.x),mix(zh(i+vec2(0,1)),zh(i+vec2(1,1)),f.x),f.y);}
float spriet(vec2 q){vec2 c=floor(q),f=fract(q)-.5;float r=zh(c);if(r<.45)return 0.;f-=(vec2(zh(c+3.),zh(c+7.))-.5)*.5;float a=(zh(c+11.)-.5)*1.2;f=mat2(cos(a),-sin(a),sin(a),cos(a))*f;float v=abs(abs(f.x)-(.05+(f.y+.16)*.42));return smoothstep(.055,.015,v)*step(-.17,f.y)*step(f.y,.17);}`)
      .replace('#include <color_fragment>', `float la=vA.x,ao=vA.y;vec3 K;vec2 q=vP.xz;
if(la<1.5){float n1=zn(q*.21+vA.z*9.),n2=zn(q*.8+5.),b=smoothstep(.36,.62,n1*.7+n2*.3);K=mix(M1,M2,b);K=mix(K,M3,smoothstep(.62,.8,zn(q*.16+31.))*.55);float sp=${k.hagel || k.kaal || k.ruit ? '0.' : 'spriet(q*1.7)+spriet(q*1.7+vec2(.5,.31)*7.)'};K=mix(K,mix(M2,RA,.5),sp*.42*(1.-smoothstep(.2,.6,la)));K*=.94+.12*zn(q*5.);${k.hagel ? 'if(la<.5)for(int e=0;e<2;e++){vec2 g=q*2.3+float(e)*vec2(3.7,9.1),c=floor(g),f=fract(g)-.5;float r=zh(c);if(r>.52)continue;f-=(vec2(zh(c+3.),zh(c+7.))-.5)*.5;float a=zh(c+11.)*6.3;f=mat2(cos(a),-sin(a),sin(a),cos(a))*f;f.y-=clamp(f.y,-.12,.12);float l=length(f),w=r*11.5;vec3 kl=w<1.?vec3(1.,.11,.34):w<2.?vec3(1.,.63,.04):w<3.?vec3(1.):w<4.?vec3(.06,.55,.9):w<5.?vec3(1.,.25,.05):vec3(.45,.22,.95);K=mix(K,K*.72,smoothstep(.115,.07,length(f-vec2(.02,-.03)))*.6);K=mix(K,kl*(.86+.3*smoothstep(.05,.0,l)),smoothstep(.075,.055,l));}' : ''}${k.kaal ? 'if(la<.7){float s=zn(q*2.1+3.);K=mix(K,M3*.86,smoothstep(.62,.8,s)*.5);vec2 g=q*1.15,c=floor(g),f=fract(g)-.5;if(zh(c)<.5){float l=length(f-(vec2(zh(c+2.),zh(c+6.))-.5)*.5)-.09-.08*zh(c+4.);K=mix(K,K*.8,smoothstep(.09,.0,l));K=mix(K,ST*(.9+.5*smoothstep(-.02,-.1,l)),smoothstep(.02,-.01,l));}}' : ''}${k.ruit ? 'if(la<1.6){vec2 g=abs(fract(q*.78)-.5);float r=max(g.x,g.y);K=mix(K*vec3(.80,.66,.52),K*1.06,smoothstep(.34,.41,r));K=mix(K,RA,smoothstep(.40,.44,r)*smoothstep(.5,.46,r)*.35);}' : ''}K=mix(K,RA,smoothstep(.3,.75,la)*.62*smoothstep(-.35,.1,vN2.y));K=mix(K,M3*.72,smoothstep(.1,-.5,vN2.y)*.75);}
else{float sd=abs(vN2.x)>abs(vN2.z)?vP.z:vP.x,y=vP.y+.22*sin(sd*.9)+.5*zn(vec2(sd*.5,vP.y*.4));float s=fract(y*.42),w=.05;vec3 a=mix(A1,A2,smoothstep(.0,w,s));a=mix(a,A3,smoothstep(.34,.34+w,s));a=mix(a,A4,smoothstep(.72,.72+w,s));a=mix(a,A1,smoothstep(.86,.86+w,s));K=a*(.9+.2*zn(vec2(sd,vP.y)*3.));
vec2 g=vec2(sd,vP.y)*1.05,c=floor(g);float d=9.,id=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 e=c+vec2(i,j);float r=zh(e+2.);if(r<.6)continue;vec2 o=e+.5+(vec2(zh(e),zh(e+5.))-.5)*.7,v=(g-o)/vec2(1.25,1.);float dd=length(v)-(.10+.16*fract(r*17.));if(dd<d){d=dd;id=r;}}
float st=smoothstep(.03,-.01,d);vec3 kk=mix(ST,A2,fract(id*37.)*.5);K=mix(K,K*.72,smoothstep(.12,.0,d)*(1.-st)*.7);K=mix(K,kk*(.82+.35*smoothstep(0.,-.16,d)),st);if(la>2.5){float t=clamp(la-2.,0.,1.)*(1.-ao*.6);K=mix(K,ON,clamp((1.-ao)*1.5,0.,.8));}}
${k.maai ? 'if(la<1.5&&vN2.y>.5){float b=smoothstep(.46,.54,abs(fract(q.x*.19)-.5)*2.);K=mix(M1*.9,mix(M2,RA,.35),b);K*=.95+.1*zn(vec2(q.x*9.,q.y*1.2));K=mix(K,RA,smoothstep(.3,.75,la)*.6);}' : ''}
K*=mix(vec3(.45,.34,.62),vec3(1.),clamp(ao,0.,1.));diffuseColor.rgb=K;`)
      .replace('#include <opaque_fragment>', `float rl=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6);outgoingLight+=GL*rl*.34*clamp(ao,0.,1.)*(.35+.65*clamp(vN2.y+.6,0.,1.));\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'zwgrond' + (k.maai ? 1 : 0) + (k.hagel ? 'h' : '') + (k.kaal ? 'k' : '') + (k.ruit ? 'r' : ''); return m;
}
/// Alle grond van een level om te zien. G: de lijst { q, o } uit de kern. Vaste stukken per vak samen, bewegende apart.
export function bouwGrond(T, R, S, G, stof0) {
  const verf = new Map([['', stof0]]), stofVoor = (q) => { const k = q.verf || ''; if (!verf.has(k)) verf.set(k, grondStof(T, KLEUR[k])); return verf.get(k); };
  const vak = new Map(), uit = []; for (const { q, o } of G) { const v = grondVorm(q, q.helling || q.bol ? (x, z) => R.top(o, x, z) : null);
    if (q.baan) { for (let i = 0; i < v.p.length; i += 3) { v.p[i] -= q.x; v.p[i + 1] -= q.y1; v.p[i + 2] -= q.z; } const g = new T.Mesh(samen(T, [v]), stofVoor(q)), h = new T.Group(); g.castShadow = g.receiveShadow = true; h.add(g); S.add(h); o.beeld = h; uit.push(o); } else { const k = (q.verf || '') + ';' + floor(q.x / 34) + ',' + floor(q.z / 34); if (!vak.has(k)) vak.set(k, { m: stofVoor(q), L: [] }); vak.get(k).L.push(v); } }
  for (const { m, L } of vak.values()) { const g = new T.Mesh(samen(T, L), m); g.castShadow = g.receiveShadow = true; g.name = 'grond'; S.add(g); } return { los: uit, stap() { for (const o of uit) { o.beeld.position.set(o.x, o.y1, o.z); o.beeld.rotation.y = o.h - o.bh; } } };
}
