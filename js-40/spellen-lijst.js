// Alle spellen achter de portalen. Het kasteel is het knooppunt; achter elk portaal zit een compleet spel met een eigen wereld, camera, menu en verhaal.
// naam, onder (titel en regel eronder), k = [donker, midden, licht] voor de sprong, vorm = vonk | blad | wolk, poort = welk portaal in de hal.
// mod = het spel op het grote scherm, pad = de knoppen op de telefoon (allebei pas geladen als je springt), klaar = mag het portaal erheen? Tot die tijd gaat het oude spel open.
export const SPEL = {
  gewelf: { naam: ['De Diepe Gewelven', 'The Deep Vaults'], onder: ['Onder het kasteel beweegt iets', 'Something moves below the castle'], k: ['#120b30', '#3f4fd0', '#a9e6ff'], vorm: 'vonk', poort: 'gewelf', klaar: true },
  mark: { naam: ['De Schaduwmark', 'The Shadowmarch'], bord: ['De Schaduwmark', 'The Shadowmarch'], onder: ['Voorbij de grens is niets veilig', 'Beyond the border nothing is safe'], k: ['#0d0908', '#7a2c18', '#ffb45e'], vorm: 'vonk', poort: 'gewelf', mod: './mark/spel.js', pad: './mark/pad.js', klaar: false },
  ren: { naam: ['De Kometenbeker', 'The Comet Cup'], onder: ['Lantaarns aan. Drie, twee, een...', 'Lanterns on. Three, two, one...'], k: ['#2a0a4a', '#e0489a', '#ffe27a'], vorm: 'vonk', poort: 'race', mod: './ren/spel.js', pad: './ren/pad.js', klaar: false },
  lantaarn: { naam: ['Lantaarnnacht', 'Lantern Night'], onder: ['Eén avond, duizend lichtjes', 'One evening, a thousand lights'], k: ['#14123c', '#ff8a3a', '#ffe9a0'], vorm: 'vonk', poort: 'feest', mod: './lantaarn/spel.js', pad: './lantaarn/pad.js', klaar: false },
  bistro: { naam: ['De Drakenbistro', 'The Dragon Diner'], onder: ['Koken op een vliegende draak', 'Cooking on a flying dragon'], k: ['#3a1410', '#ff7a3a', '#ffe9b0'], vorm: 'vonk', poort: 'wereld', mod: './bistro/spel.js', pad: './bistro/pad.js', klaar: true },
  zweef: { naam: ['De Zwevende Werelden', 'The Floating Worlds'], onder: ['Spring. Hoger. Nog hoger.', 'Jump. Higher. Even higher.'], k: ['#0f5fd8', '#38b6ff', '#fff3b0'], vorm: 'wolk', poort: 'toren', mod: './zweef/spel.js', pad: './zweef/pad.js', klaar: true },
  toverpad: { naam: ['Het Toverpad', 'The Spell Trail'], onder: ['Vijf reuzen slapen. Wie wekt ze?', 'Five giants are asleep. Who will wake them?'], k: ['#16305a', '#2fae8a', '#ffe9a0'], vorm: 'blad', poort: 'pad', mod: './pad2/spel.js', pad: './pad2/pad.js', klaar: false },
};
