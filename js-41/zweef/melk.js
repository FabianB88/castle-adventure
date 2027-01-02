// De Koekjeskust: de zee van melk. Eén vlak dat met de camera meegaat en dezelfde hoogte uitrekent als de regels in koek.js, met schuim langs de koek en een kuif op de grote golf.
import { zeeStand, golfPlek, golfHoog } from './koek.js';
const { min, max, abs, sign, PI, sin, cos, floor } = Math;
/// Een plattegrond van het land: rood = hoe dicht bij een oever, groen = hoe hoog die oever is. Zo weet de melk waar ze moet schuimen.
function landkaart(T, grond, eb) {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; /* wat boven de laagste zee zweeft maakt geen schuim */ const vast = grond.filter(({ q }) => !q.baan && q.y0 < eb + .6); for (const { q } of vast) { const r = q.r || Math.hypot(q.hx, q.hz); x0 = min(x0, q.x - r); x1 = max(x1, q.x + r); z0 = min(z0, q.z - r); z1 = max(z1, q.z + r); }
  x0 -= 6; x1 += 6; z0 -= 6; z1 += 6; const s = min(8, 4096 / (x1 - x0)), c = document.createElement('canvas'); c.width = Math.ceil((x1 - x0) * s); c.height = Math.ceil((z1 - z0) * s); const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
  const teken = (uit) => { for (const { q } of vast) { g.save(); g.translate((q.x - x0) * s, (q.z - z0) * s); g.rotate(-(q.h || 0)); uit(q); g.beginPath(); /* een dun paaltje krijgt een klein randje schuim */ const w = (g.ruim || 0) * min(1, .22 + .4 * (q.r || min(q.hx, q.hz))); if (q.r) g.arc(0, 0, (q.r + w) * s, 0, PI * 2); else g.roundRect(-(q.hx + w) * s, -(q.hz + w) * s, 2 * (q.hx + w) * s, 2 * (q.hz + w) * s, (min(q.rond ?? .9, q.hx, q.hz) + w) * s); g.fill(); g.restore(); } };
  g.ruim = 1.5; vast.sort((a, b) => a.q.y1 - b.q.y1); teken((q) => { g.fillStyle = `rgb(0,${floor(max(0, min(255, (q.y1 + 8) * 8)))},0)`; }); g.globalCompositeOperation = 'lighter'; g.filter = `blur(${(.55 * s).toFixed(1)}px)`; g.ruim = .25; teken(() => { g.fillStyle = 'rgb(255,0,0)'; }); g.filter = 'none';
  const t = new T.CanvasTexture(c); t.flipY = false; t.minFilter = t.magFilter = T.LinearFilter; t.generateMipmaps = false; return { t, v: new T.Vector4(x0, z0, 1 / (x1 - x0), 1 / (z1 - z0)) };
}
export function maakMelk(T, S, K, k, lucht) {
  const m = K.water[0].melk, land = landkaart(T, K.grond, min(m.eb, m.vloed)), u = { t: { value: 0 }, mid: { value: (m.eb + m.vloed) / 2 }, dev: { value: 0 }, kalm: { value: new T.Vector2(...(m.kalm || [1e6, 1e6 + 1])) }, golf: { value: new T.Vector2(-999, 0) }, land: { value: land.t }, lv: { value: land.v }, C: { value: new T.Vector3() }, W: { value: Array.from({ length: 4 }, () => new T.Vector4(0, -99, 0, 0)) }, F: { value: new T.Color(k.diep) }, H: { value: new T.Color(k.onder) }, Z: { value: new T.Color(k.zon) }, zr: { value: lucht.zon }, L: { value: new T.Color(k.midden) }, B: { value: new T.Color(k.boven) }, nacht: { value: k.melk || 0 } };
  const n = 200, r = 22, P = [], I = [], uitw = (q, d) => sign(q) * (abs(q) * d + abs(q) ** 7 * 760); for (let j = 0; j <= r; j++) for (let i = 0; i <= n; i++) P.push(uitw(i / n * 2 - 1, 90), 0, uitw(j / r * 2 - 1, 60)); for (let j = 0; j < r; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I);
  const stof = new T.ShaderMaterial({ uniforms: u, transparent: true, side: K.water[0].onder ? T.DoubleSide : T.FrontSide, vertexShader: `uniform float mid,dev,t;uniform vec2 kalm,golf;uniform vec3 C;varying vec3 w;varying float k,hg;
float ho(float x,out float g){float q=clamp((x-kalm.x)/(kalm.y-kalm.x),0.,1.);float y=mid+dev*(1.-q*q*(3.-2.*q));float a=(x-golf.x+1.6)/(x>golf.x-1.6?3.4:6.2);g=golf.y*exp(-a*a);return y+g;}
void main(){vec3 p=position+vec3(floor(C.x),0.,floor(C.z));float g,g2;p.y=ho(p.x,g);k=(ho(p.x+.2,g2)-p.y)/.2;hg=g;p.y+=.05*sin(p.x*.7+t*1.6)*sin(p.z*.5+t*1.1)-.0;w=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform float t,nacht;uniform vec2 golf;uniform vec3 F,H,Z,zr,L,B;uniform sampler2D land;uniform vec4 lv,W[4];varying vec3 w;varying float k,hg;
float h(vec2 q){vec3 p=fract(vec3(q.xyx)*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float gg(vec2 q){return n(q*.55+vec2(t*.22,t*.13))*.6+n(q*1.3-vec2(t*.3,-t*.21))*.3;}
void main(){vec2 q=w.xz;float d=distance(cameraPosition,w),fijn=1.-smoothstep(40.,140.,d);float a=gg(q),b=gg(q+vec2(.25,0.)),c=gg(q+vec2(0.,.25));vec3 N=normalize(vec3(-k-(b-a)*1.1*fijn,1.,-(c-a)*1.1*fijn)),V=normalize(cameraPosition-w);
float dif=.5+.5*dot(N,zr),fr=pow(1.-max(0.,dot(N,V)),4.);vec3 K=mix(vec3(.90,.24,.46),vec3(1.,.52,.66),smoothstep(.45,.98,dif));K=mix(K,vec3(1.,.66,.74),smoothstep(.45,.75,a)*.35);
// slierten aardbei en karamel die in de melk draaien
vec2 s=q*.085;float v=n(s+vec2(n(s*1.7+t*.02)*2.2,t*.015)),v2=n(s*1.3+vec2(7.+n(s*2.1-t*.015)*2.,3.));K=mix(K,vec3(1.,.90,.88),smoothstep(.07,.0,abs(v-.5))*.62*fijn);K=mix(K,vec3(.84,.16,.40),smoothstep(.06,.0,abs(v2-.5))*.38*fijn);
K=mix(K,mix(L,vec3(1.,.86,.88),.6),fr*.3);K+=Z*pow(max(0.,dot(reflect(-V,N),zr)),70.)*.5;
// in een golf schijnt het licht door de melk
K=mix(K,vec3(1.,.60,.52),smoothstep(.1,.75,abs(k))*smoothstep(.3,1.6,hg)*.5);
// schuim: langs de oever, en als kuif op de golf
vec2 uvl=(q-lv.xy)*lv.zw;vec4 ld=texture2D(land,uvl);float bin=step(0.,uvl.x)*step(uvl.x,1.)*step(0.,uvl.y)*step(uvl.y,1.),top=ld.g*255./8.-8.,oever=ld.r*bin*smoothstep(-.5,.1,top-w.y);float bel=n(q*3.1+vec2(t*.3,-t*.2))*.6+n(q*6.7-t*.25)*.4;float sch=smoothstep(.34,.62,oever+.30*(bel-.5)+.05*sin(t*1.7+q.x*.4));float ring=smoothstep(.06,.0,abs(oever-.17-.05*sin(t*1.3+q.x*.5+q.y*.3)+.12*(bel-.5)))*step(.02,oever);
float kuif=smoothstep(.62,.95,hg/max(.01,golf.y)+.34*(bel-.55))*smoothstep(.4,1.4,golf.y);kuif=max(kuif,smoothstep(.5,.8,bel)*smoothstep(-.1,-.5,k)*smoothstep(.4,1.4,hg)*.8);float wit=clamp(max(max(sch,ring*.75),kuif),0.,1.);K=mix(K,vec3(1.,1.,1.)*(.93+.14*bel),wit);
// een lichte rand waar de schaduw van de koek in de melk valt
K=mix(K,K*vec3(.93,.78,.72),smoothstep(.15,.5,oever)*(1.-sch)*.6);
// 's avonds: diep pruimenblauw, alleen de slierten en het schuim lichten nog op
K=mix(K,K*vec3(.30,.22,.62)+vec3(.02,.01,.07),nacht);
K=mix(K,F,smoothstep(60.,320.,d)*.85);K=mix(K,H,smoothstep(420.,820.,d)*.7);
// wie onder water is, zie je door een helder kringetje
float al=1.;for(int i=0;i<4;i++){float e=distance(q,W[i].xy);al=min(al,1.-W[i].w*.72*smoothstep(W[i].z,W[i].z*.45,e));}
if(!gl_FrontFacing){float r1=gg(q*1.4),gol=smoothstep(.13,.0,abs(r1-.47));K=mix(vec3(.93,.36,.55),vec3(1.,.80,.80),smoothstep(.3,.75,r1));K+=vec3(1.,.92,.8)*gol*.55;K=mix(K,vec3(1.),wit*.5);K=mix(K,vec3(.672,.06,.212),smoothstep(6.,62.,d)*.8);al=1.-smoothstep(16.,56.,d);/* in de verte lost het oppervlak op in de achtergrond: geen harde streep */}
gl_FragColor=vec4(K,al);
#include <colorspace_fragment>
}` });
  const M = new T.Mesh(g, stof); M.frustumCulled = false; M.renderOrder = 1; M.name = 'melk'; S.add(M);
  return { M, stap(dt) { const t = K.t; u.t.value += dt; u.dev.value = zeeStand(m, t, K); if (m.golf) { const p = golfPlek(m.golf, t); u.golf.value.set(p, golfHoog(m.golf, p)); } for (let i = 0; i < 4; i++) { const P = K.spelers[i], v = u.W.value[i]; if (!P || P.bel) { v.w += (0 - v.w) * min(1, dt * 6); continue; } const b = P.b, h = K.vlak(K.water[0], b.x, b.z), diep = h - b.y - .9; v.x = b.x; v.y = b.z; v.z = 2.2 + max(0, diep) * .5; v.w += ((diep > .1 ? 1 : 0) - v.w) * min(1, dt * 6); } },
    pak(C) { u.C.value.copy(C.position); } };
}
