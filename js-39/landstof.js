// Wat je per land verzamelt, op één plek: naam, kleur, waarde en waar je het vindt. Alle lijsten (voorraad, menu, ruilkar, klank) halen het hiervandaan.
// Elk land heeft eigen hout, een steen, een bloem en één zeldzame vondst.
export const LANDSTOF = {
  sneeuwhout: { land: 'sneeuw', naam: ['sneeuwhout', 'snow wood'], kleur: '#dbe8f6', waarde: 2, klank: 'hout', vind: ['bij de witte sparren op de sneeuwberg', 'by the white firs on the snow mountain'] },
  ijssteen: { land: 'sneeuw', naam: ['ijssteen', 'ice stone'], veel: ['ijsstenen', 'ice stones'], kleur: '#7ad6ff', waarde: 3, klank: 'glas', vind: ['uit de blauwe ijspegels op de sneeuwberg', 'from the blue ice spikes on the snow mountain'] },
  ijsbloem: { land: 'sneeuw', naam: ['ijsbloem', 'frost flower'], veel: ['ijsbloemen', 'frost flowers'], kleur: '#a9cdff', waarde: 3, klank: 'glas', vind: ['tussen de sneeuw rond de ijsvijver', 'in the snow around the ice pond'] },
  poolster: { land: 'sneeuw', naam: ['poolster', 'pole star'], veel: ['poolsterren', 'pole stars'], kleur: '#fff2a8', waarde: 20, klank: 'metaal', raar: 1, vind: ['’s nachts onder een lichtstraal op de sneeuwberg', 'at night, under a beam of light on the snow mountain'] },
  esdoorn: { land: 'herfst', naam: ['esdoornhout', 'maple wood'], kleur: '#e0803f', waarde: 2, klank: 'hout', vind: ['van de bomen in het herfstbos', 'from the trees in the autumn forest'] },
  barnsteen: { land: 'herfst', naam: ['barnsteen', 'amber'], kleur: '#ffb02e', waarde: 3, klank: 'glas', vind: ['uit de bruine keien met gouden bobbels in het herfstbos', 'from the brown boulders with golden lumps in the autumn forest'] },
  heide: { land: 'herfst', naam: ['heide', 'heather'], kleur: '#d87af0', waarde: 3, klank: 'blad', vind: ['in paarse plukjes in het herfstbos', 'in purple tufts in the autumn forest'] },
  goudeikel: { land: 'herfst', naam: ['gouden eikel', 'golden acorn'], veel: ['gouden eikels', 'golden acorns'], kleur: '#ffd23b', waarde: 20, klank: 'metaal', raar: 1, vind: ['bij een eekhoorn die je te snel af bent', 'from a squirrel you manage to outrun'] },
  drijfhout: { land: 'strand', naam: ['drijfhout', 'driftwood'], kleur: '#d9c6a4', waarde: 2, klank: 'hout', vind: ['aangespoeld op het strand', 'washed up on the beach'] },
  koraal: { land: 'strand', naam: ['koraal', 'coral'], kleur: '#ff7f86', waarde: 3, klank: 'klei', vind: ['in het ondiepe water bij het strand', 'in the shallow water by the beach'] },
  hibiscus: { land: 'strand', naam: ['strandbloem', 'beach flower'], veel: ['strandbloemen', 'beach flowers'], kleur: '#ff5c8a', waarde: 3, klank: 'stof', vind: ['tussen de palmen op het strand', 'among the palms on the beach'] },
  parel: { land: 'strand', naam: ['parel', 'pearl'], veel: ['parels', 'pearls'], kleur: '#f3e6ff', waarde: 20, klank: 'glas', raar: 1, vind: ['in de oesters op de zeebodem voor het strand', 'in the oysters on the sea bed off the beach'] } };
const maak = (f) => Object.fromEntries(Object.entries(LANDSTOF).map(([k, q]) => [k, f(q, k)]));
/// [enkelvoud nl, en, kleur, [meervoud nl, en]]: voor de voorraad en het menu.
export const LANDNAAM = maak((q) => [...q.naam, q.kleur, q.veel || q.naam]);
/// [enkelvoud nl, en, meervoud nl, en]: voor de ruilkar.
export const LANDRUIL = maak((q) => [...q.naam, ...(q.veel || q.naam)]);
export const LANDWAARDE = maak((q) => q.waarde), LANDVIND = maak((q) => q.vind), LANDKLANK = maak((q) => q.klank);
