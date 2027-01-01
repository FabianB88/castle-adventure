// De rij briefjes uitgerekend: volgorde, breedte en hoeveel kleiner ze moeten. Alleen rekenwerk, zodat de toets het zonder browser kan nalopen.
import { HAAST } from './gastplek.js';
const { min, max } = Math;
/// Alle maten zijn in em: één em is één procent van de beeldhoogte (keer --ks als het druk wordt).
export const KLOK = 26.5, VRIJ = .9, GROEI = 1.13;
/// De rij op volgorde: wie het eerst boos wordt hangt links.
export const volgorde = (L) => [...L].sort((a, b) => a.t - b.t || a.nr - b.nr);
/// Heeft dit briefje haast? Dezelfde grens geldt voor de gast die erbij hoort.
export const dringend = (q) => q.t / q.tijd < HAAST;
/// Hoe breed een briefje moet zijn voor deze stappen: [{ van: [{ n }], in }]. Reken mee met het aantal dat naast het plaatje staat.
export const breedte = (S) => max(14.5, S.reduce((t, s) => t + s.van.reduce((q, v) => q + 7.3 + (v.n > 1 ? 3.2 : 0), 0) + (s.in ? 6.9 : 0) + 1.2, 0) + (S.length - 1) * .7 + 1.4);
/// Is het druk, dan staan de stappen in twee rijen onder elkaar: smaller, dus de plaatjes blijven groot. Zoekt de smalste breedte waarbij het in twee rijen past.
export const stapel = (S) => { const stuk = S.map((s) => [...s.van.map((v) => 7.3 + (v.n > 1 ? 3.2 : 0)), ...(s.in ? [6.9] : [])]), rijen = (b) => { let r = 1, x = 0; for (const q of stuk) { const w = q.reduce((t, v) => t + v, 0) + 1.2; if (w <= b) { if (x && x + .7 + w > b) { r++; x = w; } else x += (x ? .7 : 0) + w; } else { /* deze stap breekt zelf af */ if (x) { r++; x = 0; } let y = 0; for (const v of q) { if (y && y + v > b - 1.2) { r++; y = v; } else y += v; } x = b; } } return r; }; let b = Math.max(13, ...stuk.map((q) => Math.max(...q) + 1.2)); while (rijen(b) > 2) b += .5; return Math.max(14.5, b + 1.6); };
/// Waar de eerste kaart begint, in em: rechts van de klok. In een half beeld is de klok kleiner.
export const begin = (smal) => .8 + KLOK * (smal ? .78 : 1) + VRIJ;
/// Zoveel pixels blijven rechts van de briefjes leeg: daar past altijd een ballon van de draak. In een smal beeld is er onder de briefjes zee genoeg.
export const ruimte = (bw, bh) => bw > bh * 1.45 ? bh * .246 : bw > bh * 1.2 ? bh * .205 : 0;
/// Hoeveel kleiner de briefjes moeten om naast de klok te passen; vrij = zoveel pixels blijven rechts leeg, voor de ballon van de draak.
export const krimp = (breed, bw, em, vrij = 0, top = 1, smal = bw < em * 120) => max(.44, min(top, (bw - begin(smal) * em - max(8, vrij)) / max(1, breed * em)));
/// Zoveel briefjes hangen er hooguit, met de meeste haast vooraan; hoeveel er nog achter zitten staat op een kaartje van MEER em breed.
export const TOP = 6, MEER = 7.5;
/// De hele rij uitgerekend, zoals hij op het scherm komt: [{ q, x, b, groei }] in em van de rij, de totale breedte, en hoeveel er niet meer bij passen (meer, op plek mx).
export const rij = (L, breedVan, top = TOP) => { let x = 0; const V = volgorde(L), meer = max(0, V.length - top), R = V.slice(0, top).map((q) => { const groei = dringend(q) ? GROEI : 1, b = breedVan(q), o = { q, x: x + b * (groei - 1) / 2, b, groei }; x += b * groei + .9; return o; }); const mx = x; if (meer) x += MEER + .9; return { R, meer, mx, breed: max(0, x - .9) }; };
