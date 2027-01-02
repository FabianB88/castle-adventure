// Kamervormen: zet de bouwstenen uit bron/kamervorm.py neer (verhogingen, ronde podia, galerijen, wenteltrappen, bogen, banken) en maakt ze stevig.
// Het plan per kamer staat in gereedschap/kamervorm.py en komt als P.vormen in levels/kasteel.json.
import { gangwerk } from './gang.js';
const PI = Math.PI, RICHT = { z: [0, 1, 0], n: [0, -1, PI], o: [1, 0, PI / 2], w: [-1, 0, -PI / 2] };
/// Losse stukken waar je tegenaan loopt: [straal, hoogte] of [breed, diep, hoog].
const BOTS = { boom_hut: [.95, 4], zuilkort: [.42, 2.6], stijl: [.26, 2.66], boogzuil0: [.44, 3.5], boogzuil1: [.44, 3.5], takel: [.3, 3], trofee: [.62, 2.1], ballenbak: 0, vijver: 0, waterval: 0 };
export function vormen({ R, P, K, W, groep, vul, zitjes, lampen }) {
  const T = W.T, draait = [], glij = []; let S = null, F = null, HG = null;
  const blok = (x0, z0, x1, z1, y1, y0, meer) => R.blok((x0 + x1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0), Math.abs(z1 - z0), y1, { y0, vorm: true, ...meer });
  /// Een punt (u naar rechts, v naar voren) van een stuk dat h gedraaid op (x, z) staat.
  const pt = (x, z, h, u, v) => [x + u * Math.cos(h) + v * Math.sin(h), z - u * Math.sin(h) + v * Math.cos(h)];
  const kantlijn = ([x0, z0, x1, z1], k) => k === 'z' ? [x0, z1, x1, z1] : k === 'n' ? [x0, z0, x1, z0] : k === 'o' ? [x1, z0, x1, z1] : [x0, z0, x0, z1];
  /// Alle stukken van een rand die niet in een van de openingen vallen.
  const vrij = (a, b, gaten) => { const uit = []; let q = a; for (const [g0, g1] of gaten.sort((m, n) => m[0] - n[0])) { if (g0 - q > .1) uit.push([q, g0]); q = Math.max(q, g1); } if (b - q > .1) uit.push([q, b]); return uit; };
  /// Hoe hoog is het schuine dak boven dit punt?
  const dak = (x, z, y) => { let h = 99; for (const [x0, z0, x1, z1, y0, as] of P.daken || []) if (x > x0 && x < x1 && z > z0 && z < z1 && y0 + 1 > y) h = Math.min(h, y0 + (as === 'z' ? (x1 - x0) / 2 - Math.abs(x - (x0 + x1) / 2) : (z1 - z0) / 2 - Math.abs(z - (z0 + z1) / 2)) * .9); return h; };
  const gang = gangwerk({ W, K, R, pt, zitjes }), DOE = {
    ...Object.fromEntries(Object.entries(gang.DOE).map(([n, f]) => [n, (...a) => f(S, ...a)])),
    /// Verhoging van .5 of 1 m, met treden aan de kanten in `trap`: [[kant, van, tot], ...].
    podium(x0, z0, x1, z1, y, h, s, vloer, trap = [], zij = 'znow') {
      for (const [x, sx] of vul(x0, x1)) for (const [z, sz] of vul(z0, z1)) F.zet('vloer_' + vloer, x, y + h, z, 0, sx, 1, sz); blok(x0, z0, x1, z1, y + h, y); const n = Math.round(h / .25) - 1;
      for (const k of zij) { const [dx, dz, r] = RICHT[k], [a0, b0, a1, b1] = kantlijn([x0, z0, x1, z1], k), langsX = k === 'z' || k === 'n', T0 = trap.filter((t) => t[0] === k).map((t) => [t[1], t[2]]);
        for (const [a, b] of vrij(langsX ? a0 : b0, langsX ? a1 : b1, [...T0])) for (const [m, q] of vul(a, b)) S.zet((h > .6 ? 'podrandh_' : 'podrand_') + s, langsX ? m : a0, y, langsX ? b0 : m, r, q);
        for (const [a, b] of T0) for (let i = 0; i < n; i++) { const u = .25 + .5 * (n - 1 - i), hoog = .25 * (i + 1); for (const [m, q] of vul(a, b)) for (let l = 0; l <= i; l++) S.zet('trede_' + s, (langsX ? m : a0) + dx * u, y + .25 * l, (langsX ? b0 : m) + dz * u, r, q); const c = langsX ? [a, b0 + dz * (u - .25), b, b0 + dz * (u + .25)] : [a0 + dx * (u - .25), a, a0 + dx * (u + .25), b]; blok(Math.min(c[0], c[2]), Math.min(c[1], c[3]), Math.max(c[0], c[2]), Math.max(c[1], c[3]), y + hoog, y); }
        for (const [a, b] of T0) for (const e of [a, b]) S.zet('podhoek_' + s, langsX ? e : a0, y, langsX ? b0 : e, 0, .8, h * 1.7, .8); }
    },
    rond(x, z, y, s, m = 1, h = .5) { S.zet('rond_' + s, x, y, z, 0, m, h / .5, m); R.rond(x, z, 4.5 * m, y + h / 2, { y0: y, vorm: true }); R.rond(x, z, 4 * m, y + h, { y0: y, vorm: true }); },
    /// Galerij op hoogte y (bovenkant) boven vloer y0. hek: [[kant, [open van, tot], ...], ...]; poten: [[x, z], ...].
    galerij(x0, z0, x1, z1, y0, y, s, hek = [], poten = []) {
      for (const [x, sx] of vul(x0, x1)) for (const [z, sz] of vul(z0, z1)) S.zet(s === 'h' ? 'vlonder' : 'balkon', x, y, z, 0, sx, 1, sz); blok(x0, z0, x1, z1, y, y - .32, { dun: true });
      for (const [k, ...open] of hek) { const [a0, b0, a1, b1] = kantlijn([x0, z0, x1, z1], k), lx = k === 'z' || k === 'n', d = k === 'z' || k === 'o' ? -.12 : .12; for (const [a, b] of vrij(lx ? a0 : b0, lx ? a1 : b1, open.map((q) => [...q]))) { for (const [m, q] of vul(a, b)) S.zet(s === 'h' ? 'leuning' : 'hek', lx ? m : a0 + d, y, lx ? b0 + d : m, lx ? 0 : PI / 2, q); if (lx) blok(a, b0 + d - .12, b, b0 + d + .12, y + 1.05, y, { vorm: false }); else blok(a0 + d - .12, a, a0 + d + .12, b, y + 1.05, y, { vorm: false }); } }
      for (const [x, z] of poten) { const n = s === 'h' ? 'stijl' : 'zuilkort', q = (y - y0 - .32) / (s === 'h' ? 2.66 : 2.6); S.zet(n, x, y0, z, 0, 1, q, 1); R.rond(x, z, .3, y - .3, { y0 }); }
    },
    /// Wenteltrap, 3 m omhoog. h = 0: de galerij begint op x + .7 en je stapt erop rond z + 1,15.
    wentel(x, z, y, h = 0) { S.zet('wentel', x, y, z, h); R.rond(x, z, .34, y + 4.2, { y0: y }); for (let k = 0; k < 12; k++) { const a = k * PI / 7.2, [px, pz] = pt(x, z, h, Math.cos(a) * 1.18, -Math.sin(a) * 1.18); R.blok(px, pz, .98, .98, y + .25 * (k + 1), { y0: Math.max(y, y + .25 * (k + 1) - .5), vorm: true }); } },
    /// Rechte trap, 3 m omhoog over 6 m; k = de kant waar hij heen klimt.
    trap(x, z, y, b, k) { const [dx, dz] = RICHT[k], h = { n: 0, z: PI, o: -PI / 2, w: PI / 2 }[k]; for (const [m, q] of vul(-b / 2, b / 2)) S.zet('trap', x + (dx ? 0 : m), y, z + (dx ? m : 0), h, q); for (let i = 0; i < 12; i++) { const d = -2.75 + .5 * i; R.blok(x + dx * d, z + dz * d, dx ? .52 : b, dx ? b : .52, y + .25 * (i + 1), { y0: y, vorm: true }); } },
    /// Bogenrij: zuilen om de 4 m met een boog ertussen.
    bogen(x0, z0, x1, z1, y, k = 0) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 4), lx = z0 === z1; for (let i = 0; i <= n; i++) DOE.stuk('boogzuil' + k, x0 + (x1 - x0) * i / n, y, z0 + (z1 - z0) * i / n, lx ? 0 : PI / 2); for (let i = 0; i < n; i++) S.zet('boogdeel', x0 + (x1 - x0) * (i + .5) / n, y, z0 + (z1 - z0) * (i + .5) / n, lx ? 0 : PI / 2, L / n / 4); },
    gordel(x, z, y, h) { S.zet('gordelboog', x, y, z, h); for (const u of [-3.66, 3.66]) { const [px, pz] = pt(x, z, h, u, 0), q = Math.abs(Math.sin(h)) > .7; R.blok(px, pz, q ? .8 : .7, q ? .7 : .8, y + 5.2, { y0: y }); } },
    nis(k, x, z, y, h) { S.zet('nis' + k, x, y, z, h); for (const u of [-2.3, 2.3]) { const [px, pz] = pt(x, z, h, u, 0); R.rond(px, pz, .34, y + 3.4, { y0: y }); } },
    vensterbank(k, x, z, y, h) { S.zet('vensterbank' + k, x, y, z, h); const q = Math.abs(Math.sin(h)) > .7; R.blok(x, z, q ? .92 : 3.4, q ? 3.4 : .92, y + .5, { y0: y }); for (const u of [-1, 0, 1]) { const [px, pz] = pt(x, z, h, u, .05); zitjes.push({ x: px, y: y + .36, z: pz, h }); } },
    leesbank(k, x, z, y, h) { S.zet('leesbank' + k, x, y, z, h); for (let i = 0; i < 13; i++) { const a = (-50 + i * 23.4) * PI / 180, [px, pz] = pt(x, z, h, Math.cos(a) * 2.55, -Math.sin(a) * 2.55); R.rond(px, pz, .42, y + .48, { y0: y }); if (i % 2) { const [sx, sz] = pt(x, z, h, Math.cos(a) * 2.42, -Math.sin(a) * 2.42); zitjes.push({ x: sx, y: y + .34, z: sz, h: Math.atan2(x - sx, z - sz) }); } } },
    /// De zon met planeten die eromheen draaien.
    hemel(x, z, y) { for (const [n, sn, kx, kz] of [['hemelring0', .22, .38, .1], ['hemelring1', -.31, -.55, .3], ['hemelring2', .47, .9, -.35], ['hemelzon', .15, 0, 0]]) { if (!K[n]) continue; const o = K[n].clone(true), as = new T.Group(); as.position.set(x, y, z); as.rotation.set(kx, 0, kz); as.add(o); W.S.add(as); draait.push({ o, as, sn }); } lampen.push({ x, y: y - .4, z, k: '#ffd98a', s: 40, r: 14 }); },
    lampjes(x0, z0, x1, z1, y, n) { for (let i = 0; i < n; i++) S.zet('randlamp', x0 + (x1 - x0) * i / Math.max(1, n - 1), y, z0 + (z1 - z0) * i / Math.max(1, n - 1), 0); },
    brug(x, z, y) { S.zet('brugje', x, y, z, 0); for (let i = 0; i < 9; i++) { const u = -2.4 + i * .6; R.blok(x + u, z, .62, 1.6, y + .11 + .62 * (1 - (u / 2.75) ** 2), { y0: y, vorm: true }); } for (const v of [-.86, .86]) R.blok(x, z + v, 5, .1, y + 1.3, { y0: y + .2 }); },
    ballenbak(x, z, y) { S.zet('ballenbak', x, y, z, 0); R.rond(x, z, 2.62, y + .24, { y0: y, vorm: true, ballen: true }); for (let i = 0; i < 20; i++) { const a = i * PI / 10; R.rond(x + Math.cos(a) * 2.42, z + Math.sin(a) * 2.42, .2, y + .5, { y0: y }); } },
    vijver(x, z, y) { S.zet('vijver', x, y, z, 0); for (let i = 0; i < 26; i++) { const a = i * PI / 13, q = 1 + .10 * Math.sin(2 * a + .6) + .05 * Math.sin(3 * a), px = 3.2 * q * Math.cos(a), pz = -2.28 * q * Math.sin(a); if (Math.abs(pz) > .95) R.rond(x + px, z + pz, .3, y + .295, { y0: y }); /* je mag het water in; bewoners lopen eromheen */ } },
    waterval(x, z, y) { S.zet('waterval', x, y, z, 0); for (const [u, v, b, d, h] of [[-1.35, .5, 1.5, 2, .8], [1.35, .55, 1.5, 1.9, 1.5], [0, .95, 1.7, 1.3, 2.3], [-1.2, 1.1, 1.3, .9, 1.6]]) R.blok(x + u, z - v, b, d, y + h, { y0: y, vorm: true }); lampen.push({ x, y: y + 1.4, z: z + 1.2, k: '#8fe0ff', s: 14, r: 7 }); },
    /// Hangmanden: [x, y, z], met een touw tot aan het dak.
    manden(L) { L.forEach(([x, y, z], i) => { HG.zet('hangmand', x, y, z, i * 2.1); HG.zet('hangdraad', x, y + 1, z, 0, 1, dak(x, z, y) - y - .9, 1); }); },
    /// Planten in de volle grond of in een kuip: [naam, x, z, draai, schaal]; je loopt door de bladeren, niet door de stam.
    planten(L, y) { for (const [n, x, z, h = 0, s = 1] of L) { S.zet(n, x, y, z, h, s, s, s); if (n === 'reuzenplant') R.rond(x, z, .5 * s, y + .6 * s, { y0: y }); else if (n === 'bananenplant') R.rond(x, z, .24 * s, y + 3 * s, { y0: y }); } },
    /// Plantenmuren: [x, z, draai, soort]
    plantmuren(L, y) { for (const [x, z, h, k] of L) S.zet('plantmuur' + k, x, y, z, h); },
    lantaarns(L, balk) { L.forEach(([x, y, z, k], i) => { HG.zet('hang' + k, x, y, z, i * 1.7); HG.zet('hangdraad', x, y + .6, z, 0, 1, balk - y - .6, 1); }); },
    // ---- de zolder. Het dak loopt van de goot (x 44 en 70) met 42 graden omhoog naar de nok op x = 57.
    /// Houten zoldering: wat je beneden boven je ziet. De vloer erop komt uit P.vloeren.
    plafond(x0, z0, x1, z1, y) { for (const [x, sx] of vul(x0, x1)) for (const [z, sz] of vul(z0, z1)) S.zet('vlonder', x, y - .02, z, 0, sx, 1, sz); },
    hekje(x0, z0, x1, z1, y) { const lx = z0 === z1; for (const [m, q] of lx ? vul(x0, x1) : vul(z0, z1)) S.zet('leuning', lx ? m : x0, y, lx ? z0 : m, lx ? 0 : PI / 2, q); blok(lx ? x0 : x0 - .12, lx ? z0 - .12 : z0, lx ? x1 : x0 + .12, lx ? z0 + .12 : z1, y + 1.05, y, { vorm: false }); },
    zoldergevel(x, z, y) { S.zet('zgevel', x, y, z, 0); },
    noklijst(x, z0, z1, y) { for (const [m, q] of vul(z0, z1)) S.zet('znok', x, y, m, PI / 2, q); },
    /// Knieschot: waar het dak te laag wordt om te staan, staan kastjes. k = de kant waar ze naartoe kijken.
    knieschot(x, z0, z1, y, k) { const h = RICHT[k][2]; for (const [m, q] of vul(z0, z1)) S.zet('zknie', x, y, m, h, q); if (k === 'o') blok(x - 2.4, z0, x + .1, z1, y + 3.6, y, { vorm: false }); else blok(x - .1, z0, x + 2.4, z1, y + 3.6, y, { vorm: false }); /* tot boven het dak, zodat de camera er niet overheen naar buiten zwaait */ },
    /// Dakraam in het schuine vlak, met aan de buitenkant een dakkapel; overdag valt er licht door naar binnen.
    dakraam(x, z, y) { const w = x < 57, u = 13 - Math.abs(x - 57), h = u * .9; S.zet('zraam', x, y + h - .12, z, w ? 0 : PI); groep('dak', x, z, x, z).zet('zkapel', x + (w ? -.5 : .5), y + h - .1, z, w ? 0 : PI); lampen.push({ x: x + (w ? 1 : -1), y: y + h - 1.6, z, k: '#cfeaff', s: 18, r: 9 }); },
    hanglamp(x, z, y) { S.zet('zlamp', x, y, z, 0); S.zet('ztouw', x, y + .8, z, 0, 1, Math.max(.2, 12 + (13 - Math.abs(x - 57)) * .9 - .4 - y - .8), 1); lampen.push({ x, y: y + .2, z, k: '#ffcf8a', s: 30, r: 13 }); },
    glij(punten) { glij.push(punten); },
    stuk(n, x, y, z, h = 0, s = 1) { S.zet(n, x, y, z, h, s, s, s); const c = BOTS[n] || BOTS[n.replace(/\d$/, '')]; if (c?.length === 2) R.rond(x, z, c[0] * s, y + c[1] * s, { y0: y }); },
  };
  for (const [n, ...a] of P.vormen || []) { S = groep('los', 0, 0, 0, 0); F = groep('vloer', 0, 0, 0, 0); HG = groep('hang', 0, 0, 0, 0); if (!DOE[n]) { console.error('vorm onbekend: ' + n); continue; } DOE[n](...a); }
  gang.af();
  return { draait, glij, kijkjes: gang.kijkjes, stap(dt, t) { for (const q of draait) q.o.rotation.y = t * q.sn; } };
}
