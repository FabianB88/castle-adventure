// De winkellijst: wat op de telefoon en op het grote scherm hetzelfde is. Alleen rekenen, geen beeld.
/// Waar het plaatje van iets staat.
const MAP = { ding: 'spul', kleed: 'kleren', gerecht: 'gerecht' };
export const plaatje = (q) => `beeld/${q.beeld || (MAP[q.soort] || 'markt') + '/' + q.id}.webp`;
const sleutel = (q) => q.vak ? q.vak[1] : 'Other';
/// De schappen die er zijn, met eerst 'alles'. Bij een kleine winkel of maar één soort zijn er geen schappen nodig.
export const schappen = (L) => { const S = new Map(); for (const q of L) { const k = sleutel(q); if (!S.has(k)) S.set(k, { k, naam: q.vak || ['Overig', 'Other'], n: 0 }); S.get(k).n++; } return L.length > 12 && S.size > 1 ? [{ k: '', naam: ['Alles', 'All'], n: L.length }, ...S.values()] : []; };
export const opSchap = (L, vak) => vak ? L.filter((q) => sleutel(q) === vak) : L;
/// Hoeveel munten kom je te kort? 0 = je kunt het betalen.
export const tekort = (q, munt) => Math.max(0, (q.prijs || 0) - munt);
/// Is dit iets om te kopen, of iets met een eigen knop (ruilen, een bestelling, een recept)?
export const koopbaar = (q) => !q.knop;
/// Wat er onder de prijs staat.
export const stand = (q, munt) => q.heb ? { k: 'heb', t: ['Heb je al', 'You have it'] } : tekort(q, munt) ? { k: 'kort', t: [`${tekort(q, munt)} te weinig`, `${tekort(q, munt)} short`] } : q.al ? { k: 'al', t: [`Je hebt er al ${q.al}`, `You have ${q.al}`] } : null;
/// Lopen door een raster met de pijltjes of de stick: blijft altijd op een plek die bestaat.
export const stapRaster = (i, dx, dy, n, kol) => { if (!n) return 0; if (dx) return Math.min(n - 1, Math.max(0, i + dx)); const r = Math.floor(i / kol), rijen = Math.ceil(n / kol), m = r + dy; return m < 0 || m >= rijen ? i : Math.min(n - 1, m * kol + i % kol); };
/// Elke keer dat je iets opent om te kopen krijgt een eigen nummer. Twee keer tikken stuurt twee keer hetzelfde nummer, en dat telt als één keer.
let teller = 0; export const bonnetje = () => `${Date.now().toString(36)}-${(++teller).toString(36)}-${Math.floor(Math.random() * 1e9).toString(36)}`;
/// De kassa, aan de kant van het spel: elk bonnetje telt één keer, ook als het twee keer binnenkomt of als de telefoon er even uit ligt. munt() = wat jullie hebben, doe(s, d) = de winkel zelf, stuur(s, d) = terug naar die speler.
export const maakKassa = ({ munt, doe, stuur }) => ({
  op(s, d) { const k = d?.t === 'winkel' && d.koop !== undefined ? String(d.k || '') : ''; if (!k) return doe(s, d); const B = s.bonnen ||= new Map(); if (!B.has(k)) { const m = munt(); doe(s, d); B.set(k, munt() < m); s.bon = k; if (B.size > 20) B.delete(B.keys().next().value); } stuur(s, { t: 'winkel', bon: k, goed: B.get(k) }); return true; },
  /// Elke lijst draagt het laatste bonnetje mee: miste je telefoon het antwoord, dan weet hij het alsnog.
  bij: (s, d) => s?.bon && d.id ? { ...d, bon: s.bon, goed: s.bonnen.get(s.bon) } : d,
  /// Een telefoon die terugkomt weet niets meer: dan gaat de lijst van waar je staat opnieuw.
  terug(s) { for (const k of ['winkelK', 'geldK', 'kraamK']) if (s[k]) s[k] = '?'; },
});
