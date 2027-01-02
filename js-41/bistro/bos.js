// Het Paddenwoud om je keuken heen: per keuken een eigen baken, vloer en licht, net als in de haven (haven.js). En Smeul die slaapt: muts op, ogen dicht, en een meter die laat zien hoeveel lawaai er is.
import { zetOp } from './kader.js';
const { sin, max, min, tan, round, abs } = Math;
/// lucht = [kleur, mist dichtbij, mist ver], zon = [kleur, sterkte], hemel = [boven, onder, sterkte], grond en kruin = de bosgrond en de bladeren, hout = tint over de kasten, glans = hoe fel het baken oplicht in het donker, waaier = hoe ver de boomkleuren uit elkaar liggen.
export const BOSTHUIS = {
  p1: { baken: 1, lucht: ['#1a4478', 50, 190], zon: ['#a8c4ff', .55], hemel: ['#8aa8f0', '#3a6a5c', .7], vloer: ['#5a9a4c', '#74b460'], grond: '#12403c', kruin: '#1f8a70', hout: '#ffe8d0', glans: 1.9 }, // blauwe nacht, warme lampen
  p2: { baken: 2, lucht: ['#3c2678', 50, 190], zon: ['#c8b0ff', .5], hemel: ['#a890f0', '#4a4480', .7], vloer: ['#6a4c86', '#8562a2'], tegel: 1, grond: '#2c1c58', kruin: '#7a48c8', hout: '#f4dcff', glans: 1.9 }, // paarse nacht in het dorp
  p3: { baken: 3, lucht: ['#58c0c8', 70, 230], zon: ['#fff0d0', 2.0], hemel: ['#d0f0ff', '#8ab890', 1.9], vloer: ['#b0743e', '#cf9254'], grond: '#3aa070', kruin: '#58c860', hout: '#fff4ea', glans: 1 }, // de dag begint
  p4: { baken: 4, lucht: ['#ffc890', 70, 230], zon: ['#ffe0b0', 2.2], hemel: ['#fff0dc', '#c89070', 1.9], vloer: ['#3f8274', '#57a08e'], tegel: 1, grond: '#d8a048', kruin: '#f0742a', hout: '#fff0e4', glans: 1, waaier: .05 }, // gouden herfst
  p5: { baken: 5, lucht: ['#16246a', 50, 190], zon: ['#b8c8ff', .62], hemel: ['#90a4ff', '#34468a', .8], vloer: ['#445a8e', '#5a72a8'], tegel: 1, grond: '#14245c', kruin: '#3a62d0', hout: '#e4e0ff', glans: 2, sterren: 1 }, // middernacht
  p6: { baken: 6, lucht: ['#7a2e74', 54, 200], zon: ['#ffb8d0', .62], hemel: ['#f0a0d8', '#6a3a60', .76], vloer: ['#8a4050', '#a85a66'], tegel: 1, grond: '#54205c', kruin: '#d84a90', hout: '#ffe0ea', glans: 1.8 }, // roze schemer bij Knoest
};
/// Eigen verf voor de boomkruinen: het licht en donker van het model blijft, de kleur kiest de keuken. Drie tinten door elkaar, anders is het één grijze deken.
export function bladverf(T, m, gem, soort) { const n = m.clone(), u = { value: new T.Color('#3aa060') }; n.userData.kruin = u; n.userData.soort = soort; n.onBeforeCompile = (s) => { s.uniforms.uKruin = u; s.fragmentShader = 'uniform vec3 uKruin;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n diffuseColor.rgb = uKruin * clamp(dot(diffuseColor.rgb, vec3(.3, .59, .11)) / ${gem.toFixed(4)}, .45, 1.7);`); }; n.customProgramCacheKey = () => 'kruin' + gem.toFixed(4); return n; }
export const verfBlad = (m, kleur, waaier = .018) => { const c = m.userData.kruin.value.set(kleur); c.offsetHSL([0, waaier, -waaier][m.userData.soort], 0, [0, .05, -.045][m.userData.soort]); };
const MAAT = { 1: .78, 2: .74, 3: .84, 4: .8, 5: .92, 6: .9 }, GROND = -40;
export function maakBos({ T, B, M, C, S, smelt }) {
  const stof = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, fog: false }), gloed = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false }), baken = new T.Group(), BK = new Map(), P = new T.Vector3(), D = new T.Vector3(), Q = new T.Vector3(); let nu = null, kw = '', sterren = null, bx = 0, by = 0; baken.visible = false; S.add(baken);
  // schuin onder de draak, rechts bovenin het beeld: ver genoeg om klein te zijn, dichtbij genoeg om te herkennen
  const plaats = () => { P.set(.5, .56, .5).unproject(C); D.copy(P).sub(C.position).normalize(); if (D.y > -.05) return; const k = (GROND - C.position.y) / D.y, v = 2 * k * tan(C.fov * Math.PI / 360); baken.position.set(C.position.x + D.x * k, GROND, C.position.z + D.z * k); baken.scale.setScalar(max(.8, v * .27 / 15 * MAAT[nu.baken])); };
  return {
    /// Alles wat deze keuken anders kleurt; geeft null buiten het bos.
    kies(id, groep) { nu = BOSTHUIS[id] || null; for (const o of BK.values()) o.visible = false; baken.visible = !!nu && !!M['bi_bs_' + nu.baken]; if (sterren) sterren.visible = !!nu?.sterren; kw = ''; if (!nu) return null;
      if (baken.visible) { stof.color.setScalar(nu.glans); let o = BK.get(nu.baken); if (!o) { o = smelt(T, B.kl('bs_' + nu.baken), stof, gloed); baken.add(o); BK.set(nu.baken, o); } o.visible = true; }
      if (groep) { groep.grond.material.color.set(nu.grond); for (const m of groep.stof) verfBlad(m, nu.kruin, nu.waaier); }
      if (nu.sterren && !sterren) { const n = 130, A = new Float32Array(n * 3); for (let i = 0; i < n; i++) { A[i * 3] = (i * 73.7 % 240) - 120; A[i * 3 + 1] = -34 + (i * 31.3 % 52); A[i * 3 + 2] = -96 - (i * 17 % 20); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(A, 3)); sterren = new T.Points(g, new T.PointsMaterial({ color: '#fff6c8', size: .9, fog: false, transparent: true, opacity: .9, depthWrite: false })); sterren.frustumCulled = false; S.add(sterren); } return nu; },
    /// Hoe ver een boom hier moet wegzakken (0..1): voor het baken blijft een open plek.
    wijk(x, y, z) { if (!baken.visible || z < baken.position.z - 5) return 0; Q.set(x, y, z).project(C); const a = (1.25 - abs(Q.x - bx) / .2) / .35, b = (1.25 - abs(Q.y - by + .06) / .42) / .3, q = max(0, min(1, a, b)); return q * q * (3 - 2 * q); },
    stap(t) { if (!baken.visible) return; const k = [C.position.x, C.position.y, C.position.z, C.aspect].map((v) => v.toFixed(1)).join(); if (k !== kw) { kw = k; plaats(); Q.set(baken.position.x, GROND + baken.scale.y * 7, baken.position.z).project(C); bx = Q.x; by = Q.y; } baken.rotation.y = -.22 + .02 * sin(t * .4); },
  };
}
/// Een oog dat opengaat (half of wijd), in plaats van een woord: er is maar één tekst tegelijk in beeld.
const OOG = (wijd) => `<svg viewBox="0 0 64 40"><path d="M3 21Q32 ${wijd ? -14 : 6} 61 21Q32 ${wijd ? 54 : 38} 3 21Z" fill="#fff" stroke="#1a1030" stroke-width="4"/><circle cx="32" cy="${wijd ? 20 : 22}" r="${wijd ? 9 : 8}" fill="#1a1030"/>${wijd ? '' : '<path d="M3 21Q32 6 61 21Q32 14 3 21Z" fill="#ff8a5a" stroke="#1a1030" stroke-width="4"/>'}</svg>`;
export const SLAAPSTIJL = `.bihud .oor svg{height:1.15em;vertical-align:-.2em;margin-right:.1em}.bihud .oor{position:absolute;left:0;top:0;z-index:2;display:grid;justify-items:center;gap:2px;padding:.15em .55em .3em;border-radius:1em;background:#1a2460e8;border:3px solid #9ab0ff;color:#dfe6ff;font:900 clamp(15px,2.9vh,32px)/1.05 Nunito;text-shadow:none;will-change:transform;white-space:nowrap}.bihud .oor em{display:block;width:clamp(74px,13vh,150px);height:clamp(9px,1.6vh,17px);border-radius:99px;border:2px solid #fff;background:linear-gradient(90deg,var(--b,#5ac84a) var(--w,0%),#0a1238 0)}@keyframes oorwieb{from{rotate:-3deg}to{rotate:3deg}}.bihud .oor.op{border-color:#ffc22e;color:#ffe27a;animation:oorwieb .2s infinite alternate}.bihud .oor.wakker{background:#d8220ff2;border-color:#fff;color:#fff;animation:oorwieb .12s infinite alternate}`;
/// Smeul in diepe slaap: muts, oogleden, en boven zijn kop hoe hard het is. kop = de groep van zijn kop (en kop2 in de dubbele keuken).
export function maakSlaap({ T, B, M, koppen, tx }) {
  const mutsen = []; let e = null, z = '', L = null; const V = new T.Vector3(), heeft = !!M.bi_slaapmuts;
  return {
    zet(K) { L = K?.slaap ? K : null; if (L && heeft && !mutsen.length) for (const k of koppen) { const m = B.kl('slaapmuts'); k.g.add(m); (k.g.userData.los ||= []).push(m); mutsen.push(m); } for (const o of mutsen) o.visible = !!L; if (!L) { e?.remove(); e = null; z = ''; } },
    /// snurk(): geluid. Geeft terug of hij wakker is, dan spert hij zijn ogen open.
    stap({ dt, t, hud, C, bw, bh, aan, snurk }) { if (!L) return; const q = L.slaap, w = q.wakker > 0; for (const m of mutsen) { const k = w ? min(1, (4.2 - q.wakker) * 6) : 0; m.position.y += ((w ? .75 + .2 * sin(t * 22) : 0) * k - m.position.y) * min(1, dt * 12); m.rotation.z = w ? .2 * sin(t * 19) : .05 * sin(t * 1.3); } if (!aan) { if (e) e.hidden = true; return; }
      if ((q.snurkT = (q.snurkT ?? 1) - dt) <= 0) { q.snurkT = 6.5; if (!w) snurk?.(); } if (!e || e.parentNode !== hud) { e = document.createElement('div'); e.className = 'oor'; hud.append(e); z = ''; } e.hidden = false; const s = w ? 'wakker' : q.l > .55 ? 'op' : 'slaapt', z2 = s + (s === 'slaapt' ? round(t * 1.2) % 3 : ''); if (z2 !== z) { z = z2; e.className = 'oor ' + s; e.innerHTML = `<span>${s === 'wakker' ? OOG(1) + '!' : s === 'op' ? OOG(0) : 'Z' + 'z'.repeat(1 + round(t * 1.2) % 3)}</span><em></em>`; }
      e.style.setProperty('--w', (w ? 100 : q.l * 100).toFixed(0) + '%'); e.style.setProperty('--b', w || q.l > .75 ? '#ff4a3a' : q.l > .45 ? '#ffc22e' : '#5ac84a'); koppen[0].g.getWorldPosition(V); V.y += 3.9; /* boven de muts */ V.project(C); const x = (V.x * .5 + .5) * bw, y = (.5 - V.y * .5) * bh, b = e.offsetWidth || 90, h = e.offsetHeight || 40; zetOp(e, min(bw - b - 12, max(12, x - b / 2)), max(14, y - h), 0, 0); },
    weg() { e?.remove(); e = null; z = ''; },
  };
}
