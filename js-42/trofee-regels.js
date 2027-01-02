// De trofeeënkamer, de regels: per spel één trofee met drie sterren. Zonder beeld, dus te toetsen met node proef/uit/_droog.mjs toets-trofee.mjs.
// Een spel meldt zelf wat je haalde: H.trofee(s, id, n) met n = 1, 2 of 3. Minder dan je al had verandert niets.
/// De acht zuilen. spel = het nummer in js/spellen-lijst.js (is dat nog dicht, dan zegt het bordje dat), hoe = wat je per ster moet doen.
export const TROFEE = [
  { id: 'ren', spel: 'ren', model: 'tr_ren', kleur: '#ff6fae', naam: ['Kometenwiel', 'Comet Wheel'], van: ['De Kometenbeker', 'The Comet Cup'], hoe: [['Word derde in een hele beker.', 'Come third in a whole cup.'], ['Word tweede in een hele beker.', 'Come second in a whole cup.'], ['Win een hele beker.', 'Win a whole cup.']] },
  { id: 'lantaarn', spel: 'lantaarn', model: 'tr_lantaarn', kleur: '#ff8a3a', naam: ['Scheve Lantaarntoren', 'Leaning Lantern Tower'], van: ['Lantaarnnacht', 'Lantern Night'], hoe: [['Speel een hele avond uit.', 'Play a whole evening to the end.'], ['Win een avond.', 'Win an evening.'], ['Win de allerlangste avond.', 'Win the very longest evening.']] },
  { id: 'bistro', spel: 'bistro', model: 'tr_bistro', kleur: '#3fbf6a', naam: ['Draak in de Pan', 'Dragon in a Pan'], van: ['De Drakenbistro', 'The Dragon Diner'], hoe: [['Haal een ster in één keuken.', 'Earn a star in one kitchen.'], ['Haal in een hele streek overal een ster.', 'Earn a star in every kitchen of one region.'], ['Haal in een hele streek overal drie sterren.', 'Earn three stars in every kitchen of one region.']] },
  { id: 'zweef', spel: 'zweef', model: 'tr_zweef', kleur: '#38b6ff', naam: ['Eiland op een Wolk', 'Island on a Cloud'], van: ['De Zwevende Werelden', 'The Floating Worlds'], hoe: [['Speel een hele wereld uit.', 'Finish a whole world.'], ['Speel drie werelden uit.', 'Finish three worlds.'], ['Vind alles wat in drie werelden verstopt is.', 'Find everything hidden in three worlds.']] },
  { id: 'toverpad', spel: 'toverpad', model: 'tr_toverpad', kleur: '#2fae8a', naam: ['Slapende Reus', 'Sleeping Giant'], van: ['Het Toverpad', 'The Spell Trail'], hoe: [['Wek de eerste reus.', 'Wake the first giant.'], ['Wek twee reuzen.', 'Wake two giants.'], ['Wek drie reuzen.', 'Wake three giants.']] },
  { id: 'mark', spel: 'mark', model: 'tr_mark', kleur: '#ff9a3a', naam: ['Gloeiend Zwaard', 'Ember Sword'], van: ['De Schaduwmark', 'The Shadowmarch'], hoe: [['Versla de eerste heerser.', 'Defeat the first ruler.'], ['Versla drie heersers.', 'Defeat three rulers.'], ['Versla de koning.', 'Defeat the king.']] },
  { id: 'gewelf', spel: 'gewelf', model: 'tr_gewelf', kleur: '#5fb8ff', naam: ['Kist uit de Diepte', 'Chest from the Deep'], van: ['De Diepe Gewelven', 'The Deep Vaults'], hoe: [['Red één kelder.', 'Save one vault.'], ['Red twee kelders.', 'Save two vaults.'], ['Red alle drie de kelders.', 'Save all three vaults.']] },
  { id: 'loper', spel: null, model: 'tr_loper', kleur: '#d83a8a', naam: ['Gouden Hanger', 'Golden Hanger'], van: ['De show in de garderobe', 'The show in the wardrobe'], hoe: [['Haal 18 punten bij de jury.', 'Score 18 points with the jury.'], ['Haal 23 punten bij de jury.', 'Score 23 points with the jury.'], ['Haal 27 punten bij de jury.', 'Score 27 points with the jury.']] },
];
export const GROOT = { id: 'kasteel', model: 'tr_kasteel', kleur: '#ffd257', naam: ['De Kasteelbeker', 'The Castle Cup'] };
export const vanId = (id) => TROFEE.find((q) => q.id === id) || null;
/// Hoeveel sterren horen bij deze uitslag?
export const sterren = {
  ren: (plek, banen) => banen >= 4 && plek >= 1 && plek <= 3 ? 4 - plek : 0,
  lantaarn: (gewonnen, lengte) => gewonnen ? (lengte === 'lang' ? 3 : 2) : 1,
  loper: (som) => som >= 27 ? 3 : som >= 23 ? 2 : som >= 18 ? 1 : 0,
  gewelf: (kelders) => Math.min(3, Object.values(kelders || {}).filter((n) => n > 0).length),
};
/// Staat de grote beker er al? Alle acht met minstens één ster.
export const compleet = (D) => TROFEE.every((q) => (D[q.id]?.n || 0) > 0);
export const totaal = (D) => TROFEE.reduce((a, q) => a + (D[q.id]?.n || 0), 0);
/// Schrijft een prestatie in D. Geeft null als er niets beters is, anders { id, n, oud, eerste, groot }: eerste = de trofee is nieuw, groot = de Kasteelbeker ook.
export const noteer = (D, id, n, wie) => {
  const q = vanId(id); n = Math.floor(Number(n)); if (!q || !(n >= 1)) return null; n = Math.min(3, n); const had = compleet(D), e = D[id], oud = e?.n || 0; if (n <= oud) { if (n === oud && wie && !e.wie.includes(wie)) { e.wie.push(wie); return { id, n, oud, eerste: false, groot: false, erbij: true }; } return null; }
  D[id] = { n, wie: wie ? [wie] : [] }; const groot = !had && compleet(D); if (groot) D.kasteel = { n: 1, wie: wie ? [wie] : [] }; return { id, n, oud, eerste: oud === 0, groot };
};
const rij = (L, en) => L.length < 2 ? L[0] || '' : L.slice(0, -1).join(', ') + (en ? ' and ' : ' en ') + L[L.length - 1];
/// Wat er op het bordje staat: eerst wat er is (en van wie), daarna wat er nog te halen valt. open = mag je dat spel al spelen?
export const bordje = (D, id, open) => {
  if (id === 'kasteel') return D.kasteel || compleet(D) ? [['De Kasteelbeker. Alle acht spellen, één familie.', 'The Castle Cup. All eight games, one family.'], [`${totaal(D)} van 24 sterren.`, `${totaal(D)} of 24 stars.`]] : [['Hier komt de Kasteelbeker, als alle acht zuilen gevuld zijn.', 'The Castle Cup goes here once all eight plinths are filled.'], [`Nu ${TROFEE.filter((q) => D[q.id]?.n).length} van de acht.`, `${TROFEE.filter((q) => D[q.id]?.n).length} of eight so far.`]];
  const q = vanId(id), e = D[id]; if (!e?.n) return open ? [[`Nog leeg. ${q.van[0]}: ${q.hoe[0][0].charAt(0).toLowerCase() + q.hoe[0][0].slice(1)}`, `Still empty. ${q.van[1]}: ${q.hoe[0][1].charAt(0).toLowerCase() + q.hoe[0][1].slice(1)}`]] : [['Gereserveerd. De poort naar dit spel is nog dicht.', 'Reserved. The gate to this game is still closed.']];
  const L = [[`${q.naam[0]}. ${e.wie.length ? `Gewonnen door ${rij(e.wie)}.` : 'Van de hele familie.'}`, `${q.naam[1]}. ${e.wie.length ? `Won by ${rij(e.wie, 1)}.` : 'From the whole family.'}`]]; if (e.n < 3) L.push([`Volgende ster: ${q.hoe[e.n][0].charAt(0).toLowerCase() + q.hoe[e.n][0].slice(1)}`, `Next star: ${q.hoe[e.n][1].charAt(0).toLowerCase() + q.hoe[e.n][1].slice(1)}`]); else L.push(['Alle drie de sterren. Hoger kan niet.', 'All three stars. It does not get any higher.']); return L;
};
/// Dezelfde trofee, klein, om zelf ergens neer te zetten. Ze liggen op zolder zodra je ze verdiend hebt en staan dus niet als iets te koop in het menu.
export const TROFEECAT = Object.fromEntries([...TROFEE, GROOT].map((q) => [q.model, { naam: q.naam, prijs: {}, maat: [q === GROOT ? .6 : .42, q === GROOT ? 2.3 : 1.15], klein: q === GROOT ? 0 : 1, verborgen: true, zeldzaam: true, munt: 0, ...(q === GROOT ? { licht: '#ffe27a' } : {}) }]));
