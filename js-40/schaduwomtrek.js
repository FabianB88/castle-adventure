// Schaduwomtrek: muren, poorten, zuilen en huizen blijven gewoon dicht. Staat er toch even iets tussen jou en de camera, dan zie je op die plek je eigen gedaante in je eigen kleur, gearceerd als een inkttekening.
// Twee korte rondes per beeld, met alleen de helden. Eerst een merkje op elk beeldpunt waar al een held te zien is; daarna de arcering waar iets anders dichter bij de camera staat, maar nooit over zo'n merkje heen.
// Zo schijnt je arm niet door je eigen mantel, en je vriend niet door jou. De gedaante schuift ook een kleine meter naar voren: gras om je enkels is geen muur.
const LAAG = 10;
export function maakOmtrek(G, W) {
  const T = G.T; if (!T?.ShaderMaterial || !W.R?.render) return { teken() {}, weg() {} };
  const merkje = new T.ShaderMaterial({ depthWrite: false, colorWrite: false, depthFunc: 3, stencilWrite: true, stencilRef: 1, stencilFunc: 519, stencilZPass: 7681, vertexShader: 'void main(){vec4 q=vec4(position,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvec4 p=modelViewMatrix*q;float l=length(p.xyz);p.xyz*=max(.05,(l-.04)/l);gl_Position=projectionMatrix*p;}', fragmentShader: 'void main(){gl_FragColor=vec4(1.);}' });
  const mat = new T.ShaderMaterial({ depthWrite: false, depthFunc: 6, stencilWrite: true, stencilRef: 1, stencilFunc: 517, uniforms: { k: { value: new T.Color('#fff') } },
    vertexShader: 'void main(){vec4 q=vec4(position,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvec4 p=modelViewMatrix*q;float l=length(p.xyz);p.xyz*=max(.05,(l-.95)/l);gl_Position=projectionMatrix*p;}',
    fragmentShader: 'uniform vec3 k;void main(){if(mod(gl_FragCoord.x+gl_FragCoord.y,5.)<1.6)discard;gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}' }), merk = new WeakMap();
  /// Nieuwe kleding hangt pas aan je figuur als je haar aantrekt; daarom kijken we af en toe opnieuw.
  const zet = (P) => { const g = P.s.A?.g; if (!g) return; const m = merk.get(P); if (m && m.g === g && m.t > G.t && m.t - G.t < 1) return; merk.set(P, { g, t: G.t + .5 }); const ring = P.s.A.ring; g.traverse((o) => { if (!o.isMesh || o === ring || o.material?.transparent) { o.layers.disable(LAAG); return; } o.layers.enable(LAAG); if (o.userData.omtrek !== P.kleur) { o.userData.omtrek = P.kleur; const was = o.userData.voorOmtrek ??= o.onBeforeRender; o.onBeforeRender = function (r, s, c, ge, m2, gr) { if (m2 === mat) { mat.uniforms.k.value.set(P.kleur); mat.uniformsNeedUpdate = true; } else if (m2 !== merkje) was?.call(this, r, s, c, ge, m2, gr); }; } }); };
  return { mat, LAAG,
    /// Meteen na het gewone beeld, in hetzelfde vak van het scherm.
    teken(C) { if (G.geenOmtrek) return; let n = 0; for (const P of G.spelers) if (P.mee && P.s.A?.g?.visible !== false) { zet(P); n++; } if (!n) return; const R = W.R, S = G.S, o = { m: S.overrideMaterial, b: S.background, a: R.autoClear, u: S.matrixWorldAutoUpdate, l: C.layers.mask }; S.overrideMaterial = merkje; S.background = null; R.autoClear = false; S.matrixWorldAutoUpdate = false; C.layers.set(LAAG); try { R.render(S, C); S.overrideMaterial = mat; R.render(S, C); } finally { S.overrideMaterial = o.m; S.background = o.b; R.autoClear = o.a; S.matrixWorldAutoUpdate = o.u; C.layers.mask = o.l; } },
    weg() { mat.dispose(); merkje.dispose(); } };
}
