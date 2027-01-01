// De bazen van de Verffabriek. Niemand gaat dood: Slurp krijgt eindelijk genoeg te drinken, en meneer Bleek ontdekt dat kleur best mooi is. Je verslaat ze met de regel van deze wereld: kleur aan je voeten, en dan stampen.
import { DING } from './dingen.js'; import { stuiter, DT } from './loop.js'; import { naaste } from './beesten.js'; import { zwiep, doelOpen } from './bazen.js'; import { werp, vallen, BAL } from './bazen2.js'; import { stampKleur, verf, ROZE, GEEL, BLAUW, WIT } from './verf.js';
const { hypot, sin, cos, atan2, min, max, abs, PI } = Math, klem = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, hoek = (a) => atan2(sin(a), cos(a)), draai = (s, naar, v) => { s.h += klem(hoek(naar - s.h), -v * DT, v * DT); };
/// Slurp de Spons. hoog: hoe hoog hij is per toestand. reik: zo dichtbij moet je stampen voor hij drinkt. v: hoe hard hij droog achter je aan stapt, per leven.
export const SLURP = { r: 2, hoog: 3.5, blauw: 1.9, plat: .9, lig: 1.8, reik: 5.6, v: { 3: 2.1, 2: 2.7, 1: 3.3 }, zwaar: 10, duizel: 4, ren: 13, golf: 8.5 };
/// Meneer Bleek. ho: zo hoog staat hij per leven (roze haalt 7,7 meter, de wand is 9 meter, drie keer paars haalt 11,6). rust en duur: hoe lang hij bijvult en spuit. straal: zo hoog is de waterstraal.
export const BLEEK = { ho: { 3: 5, 2: 8.8, 1: 10.4 }, zuil: 1.9, plat: 2.7, lang: 2.1, wand: 9.6, v: { 3: .72, 2: .8, 1: .86 }, rust: { 3: 3.4, 2: 3.6, 1: 4.6 }, duur: { 3: 6.5, 2: 6, 1: 5.4 }, straal: .95 };
const KN = { [ROZE]: 'g1', [GEEL]: 'g2', [BLAUW]: 'g3' };
Object.assign(DING, {
  slurp: { ver: 90, altijd: true,
    maak(K, d) { K.slurp = d; d.R ??= 12; d.bereik = d.R + 4; d.o = K.R.bij({ x: d.x, z: d.z, y0: d.y, y1: d.y + SLURP.hoog, r: SLURP.r, bol: .4, ding: d, los: true, baan: () => ({ x: d.s.x || 0, z: d.s.z || 0, y: (d.s.y || 0) - SLURP.hoog + (d.s.ho ?? SLURP.hoog) }) }); },
    begin: () => ({ fase: 'slaap', t: 0, leven: 3, x: 2.6, z: 0, y: 0, vx: 0, vz: 0, vy: 0, h: -PI / 2, kl: 0, g1: 0, g2: 0, g3: 0, ho: SLURP.hoog, n: 0, hop: 3, deuk: 9, open: 0, g: 99, gx: 0, gz: 0, rol: 0 }),
    na(K, d) { d.o.aan = !(d.s.fase === 'bloei' && d.s.t > .9); },
    /// Ligt hij open voor een stamp?
    week: (s) => s.fase === 'blauw' || s.fase === 'duizel' || s.fase === 'plat',
    bonk(K, d, r) { const s = d.s; s.g = SLURP.r; s.gx = s.x; s.gz = s.z; s.deuk = 0; K.meld('slurpbonk', { d, x: d.x + s.x, y: d.y, z: d.z + s.z }); K.golf(d.x + s.x, d.y, d.z + s.z, r, null, false); },
    stap(K, d) { const s = d.s, f = s.fase, L = s.leven, P = naaste(K, d.x + s.x, d.y + 1, d.z + s.z, 30, 9), naar = P ? atan2(P.b.x - d.x - s.x, P.b.z - d.z - s.z) : s.h; s.t += DT; s.deuk += DT; let ho = SLURP.hoog, vx = 0, vz = 0, los = false; const ga = (n) => { s.fase = n; s.t = 0; };
      if (f === 'slaap') { ho = 2.6; if (P && hypot(P.b.x - d.x, P.b.z - d.z) < d.R - 1) { ga('wakker'); K.meld('slurpwakker', { d }); } }
      else if (f === 'wakker') { draai(s, naar, 5); if (s.t > 1.5) { ga('droog'); s.hop = 2.4; } }
      else if (f === 'droog') { draai(s, naar, 3.4); if (P) { vx = sin(s.h) * SLURP.v[L]; vz = cos(s.h) * SLURP.v[L]; } s.hop -= DT; if (s.hop <= 0) { ga('hurk'); K.meld('slurphurk', { d }); } }
      else if (f === 'hurk') { ho = 2.7; draai(s, naar, 4); if (s.t > .7) { ga('hup'); s.vy = 11; } }
      else if (f === 'hup') { los = true; s.vy -= 34 * DT; s.y += s.vy * DT; vx = sin(s.h) * 5; vz = cos(s.h) * 5; if (s.y <= 0 && s.vy < 0) { s.y = 0; s.vy = 0; this.bonk(K, d, 8); ga('droog'); s.hop = L === 3 ? 4.4 : L === 2 ? 3.6 : 3; } }
      else if (f === 'slok') { ho = SLURP.hoog + .5 * sin(min(1, s.t / 1.1) * PI); if (s.t > 1.1) { s.n = 0; ga(s.kl === BLAUW ? 'blauw' : s.kl === GEEL ? 'richt' : 'zak'); K.meld('slurpvol', { d, kl: s.kl }); } }
      else if (f === 'vies') { draai(s, s.h + 1.2 * sin(s.t * 22), 14); if (s.t > 1.1) ga('droog'); }
      else if (f === 'blauw') { ho = SLURP.blauw + .12 * sin(s.t * 5); draai(s, naar, 1.6); if (P) { vx = sin(s.h) * .9; vz = cos(s.h) * .9; } if (s.t > SLURP.zwaar) { s.kl = 0; ga('droog'); s.hop = 2; K.meld('slurpleeg', { d }); } }
      // geel: mikken, rennen, tegen de rand, duizelig
      else if (f === 'richt') { ho = 3.1; draai(s, naar, s.t < .75 ? 7 : 0); s.rol += 14 * DT; if (s.t > 1) { ga('ren'); K.meld('slurpren', { d }); } }
      else if (f === 'ren') { los = true; ho = 3; s.rol += 20 * DT; vx = sin(s.h) * SLURP.ren; vz = cos(s.h) * SLURP.ren; s.vx = vx; s.vz = vz; if (s.t > .2 && hypot(s.x, s.z) > d.R - SLURP.r - .35 && s.x * vx + s.z * vz > 0) { ga('duizel'); s.n++; s.vx = s.vz = 0; K.meld('slurpbots', { d }); } else if (s.t > 2.6) ga('richt'); }
      else if (f === 'duizel') { ho = SLURP.lig; if (s.t > SLURP.duizel) { if (s.n >= 3) { s.kl = 0; ga('droog'); s.hop = 2; K.meld('slurpleeg', { d }); } else ga('richt'); } }
      // roze: drie hoge sprongen, en dan plat als een pannenkoek
      else if (f === 'zak') { ho = 2.2; draai(s, naar, 6); if (s.t > .55) { ga('spring'); s.vy = 20; K.meld('slurpspring', { d }); } }
      else if (f === 'spring') { los = true; ho = SLURP.hoog + .5; s.vy -= 36 * DT; s.y += s.vy * DT; if (P && s.vy > -7) { const l = hypot(P.b.x - d.x - s.x, P.b.z - d.z - s.z), v = min(8.5, l * 2.6); vx = sin(naar) * v; vz = cos(naar) * v; draai(s, naar, 5); } if (s.y <= 0 && s.vy < 0) { s.y = 0; s.vy = 0; s.n++; this.bonk(K, d, 9); ga(s.n >= 3 ? 'plat' : 'zak'); if (s.n >= 3) K.meld('slurpplat', { d }); } }
      else if (f === 'plat') { ho = SLURP.plat; if (s.t > SLURP.duizel) { s.kl = 0; ga('droog'); s.hop = 2; K.meld('slurpleeg', { d }); } }
      else if (f === 'au') { ho = 2.6 + .9 * klem(s.t / 1.2); if (s.t > 1.7) { s.kl = 0; ga('droog'); s.hop = 1.6; } }
      else if (f === 'bloei') { ho = 2.4; s.x *= 1 - 2 * DT; s.z *= 1 - 2 * DT; if (s.t > 1.8 && !s.open) { s.open = 1; zwiep(K, d.x, d.z, 6, 4, 10); doelOpen(K); K.meld('baasbloei', { d }); } }
      const a = (f === 'ren' ? 90 : 12) * DT; s.vx += klem(vx - s.vx, -a, a); s.vz += klem(vz - s.vz, -a, a); if (f !== 'bloei') { s.x += s.vx * DT; s.z += s.vz * DT; const r = hypot(s.x, s.z), m = d.R - SLURP.r - .2; if (r > m) { s.x *= m / r; s.z *= m / r; } } s.rol += hypot(s.vx, s.vz) * DT * .6; s.ho += (ho - s.ho) * klem(9 * DT); void los;
      if (s.g < 24) { const o = s.g; s.g += SLURP.golf * DT; for (const q of K.spelers) { const b = q.b; if (!K.actief(q) || q.klaar || !b.grond || b.y > d.y + .5 || b.y < d.y - 1) continue; const l = hypot(b.x - d.x - s.gx, b.z - d.z - s.gz); if (l > o - .1 && l < s.g + .25 && s.g < 11) K.raakt(q, d.x + s.gx, d.z + s.gz, 7); } }
      this.na(K, d); },
    /// Een stamp met kleur aan je voeten, dichtbij: hij drinkt. Een kleur die hij al op heeft lust hij niet meer.
    golf(K, d, l, dy, r, wie, nat, x, z, y) { const s = d.s, kl = stampKleur(K, wie, x, y, z); if (!kl || s.fase !== 'droog' && s.fase !== 'hurk' || hypot(x - d.x - s.x, z - d.z - s.z) > SLURP.reik || abs(y - d.y) > 3) return; s.t = 0; s.vx = s.vz = 0; if (s[KN[kl]]) { s.fase = 'vies'; K.meld('slurpvies', { d, kl }); return; } s.fase = 'slok'; s.kl = kl; K.meld('slurpslok', { d, kl }); },
    land(K, d, P) { const s = d.s, b = P.b, a = atan2(b.x - d.x - s.x, b.z - d.z - s.z); if (!this.week(s)) { stuiter(b, 12, true); b.vx = sin(a) * 8; b.vz = cos(a) * 8; s.deuk = 0; K.meld('slurphard', { d, P }); return; } s.leven--; s[KN[s.kl]] = 1; K.klok[2 - s.leven] = true; const kl = s.kl; s.t = 0; s.fase = s.leven > 0 ? 'au' : 'bloei'; s.deuk = 0; stuiter(b, 17, true); b.vx = sin(a) * 6; b.vz = cos(a) * 6; b.vast = .25; K.krijgZaad(10, P, b.x, b.y + 1, b.z); K.meld('slurpknijp', { d, P, kl }); K.meld('baasraak', { d, P, rest: s.leven }); },
    plof(K, d, P) { this.land(K, d, P); },
    raak(K, d, P) { const s = d.s, b = P.b; if (P.klaar || s.open || b.y > d.y + 8) return; if (b.grond && b.op === d.o) { this.land(K, d, P); return; } if (/^(droog|ren|hup|spring)$/.test(s.fase) && b.y < d.y + s.y + s.ho - .5 && b.y + 1.2 > d.y + s.y && hypot(b.x - d.x - s.x, b.z - d.z - s.z) < SLURP.r + b.r + .1) K.raakt(P, d.x + s.x, d.z + s.z, s.fase === 'ren' ? 11 : 8); } },
  /// Meneer Bleek: een deftige heer die alleen wit kent. Hij staat boven op zijn ladderkar en spuit alles schoon. Elke keer dat je hem raakt schuift de ladder hoger uit, en heb je een andere kleur nodig: eerst roze, dan een blauwe wand (die zit dan aan zijn kar), en voor de hoogste stand moet je zelf paars mengen.
  bleker: { ver: 100, altijd: true,
    maak(K, d) { K.bleker = d; d.R ??= 13; d.bereik = d.R + 5; const hoog = () => (d.s.ho || 1.4) - 12; d.zuil = K.R.bij({ x: d.x, z: d.z, y0: d.y, y1: d.y + 11.6, r: BLEEK.zuil, ding: { T: {} }, los: true, baan: () => ({ x: 0, z: 0, y: hoog() }) });
      d.o = K.R.bij({ x: d.x, z: d.z, y0: d.y + 11.5, y1: d.y + 12, r: BLEEK.plat, ding: { T: {} }, los: true, baan: () => ({ x: 0, z: 0, y: hoog() }) }); d.hij = K.R.bij({ x: d.x, z: d.z, y0: d.y + 12, y1: d.y + 12 + BLEEK.lang, r: .8, bol: .3, ding: d, los: true, baan: () => ({ x: 0, z: 0, y: hoog() }) }); },
    begin: () => ({ fase: 'slaap', t: 0, leven: 3, h: -PI / 2, a: -PI / 2, kant: 1, aan: 0, ho: 1.4, deuk: 9, open: 0, wand: 0, bal: 1.5, kl1: 0, kl2: 0, kl3: 0, ...BAL }),
    na(K, d) { d.hij.aan = !(d.s.fase === 'bloei' && d.s.t > .9); },
    /// Hoe ver de blauwe wanden boven de grond zitten: alleen in de tweede stand.
    wand: (d) => -BLEEK.wand * (1 - d.s.wand),
    stap(K, d) { const s = d.s, f = s.fase, L = s.leven, P = naaste(K, d.x, d.y + 4, d.z, d.R + 4, 14), naar = P ? atan2(P.b.x - d.x, P.b.z - d.z) : s.h; s.t += DT; s.deuk += DT; draai(s, s.aan ? s.a : naar, 4); let ho = BLEEK.ho[L] ?? 1.4, wand = 0; const ga = (n) => { s.fase = n; s.t = 0; };
      if (f === 'slaap') { ho = 1.4; if (P && hypot(P.b.x - d.x, P.b.z - d.z) < d.R - 1) { ga('klim'); K.meld('bleekwakker', { d }); } }
      else if (f === 'klim') { if (s.t > 2.2) { ga('vult'); s.t = 1.2; } }
      else if (f === 'vult') { wand = L === 2 ? 1 : 0; if (s.t > BLEEK.rust[L]) { ga('spuit'); s.kant = -s.kant; s.a = naar - s.kant * 1.9; K.meld('bleekspuit', { d }); } }
      else if (f === 'spuit') { wand = L === 2 ? 1 : 0; s.aan = min(1, s.aan + DT * 3); s.a += s.kant * BLEEK.v[L] * s.aan * DT; if (s.t > BLEEK.duur[L]) { ga('vult'); } }
      else if (f === 'au') { ho = 2.4; if (s.t > 2.2) { ga('klim'); K.meld('bleekhoger', { d, k: L }); } }
      else if (f === 'bloei') { ho = .6; if (s.t > 2 && !s.open) { s.open = 1; zwiep(K, d.x, d.z, 7, 5, 10); doelOpen(K); K.meld('baasbloei', { d }); } }
      if (s.fase !== 'spuit') s.aan = max(0, s.aan - DT * 4); s.ho += klem(ho - s.ho, -9 * DT, 5.4 * DT); s.wand += klem(wand - s.wand, -1.6 * DT, .9 * DT);
      // de straal: springen of wegblijven; hij maakt ook de doeken weer wit
      if (s.aan > .7) { const ux = sin(s.a), uz = cos(s.a); for (const q of K.spelers) { const b = q.b; if (!K.actief(q) || q.klaar || b.y > d.y + BLEEK.straal || b.y < d.y - .6) continue; const x = b.x - d.x, z = b.z - d.z, u = x * ux + z * uz, v = abs(x * uz - z * ux); if (u > BLEEK.zuil && u < d.R + 2 && v < .5 + b.r) { if (K.raakt(q, b.x - uz * s.kant, b.z + ux * s.kant, 6)) K.meld('walsduw', { d, P: q }); b.verf = 0; } }
        if ((K.n & 3) === 0) for (const q of K.dingen) if (q.n === 'doek' && q.s.kl && !q.vast && !q.bij && abs(q.y - d.y) < 1) { const x = q.x - d.x, z = q.z - d.z; if (x * ux + z * uz > 0 && abs(x * uz - z * ux) < .7) verf(K, q, WIT); } }
      if (L < 3 && (f === 'vult' || f === 'spuit') && P) { s.bal -= DT; if (s.bal <= 0) { s.bal = L === 2 ? 2.8 : 2.3; const i = (s.bn = ((s.bn || 0) + 1) % 3); if (P.b.y < d.y + 2) { werp(K, d, P, i); K.meld('bleekwerp', { d, i }); } } } vallen(K, d, 'bleekplets'); this.na(K, d); },
    land(K, d, P) { const s = d.s, b = P.b; if (s.fase === 'au' || s.fase === 'bloei' || s.fase === 'slaap') { stuiter(b, 11, true); return; } s.leven--; s['kl' + (3 - s.leven)] = s.leven === 2 ? ROZE : s.leven === 1 ? BLAUW : 5; K.klok[2 - s.leven] = true; s.t = 0; s.aan = 0; s.fase = s.leven > 0 ? 'au' : 'bloei'; s.deuk = 0; const a = hypot(b.vx, b.vz) > 1 ? atan2(b.vx, b.vz) : b.kijk; stuiter(b, 15, true); b.vx = sin(a) * 8; b.vz = cos(a) * 8; b.vast = .35; K.krijgZaad(10, P, b.x, b.y + 1, b.z); K.meld('bleekraak', { d, P, k: 3 - s.leven }); K.meld('baasraak', { d, P, rest: s.leven }); },
    plof(K, d, P) { this.land(K, d, P); },
    raak(K, d, P) { const s = d.s, b = P.b; if (P.klaar || s.open) return; const y = d.y + s.ho; if (b.grond && b.op === d.hij) { this.land(K, d, P); return; } if (hypot(b.x - d.x, b.z - d.z) < 1.7 && b.y > y - .5 && b.y < y + BLEEK.lang && (K.slaat(P) || b.grond && hypot(b.x - d.x, b.z - d.z) < .8 + b.r + .12)) this.land(K, d, P); } },
});
