// Behang en lambrisering: per kamer een gladde laag voor de stenen, met een patroon in de verfkleur van die muur. De vormen komen uit bron/bekleding.py.
export const BEHANG = [['Kale steen', 'Bare stone'], ['Effen', 'Plain'], ['Strepen', 'Stripes'], ['Sterren', 'Stars'], ['Ruiten', 'Diamonds'], ['Bloemen', 'Flowers'], ['Stippen', 'Dots'], ['Planken', 'Wood planks'], ['Schubben', 'Scales']];
/// Zo begint elke kamer. Hal, gangen beneden, werkplaats en kas blijven van steen.
const BEGIN = { keuken: 6, eetzaal: 4, boek: 7, speelkamer: 3, garderobe: 2, muziek: 4, slaap1: 2, slaap2: 3, slaap3: 5, slaap4: 4, slaap5: 8, slaap6: 5, trofee: 2, sterren: 3, bov_w: 4, bov_o: 2 };
const behangstof = (T, stof) => { const m = stof.clone(); m.side = T.FrontSide; m.customProgramCacheKey = () => 'behang'; m.onBeforeCompile = (s) => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 behK;varying vec4 vBk;varying vec2 vBp;').replace('#include <begin_vertex>', `#include <begin_vertex>
    { vec3 w=(instanceMatrix*vec4(position,1.)).xyz,r=normalize(instanceMatrix[0].xyz);vBk=behK;vBp=vec2(dot(w.xz,abs(r.xz)),w.y-6.*floor((instanceMatrix[3].y+.01)/6.)); }`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
    varying vec4 vBk;varying vec2 vBp;
    float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
    float rnd(vec2 p,float r,float a){return 1.-smoothstep(r-a,r+a,length(p));}
    float ster(vec2 p,float R,float a){float t=abs(mod(atan(p.x,p.y)+.6283,1.2566)-.6283),l=length(p);vec2 q=l*vec2(cos(t),sin(t)),A=vec2(R,0.),B=R*.46*vec2(.809,.588),d=normalize(B-A);return 1.-smoothstep(-a,a,(q.x-A.x)*d.y-(q.y-A.y)*d.x);}
    vec3 behang(vec3 k,float n,vec2 p){float a=max(fwidth(p.x),fwidth(p.y))*.8+.002;bool bleek=dot(k,vec3(.3,.59,.11))>.66;vec3 b=mix(k,vec3(1.),.10),l=bleek?k*vec3(.86,.60,.50):mix(k,vec3(1.),.42),d=bleek?k*vec3(.70,.46,.40):k*.70,goud=vec3(1.,.62,.09);float weg=1.-smoothstep(.02,.09,a);
      if(n<1.5)return b;
      if(n<2.5){float q=abs(fract(p.x/.7)-.5)*.7;vec3 c=mix(l,b,smoothstep(.175-a,.175+a,q));return mix(c,d,(1.-smoothstep(.008,.008+a,abs(q-.205)))*.5*weg);}
      if(n<3.5){vec2 g=p/vec2(.95,.85);float r=floor(g.y);g.x+=.5*mod(r,2.);vec2 q=(fract(g)-.5)*vec2(.95,.85);float gr=.085+.07*hs(floor(g));vec3 c=mix(b,goud,ster(q,gr*1.25,a));vec2 h=(fract(g+vec2(.5,.0))-.5)*vec2(.95,.85);return mix(c,l,rnd(h,.022,a));}
      if(n<4.5){vec2 g=vec2(p.x/.9+p.y/1.3,p.x/.9-p.y/1.3),f=fract(g)-.5;float w=mod(floor(g.x)+floor(g.y),2.),r=.5-max(abs(f.x),abs(f.y));vec3 c=mix(b,mix(b,l,.8),w);c=mix(d,c,smoothstep(.012,.012+a*1.2,r));return mix(c,goud,rnd(f,.055,a*1.2)*step(.5,w));}
      if(n<5.5){vec2 g=p/vec2(.9,.9);float r=floor(g.y);g.x+=.5*mod(r,2.);vec2 id=floor(g),q=(fract(g)-.5)*.9+(vec2(hs(id),hs(id+7.))-.5)*.16;float t=atan(q.y,q.x)+hs(id+3.)*6.28,R=.115*(.72+.28*cos(t*5.));vec3 bl=hs(id+11.)>.5?(bleek?vec3(.95,.36,.30):vec3(1.)):bleek?vec3(.22,.50,.85):mix(vec3(1.,.45,.62),l,.25);vec3 c=mix(b,d,(1.-smoothstep(.012,.012+a,abs(q.x-.03*sin(q.y*18.))))*step(q.y,0.)*step(-.24,q.y)*.8);vec2 bd=q-vec2(.055,-.15);c=mix(c,d,rnd(vec2(bd.x+bd.y,(bd.x-bd.y)*2.),.055,a));c=mix(c,bl,1.-smoothstep(R-a,R+a,length(q)));return mix(c,goud,rnd(q,.036,a));}
      if(n<6.5){vec2 g=p/.5;g.x+=.5*mod(floor(g.y),2.);return mix(b,bleek?vec3(.86,.22,.13):mix(l,vec3(1.),.6),rnd((fract(g)-.5)*.5,.072,a));}
      if(n<7.5){float i=floor(p.x/.34),f=fract(p.x/.34)*.34,h=hs(vec2(i,3.));vec3 c=mix(vec3(.42,.17,.055),vec3(.62,.30,.11),h);c=mix(c,k*.7,.16);float ny=p.y+h*2.;c*=.93+.09*sin(p.x*60.+sin(ny*3.+h*9.)*2.2)*weg;c=mix(c*.36,c,smoothstep(.006,.016+a,min(f,.34-f)));float nd=abs(fract(ny/2.4)-.5)*2.4;return mix(c*.4,c,smoothstep(.004,.012+a,nd));}
      vec2 g=vec2(p.x/.46,p.y/.30);float beste=0.;vec3 c=b;for(int i=1;i>=-1;i--){float r=floor(g.y)+float(i);float x=(fract(g.x+.5*mod(r,2.))-.5)*.46,y=(g.y-r)*.30-.30;float q=length(vec2(x,y*.86));if(q<.262){float h=hs(vec2(floor(g.x+.5*mod(r,2.)),r));c=mix(b,l,h*.85);c=mix(c,d,smoothstep(.232-a,.244,q)*.75);}}return c;}`)
  .replace('#include <color_fragment>', `#include <color_fragment>
    { float n=vBk.w;bool hout=vBp.y<1.215||vBp.y>5.54;vec3 c=hout?(n>6.5&&n<7.5?vec3(.33,.125,.04):mix(vec3(1.,.90,.74),vBk.rgb,.10)):behang(vBk.rgb,n,vBp);diffuseColor.rgb=vColor.rgb*c; }`); }; return m; };
export function maakBehang(W, H, F, verf) {
  const T = W.T, M = new T.Matrix4(), X = new T.Matrix4(), OM = new T.Matrix4().makeRotationY(Math.PI), stof = new Map(), alles = [], per = new Map(), c = new T.Color(); F.behang ||= {}; const nu = {};
  const van = (k) => nu[k] ?? F.behang[k] ?? BEGIN[k] ?? 0, soort = (naam, y) => naam.startsWith('wand') ? (Math.round(y / 3) % 2 ? 'bk_hoog' : 'bk_laag') : 'bk_' + naam;
  for (const p of verf.kant) { if (p.vloer || !p.k || /^lijst/.test(p.mesh.name)) continue; const s = soort(p.mesh.name, p.y); if (!H.K[s]) continue; const id = p.mesh.uuid + s; if (!per.has(id)) per.set(id, { mesh: p.mesh, s, L: [] }); per.get(id).L.push(p); }
  for (const { mesh, s, L } of per.values()) H.K[s].traverse((m) => { if (!m.isMesh) return; if (!stof.has(m.material)) stof.set(m.material, behangstof(T, m.material)); const g = m.geometry.clone(), kl = new T.InstancedBufferAttribute(new Float32Array(L.length * 4), 4); g.setAttribute('behK', kl); const i = new T.InstancedMesh(g, stof.get(m.material), L.length); i.name = s; i.receiveShadow = true; i.frustumCulled = mesh.frustumCulled; i.boundingSphere = mesh.boundingSphere?.clone() || null; mesh.parent.add(i); for (const G of H.stukken) if (G.dicht?.includes(mesh)) G.dicht.push(i); alles.push({ mesh, i, L, kl, kamers: new Set(L.map((p) => p.k)) }); });
  /// Zet elk stuk van deze laag neer waar de kamer behang heeft; de rest blijft kale steen.
  const teken = (q) => { let n = 0; for (const p of q.L) { const b = van(p.k); if (!b) continue; q.mesh.getMatrixAt(p.i, M); q.i.setMatrixAt(n, p.a === 'verfA' ? M : X.multiplyMatrices(M, OM)); const w = verf.tint(p.nu); c.set(w || '#d9d2ea'); q.kl.setXYZW(n++, c.r, c.g, c.b, b); } q.i.count = n; q.i.visible = n > 0; q.i.instanceMatrix.needsUpdate = q.kl.needsUpdate = true; }, vuil = new Set();
  for (const q of alles) teken(q);
  verf.opKleur = (p) => { if (p.k) vuil.add(p.k); };
  return { van, alles, /// Alvast laten zien, zonder te bewaren. n = null: terug naar hoe het was.
    toon(k, n) { if ((nu[k] ?? null) === n) return; if (n === null) delete nu[k]; else nu[k] = n; vuil.add(k); },
    zet(k, n) { F.behang[k] = n; delete nu[k]; vuil.add(k); },
    stap() { if (!vuil.size) return; for (const q of alles) for (const k of vuil) if (q.kamers.has(k)) { teken(q); break; } vuil.clear(); } };
}
