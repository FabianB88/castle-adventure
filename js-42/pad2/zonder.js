// Het Toverpad zonder telefoon: met een controller of het toetsenbord net zo vlug toveren, weven, je aankleden en weggaan.
// Controller: LB vast en dan X, Y, B of A = spreuk 1 tot en met 4; de pijltjes doen hetzelfde met één druk. Zonder LB: A springt, Y slaat, RB rolt, X is de lantaarn en B de bel.
// Toetsenbord: 1 tot en met 4 zijn je spreuken, E is de lantaarn en C de bel; spatie springt, J slaat, K rolt.
import { STAND } from './moeilijk.js';
const { abs, sign, hypot } = Math;
export const isPad = (s) => String(s?.id).startsWith('pad'), zonderTel = (s) => isPad(s) || s?.id === 'toets';
export const KNOP = { pad: { eerst: 'LB', sp: ['X', 'Y', 'B', 'A'], lont: 'X', bel: 'B' }, toets: { eerst: '', sp: ['1', '2', '3', '4'], lont: 'E', bel: 'C' } };
const MET = ['gebruik', 'aanval', 'buk', 'spring'], PIJL = ['omhoog', 'rechts', 'omlaag', 'links'];
/// Richten: alleen als je de stick duidelijk omhoog of omlaag houdt. Anders zoekt de spreuk zelf wie er voor je staat.
export const richt = (x, y) => abs(y) > .5 ? { x: x / hypot(x, y), y: y / hypot(x, y) } : null;
/// Een spreuk in de rij; niet meer dan twee, want twee is precies een weefsel.
export const zet = (g, i, mik) => { const k = g.h?.spreuken[i]; if (!k || g.tover.length >= 2) return false; g.tover.push({ k, mik }); return true; };
/// Maakt van de knoppen van een controller of toetsenbord de invoer van een held. J is de gewone invoer en wordt aangepast.
export function knoppen(s, J) {
  const g = s.gw, k = g.druk, H = s.I.houd || {}, lb = !!H.dans && isPad(s);
  if (s.id === 'toets') { /* een toets is helemaal in of helemaal los: dus ook helemaal lopen */ J.x = abs(J.x) > .1 ? sign(J.x) : 0; J.y = abs(J.y) > .1 ? sign(J.y) : 0; }
  const mik = richt(J.x, J.y); PIJL.forEach((n, i) => { if (k.has(n)) zet(g, i, mik); });
  if (lb) { MET.forEach((n, i) => { if (k.has(n)) zet(g, i, mik); }); J.spring = J.slag = false; } else { if (k.has('spring')) g.springVast = true; if (k.has('aanval')) g.slaVast = true; if (k.has('gebruik')) g.lont = true; if (k.has('buk')) g.bel = true; }
  /* vasthouden om te zweven of door te slaan telt alleen als je zonder LB begon */
  if (!H.spring) g.springVast = false; if (!H.aanval) g.slaVast = false; J.springHoud = !!H.spring && !!g.springVast; if (J.slag && !k.has('aanval') && !g.slaVast) J.slag = false; return J;
}
/// De cijfertoetsen. Het kasteel kent ze niet, dus luistert het pad er zelf naar zolang er iemand met het toetsenbord speelt.
export function cijfers(op, bron = globalThis) { const f = (e) => { if (e.repeat) return; const m = /^(?:Digit|Numpad)([1-4])$/.exec(e.code || ''); if (m) op(m[1] - 1); }; bron.addEventListener?.('keydown', f); return () => bron.removeEventListener?.('keydown', f); }
export const PIT = STAND.map((q) => q.naam.map((n) => n.toLowerCase()));
/// De regels van het menu, per moment in het spel. doe is precies wat de telefoon ook stuurt.
export function regels(s, { fase, kies, baan, D, q, vriend, volg = null, spelers = 1 }) {
  const L = [], r = (nl, en, doe) => L.push({ naam: [nl, en], doe }), keus = q.bod?.length;
  if (fase === 'titel') D.verhaal ? r('Verder op pad', 'Continue', { doe: 'verder' }) : r('Begin het avontuur', 'Start the adventure', { doe: 'verder' });
  else if (fase === 'verhaal') r('Volgende bladzij', 'Next page', { doe: 'verder' });
  else if (fase === 'kaart') { if (baan) r(`Op pad: ${baan.naam[0]}`, `Set out: ${baan.naam[1]}`, { doe: 'ga', id: kies }); r('Je tas met vondsten', 'Your bag of finds', { doe: 'kies', wat: 'tas' }); r('Kleren van Mothilde', 'Clothes by Mothilda', { doe: 'kies', wat: 'kleren' }); r('Spreuken kiezen', 'Choose spells', { doe: 'kies', wat: 'boek' }); r(keus ? 'Kies een kraal ★' : 'Kralen', keus ? 'Choose a bead ★' : 'Beads', { doe: 'kies', wat: 'kralen' }); r('Dromen lezen', 'Read the dreams', { doe: 'kies', wat: 'dromen' }); const p = D.pit ?? 1; r(`Moeilijkheid: ${PIT[p][0]}`, `Difficulty: ${PIT[p][1]}`, { doe: 'pit', n: (p + 1) % PIT.length }); if (spelers > 1 || D.plaag) r(`Elkaar plagen: ${D.plaag ? 'aan' : 'uit'}`, `Teasing each other: ${D.plaag ? 'on' : 'off'}`, { doe: 'plaag' }); }
  else if (fase === 'tocht') { if (vriend) r('Bel: vlieg naar je vriend', 'Bell: fly to your friend', { doe: 'bel' }); r('Naar de reuzenkaart', 'To the giant map', { doe: 'kaart' }); }
  else if (fase === 'uitslag') { if (keus) r('Kies een kraal ★', 'Choose a bead ★', { doe: 'kies', wat: 'kralen' }); r('Je vondsten bekijken', 'Look at your finds', { doe: 'kies', wat: 'tas' }); if (volg) r(`Verder: ${volg[0]}`, `Next: ${volg[1]}`, { doe: 'volgende' }); r(volg ? 'Naar de kaart' : 'Verder', volg ? 'To the map' : 'Continue', { doe: 'verder' }); }
  return L;
}
/// Wat Lont zegt als je voor het eerst zonder telefoon op pad gaat.
export const UITLEG = { pad: ['Hou LB vast en druk op X, Y, B of A: elke knop is een spreuk. Twee vlak na elkaar worden samen iets nieuws!', 'Hold LB and press X, Y, B or A: every button is a spell. Two right after each other become something new!'], toets: ['Met 1, 2, 3 en 4 doe je een spreuk. Twee vlak na elkaar worden samen iets nieuws!', 'Press 1, 2, 3 and 4 to cast a spell. Two right after each other become something new!'] };
