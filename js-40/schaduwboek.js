// Schaduwboek: het smidsboek. Smelt je een vondst met een bijzondere kracht (★), dan schrijft Gerrik die kracht op, voor de hele groep. Daarna kan hij hem tegen betaling in je eigen spullen smeden.
// Zo is ook een vondst die je zelf niet draagt iets waard, en bouw je zelf aan de held die je wilt. Per ding één ingesmede kracht; vondsten met een eigen naam, erfstukken en stellen blijven zoals ze zijn.
import { TREKKEN, RANG, hernoem } from './gewelfbuit.js';
export const MEEST = 3, KRACHTEN = Object.keys(TREKKEN);
/// Een bewaard boek terughalen: alleen bekende krachten, elk hoogstens drie keer.
export const heelBoek = (B) => { const uit = {}; for (const [k, n] of Object.entries(B && typeof B === 'object' ? B : {})) if (TREKKEN[k] && n > 0) uit[k] = Math.min(MEEST, Math.floor(n) || 1); return uit; };
export const mag = (q) => !!q && !q.eigen && !q.erf && !q.stel, past = (q, k) => !!TREKKEN[k] && TREKKEN[k][2].includes(q.plek) && !q.trek.includes(k);
/// Welke kracht mag wijken? Wie er al een liet insmeden, wisselt altijd die ene.
export const wijkt = (q) => q.ks !== undefined ? [q.ks] : q.trek.length > 1 ? q.trek.map((_, i) => i) : [0];
/// Vaker gesmolten is goedkoper: de smid krijgt het onder de knie.
export const boekprijs = (q, n) => Math.round((90 + 18 * (q.niveau || 1)) * [1, .8, .65][Math.min(MEEST, n) - 1] / 5) * 5;
export const smeedIn = (q, i, k) => { if (!mag(q) || !past(q, k) || !wijkt(q).includes(i)) return false; q.trek[i] = k; q.ks = i; hernoem(q); return true; };
const naam = (k) => TREKKEN[k][0].map((n, i) => ['Kracht ', 'Power '][i] + n);
export function maakBoek(G, land) {
  const geh = land.geheugen; geh.krachten = heelBoek(geh.krachten); const B = () => geh.krachten; let vers = [];
  const vertel = () => { const L = vers; vers = []; if (!L.length) return; const uitleg = !geh.boekUitleg; geh.boekUitleg = 1; const w = [0, 1].map((i) => L.slice(0, 2).map((k) => TREKKEN[k][0][i]).join(['  en  ', '  and  '][i].replace(/ {2}/g, ' ')) + (L.length > 2 ? [` en nog ${L.length - 2}`, ` and ${L.length - 2} more`][i] : '')); G.geluid('blad'); G.zeg(uitleg ? [`Nieuw in het smidsboek: de kracht ${w[0]}. De smid kan hem in je eigen spullen smeden.`, `New in the forge book: the power ${w[1]}. The smith can forge it into your own gear.`] : [`Nieuw in het smidsboek: de kracht ${w[0]}.`, `New in the forge book: the power ${w[1]}.`], uitleg ? 6 : 3.5); };
  const M = {
    aantal: () => Object.keys(B()).length, heeft: (k) => B()[k] || 0,
    /// Staat er iets op dit ding dat de smid nog niet kent?
    nieuw: (q) => q.trek.some((k, i) => i !== q.ks && !B()[k]),
    leer(P, q) { q.trek.forEach((k, i) => { /* wat hij er zelf in smeedde kent hij al */ if (i === q.ks) return; if (!B()[k]) vers.push(k); B()[k] = Math.min(MEEST, (B()[k] || 0) + 1); }); if (vers.length) { for (const Q of G.spelers) Q.vies = true; G.later(.15, vertel); } },
    voor: (q) => KRACHTEN.filter((k) => B()[k] && past(q, k)),
    /// De keuze in het menu van de smid.
    keuze: (P, wie, H) => { const n = M.aantal(); return { t: [`Een kracht insmeden (${n})`, `Forge in a power (${n})`], sub: n ? [`Uit het smidsboek: ${n} van de ${KRACHTEN.length} krachten`, `From the forge book: ${n} of ${KRACHTEN.length} powers`] : ['Smelt een vondst met een ★, dan schrijf ik de kracht op', 'Melt a find with a ★ and I will write its power down'], goed: n > 0, uit: !n, doe: () => lijst(P, wie, H) }; } };
  const open = (P, deel, m) => (P.menu?.deel === deel ? G.menu.ververs : G.menu.open)(P, { deel, soort: 'winkel', goud: true, ...m });
  const lijst = (P, wie, H, tekst) => { const D = Object.values(P.aan).filter((q) => mag(q) && M.voor(q).length); open(P, 'boek', { wie, titel: ['Het smidsboek', 'The forge book'], tekst: D.length ? tekst || ['Waar moet het in?', 'What shall I put it into?'] : ['Niets van wat je draagt past bij wat ik heb opgeschreven.', 'Nothing you are wearing fits what I have written down.'], opties: [...D.map((q) => ({ t: q.n, sub: q.trek.length ? [0, 1].map((i) => q.trek.map((k) => '★ ' + TREKKEN[k][1][i]).join(' ')) : ['Nog geen kracht', 'No power yet'], kleur: RANG[q.r].kleur, beeld: H.beeld(q), doe: () => wijkt(q).length > 1 ? ruil(P, wie, H, q) : kies(P, wie, H, q, wijkt(q)[0]) })), { t: ['Terug', 'Back'], doe: () => H.terug(P, wie) }] }); };
  const ruil = (P, wie, H, q) => open(P, 'boekruil', { wie, titel: q.n, tekst: ['Er is plaats voor één kracht van mij. Welke mag eruit?', 'There is room for one power of mine. Which one may go?'], opties: [...wijkt(q).map((i) => ({ t: naam(q.trek[i]), sub: TREKKEN[q.trek[i]][1], doe: () => kies(P, wie, H, q, i) })), { t: ['Terug', 'Back'], doe: () => lijst(P, wie, H) }] });
  const kies = (P, wie, H, q, i) => open(P, 'boekkies', { wie, titel: q.n, tekst: q.trek[i] ? [`Dit verdwijnt: ${TREKKEN[q.trek[i]][1][0]}`, `This goes: ${TREKKEN[q.trek[i]][1][1]}`] : null, opties: [...M.voor(q).map((k) => { const pr = boekprijs(q, B()[k]); return { t: naam(k), sub: TREKKEN[k][1], prijs: pr, uit: P.goud < pr, doe: () => { if (!H.betaal(P, pr)) return; if (!smeedIn(q, i, k)) { P.goud += pr; return; } G.held.reken(P); if (q.plek === 'wapen') G.held.wapenIn(P); P.vies = true; G.geluid('aambeeld'); G.later(.3, () => G.geluid('perfect')); G.fx.golf(wie.p.x, wie.p.y, wie.p.z, 2.4, RANG[q.r].kleur, .6, .3); G.fx.spat('vonk', wie.p.x + Math.sin(wie.h) * .8, wie.p.y + 1, wie.p.z + Math.cos(wie.h) * .8, ['#ffd27a', '#c98bff'], 26, 4.5, .06, .7, 9); lijst(P, wie, H, [`Klaar. Je draagt nu: ${q.n[0]}.`, `Done. You now wear: ${q.n[1]}.`]); } }; }), { t: ['Terug', 'Back'], doe: () => wijkt(q).length > 1 ? ruil(P, wie, H, q) : lijst(P, wie, H) }] });
  return M;
}
