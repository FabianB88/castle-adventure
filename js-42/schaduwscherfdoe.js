// Schaduwscherfdoe: scherven van de ster vinden, oprapen, zetten, eruit halen en samensmelten. De lijst staat in js/schaduwscherf.js.
import { SCHERF, SOORTEN, leesScherf, naamScherf, kleurScherf, gaten, gezet, welke } from './schaduwscherf.js'; import { t as tx } from './taal.js';
const r = Math.random;
/// Een bewaarde beurs terughalen: alleen bekende scherven en gewone aantallen.
export const heelBeurs = (B) => { const uit = {}; for (const [c, n] of Object.entries(B && typeof B === 'object' ? B : {})) if (leesScherf(c) && n > 0) uit[c] = Math.min(999, Math.floor(n)); return uit; };
export function maakScherven(G) {
  const { fx } = G, beurs = (P) => P.scherf ||= {}, af = (P) => { G.held.reken(P); P.hp = Math.min(P.hp, P.max); P.vies = true; };
  const krijg = (P, c, n = 1) => { const B = beurs(P); B[c] = (B[c] || 0) + n; if (B[c] <= 0) delete B[c]; };
  /// Iedereen in de buurt krijgt zijn eigen scherf.
  const laat = (x, y, z, kans, beter = 0) => { for (const P of G.bij({ x, z })) if (P.mee && r() < kans) G.los1('scherf', x, y, z, 1, { code: welke(P.niveau, r, beter), P }); };
  return { krijg, laat, aantal: (P) => Object.values(beurs(P)).reduce((a, n) => a + n, 0),
    lijst: (P) => Object.entries(beurs(P)).filter(([c, n]) => n > 0 && leesScherf(c)).sort(([a], [b]) => { const p = leesScherf(a), q = leesScherf(b); return q.maat - p.maat || SOORTEN.indexOf(p.soort) - SOORTEN.indexOf(q.soort); }),
    /// Heren laten er altijd een vallen, kampioenen vaak, gewone tegenstanders zelden.
    val(e, p) { if (e.her || e.klein) return; laat(p.x, p.y + .7, p.z, e.leider ? 1 : e.kampioen || e.q.groot ? .3 : .02, e.leider ? .12 : 0); },
    raap(P, q) { krijg(P, q.code); P.vies = true; G.geluid('ster'); fx.getal(P.b.p.x, P.b.p.y + 2, P.b.p.z, tx(...naamScherf(q.code)), kleurScherf(q.code), 1); fx.spat('ster', P.b.p.x, P.b.p.y + 1, P.b.p.z, kleurScherf(q.code), 10, 3, .12, .7, 0); const M = G.land?.geheugen || G; if (!M.scherfUitleg) { /* één keer voor het hele gezelschap; twee losse teksten liepen door elkaar */ M.scherfUitleg = 1; G.zeg(['Een scherf van de ster! De smid kan hem in je spullen zetten.', 'A shard of the star! The smith can set it into your gear.'], 5); } },
    tekenLos(q, y, t, W) { const c = leesScherf(q.code), k = SCHERF[c.soort].k; if (!q.o) { q.o = W.stuk(G.K.ks_scherf || G.K.bt_kristal, k); q.o.scale.setScalar([.8, 1.05, 1.35][c.maat]); G.S.add(q.o); G.losO ||= new Set(); G.losO.add(q); } q.o.position.set(q.x, y + .32, q.z); q.o.rotation.set(.18, q.h + t * 1.4, .12); fx.teken('ring', q.x, q.y, q.z, .42, .42, t * 1.5, 0, 0, q.P?.kleur || k, .8); fx.zuil(q.x, q.y, q.z, 1.6 + c.maat * .9, k, .3 + c.maat * .1, .6 + c.maat * .2); if (r() < .06 + c.maat * .05) fx.spat('ster', q.x, q.y + .4, q.z, k, 1, .8, .08, .8, -2); },
    /// Zetten kan alleen als je hem hebt en er plek is; eruit halen geeft hem altijd heel terug.
    zet(P, q, c) { if (!leesScherf(c) || !(beurs(P)[c] > 0) || gezet(q).length >= gaten(q)) return false; q.in = [...gezet(q), c]; krijg(P, c, -1); af(P); return true; },
    los(P, q, i) { const L = gezet(q); if (!L[i]) return false; const [c] = L.splice(i, 1); q.in = L; if (!L.length) delete q.in; krijg(P, c); af(P); return true; },
    /// Een ding dat weggaat (verkocht of gesmolten) geeft zijn scherven eerst terug.
    leeg(P, q) { for (const c of gezet(q)) krijg(P, c); delete q.in; },
    smelt(P, c) { const q = leesScherf(c); if (!q || q.maat > 1 || !(beurs(P)[c] >= 3)) return null; krijg(P, c, -3); const n = q.soort + (q.maat + 2); krijg(P, n); P.vies = true; return n; } };
}
