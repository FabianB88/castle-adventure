// De bazen van de Speelgoedzolder. Niemand gaat dood: Lapje wil gewoon geaaid worden, maar voor een muis ziet dat er heel anders uit dan voor een reus. Je verslaat ze met de regel van deze wereld: van maat wisselen, op het goede moment.
import { DING } from './dingen.js'; import { DT } from './loop.js'; import { zwiep, doelOpen } from './bazen.js'; 
const isReus = (P) => (P?.b.maat || 1) > 1.5;
const { hypot, sin, cos, atan2, min, abs, floor, PI } = Math, klem = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, hoek = (a) => atan2(sin(a), cos(a)), draai = (s, naar, v) => { s.h += klem(hoek(naar - s.h), -v * DT, v * DT); };
/// Lapje de lappenpoes. r, hoog: haar lijf. v: hoe hard ze sluipt per leven. hurk: zo lang wiebelt ze voor ze springt. lucht: zo lang duurt haar sprong. raak: wie zo dichtbij staat als ze landt, krijgt haar op zijn kop. aai: zo lang ligt ze op haar rug.
export const LAPJE = { r: 1.7, hoog: 2.1, v: { 3: 2.7, 2: 3.3, 1: 3.9 }, hurk: { 3: 1, 2: .85, 1: .75 }, lucht: .9, ver: 10, raak: 2.3, ziet: 6.4, aai: 4.2, bij: 3.6, top: 3.6 };
/// De Opwinder. doos: halve breedte. hoog: hoogte van de doos. uit: hoe hoog zijn kin hangt als hij uit de doos is. op: zo lang moet een muis rennen. schud: om de zoveel tellen schudt hij de doos. mik: waarschuwing voor een bons. reik: zo ver komt zijn hoofd.
export const WINDER = { doos: 2.6, hoog: 2.4, kop: 1.5, kophoog: 2, uit: 3.6, rad: 1.7, op: { 3: 3, 2: 3.6, 1: 4.2 }, schud: { 3: 4.6, 2: 4, 1: 3.4 }, mik: { 3: .95, 2: .8, 1: .7 }, reik: 9.6, golf: 8, ver: 11 };
const naaste = (K, d, kan) => { const s = d.s; let P = null, m = 1e9; for (const q of K.spelers) { if (!K.actief(q) || q.klaar || !kan(q) || abs(q.b.y - d.y) > 7 || hypot(q.b.x - d.x, q.b.z - d.z) > d.R + 2) continue; const l = hypot(q.b.x - d.x - s.x, q.b.z - d.z - s.z); if (l < m) { m = l; P = q; } } return P && { P, l: m }; };
Object.assign(DING, {
  poes: { ver: 90, altijd: true,
    maak(K, d) { K.poes = d; d.R ??= 12; d.bereik = d.R + 4; d.o = K.R.bij({ x: d.x, z: d.z, y0: d.y, y1: d.y + LAPJE.hoog, r: LAPJE.r, bol: .5, ding: d, los: true, baan: () => ({ x: d.s.x || 0, z: d.s.z || 0, y: d.s.y || 0 }) }); },
    begin: () => ({ fase: 'slaap', t: 0, leven: 3, x: 3, z: 0, y: 0, h: -PI / 2, v: 0, hop: 2.4, dx: 0, dz: 0, ax: 0, az: 0, schijn: 0, n: 0, open: 0, loop: 0, rug: 0, blij: -9 }),
    na(K, d) { const f = d.s.fase; d.o.aan = f !== 'hup' && f !== 'bloei'; },
    /// Ligt ze op haar rug, klaar om geaaid te worden?
    week: (s) => s.fase === 'aai',
    aaien(K, d, P) { const s = d.s; if (s.fase !== 'aai') return; s.leven--; s.t = 0; s.blij = K.t; K.meld('poesaai', { d, P, leven: s.leven }); s.fase = s.leven <= 0 ? 'bloei' : 'knor'; },
    stap(K, d) { const s = d.s, f = s.fase, L = s.leven, klein = naaste(K, d, (q) => !isReus(q)), groot = naaste(K, d, isReus); s.t += DT; const ga = (n) => { s.fase = n; s.t = 0; }, naar = (Q) => atan2(Q.P.b.x - d.x - s.x, Q.P.b.z - d.z - s.z); let v = 0;
      if (f === 'slaap') { if (klein || groot) { const Q = klein || groot; if (hypot(Q.P.b.x - d.x, Q.P.b.z - d.z) < d.R - .6) { ga('wakker'); K.meld('poeswakker', { d }); } } }
      else if (f === 'wakker') { if (klein || groot) draai(s, naar(klein || groot), 4); if (s.t > 1.4) ga('sluip'); }
      // sluipen: ze houdt afstand, en voor een reus is ze schuw
      else if (f === 'sluip') { if (groot && groot.l < LAPJE.ziet + 1 && !(klein && klein.l < groot.l)) { draai(s, naar(groot) + PI + (hypot(s.x, s.z) > d.R - 3.4 ? 1.3 : 0), 7); v = 6.2; }
        else if (klein) { draai(s, naar(klein), 4.5); v = klein.l > 6.2 ? LAPJE.v[L] : klein.l < 4.4 ? -1.6 : 0; s.hop -= DT; if (s.hop <= 0 && klein.l < LAPJE.ver) { s.schijn = L === 1 ? 1 : 0; ga('hurk'); K.meld('poeshurk', { d }); } } }
      // wiebelen met haar achterste: nu weet je dat ze komt
      else if (f === 'hurk') { const Q = klein || groot; if (Q && s.t < LAPJE.hurk[L] - .2) { draai(s, naar(Q), 8); s.dx = Q.P.b.x - d.x; s.dz = Q.P.b.z - d.z; } if (s.t > LAPJE.hurk[L]) { if (s.schijn) { s.schijn = 0; s.t = LAPJE.hurk[L] - .5; K.meld('poesschijn', { d }); } else { const l = hypot(s.dx, s.dz), m = d.R - LAPJE.r - .4; if (l > m) { s.dx *= m / l; s.dz *= m / l; } s.ax = s.x; s.az = s.z; ga('hup'); K.meld('poeshup', { d }); } } }
      else if (f === 'hup') { const q = min(1, s.t / LAPJE.lucht); s.x = s.ax + (s.dx - s.ax) * q; s.z = s.az + (s.dz - s.az) * q; s.y = LAPJE.top * 4 * q * (1 - q); if (q >= 1) { s.y = 0; K.meld('poesland', { d, x: d.x + s.x, y: d.y, z: d.z + s.z }); const R = groot && hypot(groot.P.b.x - d.x - s.x, groot.P.b.z - d.z - s.z) < LAPJE.ziet;
          for (const P of K.spelers) { const b = P.b; if (K.actief(P) && !isReus(P) && abs(b.y - d.y) < 1.3 && hypot(b.x - d.x - s.x, b.z - d.z - s.z) < LAPJE.raak) K.raakt(P, d.x + s.x, d.z + s.z, 9); }
          if (R) { ga('aai'); K.meld('poesrug', { d }); } else { s.n++; if (L <= 2 && s.n % 2) { s.schijn = 0; ga('hurk'); K.meld('poeshurk', { d }); } else { ga('mis'); } } } }
      else if (f === 'mis') { if (s.t > 1) { s.hop = { 3: 2.6, 2: 2.2, 1: 1.8 }[L]; ga('sluip'); } }
      else if (f === 'aai') { for (const P of K.spelers) { const b = P.b; if (!K.actief(P) || !isReus(P) || hypot(b.x - d.x - s.x, b.z - d.z - s.z) > LAPJE.bij + b.r || abs(b.y - d.y) > 4) continue; if (K.slaat(P) || b.staat === 'stamp' || b.staat === 'plat') { this.aaien(K, d, P); break; } } if (s.fase === 'aai' && s.t > LAPJE.aai) { s.hop = 2; ga('sluip'); K.meld('poesop', { d }); } }
      else if (f === 'knor') { if (s.t > 2) { s.hop = 2.2; s.n = 0; ga('sluip'); K.meld('poesop', { d }); } }
      else if (f === 'bloei') { s.x *= 1 - 2 * DT; s.z *= 1 - 2 * DT; if (s.t > 1.6 && !s.open) { s.open = 1; zwiep(K, d.x, d.z, 6, 4, 10); doelOpen(K); K.meld('baasbloei', { d }); } }
      s.v += klem(v - s.v, -14 * DT, 14 * DT); if (f === 'sluip' || f === 'mis') { s.x += sin(s.h) * s.v * DT; s.z += cos(s.h) * s.v * DT; const l = hypot(s.x, s.z), m = d.R - LAPJE.r - .3; if (l > m) { s.x *= m / l; s.z *= m / l; } s.loop += abs(s.v) * DT; } s.rug += ((f === 'aai' || f === 'knor' ? 1 : 0) - s.rug) * klem(8 * DT); this.na(K, d); } },
  /// De Opwinder: een duveltje in een doos zo hoog als een huis. Een muis rent in het rad en windt hem op, een reus duwt hem terug in zijn doos. Per leven ligt er een deksel meer op: die tikt een reus er eerst af.
  opwinder: { ver: 100, altijd: true,
    maak(K, d) { K.opwinder = d; d.R ??= 13; d.bereik = d.R + 4; const q = WINDER.doos; d.o = [K.R.bij({ x: d.x, z: d.z, y0: d.y - 1, y1: d.y + WINDER.hoog, hx: q, hz: q, rond: .3, ding: d, los: true }), /* zijn hoofd op de veer */ K.R.bij({ x: d.x, z: d.z, y0: d.y, y1: d.y + 1, r: WINDER.kop, bol: .5, ding: d, los: true, baan: () => ({ x: d.s.kx || 0, z: d.s.kz || 0, y: d.s.ky || 0 }) })]; d.rad = [d.x, d.y, d.z + q + WINDER.rad]; K.R.bij({ x: d.rad[0], z: d.rad[2], y0: d.y - 1, y1: d.y + .12, hx: 1.3, hz: .8, ding: d, los: true }); },
    begin: () => ({ fase: 'slaap', t: 0, leven: 3, deksel: 0, wind: 0, draai: 0, kx: 0, kz: 0, ky: 0, mx: 0, mz: 0, bons: -9, bx: 0, bz: 0, g: 99, hop: 0, n: 0, open: 0, au: -9, tik: 0 }),
    na(K, d) { const s = d.s; d.o[1].aan = s.ky > WINDER.hoog - .6 && s.fase !== 'bloei'; d.o[1].y1 = d.y + s.ky + WINDER.kophoog; d.o[1].y0 = d.y + s.ky - .3; },
    /// Kan een reus hem nu terugduwen?
    week: (s) => s.fase === 'uit' || s.fase === 'moe',
    stap(K, d) { const s = d.s, f = s.fase, L = s.leven, ga = (n) => { s.fase = n; s.t = 0; }; s.t += DT; let top = 0, P = null, m = 1e9; for (const q of K.spelers) { if (!K.actief(q) || q.klaar || abs(q.b.y - d.y) > 12) continue; const l = hypot(q.b.x - d.x, q.b.z - d.z); if (l < d.R + 2 && l < m) { m = l; P = q; } }
      if (f === 'slaap') { if (P && m < d.R - .6) { ga('dicht'); s.deksel = 0; s.hop = 2.6; K.meld('winderwakker', { d }); } }
      // dicht: wind hem op in het rad. Af en toe schudt hij zijn doos, en dan gaat er een ring over de vloer
      else if (f === 'dicht') { let duw = 0; if (!s.deksel) for (const q of K.spelers) { const b = q.b; if (!K.actief(q) || (b.maat || 1) > .7 || !b.grond || hypot(b.x - d.rad[0], b.z - d.rad[2]) > 1.25) continue; if (abs(q.in.x) > .4) { duw = 1; b.vx *= 1 - 10 * DT; b.x += (d.rad[0] - b.x) * min(1, 9 * DT); b.z += (d.rad[2] - b.z) * min(1, 9 * DT); } }
        s.draai += ((duw ? 1 : 0) - s.draai) * min(1, 6 * DT); s.wind = klem(s.wind + (duw ? DT / WINDER.op[L] : -DT * .05)); const tk = floor(s.wind * 12); if (tk > s.tik) K.meld('windertik', { d, n: tk }); s.tik = tk; s.hop -= DT; if (s.hop <= 0) { s.hop = WINDER.schud[L]; s.g = WINDER.doos; s.bx = s.bz = 0; K.meld('winderschud', { d }); } if (s.wind >= 1) { ga('hup'); K.meld('winderhup', { d }); } }
      else if (f === 'hup') { top = WINDER.uit * (1 - Math.exp(-s.t * 6) * cos(s.t * 11)); if (s.t > 1.3) { ga('uit'); s.hop = 1.2; s.n = 0; } }
      // uit: hij zwaait en bonkt met zijn hoofd op de vloer. Na drie keer hangt hij even moe over de rand
      else if (f === 'uit') { top = WINDER.uit; s.hop -= DT; if (s.hop <= 0 && P) { s.bx = P.b.x - d.x; s.bz = P.b.z - d.z; const l = hypot(s.bx, s.bz) || 1, w = klem(l, WINDER.doos + 1.6, WINDER.reik); s.bx *= w / l; s.bz *= w / l; ga('mik'); K.meld('windermik', { d }); } }
      else if (f === 'mik') { top = WINDER.uit + .8 * klem(s.t / .5); if (s.t > WINDER.mik[L]) { ga('bonk'); } }
      else if (f === 'bonk') { const q = s.t < .22 ? s.t / .22 : s.t < .75 ? 1 : 1 - (s.t - .75) / .5; s.mx = s.bx * klem(q); s.mz = s.bz * klem(q); top = WINDER.uit + (.3 - WINDER.uit) * klem(q); if (s.t >= .22 && s.bons < K.t - .8) { s.bons = K.t; s.g = .4; K.meld('winderbonk', { d, x: d.x + s.bx, y: d.y, z: d.z + s.bz }); for (const q_ of K.spelers) if (K.actief(q_) && hypot(q_.b.x - d.x - s.bx, q_.b.z - d.z - s.bz) < WINDER.kop + .5 && q_.b.y < d.y + 2) K.raakt(q_, d.x + s.bx, d.z + s.bz, 9); } if (s.t > 1.25) { s.n++; s.mx = s.mz = 0; if (s.n >= 3) { ga('moe'); K.meld('windermoe', { d }); } else { ga('uit'); s.hop = { 3: 1.3, 2: 1, 1: .8 }[L]; } } }
      else if (f === 'moe') { top = WINDER.uit - 1.6 + .2 * sin(s.t * 3); if (s.t > 7) { ga('terug'); K.meld('winderterug', { d }); } }
      else if (f === 'terug' || f === 'au') { top = WINDER.uit * (1 - klem(s.t / .35)); if (s.t > (f === 'au' ? 1.6 : 1)) { s.wind = 0; s.tik = 0; s.hop = 2.2; s.deksel = f === 'au' ? 3 - L : 0; ga('dicht'); if (s.deksel) K.meld('winderdeksel', { d, n: s.deksel }); } }
      else if (f === 'bloei') { top = WINDER.uit * (.6 + .3 * sin(s.t * 4)); if (s.t > 1.8 && !s.open) { s.open = 1; zwiep(K, d.x, d.z + 9, 5, 4, 10); doelOpen(K); K.meld('baasbloei', { d }); } }
      const k = f === 'bonk' ? 1 : min(1, 8 * DT); s.ky += (top - s.ky) * (f === 'hup' ? 1 : k); s.kx += (s.mx - s.kx) * k; s.kz += (s.mz - s.kz) * k;
      // de ring over de vloer: springen
      if (s.g < 24) { const o = s.g; s.g += WINDER.golf * DT; for (const q of K.spelers) { const b = q.b; if (!K.actief(q) || q.klaar || !b.grond || b.y > d.y + .5 || b.y < d.y - 1 || (b.maat || 1) > 1.5) continue; const l = hypot(b.x - d.x - s.bx, b.z - d.z - s.bz); if (l > o - .1 && l < s.g + .2 && s.g < WINDER.ver && hypot(b.x - d.rad[0], b.z - d.rad[2]) > 1.4) K.raakt(q, d.x + s.bx, d.z + s.bz, 7); } }
      this.na(K, d); },
    /// Een reus stampt: op zijn doos tikt hij een deksel los, op zijn hoofd duwt hij hem terug.
    golf(K, d, l, dy, r, wie, nat, x, z, y) { const s = d.s; if (!isReus(wie)) return; if (s.fase === 'dicht' && s.deksel && hypot(x - d.x, z - d.z) < WINDER.doos + 4.4) { s.deksel--; K.meld('winderplop', { d, n: s.deksel }); return; }
      if (this.week(s) && hypot(x - d.x - s.kx, z - d.z - s.kz) < WINDER.kop + 1.6 && y > d.y + s.ky - .5) { s.leven--; s.au = K.t; s.t = 0; s.mx = s.mz = 0; s.fase = s.leven > 0 ? 'au' : 'bloei'; K.meld('winderau', { d, leven: s.leven, P: wie }); } } },
});
