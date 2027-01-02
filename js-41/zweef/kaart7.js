// De kaart van de Stormzee: een vloot om een groot schip. Elk level dat je haalt, hijst een vlag aan de grote mast, een kwartslag gedraaid en een stap hoger. Zeven vlaggen samen zijn de wenteltrap naar het dek van Kapitein Luwte.
// Op de kaart draait de wind ook als je stampt, en er ligt een vlot: wie wil, zeilt van schip naar schip.
import { DING } from './dingen.js'; import { e, r, kring, rij } from './bouwtaal.js'; import './wind.js'; import './stormvolk.js';
const { PI, hypot, ceil, abs } = Math, H = PI / 2, n2 = (x) => +x.toFixed(2), RS = 4.7;
/// Waar de schepen liggen: een boog om het grote schip heen. [x, z, hoogte]
const LIG = { w0: [0, 0, 0], w1: [13.4, -9, .4], w2: [25.6, -17.4, 1], w3: [39.6, -20, 1.6], wd: [53.4, -15.6, 2.2], w4: [61, -3.6, 2.8], w5: [56.4, 9.4, 3.4], w6: [43, 14, 4] };
/// Het grote schip en zijn mast. OP = hoeveel elke vlag hoger hangt.
const SX = 36, SZ = -1, SY = 4.6, RR = 6.4, OP = 1.55, ORDE = ['w1', 'w2', 'w3', 'wd', 'w4', 'w5', 'w6'], vlagY = (i) => SY + 1.5 + i * OP, TOP = [n2(SX - 11.4), SZ, n2(vlagY(6) + .2)];
export const REIS7 = [['w1', '1'], ['w2', '2'], ['w3', '3'], ['wd', 0, 1], ['w4', '4'], ['w5', '5'], ['w6', '6'], ['ws', 0, 2]].map(([id, nr, baas], i, L) => { const [x, z, y] = LIG[id] || TOP; return { id, ...(nr ? { nr } : {}), ...(baas ? { baas } : {}), x, y, z: n2(z - .6), na: i ? [L[i - 1][0]] : undefined }; });
/// Een rij bladen van schip naar schip, zo veel als er nodig zijn.
const tussen = (a, b, ra = RS, rb = RS) => { const l = hypot(b[0] - a[0], b[1] - a[1]), van = ra + .7, tot = l - rb - .7, k = Math.max(1, ceil((tot - van) / 2.5) + 1); return Array.from({ length: k }, (_, i) => { const q = (k === 1 ? (van + tot) / 2 : van + (tot - van) * i / (k - 1)) / l; return [n2(a[0] + (b[0] - a[0]) * q), n2(a[2] + (b[2] - a[2]) * q + .12), n2(a[1] + (b[1] - a[1]) * q)]; }); };
export const BEGIN7 = tussen(LIG.w0, LIG.w1, 6.2, RS);
export const BRUG7 = [['w1', LIG.w1, LIG.w2], ['w2', LIG.w2, LIG.w3], ['w3', LIG.w3, LIG.wd], ['wd', LIG.wd, LIG.w4], ['w4', LIG.w4, LIG.w5], ['w5', LIG.w5, LIG.w6], ['w6', LIG.w6, [SX, SZ, SY], RS, RR]].map(([id, a, b, ra, rb]) => [id, tussen(a, b, ra, rb)]);
export const open7 = (q, S) => !q.na || q.na.some((n) => S[n]?.af) || q.id === 'w3' && !!S.w1?.geheim, brugOpen7 = (id, S) => !!S[id]?.af;
Object.assign(DING, {
  /// Het zeil voor altijd: springen, en springen vasthouden. In elke wereld.
  zeilplek: { maak(K, d) { d.bereik = 2; K.R.bij({ x: d.x, z: d.z, y0: d.y, y1: d.y + 2.4, r: .16, ding: d, los: true }); }, begin: () => ({ t: -9 }), raak(K, d, P) { if (P.b.zeil || abs(P.b.y - d.y) > 2.4 || hypot(P.b.x - d.x, P.b.z - d.z) > 1.7) return; d.s.t = K.t; K.kracht(P, 'zeil'); } },
});
export function maakKaart7(S, bij = null, vers = {}) {
  const w = bij && REIS7.find((q) => q.id === bij), af = (id) => !!S[id]?.af, [x0, z0] = LIG.w0;
  return { naam: ['De Stormzee', 'The Storm Sea'], nr: ['Wereld 7', 'World 7'], wereld: 'storm', kaart: true, lied: 'kaart', wolken: -13, dicht: false, begin: w ? [w.x - .2, w.y + .3, w.z + 2.6, 0] : [x0 - 1, 0, z0 + 2, H], onder: -14,
    oog: [['w0', .9], ['w1', .93], ['w2', .96], ['w3', 1], ['wd', 1.04], ['w4', 1.06], ['w5', 1.03], ['w6', .98]].map(([k, h]) => ({ x: LIG[k][0], y: LIG[k][2], z: LIG[k][1], h: PI * h, k: .58, a: 21 })).concat([{ x: SX, y: SY, z: SZ, h: PI * .98, k: .5, a: 22 }, { x: SX - 4, y: TOP[2], z: SZ, h: PI * .95, k: .46, a: 22 }]),
    grond: [r(x0, z0, 0, 6.2, { d: 6 }), ...ORDE.map((k) => r(LIG[k][0], LIG[k][1], LIG[k][2], RS, { d: 6 + LIG[k][2] })), e(SX + 1.4, SZ, SY, RR + 1.4, RR, { d: 9, rond: 3.4 }), r(TOP[0], TOP[1], TOP[2], 5.2, { d: 8 })],
    dingen: [{ n: 'weer', streek: 0 }, { n: 'reis', x: n2(x0 - 3.6), y: 0, z: n2(z0 - 3), naar: 6 }, { n: 'bord', x: n2(x0 + 1.6), y: 0, z: n2(z0 - 4.6), h: -.1, tekst: ['Elk level dat je haalt, hijst een vlag aan de grote mast. Zeven vlaggen zijn een trap!', 'Every level you finish raises a flag on the great mast. Seven flags make a staircase!'] },
      { n: 'weerhaan', x: n2(x0 + 3.4), y: 0, z: n2(z0 + 2.6) }, { n: 'zeilvlot', x: n2(x0 + 9), y: 0, z: n2(z0 + 3.4), lx: 15, lz: 9, haan: true, kade: true },
      ...ORDE.map((id, i) => af(id) && { n: 'vlag', x: SX, y: n2(vlagY(i)), z: SZ, om: i % 4, l: 5.4, haan: true, voet: i ? .5 : 1.6 }).filter(Boolean), { n: 'bord', x: n2(SX + 5.2), y: SY, z: n2(SZ - 4.4), h: -.1, tekst: ['Stamp op een vlag en de hele trap draait een kwartslag. Zo komt de bovenste bij de kapitein.', 'Stomp on a flag and the whole staircase turns a quarter. That brings the top one to the captain.'] },
      ...(af('ws') ? [{ n: 'zeilplek', x: n2(x0 - 1.4), y: 0, z: n2(z0 - 4.2) }] : []),
      ...REIS7.map((q) => ({ n: 'ingang', ...q, open: open7(q, S), af: af(q.id), klok: S[q.id]?.klok || [0, 0, 0], noot: !!S[q.id]?.noot, geheim: !!S[q.id]?.geheim, tijd: S[q.id]?.tijd })), { n: 'brug', id: 'w0', bladen: BEGIN7, open: true }, ...BRUG7.map(([id, bladen]) => ({ n: 'brug', id, bladen, open: brugOpen7(id, S) && !vers[id] }))],
    beesten: [{ n: 'meeuw', x: 20, y: 3, z: -4 }, { n: 'plukrab', x: LIG.w3[0], y: LIG.w3[2], z: n2(LIG.w3[1] - 2.6), ruim: 1.6 }, { n: 'meeuw', x: 50, y: 7, z: 4 }],
    zaden: [...rij([n2(SX - 2.4), SY, n2(SZ + 3.6)], [n2(SX + 4), SY, n2(SZ + 3.6)], 4), ...kring(TOP[0], TOP[2], TOP[1], 2.6, 6)], deco: [], route: [] };
}
