// De zeldzame dingen van de reizende koopman. Ze staan niet in het gewone inrichtmenu: je hebt ze pas als je er een gekocht hebt, en dan liggen ze op zolder. Modellen: bron/marktraar.py.
import { POTEN } from './speelgoed-cat.js';
const Q = (nl, en, munt, maat, wat, wat2, meer) => ({ naam: [nl, en], prijs: {}, maat, munt, wat: [wat, wat2], verborgen: true, zeldzaam: true, ...meer });
export const RAARCAT = {
  maanlamp: Q('Slapende maan', 'Sleeping moon', 90, [.9, 2.1], 'Geeft licht. Snurkt niet, dat is de buurman', 'Gives light. The snoring is the neighbour', { licht: '#ffe08a' }),
  drakenei: Q('Drakenei', 'Dragon egg', 110, [.8, 1.6], 'Komt over driehonderd jaar uit. Kijkt nu al', 'Hatches in three hundred years. Already watching', { licht: '#b8ff7a' }),
  theepothuis: Q('Theepothuis', 'Teapot house', 120, [1.02, 2.3], 'Bewoners niet inbegrepen, thee wel', 'Residents not included, tea is'),
  goudgans: Q('Gouden gans', 'Golden goose', 140, [.62, 1.55], 'Legt gouden eieren. Eén keer. Ze liggen er al', 'Lays golden eggs. Once. There they are'),
  lampionboom: Q('Lampionboom', 'Lantern tree', 100, [.62, 2.6], 'Bloeit altijd, ook als niemand kijkt', 'Always in bloom, even when nobody looks', { licht: '#ffb0c8' }),
  zeeslang: Q('Zeeslang in de vloer', 'Sea serpent in the floor', 130, null, 'Woont nu bij jullie. Water niet nodig', 'Lives with you now. No water needed'),
  regenboogpoort: Q('Regenboogpoort', 'Rainbow gate', 120, null, 'Met een pot goud aan de linkerkant. Alleen kijken', 'With a pot of gold on the left. Just for looking'),
  butler: Q('Robotbutler', 'Robot butler', 130, [.5, 1.95], 'Houdt al twintig jaar dezelfde taart vast', 'Has been holding the same cake for twenty years'),
  nietsbeker: Q('Wereldbeker Niksen', 'World Cup of Doing Nothing', 80, [.52, 2], 'De winnaar slaapt er nog in', 'The winner is still asleep in it'),
  zweeftapijt: Q('Zwevend tapijt', 'Hovering carpet', 110, [2.7, 1.7, .6], 'Je kunt erop zitten. Sturen moet hij nog leren', 'You can sit on it. It is still learning to steer', { zit: [[-.55, .1, .46, 0], [.55, .1, .46, 0]] }),
  dino: Q('Vrolijke dino', 'Cheerful dinosaur', 140, [1.15, 3.3, 1.7], 'Honderd miljoen jaar oud en nog steeds jarig', 'A hundred million years old and still having birthdays'),
  reuzenkat: Q('Reuzenkat', 'Giant cat', 120, [2.5, 1.8, 1.02], 'Je mag erop zitten. Hij merkt het niet', 'You may sit on him. He will not notice', { zit: [[.05, -.1, .9, 0], [-.6, -.1, .84, 0]] }),
  wolkbed: Q('Wolkenbed', 'Cloud bed', 110, [2.5, 3, .7], 'Zo zacht dat je er morgen pas uitkomt', 'So soft you will get up tomorrow', { zit: [[-.42, .1, .74, 0, { lig: true }], [.42, .1, .74, 0, { lig: true }]] }),
  raket: Q('Raket met passagier', 'Rocket with passenger', 150, [.72, 3], 'De muis zegt dat hij bijna klaar is', 'The mouse says he is nearly ready', { licht: '#ff9a3a' }),
};
export const RAARZIT = Object.fromEntries(Object.entries(RAARCAT).filter(([, q]) => q.zit).map(([n, q]) => [n, q.zit]));
Object.assign(POTEN, { zeeslang: [[1.42, 0, .36, 2, 0], [.6, 0, .3, 1.15, 0], [-.4, 0, .3, 1.15, 0], [-.59, 0, .26, .9, 0], [-1.51, 0, .26, .9, 0], [-2.05, 0, .18, .7, 0]], regenboogpoort: [[-1.72, 0, .55, 1, 0], [1.72, 0, .55, 1, 0]] });
