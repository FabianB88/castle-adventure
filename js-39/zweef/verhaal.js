// De Zwevende Werelden: het verhaal, gespeeld in de wereld zelf. Het Grote Klokkenspel hield acht werelden wakker, tot de Stilte een zucht liet en de klokken wegwaaiden. Haal je een wereld, dan komt zijn klok terug.
import { DING } from './dingen.js'; import { e, r } from './bouwtaal.js';
const { sin, cos, PI, min, max } = Math, zacht = (q) => { q = max(0, min(1, q)); return q * q * (3 - 2 * q); };
/// De kleur van elke wereld, en dus van zijn klok.
export const WERELDKLEUR = ['#ff5c9e', '#ffb347', '#46c8ff', '#62d84f', '#b46aff', '#ff6a3a', '#3fd8c0', '#ffe14a'];
export const BEGIN = { bel: 2.8, zucht: 8.2, blaas: 10.6, slaap: 12.4, held: 14.2, klaar: 18.6 }, TERUG = { aan: 1.2, hang: 5, feest: 5.4, klaar: 11.5 };
/// Waar hangt klok i, en welke kant waait hij op?
export const arm = (d, i) => { const a = i * PI / 4 + PI / 8, s = d.maat || 1; return { x: d.x + sin(a) * 5.05 * s, y: d.y + 9.1 * s, z: d.z + cos(a) * 5.05 * s, a }; };
Object.assign(DING, {
  /// klokken: welke hangen er? speel = 'begin' | 'terug' als dit het verhaal zelf is.
  carillon: { altijd: true, maak(K, d) { d.maat ??= 1; if (!d.ver_) K.R.bij({ x: d.x, z: d.z, y0: d.y - 1, y1: d.y + 12 * d.maat, r: 1.7 * d.maat }); }, begin: () => ({ n: 0, tel: 0 }),
    stap(K, d) { const s = d.s, t = K.t; if (d.speel === 'begin') { const L = [0, 2, 4, 5, 4, 2, 6, 7, 5, 3, 1, 0]; while (s.n < L.length && t > BEGIN.bel + s.n * .42) { K.meld('grootluid', { d, k: L[s.n], x: d.x, y: d.y + 9, z: d.z }); s.k = L[s.n]; s.kt = t; s.n++; } if (!s.wind && t > BEGIN.zucht) { s.wind = 1; K.meld('zucht', { d }); } if (s.wind === 1 && t > BEGIN.blaas) { s.wind = 2; K.meld('waai', { d }); } if (s.wind === 2 && t > BEGIN.slaap) { s.wind = 3; K.meld('allesslaapt', { d }); } }
      if (d.speel === 'terug') { if (!s.wind && t > TERUG.aan) { s.wind = 1; K.meld('klokkomt', { d }); } if (s.wind === 1 && t > TERUG.hang) { s.wind = 2; K.meld('klokhangt', { d, k: d.nieuw }); s.k = d.nieuw; s.kt = t; } if (s.wind === 2 && s.n < 10 && t > TERUG.feest + s.n * .36) { K.meld('grootluid', { d, k: d.nieuw, h: [0, 2, 4, 7, 4, 7, 9, 7, 9, 12][s.n], x: d.x, y: d.y + 9, z: d.z }); s.k = d.nieuw; s.kt = t; s.n++; } } } },
  /// Een koortje bloemen dat meezingt, en in slaap valt.
  koor: { altijd: true, maak(K, d) { d.o = d.plek.map(([x, y, z]) => K.R.bij({ x, z, y0: y - .3, y1: y + .2, r: 1.1, ding: d, los: true })); [d.x, d.y, d.z] = d.plek[0]; } },
});
const kring = (n, R, z = 0, y = 0) => Array.from({ length: n }, (_, i) => { const a = PI * (.18 + .64 * i / (n - 1)) - PI / 2; return [sin(a) * R, y, z + cos(a) * R]; });
export function maakVerhaal(soort = 'begin', { klokken = [], nieuw = 0 } = {}) {
  const begin = soort === 'begin';
  return { naam: ['Het Grote Klokkenspel', 'The Great Carillon'], nr: ['', ''], wereld: 'bloem', verhaal: soort, lied: 'stil', wolken: -6, dicht: false, onder: -9, begin: [0, 0, 6.6, 0], oog: [{ x: -8, y: 0, z: 4, h: PI, k: .4, a: 18 }, { x: 8, y: 0, z: 4, h: PI, k: .4, a: 18 }], duur_: begin ? BEGIN.klaar : TERUG.klaar,
    grond: [e(0, 0, 0, 12.5, 10, { d: 7, rond: 8 }), r(-19, -14, 1.5, 4.4, { d: 6 }), r(20, -11, 3, 4, { d: 6 })],
    dingen: [{ n: 'carillon', x: 0, y: 0, z: -2.4, speel: soort, nieuw, klokken: Array.from({ length: 8 }, (_, i) => begin || !!klokken[i]) }, { n: 'koor', plek: kring(6, 7.4, 1.4), slaapt: BEGIN.slaap, wakker: begin ? -1 : TERUG.hang }], beesten: [{ n: 'bolletje', x: -7, z: -2, h: 1 }, { n: 'erwtje', x: 7.4, z: -3, h: -1 }], zaden: [], route: [],
    deco: [['tulp', -9.4, 0, -3, 0, 1], ['klaproos', 9.6, 0, -4, 1, 1], ['madelief', -6.4, 0, -7, 2, 1], ['klokje', 6.6, 0, -7, 0, 1], ['varen', -10.4, 0, 2, 0, 1], ['varen', 10.4, 0, 2, 2, 1], ['sierui', 3.4, 0, -8.4, 1, .9], ['bloesem', -19, 1.5, -14.6, 0, 1.1], ['grootblad', 20.6, 3, -12, 1, .9], ['kei0', -4.6, 0, -8, 0, 1], ['kei1', 10.8, 0, -1, 1, .8]],
    /// Wat eronder staat, en vanaf wanneer.
    regels: begin ? [[3, ['Acht zwevende werelden, en één klokkenspel dat ze wakker houdt.', 'Eight floating worlds, and one carillon to keep them awake.']], [8.2, ['Tot de Stilte een diepe zucht liet…', 'Until the Hush let out a long, deep sigh…']], [12.4, ['Alle klokken waaiden weg. Alles viel in slaap.', 'Every bell blew away. Everything fell asleep.']], [15, ['Breng de klokken terug. Eén wereld tegelijk.', 'Bring back the bells. One world at a time.']]]
      : [[1, ['Hoor je dat?', 'Do you hear that?']], [5, ['De klok van de Bloeivelden hangt weer!', 'The bell of the Bloom Fields is back!']], [8.4, ['Eén wereld is wakker. Nog zeven.', 'One world is awake. Seven to go.']]] };
}
/// De camera van het verhaal: een vaste tocht, voor elk beeld hetzelfde. Geeft plek, kijkpunt en hoe donker het is.
export function regie(soort, t, vorm) { const P = soort === 'begin' ? [[0, [15, 3.4, 21], [0, 5, -2]], [BEGIN.bel, [12, 5, 19], [0, 7, -2]], [BEGIN.zucht, [-2, 8.6, 21.5], [0, 8.2, -2]], [BEGIN.blaas, [5, 6.6, 25], [-3, 8.4, -2]], [BEGIN.slaap, [3, 7, 26], [2, 8, -3]], [BEGIN.held, [-2.6, 2.2, 14.4], [0, 1.5, 3]], [BEGIN.klaar, [-1.6, 1.7, 12.6], [0, 1.7, 4]]] : [[0, [-3, 2.2, 14.6], [0, 2.6, 2]], [TERUG.aan, [-5, 3.4, 18], [4, 8, -4]], [TERUG.hang, [2, 7.4, 19], [1, 8.6, -2]], [TERUG.klaar, [11, 6.4, 20], [0, 6, -2]]];
  let i = 0; while (i < P.length - 2 && t > P[i + 1][0]) i++; const [t0, a, k] = P[i], [t1, b, l] = P[i + 1], q = zacht((t - t0) / (t1 - t0)), smal = vorm < 1.3 ? 1.24 : 1, M = (u, v) => u.map((w, j) => w + (v[j] - w) * q), kijk = M(k, l), plek = M(a, b).map((v, j) => kijk[j] + (v - kijk[j]) * smal);
  return { plek, kijk, donker: soort === 'begin' ? zacht((t - BEGIN.zucht) / 1.8) * (1 - .45 * zacht((t - BEGIN.held) / 2)) : .75 * (1 - zacht((t - TERUG.hang) / 1.2)) }; }
