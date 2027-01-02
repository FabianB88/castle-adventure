// De Zwevende Werelden: de bazen. Geen vijanden om te verslaan maar slaapkoppen om te laten bloeien. Alles rekent met de tijd en met waar de spelers staan, nooit met toeval.
import { DING, snelheidVoor } from './dingen.js'; import { stuiter, DT } from './loop.js'; import { naaste } from './beesten.js';
const { hypot, sin, cos, atan2, min, max, abs, PI } = Math, klem = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, hoek = (a) => atan2(sin(a), cos(a)), zacht = (q) => q * q * (3 - 2 * q), draai = (s, naar, v) => { s.h += klem(hoek(naar - s.h), -v * DT, v * DT); };
/// Iedereen die binnen r op de grond staat, een zwiep naar buiten.
export const zwiep = (K, x, z, r, uit, op, niet = null) => { for (const P of K.spelers) { const b = P.b; if (P === niet || !K.actief(P) || P.klaar || !b.grond) continue; const dx = b.x - x, dz = b.z - z, l = hypot(dx, dz) || 1; if (l > r) continue; b.vx = dx / l * uit; b.vz = dz / l * uit; stuiter(b, op, true); b.vast = .3; } };
/// De bloem onder een baas gaat open: het doel van het level.
export const doelOpen = (K) => { const d = K.dingen.find((q) => q.n === 'doel'); d.s.open = true; d.s.t = K.t; d.T.na(K, d); };
export const PLAN = { 3: ['prik', 'prik', 'rust'], 2: ['veeg', 'prik', 'rust'], 1: ['molen', 'rust'] };
/// Hoe ver de neus rondgezwiept is (0..1) op tijd t, en hoeveel rondjes dat zijn.
export const VEEG = { veeg: { duur: 3.6, rond: 1.55 }, molen: { duur: 5.4, rond: 2.35 } };
const NEUS = 9.6;
/// Rustig op gang, vol door, rustig tot stilstand.
const zwaai = (q) => q < .12 ? q * q / .24 : q > .88 ? 1 - (1 - q) ** 2 / .24 : .06 + (q - .12) / .76 * .88;
Object.assign(DING, {
  /// De Driekrul: een bol zo groot als een huis met drie opgerolde varenneuzen. Een uitgerolde neus is een springplank naar zijn kruin. Stamp of land daarop, drie keer, en hij bloeit.
  driekrul: { ver: 60, altijd: true,
    maak(K, d) { d.bereik = 14; d.o = K.R.bij({ x: d.x, z: d.z, y0: d.y, y1: d.y + 3.5, r: 2.1, bol: .9, ding: d, los: true }); },
    begin: (d) => ({ fase: 'slaap', t: 0, leven: 3, beurt: 0, n: 0, neus: 0, h: d.h ?? -PI / 2, a: 0, a0: 0, kant: 1, px: d.x, py: d.y + 2, pz: d.z, mx: 0, my: 0, mz: 0, deuk: 9, open: 0 }),
    na(K, d) { d.o.aan = !(d.s.fase === 'bloei' && d.s.t > 1.1); },
    stap(K, d) { const s = d.s, C = (r, y, a = s.h) => { s.px = d.x + sin(a) * r; s.py = d.y + y; s.pz = d.z + cos(a) * r; }, P = naaste(K, d.x, d.y, d.z, 15, 9), naar = P ? atan2(P.b.x - d.x, P.b.z - d.z) : s.h, kies = () => { const L = PLAN[s.leven], w = L[s.beurt % L.length]; s.beurt++; s.t = 0; if (w === 'rust') { s.fase = 'rust'; return; } s.neus = s.n++ % s.leven; if (w === 'prik') { s.fase = 'richt'; K.meld('baasricht', { d }); } else { s.fase = 'zwel'; s.wat = w; s.kant = s.n % 2 ? 1 : -1; s.a0 = naar - s.kant * 2.1; K.meld('baaszwel', { d }); } };
      s.t += DT; s.deuk += DT; const f = s.fase;
      if (f === 'slaap') { C(2.6, 2); if (P && hypot(P.b.x - d.x, P.b.z - d.z) < 11.5) { s.fase = 'wakker'; s.t = 0; K.meld('baaswakker', { d }); } }
      else if (f === 'wakker') { draai(s, naar, 3); C(2.6, 2.4); if (s.t > 1.6) { s.beurt = 0; kies(); } }
      else if (f === 'rust') { draai(s, naar, 3); C(2.7, 2.2); if (s.t > 1) kies(); }
      else if (f === 'richt') { if (P && s.t < .62) { draai(s, naar, 7); const l = hypot(P.b.x - d.x, P.b.z - d.z) || 1, r = klem(l, 4.6, 8); s.mx = d.x + (P.b.x - d.x) / l * r; s.mz = d.z + (P.b.z - d.z) / l * r; s.my = d.y; } C(1.9, 3.6 + .3 * min(1, s.t * 2)); if (s.t > .92) { s.fase = 'prik'; s.t = 0; s.h = atan2(s.mx - d.x, s.mz - d.z); K.meld('baasprik', { d }); } }
      else if (f === 'prik') { const q = zacht(klem(s.t / .16)); s.px = d.x + (s.mx - d.x) * q; s.py = d.y + 2.6 * (1 - q) + .35; s.pz = d.z + (s.mz - d.z) * q; if (s.t > .16) { s.fase = 'vast'; s.t = 0; K.meld('baasplof', { d, x: s.mx, y: s.my, z: s.mz }); } }
      else if (f === 'vast' || f === 'lam') { s.px = s.mx; s.py = s.my + .35; s.pz = s.mz; if (s.t > (f === 'lam' ? 3.6 : 2.3)) { s.fase = 'terug'; s.t = 0; } }
      else if (f === 'terug') { const q = zacht(klem(s.t / .5)); s.px = s.mx + (d.x + sin(s.h) * 2.7 - s.mx) * q; s.py = s.my + .35 + 1.9 * q; s.pz = s.mz + (d.z + cos(s.h) * 2.7 - s.mz) * q; if (s.t > .5) kies(); }
      else if (f === 'zwel') { s.h += klem(hoek(s.a0 - s.h), -5 * DT, 5 * DT); const q = zacht(klem((s.t - .35) / .5)); C(2.7 + (NEUS - 2.7) * q, 2.2 * (1 - q) + .45); if (s.t > 1.25) { s.fase = 'veeg'; s.t = 0; s.h = s.a0; K.meld('baasveeg', { d }); } }
      else if (f === 'veeg') { const V = VEEG[s.wat], q = klem(s.t / V.duur); s.a = s.a0 + s.kant * 2 * PI * V.rond * zwaai(q); s.h = s.a; C(NEUS, .45); if (q >= 1) { s.h = hoek(s.a); s.mx = d.x + sin(s.h) * 6.6; s.mz = d.z + cos(s.h) * 6.6; s.my = d.y; s.t = 0; s.fase = s.wat === 'molen' ? 'lam' : 'terug'; if (s.fase === 'lam') K.meld('baaslam', { d }); } }
      else if (f === 'au') { C(2.5, 1.4); if (s.t > 2.3) { s.beurt = 0; kies(); } }
      else if (f === 'bloei') { C(2.4, 1.6); if (s.t > 1.1 && d.o.aan) { d.o.aan = false; } if (s.t > 1.5 && !s.open) { s.open = 1; zwiep(K, d.x, d.z, 9.5, 5, 13); doelOpen(K); K.meld('baasbloei', { d }); } } },
    land(K, d, P) { const s = d.s; if (s.fase === 'slaap' || s.fase === 'au' || s.fase === 'bloei') { stuiter(P.b, 13, true); return; } s.leven--; K.klok[2 - s.leven] = true; s.t = 0; s.fase = s.leven > 0 ? 'au' : 'bloei'; s.deuk = 0; const b = P.b, a = atan2(b.x - d.x, b.z - d.z); stuiter(b, 17, true); b.vx = sin(a) * 6; b.vz = cos(a) * 6; b.vast = .25; zwiep(K, d.x, d.z, 7, 7, 9, P); K.krijgZaad(10, P, b.x, b.y + 1, b.z); K.meld('baasraak', { d, P, rest: s.leven }); },
    plof(K, d, P) { this.land(K, d, P); },
    raak(K, d, P) { const s = d.s, b = P.b, f = s.fase; if (P.klaar) return; if (b.grond && b.op === d.o) { this.land(K, d, P); return; } const dx = b.x - s.px, dz = b.z - s.pz, l = hypot(dx, dz);
      if (f === 'prik' || (f === 'vast' && s.t < .1)) { if (l < 1.25 && b.y < s.py + 1.3 && b.y + b.h > s.py - .6) K.raakt(P, d.x, d.z, 8); }
      else if (f === 'vast' || f === 'lam') { if (l < 1.3 && b.vy < 1 && b.y > s.py + .1 && b.y < s.py + 1.35) { b.y = s.py + 1; stuiter(b, snelheidVoor(7.4) * (P.in.spring ? 1.06 : 1), !P.in.spring); if (P.in.spring) b.houdt = true; s.deuk = 0; P.reeks = 0; K.meld('baasveer', { d, P }); } }
      else if (f === 'veeg') { const x = b.x - d.x, z = b.z - d.z, r = hypot(x, z), q = hoek(atan2(x, z) - s.a); if (r > 2.2 && r < NEUS + .5 && cos(q) > 0 && abs(r * sin(q)) < .55 + b.r && b.y < d.y + 1) K.raakt(P, d.x, d.z, 7); } } },
});
// ---------------------------------------------------------------- Meneer Strak
/// Meneer Strak: een tuinman van geknipte haag die niet tegen bloemen kan. Hij knipt, hij walst, en hij kruipt in een toren van haag.
/// Drie bedrijven, elk met iets wat je al kunt: springen als zijn schaar vastzit, een knop laten opengaan waar hij walst, en alle vier de knoppen tegelijk open voor de toren.
export const HOOG = 3.4, TOREN = 9.4, VAL = .95;
const naarPlek = (s, x, z, v) => { const dx = x - s.x, dz = z - s.z, l = hypot(dx, dz); if (l < v * DT) { s.x = x; s.z = z; return true; } s.x += dx / l * v * DT; s.z += dz / l * v * DT; draai(s, atan2(dx, dz), 9); return false; };
const zakt = (s, naar, v) => { s.top += klem(naar - s.top, -v * DT, v * DT); };
Object.assign(DING, {
  strak: { ver: 80, altijd: true,
    maak(K, d) { d.bereik = 40; d.hx ??= 12; d.hz ??= 7.4; d.o = K.R.bij({ x: d.x, z: d.z, y0: d.y, y1: d.y + HOOG, r: 1.35, ding: d, los: true, baan: () => ({ x: d.s.x - d.x, y: d.s.top - HOOG, z: d.s.z - d.z }) }); },
    begin: (d) => ({ fase: 'sta', t: 0, leven: 3, x: d.x, z: d.z, h: d.h ?? -PI / 2, top: HOOG, n: 0, kant: 1, baan: 0, tx: 0, tz: 0, deuk: 9, open: 0, worp: 0, b0t: 9, b0x: 0, b0z: 0, b1t: 9, b1x: 0, b1z: 0, b2t: 9, b2x: 0, b2z: 0 }),
    na(K, d) { d.o.aan = !(d.s.fase === 'bloei' && d.s.t > 1); },
    /// De knoppen van dit gevecht, en hoeveel er open zijn.
    knoppen: (K) => K.dingen.filter((q) => q.n === 'knop'), staatOpen: (q, t) => q.s.t0 >= 0 && t > q.s.t0 + .25 && t < q.s.uit,
    stap(K, d) { const s = d.s, f = s.fase, P = naaste(K, s.x, s.y ?? d.y, s.z, 34, 12), T = this, begin = () => { s.t = 0; s.n = 0; s.fase = s.leven === 3 ? 'loop' : s.leven === 2 ? 'haal' : 'naartoren'; if (s.fase === 'haal') { s.kant = s.x > d.x ? 1 : -1; s.baan = P ? klem(P.b.z - d.z, -d.hz + 1.6, d.hz - 1.6) : 0; } }; s.t += DT; s.deuk += DT;
      if (f === 'sta') { if (P && hypot(P.b.x - d.x, P.b.z - d.z) < 12.5) { s.fase = 'groet'; s.t = 0; K.meld('strakgroet', { d }); } }
      else if (f === 'groet') { if (P) draai(s, atan2(P.b.x - s.x, P.b.z - s.z), 4); if (s.t > 2.1) begin(); }
      // ---- 1: knippen
      else if (f === 'loop') { zakt(s, HOOG, 5); if (!P) return; const l = hypot(P.b.x - s.x, P.b.z - s.z); draai(s, atan2(P.b.x - s.x, P.b.z - s.z), 5); if (l > 3.6) { s.x = klem(s.x + sin(s.h) * 3.4 * DT, d.x - d.hx + 1.5, d.x + d.hx - 1.5); s.z = klem(s.z + cos(s.h) * 3.4 * DT, d.z - d.hz + 1.5, d.z + d.hz - 1.5); } if ((l < 4.6 && s.t > .7) || s.t > 3.2) { s.fase = 'hef'; s.t = 0; K.meld('strakhef', { d }); } }
      else if (f === 'hef') { if (P && s.t < .55) draai(s, atan2(P.b.x - s.x, P.b.z - s.z), 7); if (s.t > .95) { s.fase = 'knip'; s.t = 0; K.meld('strakknip', { d }); } }
      else if (f === 'knip') { if (s.t > .14) { s.fase = 'klem'; s.t = 0; } } else if (f === 'klem') { zakt(s, 2.15, 9); if (s.t > 2.6) { s.fase = 'trek'; s.t = 0; K.meld('straktrek', { d }); } } else if (f === 'trek') { zakt(s, HOOG, 4); if (s.t > .55) { s.fase = 'loop'; s.t = 0; } }
      // ---- 2: walsen
      else if (f === 'haal') { zakt(s, HOOG, 5); if (naarPlek(s, d.x + s.kant * (d.hx - .6), d.z + s.baan, 7.5) && s.t > .3) { s.fase = 'mik'; s.t = 0; K.meld('strakmik', { d }); } }
      else if (f === 'mik') { draai(s, s.kant > 0 ? -PI / 2 : PI / 2, 9); if (s.t < .5 && P) { s.baan += klem(klem(P.b.z - d.z, -d.hz + 1.6, d.hz - 1.6) - s.baan, -6 * DT, 6 * DT); s.z = d.z + s.baan; } if (s.t > 1.1) { s.fase = 'rol'; s.t = 0; K.meld('strakrol', { d }); } }
      else if (f === 'rol') { const v = min(11, 3 + s.t * 16); s.x -= s.kant * v * DT; const wx = s.x - s.kant * 1.9; for (const q of T.knoppen(K)) if (T.staatOpen(q, K.t) && abs(q.z - s.z) < 2.3 && abs(q.x - wx) < 1.3) { s.fase = 'smak'; s.t = 0; s.tx = s.x - s.kant * 2.2; K.meld('straksmak', { d, q }); return; } if ((s.x - d.x) * -s.kant > d.hx - .6) { s.kant *= -1; s.n++; s.t = 0; if (s.n >= 5) { s.fase = 'hijg'; s.n = 0; K.meld('strakhijg', { d }); } else { s.fase = 'mik'; K.meld('strakmik', { d }); } } }
      else if (f === 'smak') { zakt(s, 1.15, 12); s.x += klem(s.tx - s.x, -7 * DT, 7 * DT); if (s.t > 3.8) { s.fase = 'op'; s.t = 0; } } else if (f === 'hijg') { zakt(s, 2.15, 6); if (s.t > 3) { s.fase = 'op'; s.t = 0; } } else if (f === 'op') { zakt(s, HOOG, 5); if (s.t > .7) { s.fase = 'haal'; s.t = 0; s.kant = s.x > d.x ? 1 : -1; } }
      // ---- 3: de toren
      else if (f === 'naartoren') { if (naarPlek(s, d.x, d.z, 7.5)) { s.fase = 'toren'; s.t = 0; s.worp = 1.6; K.meld('straktoren', { d }); } }
      else if (f === 'toren' || f === 'wankel') { const L = T.knoppen(K), n = L.filter((q) => T.staatOpen(q, K.t)).length; if (P) draai(s, atan2(P.b.x - s.x, P.b.z - s.z), 2.4);
        if (f === 'toren') { zakt(s, TOREN - n * 1.5, 6); s.worp -= DT; if (s.worp <= 0 && P && s.t > 1.4) { const A = K.spelers.filter((q) => K.actief(q) && !q.klaar), q = A[s.n % A.length] || P, i = s.n % 3; s.n++; s.worp = 1.2; s['b' + i + 't'] = 0; s['b' + i + 'x'] = klem(q.b.x + q.b.vx * .35, d.x - d.hx, d.x + d.hx); s['b' + i + 'z'] = klem(q.b.z + q.b.vz * .35, d.z - d.hz, d.z + d.hz); K.meld('strakworp', { d, i }); } if (n >= L.length) { s.fase = 'wankel'; s.t = 0; K.meld('strakwankel', { d }); for (const q of L) q.s.uit = max(q.s.uit, K.t + 5.4); } }
        else { zakt(s, 2.15, 14); if (s.t > 5.4) { s.fase = 'toren'; s.t = 0; s.worp = 1.2; for (const q of L) q.s.uit = min(q.s.uit, K.t); K.meld('straktoren', { d }); } } }
      else if (f === 'au') { zakt(s, HOOG, 3); if (s.t > 2.4) begin(); }
      else if (f === 'bloei') { zakt(s, 1.6, 5); if (s.t > 1 && d.o.aan) d.o.aan = false; if (s.t > 1.8 && !s.open) { s.open = 1; zwiep(K, d.x, d.z, 9.5, 5, 13); doelOpen(K); K.meld('baasbloei', { d }); } }
      // blokken haag die uit de toren vallen
      for (let i = 0; i < 3; i++) { const k = 'b' + i + 't'; if (s[k] > VAL + .5) continue; const o = s[k]; s[k] += DT; if (o < VAL && s[k] >= VAL) { const x = s['b' + i + 'x'], z = s['b' + i + 'z']; K.meld('strakblok', { d, x, y: d.y, z }); for (const q of K.spelers) if (K.actief(q) && hypot(q.b.x - x, q.b.z - z) < 1.3 && q.b.y < d.y + 1.7) K.raakt(q, x, z, 6.5); } } },
    raakbaar: (s) => /^(klem|smak|hijg|wankel)$/.test(s.fase),
    land(K, d, P) { const s = d.s, b = P.b, a = atan2(b.x - s.x, b.z - s.z); if (!this.raakbaar(s)) { stuiter(b, s.fase === 'bloei' ? 12 : 11, true); b.vx = sin(a) * 5; b.vz = cos(a) * 5; s.deuk = 0; K.meld('strakbons', { d, P }); return; } s.leven--; K.klok[2 - s.leven] = true; s.t = 0; s.fase = s.leven > 0 ? 'au' : 'bloei'; s.deuk = 0; stuiter(b, 17, true); b.vx = sin(a) * 6; b.vz = cos(a) * 6; b.vast = .25; zwiep(K, s.x, s.z, 6, 7, 9, P); for (const q of this.knoppen(K)) q.s.uit = min(q.s.uit, K.t); K.krijgZaad(10, P, b.x, b.y + 1, b.z); K.meld('baasraak', { d, P, rest: s.leven }); },
    plof(K, d, P) { this.land(K, d, P); },
    raak(K, d, P) { const s = d.s, b = P.b, dx = b.x - s.x, dz = b.z - s.z; if (P.klaar) return; if (b.grond && b.op === d.o) { this.land(K, d, P); return; } if (b.y > d.y + 1.7) return; const voor = dx * sin(s.h) + dz * cos(s.h), zij = abs(dx * cos(s.h) - dz * sin(s.h)); if ((s.fase === 'knip' || (s.fase === 'klem' && s.t < .06)) && voor > .6 && voor < 6.2 && zij < 1.05 + b.r) K.raakt(P, s.x, s.z, 8); else if (s.fase === 'rol' && voor > .8 && voor < 3 && zij < 1.75 + b.r && b.y < d.y + 1.5) K.raakt(P, s.x, s.z, 9); } },
});
