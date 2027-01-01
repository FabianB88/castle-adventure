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
import { KLEED } from './markt-waren.js';
/// Gekocht in de marktstad: niveau 0, maar pas van jou als het in F.kleed staat.
const KOOP = KLEED.map((q) => [q.id, q.plek, 0, ...q.naam]), WAT = Object.fromEntries([...KLEREN, ...KOOP].map((k) => [k[0], k]));

export function maakKleren(leven, K, D) {
  const { W, geluid, spat, tril, veld } = K, st = D.st, kast = (st.kleed ??= {}); let SP = null, laadt = null;
  const niveau = () => D.niveau() + 1, mag = (id) => !!WAT[id] && (WAT[id][2] ? WAT[id][2] <= niveau() : !!veld.F.kleed?.[id]), van = (s) => { const L = (kast[s.naam] || []).filter(mag); return s.pas && WAT[s.pas] ? [...L.filter((q) => WAT[q][1] !== WAT[s.pas][1]), s.pas] : L; };
  const spullen = () => { if (!SP && !laadt) laadt = import('./spullen.js').then((m) => { SP = m.maakSpullen(W.T); }).catch(() => { laadt = null; }); return SP; };
  /// Zet de kleren op het figuur van nu. Een ander karakter kiezen? Dan verhuizen ze mee.
  const kleed = (s, L) => { const A = s.A, f = A.kleed ??= { o: A.o, d: A.D, g: A.g, tal: {} }; A.o.name = s.wie; for (const k in A.D) if (A.D[k].isObject3D && !A.D[k].userData.r) A.D[k].userData.r = new W.T.Euler(); return SP.draag(f, L); };
  const wissel = (s, id) => { const k = WAT[id]; if (!k || !mag(id)) return false; const L = (kast[s.naam] || []).filter(mag); kast[s.naam] = L.includes(id) ? L.filter((q) => q !== id) : [...L.filter((q) => WAT[q][1] !== k[1]), id]; s.kleedNet = kast[s.naam].includes(id); veld.krijg('hout', 0); return true; };
  D.haken.stap.push((dt, wie) => { for (const s of wie) { if (!s.A?.o) continue; if (s.wilAan) { const id = s.wilAan; s.wilAan = null; if (!(kast[s.naam] || []).includes(id)) wissel(s, id); } const L = van(s), k = L.join(); if ((s.A.kleedK ?? '') === k) continue; if (!spullen()) continue; s.A.kleedK = k; const n = kleed(s, L); if (n.length && s.kleedNet) { spat(s.b.p.x, s.b.p.y + 1.6, s.b.p.z, ['#ffc53d', '#ff7ab8', '#7fd0ff'], 16, 1.2, 1); geluid('munt'); s.A.speel('juich'); tril(s); } s.kleedNet = false; } });
  return {
    /// Voor de telefoon: alles wat je hebt, en de eerste twee dingen die nog komen.
    lijst(s) { const n = niveau(), aan = van(s), L = [...KLEREN.filter((k) => k[2] <= n), ...KOOP.filter((k) => mag(k[0]))], straks = KLEREN.filter((k) => k[2] > n).slice(0, 2); return [...L, ...straks].map((k) => [k[0], [k[3], k[4]], k[2] <= n ? 0 : k[2], aan.includes(k[0]) ? 1 : 0]); },
    wissel,
    klaar: () => { spullen(); return laadt; }, kleed,
    bij: (n) => KLEREN.filter((k) => k[2] === n).map((k) => [k[3], k[4]]), van,
  };
}
