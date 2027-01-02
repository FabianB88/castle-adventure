// Wat er in de marktstad te koop is: prijzen in munten, snoep met een gek effect, kleren, en de winkeliers met hun verhaal en grappen.
import { MEER } from './spullen-meer.js'; import { NOG } from './spullen-nog.js'; import { KAST3 } from './spullen-kast3.js'; import { SPOOR } from './spoor.js'; import { HAAR } from './spullen-haar.js';
// Alleen gegevens, geen tekenwerk: zo kan een toets alles nalopen zonder scherm.

/// Wat een grondstof waard is bij de opkoper, in munten. Zelf maken blijft altijd goedkoper dan kopen.
import { LANDWAARDE } from './landstof.js';
export const WAARDE = { hout: 1, steen: 1, bloem: 2, schelp: 2, kegel: 2, goudblad: 3, ster: 4, kristal: 5, ...LANDWAARDE };
const rond = (n) => n < 12 ? Math.max(3, Math.round(n)) : n < 60 ? Math.round(n / 5) * 5 : Math.round(n / 10) * 10;
/// De prijs in munten van iets dat je ook zelf kunt maken.
export const muntPrijs = (prijs) => rond(Object.entries(prijs || {}).reduce((a, [k, m]) => a + (WAARDE[k] || 1) * m, 0) * 1.25 + 2);

/// Elke dag een andere keus, voor iedereen dezelfde: de datum is het zaadje.
export const dagNr = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5);
export function dagKeus(L, n, zaad, dag = dagNr()) { let z = (dag * 7919 + zaad * 104729) % 2147483647 || 1; const r = () => (z = z * 16807 % 2147483647) / 2147483647, Q = [...L]; for (let i = 0; i < 4; i++) r(); for (let i = Q.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [Q[i], Q[j]] = [Q[j], Q[i]]; } return Q.slice(0, n); }

/// Snoep werkt meteen. maat = hoe groot je wordt, hup = springkracht, licht = zwaartekracht, vaart = snelheid, spoor = zes kleuren achter je aan; doe = iets geks om de paar tellen.
const BOOG = ['#ff4a5e', '#ff9a2a', '#ffd23c', '#4fc05a', '#3fa8ff', '#9a5bff'];
export const SNOEP = [
  { id: 'zweef', prijs: 6, duur: 30, licht: .3, kleur: '#bfe3ff', naam: ['Zweefkauwgom', 'Floaty Gum'], wat: ['Spring, en kom pas veel later weer neer', 'Jump, and come down much, much later'] },
  { id: 'krimp', prijs: 6, duur: 40, maat: .42, hup: 1.15, vaart: 1.25, kleur: '#4fc0ff', naam: ['Krimpdrop', 'Shrinking Liquorice'], wat: ['Zo klein als een kip, en net zo vlug', 'As small as a chicken, and just as quick'] },
  { id: 'reus', prijs: 8, duur: 40, maat: 1.75, hup: 1.25, kleur: '#ff9a2a', naam: ['Reuzenkaakje', "Giant's Biscuit"], wat: ['Eén hap en je kijkt over de kramen heen', 'One bite and you can see over the stalls'] },
  { id: 'kikker', prijs: 7, duur: 35, hup: 1.6, kleur: '#6fd04a', naam: ['Kikkerspekjes', 'Frog Marshmallows'], wat: ['Je benen worden er veel te sterk van', 'They make your legs far too strong'] },
  { id: 'raket', prijs: 7, duur: 30, vaart: 1.55, kleur: '#ff5a5a', naam: ['Raketreep', 'Rocket Bar'], wat: ['Rennen alsof je iets vergeten bent', 'Run as if you forgot something'] },
  { id: 'boog', prijs: 5, duur: 45, vaart: 1.15, spoor: BOOG, kleur: '#ff6fb0', naam: ['Regenbooglolly', 'Rainbow Lolly'], wat: ['Overal waar je loopt hangt een regenboog', 'Leaves a rainbow wherever you walk'] },
  { id: 'boer', prijs: 4, duur: 40, doe: 'boer', kleur: '#a8f0c8', naam: ['Boerbellen', 'Burp Bubbles'], wat: ['Je boert bellen. Pardon!', 'You burp bubbles. Pardon you!'] },
  { id: 'peper', prijs: 6, duur: 30, doe: 'vuur', vaart: 1.2, kleur: '#ff5a1f', naam: ['Drakenpepertje', 'Dragon Pepper'], wat: ['Heet! Er komt vuur uit je mond', 'Hot! Fire comes out of your mouth'] },
  { id: 'kip', prijs: 4, duur: 45, doe: 'tok', hup: 1.2, kleur: '#fff0c0', naam: ['Kakelkoekje', 'Cluck Cookie'], wat: ['Praten lukt even niet. Tokken wel', "You can't talk for a bit. You can cluck"] },
  { id: 'dans', prijs: 4, duur: 25, doe: 'dans', kleur: '#c98aff', naam: ['Dansdrop', 'Dancing Drops'], wat: ['Je voeten doen niet meer wat jij zegt', 'Your feet stop listening to you'] },
];
/// In de herberg: warm, en je krijgt er een klein beetje geluk bij.
export const DRANKEN = [
  { id: 'choco', prijs: 3, duur: 60, vaart: 1.15, kleur: '#8a4a24', naam: ['Warme chocolademelk', 'Hot Chocolate'], wat: ['Van je tenen tot je oren warm', 'Warm from your toes to your ears'] },
  { id: 'gember', prijs: 3, duur: 45, hup: 1.25, kleur: '#ffb03a', naam: ['Prikgember', 'Fizzy Ginger'], wat: ['Zoveel prik dat je ervan opspringt', 'So fizzy it makes you hop'] },
  { id: 'maan', prijs: 5, duur: 45, licht: .55, kleur: '#c9b0ff', naam: ['Maanmelk', 'Moon Milk'], wat: ['Je voelt je de hele avond wat lichter', 'You feel a little lighter all evening'] },
  { id: 'soep', prijs: 4, duur: 60, maat: 1.2, kleur: '#ffd23c', naam: ['Zeehondensoep (zonder zeehond)', 'Seal Soup (no seals in it)'], wat: ['Daar word je groot van. Een beetje', 'It makes you grow. A little'] },
];

/// Kleren die je alleen hier vindt. Wat je met een niveau verdient staat er niet bij. seizoen = alleen in december en januari.
export const KLEED = [
  ['hoed', 'hoofd', 25, 'Hoge hoed', 'Top hat'], ['piraat', 'hoofd', 35, 'Piratenhoed', 'Pirate hat'], ['viking', 'hoofd', 35, 'Vikinghelm', 'Viking helmet'], ['aureool', 'hoofd', 60, 'Aureool', 'Halo'], ['sterrenkring', 'hoofd', 70, 'Sterrenkring', 'Ring of stars'],
  ['sterbril', 'gezicht', 20, 'Sterrenbril', 'Star glasses'], ['monocle', 'gezicht', 25, 'Monocle', 'Monocle'], ['baard', 'gezicht', 20, 'Lange baard', 'Long beard'], ['ooglap', 'gezicht', 15, 'Ooglapje', 'Eye patch'],
  ['amulet', 'hals', 40, 'Amulet', 'Amulet'], ['bel', 'hals', 15, 'Koeienbel', 'Cowbell'], ['medaille', 'hals', 30, 'Medaille', 'Medal'], ['ketting', 'hals', 25, 'Ketting', 'Necklace'],
  ['staf', 'hand', 50, 'Toverstaf', 'Wizard staff'], ['koek', 'hand', 10, 'Reuzenkoek', 'Giant cookie'],
  ['bezem', 'rug', 45, 'Bezem', 'Broomstick'], ['cape', 'rug', 45, 'Sterrencape', 'Star cape'], ['vleugels', 'rug', 80, 'Elfenvleugels', 'Fairy wings'], ['raket', 'rug', 90, 'Raketrugzak', 'Rocket pack'], ['drakenvleugel', 'rug', 120, 'Drakenvleugels', 'Dragon wings'],
  ['jas', 'lijf', 60, 'Rode mantel', 'Red coat'], ['beurs', 'lijf', 20, 'Buidel', 'Pouch'],
  ['laars', 'voeten', 40, 'Gouden laarzen', 'Golden boots'], ['sloffen', 'voeten', 15, 'Sloffen', 'Slippers'], ['schaatsen', 'voeten', 30, 'Schaatsen', 'Ice skates'],
  ['muts', 'hoofd', 15, 'Wintermuts', 'Winter hat', 1], ['gewei', 'hoofd', 20, 'Gewei', 'Antlers', 1], ['neus', 'gezicht', 10, 'Rode neus', 'Red nose', 1], ['lampjes', 'lijf', 25, 'Lampjes', 'Fairy lights', 1], ['slinger', 'hals', 15, 'Slinger', 'Tinsel', 1], ['zuurstok', 'hand', 10, 'Zuurstok', 'Candy cane', 1],
  ...MEER, ...NOG, ...KAST3, ...HAAR, ...SPOOR,
].map(([id, plek, prijs, nl, en, seizoen]) => ({ id, plek, prijs, naam: [nl, en], seizoen: !!seizoen }));
export const isWinter = (d = new Date()) => d.getMonth() === 11 || d.getMonth() === 0;

/// Welke dingen uit de grote lijst een winkel verkoopt. De rest van de lijst hoort bij de meubelwinkel.
const SPEEL = 'schietschijf slingerschijf ballonschijf scorebord katapult hooiberg springkussen draaimolen klimkoepel wip zandbak hobbelpaard treintafel poppenkast schommelbank speelkist'.split(' ');
const ZEE = 'hangmat hangstoel schelpstoel strandstoel vat koraal0 koraal1 koraal2 tent lantaarn vuurschaal wegwijzer waterput vlaglijn aquarium'.split(' ');
const HUIS = 'huisje stenenhuis hooghuis prieel torenhuis stal paalhut verandahuis uitkijk landhuis'.split(' ');
export function waarHoort(n, q) { if (!q?.prijs || q.verborgen || !q.naam?.[1]) return ''; /* wat je in een gewelf verdient, is niet te koop */ if (Object.keys(q.prijs).some((k) => !WAARDE[k])) return ''; if (HUIS.includes(n) || n.startsWith('in_')) return 'loods'; if (q?.bouw || /^[hs](vloer|muur|raam|deur|half|gevel|dak|trap|paal|hek)$|^spad$/.test(n)) return ''; return SPEEL.includes(n) ? 'speel' : ZEE.includes(n) ? 'haak' : 'meubel'; }

/// Gereedschap: hier al klaar te koop, thuis kun je het ook zelf maken. En dieren om op te rijden, al tam.
export const TUIG = [
  { id: 'cape', prijs: 30, naam: ['Zweefcape', 'Glide cape'], wat: ['Houd springen vast in de lucht en je zweeft', 'Hold jump in the air and you glide'] },
  { id: 'kabel', prijs: 20, naam: ['Kabelbaan', 'Zip line'], wat: ['Hangt thuis meteen klaar: van de galerij zo naar buiten', 'Ready at home straight away: from the gallery right outside'] },
  { id: 'klimhand', prijs: 40, naam: ['Klimhandschoenen', 'Climbing gloves'], wat: ['Iedereen kan klimmen, maar hiermee ga je een derde sneller', 'Everyone can climb, but these make you a third faster'] },
  { id: 'krijt', prijs: 25, naam: ['Krijtzakje', 'Chalk bag'], wat: ['Droge handen: je houdt het anderhalf keer zo lang vol tegen een muur', 'Dry hands: you last half as long again on a wall'] },
  { id: 'renschoen', prijs: 45, naam: ['Hardloopschoenen', 'Running shoes'], wat: ['Je rent anderhalf keer zo lang voordat je buiten adem bent', 'You run half as long again before you’re out of breath'] },
  { id: 'veldfles', prijs: 35, naam: ['Veldfles', 'Water flask'], wat: ['Je bent bijna twee keer zo snel weer op adem', 'You catch your breath almost twice as fast'] },
  { id: 'slee', prijs: 30, naam: ['Houten slee', 'Wooden sleigh'], wat: ['Ga op de sneeuw staan en druk op Slee: overal waar sneeuw ligt', 'Stand on the snow and press Sleigh: anywhere there is snow'] },
  { id: 'sleesnel', prijs: 75, naam: ['Snelle slee', 'Fast sleigh'], wat: ['Gladde ijzers: bergaf haalt niemand je in', 'Slick runners: nobody catches you downhill'] },
];
export const DIER = [
  { id: 'schaap', prijs: 120, namen: ['Wolk', 'Krul', 'Truitje', 'Mokka'], naam: ['Rijschaap', 'Riding sheep'], wat: ['Tam, zacht en een beetje traag van begrip', 'Tame, soft and a little slow on the uptake'] },
  { id: 'hert', prijs: 220, namen: ['Bliksem', 'Varen', 'Koper', 'Mist'], naam: ['Rijhert', 'Riding deer'], wat: ['Tam en razendsnel. Spring op zijn rug', 'Tame and very fast. Jump on its back'] },
];

/// De winkeliers: wie het is, wat hij of zij vertelt, en grappen. Elke grap is vraag en antwoord in één adem.
export const WINKELIER = {
  meubel: { wie: 'beer', hoed: 'h_pet', kleur: '#c8743a', naam: ['Hobbe Kromhout', 'Wonky Walt'], welkom: ['Ga zitten! Nee, niet op die, die is van gisteren.', 'Have a seat! No, not that one, that one is from yesterday.'],
    verhaal: ['Mijn opa zaagde één stoelpoot te kort. Toen de andere drie ook. Zo is de voetenbank uitgevonden.', 'My grandpa sawed one chair leg too short. Then the other three. That is how the footstool was invented.'],
    grap: [['Waarom is een kast nooit eenzaam? Hij heeft altijd planken om op terug te vallen!', 'Why did the cupboard win every argument? It had a lot on its shelves!'], ['Deze tafel heeft vier poten en komt toch nooit ergens.', 'This table has four legs and still never gets anywhere.']] },
  loods: { wie: 'dwerg', hoed: 'h_pet', kleur: '#e0a02a', naam: ['Berta Balk', 'Beatrix Beam'], welkom: ['Huis nodig? Ik heb er nog een paar liggen.', 'Need a house? I have a few lying around.'],
    verhaal: ['Ik bouwde de klokkentoren. Hij staat scheef omdat ik die dag de hik had.', 'I built the clock tower. It leans because I had the hiccups that day.'],
    grap: [['Ik wilde een grap over een dak vertellen, maar die gaat vast boven je pet.', 'I had a joke about a roof, but it would go over your head.'], ['Mijn trappen zijn eerlijk: ze hebben altijd een hoger doel.', "Never trust stairs. They're always up to something."]] },
  speel: { wie: 'konijn', hoed: 'h_bloem', kleur: '#ff6fb0', naam: ['Pippa Stuiter', 'Pippa Bounce'], welkom: ['Alles mag je aanraken! Behalve de taart. Die is van mij.', 'You may touch everything! Except the cake. That is mine.'],
    verhaal: ['Ik test elk stuk speelgoed zelf. Daarom ga ik nooit op tijd naar bed.', 'I test every toy myself. That is why I never get to bed on time.'],
    grap: [['Wat zei de katapult tegen de kegel? Ik zie je zo vliegen!', 'What did the catapult say to the pine cone? You are going places!'], ['De wip en ik hebben ruzie gehad. Het gaat op en neer.', 'The seesaw and I had a fight. We have our ups and downs.']] },
  kleren: { wie: 'giraf', hoed: 'h_hoog', kleur: '#8a5bd8', naam: ['Madame Langhals', 'Madame Longneck'], welkom: ['Schat! Wie heeft jou zó de deur uit laten gaan?', 'Darling! Who let you leave the house like that?'],
    verhaal: ['Ik breide ooit een sjaal voor mezelf. Dat duurde vier winters.', 'I once knitted a scarf for myself. It took four winters.'],
    grap: [['Een hoed en een das gingen op reis. De hoed zei: blijf jij maar hangen, ik ga vast een hoofd vooruit.', 'A hat said to a tie: you hang around, I will go on a head.'], ['Deze laarzen zijn zo goed, ze lopen vanzelf de deur uit.', 'These boots are so good they walk out of the shop by themselves.']] },
  behang: { wie: 'kikker', hoed: 'h_strik', kleur: '#3fb86a', naam: ['Klodder', 'Splotch'], welkom: ['Pas op, nat! O nee, dat ben ik zelf.', 'Careful, wet paint! Oh no, that is just me.'],
    verhaal: ['Ik was een groene kikker. Nu ben ik een groene kikker met stippen. Eén ongelukje.', 'I used to be a green frog. Now I am a green frog with dots. Just the one accident.'],
    grap: [['Behangen is makkelijk. Je moet er alleen niet aan blijven plakken.', 'Wallpapering is easy. The trick is not to get stuck on it.'], ['Ik zag de muur, de muur zag mij. We werden allebei wit.', 'I stared at the wall, the wall stared at me. We both went white.']] },
  zoet: { wie: 'varken', hoed: 'h_kok', kleur: '#ff8fb8', naam: ['Suzy Suiker', 'Suzy Sugar'], welkom: ['Proeven mag! Terugspugen niet.', 'Tasting is allowed! Spitting it out is not.'],
    verhaal: ['Mijn zweefkauwgom was een foutje. Mijn neef hangt nog ergens boven zee.', 'My floaty gum was a mistake. My cousin is still somewhere above the sea.'],
    grap: [['Ik ben op dieet: ik eet alleen nog wat in mijn winkel ligt.', 'I am on a diet: I only eat what is in my shop.'], ['Wat is zoet en zwaait? Een lolly die afscheid neemt!', 'What do you call a sweet that sings? A wrapper!']] },
  herberg: { wie: 'olifant', hoed: 'h_kok', kleur: '#5a9ad8', naam: ['Oom Slurf', 'Uncle Trunk'], welkom: ['Sst, de zeehond slaapt. Wat wil je drinken?', 'Shh, the seal is asleep. What will you have?'],
    verhaal: ['Die zeehond kwam binnen voor één kopje thee. Dat was elf jaar geleden.', 'That seal came in for one cup of tea. That was eleven years ago.'],
    grap: [['Ik vergeet nooit een bestelling. Wat zei je ook alweer?', 'I never forget an order. What was it you said again?'], ['Bij ons is de soep zo warm dat de lepel een jas uittrekt.', 'Our soup is so hot that the spoon takes its coat off.']] },
  haak: { wie: 'schildpad', hoed: 'h_piraat', kleur: '#2f8f9a', naam: ['Kapitein Knoop', 'Captain Knot'], welkom: ['Ahoi. Haast? Dan ben je hier verkeerd.', 'Ahoy. In a hurry? Then you are in the wrong shop.'],
    verhaal: ['Ik heb de hele wereld rond gezeild. Ik ben gisteren teruggekomen. Vertrokken als jongen.', 'I sailed around the whole world. I got back yesterday. I left as a boy.'],
    grap: [['Een touw komt een herberg binnen. "Ben jij een touw?" "Nee, ik ben een knoop!"', 'A rope walks into an inn. "Are you a rope?" "No, I am a frayed knot!"'], ['Van klimmen word je moe. Van vallen veel sneller.', 'Climbing makes you tired. Falling is much quicker.']] },
  oma: { wie: 'schildpad', hoed: 'h_bloem', kleur: '#b06cff', naam: ['Oma Linde', 'Granny Linden'], welkom: ['Dag kind! Wat ben je gegroeid. Of ik ben gekrompen.', 'Hello dear! How you have grown. Or I have shrunk.'],
    verhaal: ['Vroeger was dit hele plein weiland. Met één koe. Die was de burgemeester.', 'This whole square used to be a meadow. With one cow. She was the mayor.'],
    grap: [['Ik breide een trui voor de vuurtoren. Hij zit iets te strak.', 'I knitted a jumper for the lighthouse. It is a bit tight.'], ['Mijn koekjes zijn beroemd. Ze houden de schuur al jaren overeind.', 'My biscuits are famous. They have been holding up the shed for years.']] },
  koopman: { wie: 'kat', hoed: 'h_hoog', kleur: '#7a3fd8', naam: ['Baron Mauw', 'Baron Meow'], welkom: ['Kom dichterbij! Niet zó dichtbij.', 'Come closer! Not THAT close.'],
    verhaal: ['Ik heb de hele wereld gezien. Van buiten. Ze lieten me nergens binnen.', 'I have seen the whole world. From outside. Nobody let me in.'],
    grap: [['Mijn paard is met pensioen. Nu duw ik.', 'My horse retired. Now I push.'], ['Alles is uniek. Behalve de prijs, die is bij iedereen te hoog.', 'Everything is unique. Except the price, that is too high for everyone.']] },
  ruil: { wie: 'egel', hoed: 'h_stro', kleur: '#ffb52e', naam: ['Stekel de opkoper', 'Spike the swapper'], welkom: ['Hout? Stenen? Schelpen? Ik neem alles mee!', 'Wood? Stones? Shells? I will take the lot!'],
    verhaal: ['Ooit ruilde ik een steen voor een schip. Het schip zonk. De steen heb ik nog.', 'I once swapped a stone for a ship. The ship sank. I still have the stone.'],
    grap: [['Tijd is geld, zeggen ze. Dus ik heb mijn klok verkocht.', 'Time is money, they say. So I sold my clock.'], ['Ik geef nooit te veel. Dat heb ik van mijn moeder, die gaf ook nooit iets.', 'I never pay too much. I get that from my mother. It was free.']] },
  stal: { wie: 'schaap', hoed: 'h_stro', kleur: '#7ab04a', naam: ['Wolletje', 'Woolly'], welkom: ['Welkom! Nee, op mij kun je niet rijden.', 'Welcome! No, you cannot ride me.'],
    verhaal: ['Vroeger reed iedereen op mij. Nu heb ik personeel.', 'Everyone used to ride me. Now I have staff.'],
    grap: [['Ik telde gisteravond schaapjes om in slaap te vallen. Het was gewoon een familiefeest.', 'What do you call a sheep that never stops? A baaa-d idea!'], ['Mijn dieren bijten niet. Ze proeven alleen even.', 'My animals do not bite. They only have a little taste.']] },
};
