// Alles wat met je eigen kamer te maken heeft en pas kan als de bewoners er zijn: de bedtocht, het nachtkastje, de bel, van wie wat is, en samen slapen.
import { maakBedtocht } from './kamer-bed.js'; import { maakKast } from './kamer-kast.js'; import { maakBuren } from './kamer-buren.js'; import { maakDag } from './dagnacht.js'; import { maakLig } from './kamer-lig.js'; import { maakGroei } from './kamer-groei.js';
export function maakKamerLeven(leven, K0, eigen) {
  const K = { ...K0, eigen, leven }, D = leven.D, tocht = maakBedtocht(leven, K, eigen), kast = maakKast(K), buren = maakBuren(leven, K, eigen), nacht = maakDag(K), lig = maakLig(K), groei = maakGroei(leven, K, eigen, lig);
  /* In bed onder je sterrenraam gaat een vallende ster voor slapen; de naam van het sterrenbeeld komt bij de slaapknop te staan, niet ervoor. */ const bed = (s) => { const r = groei.sterren.hier(s), n = nacht.hier(s); return r?.kan || !n ? r || n : r && n.kan ? { ...n, tekst: r.tekst } : n; };
  D.haken.hier.unshift((s) => bed(s) || kast.hier(s)); D.haken.gebruik.unshift((s) => groei.sterren.gebruik(s) || nacht.gebruik(s) || kast.gebruik(s));
  const kom = (s) => { kast.kom(s); buren.terug(s); }; for (const s of K.S.values()) kom(s);
  return { tocht, kast, buren, nacht, lig, groei, kom, camera(z, L, dt) { tocht.camera(z, L, dt); lig.camera(z, L, dt); D.verhaal.steen.camera(z, L, dt); groei.camera(z, L, dt); }, /// Berichten van de telefoon.
    op(s, d) { if (d?.t !== 'briefdicht') return false; kast.dicht(s); return true; }, stap(dt, wie) { kast.stap(dt, wie); buren.stap(dt); nacht.stap(dt, wie); groei.stap(dt); } };
}
