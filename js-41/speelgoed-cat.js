// Speelgoed: wat er is, wat het kost, waar het klaarstaat en hoe de modellen in elkaar zitten. Alleen gegevens, dus ook de telefoon kan dit lezen.
/// Speelgoed dat je neerzet met het inrichtmenu. maat = [breed, diep, hoog] of [straal, hoogte]; zonder maat staan er losse zuiltjes in POTEN.
export const SPEELCAT = {
  schietschijf: { naam: ['Schietschijf', 'Archery target'], prijs: { hout: 4, bloem: 1 }, maat: [1.7, 1.1, 1.9] },
  slingerschijf: { naam: ['Slingerende schijf', 'Swinging target'], prijs: { hout: 8, ster: 2 } },
  ballonschijf: { naam: ['Schijf aan een ballon', 'Balloon target'], prijs: { hout: 3, bloem: 3, ster: 1 }, maat: [.44, .6] },
  scorebord: { naam: ['Scorebord', 'Score board'], prijs: { hout: 5, ster: 1 }, maat: [2.1, .3, 2.4] },
  katapult: { naam: ['Katapult', 'Catapult'], prijs: { hout: 14, steen: 4, ster: 2 }, maat: [1.9, 2.8, .75] },
  hooiberg: { naam: ['Hooiberg', 'Haystack'], prijs: { bloem: 4 }, maat: [1.5, .5] },
};
/// Botsvormen die niet in één blok passen: [dx, dz, straal, y1, y0].
export const POTEN = { slingerschijf: [[-1.35, 0, .2, 3.1, 0], [1.35, 0, .2, 3.1, 0]] };
export const SPEELGROEP = ['ravot', ['Speelgoed', 'Toys'], 'katapult', Object.keys(SPEELCAT).join(' ') + ' springkussen draaimolen klimkoepel wip'];
/// Draaipunt van elk los deel binnen zijn model.
export const SCHARNIER = { schietschijf__schijf: [0, 1.95, -.02], slingerschijf__schijf: [0, 2.86, 0], ballonschijf__ballon: [0, 1.75, 0], ballonschijf__schijf: [0, 1.95, 0], ballonschijf__touw: [0, .66, 0], katapult__arm: [0, 1.3, .3], hooiberg__ring: [0, .98, 0], scorebord__schijf: [0, 2.36, .24] };
/// Losse dingen voor js/reageer-aard.js: [naam], vorm, stof, kg, stuit, rest. hand = zo hou je het vast.
const d = (naam, vorm, stof, kg, stuit, meer) => ({ naam, vorm, stof, kg, stuit, ...meer }), kussen = d(['Reuzenkussen', 'Giant pillow'], 'doos', 'stof', 1, .2, { hand: 'kussen', sp: ['#ffffff', '#fff3d8', '#eaf6ff'] }), wb = (sp) => d(['Waterballon', 'Water balloon'], 'bal', 'rubber', .6, .25, { hand: 'ballon', breekt: 2.6, r: .15, sp });
export const SPEELLOS = {
  boog: d(['Boog met zuigpijlen', 'Bow with sucker arrows'], 'cil', 'hout', .9, .2, { hand: 'boog', r: .12 }), reuskussen0: kussen, reuskussen1: { ...kussen }, reuskussen2: { ...kussen }, piephamer: d(['Piephamer', 'Squeaky hammer'], 'cil', 'rubber', 1.2, .5, { hand: 'hamer', r: .3 }),
  waterballon0: wb(['#2f9bff', '#9fdcff', '#ffffff']), waterballon1: wb(['#ff5fa2', '#9fdcff', '#ffffff']), waterballon2: wb(['#46c04f', '#9fdcff', '#ffffff']), bellenstok: d(['Bellenstok', 'Bubble wand'], 'cil', 'rubber', .5, .35, { hand: 'bellen', r: .2 }),
};
/// De kraam en de speelmat staan vast op het voorplein. Wat klaarstaat wordt gewoon van jullie: verplaatsen mag.
export const KRAAM = { x: -17, z: 54.1, h: Math.PI }, MAT = { x: -16.6, z: 48.6 };
/// Wat op de mat ligt, voor iedereen: [ding, dx, dz].
export const GRATIS = [['boog', -1.35, -.5], ['boog', -1.35, .5], ['reuskussen0', -.45, -.95], ['reuskussen1', .55, -.95], ['piephamer', 1.35, -.2], ['bellenstok', 1.1, .85], ['waterballon0', -.35, 1.0], ['waterballon1', .02, 1.15], ['waterballon2', .4, .95]];
export const START = [['schietschijf', 10.2, 53.6, Math.PI], ['slingerschijf', 15.2, 53.8, Math.PI], ['ballonschijf', 19.8, 53.4, Math.PI], ['scorebord', 6.1, 54.9, Math.PI], ['katapult', -9.6, 50.2, -.24], ['hooiberg', -17.6, 82.5, 0]];
/// De waren in de kraam, van links naar rechts zoals jij ervoor staat. los = pak je meteen, anders ga je het neerzetten.
export const WAREN = [['boog', 'los', { hout: 3, ster: 1 }], ['schietschijf'], ['reuskussen2', 'los', { bloem: 3 }], ['slingerschijf'], ['piephamer', 'los', { bloem: 2, ster: 1 }], ['katapult'], ['waterballon0', 'los', { bloem: 1 }], ['ballonschijf'], ['bellenstok', 'los', { bloem: 2, hout: 1 }], ['hooiberg'], ['scorebord']].map(([n, los, prijs]) => ({ n, los: !!los, prijs: prijs || SPEELCAT[n].prijs, naam: (SPEELCAT[n] || SPEELLOS[n]).naam }));
