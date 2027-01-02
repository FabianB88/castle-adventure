// Het Toverpad: één bericht tegelijk. Wie mag nu wat zeggen? Alleen rekenen; toets: proef/toets-padlees.mjs.
/// Dit zegt Lont ook midden in een gevecht: wat je nu moet weten om te winnen of iemand te redden. De rest wacht tot het stil is.
export const NOOD = new Set(['neer', 'baasdeel', 'geschrapt', 'ketel', 'lampvol', 'zetje', 'keert', 'baas']);
/// Welk bericht er nu in beeld staat: een naamkaart, Lont, of nieuws over spreuken. Nooit twee.
export const kanaal = ({ naam = 0, praat = 0, weef = 0 }) => naam > .5 ? 'naam' : praat > 0 ? 'praat' : weef > 0 ? 'weef' : null;
/// Nieuwe weefsels worden opgespaard en na het gevecht in één keer verteld. rij = [{ naam, k }]. Geeft de kaart, of null.
export const weefkaart = (rij, { strijd, bezet, rust }) => !rij.length || strijd || bezet || rust < 1.2 ? null : { lijst: rij.splice(0, 3), t: 3.4 };
/// Een knop in een zin: 'Druk op {lamp}' wordt een rondje met het plaatje van die knop.
export const metKnop = (zin, ic) => zin.replace(/\{([a-z]+)\}/g, (_, k) => `<em class="kn k-${k}">${ic(k)}</em>`);
/// Lont noemt een spreuk zoals hij op de knop van de telefoon staat. In een zin staat {vuur}, {vorst}, {groei} of {ster}; hand = de spreuken die de spelers nu bij zich hebben, wie het aangaat eerst. Heeft niemand zoiets, dan blijft het bij de soort.
const SOORTEN = { vuur: ['vuur', 'fire'], vorst: ['vorst', 'frost'], groei: ['groei', 'growth'], ster: ['sterren', 'stars'] };
export const noem = (paar, hand, SPREUK) => paar.map((zin, i) => zin.replace(/\{(vuur|vorst|groei|ster)\}/g, (_, el, plek) => { const k = hand.find((q) => SPREUK[q]?.el === el), w = SOORTEN[el][i]; return k ? `{${k}} ${SPREUK[k].naam[i]}` : plek === 0 || /[.!?] $/.test(zin.slice(0, plek)) ? w[0].toUpperCase() + w.slice(1) : w; }));
export const zonderKnop = (zin) => zin.replace(/\s*\{[a-z]+\}/g, '');
