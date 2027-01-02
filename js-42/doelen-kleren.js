// Kleren: verdiend met het familieniveau, puur voor de lol. Je trekt ze aan op je telefoon; per plek (hoofd, gezicht, hals, rug, hand) één ding.
// [naam in spullen.js, plek, vanaf niveau, Nederlands, Engels]
export const KLEREN = [
  ['bloemen', 'hoofd', 2, 'Bloemenkrans', 'Flower crown'], ['strik', 'hals', 2, 'Strikje', 'Bow tie'],
  ['pet', 'hoofd', 3, 'Propellerpet', 'Propeller cap'], ['zonbril', 'gezicht', 4, 'Zonnebril', 'Sunglasses'],
  ['oren', 'hoofd', 5, 'Lange oren', 'Long ears'], ['snor', 'gezicht', 5, 'Krulsnor', 'Curly moustache'],
  ['ijsje', 'hand', 6, 'IJsje', 'Ice cream'], ['kok', 'hoofd', 6, 'Koksmuts', 'Chef’s hat'],
  ['hartbril', 'gezicht', 7, 'Hartjesbril', 'Heart glasses'], ['paraplu', 'hand', 7, 'Paraplu', 'Umbrella'],
  ['vlinder', 'rug', 8, 'Vlindervleugels', 'Butterfly wings'], ['kroon', 'hoofd', 8, 'Kroontje', 'Little crown'],
  ['gitaar', 'rug', 9, 'Gitaar', 'Guitar'], ['ballonnen', 'rug', 10, 'Ballonnen', 'Balloons'],
  ['feest', 'hoofd', 10, 'Feestmuts', 'Party hat'], ['regenboog', 'rug', 11, 'Regenboog', 'Rainbow'],
];
import { PATROON, PATNV, TINT } from './uiterlijk.js';
import { KLEED } from './markt-waren.js'; import { KLEUREN, NIET } from './kleed-kleuren.js'; import { LANDKLEED } from './landcat.js'; import { SPELKLEED } from './spullen-nog.js'; import { maakSpoor } from './spoor.js';
/// Gekocht in de marktstad of zelf gemaakt op het eiland (js/landkook.js): niveau 0, maar pas van jou als het in F.kleed staat.
/// Kleren van het eiland maak je zelf; dit zegt waar.
const LANDWAAR = { sneeuw: ['Maak je in het sneeuwland', 'Made in the snow land'], herfst: ['Maak je in het herfstbos', 'Made in the autumn forest'], strand: ['Maak je op het strand', 'Made on the beach'] }, waarLand = (id) => SPELKLEED.find((k) => k[0] === id)?.[5] || LANDWAAR[LANDKLEED.find((e) => e.id === id)?.land] || ['Maak je op het eiland', 'Made on the island'];
const KOOP = [...[...KLEED, ...LANDKLEED].map((q) => [q.id, q.plek, 0, ...q.naam]), /* verdiend in een apart spel */ ...SPELKLEED.map((k) => k.slice(0, 5))], WAT = Object.fromEntries([...KLEREN, ...KOOP].map((k) => [k[0], k]));

export function maakKleren(leven, K, D) {
  const { W, geluid, spat, tril, veld } = K, st = D.st, kast = (st.kleed ??= {}); let SP = null, laadt = null, spoor = null;
  const niveau = () => D.niveau() + 1, mag = (id) => !!WAT[id] && (WAT[id][2] ? WAT[id][2] <= niveau() : !!veld.F.kleed?.[id]), van = (s) => { const L = (kast[s.naam] || []).filter(mag); return s.pas && WAT[s.pas] ? [...L.filter((q) => WAT[q][1] !== WAT[s.pas][1]), s.pas] : L; };
  /// Kleuren: per speler en per stuk een nummer uit KLEUREN; 0 of niets is de eigen kleur.
  const patr = (st.kleedpat ??= {}), patVan = (s, id) => { const q = patr[s.naam]?.[id]; return q && (PATNV[q[0]] || 0) <= niveau() ? q : [0, 0]; };
  const verfd = (st.kleedkleur ??= {}), kleurMag = (n) => !!KLEUREN[n] && KLEUREN[n][3] <= niveau(), kleurVan = (s, id) => { const n = verfd[s.naam]?.[id] || 0; return kleurMag(n) ? n : 0; };
  const spullen = () => { if (!SP && !laadt) laadt = import('./spullen.js').then((m) => { SP = m.maakSpullen(W.T); }).catch(() => { laadt = null; }); return SP; };
  /// Zet de kleren op het figuur van nu. Een ander karakter kiezen? Dan verhuizen ze mee.
  const kleed = (s, L) => { const A = s.A, f = A.kleed ??= { o: A.o, d: A.D, g: A.g, tal: {} }; A.o.name = s.wie; for (const k in A.D) if (A.D[k].isObject3D && !A.D[k].userData.r) A.D[k].userData.r = new W.T.Euler(); A.spoor = L.find((id) => WAT[id]?.[1] === 'spoor') || null; /* een spoor draag je niet: dat komt achter je aan */ const n = SP.draag(f, L.filter((id) => id !== A.spoor)); for (const id of L) if (f.tal[id] && !NIET.includes(id)) { const k = KLEUREN[kleurVan(s, id)]; if (k[0] || f.tal[id].verfd) SP.verf(f.tal[id], k[0], k[4]); f.tal[id].verfd = !!k[0]; const p = patVan(s, id); if (p[0] || f.tal[id].patr) SP.patroon(f.tal[id], p[0], TINT[p[1]] || '#ffffff'); f.tal[id].patr = !!p[0]; } return n; };
  const wissel = (s, id) => { const k = WAT[id]; if (!k || !mag(id)) return false; const L = (kast[s.naam] || []).filter(mag); kast[s.naam] = L.includes(id) ? L.filter((q) => q !== id) : [...L.filter((q) => WAT[q][1] !== k[1]), id]; s.kleedNet = kast[s.naam].includes(id); veld.krijg('hout', 0); return true; };
  D.haken.stap.push((dt, wie) => { for (const s of wie) { if (!s.A?.o) continue; if (s.wilAan) { const id = s.wilAan; s.wilAan = null; if (!(kast[s.naam] || []).includes(id)) wissel(s, id); } const L = van(s), k = L.map((id) => id + (kleurVan(s, id) || '') + (patr[s.naam]?.[id] ? 'p' + patVan(s, id) : '')).join(); if ((s.A.kleedK ?? '') === k) continue; if (!spullen()) continue; s.A.kleedK = k; const n = kleed(s, L); if (n.length && s.kleedNet) { spat(s.b.p.x, s.b.p.y + 1.6, s.b.p.z, ['#ffc53d', '#ff7ab8', '#7fd0ff'], 16, 1.2, 1); geluid('munt'); s.A.speel('juich'); tril(s); } s.kleedNet = false; }
    /* het spoor achter je aan: alleen wie in het kasteel of op het eiland loopt */ const sporen = wie.filter((s) => s.A?.spoor && !s.gw && !s.kast && !s.rijdt && s.b.grond !== undefined).map((s) => ({ id: s.A.spoor, kleur: KLEUREN[kleurVan(s, s.A.spoor)]?.[0] || null, p: s.b.p, v: s.b.v, grond: s.b.grond, maat: s.b.maat || 1, bij: s.spoorT ??= {} })); if (sporen.length && !spoor) spoor = maakSpoor(W.T, W.S); spoor?.stap(dt, sporen); });
  return {
    /// Voor de telefoon: alles wat je hebt, en de eerste twee dingen die nog komen.
    lijst(s) { const n = niveau(), aan = van(s), L = [...KLEREN.filter((k) => k[2] <= n), ...KOOP.filter((k) => mag(k[0]))], straks = KLEREN.filter((k) => k[2] > n).slice(0, 2); return [...L, ...straks].map((k) => [k[0], [k[3], k[4]], k[2] <= n ? 0 : k[2], aan.includes(k[0]) ? 1 : 0]); },
    wissel, mag,
    /// Voor de kleerkast: alles wat bestaat, ook wat je nog niet hebt, met waar je het vindt.
    alles(s) { const aan = van(s); return [...KLEREN, ...KOOP].map((k) => { const heb = mag(k[0]), q = KLEED.find((e) => e.id === k[0]); return [k[0], [k[3], k[4]], k[1], heb ? 1 : 0, aan.includes(k[0]) ? 1 : 0, heb ? null : k[2] ? [`Familieniveau ${k[2]}`, `Family level ${k[2]}`] : !q ? waarLand(k[0]) : q.seizoen ? [`In de winter: ${q.prijs} munten in de marktstad`, `In winter: ${q.prijs} coins in the market town`] : [`${q.prijs} munten in de marktstad`, `${q.prijs} coins in the market town`], NIET.includes(k[0]) ? -1 : kleurVan(s, k[0]), patVan(s, k[0])]; }); },
    /// Verven: gratis, zo vaak je wilt. Geeft false als het stuk of de kleur niet van jou is.
    verf(s, id, n) { if (!mag(id) || NIET.includes(id) || !kleurMag(n)) return false; (verfd[s.naam] ??= {})[id] = n; if (!n) delete verfd[s.naam][id]; veld.krijg('hout', 0); return true; }, patVan,
    /// Een patroon op een stuk: n uit PATROON, k uit TINT (js/uiterlijk.js).
    patroon(s, id, n, k) { if (!mag(id) || NIET.includes(id) || !PATROON[n] || !(k >= 0 && k < TINT.length) || (PATNV[n] || 0) > niveau()) return false; (patr[s.naam] ??= {})[id] = [n, k]; if (!n) delete patr[s.naam][id]; veld.krijg('hout', 0); return true; }, kleurVan, kleurMag, niveau,
    /// Een heel setje tegelijk: per plek hooguit één ding, en alleen wat van jou is.
    /// Een pop (een figuur dat geen speler is) aankleden zoals een bewaard setje. Kl = { id: [kleur, patroon, patroonkleur] }.
    pop(s, L, Kl) { if (!spullen()) return false; const n = s.naam, v0 = verfd[n], p0 = patr[n]; verfd[n] = {}; patr[n] = {}; for (const [id, k] of Object.entries(Kl || {})) { const q = [].concat(k); if (q[0]) verfd[n][id] = q[0]; if (q[1]) patr[n][id] = [q[1], q[2] || 0]; } try { kleed(s, L); } finally { if (v0) verfd[n] = v0; else delete verfd[n]; if (p0) patr[n] = p0; else delete patr[n]; } return true; },
    spoor: () => spoor, hex: (s, id) => KLEUREN[kleurVan(s, id)]?.[0] || null, van,
    zet(s, L) { const P = new Set(); kast[s.naam] = L.filter((id) => mag(id) && !P.has(WAT[id][1]) && P.add(WAT[id][1])); s.kleedNet = kast[s.naam].length > 0; veld.krijg('hout', 0); },
    klaar: () => { spullen(); return laadt; }, kleed,
    bij: (n) => KLEREN.filter((k) => k[2] === n).map((k) => [k[3], k[4]]), van,
  };
}
