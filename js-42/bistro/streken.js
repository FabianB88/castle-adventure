// Elke draak van Zilverhaven heeft één kunstje dat zijn keuken echt verandert. Eén regel om te onthouden: voer hem een kool en hij doet het. Alleen rekenwerk; het beeld staat in streekbeeld.js.
// staart: Smeul brengt de vuile borden terug op zijn staart (gaat vanzelf). adem: Vonk blaast vuur onder elke pan, alles kookt ruim twee keer zo snel maar brandt niet sneller aan. nies: Korst niest het meel uit zijn neus en blaast het losse blok uit de muur. vleugel: Bries legt zijn vleugel over het gat. lik: Fluweel likt alle vuile borden schoon.
const { sign, abs, max } = Math;
/// duur = zo lang werkt het, rust = zo lang duurt het daarna voor hij weer zin heeft, aanloop = zo lang zie je het aankomen.
export const STREKEN = { adem: { duur: 7, rust: 12, aanloop: 1.1 }, nies: { duur: 9, rust: 9, aanloop: 1.5 }, vleugel: { duur: 10, rust: 9, aanloop: 1.25 }, lik: { duur: 1.9, rust: 14, aanloop: 1 }, staart: { duur: 0, rust: 0, aanloop: 1.5 } };
export const HEET = 2.3;
export function maakStreek(K, { meld, TEGEL, rijd }) {
  const soort = K.L.streek; if (!soort) return null;
  const { L, koks, stations: S } = K, D = STREKEN[soort], bekken = S.filter((s) => s.soort === 'bek'), vak = (v, n) => Math.round(v / TEGEL + (n - 1) / 2), helft = (q, x) => bekken.length < 2 || sign(x) === q.kant;
  /* in de dubbele keuken heeft elke draak zijn eigen helft */ const Z = bekken.map((bek) => ({ bek, kant: sign(bek.x) || 1, fase: '', t: 0, rust: 0 })), mijn = (x) => Z.find((q) => helft(q, x)), vuil = (q) => S.filter((s) => (s.soort === 'terug' || s.soort === 'spoel') && s.n && helft(q, s.x));
  const blok = (q) => S.filter((s) => s.rail && helft(q, s.x));
  const doe = { adem() {}, vleugel() {},
    nies(q) { for (const s of blok(q)) { s.thuis ??= s.i; const k = sign(s.x - q.bek.x) || 1; let i = s.i; for (let n = 0; n < 2; n++) { const c = L.kaart[s.j][i + k]; if (c !== '.' && c !== 'r' || S.some((o) => o !== s && o.i === i + k && o.j === s.j)) break; i += k; } if (i !== s.i) rijd(s, i); } },
    lik(q) { const A = vuil(q), w = S.find((s) => s.soort === 'spoel' && helft(q, s.x)); if (!w) return; let n = 0; for (const s of A) { n += s.n; s.n = 0; s.werk = 0; } w.schoon += n; q.n = n; } };
  const af = { nies(q) { for (const s of blok(q)) if (s.thuis != null && s.i !== s.thuis) rijd(s, s.thuis); } };
  const naar = (q, fase, t) => { q.fase = fase; q.t = t; };
  return { soort, Z, D,
    /// Ligt er nu een vleugel over dit gat? Alleen binnen de keuken: buiten de rand val je gewoon.
    brug: (i, j) => soort === 'vleugel' && j > 0 && j < K.H - 1 && (L.kaart[j][i] || '#') === '_' && mijn(K.X(i))?.fase === 'aan', /// een robot begint er niet meer aan als de vleugel bijna weg is
    veilig(i, j) { return this.brug(i, j) && mijn(K.X(i)).t > 2.5; },
    heet: (s) => soort === 'adem' && mijn(s.x)?.fase === 'aan' ? HEET : 1,
    /// Heeft hij er weer zin in? Dan doet hij het bij de volgende kool.
    klaar: (q) => !q.fase && q.rust <= 0 && (soort !== 'lik' || vuil(q).length > 0),
    voer(s) { const q = s && mijn(s.x); if (!q || !this.klaar(q)) return false; naar(q, 'komt', D.aanloop); meld('streekKomt', { soort, s: q.bek, q }); return true; },
    stap(dt) { for (const q of Z) { q.rust = max(0, q.rust - dt); if (!q.fase) continue; q.t -= dt; if (q.t > 0) continue;
      if (q.fase === 'komt') { naar(q, 'aan', D.duur); doe[soort](q); meld('streek', { soort, s: q.bek, q, n: q.n }); continue; }
      /* de vleugel gaat pas weg als er niemand meer op staat: van een kunstje val je nooit */ if (soort === 'vleugel' && koks.some((P) => !P.weg && P.b.p.y > -.5 && [-.45, 0, .45].some((a) => [-.3, .3].some((b) => { const i = vak(P.b.p.x + a, K.B), j = vak(P.b.p.z + b, K.H); return (L.kaart[j]?.[i] || '#') === '_' && helft(q, P.b.p.x); })))) { q.t = .1; continue; }
      af[soort]?.(q); naar(q, '', 0); q.rust = D.rust; meld('streekaf', { soort, s: q.bek, q }); } } };
}
void abs;
