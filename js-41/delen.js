// Scherm delen: iedereen heeft altijd zijn eigen beeld op een vaste plek. Sta je dicht bij elkaar, dan kun je er samen een groot beeld van maken; loop je uit elkaar, dan krijgt iedereen zijn eigen beeld terug.
import { klem } from './basis.js';
const DICHT = 8, REK = 12.5, LOS = 16, GEDULD = 12, KOL = [1, 1, 2, 2, 2, 3, 3, 4, 4], RIJ = [1, 1, 1, 2, 2, 2, 2, 2, 2];
/// Waar staat beeld i als er n beelden zijn? [links, boven, breed, hoog], alles 0..1. Bij 3, 5 en 7 blijft er een plek over voor de kaart.
export const vakPlek = (n, i) => [i % KOL[n] / KOL[n], Math.floor(i / KOL[n]) / RIJ[n], 1 / KOL[n], 1 / RIJ[n]];
export function maakDelen({ S, stuur, geluid }) {
  const G = []; let t = 0; const af = (a, b) => Math.hypot(a.b.p.x - b.b.p.x, a.b.p.z - b.b.p.z, (a.b.p.y - b.b.p.y) * 1.6), van = (s) => G.find((g) => g.has(s)), bezet = (s) => !s.aan || !!s.kijker;
  const uit = (s) => { const g = van(s); if (!g) return; g.delete(s); s.rek = 0; if (g.size < 2) { for (const q of g) q.rek = 0; G.splice(G.indexOf(g), 1); } geluid('klik'); };
  const buur = (s) => { let m = DICHT, q = null; for (const o of S.values()) { if (o === s || bezet(o) || (van(o) && van(o) === van(s))) continue; const a = af(s, o); if (a < m) { m = a; q = o; } } return q; };
  const vrager = (s) => [...S.values()].find((o) => o.deelVraag?.aan === s), samen = (a, b) => { const p = van(a), q = van(b); if (p && q && p !== q) { for (const s of q) p.add(s); G.splice(G.indexOf(q), 1); } else if (p) p.add(b); else if (q) q.add(a); else G.push(new Set([a, b])); a.deelVraag = b.deelVraag = null; geluid('genees'); };
  const stand = (s) => { const v = vrager(s); if (v) return ['vraagt', v]; if (s.deelVraag) return ['wacht', s.deelVraag.aan]; const g = van(s); if (g) return ['samen', [...g].find((q) => q !== s)]; const b = bezet(s) ? null : buur(s); return b ? ['kan', b] : ['', null]; };
  return { G, van, uit, samen,
    /// De knop: vraagt iemand het jou, dan zeg je ja; ben je al samen, dan ga je eruit; anders vraag je het aan wie het dichtst bij staat.
    druk(s) { const v = vrager(s); if (v) return samen(v, s); if (s.deelVraag) { s.deelVraag = null; return; } if (van(s)) return uit(s); const b = bezet(s) ? null : buur(s); if (b) { s.deelVraag = { aan: b, t: GEDULD }; geluid('erbij'); } },
    stap(dt) { for (const s of S.values()) { const v = s.deelVraag; if (v && ((v.t -= dt) <= 0 || S.get(v.aan.id) !== v.aan || bezet(v.aan) || af(s, v.aan) > LOS)) s.deelVraag = null; }
      for (const g of [...G]) for (const s of [...g]) { if (S.get(s.id) !== s || bezet(s)) { uit(s); continue; } const m = Math.min(...[...g].filter((q) => q !== s).map((q) => af(s, q))); s.rek = klem((m - REK) / (LOS - REK)); if (m > LOS) uit(s); }
      if ((t -= dt) > 0) return; t = .2; for (const s of S.values()) { const [n, q] = stand(s), k = n + (q?.id || '') + (q?.naam || ''); if (k === s.deelWas) continue; s.deelWas = k; s.deel = n ? { s: n, naam: q.naam, kleur: q.kleur } : null; stuur(s, { t: 'deel', ...(s.deel || { s: '' }) }); if (n === 'vraagt') stuur(s, { t: 'tril', n: 'land' }); } } };
}
