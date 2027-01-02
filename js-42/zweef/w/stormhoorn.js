// Wereld 7, tussenbaas: de Misthoorn. Hij blaast mistbollen, en de wind beslist waar die heen gaan. Sta zo dat hij tegen de wind in toetert: dan krijgt hij zijn eigen mist terug.
import { e, r, rij, boog, kring } from '../bouwtaal.js'; import '../bazen7.js';
const { PI } = Math, H = PI / 2, X = 46, Y = 1, R = 12.6, haan = (x, y, z, o = {}) => ({ n: 'weerhaan', x, y, z, ...o });
export default { naam: ['De Misthoorn', 'The Foghorn'], wereld: 'storm', tint: 'mist', begin: [-6, 0, 1, H], tijd: 120, lied: 'stormbaas', onder: -16, wolken: -14,
  arena: { x: X, z: 0, y: Y, r: R + 1, h: PI * .9, k: .62, a: 25, ruim: 5 },
  oog: [{ x: -9, y: 0, z: 0, h: PI * .82, k: .42, a: 17 }, { x: 14, y: 0, z: 0, h: PI * .82, k: .46, a: 18 }, { x: 26, y: 0, z: 0, h: PI * .86, k: .5, a: 20 }, { x: X, y: Y, z: 0, h: PI * .9, k: .62, a: 25 }],
  grond: [e(0, 0, 0, 12, 6.4, { d: 8, rond: 2.4 }), e(24.8, 0, 0, 5.4, 6, { d: 9, rond: 2.4 }), r(X, 0, Y, R, { d: 11 })],
  dingen: [{ n: 'weer', streek: 3 }, { n: 'bord', x: -2, y: 0, z: -4.8, h: -.1, tekst: ['Hoor je dat getoeter? Iemand hult de hele zee in mist.', 'Hear that tooting? Somebody is covering the whole sea in fog.'] }, haan(7.4, 0, -2.6), { n: 'vlag', x: 12.7, y: 0, z: 0, l: 5.8 }, { n: 'wacht', x: 22, y: 0, z: 3.8, h: H },
    { n: 'bord', x: 27, y: 0, z: -3.8, h: -.2, tekst: ['Mist waait met de wind mee. Sta met de wind in je rug!', 'Fog goes where the wind goes. Stand with the wind at your back!'] },
    { n: 'misthoorn', x: X, y: Y, z: 0, R }, haan(X, Y, -9.6), haan(X, Y, 9.6), { n: 'doel', x: X, y: Y + .1, z: 0, wacht: true, kort: true }, { n: 'dauw', x: X + 7, y: Y, z: -7.4 }, { n: 'dauw', x: X + 7, y: Y, z: 7.4 }],
  beesten: [], zaden: [...rij([-3, .8, 0], [4, .8, 0], 5), ...rij([14, .8, 0], [18, .8, 0], 4), ...boog([29.6, 1, 0], [34.4, 1.8, 0], 5, 2.4), ...kring(X, Y + .8, 0, 8.6, 18)],
  deco: [], route: [[2, 0, 0], [6, 0, -.6, 'waai', 0], [11, 0, 0], [17, 0, 0], [21.4, 0, 0], [29, 0, 0], [35.4, Y, 0], [X, Y + .1, 0, 'baas']], zij: { klok0: [], klok1: [], klok2: [], geheim: [] } };
