// De lijn in je eigen kleur door wie of wat er voor je staat, en de ring onder je voeten. Van Lantaarnnacht zelf: spellen lenen geen code uit elkaars map, want wie daar iets verbetert, breekt ongemerkt dit spel (proef/toets-eigen-map.mjs).
const KOKER = [.74, 2.0];
export function maakRand(T) {
  const V = `uniform vec4 uP;uniform float uH;varying vec3 vN;varying vec3 vV;varying float vY;void main(){vec4 m=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-m.xyz;vec3 w=(modelMatrix*vec4(position,1.)).xyz;vY=w.y-uP.y;gl_Position=projectionMatrix*m;/* van dit punt richting camera: waar verlaat die lijn mijn eigen koker? */vec3 d=normalize(cameraPosition-w);vec2 o=w.xz-uP.xz;float a=max(dot(d.xz,d.xz),.0001),b=dot(o,d.xz),c=dot(o,o)-uP.w*uP.w,t=(-b+sqrt(max(b*b-a*c,0.)))/a;t=max(.1,min(t,max(0.,uP.y+uH-w.y)/max(d.y,.01)))+.06;vec4 q=projectionMatrix*viewMatrix*vec4(w+d*t,1.);gl_Position.z=q.z/q.w*gl_Position.w;}`;
  const F = `uniform vec3 uK;uniform float uLaag;varying vec3 vN;varying vec3 vV;varying float vY;void main(){if(vY<uLaag)discard;float r=1.-abs(dot(normalize(vN),normalize(vV)));if(r<.5)discard;gl_FragColor=vec4(uK,1.);\n#include <colorspace_fragment>\n}`;
  const lijn = (k, laag) => new T.ShaderMaterial({ uniforms: { uK: { value: new T.Color(k) }, uP: { value: new T.Vector4(0, 0, 0, KOKER[0]) }, uH: { value: KOKER[1] }, uLaag: { value: laag } }, vertexShader: V, fragmentShader: F, depthFunc: T.GreaterDepth, depthWrite: false, transparent: true, toneMapped: false });
  const RG = new T.RingGeometry(.66, .86, 44).rotateX(-Math.PI / 2), RO = new T.RingGeometry(.61, .92, 44).rotateX(-Math.PI / 2), PU = new T.CircleGeometry(.2, 3).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2).translate(0, 0, 1.0);
  return {
    /// De ring op de vloer, met een puntje naar waar je kijkt.
    ring(k) { const g = new T.Group(), m = (geo, kl, o, y) => { const q = new T.Mesh(geo, new T.MeshBasicMaterial({ color: kl, transparent: true, opacity: o, depthWrite: false, toneMapped: false })); q.position.y = y; q.renderOrder = 1; g.add(q); return q; }; m(RO, '#2a1424', .42, .03); m(RG, k, 1, .04); m(PU, k, 1, .04); return g; },
    /// De lijn door een ander heen. Hij deelt de vorm van je lijf, dus beweegt vanzelf mee. Geeft een lijst om later weer weg te halen.
    rand(A, k, laag) { const M = lijn(k, laag), L = []; for (const n of ['lijf', 'hoofd', 'armL', 'armR']) A.D[n]?.traverse((m) => { if (m.isMesh && !m.userData.rand && m.visible && m.geometry.attributes.normal) L.push(m); }); return L.map((m) => { const q = new T.Mesh(m.geometry, M); q.userData.rand = true; q.renderOrder = 9; q.castShadow = q.receiveShadow = false; m.add(q); return q; }); },
    /// Elk beeld: waar sta je, en hoe groot word je getekend.
    volg(rand, A, maat) { const U = rand[0]?.material.uniforms; if (!U) return; const e = A.g.matrixWorld.elements; U.uP.value.set(e[12], e[13], e[14], KOKER[0] * maat); U.uH.value = KOKER[1] * maat; },
  };
}
