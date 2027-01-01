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
  schelpfontein: Q('Schelpenfontein', 'Shell fountain', { koraal: 4, parel: 1, drijfhout: 3, schelp: 6 }, [1.12, 1.3]) };
export const LANDZIT = Object.fromEntries(Object.entries(LANDCAT).filter(([, q]) => q.zit).map(([n, q]) => [n, q.zit]));
export const LANDGROEP = ['landen', ['Van het eiland', 'From the island'], 'parelbed', Object.keys(LANDCAT).join(' ')];
/// Losse delen die draaien: [deel, tempo].
export const LANDDRAAI = { sneeuwbolgroot: ['sneeuwbolgroot__vlok', .5], poolsterlamp: ['poolsterlamp__ster', .7], schelpfontein: ['schelpfontein__water', .35] };
