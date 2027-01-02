// Iets krijgen is een moment: je houdt het omhoog, de camera komt naar je toe, het draait in het licht, de bewoners om je heen juichen en je telefoon laat het groot zien.
import { klem, glad } from './basis.js';
const DUUR = 3.6;
/// leven = de bewoners, K = alle modellen op naam, stuur(s, bericht) = naar de telefoon van een speler.
export function maakPrijsmoment(W, { leven, K, meubel, stuur, geluid, spat, spelers }) {
  const T = W.T, wacht = [], bezig = new Map(); let los = null; W.laad('doelen').then((M) => { los = M; });
  /// Een krans van zachte stralen achter het ding.
  const stralen = (() => { const P = [], C = [], n = 10; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = a + .22, c = a - .22; P.push(0, 0, 0, Math.sin(c) * 1.5, Math.cos(c) * 1.5, 0, Math.sin(b) * 1.5, Math.cos(b) * 1.5, 0); C.push(1, .86, .4, .85, 1, .7, .2, 0, 1, .7, .2, 0); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 4)); return [g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, toneMapped: false })]; })();
  const model = (id) => los?.[id] || meubel(id) || K[id] || null;
  /// Het ding zelf, altijd ongeveer even groot en om zijn midden.
  const maak = (id) => { const g = new T.Group(), m = model(id); const s = new T.Mesh(...stralen); s.name = 'stralen'; s.position.z = -.25; g.add(s); const d = new T.Group(); d.name = 'ding'; g.add(d); if (m) { const k = m.clone(true); k.position.set(0, 0, 0); k.rotation.set(0, 0, 0); k.updateMatrixWorld(true); const b = new T.Box3().setFromObject(k), c = b.getCenter(new T.Vector3()), r = b.getSize(new T.Vector3()); k.position.sub(c); const h = new T.Group(); h.add(k); h.scale.setScalar(.95 / Math.max(r.x, r.y, r.z, .01)); d.add(h); } return g; };
  const vrij = (s) => s.aan && !leven.gesprek(s) && !leven.D?.bezet?.(s) && !s.klim && !s.gw && !s.plaats && !s.kijker && !s.b.zwem && !s.b.zit && !s.rit && !s.baan && !s.vlucht && !s.klautert && !s.slee && s.b.grond;
  const start = (s, q) => { const o = maak(q.id); W.S.add(o); s.b.v.x = s.b.v.z = 0; bezig.set(s, { q, o, t: 0, solo: true, s }); s.A.speel('juich'); geluid('perfect'); for (const n of leven.B?.L || []) if (n.aan && !n.gesprek && !n.slaapt && Math.hypot(n.p.x - s.b.p.x, n.p.z - s.b.p.z) < 13 && Math.abs(n.y - s.b.p.y) < 4) { n.kijkNaar = s.b.p; n.A.speel('juich'); } };
  return {
    /// Iedereen krijgt dit. id = model, naam = [nl, en], plaat = plaatje voor de telefoon.
    toon(L) { for (const q of L) { wacht.push({ q, t: 0, wie: new Set(spelers().map((s) => s)) }); for (const s of spelers()) stuur(s, { t: 'prijs', naam: q.naam, plaat: q.plaat || null }); } },
    /// Staat deze speler nu iets omhoog te houden? Geeft het moment voor de camera.
    van: (s) => bezig.get(s) || null,
    /// true = de speler staat stil voor zijn moment.
    speler(s, dt) { const m = bezig.get(s); if (!m) return false; m.t += dt; const e = m.t; if (m.kijk !== undefined) { const d = Math.atan2(Math.sin(m.kijk - s.b.kijk), Math.cos(m.kijk - s.b.kijk)); s.b.kijk += d * Math.min(1, dt * 9); } s.b.v.x = s.b.v.z = 0; const op = glad(klem(e / .45)) * (1 - glad(klem((e - DUUR + .35) / .35))), maat = s.b.maat || 1; m.o.position.set(s.b.p.x, s.b.p.y + (1.5 + .95 * op) * maat + .05 * Math.sin(e * 3), s.b.p.z); m.o.scale.setScalar(Math.max(.001, op)); m.o.rotation.y = m.kijk ?? s.b.kijk; const st = m.o.getObjectByName('stralen'), d = m.o.getObjectByName('ding'); st.rotation.z = e * .5; d.rotation.y = e * 1.7; if (e > .35 && !m.knal) { m.knal = true; spat(s.b.p.x, m.o.position.y, s.b.p.z, ['#fff6b0', '#ffc53d', '#ff5a8c', '#5ac8ff'], 26, 1.5, 1.4); } if (e > 1.6 && !m.nog) { m.nog = true; s.A.speel('juich'); }
      /* een druk op een knop of weglopen: dan is het feestje voorbij, je staat nooit vast */ if (e > DUUR || e > 1.1 && (s.I.druk.size || Math.hypot(s.I.x, s.I.y) > .5)) { m.o.removeFromParent(); bezig.delete(s); return false; } return true; },
    stap(dt) { for (let i = 0; i < wacht.length; i++) { const w = wacht[i]; w.t += dt; for (const s of [...w.wie]) { if (!spelers().includes(s)) { w.wie.delete(s); continue; } if (bezig.has(s) || !vrij(s)) continue; w.wie.delete(s); start(s, w.q); } /* wie twintig tellen lang iets anders doet, ziet het alleen op de telefoon */ if (!w.wie.size || w.t > 20) wacht.splice(i--, 1); } for (const [s, m] of bezig) if (!spelers().includes(s)) { m.o.removeFromParent(); bezig.delete(s); } },
    get bezig() { return bezig.size; },
  };
}
