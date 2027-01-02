// Meubels van wat je op het eiland verzamelt: per land vier. Elke stof uit js/landstof.js is voor minstens twee dingen nodig. Modellen: bron/landbuit.py.
const Q = (nl, en, prijs, maat, meer) => ({ naam: [nl, en], prijs, maat, ...meer });
export const LANDCAT = {
  ijsbank: Q('IJsbank met kussen', 'Ice bench with cushion', { ijssteen: 6, sneeuwhout: 3 }, [2.1, .95, .56], { zit: [[-.43, -.02, .1, 0], [.43, -.02, .1, 0]] }),
  ijslantaarn: Q('IJslantaarn', 'Ice lantern', { ijssteen: 4, ijsbloem: 2 }, [.32, 2.5], { licht: '#bfe8ff' }),
  sneeuwbolgroot: Q('Reuzensneeuwbol', 'Giant snow globe', { ijsbloem: 5, sneeuwhout: 3, poolster: 1 }, [.68, 1.75]),
  poolsterlamp: Q('Poolsterlamp', 'Pole star lamp', { poolster: 1, sneeuwhout: 4 }, [.42, 2.3], { licht: '#fff0a8' }),
  esdoornstoel: Q('Schommelstoel van esdoorn', 'Maple rocking chair', { esdoorn: 6, heide: 3 }, [.95, 1.1, .6], { zit: [[0, -.04, .14, 0, { wieg: .1 }]] }),
  barnsteenlamp: Q('Barnsteenlamp', 'Amber lamp', { barnsteen: 5, goudeikel: 1 }, [.34, 1.7], { licht: '#ffb040' }),
  eikelkast: Q('Eikelkast', 'Acorn cabinet', { goudeikel: 1, esdoorn: 6, barnsteen: 2 }, [.82, 2.35]),
  heidebak: Q('Bak met heide', 'Planter of heather', { heide: 6, esdoorn: 2 }, [1.7, .6, .5]),
  drijfhoutbank: Q('Bank van drijfhout', 'Driftwood sofa', { drijfhout: 7, hibiscus: 3 }, [2.1, .95, .56], { zit: [[-.45, -.03, .12, 0], [.45, -.03, .12, 0]] }),
  koraallamp: Q('Koraallamp', 'Coral lamp', { koraal: 6, schelp: 3 }, [.4, 1.8], { licht: '#ffd0b0' }),
  parelbed: Q('Schelpenbed', 'Shell bed', { parel: 2, hibiscus: 4, schelp: 8 }, [2.4, 2.4, .6], { zit: [[-.42, .1, .66, 0, { lig: true }], [.42, .1, .66, 0, { lig: true }]] }),
  schelpfontein: Q('Schelpenfontein', 'Shell fountain', { koraal: 4, parel: 1, drijfhout: 3, schelp: 6 }, [1.12, 1.3]),
  hangbank: Q('Hangbank', 'Swing seat', { zandsteen: 6, klokbloem: 3 }, [2.3, 2.15, .6], { zit: [[-.40, -.02, .12, 0], [.40, -.02, .12, 0]] }),
  klimwand: Q('Klimwand', 'Climbing wall', { zandsteen: 9, edelweiss: 1 }, [2.56, .5, 3.5]),
  regenbooglamp: Q('Regenbooglamp', 'Rainbow lamp', { regenboogsteen: 1, zandsteen: 3 }, [1.85, 1.25], { licht: '#ffe0f4' }),
  klokjesbak: Q('Bak met klokjesbloemen', 'Box of bellflowers', { zandsteen: 4, klokbloem: 5 }, [1.3, 1.0, .55]),
  duikerbeeld: Q('Papegaaiduiker van steen', 'Stone puffin', { zandsteen: 6, veer: 1 }, [.54, 2.05]),
  wolkenbank: Q('Wolkenbank', 'Cloud sofa', { wolkenwol: 3, regenboogsteen: 1 }, [2.5, 1.0, .58], { zit: [[-.44, -.04, .12, 0], [.44, -.04, .12, 0]] }),
  lavadruppel: Q('Vulkaanlamp', 'Volcano lamp', { obsidiaan: 4, vuurlelie: 3 }, [.3, 1.7], { licht: '#ff9a4a' }),
  basaltvuur: Q('Basaltvuur', 'Basalt fire', { obsidiaan: 6, vlamhout: 5 }, [.68, 1.3], { licht: '#ffa040' }),
  vulkaanbank: Q('Vulkaanbank', 'Volcano sofa', { vlamhout: 7, vuurlelie: 4 }, [2.1, .95, .56], { zit: [[-.44, -.03, .12, 0], [.44, -.03, .12, 0]] }),
  salamanderspiegel: Q('Salamanderspiegel', 'Salamander mirror', { vuuropaal: 1, obsidiaan: 4, vlamhout: 3 }, [.95, .5, 1.95]) };
export const LANDZIT = Object.fromEntries(Object.entries(LANDCAT).filter(([, q]) => q.zit).map(([n, q]) => [n, q.zit]));
export const LANDGROEP = ['landen', ['Van het eiland', 'From the island'], 'parelbed', Object.keys(LANDCAT).join(' ')];
/// Losse delen die draaien: [deel, tempo].
export const LANDDRAAI = { sneeuwbolgroot: ['sneeuwbolgroot__vlok', .5], poolsterlamp: ['poolsterlamp__ster', .7], schelpfontein: ['schelpfontein__water', .35], lavadruppel: ['lavadruppel__bol', .4] };
/// Kleren die je bij het vuur of de ketel van een land maakt. plek = waar je ze draagt; gratis = een beloning in plaats van te maken.
const K = (id, land, plek, nl, en, kost, wnl, wen, meer) => ({ id, land, plek, naam: [nl, en], kost, wat: [wnl, wen], ...meer });
export const LANDKLEED = [
  K('ijskroon', 'sneeuw', 'hoofd', 'IJskroon', 'Ice crown', { ijssteen: 6, ijsbloem: 3 }, 'Smelt nooit, zegt de pinguïn', 'Never melts, says the penguin'),
  K('poolstaf', 'sneeuw', 'hand', 'Poolsterstaf', 'Pole star staff', { poolster: 1, sneeuwhout: 3, ijssteen: 2 }, 'De ster geeft ’s nachts licht', 'The star glows at night'),
  K('eikelhoed', 'herfst', 'hoofd', 'Eikelhoed', 'Acorn hat', { goudeikel: 1, esdoorn: 3 }, 'Eekhoorns groeten je voortaan', 'Squirrels greet you from now on'),
  K('bladercape', 'herfst', 'rug', 'Bladercape', 'Leaf cape', { goudblad: 12, heide: 4 }, 'Ritselt bij elke stap', 'Rustles with every step'),
  K('kokoshelm', 'strand', 'hoofd', 'Kokoshelm', 'Coconut helmet', { kokosnoot: 3, drijfhout: 1 }, 'Handig onder een palm', 'Handy under a palm tree'),
  K('schelpketting', 'strand', 'hals', 'Schelpenketting', 'Shell necklace', { schelp: 7, koraal: 2 }, 'Luister maar, je hoort de zee', 'Listen, you can hear the sea'),
  K('edelkrans', 'klif', 'hoofd', 'Edelweisskrans', 'Edelweiss crown', { edelweiss: 4, klokbloem: 2 }, 'Alleen voor wie zelf geklommen heeft', 'Only for those who did the climbing'),
  K('duikersmuts', 'klif', 'hoofd', 'Papegaaiduikersmuts', 'Puffin cap', { veer: 2, klokbloem: 3 }, 'De jury geeft je er geen punt meer om', 'The jury won’t give you an extra point for it'),
  K('vulkaanhoed', 'vuur', 'hoofd', 'Vulkaanhoed', 'Volcano hat', { obsidiaan: 5, vuurlelie: 3 }, 'Er hangt altijd een rookwolkje boven', 'There is always a puff of smoke above it'),
  K('lavacape', 'vuur', 'rug', 'Lavacape', 'Lava cape', { vuuropaal: 1, vlamhout: 4, vuurpeper: 3 }, 'Gloeit in het donker, brandt niet', 'Glows in the dark, does not burn'),
  K('goudlepel', '', 'hand', 'Gouden pollepel', 'Golden spoon', {}, 'Voor wie alle gerechten van het eiland maakte', 'For whoever made every dish on the island', { gratis: 'kook' }) ];
