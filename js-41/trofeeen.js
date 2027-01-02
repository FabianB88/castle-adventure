// De trofeeënkamer: acht zuilen in een kring, één per spel, en in het midden de Kasteelbeker. Regels en teksten: js/trofee-regels.js, modellen: bron/trofee.py.
import { TROFEE, GROOT, vanId, noteer, bordje, compleet, sterren } from './trofee-regels.js';
const { sin, cos, atan2, hypot, PI } = Math, M = { x: 57, z: -16, y: 6 }, STRAAL = 6.3;
/// Waar de zuilen staan, in de volgorde van TROFEE: zes in de kring (tussen de rode pilaren, die staan op 30, 90, 150... graden), twee naast de ingang. Allemaal met het bordje naar het midden.
export const ZUIL = [[120], [60], [0], [180], [240], [300], [46.4, -12.6], [46.4, -19.4]].map((q) => { const x = q.length > 1 ? q[0] : M.x + STRAAL * sin(q[0] * PI / 180), z = q.length > 1 ? q[1] : M.z + STRAAL * cos(q[0] * PI / 180); return { x, y: M.y, z, h: atan2(M.x - x, M.z - z) }; });
export async function maakTrofeeen({ W, R, bewaar, veld, geluid, spat, tril, moment, spelers, open }) {
  const T = W.T, K = await W.laad('trofee'), D = bewaar.pak('trofeeen', {}), G = new T.Group(); G.name = 'trofeeen'; W.S.add(G); const P = []; let t = 0;
  const zet = (n, x, y, z, h, s = 1) => { const o = K[n].clone(); o.position.set(x, y, z); o.rotation.set(0, h, 0); o.scale.setScalar(s); G.add(o); return o; };
  TROFEE.forEach((q, i) => { const Z = ZUIL[i]; zet('trzuil', Z.x, Z.y, Z.z, Z.h); R.rond(Z.x, Z.z, .56, Z.y + 2.3, { y0: Z.y, vorm: true }); P.push({ q, ...Z, top: Z.y + 1.18, r: 1.9, n: 0, ding: null, ster: [] }); });
  /* het midden: de treden zijn er al (kamervorm), de beker staat op een eigen zuil */ zet('trzuil', M.x, M.y + 1, M.z, -PI / 2, 1.25); R.rond(M.x, M.z, .7, M.y + 4, { y0: M.y + .9, vorm: true }); P.push({ q: GROOT, x: M.x, y: M.y + 1, z: M.z, h: -PI / 2, top: M.y + 1 + 1.18 * 1.25, r: 2.3, n: 0, ding: null, ster: [], groot: true });
  const toon = (p) => { for (const o of [p.ding, ...p.ster]) o?.removeFromParent(); p.ster = []; const n = p.groot ? (compleet(D) ? 1 : 0) : D[p.q.id]?.n || 0; p.ding = zet(n ? p.q.model : 'trleeg', p.x, p.top, p.z, p.h, n ? (p.groot ? 1.35 : 1.15) : 1.1); p.vol = n > 0; if (!p.groot) for (let i = 0; i < 3; i++) { const u = (i - 1) * .155, x = p.x + u * cos(p.h) + .505 * sin(p.h), z = p.z - u * sin(p.h) + .505 * cos(p.h); p.ster.push(zet(i < n ? 'trster' : 'trsteruit', x, p.y + .6, z, p.h)); } };
  for (const p of P) toon(p); G.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
  const bij = (s, druk) => { if (s.b.zit || s.plaats || s.zegt && !druk || !s.b.grond) return null; const b = s.b.p; let best = null, m = 1; for (const p of P) { if (Math.abs(b.y - p.y) > 1.3) continue; const a = hypot(b.x - p.x, b.z - p.z) / p.r; if (a < m) { m = a; best = p; } } return best; }, wacht = [];
  const mij = {
    D, P, ZUIL,
    /// Gewonnen! Meteen op de zuil, een kleine op zolder, en zodra de speler weer in het kasteel is hoort die het.
    wint(s, id, n) { const u = noteer(D, id, n, s?.naam); if (!u) return null; bewaar.leg('trofeeen', D); if (u.erbij) return u; for (const q of [u.eerste && vanId(id), u.groot && GROOT]) if (q) { const A = veld.F.zolder ||= {}; A[q.model] = (A[q.model] || 0) + 1; } veld.krijg('hout', 0); for (const p of P) if (p.q.id === id || p.groot) toon(p); wacht.push({ s, u }); return u; },
    /// De gewelven houden hun eigen stand bij; die lezen we mee.
    lees(s) { const n = sterren.gewelf(bewaar.pak('gewelf', {}).kelders); if (n > (D.gewelf?.n || 0)) mij.wint(s, 'gewelf', n); },
    hier: (s) => bij(s) && { tekst: ['Bekijk de trofee', 'Look at the trophy'], kan: true, knop: ['Bekijk', 'Look'] },
    gebruik(s) { const p = bij(s, true); if (!p) return false; const L = bordje(D, p.q.id, !p.q.spel || open(p.q.spel)); s.zegt = { t: 6, tekst: L[p.n++ % L.length] }; geluid(p.vol ? 'perfect' : 'klik'); if (p.vol) { spat(p.x, p.top + 1, p.z, [p.q.kleur, '#ffe27a', '#ffffff'], 16, 1.2, .9); tril(s); s.A.speel('juich'); } return true; },
    stap(dt, thuis, ogen) { t += dt; G.visible = ogen.some((o) => o.y > 4.5 && hypot(o.x - M.x, o.z - M.z) < 30); if (G.visible) for (const p of P) if (p.vol) { p.ding.rotation.y = p.h + sin(t * .5 + p.x) * .5; if (p.groot) p.ding.rotation.y = t * .35; }
      for (let i = wacht.length - 1; i >= 0; i--) { const { s, u } = wacht[i]; if (!spelers().includes(s)) { wacht.splice(i, 1); continue; } if (!thuis.includes(s) || s.zegt || s.warp) continue; wacht.splice(i, 1); const q = vanId(u.id); s.zegt = { t: 8, tekst: u.groot ? ['Alle acht! De Kasteelbeker staat in de trofeeënkamer.', 'All eight! The Castle Cup is in the trophy room.'] : u.eerste ? [`Je trofee staat in de trofeeënkamer: ${q.naam[0]}. Een kleine ligt op zolder.`, `Your trophy is in the trophy room: ${q.naam[1]}. A small one is in the attic.`] : [`Een ster erbij op ${q.naam[0]}!`, `One more star on the ${q.naam[1]}!`] }; geluid('gewonnen'); s.A.speel('juich'); moment?.(s, u); } },
  };
  mij.lees(null); return mij;
}
