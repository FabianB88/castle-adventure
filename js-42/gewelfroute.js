// Gewelfroute: maakt van losse zalen elke keer een andere kelder. Een stuk heeft een ingang (zuid of oost) en uitgangen (noord of west);
// gangen, trappen en bruggen verbinden ze. Wat eruit komt heeft dezelfde vorm als een vast level, dus gewelfkaart.js merkt het verschil niet.
export const toevalVan = (z) => () => { z |= 0; z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const LANG = 5, DOOS = (z) => ({ x0: z.op[0], z0: z.op[1], x1: z.op[0] + z.hoog[0].length, z1: z.op[1] + z.hoog.length }), raakt = (a, b, m) => a.x0 < b.x1 + m && b.x0 < a.x1 + m && a.z0 < b.z1 + m && b.z0 < a.z1 + m;
const til = (H, n) => H.map((r) => r.replace(/\d/g, (c) => String(+c + n)));
/// Golven naar sterkte: elke soort kost punten, en dieper in de kelder zijn er meer punten en meer soorten.
export function golvenVoor(L, stuk, diep, r) {
  const soorten = Object.entries(L.volk).filter(([, q]) => q.vanaf <= diep), n = diep < 2 ? 3 : 4, uit = [], gewicht = (k, q) => (stuk.volk?.[k] ?? 1) * (q.vanaf === diep ? 1.7 : 1);
  const groepen = (L.groepen || []).filter((q) => q.vanaf <= diep), al = new Set();
  for (let i = 0; i < n; i++) { let punten = 2.2 + diep * .82 + i * (.95 + diep * .1); const g = {}; /* vaste groepen met een plan: schilden met schutters, speren met een Grafroeper; wat er aan punten over is wordt klein grut */ const M = groepen.filter((q) => !al.has(q) && Object.entries(q.g).reduce((a, [k, m]) => a + L.volk[k].kost * m, 0) <= punten + 1); if (M.length) { const q = M[Math.floor(r() * M.length)]; al.add(q); for (const [k, m] of Object.entries(q.g)) { g[k] = m; punten -= L.volk[k].kost * m; } } for (let poging = 0; poging < 40 && punten > .8; poging++) { let som = 0; const M = soorten.filter(([k, q]) => q.kost <= punten + .3 && (g[k] || 0) < q.max); if (!M.length) break; for (const [k, q] of M) som += gewicht(k, q); let w = r() * som; const [k, q] = M.find(([k2, q2]) => (w -= gewicht(k2, q2)) <= 0) || M[0]; g[k] = (g[k] || 0) + 1; punten -= q.kost; } uit.push(g); }
  return uit;
}
/// Eén route. Lukt het passen niet, dan opnieuw met andere keuzes; geeft null als het na veel pogingen niet lukt (dat hoort niet te gebeuren, zie de toets).
export function maakRoute(L, zaad = Math.floor(Math.random() * 1e9)) {
  const r = toevalVan(zaad), kies = (A) => A[Math.floor(r() * A.length)], hussel = (A) => { A = [...A]; for (let i = A.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [A[i], A[j]] = [A[j], A[i]]; } return A; };
  for (let poging = 0; poging < 400; poging++) {
    const S = L.stukken, strijd = hussel(S.strijd).slice(0, L.zalenPerKeer || 5), rij = [S.begin, ...strijd, S.rust, S.baas], uit = [], dozen = []; let vorige = null, til0 = 0, mis = false, brug = false;
    for (let n = 0; n < rij.length && !mis; n++) {
      const stuk = rij[n], z = { ...structuredClone(stuk), nr0: n }; if (!vorige) { z.op = [0, 0]; uit.push(z); dozen.push(DOOS(z)); vorige = z; continue; }
      const wegen = hussel([vorige.noord !== undefined && z.zuid !== undefined && 'n', vorige.west !== undefined && z.oost !== undefined && 'w'].filter(Boolean)), k = wegen[0]; if (!k) { mis = true; break; }
      const b = z.hoog[0].length, d = z.hoog.length, [x0, z0] = vorige.op, uitH = +(k === 'n' ? vorige.hoog[0][vorige.noord] : vorige.hoog[vorige.west][0]), inH = +(k === 'n' ? z.hoog[d - 1][z.zuid] : z.hoog[z.oost][b - 1]); let op = Math.floor(r() * 3) - 1; if (stuk === S.baas || stuk === S.rust) op = 0; if (uitH + op < 1) op = 1; if (uitH + op > 5) op = -1; til0 = uitH + op - inH;
      z.hoog = til(z.hoog, til0); if (z.hoog.some((q) => /-/.test(q)) || z.hoog.some((q, i) => q.length !== stuk.hoog[i].length)) { mis = true; break; }
      const laag = String(uitH), hoger = String(uitH + op), plank = !op && !brug && n > 1 && n < rij.length - 2; brug = plank; const vak = op ? [laag, op > 0 ? (k === 'n' ? '^' : '<') : (k === 'n' ? 'v' : '>'), 0, hoger, hoger] : [laag, laag, laag, laag, laag]; if (op) vak[2] = vak[1];
      const g = { id: 'gang' + n, verf: vorige.verf && { ...vorige.verf, patroon: 'dam' }, muur: '', laag: '', ...(plank ? { open: true, vrij: true } : {}) }, w = plank ? '=' : '.';
      if (k === 'n') { const c = x0 + vorige.noord; g.op = [c, z0 - LANG]; g.hoog = [...vak].reverse().map((q) => q + q); g.wat = vak.map((_, i) => plank && i && i < LANG - 1 ? w + w : '..'); z.op = [c - z.zuid, z0 - LANG - d]; vorige.hek = [...(vorige.hek || []), [vorige.noord, 0, 'n', vorige.uitgang || 'hek', vorige.open_ || (vorige.gongs ? 'gongs' : 'klaar')]]; if (!plank) g.muur = 'w'; }
      else { const q = z0 + vorige.west; g.op = [x0 - LANG, q]; const s = [...vak].reverse().join(''), t = [...vak].map((_, i) => plank && i && i < LANG - 1 ? w : '.').join(''); g.hoog = [s, s]; g.wat = [t, t]; z.op = [x0 - LANG - b, q - z.oost]; vorige.hek = [...(vorige.hek || []), [0, vorige.west, 'w', vorige.uitgang || 'hek', vorige.open_ || (vorige.gongs ? 'gongs' : 'klaar')]]; if (!plank) g.muur = 'n'; }
      const G2 = DOOS(g), Z2 = DOOS(z), voor = uit.indexOf(vorige); if (dozen.some((q, i) => raakt(q, Z2, 2) || i !== voor && raakt(q, G2, 1))) { mis = true; break; }
      if (S.strijd.includes(stuk)) z.golven = golvenVoor(L, stuk, n, r); uit.push(g, z); dozen.push(G2, Z2); vorige = z;
    }
    if (mis) continue;
    // de geheime kamer hangt aan de oostkant van een zaal waar plek is
    const gast = hussel(uit.filter((z) => z.spleet !== undefined)).find((z) => { const x = z.op[0] + z.hoog[0].length, q = z.op[1] + z.spleet, s = structuredClone(S.geheim), h = +z.hoog[z.spleet].at(-1), p = { id: 'spleet', verf: s.verf, op: [x, q], muur: '', laag: '', hoog: [String(h), String(h)], wat: ['I', 'I'] }; s.hoog = til(s.hoog, h - +s.hoog[s.oostin][0]); s.op = [x + 1, q - s.oostin]; const D = DOOS(s); if (+z.hoog[z.spleet + 1].at(-1) !== h || dozen.some((o, i) => raakt(o, D, i === uit.indexOf(z) ? 0 : 1))) return false; uit.push(p, s); return true; });
    void gast; let mx = 1e9, mz = 1e9; for (const z of uit) { mx = Math.min(mx, z.op[0]); mz = Math.min(mz, z.op[1]); } for (const z of uit) { z.op = [z.op[0] - mx + 1, z.op[1] - mz + 1]; if (z.hek) z.hek = z.hek.map(([c, q, ...a]) => [c + z.op[0], q + z.op[1], ...a]); }
    const b0 = uit[0]; void kies; return { ...L, stukken: undefined, zaad, zalen: uit, begin: [b0.op[0] + S.begin.start[0], b0.op[1] + S.begin.start[1]] };
  }
  return null;
}
