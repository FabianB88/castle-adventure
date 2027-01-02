// Waar de gasten zitten: in zwevende kuipjes naast het luik, in een rij langs de zijkant van de keuken. Alleen rekenwerk, dus zonder browser te toetsen.
const { abs, min, max, sign, atan2 } = Math;
/// Onder dit deel van zijn tijd heeft een gast haast: zijn briefje groeit en schudt, en hij zwaait. Eén getal voor allebei, dus altijd op hetzelfde moment.
export const HAAST = .25;
/// Hoeveel bestellingen er tegelijk kunnen hangen (zie regels.js), plus één plek voor wie nog zit te eten.
export const NODIG = (L) => (L.ploeg ? 8 : 5) + 1;
/// uit = zo ver buiten het dek hangt een kuipje, bord = zo ver naast de gast zijn bordje met de bestelling, breed = hoe groot dat bordje is.
export const MAAT = (L) => L.ploeg ? { uit: .88, bord: .92, breed: 1.1, gast: 1.34 } : { uit: .98, bord: 1.16, breed: 1.28, gast: 1.44 };
/// Alle plekken, de beste eerst: { x, z, kant, h }. kant = 1 rechts, -1 links; h = waar hij naar kijkt: de keuken in, en een beetje naar jou.
export function plaatsen(K, kz, TEGEL = 1.3) {
  const bw = K.B * TEGEL / 2, bh = K.H * TEGEL / 2, L = K.L, luik = K.stations.filter((s) => s.soort === 'luik'), dubbel = !!L.ploeg, n = NODIG(L), uit = [], UIT = MAAT(L).uit;
  /* zit het luik in de achterwand, dan is het een bar: de gasten zitten er in een rij achter en kijken je recht aan. De hoek bij de kop van de draak blijft vrij */ if (luik.length && luik.every((s) => s.j === 0)) { const A = [], st = dubbel ? 2.3 : 2.2, v = kz < -bh + 3.2 ? 1.5 : .6, a = dubbel ? -bw + v : -bw + .7, m = Math.floor((bw - v - a) / st); for (let i = 0; i <= m; i++) { const x = bw - v - i * st - (dubbel ? (bw * 2 - v * 2 - m * st) / 2 : 0); A.push({ x, z: -bh - UIT + .12, kant: dubbel ? sign(x) || 1 : 1, bar: true, ver: false, h: 0, r: min(...luik.map((s) => abs(s.x - x))) }); } return A.sort((p, q) => p.r - q.r).slice(0, n + (dubbel ? 1 : 0)); }
  for (const kant of [1, -1]) { const mijn = luik.filter((s) => sign(s.x) === kant), wil = (mijn.length ? mijn : luik).reduce((t, s, i, A) => t + s.z / A.length, 0), V = [], tot = bh - (dubbel ? 1.3 : .5), rij = (a, b, hoeveel, straf) => { const st = min(1.7, max(1.3, (b - a) / max(1, hoeveel - 1))); for (let z = b; z > a - .05; z -= st) V.push({ x: kant * (bw + UIT), z, kant, ver: straf > 0, r: abs(z - wil) + straf }); };
    /* de kop van de draak houdt zijn eigen plek: de rij loopt eronder, en is dat te krap dan ook erboven. Links zitten er in een enkele keuken alleen als het rechts vol is, en nooit voor de neus van een hoge gast */
    if (kant > 0 || dubbel) { const nodig = dubbel ? (n + 1) >> 1 : 4; rij(max(-bh + .5, kz + 1.95), tot, nodig, 0); if (V.length < nodig) rij(-bh + .5, kz - 2.1, nodig - V.length, dubbel ? 3 : 60); } else rij(L.criticus ? 2.3 : -bh * .2, tot, 3, 40);
    uit.push(V.sort((a, b) => a.r - b.r)); }
  const P = dubbel ? [] : [...uit[0], ...uit[1]].sort((a, b) => a.r - b.r); if (dubbel) for (let i = 0; i < 9; i++) for (const V of uit) if (V[i]) P.push(V[i]);
  for (const q of P) q.h = atan2(-q.kant * .72, .7); return P.slice(0, n + (dubbel ? 1 : 0)); }
/// Wat er van de gasten in beeld moet blijven, voor kader.js.
export const rand = (P, L) => { const M = MAAT(L), b = M.bord + M.breed / 2; return P.flatMap((q) => q.bar ? [[q.x + q.kant * b, 2.5, q.z], [q.x - q.kant * .7, 2.5, q.z]] : [[q.x + q.kant * b, 2.1, q.z], [q.x + q.kant * b, .6, q.z + .2]]); };
/// Zit er iemand ver weg terwijl er bij het luik een kuipje vrij is? Dan schuift hij aan.
export function schuif(G, P) { const q = G.find((e) => e.fase === 'wacht' && e.plek.ver); if (!q) return null; const bezet = new Set(G.map((e) => e.plek)), p = P.find((e) => !e.ver && !bezet.has(e) && (!q.dubbel || e.kant === q.plek.kant)); return p ? [q, p] : null; }
/// Welke gast krijgt dit bord? Die het besteld heeft; zit die aan de andere kant en heeft hier iemand hetzelfde besteld, dan ruilen ze van briefje. Zo vliegt een bord zelden de hele keuken over.
export function ruil(G, nr, x) { const a = G.find((q) => q.nr === nr); if (!a || sign(a.plek.x) === sign(x)) return a; const b = G.find((q) => q !== a && q.g === a.g && q.wacht && sign(q.plek.x) === sign(x)); if (!b) return a; const n = a.nr; a.nr = b.nr; b.nr = n; return b; }
