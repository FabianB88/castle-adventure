// Vondsten: wat er valt, voor wie, en wat er gebeurt als je het oppakt. Iedereen krijgt zijn eigen vondsten; er is nooit ruzie om wie het eerst is.
import { diepte, hier, maakStuk, GRAAD, DROOMSTUK } from './buit.js'; import { LOON } from './uitslag.js'; const { min } = Math;
/// Hoe vaak iets valt, en hoe zeldzaam het minstens is. Gevechten, kisten en geheimen geven altijd; een losse droom onderweg maar soms.
export const BRON = { gevecht: [1, 0], kist: [1, 0], geheim: [1, 1], muts: [1, 1], droom: [.06, 0], zwaar: [.16, 0], baas: [1, 2], cijfer: [1, 0] };
export function maakVondsten({ reis, pit, land, rnd = Math.random, op = () => {} }) {
  let Z = null, id = null; const S = new Map(), van = (s) => { if (!S.has(s)) S.set(s, { won: [], t: 0 }); return S.get(s); };
  const rol = (s, bron, minstens = 0) => { const v = van(s), t = Z?.stand.tijd || 0, dt = Math.max(0, t - v.t); v.t = t; return reis.tas.rol(s, rnd, { m: diepte(reis.diep(id), pit()), land: min(4, land(id)), id, pit: pit(), minstens: Math.max(minstens, BRON[bron]?.[1] || 0) }, dt); };
  const pak = (s, stuk) => { const u = reis.tas.pakop(s, stuk), k = reis.tas.kaart(s, stuk), q = { ...k, d: u.scheelt, nieuw: u.nieuw ? 1 : 0, draad: u.draad }; van(s).won.push(q); op(s, q, u); return q; };
  return { rol, pak, won: (s) => van(s).won,
    /// Een nieuwe tocht: vanaf nu valt er iets.
    begin(z, tocht) { Z = z; id = tocht; S.clear(); Z.buit = (h, bron, o) => { const s = h.sp; if (!s) return null; const b = bron === 'droom' && o?.z ? 'zwaar' : bron; if (rnd() > (BRON[b]?.[0] ?? 0)) return null; return rol(s, b); }; },
    /// Ligt er nog iets van jou als je klaar bent of weggaat? Dat komt vanzelf mee.
    veeg(wie = null) { if (!Z) return; for (const d of Z.D) if (d.s === 'vondst' && !d.weg && d.h?.sp && (!wie || d.h.sp === wie)) { d.weg = true; pak(d.h.sp, d.stuk); } },
    /// Aan het eind: van een reus krijgt ieder twee mooie vondsten, en de eerste keer een droomstuk. Daarna wat je cijfer oplevert.
    loon(s, { baas, eerst, c }) { const uit = []; if (baas) { if (eerst) { const q = reis.van(s), L = hier(id).filter((n) => !q.album['n:' + n]), n = L[(rnd() * L.length) | 0] || hier(id)[0]; if (n) uit.push(pak(s, maakStuk(rnd, { m: diepte(reis.diep(id), pit()), n }))); } uit.push(pak(s, rol(s, 'baas'))); if (!eerst) uit.push(pak(s, rol(s, 'baas'))); } for (let i = 0; i < LOON[c].n; i++) uit.push(pak(s, rol(s, 'cijfer', LOON[c].g))); return uit; },
    eind() { if (Z) Z.buit = null; } };
}
void GRAAD; void DROOMSTUK;
