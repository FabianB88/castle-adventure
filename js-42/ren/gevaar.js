// Wat er op de weg beweegt: molenwieken, een zwaaiende kraan, overstekende egels, krabben, glijstenen, een soeplepel. Alleen rekenwerk; het beeld staat in gevaarbeeld.js, de toets in proef/toets-ren-gevaar.mjs.
// Afspraken: je ziet het ruim van tevoren (bord en strepen op de weg), er is altijd een gat waar je doorheen kunt, en geraakt worden kost je vaart maar nooit de race. Een schild of ster beschermt zoals bij een spreuk.
// In de baan: gevaar: [{ soort, s, snel?, fase?, n? }]. Alles volgt de raceklok, dus op elk scherm staat hetzelfde op dezelfde plek.
const { sin, cos, tan, abs, hypot, floor, PI, max, min } = Math, klem = (v, a, b) => v < a ? a : v > b ? b : v;
/// r = hoe breed het is, hoog = hoe hoog de onderkant mag hangen om nog te raken.
export const GEVAAR = {
  wieken: { naam: ['Molenwieken', 'Mill sails'], r: 1, as: 13, arm: 13.6, snel: .78, wat: 'De wieken zwaaien over de weg' },
  kraan: { naam: ['Havenkraan', 'Harbour crane'], r: 1.5, touw: 14.4, hoek: .6, snel: .95 },
  lepel: { naam: ['Soeplepel', 'Soup ladle'], r: 1.65, touw: 15, hoek: .58, snel: 1.1 },
  egels: { naam: ['Egeltjes', 'Hedgehogs'], r: 1.05, n: 3, tussen: 7.2, snel: 4.4, rust: 7 },
  krabben: { naam: ['Krabben', 'Crabs'], r: 1.45, n: 4, tussen: 7.8, snel: 3.1, rust: 3 },
  schip: { naam: ['Schommelschip', 'Swing boat'], r: 2.1, touw: 13.4, hoek: .64, snel: .9 },
  luchter: { naam: ['Kroonluchter', 'Chandelier'], r: 1.8, touw: 13.6, hoek: .6, snel: .98 },
  harnas: { naam: ['Wandelende harnassen', 'Walking armour'], r: 1.3, n: 3, tussen: 8, snel: 3.6, rust: 4 },
  botsauto: { naam: ['Botsauto’s', 'Bumper cars'], r: 1.5, n: 2, snel: .86, glij: 1 },
  stenen: { glij: 1, blijf: .65, naam: ['Glijstenen', 'Sliding stones'], r: 1.56, n: 2, snel: .72 },
};
export const HOOGTE = 1.75; // zo hoog is een wagen met rijder dat wat erboven hangt niet raakt
/// Waar de stukken van hindernis q zijn op tijd t: [{ u (dwars op de weg), h (onderkant boven de weg), aan, uv (snelheid dwars), rol }].
export function stand(q, t, w) {
  const G = GEVAAR[q.soort], uit = [], v = q.snel || G.snel, f = q.fase || 0;
  if (q.soort === 'wieken') { for (let i = 0; i < 4; i++) { const a = ((t * v + f + i * PI / 2 + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI, aan = cos(a) > (G.as - 1) / (G.arm - .5); uit.push({ u: aan ? (G.as - 1) * tan(a) : 99, h: 0, aan, uv: v * G.arm, hoek: a }); } return uit; }
  if (G.touw) { const a = G.hoek * sin(t * v + f); return [{ u: G.touw * sin(a), h: G.touw * (1 - cos(a)) + .3, aan: G.touw * (1 - cos(a)) + .3 < HOOGTE, uv: G.touw * G.hoek * v * cos(t * v + f), hoek: a }]; }
  if (G.glij) { const A = w - .6, b = G.blijf || 1; /* blijf: onder de 1 hangen ze langer aan de kant en steken ze vlot over, dan zie je wanneer het midden vrij is */ for (let i = 0; i < (q.n || G.n); i++) { const p = t * v + f + i * PI; /* twee stenen die langs elkaar glijden, elk op zijn eigen helft van de lengte */ const z = abs(sin(p)), u = Math.sign(sin(p)) * z ** b; uit.push({ u: A * u, h: 0, aan: true, uv: A * v * cos(p) * b * max(.12, z) ** (b - 1), ds: (i - .5) * 7, rol: p * 2 }); } return uit; }
  const n = q.n || G.n, W = w + 4.6, rij = (n - 1) * G.tussen, rond = 2 * W + rij + G.rust * v; for (let i = 0; i < n; i++) { /* een stoet: één voor één de weg over, dan even niets, dan vanaf de andere kant */ const x = ((t + f) * v) % (rond * 2), heen = x < rond, a = (heen ? x : x - rond) - i * G.tussen, aan = a > 0 && a < 2 * W; uit.push({ u: (aan ? a - W : a <= 0 ? -W : W) * (heen ? 1 : -1), h: 0, aan, uv: aan ? v * (heen ? 1 : -1) : 0, rol: a }); } return uit;
}
/// Alle hindernissen van een baan. raak(k, tel, door) komt van de spreuken, zodat schild, ster en rustpauze overal hetzelfde werken.
export function maakGevaar(baan, L = []) {
  const Q = L.map((q, nr) => ({ ...q, nr, w: baan.plek(q.s).w, G: GEVAAR[q.soort] })), meld = [], af = (s, q) => { let d = q.s - s; if (d > baan.lang / 2) d -= baan.lang; if (d < -baan.lang / 2) d += baan.lang; return d; };
  const plek = (q, e) => baan.plek(q.s + (e.ds || 0), e.u, e.h);
  return { Q, meld, plek,
    stap(t, K, raak) { meld.length = 0; for (const q of Q) { let S = null; for (const k of K) { if (k.weg > 0 || abs(af(k.s, q)) > 9) continue; S ||= stand(q, t, q.w); for (const e of S) { if (!e.aan) continue; const p = plek(q, e), dx = k.p.x - p.x, dz = k.p.z - p.z, l = hypot(dx, dz), m = q.G.r + .95; if (l > m || k.p.y - p.y > q.G.r * 1.6 + .5 || p.y - k.p.y > HOOGTE) continue; /* opzij geduwd, met de beweging mee */ const n = l || 1, h = p.h, rx = -cos(h), rz = sin(h); void rx; void rz; const weg = m - l + .05; k.p.x += dx / n * weg; k.p.z += dz / n * weg; if (!raak(k, .55, q)) continue; k.v *= .5; k.bx = (k.bx || 0) + dx / n * 5; k.bz = (k.bz || 0) + dz / n * 5; meld.push({ k, q, e }); } } } return meld; },
    /// Voor een rijder van de computer: kies een lijn die vrij is op het moment dat je aankomt. fout: soms kijkt hij niet.
    mijd(k, u, w, t) { for (const q of Q) { const d = af(k.s, q); if (d < -2 || d > 46) continue; const fout = (k.aard?.fout || 0) * .85, gok = (sin(k.nr * 12.9 + (k.ronde || 0) * 78.2 + q.nr * 37.7) * 43758.5) % 1; if (abs(gok) < fout) return u; const ta = max(0, d) / max(8, abs(k.v)), ruim = q.G.r + 1.75, vrij = (x) => { let b = 99; for (const e of [...stand(q, t + ta, q.w), ...stand(q, t + ta + .22, q.w), ...stand(q, t + ta - .15, q.w)]) if (e.aan) b = min(b, abs(x - e.u)); return b; }; const nu = k.wijkU ?? u; let best = klem(nu, -w + 1.5, w - 1.5), bw = -1e9; for (let x = -w + 1.5; x <= w - 1.5; x += .7) { const r = vrij(x), c = min(r, ruim) * 3 - abs(x - nu) * .22 - abs(x - u) * .06; if (c > bw) { bw = c; best = x; } } k.wijkU = best; return best; } k.wijkU = undefined; return u; } };
}
