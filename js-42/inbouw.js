// Inbouw: kamervormen die je zelf koopt en neerzet (verhoging, vliering, koepel, bedstee ...). De modellen staan in bron/inbouw.py; maten daar en hier gelijk houden.
// Alles draait per kwartslag en klikt op 25 cm, zodat stukken netjes aansluiten. Alleen gegevens en rekenwerk, dus ook de telefoon kan dit lezen.
const S = (nl, en, prijs, voet, meer) => ({ naam: [nl, en], prijs, voet, maat: null, ...meer }), PI = Math.PI;
/// voet = [breed, diep] van de grond die het nodig heeft (voor de ring onder je handen en de afstand).
export const INBOUW = {
  in_verhoogklein: S('Kleine verhoging', 'Small platform', { hout: 4 }, [2, 2.6]), in_verhooggroot: S('Grote verhoging', 'Large platform', { hout: 14 }, [6, 4.6]), in_trap: S('Stenen trap naar boven', 'Stone stairs up', { steen: 10 }, [2, 6]), in_wentel: S('Wenteltrap', 'Spiral staircase', { hout: 12, ster: 2 }, [4, 4]), in_balkon: S('Balkon', 'Balcony', { hout: 10 }, [4, 2]),
  in_boom: S('Boom voor binnen', 'Indoor tree', { hout: 8, bloem: 4 }, [2.4, 2.4]), in_brug: S('Bruggetje', 'Little bridge', { hout: 6 }, [5.2, 2]), in_waterval: S('Waterval', 'Waterfall', { steen: 14, kristal: 3 }, [4.2, 3.2], { licht: '#8fe0ff' }), in_ballenbak: S('Ballenbak', 'Ball pit', { hout: 6, bloem: 8 }, [5.2, 5.2]), in_gordel: S('Grote stenen boog', 'Great stone arch', { steen: 16 }, [8.2, 1]),
  in_verhoog: S('Houten verhoging', 'Wooden platform', { hout: 8 }, [4, 3.6]), in_vliering: S('Vliering met trap', 'Loft with stairs', { hout: 24, ster: 2 }, [5.6, 3.7]), in_zittrap: S('Zittrap met kussens', 'Seating steps with cushions', { hout: 10, bloem: 4 }, [4, 3]),
  in_rond: S('Rond sterrenpodium', 'Round star dais', { steen: 12, ster: 3 }, [5.8, 5.8]), in_koepel: S('Koepel op zuilen', 'Domed pavilion', { steen: 14, kristal: 4, ster: 4 }, [5, 5], { licht: '#ffdf9a' }), in_bogen: S('Bogenrij', 'Row of arches', { steen: 12, bloem: 2 }, [7.2, .7]),
  in_bedstee: S('Bedstee met gordijnen', 'Box bed with curtains', { hout: 9, bloem: 5 }, [3.5, 2.5], { licht: '#ffd08a' }), in_leesnest: S('Leesnest', 'Reading nest', { hout: 9, bloem: 5, ster: 1 }, [4.6, 4.6], { licht: '#ffdf9a' }), in_boekenpoort: S('Doorgang van boeken', 'Bookcase archway', { hout: 14, ster: 2 }, [4.6, .8], { licht: '#ffd08a' }),
  in_vijver: S('Vijver met lelies', 'Pond with lilies', { steen: 8, bloem: 3, schelp: 1 }, [4.2, 3.2]), in_plantenwand: S('Plantenwand', 'Wall of plants', { hout: 3, bloem: 4 }, [2.5, .7]), in_scherm: S('Kamerscherm', 'Folding screen', { hout: 3, bloem: 2 }, [2.7, .6]),
  in_zuil: S('Zuil met vuurschaal', 'Column with a fire bowl', { steen: 6, ster: 1 }, [.9, .9], { licht: '#ffb060' }), in_balustrade: S('Balustrade', 'Balustrade', { steen: 2 }, [2, .35]), in_lichtjes: S('Dak van lichtjes', 'Canopy of lights', { hout: 4, ster: 4 }, [4.2, 4.2], { licht: '#ffdf9a' }),
};
export const INBOUWGROEP = ['vorm', ['Kamervormen', 'Room shapes'], 'in_koepel', Object.keys(INBOUW).join(' ') + ' podium boekenwand'];
/// Stevige delen, met u naar rechts en v naar voren: ['b', u0, v0, u1, v1, boven, onder, extra] of ['r', u, v, straal, boven, onder, extra].
const b = (...q) => ['b', ...q], r = (...q) => ['r', ...q], rondom = (n, f, a0 = 0) => Array.from({ length: n }, (_, i) => f(a0 + 2 * PI * i / n, i)), DUN = { dun: true };
const NEST0 = -PI / 2 + .62, NEST1 = 1.5 * PI - .62, nest = (n, f) => Array.from({ length: n }, (_, i) => f(NEST0 + .16 + (NEST1 - NEST0 - .32) * i / (n - 1)));
const hoog = (b2, d2, t) => [b(-b2, -d2, b2, d2, .5, 0), b(-t, d2, t, d2 + .57, .25, 0)];
const STEVIG = {
  in_verhoogklein: hoog(1, 1, .75), in_verhooggroot: hoog(3, 2, 2.25), in_trap: Array.from({ length: 12 }, (_, i) => b(-1, 2.5 - .5 * i, 1, 3.02 - .5 * i, .25 * (i + 1), 0)),
  in_wentel: [r(0, 0, .34, 4.2, 0), ...Array.from({ length: 12 }, (_, k) => { const a = k * PI / 7.2, u = Math.cos(a) * 1.18, v = -Math.sin(a) * 1.18, h = .25 * (k + 1); return b(u - .49, v - .49, u + .49, v + .49, h, Math.max(0, h - .5)); })],
  in_balkon: [b(-2, -1, 2, 1, 3, 2.68, DUN), b(-2, -1, -1.4, 1, 3, 2.7), b(1.4, -1, 2, 1, 3, 2.7), b(-2, -1, 2, -.5, 3, 2.7), b(-2, .82, 2, .98, 4.05, 3), ...[-1.85, 1.85].flatMap((u) => [-.85, .85].map((v) => r(u, v, .14, 2.7, 0)))],
  in_boom: [r(0, 0, .6, 3, 0)], in_brug: [...Array.from({ length: 9 }, (_, i) => { const u = -2.4 + i * .6; return b(u - .31, -.8, u + .31, .8, .11 + .62 * (1 - (u / 2.75) ** 2), 0); }), b(-2.5, -.91, 2.5, -.81, 1.3, .2), b(-2.5, .81, 2.5, .91, 1.3, .2)],
  in_waterval: [[-1.35, .5, 1.5, 2, .8], [1.35, .55, 1.5, 1.9, 1.5], [0, .95, 1.7, 1.3, 2.3], [-1.2, 1.1, 1.3, .9, 1.6]].map(([u, v, w, d, h]) => b(u - w / 2, -v - d / 2, u + w / 2, -v + d / 2, h, 0)),
  in_ballenbak: [r(0, 0, 2.62, .24, 0, { ballen: true }), ...rondom(20, (a) => r(2.42 * Math.cos(a), 2.42 * Math.sin(a), .2, .5, 0))], in_gordel: [b(-4, -.45, -3.2, .45, 3.3, 0), b(3.2, -.45, 4, .45, 3.3, 0)],
  in_verhoog: [b(-2, -1.5, 2, 1.5, .5, 0), b(-1.5, 1.5, 1.5, 2.07, .25, 0)],
  in_zittrap: [b(-2, -1.5, 2, 1.5, .25, 0), b(-2, -1.5, 2, .5, .5, 0), b(-2, -1.5, 2, -.5, .75, 0)],
  in_rond: [r(0, 0, 2.9, .25, 0), r(0, 0, 2.4, .5, 0)],
  in_bogen: [-3.3, -1.1, 1.1, 3.3].map((u) => r(u, 0, .3, 3.5, 0)),
  in_koepel: [...rondom(6, (a) => r(2.3 * Math.cos(a), 2.3 * Math.sin(a), .2, 2.8, 0), PI / 6), r(0, 0, 2.5, 3.6, 2.9)],
  in_bedstee: [b(-1.7, -1.2, 1.7, -1.05, 3.1, 0), b(-1.7, -1.05, -1.55, 1.2, 3.1, 0), b(1.55, -1.05, 1.7, 1.2, 3.1, 0), b(-1.55, -1.05, 1.55, 1.1, .5, 0), b(-1.8, -1.3, 1.8, 1.3, 3.24, 3.04, DUN)],
  in_leesnest: [...nest(13, (a) => r(1.5 * Math.cos(a), -1.5 * Math.sin(a), .34, .37, 0)), ...nest(17, (a) => r(2.08 * Math.cos(a), -2.08 * Math.sin(a), .22, 1.03, 0))],
  in_vliering: [b(-2.2, -1.5, 2.2, 1.5, 3, 2.68, DUN), ...[-2.05, 2.05].flatMap((u) => [-1.35, 1.35].map((v) => r(u, v, .14, 2.7, 0))), ...Array.from({ length: 12 }, (_, i) => b(2.25, 1.8 - .3 * i, 3.35, 2.1 - .3 * i, .25 * (i + 1), Math.max(0, .25 * (i + 1) - .5))),
    b(-2.2, 1.32, 2.2, 1.48, 4.05, 3), b(-2.2, -1.48, 2.2, -1.32, 4.05, 3), b(-2.2, -1.4, -2.02, 1.4, 4.05, 3), b(2.02, -.5, 2.2, 1.4, 4.05, 3), b(2.2, -1.6, 3.4, -1.46, 4.05, 2.8), b(1.6, -1.5, 2.2, -.5, 3, 2.7) /* stevige rand: ook vanaf de een-na-hoogste tree stap je erop */, ...[0, 3, 6, 9].map((i) => b(3.3, 1.2 - .3 * i, 3.38, 2.1 - .3 * i, .25 * (i + 3) + .85, .25 * (i + 1)))],
  in_vijver: rondom(16, (a) => { const q = 1.02 * (1 + .09 * Math.sin(2 * a + .6) + .05 * Math.sin(3 * a)); return r(1.75 * q * Math.cos(a), -1.3 * q * Math.sin(a), .22, .295, 0); /* laag genoeg om erin te stappen, net te hoog voor een bewoner */ }),
  in_boekenpoort: [b(-2.2, -.35, -.75, .35, 3.6, 0), b(.75, -.35, 2.2, .35, 3.6, 0), b(-.75, -.35, .75, .35, 3.6, 3)],
  in_scherm: [b(-1.28, -.2, 1.28, .2, 2, 0)], in_plantenwand: [b(-1.22, -.3, 1.22, .3, 1.45, 0)], in_zuil: [r(0, 0, .42, 3, 0)], in_balustrade: [b(-1, -.16, 1, .16, 1.07, 0)],
  in_lichtjes: [-1.9, 1.9].flatMap((u) => [-1.9, 1.9].map((v) => r(u, v, .2, 3, 0))),
};
/// Zitplekken: [u, v, hoogte, draai, extra], net als bij de andere meubels in js/plaats.js.
export const INZIT = {
  in_bedstee: [[-.72, .45, .5, 0, { lig: true }], [.72, .45, .5, 0, { lig: true }]], in_leesnest: nest(5, (a) => [1.42 * Math.cos(a), -1.42 * Math.sin(a), .12, Math.atan2(-Math.cos(a), Math.sin(a))]),
  in_zittrap: [[-1.35, .9, 0], [-.45, .9, 0], [.45, .9, 0], [1.35, .9, 0], [-.9, -.1, .25], [.9, -.1, .25], [0, -1.1, .5]].map(([u, v, y]) => [u, v, y, 0]),
};
/// Modellen die al in het kasteel staan en hier een eigen naam krijgen: [naam hier, naam daar, schaal].
export const ALIAS = [['in_trap', 'trap'], ['in_wentel', 'wentel'], ['in_boom', 'boom_hut', .72], ['in_brug', 'brugje'], ['in_waterval', 'waterval'], ['in_ballenbak', 'ballenbak'], ['in_gordel', 'gordelboog']];
const KWART = PI / 2, draai = (h) => { const k = Math.round(h / KWART); return [[1, 0], [0, 1], [-1, 0], [0, -1]][((k % 4) + 4) % 4]; };
/// Op een kwartslag en op 25 cm.
export const klem = (p) => { p.h = Math.round(p.h / KWART) * KWART; p.x = Math.round(p.x * 4) / 4; p.z = Math.round(p.z * 4) / 4; };
/// Alle stevige delen van stuk n op (x, y, z), h gedraaid: { r, x, z } of { x0, z0, x1, z1 }, met y0, y1 en extra.
export const delen = (n, { x, y, z, h }) => { const [c, s] = draai(h), pu = (u, v) => x + u * c + v * s, pv = (u, v) => z - u * s + v * c; return STEVIG[n].map((q) => { if (q[0] === 'r') { const [, u, v, r, y1, y0, meer] = q; return { x: pu(u, v), z: pv(u, v), r, y1: y + y1, y0: y + y0, meer }; } const [, u0, v0, u1, v1, y1, y0, meer] = q, a = pu(u0, v0), e = pu(u1, v1), f = pv(u0, v0), g = pv(u1, v1); return { x0: Math.min(a, e), x1: Math.max(a, e), z0: Math.min(f, g), z1: Math.max(f, g), y1: y + y1, y0: y + y0, meer }; }); };
/// Zet de delen in de wereld en geeft ze terug, zodat ze later weer weg kunnen.
export const stevig = (R, n, d) => delen(n, d).map((q) => q.r ? R.rond(q.x, q.z, q.r, q.y1, { y0: q.y0, vorm: true, ...q.meer }) : R.blok((q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2, q.x1 - q.x0, q.z1 - q.z0, q.y1, { y0: q.y0, vorm: true, ...q.meer }));
/// Past het? Elk deel mag niets raken wat hoger is dan de vloer eronder.
export const pastNiet = (R, n, p) => { for (const a of delen(n, p)) { const A = a.r ? { x0: a.x - a.r, x1: a.x + a.r, z0: a.z - a.r, z1: a.z + a.r } : a; for (const o of R.vast) { if (o.uit || o.dun || o.y1 <= Math.max(p.y + .06, a.y0) || o.y0 >= a.y1) continue; const B = o.r ? { x0: o.x - o.r, x1: o.x + o.r, z0: o.z - o.r, z1: o.z + o.r } : o; if (A.x0 < B.x1 - .04 && A.x1 > B.x0 + .04 && A.z0 < B.z1 - .04 && A.z1 > B.z0 + .04) return true; } } return false; };
