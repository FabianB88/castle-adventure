// De uitslag: hoe goed ging het? Een cijfer van C tot S uit vijf dingen die je zelf in de hand hebt, en wat dat cijfer oplevert.
const { min, max, round, floor } = Math, klem = (v, a = 0, b = 1) => max(a, min(b, v));
export const CIJFER = ['C', 'B', 'A', 'S'], CIJFERK = ['#c8b8ff', '#6fe0ff', '#ffb03a', '#ff6ac8'], GRENS = [0, 40, 65, 85], ROEM = [['Gehaald!', 'You made it!'], ['Goed gedaan!', 'Well done!'], ['Prachtig!', 'Splendid!'], ['Meesterlijk!', 'Masterful!']];
/// Wat elk cijfer oplevert: hoeveel vondsten extra, en hoe zeldzaam minstens.
export const LOON = [{ n: 0, g: 0, doet: ['niets extra', 'nothing extra'] }, { n: 1, g: 0, doet: ['een vondst', 'one find'] }, { n: 1, g: 1, doet: ['een vondst, fijn of beter', 'one find, fine or better'] }, { n: 1, g: 2, doet: ['een vondst, zeldzaam of beter', 'one find, rare or better'] }];
/// Hoe lang iemand over deze tocht doet die hem kent: de weg, plus de gevechten.
export const richttijd = (def) => { if (def.baas) return 110; const n = (def.dingen || []).filter((d) => d[0] === 'gevecht').length; return round((def.eind - def.begin[0]) / 4.2 + n * 22); };
/// Houdt tijdens de tocht bij wat er gebeurt. meld(m) krijgt elke melding uit het gevecht.
export function maakTeller() {
  const t = { klap: 0, neer: 0, spreuk: new Set(), weef: new Set(), net: 0 };
  return { t, meld(m) { if (m.s === 'au') t.klap++; else if (m.s === 'neer') t.neer++; else if (m.s === 'weef') t.weef.add(m.id + ':' + (m.vorm || '')); else if (m.s === 'raak' && m.k) t.spreuk.add(m.k); else if (m.s === 'ontweken' || m.s === 'terug') t.net++; } };
}
/// stand = Z.stand; t = de teller; n = hoeveel spelers er waren.
export function beoordeel(def, stand, t, n = 1) {
  const par = richttijd(def), tijd = stand.tijd || 0, D = {
    tijd: [round(25 * klem((3 - tijd / par) / 1.75)), 25, ['Tempo', 'Pace']], heel: [round(max(0, 30 - 2.5 * max(0, t.klap / n - 1) - 9 * t.neer / n)), 30, ['Heel gebleven', 'Unhurt']],
    spel: [round(min(25, t.weef.size * 3.5 + t.spreuk.size * 2 + min(6, t.net * .6))), 25, ['Afwisseling', 'Variety']], lucht: [round(min(8, (stand.jong || 0) * .8)), 8, ['Jongleren', 'Juggling']], fles: def.baas ? [t.neer ? 4 : 12, 12, ['Blijven staan', 'Still standing']] : [min(3, (stand.flessen || []).length) * 4, 12, ['Droomflesjes', 'Dream bottles']] };
  const punten = Object.values(D).reduce((a, d) => a + d[0], 0); let c = 0; while (c < 3 && punten >= GRENS[c + 1]) c++; return { c, punten, D, par, tijd };
}
export const klok = (s) => `${floor(s / 60)}:${String(floor(s % 60)).padStart(2, '0')}`;
