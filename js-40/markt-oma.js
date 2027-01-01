// Oma Linde boven aan de trap: elke dag heeft ze één cadeautje voor de familie.
import { dagNr } from './markt-waren.js'; import { CAT } from './plaats.js'; import { STOFNAAM } from './markt-geld.js';
export const CADEAU = [{ munt: 15 }, { ding: 'taart' }, { stof: 'kristal', n: 2 }, { ding: 'kussens' }, { munt: 20 }, { ding: 'knuffel' }, { stof: 'ster', n: 6 }, { ding: 'theepot' }, { munt: 25 }, { ding: 'boeken' }].filter((c) => !c.ding || CAT[c.ding]);
export const OMA = { x: 122.7, z: 145.32, y: 8.16, h: .8378 };
export function maakOma({ F, veld, geld, winkel, volk, geluid, spat, tril }) {
  const vrij = (s) => !s.b.zit && !s.plaats && !s.draagt && !s.rit && !s.gw, bij = (s) => vrij(s) && Math.hypot(s.b.p.x - OMA.x, s.b.p.z - OMA.z) < 2.4 && Math.abs(s.b.p.y - OMA.y) < 1.5 && F.oma !== dagNr();
  return { bij, hier: (s) => bij(s) ? { tekst: ['Oma Linde heeft iets voor jullie', 'Granny Linden has something for you'], kan: true, knop: ['Pak aan', 'Accept'] } : null,
    gebruik(s) { if (!bij(s)) return false; const c = CADEAU[dagNr() % CADEAU.length]; F.oma = dagNr(); if (c.munt) { geld.verdien(c.munt, s); s.zegt = { t: 4, tekst: [`${c.munt} munten van oma. Niet alles aan snoep uitgeven!`, `${c.munt} coins from Granny. Not all on sweets!`] }; } else if (c.stof) { veld.krijg(c.stof, c.n); s.zegt = { t: 4, tekst: [`${c.n} ${STOFNAAM[c.stof][2]} van oma!`, `${c.n} ${STOFNAAM[c.stof][3]} from Granny!`] }; } else winkel.geef(s, c.ding, 0); s.A.speel('juich'); geluid('gewonnen'); tril(s); spat(s.b.p.x, s.b.p.y + 1.6, s.b.p.z, ['#ff9ac8', '#ffd23c', '#ffffff'], 26, 1.3, 1.3); volk?.praat?.('oma', ['Kom morgen maar weer langs, kind.', 'Do come back tomorrow, dear.']); return true; } };
}
