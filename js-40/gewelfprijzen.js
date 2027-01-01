// Wat je uit de gewelven meeneemt naar het kasteel: per kelder een stof die je nergens anders vindt, een trofee, een vaandel en een bijzonder stuk.
// Eerste keer gewonnen: de trofee ligt gratis op zolder. Elke keer gewonnen: de stof van die kelder, en meer naarmate het spannender was.
export const PRIJSSTOF = { ijshart: ['ijshart', 'ice heart', '#9fe4ff', ['ijsharten', 'ice hearts']], honing: ['koningshoning', 'royal honey', '#ffb21e', ['koningshoning', 'royal honey']], sterwiel: ['sterrenwieltje', 'star cog', '#b48cff', ['sterrenwieltjes', 'star cogs']] };
export const VAN = { ijs: { stof: 'ijshart', trofee: 'gp_trofee_ijs' }, tuin: { stof: 'honing', trofee: 'gp_trofee_tuin' }, zolder: { stof: 'sterwiel', trofee: 'gp_trofee_zolder' } };
export const PRIJSCAT = {
  gp_trofee_ijs: { naam: ['Trofee van de IJskelder', 'Ice Cellar trophy'], prijs: { ijshart: 6 }, maat: [.54, 1.7], licht: '#ffb060' }, gp_trofee_tuin: { naam: ['Trofee van de Verzonken Tuin', 'Sunken Garden trophy'], prijs: { honing: 6 }, maat: [.54, 1.5] }, gp_trofee_zolder: { naam: ['Trofee van de Klokkenzolder', 'Clockwork Attic trophy'], prijs: { sterwiel: 6 }, maat: [.54, 1.8] },
  gp_vaan_ijs: { naam: ['Vaandel met sneeuwvlok', 'Snowflake banner'], prijs: { ijshart: 2, hout: 2 }, maat: [.46, 3.4] }, gp_vaan_tuin: { naam: ['Vaandel met honingraat', 'Honeycomb banner'], prijs: { honing: 2, hout: 2 }, maat: [.46, 3.4] }, gp_vaan_zolder: { naam: ['Vaandel met tandwiel', 'Cogwheel banner'], prijs: { sterwiel: 2, hout: 2 }, maat: [.46, 3.4] },
  gp_ijslamp: { naam: ['Lantaarn van eeuwig ijs', 'Everfrost lantern'], prijs: { ijshart: 4, kristal: 2 }, maat: [.44, 2.3], licht: '#a8e4ff' }, gp_honingkast: { naam: ['Honingraatkast', 'Honeycomb cabinet'], prijs: { honing: 4, hout: 4 }, maat: [1.96, .56, 2.05] }, gp_sterrenklok: { naam: ['Sterrenklok', 'Star clock'], prijs: { sterwiel: 4, steen: 4 }, maat: [.54, 2.9], licht: '#ffe27a' },
};
export const PRIJSGROEP = ['gewelf', ['Uit de gewelven', 'From the vaults'], 'gp_trofee_tuin', Object.keys(PRIJSCAT).join(' ')];
/// Bazen die vriend zijn geworden en bij het kasteel kunnen komen wonen, voor het systeem van de bewoners. Alleen de lijst: glb = modelbestand, model = naam daarin, plek = [x, z] buiten het kasteel.
export const VRIENDEN = [
  { id: 'brok', kelder: 'ijs', naam: ['Brok', 'Brok'], wat: ['bewaakt nu zijn eigen lantaarn', 'now guards his own lantern'], glb: 'gewelfvolk', model: 'gvbrok', maat: .55, plek: [-26, 62], woont: ['bij het bospad', 'by the forest path'] },
  { id: 'zoemelien', kelder: 'tuin', naam: ['Koningin Zoemelien', 'Queen Hummeline'], wat: ['slaapt uit, en maakt daarna honing', 'sleeps in, then makes honey'], glb: 'gewelftuinvolk', model: 'tuzoem', maat: .5, plek: [24, 66], woont: ['tussen de bloemen', 'among the flowers'] },
  { id: 'baltus', kelder: 'zolder', naam: ['Baltus Slinger', 'Barnaby Pendulum'], wat: ['roept hoe laat het is, vaak op tijd', 'calls out the time, often on time'], glb: 'gewelfzoldervolk', model: 'kzbaltus', maat: .5, plek: [10, 44], woont: ['op het plein', 'on the square'] },
];
/// Welke bazen zijn al vriend? D = wat er van de gewelven bewaard is.
export const vrienden = (D) => VRIENDEN.filter((v) => (D?.kelders?.[v.kelder] || 0) > 0);
/// Hoeveel van de eigen stof, en komt de trofee erbij?
export const loon = (kelder, graad, eerste) => VAN[kelder] ? { stof: VAN[kelder].stof, n: [2, 3, 4, 6][graad] + (eerste ? 1 : 0), trofee: eerste ? VAN[kelder].trofee : null } : null;
