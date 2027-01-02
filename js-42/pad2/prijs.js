// Wat is er op een tocht te winnen? Dat zie je vooraf op de reuzenkaart: de droomstukken die alleen hier vallen (wat je nog niet hebt staat er donker bij), je beste cijfer, en wat een beter cijfer oplevert.
import { hier, DROOMSTUK, SETS, setsIn } from './buit.js'; import { CIJFER, CIJFERK, LOON } from './uitslag.js'; import { STAND } from './moeilijk.js';
const { max } = Math;
/// album: wat je ooit gevonden hebt; cijfer: je beste cijfer per moeilijkheid (0 is C); land: 1 tot en met 3.
export function prijs(id, { pit = 1, album = {}, cijfer = {}, land = 1 } = {}) {
  const c = cijfer?.[pit] ?? -1, V = (k) => !!album['n:' + k], stuk = hier(id).map((n) => ({ sl: 'n:' + n, naam: DROOMSTUK[n].naam, heb: V(n) })), S = setsIn(land).map((s) => { const L = Object.values(SETS[s].van); return { naam: SETS[s].naam, k: SETS[s].k[0], n: L.filter((v) => album[`s:${s}:${v}`]).length, van: L.length }; });
  const volgend = c < 3 ? max(1, c + 1) : null; return { stuk, sets: S, c, letter: c >= 0 ? CIJFER[c] : null, k: c >= 0 ? CIJFERK[c] : '#8a84b0', volgend: volgend === null ? null : { letter: CIJFER[volgend], k: CIJFERK[volgend], doet: LOON[volgend].doet }, stand: STAND[pit].naam, top: max(-1, ...Object.values(cijfer || {})) };
}
/// Eén korte regel over het cijfer, met de moeilijkheid erbij: elke stand heeft zijn eigen beste cijfer.
export const cijferRegel = (P) => P.volgend ? [`${P.stand[0]}: ${P.letter ? '' : 'nog geen cijfer. '}${P.volgend.letter} geeft ${P.volgend.doet[0]}.`, `${P.stand[1]}: ${P.letter ? '' : 'no grade yet. '}${P.volgend.letter} gives ${P.volgend.doet[1]}.`] : [`${P.stand[0]}: het hoogste cijfer! Elke keer ${LOON[3].doet[0]}.`, `${P.stand[1]}: the highest grade! Every time ${LOON[3].doet[1]}.`];
