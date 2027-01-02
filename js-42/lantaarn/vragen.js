// De vragen van de Nachtwacht. [vraag nl, vraag en, goed, fout, fout, fout]; een antwoord is een tekst die in beide talen klopt, of 'nl|en'.
// De maat: leuke algemene weetjes, niet meteen te raden en ook niet voor professoren. Iedereen aan tafel weet er een paar die een ander niet weet.
const V = `Hoeveel lijnen heeft een notenbalk?;How many lines does a music staff have?;5;4;6;7
In welke stad speelt The Sound of Music?;In which city is The Sound of Music set?;Salzburg;Wenen|Vienna;München|Munich;Zürich|Zurich
In welke staat ligt de Grand Canyon?;In which state is the Grand Canyon?;Arizona;Nevada;Utah;Colorado
Welke keizer wilde van zijn paard een consul maken?;Which emperor wanted to make his horse a consul?;Caligula;Nero;Augustus;Hadrianus|Hadrian
Hoeveel harten heeft een octopus?;How many hearts does an octopus have?;3;1;2;8
Wat is het grootste orgaan van je lichaam?;What is the largest organ of your body?;De huid|The skin;De lever|The liver;De longen|The lungs;De hersenen|The brain
Welke planeet staat het dichtst bij de zon?;Which planet is closest to the sun?;Mercurius|Mercury;Venus;Mars;De aarde|Earth
Van welke groep is het liedje Waterloo?;Which group sang Waterloo?;ABBA;Bee Gees;Queen;Boney M.
Wie zong Thriller?;Who sang Thriller?;Michael Jackson;Prince;Stevie Wonder;Lionel Richie
Van welke band is Bohemian Rhapsody?;Which band made Bohemian Rhapsody?;Queen;Pink Floyd;The Who;Genesis
Wie zong Like a Virgin?;Who sang Like a Virgin?;Madonna;Cher;Cyndi Lauper;Whitney Houston
Van welke groep is Wannabe?;Which group sang Wannabe?;Spice Girls;Destiny's Child;All Saints;TLC
Van welke band is Smells Like Teen Spirit?;Which band made Smells Like Teen Spirit?;Nirvana;Pearl Jam;Metallica;Green Day
Wie zong Rolling in the Deep?;Who sang Rolling in the Deep?;Adele;Amy Winehouse;Duffy;Beyoncé
Wat is de hoofdstad van Australië?;What is the capital of Australia?;Canberra;Sydney;Melbourne;Perth
Wat is de hoofdstad van Canada?;What is the capital of Canada?;Ottawa;Toronto;Vancouver;Montreal
Wat is de hoofdstad van Turkije?;What is the capital of Turkey?;Ankara;Istanbul;Izmir;Antalya
Wat is de langste rivier van Europa?;What is the longest river in Europe?;De Wolga|The Volga;De Donau|The Danube;De Rijn|The Rhine;De Theems|The Thames
Wat is de hoogste berg van Afrika?;What is the highest mountain in Africa?;Kilimanjaro;Mount Kenya;Toubkal;Tafelberg|Table Mountain
In welk land ligt Machu Picchu?;In which country is Machu Picchu?;Peru;Mexico;Chili|Chile;Bolivia
In welk land ligt de rotsstad Petra?;In which country is the rock city of Petra?;Jordanië|Jordan;Egypte|Egypt;Marokko|Morocco;Griekenland|Greece
Wat is het kleinste land ter wereld?;What is the smallest country in the world?;Vaticaanstad|Vatican City;Monaco;San Marino;Malta
Welke oceaan is het grootst?;Which ocean is the largest?;De Stille|The Pacific;De Atlantische|The Atlantic;De Indische|The Indian;De Noordelijke|The Arctic
Wie schilderde De Nachtwacht?;Who painted The Night Watch?;Rembrandt;Vermeer;Frans Hals;Jan Steen
Wie schilderde De Sterrennacht?;Who painted The Starry Night?;Van Gogh;Monet;Gauguin;Cézanne
In welk museum hangt de Mona Lisa?;Which museum has the Mona Lisa?;Louvre;Prado;Uffizi;British Museum
Wie liep als eerste op de maan?;Who was the first to walk on the moon?;Neil Armstrong;Buzz Aldrin;Joeri Gagarin|Yuri Gagarin;John Glenn
In welk jaar viel de Berlijnse Muur?;In which year did the Berlin Wall fall?;1989;1979;1985;1991
In welk jaar zonk de Titanic?;In which year did the Titanic sink?;1912;1898;1905;1921
Welke vulkaan begroef Pompeï?;Which volcano buried Pompeii?;Vesuvius;Etna;Stromboli;Krakatau|Krakatoa
Wie trok met olifanten over de Alpen?;Who crossed the Alps with elephants?;Hannibal;Julius Caesar;Spartacus;Cleopatra
Wie was de Romeinse god van de zee?;Who was the Roman god of the sea?;Neptunus|Neptune;Mars;Jupiter;Bacchus
Hoe heet het paard met vleugels?;What is the winged horse called?;Pegasus;Cerberus;Griffioen|Griffin;Centaur
Op hoeveel heuvels is Rome gebouwd?;On how many hills was Rome built?;7;5;9;12
Welk gebouw liet keizer Vespasianus beginnen?;Which building did emperor Vespasian begin?;Colosseum;Pantheon;Circus Maximus;Trevifontein|Trevi Fountain
Welke vorstin regeerde 70 jaar over Groot-Brittannië?;Which queen reigned over Britain for 70 years?;Elizabeth II;Victoria;Elizabeth I;Anne
Welk metaal is vloeibaar bij kamertemperatuur?;Which metal is liquid at room temperature?;Kwik|Mercury;Tin;Lood|Lead;Zink|Zinc
Wat is het scheikundige teken voor goud?;What is the chemical symbol for gold?;Au;Go;Ag;Gd
Hoeveel botten heeft een volwassen mens?;How many bones does an adult have?;206;106;306;412
Hoe lang doet zonlicht erover naar de aarde?;How long does sunlight take to reach Earth?;8 minuten|8 minutes;1 seconde|1 second;1 uur|1 hour;1 dag|1 day
Welke planeet heeft een grote rode vlek?;Which planet has a great red spot?;Jupiter;Mars;Saturnus|Saturn;Neptunus|Neptune
Hoeveel snaren heeft een viool?;How many strings does a violin have?;4;3;5;6
Hoeveel toetsen heeft een gewone piano?;How many keys does a standard piano have?;88;72;96;100
Wie schreef De vier jaargetijden?;Who composed The Four Seasons?;Vivaldi;Bach;Mozart;Händel|Handel
Welke componist werd doof?;Which composer went deaf?;Beethoven;Mozart;Chopin;Vivaldi
Wat is het snelste landdier?;What is the fastest land animal?;Jachtluipaard|Cheetah;Leeuw|Lion;Struisvogel|Ostrich;Windhond|Greyhound
Welke vogel kan achteruit vliegen?;Which bird can fly backwards?;Kolibrie|Hummingbird;Zwaluw|Swallow;IJsvogel|Kingfisher;Specht|Woodpecker
Wat eet een reuzenpanda vooral?;What does a giant panda mostly eat?;Bamboe|Bamboo;Eucalyptus;Bananen|Bananas;Vis|Fish
Hoe heet een vrouwtjespaard?;What is a female horse called?;Merrie|Mare;Ooi|Ewe;Hinde|Doe;Zeug|Sow
Uit hoeveel delen bestaat de maag van een koe?;How many parts does a cow's stomach have?;4;2;3;7
Welke kleur heeft de tong van een giraffe?;What colour is a giraffe's tongue?;Blauwzwart|Blue-black;Roze|Pink;Geel|Yellow;Wit|White
Welk zoogdier legt eieren?;Which mammal lays eggs?;Vogelbekdier|Platypus;Kangoeroe|Kangaroo;Luiaard|Sloth;Stekelvarken|Porcupine
Hoeveel ogen heeft een bij?;How many eyes does a bee have?;5;2;4;8
Welk dier heeft vingerafdrukken zoals wij?;Which animal has fingerprints like ours?;Koala;Otter;Egel|Hedgehog;Wasbeer|Raccoon
Hoe heet de cowboy in Toy Story?;What is the cowboy in Toy Story called?;Woody;Buzz;Andy;Rex
Hoe heet de sneeuwpop in Frozen?;What is the snowman in Frozen called?;Olaf;Sven;Kristoff;Hans
Hoe heet de vader van Simba?;What is the name of Simba's father?;Mufasa;Scar;Rafiki;Pumbaa
In welke film wonen blauwe wezens op Pandora?;In which film do blue beings live on Pandora?;Avatar;Dune;Alien;Interstellar
Wie speelt Jack in Titanic?;Who plays Jack in Titanic?;Leonardo DiCaprio;Brad Pitt;Johnny Depp;Tom Cruise
Wie regisseerde Jurassic Park?;Who directed Jurassic Park?;Steven Spielberg;George Lucas;James Cameron;Ridley Scott
Wie brengt de ring naar Mordor?;Who takes the ring to Mordor?;Frodo;Gandalf;Legolas;Gimli
Welke kleur heeft het lichtzwaard van Yoda?;What colour is Yoda's lightsaber?;Groen|Green;Blauw|Blue;Rood|Red;Paars|Purple
Van wie is het glazen muiltje?;Who loses a glass slipper?;Assepoester|Cinderella;Doornroosje|Sleeping Beauty;Rapunzel;Belle
Hoeveel velden heeft een schaakbord?;How many squares are on a chessboard?;64;49;81;100
In welke sport heet nul punten love?;In which sport is a score of zero called love?;Tennis;Golf;Rugby;Hockey
Hoe lang is een marathon ongeveer?;How long is a marathon, roughly?;42 km;21 km;36 km;50 km
Hoeveel ringen staan er op de olympische vlag?;How many rings are on the Olympic flag?;5;4;6;7
Van welke vis komt echte kaviaar?;Which fish does real caviar come from?;Steur|Sturgeon;Zalm|Salmon;Tonijn|Tuna;Haring|Herring
Uit welk land komt feta?;Which country does feta come from?;Griekenland|Greece;Italië|Italy;Spanje|Spain;Frankrijk|France
Welke noot zit er in marsepein?;Which nut is in marzipan?;Amandel|Almond;Hazelnoot|Hazelnut;Walnoot|Walnut;Cashew
Wat is de duurste specerij?;What is the most expensive spice?;Saffraan|Saffron;Vanille|Vanilla;Kaneel|Cinnamon;Kardemom|Cardamom
Waar wordt tofu van gemaakt?;What is tofu made from?;Sojabonen|Soybeans;Rijst|Rice;Melk|Milk;Kikkererwten|Chickpeas
In welke stad staat de Burj Khalifa?;In which city is the Burj Khalifa?;Dubai;Abu Dhabi;Doha;Riyad|Riyadh
In welk jaar was de Eiffeltoren klaar?;In which year was the Eiffel Tower finished?;1889;1789;1910;1925
Welke taal spreken ze in Brazilië?;Which language do they speak in Brazil?;Portugees|Portuguese;Spaans|Spanish;Frans|French;Italiaans|Italian
Waarmee betaal je in Japan?;What do you pay with in Japan?;Yen;Yuan;Won;Baht
Welk land gaf Amerika het Vrijheidsbeeld?;Which country gave America the Statue of Liberty?;Frankrijk|France;Engeland|England;Spanje|Spain;Italië|Italy
Wie schreef Romeo en Julia?;Who wrote Romeo and Juliet?;Shakespeare;Dickens;Goethe;Molière
Wie woont op Baker Street 221B?;Who lives at 221B Baker Street?;Sherlock Holmes;Hercule Poirot;Miss Marple;James Bond
Wie schreef Alice in Wonderland?;Who wrote Alice in Wonderland?;Lewis Carroll;Roald Dahl;Charles Dickens;Mark Twain
Wie bedacht Pippi Langkous?;Who created Pippi Longstocking?;Astrid Lindgren;Roald Dahl;Tove Jansson;Hans Andersen
Hoe heet het schip van kapitein Haak?;What is Captain Hook's ship called?;Jolly Roger;Black Pearl;Nautilus;Titanic
Welke Beatle zat achter de drums?;Which Beatle played the drums?;Ringo Starr;John Lennon;Paul McCartney;George Harrison
Van welke band is Hotel California?;Which band made Hotel California?;Eagles;Fleetwood Mac;The Doors;Toto
Van welke band is het liedje Africa?;Which band made the song Africa?;Toto;Journey;Foreigner;Europe
Van welke band is The Final Countdown?;Which band made The Final Countdown?;Europe;Bon Jovi;Scorpions;Survivor
Wie zong I Will Always Love You in The Bodyguard?;Who sang I Will Always Love You in The Bodyguard?;Whitney Houston;Mariah Carey;Céline Dion;Tina Turner
Wie zong Purple Rain?;Who sang Purple Rain?;Prince;David Bowie;George Michael;Elton John
Van welk duo is Sweet Dreams?;Which duo made Sweet Dreams?;Eurythmics;Pet Shop Boys;Wham!;Roxette
Van welke band is Viva la Vida?;Which band made Viva la Vida?;Coldplay;U2;Muse;Keane
Op welk water blijf je vanzelf drijven?;On which water do you float by yourself?;Dode Zee|Dead Sea;Rode Zee|Red Sea;Zwarte Zee|Black Sea;Gele Zee|Yellow Sea
Wat is de grootste hete woestijn?;What is the largest hot desert?;Sahara;Gobi;Kalahari;Atacama
Wat is het diepste meer ter wereld?;What is the deepest lake in the world?;Baikalmeer|Lake Baikal;Loch Ness;Gardameer|Lake Garda;Victoriameer|Lake Victoria
Hoeveel poten heeft een kreeft, met de scharen?;How many legs does a lobster have, claws included?;10;6;8;12
Wat meet je met een barometer?;What do you measure with a barometer?;Luchtdruk|Air pressure;Wind;Regen|Rain;Hoogte van de zon|Height of the sun
Welke kleur krijg je van blauw en geel?;What colour do blue and yellow make?;Groen|Green;Oranje|Orange;Paars|Purple;Bruin|Brown`;
const twee = (q) => { const [a, b] = q.split('|'); return [a, b ?? a]; };
export const VRAGEN = V.split('\n').map((r) => { const d = r.split(';'); return { vraag: [d[0], d[1]], A: d.slice(2).map(twee) }; });
/// Welke vragen al langs zijn geweest (nummers). Het spel bewaart dit, zodat je pas na heel veel avonden iets dubbel krijgt.
export const GEHAD = { L: [] };
/// n vragen die je het langst niet had, elk met de antwoorden door elkaar: { vraag, A, goed }.
export function trekVragen(n, rnd) {
  let vrij = VRAGEN.map((_, i) => i).filter((i) => !GEHAD.L.includes(i)); if (vrij.length < n) { GEHAD.L = GEHAD.L.slice(-floor(VRAGEN.length / 3)); vrij = VRAGEN.map((_, i) => i).filter((i) => !GEHAD.L.includes(i)); }
  const uit = []; while (uit.length < n) { const i = vrij.splice(floor(rnd() * vrij.length), 1)[0], q = VRAGEN[i], orde = [0, 1, 2, 3]; for (let k = 3; k > 0; k--) { const j = floor(rnd() * (k + 1)); [orde[k], orde[j]] = [orde[j], orde[k]]; } uit.push({ nr: i, vraag: q.vraag, A: orde.map((k) => q.A[k]), goed: orde.indexOf(0) }); } return uit;
}
function floor(q) { return Math.floor(q); }
