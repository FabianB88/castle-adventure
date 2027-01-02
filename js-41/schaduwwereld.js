// Schaduwwereld: welke kaarten er zijn, welke deuren ertussen zitten en waar de wegstenen staan. Een nieuwe streek of kerker hoeft alleen hier en in KELDERS (gewelf.js) bij.
// deur: naar = kaart erachter; als = voorwaarde (zie schaduwtaak.js), dicht = wat je leest als het nog niet mag; r = hoe dichtbij; kerker = graaft zichzelf opnieuw als hij leeg is;
// begin = wie hier vandaan binnenkomt, start gewoon bij het begin van de kaart; kom = hoeveel meter naar het zuiden je naast de deur staat.
const IN = ['Naar binnen', 'Enter'], UIT = ['Naar buiten', 'Leave'];
export const KAART = {
  mark: { deuren: {
    crypte: { naar: 'crypte', kerker: true, als: 'kerk:2', r: 2.6, naam: IN, dicht: ['De deur zit dicht. Aan de andere kant klopt iemand. Heel langzaam.', 'The door is shut. On the other side, someone is knocking. Very slowly.'] },
    grafingang: { naar: 'graf1', als: 'heuvel', r: 3, naam: IN, dicht: ['Een deur van steen, met een zegel van was. Hier heb je iemand voor nodig die hem kent.', 'A door of stone, sealed with wax. You need someone who knows it.'] },
    kroonpoort: { naar: 'mark2', als: 'kroon1', r: 3.4, naam: ['Naar het Kroonwoud', 'To the Crownwood'], dicht: ['Tussen de zuilen hangt mist, zo dicht als een muur. Zolang Odulf waakt, laat hij niemand door.', 'Mist hangs between the pillars, thick as a wall. As long as Odulf keeps watch, it lets no one through.'] } } },
  graf1: { deuren: { trap: { naar: 'graf2', r: 2.8, naam: ['Dieper', 'Go deeper'] }, uitgang: { naar: 'mark', r: 2.8, naam: UIT, begin: true } } },
  graf2: { deuren: { uitgang: { naar: 'graf1', r: 2.8, naam: UIT, begin: true } } },
  crypte: { deuren: { uitgang: { naar: 'mark', r: 2.8, naam: UIT, begin: true } } },
  mark2: { deuren: {
    zuidpoort: { naar: 'mark', r: 3.4, kom: -2.8, naam: ['Naar de Grenswouden', 'To the Border Woods'] },
    hol: { naar: 'wortel', kerker: true, als: 'kroon2:1', r: 2.8, naam: IN, dicht: ['De wortels zijn verstrengeld als vingers. Ze bewegen als je dichterbij komt, maar ze gaan niet open.', 'The roots are locked together like fingers. They stir as you come closer, but they do not open.'] },
    luik: { naar: 'smokkel', kerker: true, als: 'smokkel', r: 2.6, naam: ['Naar beneden', 'Climb down'], dicht: ['Een luik onder het zand, met een zwaar slot. Iemand wil niet dat je dit vindt.', 'A hatch beneath the sand, with a heavy lock. Someone does not want you to find this.'] },
    noordpoort: { naar: 'mark3', als: 'kroon2!', r: 3.6, naam: ['Naar de Koningsdalen', "To the King's Vale"], dicht: ['Drie koude lichten branden in de poort. Zolang er één over is, blijft hij dicht.', 'Three cold lights burn in the gate. As long as one of them is left, it stays shut.'] } } },
  mark3: { deuren: {
    zuidpoort: { naar: 'mark2', r: 3.4, kom: -2.8, naam: ['Naar het Kroonwoud', 'To the Crownwood'] },
    koningin: { naar: 'koningin', kerker: true, als: 'koning2', r: 2.8, naam: IN, dicht: ['Verse bloemen voor een dichte deur. Achter het marmer neuriet iemand.', 'Fresh flowers before a closed door. Behind the marble, someone is humming.'] },
    groteheuvel: { naar: 'heuvel1', kerker: true, als: 'koning2!', r: 3.2, naam: IN, dicht: ['In de deur zitten drie lege vakken: een ring, een hoorn en een hand.', 'There are three empty hollows in the door: a ring, a horn and a hand.'] } } },
  koningin: { deuren: { uitgang: { naar: 'mark3', r: 2.8, naam: UIT, begin: true } } },
  heuvel1: { deuren: { trap: { naar: 'heuvel2', r: 2.8, naam: ['Naar de troonzaal', 'To the throne room'] }, uitgang: { naar: 'mark3', r: 2.8, naam: UIT, begin: true } } },
  heuvel2: { deuren: { uitgang: { naar: 'heuvel1', r: 2.8, naam: UIT, begin: true } } },
  wortel: { deuren: { uitgang: { naar: 'mark2', r: 2.8, naam: UIT, begin: true } } },
  smokkel: { deuren: { uitgang: { naar: 'mark2', r: 2.8, naam: UIT, begin: true } } },
};
/// Wegstenen: sleutel = plek in L.doelen, id = zoals bewaard.
export const STEEN = { wegsteen: { id: 'kamp', kaart: 'mark', naam: ['Laatste Haard', 'Last Hearth'] }, wegsteen2: { id: 'zusters', kaart: 'mark', naam: ['De Negen Zusters', 'The Nine Sisters'] }, wegsteen3: { id: 'lantaarn', kaart: 'mark2', naam: ['De Laatste Lantaarn', 'The Last Lantern'] }, wegsteen4: { id: 'hoeve', kaart: 'mark3', naam: ['De Herdershoeve', "The Shepherds' Croft"] }, wegsteen5: { id: 'heuvel', kaart: 'mark3', naam: ['De Grote Heuvel', 'The Great Barrow'] } };
/// De eerste deur op de kortste route van kaart naar kaart, of null.
export function eersteDeur(van, naar) { if (van === naar || !KAART[van]) return null; const gezien = new Set([van]), rij = Object.entries(KAART[van].deuren).map(([k, d]) => [k, d.naar]); while (rij.length) { const [k, hier] = rij.shift(); if (hier === naar) return k; if (gezien.has(hier) || !KAART[hier]) continue; gezien.add(hier); for (const d of Object.values(KAART[hier].deuren)) rij.push([k, d.naar]); } return null; }
/// Bij welke deur kom je uit als je van de ene naar de andere kaart gaat? null = bij het begin.
export const aankomst = (van, naar) => { const q = Object.entries(KAART[naar]?.deuren || {}).find(([, d]) => d.naar === van && !d.begin); return q ? { doel: q[0], kom: q[1].kom ?? 2.2 } : null; };
/// Waar ga je heen als je een kerker verlaat door het licht na de aanvoerder? Naar de streek waar hij onder ligt.
export const boven = (kaart) => { for (let k = kaart, n = 0; n < 5; n++) { const d = KAART[k]?.deuren.uitgang; if (!d) return k; k = d.naar; } return 'mark'; };
