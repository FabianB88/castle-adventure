// Wie krijgt de actieknop als er een bewoner naast iets staat dat hem ook wil? Eén volgorde voor het bordje boven je hoofd en voor de druk zelf, zodat de knop altijd doet wat er staat.
// 1. Een gesprek dat loopt: elke druk brengt je verder, wat er ook naast je staat. 2. Je eigen show op de loper. 3. De bewoner die je aankijkt. 4. De loper, een sokkel of een trofee. 5. Al het andere.
import { hoekVerschil } from './basis.js';
export function maakActieknop({ leven, loper, trofeeen }) {
  const extra = (s) => loper()?.hier(s) || trofeeen()?.hier(s) || null, inShow = (s) => { const S = loper()?.S; return !!S && S.fase !== 'rust' && S.mee.includes(s); };
  /// Kijk je een bewoner aan die hier kan antwoorden? Wie op je wacht, mag ook wat schuiner staan.
  const kijktAan = (s) => { const n = leven.wie(s); return !!n && !n.gesprek && Math.abs(hoekVerschil(Math.atan2(n.p.x - s.b.p.x, n.p.z - s.b.p.z), s.b.kijk)) < (n.merk || n.wacht ? 1.7 : .9); };
  return {
    praat: (s, ding) => leven.gesprek(s) ? leven.hier(s, ding) : null,
    hier(s, ding) { const e = extra(s); return !e ? leven.hier(s, ding) : inShow(s) || !kijktAan(s) ? e : leven.hier(s) || e; },
    gebruik(s, ding) { if (leven.gesprek(s)) return leven.gebruik(s, ding); const e = extra(s); if (!e) return leven.gebruik(s, ding) || /* er staat net een berichtje, dan zwijgt het bordje, maar een tweede druk geeft wel de volgende regel */ !!(loper()?.gebruik(s) || trofeeen()?.gebruik(s)); if (!inShow(s) && kijktAan(s) && leven.gebruik(s)) return true; return !!(loper()?.gebruik(s) || trofeeen()?.gebruik(s)); } };
}
