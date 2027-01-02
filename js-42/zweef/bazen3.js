// De bazen van de Uurwerkhoogte. Weer gaat er niemand dood: ze komen tot rust. En ze zijn alleen op te lossen met de regel van deze wereld: een stamp keert de slag om.
import { DING } from './dingen.js'; import { stuiter, DT } from './loop.js'; import { naaste } from './beesten.js'; import { zwiep, doelOpen } from './bazen.js'; import { werp, vallen, BAL } from './bazen2.js'; import { RAD, RAND } from './uurwerk.js';
const { hypot, sin, cos, atan2, min, abs, PI, sign, round } = Math, TAU = PI * 2, klem = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, hoek = (a) => atan2(sin(a), cos(a)), draai = (s, naar, v) => { s.h += klem(hoek(naar - s.h), -v * DT, v * DT); };
/// Brom de Bromtol. uit: zo lang moet de schijf tegen hem in draaien voor hij gaat wiebelen. wiebel: zo lang ligt hij daarna scheef.
export const TOL = { r: 1.95, hoog: 3.7, uit: { 3: 3, 2: 3.4, 1: 3.6 }, wiebel: { 3: 6.5, 2: 5.6, 1: 5 }, snel: { 3: 3.6, 2: 4.2, 1: 4.8 }, hop: { 2: 4.6, 1: 4 }, golf: 8.5 };
const KLEIN = {}; for (let i = 0; i < 3; i++) Object.assign(KLEIN, { [`k${i}t`]: 9, [`k${i}x`]: 0, [`k${i}z`]: 0, [`k${i}h`]: 0 });
/// Mevrouw Koekoek. ARM: zo ver zit ze van het midden als ze buiten is. laag en hoog: bovenkant van de lange en de korte wijzer boven de plaat.
export const KLOK = { R: 13, arm: 11.2, huis: 13.9, laag: .9, hoog: 2.5, poort: 9, uit: { 3: 5.6, 2: 5.2, 1: 6 }, lam: { 3: 7, 2: 6.2, 1: 5.6 } };
const uurHoek = (u) => u * PI / 6;
Object.assign(DING, {
  bromtol: { ver: 90, altijd: true,
    maak(K, d) { K.bromtol = d; d.bereik = 15; d.R = RAD.xl.r; const lijf = { T: {} }, mee = () => ({ x: d.s.x || 0, z: d.s.z || 0, y: d.s.y || 0 });
      d.o = K.R.bij({ x: d.x, z: d.z, y0: d.y + 2.5, y1: d.y + TOL.hoog, r: 1.15, bol: .3, ding: d, los: true, baan: () => { const s = d.s, k = s.kn || 0; return { x: (s.x || 0) + sin(s.h || 0) * 2.5 * k, z: (s.z || 0) + cos(s.h || 0) * 2.5 * k, y: (s.y || 0) - 1.75 * k }; } });
      d.lijf = K.R.bij({ x: d.x, z: d.z, y0: d.y, y1: d.y + 2.5, r: TOL.r, ding: lijf, los: true, baan: mee }); },
    begin: () => ({ fase: 'slaap', t: 0, leven: 3, x: 3.4, z: 0, y: 0, vx: 0, vz: 0, vy: 0, h: -PI / 2, kant: 1, toer: 0, kn: 0, deuk: 9, open: 0, hop: 0, lucht: 0, g: 99, gx: 0, gz: 0, spin: 0, rust: 0, ...KLEIN }),
    na(K, d) { const b = d.s.fase === 'bloei' && d.s.t > .9; d.o.aan = !b; d.lijf.aan = !b && d.s.fase !== 'wiebel'; },
    /// De schijf draait tegen hem in.
    tegen: (K, d) => K.werken[d.werk].s.v * d.s.kant < -.2,
    stap(K, d) { const s = d.s, w = K.werken[d.werk].s, f = s.fase, P = naaste(K, d.x + s.x, d.y + 1, d.z + s.z, 24, 7), naar = P ? atan2(P.b.x - d.x - s.x, P.b.z - d.z - s.z) : s.h, L = s.leven, tegen = this.tegen(K, d); s.t += DT; s.deuk += DT; let kn = 0, vx = 0, vz = 0;
      if (f === 'slaap') { if (P && hypot(P.b.x - d.x, P.b.z - d.z) < d.R - 1.2) { s.fase = 'wakker'; s.t = 0; s.kant = sign(w.v) || 1; K.meld('tolwakker', { d }); } }
      else if (f === 'wakker') { draai(s, naar, 5); s.toer = klem(s.t / 1.6); if (s.t > 1.7) { s.fase = 'draai'; s.t = 0; s.hop = 1.2; } }
      else if (f === 'draai') { draai(s, naar, 3); const v = TOL.snel[L] * (.45 + .55 * min(1, s.toer)), q = naar + s.kant * .55 * sin(s.t * 1.1); if (P) { vx = sin(q) * v; vz = cos(q) * v; } s.toer = klem(s.toer + (tegen ? -1 / TOL.uit[L] : .4) * DT, 0, 1.2);
        if (tegen !== !!s.rust) { s.rust = +tegen; K.meld(tegen ? 'tolmin' : 'tolplus', { d }); }
        // vanaf zijn tweede leven vecht hij terug: hij springt en keert de schijf zelf weer om
        if (L < 3 && s.y === 0 && s.vy === 0) { s.hop -= tegen ? DT : DT * .25; if (s.hop <= 0) { s.fase = 'hurk'; s.t = 0; K.meld('tolhurk', { d }); } } if (s.toer <= 0) { s.fase = 'wiebel'; s.t = 0; s.h = naar; K.meld('tolwiebel', { d }); } }
      else if (f === 'hurk') { if (s.t > .75) { s.fase = 'hop'; s.t = 0; s.vy = 15; K.meld('tolhop', { d }); } }
      else if (f === 'hop') { s.vy -= 38 * DT; s.y += s.vy * DT; if (P && s.vy > -4) { vx = sin(naar) * 5; vz = cos(naar) * 5; } if (s.y <= 0 && s.vy < 0) { s.y = 0; s.vy = 0; s.g = TOL.r; s.gx = s.x; s.gz = s.z; s.deuk = 0; s.fase = 'draai'; s.t = 0; s.hop = TOL.hop[L]; K.meld('tolbonk', { d, x: d.x + s.x, y: d.y, z: d.z + s.z }); K.golf(d.x + s.x, d.y, d.z + s.z, 9, null, false); if (L === 1) for (let i = 0; i < 3; i++) Object.assign(s, { [`k${i}t`]: 0, [`k${i}x`]: s.x, [`k${i}z`]: s.z, [`k${i}h`]: naar + PI / 3 + i * TAU / 3 }); } }
      else if (f === 'wiebel') { kn = klem(s.t / .5) * klem((TOL.wiebel[L] - s.t) / .5); const r = hypot(s.x, s.z), a = atan2(s.x, s.z) + w.v * RAND / d.R * DT; s.x = sin(a) * r; s.z = cos(a) * r; s.h += w.v * RAND / d.R * DT; if (s.t > TOL.wiebel[L]) { s.fase = 'draai'; s.t = 0; s.toer = .75; s.hop = 1.6; s.kant = sign(w.v) || 1; K.meld('tolplus', { d }); } }
      else if (f === 'au') { kn = 1 - klem(s.t / .8); s.toer = klem((s.t - 1) / 1.2); if (s.t > 2.4) { s.fase = 'draai'; s.t = 0; s.hop = 2.2; s.toer = 1; s.kant = sign(w.v) || 1; s.rust = 0; K.meld('tolkant', { d }); } }
      else if (f === 'bloei') { kn = 0; w.vast = 1; s.x *= 1 - 2 * DT; s.z *= 1 - 2 * DT; if (s.t > 1.8 && !s.open) { s.open = 1; zwiep(K, d.x, d.z, 6, 4, 10); doelOpen(K); K.meld('baasbloei', { d }); } }
      const k = klem(8 * DT, 0, 1); s.vx += klem(vx - s.vx, -9 * DT, 9 * DT); s.vz += klem(vz - s.vz, -9 * DT, 9 * DT); if (f !== 'wiebel' && f !== 'bloei') { s.x += s.vx * DT; s.z += s.vz * DT; const r = hypot(s.x, s.z), m = d.R - TOL.r - .3; if (r > m) { s.x *= m / r; s.z *= m / r; const u = (s.vx * s.x + s.vz * s.z) / m; if (u > 1.5) { K.meld('tolrand', { d }); s.vx -= s.x / m * u * 1.7; s.vz -= s.z / m * u * 1.7; } } } else s.vx = s.vz = 0;
      s.kn += (kn - s.kn) * k * 2; if (kn === 0 && s.kn < .01) s.kn = 0; s.spin += s.kant * (f === 'slaap' ? 0 : 3 + 19 * s.toer) * (f === 'wiebel' ? .12 : 1) * DT;
      // de schok van zijn sprong: een ring over de schijf, spring eroverheen
      if (s.g < 24) { const o = s.g; s.g += TOL.golf * DT; for (const q of K.spelers) { const b = q.b; if (!K.actief(q) || q.klaar || !b.grond || b.y > d.y + .5 || b.y < d.y - 1) continue; const l = hypot(b.x - d.x - s.gx, b.z - d.z - s.gz); if (l > o - .1 && l < s.g + .25) K.raakt(q, d.x + s.gx, d.z + s.gz, 7); } }
      for (let i = 0; i < 3; i++) { const t = `k${i}t`; if (s[t] > 4) continue; s[t] += DT; s[`k${i}h`] += s.kant * .5 * DT; const x = s[`k${i}x`] += sin(s[`k${i}h`]) * 4.6 * DT, z = s[`k${i}z`] += cos(s[`k${i}h`]) * 4.6 * DT; if (hypot(x, z) > d.R + .5) { s[t] = 9; continue; } if (s[t] > .35) for (const q of K.spelers) if (K.actief(q) && !q.klaar && hypot(q.b.x - d.x - x, q.b.z - d.z - z) < .62 + q.b.r && q.b.y < d.y + .95 && q.b.y > d.y - 1) K.raakt(q, d.x + x, d.z + z, 6); }
      this.na(K, d); },
    land(K, d, P) { const s = d.s, b = P.b, a = atan2(b.x - d.x - s.x, b.z - d.z - s.z); if (s.fase !== 'wiebel') { stuiter(b, 13, true); b.vx = sin(a) * 8; b.vz = cos(a) * 8; s.deuk = 0; K.meld('strakbons', { d, P }); return; } s.leven--; K.klok[2 - s.leven] = true; s.t = 0; s.fase = s.leven > 0 ? 'au' : 'bloei'; s.deuk = 0; stuiter(b, 17, true); b.vx = sin(a) * 6; b.vz = cos(a) * 6; b.vast = .25; K.krijgZaad(10, P, b.x, b.y + 1, b.z); K.meld('baasraak', { d, P, rest: s.leven }); },
    plof(K, d, P) { this.land(K, d, P); },
    raak(K, d, P) { const s = d.s, b = P.b; if (P.klaar || s.open || b.y > d.y + 6) return; if (b.grond && b.op === d.o) { this.land(K, d, P); return; } if ((s.fase === 'draai' || s.fase === 'hop') && b.y < d.y + s.y + 2.4 && b.y + 1.2 > d.y + s.y && hypot(b.x - d.x - s.x, b.z - d.z - s.z) < TOL.r + b.r + .12) K.raakt(P, d.x + s.x, d.z + s.z, 9); } },
  /// De plaat zelf: een klok zo groot als een plein, met in het midden de spil.
  klokplaat: { maak(K, d) { K.R.bij({ x: d.x, z: d.z, y0: d.y - 1.4, y1: d.y, r: KLOK.R + 2.7 }); d.spil = K.R.bij({ x: d.x, z: d.z, y0: d.y, y1: d.y + KLOK.hoog + .3, r: .8, ding: { T: {} }, los: true }); }, begin: () => ({}), stap(K, d) { d.spil.aan = !K.mevrouw?.s.open; } },
  /// Een uurhuisje aan de rand van de plaat: muur en decor. Mevrouw Koekoek komt er telkens uit een ander.
  uurhuis: { maak(K, d) { d.bereik = 0; const h = d.h || 0; K.R.bij({ x: d.x, z: d.z, y0: d.y - .6, y1: d.y + 4.4, hx: 1.7, hz: .8, h, ding: { T: {} }, los: true }); } },
  /// Mevrouw Koekoek woont in de klok. Ze laat zich alleen zien waar de wijzer net geweest is. Keer hem om, dan komt hij terug voordat zij het doorheeft.
  mevrouw: { ver: 120, altijd: true,
    maak(K, d) { K.mevrouw = d; d.bereik = 17; d.lang = K.dingen.find((q) => q.n === 'wijzer' && q.werk === d.werk); d.o = K.R.bij({ x: d.x, z: d.z, y0: d.y + .3, y1: d.y + 1.7, r: 1.15, bol: .35, ding: d, los: true, baan: () => { const s = d.s, a = s.la || 0, r = s.lr || 0; return { x: sin(a) * r, z: cos(a) * r, y: s.ly || 0 }; } }); },
    begin: () => ({ fase: 'slaap', t: 0, leven: 3, n: 0, u: 0, uit: 0, u2: -1, deuk: 9, open: 0, slim: 0, om: -9, la: 0, lr: 0, ly: 0, h: 0, kant: 1, roep: 0, ...BAL }),
    na(K, d) { d.o.aan = d.s.fase === 'lam'; this.tempo(K, d); },
    /// Hoe snel de twee wijzers lopen volgt altijd uit haar leven en haar stand; ook na het terugzetten van een moment.
    tempo(K, d) { const L = d.s.leven, a = K.werken?.[d.werk], b = K.werken?.[d.werk2]; if (a) a.v = L === 1 ? 1.32 : 1; if (b) b.v = L < 3 && d.s.fase !== 'bloei' ? .9 : .0001; },
    wijst: (d) => hoek(d.lang.hoek()),
    /// Het uur waar de wijzer net voorbij is.
    kies(K, d) { const v = K.werken[d.werk].s, a = d.lang.hoek(), k = sign(v.v) || v.dir, u0 = d.s.u; let u = ((round((a - k * .62) / (PI / 6)) % 12) + 12) % 12; for (let i = 0; i < 12 && (u === KLOK.poort || u === u0); i++) u = (u - k + 12) % 12; return u; },
    zoek(K, d, wacht = 0) { const s = d.s; s.fase = 'weg'; s.t = -wacht; s.uit = 0; s.n = 0; },
    stap(K, d) { const s = d.s, w = K.werken[d.werk].s, w2 = K.werken[d.werk2].s, f = s.fase, L = s.leven, A = K.spelers.filter((q) => K.actief(q) && q.wakker && !q.klaar && hypot(q.b.x - d.x, q.b.z - d.z) < KLOK.R); s.t += DT; s.deuk += DT; s.roep += DT; let uit = 0;
      // de korte wijzer doet vanaf haar tweede leven mee, tegen de lange in; in het laatste leven gaat alles sneller
      this.tempo(K, d); w2.dir = -w.dir; w2.vast = w.vast;
      if (f === 'slaap') { if (A.some((q) => hypot(q.b.x - d.x, q.b.z - d.z) < KLOK.R - 1.6)) { s.fase = 'wakker'; s.t = 0; K.meld('koekwakker', { d }); } }
      else if (f === 'wakker') { if (s.t > 1.6) this.zoek(K, d); }
      else if (f === 'weg') { if (s.t > (L === 3 ? 1.1 : .8) && A.length) { s.u = this.kies(K, d); s.fase = 'klop'; s.t = 0; s.slim = L === 1 ? 1 : 0; K.meld('koekklop', { d, u: s.u }); } }
      else if (f === 'klop') { if (s.t > .7) { s.fase = 'uit'; s.t = 0; s.n = 0; s.roep = 0; K.meld('koekuit', { d, u: s.u }); } }
      else if (f === 'uit') { uit = 1; const a = uurHoek(s.u), v = hoek(this.wijst(d) - a), komt = v * (w.v || w.dir) < 0, eieren = 4 - L; if (s.t > .9 + s.n * .8 && s.n < eieren && A.length) { const q = A[(s.n + s.u) % A.length]; werp(K, d, q, s.n); K.meld('koekgooi', { d, i: s.n, u: s.u }); s.n++; }
        // in haar laatste leven heeft ze de wijzer één keer door en wipt ze naar een ander uur
        if (s.slim && komt && abs(v) < .5 && s.t > .5) { s.slim = 0; s.fase = 'wip'; s.t = 0; K.meld('koekwip', { d, u: s.u }); }
        else if (abs(v) < .16 && s.uit > .6 && !w.vast) { s.fase = 'lam'; s.t = 0; s.deuk = 0; s.la = a; s.lr = KLOK.arm; s.kant = sign(w.v) || 1; s.h = a + PI; w.vast = 1; w.v = 0; K.meld('koekklap', { d, u: s.u }); } else if (s.t > KLOK.uit[L]) { this.zoek(K, d); K.meld('koekweg', { d, u: s.u }); } }
      else if (f === 'wip') { if (s.t > .35) { s.u = this.kies(K, d); s.fase = 'uit'; s.t = .2; s.n = 3; s.roep = 0; K.meld('koekuit', { d, u: s.u }); } }
      else if (f === 'lam') { const q = klem(s.t / .55); s.lr = KLOK.arm - 4.2 * q; s.la = uurHoek(s.u) + s.kant * .42 * q; s.ly = 1.6 * (1 - q) + 1.8 * sin(q * PI); w.vast = 1; if (s.t > KLOK.lam[L]) { w.vast = 0; this.zoek(K, d, .4); K.meld('koekweg', { d, u: s.u }); } }
      else if (f === 'au') { s.lr += (KLOK.huis - s.lr) * klem(2.4 * DT); s.ly = 3 * sin(klem(s.t / 1.3) * PI); if (s.t > 1.4) { w.vast = 0; } if (s.t > 1.9) this.zoek(K, d); }
      else if (f === 'bloei') { w.vast = 1; if (s.t > 1.8 && !s.open) { s.open = 1; zwiep(K, d.x, d.z, 6.4, 4, 11); doelOpen(K); K.meld('baasbloei', { d }); } }
      s.uit += klem(uit - s.uit, -5 * DT, 4 * DT); vallen(K, d, 'eiplof'); this.na(K, d); },
    land(K, d, P) { const s = d.s, b = P.b, a = atan2(b.x - d.x - sin(s.la) * s.lr, b.z - d.z - cos(s.la) * s.lr); if (s.fase !== 'lam' || s.t < .5) return; s.leven--; K.klok[2 - s.leven] = true; s.t = 0; s.fase = s.leven > 0 ? 'au' : 'bloei'; s.deuk = 0; stuiter(b, 17, true); b.vx = sin(a) * 5; b.vz = cos(a) * 5; b.vast = .2; K.krijgZaad(12, P, b.x, b.y + 1, b.z); K.meld('baasraak', { d, P, rest: s.leven }); },
    plof(K, d, P) { this.land(K, d, P); }, raak(K, d, P) { if (P.b.grond && P.b.op === d.o) this.land(K, d, P); } },
});
export { uurHoek };
