// Je eigen slee: overal op de sneeuw opstappen en vrij sturen, met een houten, een snelle en een slee voor twee. De sleebaan met tijd staat in land-sneeuw.js.
// Bovenaan alleen rekenwerk (zonder scherm te toetsen: proef/toets-slee.mjs), daaronder het spel: opstappen, achterop, eraf.
import { klem, glad, naar } from './basis.js'; import { streekMaat } from './kust.js';
const PI = Math.PI, { sin, cos, hypot, abs, max, min, sqrt, atan, sign } = Math, rond = (a) => Math.atan2(sin(a), cos(a));
/// duw = hoe hard je zelf afzet, top = tot welke vaart dat helpt, max = zo hard gaat hij bergaf, grip = hoe snel hij in een bocht uitgegleden is, lucht = hoeveel de wind remt, lang = lengte.
export const SLEEEN = {
  slee: { duw: 7, top: 11, max: 12.5, stuur: 1, grip: 6, lucht: .016, lang: 1, naam: ['Houten slee', 'Wooden sleigh'] },
  sleesnel: { duw: 8, top: 12.5, max: 15, stuur: .92, grip: 5, lucht: .0122, lang: 1.08, naam: ['Snelle slee', 'Fast sleigh'] },
  sleeduo: { duw: 7.2, top: 11.3, max: 13.5, stuur: .88, grip: 5.4, lucht: .015, lang: 1.4, twee: true, naam: ['Slee voor twee', 'Two-seat sleigh'] },
};
/// Drie rondjes over de lengte: zo botst hij als een slee en niet als een punt. Meters voor het midden.
const PUNT = [.62, .14, -.34], R0 = .42, HOOG = 1.35;
/// kaal = nog 0 op de volle sneeuw, 1 ernaast
export const SNEEUW = (x, z) => streekMaat(x, z).sneeuw, sneeuwOp = (m) => glad((m - .35) / .3);
export const nieuweSlee = (soort, x, y, z, w) => ({ soort, x, y, z, w, vx: 0, vz: 0, vy: 0, vg: 0, om: 0, lucht: false, op: 1, stil: 0, pits: 0, rol: 0, v: 0, zij: 0, t: 0, bots: 0, klaar: '' });
/// Eén beeldje van dt tellen, in stapjes van hooguit 1/60: op elke telefoon en laptop dezelfde slee.
/// I = { x, y, spring } de stick in de wereld. M = { grond(x,z,y), duw(p,r,h), sneeuw(x,z), ijs(x,z), water(x,z), anderen: [lijf], meld(naam, kracht) }.
/// Een lijf = { k: een andere slee } of { w: een loper }, met vast = kan niet opzij.
export function sleeStap(k, I, dt, M) {
  const S = SLEEEN[k.soort], n = max(1, Math.ceil(dt * 60 - .01)), h = dt / n; let spring = !!I.spring; k.t += dt; k.bots = max(0, k.bots - dt);
  const l = min(1, hypot(I.x, I.y)) / (hypot(I.x, I.y) || 1), ix = I.x * l, iz = I.y * l;
  for (let i = 0; i < n && !k.klaar; i++) {
    let tx = sin(k.w), tz = cos(k.w); const stuur = ix * tz - iz * tx, v = abs(k.vx * tx + k.vz * tz), ijs = M.ijs(k.x, k.z), op = k.op = ijs ? 1 : sneeuwOp(M.sneeuw(k.x, k.z));
    // sturen: de neus draait naar je duim toe, langzaam op de plaats en in de lucht
    k.om = naar(k.om, stuur * S.stuur * (k.lucht ? .8 : (2.5 - min(1, v / 14)) * (.45 + .55 * min(1, v / 2))), h, 10); k.w = rond(k.w + k.om * h);
    /* de vaart draait niet mee: die moeten de ijzers de nieuwe kant op trekken, en zo glijd je een beetje uit */ tx = sin(k.w); tz = cos(k.w); let langs = k.vx * tx + k.vz * tz, zij = k.vx * tz - k.vz * tx; const gas = ix * tx + iz * tz;
    if (!k.lucht) { const f = .6, helling = (a, b) => klem((M.grond(k.x + a * f, k.z + b * f, k.y + .3) - M.grond(k.x - a * f, k.z - b * f, k.y + .3)) / (2 * f), -1.6, 1.6), d = helling(tx, tz), e = helling(tz, -tx), val = (q) => -9.8 * q / sqrt(1 + q * q);
      k.hel = d; k.scheef = e; let a = val(d); if (gas > .1) a += S.duw * gas * op * max(0, 1 - max(0, langs) / S.top);
      const wrijf = (ijs ? .25 : .6) + S.lucht * langs * langs + (1 - op) * (7 + .5 * v) + (v > S.max ? (v - S.max) * 3 : 0) + (langs < 0 ? .9 + .2 * langs * langs : 0) + (gas < -.3 && langs > .05 ? 9 * -gas * (ijs ? .5 : 1) : 0);
      if (gas < -.3 && langs <= .05 && langs > -1.6 && op > .3) a -= 4 * -gas; /* met je voeten achteruit, zo zit je nooit vast */
      langs += a * h; langs = langs > 0 ? max(0, langs - wrijf * h) : min(0, langs + wrijf * h);
      const was = zij; zij = (zij + val(e) * .55 * h) * Math.exp(-(ijs ? 1.4 : S.grip + (1 - op) * 6) * h); /* wat je in de bocht niet wegglijdt, houd je als vaart */ if (abs(langs) > 1) langs = sign(langs) * sqrt(langs * langs + .7 * max(0, was * was - zij * zij)); }
    if (!k.lucht) { k.vx = tx * langs + tz * zij; k.vz = tz * langs - tx * zij; } const x0 = k.x, z0 = k.z; k.x += k.vx * h; k.z += k.vz * h;
    for (const o of M.anderen) bonk(k, o, M); wand(k, M);
    // op en neer: de grond volgen, van een rand af vliegen, een sprongetje maken
    let gr = M.grond(k.x, k.z, k.y + .1); if (!k.lucht && gr > k.y + .45 || k.lucht && gr > k.y + .7) { /* een wand van sneeuw of steen: daar rijd je niet tegenop */ k.x = x0; k.z = z0; stuit(k, M, k.vx, k.vz, abs(k.v)); gr = M.grond(k.x, k.z, k.y + .1); }
    if (!k.lucht) { const g = (gr - k.y) / h; if (spring) { k.vy = 6.2 + klem(k.vg, 0, 3) * .5; k.lucht = true; M.meld('spring', 0); } else if (gr < k.y - .5 || hypot(k.vx, k.vz) > 5 && k.vg - g > 2.8) { k.vy = klem(k.vg, -5, 7); k.lucht = true; } else { k.y = gr; k.vg = naar(k.vg, g, h, 22); } }
    if (k.lucht) { k.vy -= 17 * h; k.y += k.vy * h; if (k.y <= gr && k.vy < k.vg + 8) { const hard = -k.vy; k.y = gr; k.lucht = false; k.vy = 0; k.vg = 0; if (hard > 3.5) M.meld('land', hard); } } spring = false;
    langs = k.vx * sin(k.w) + k.vz * cos(k.w); k.v = langs; k.zij = k.vx * cos(k.w) - k.vz * sin(k.w);
    if (M.water(k.x, k.z) > k.y + .25) k.klaar = 'nat'; else if (!k.lucht && k.op < .9 && hypot(k.vx, k.vz) < .6) { if ((k.stil += h) > .3) k.klaar = 'kaal'; } else k.stil = 0;
  }
  k.pits = naar(k.pits, k.lucht ? klem(-k.vy * .05, -.45, .45) : -atan(k.hel || 0), dt, k.lucht ? 5 : 14); k.rol = naar(k.rol, k.lucht ? 0 : atan(k.scheef || 0) - klem(k.om * .11 * min(1, abs(k.v) / 6), -.22, .22), dt, 10); return k;
}
/// Terugveren van iets stevigs: wat je ertegenaan reed ben je kwijt, met een klein tikje terug.
const stuit = (k, M, nx, nz) => { const l = hypot(nx, nz) || 1, a = -nx / l, b = -nz / l, in_ = k.vx * a + k.vz * b; if (in_ >= 0) return; k.vx -= a * in_ * 1.3; k.vz -= b * in_ * 1.3; if (in_ < -2.5 && k.bots <= 0) { k.bots = .35; M.meld('stoot', -in_); } };
const wand = (k, M) => { const L = SLEEEN[k.soort].lang, p = { x: 0, y: 0, z: 0 }; for (let r = 0; r < 3; r++) { let raak = false; for (const q of PUNT) { const tx = sin(k.w), tz = cos(k.w), a = q * L; p.x = k.x + tx * a; p.y = k.y; p.z = k.z + tz * a; const x = p.x, z = p.z; if (!M.duw(p, R0, HOOG)) continue; const dx = p.x - x, dz = p.z - z; if (hypot(dx, dz) < 1e-5) continue; raak = true; k.x += dx; k.z += dz; /* schampen: de neus draait van de boom weg */ k.w += klem((dx * tz - dz * tx) * a * .9, -.09, .09); stuit(k, M, -dx, -dz); } if (!raak) return; } };
/// Tegen een andere slee of een loper: je schuift elkaar opzij en geeft je vaart door, maar nooit door elkaar heen.
const bonk = (k, o, M) => { const q = o.k || o.w.b.p, d = (k.x - q.x) ** 2 + (k.z - q.z) ** 2; if (d > 9 || abs(k.y - q.y) > 1.3) return; const L = SLEEEN[k.soort].lang, M2 = o.k ? SLEEEN[q.soort].lang : 0, tx = sin(k.w), tz = cos(k.w), ux = o.k ? sin(q.w) : 0, uz = o.k ? cos(q.w) : 0, r = R0 + (o.k ? R0 : .33); let diep = 0, nx = 0, nz = 0;
  for (const a of PUNT) for (const b of o.k ? PUNT : [0]) { const dx = k.x + tx * a * L - q.x - ux * b * M2, dz = k.z + tz * a * L - q.z - uz * b * M2, m = hypot(dx, dz); if (r - m > diep) { diep = r - m; if (m > 1e-3) { nx = dx / m; nz = dz / m; } else { nx = tz; nz = -tx; } } } if (diep <= 0) return;
  const gaf = o.vast ? 0 : o.k ? diep / 2 : diep, echt = gaf ? schuif(o, -nx * gaf, -nz * gaf, M) : 0; k.x += nx * (diep - echt); k.z += nz * (diep - echt); const V = o.k || { vx: o.w.b.v.x, vz: o.w.b.v.z }, in_ = (k.vx - V.vx) * nx + (k.vz - V.vz) * nz; if (in_ >= 0) return; const j = -in_ * 1.3, deel = o.vast || echt < gaf - .02 ? 1 : o.k ? .5 : .22; k.vx += nx * j * deel; k.vz += nz * j * deel;
  if (deel < 1) { const g = o.k ? 1 - deel : .8; if (o.k) { q.vx -= nx * j * g; q.vz -= nz * j * g; } else { const b = o.w.b; b.v.x -= nx * j * g; b.v.z -= nz * j * g; if (-in_ > 4) { b.los = max(b.los || 0, .3); b.wankel = .5; b.wankelX = -nx; b.wankelZ = -nz; } } } if (-in_ > 2.5 && k.bots <= 0) { k.bots = .35; M.meld('botsing', -in_, o); } };
const schuif = (o, x, z, M) => { if (o.k) { const x0 = o.k.x, z0 = o.k.z, l = hypot(x, z) || 1; o.k.x += x; o.k.z += z; wand(o.k, M); return max(0, ((o.k.x - x0) * x + (o.k.z - z0) * z) / l); } const p = o.w.b.p, q = { x: p.x + x, y: p.y, z: p.z + z }, l = hypot(x, z) || 1; M.duw(q, .3, 1.5); const ver = max(0, ((q.x - p.x) * x + (q.z - p.z) * z) / l); p.x = q.x; p.z = q.z; return ver; };

/// Dezelfde slee in een andere kleur: rood zitvlak en gouden ijzers krijgen hun eigen verf, het hout blijft hout (of wordt donker bij de snelle).
const VERF = { slee: null, sleesnel: { doek: [.02, .30, .85], ijzer: [.75, .92, 1], hout: [.55, .75, 1.9] }, sleeduo: { doek: [.05, .42, .16], ijzer: [1, .64, .07], hout: [1.5, 1.1, .8] } };
const geverfd = new Map();
export function sleeGeo(geo, soort) { const V = VERF[soort], L = SLEEEN[soort].lang; if (!V && L === 1) return geo; const s = geo.uuid + soort; if (geverfd.has(s)) return geverfd.get(s); const g = geo.clone(), c = g.attributes.color, p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * L); if (V && c) for (let i = 0; i < c.count; i++) { const r = c.getX(i), a = c.getY(i), b = c.getZ(i), q = r > .35 && a < .15 ? V.doek.map((e) => e * r / .58) : r > .28 ? V.ijzer.map((e) => e * r) : [r * V.hout[0], a * V.hout[1], b * V.hout[2]]; c.setXYZ(i, ...q.map((e) => min(1, e))); } g.computeBoundingBox(); g.computeBoundingSphere(); geverfd.set(s, g); return g; }
let MODEL = null;
/// Het model voor de winkel (markt-winkel.js): null zolang het eiland nog laadt.
export const sleeVoorWinkel = () => MODEL, zetSleeModel = (o) => { MODEL = o; };

export function maakSlee(G, { opIjs }) {
  const { T, R, M: modellen, kloon, vrij, geluid, tril, spat, zeg, ontdek, veld } = G, F = veld.F, WIT = ['#ffffff', '#dcecff'], E = new T.Euler(), r = Math.random; let wie = [], t = 0; MODEL = modellen.slee;
  const sleden = [], mijn = () => Object.keys(SLEEEN).filter((id) => F.tuig?.[id]), kleed = (o, soort) => { o.traverse((m) => { if (m.isMesh) { m.userData.hout ||= m.geometry; m.geometry = sleeGeo(m.userData.hout, soort); } }); };
  const keuze = (s) => { const L = mijn(); return L.includes(s.sleeSoort) ? s.sleeSoort : L[L.length - 1]; };
  const pak = () => { let q = sleden.find((q) => !q.s && q.uit <= 0); if (!q) { q = { o: kloon('slee', { x: 0, y: -50, z: 0, mee: true }, 90), s: null, gast: null, uit: 0 }; sleden.push(q); } return q; };
  const weg = (w) => !!(w.weg || w.pauze || w.aan === false), opSneeuw = (x, z) => opIjs(x, z) || sneeuwOp(SNEEUW(x, z)) > .95, buiten = (p) => !R.plafond || R.plafond(p.x, p.z, p.y) > p.y + 4;
  const zit = (s, q) => { s.slede = q; s.baan = { p: { k: 'glij', slee: true } }; s.b.zit = s.sledeZit ||= { slee: true, piano: false }; s.b.klimt = null; s.sledeT = 0; };
  const op = (s) => { const b = s.b, soort = keuze(s), q = pak(); if (!soort) return false; q.s = s; q.gast = null; kleed(q.o, soort); q.k = nieuweSlee(soort, b.p.x, max(b.p.y, R.grond(b.p.x, b.p.z, b.p.y + .3)), b.p.z, b.kijk); q.k.vx = b.v.x; q.k.vz = b.v.z; zit(s, q); geluid('start'); tril(s); spat(b.p.x, b.p.y + .2, b.p.z, WIT, 10, 1, .6); ontdek(s, 'eigenslee', 'glijden met je eigen slee', 'riding your own sleigh'); if (!s.sleeLes) { s.sleeLes = true; zeg(s, 'Duim vooruit = afzetten, opzij = sturen, achteruit = remmen', 'Stick forward = push, sideways = steer, back = brake', 4.5); } return true; };
  const achterop = (s, q) => { q.gast = s; zit(s, q); geluid('pak'); tril(s); tril(q.s); ontdek(s, 'achterop', 'achterop de slee', 'on the back of the sleigh'); return true; };
  /// Eraf. Zit er iemand achterop, dan rijdt die verder.
  const af = (s, hoe = '') => { const q = s.slede, k = q.k, b = s.b, achter = q.gast === s; s.slede = null; s.baan = b.zit = null; delete s.kijkWens; s.sledeRust = t + .5; const kant = achter ? 1 : 0; Object.assign(b.p, plek(k, achter ? -.5 : 0, kant * .1)); b.p.y = max(k.y + .05, R.grond(b.p.x, b.p.z, k.y + .3)); R.duw(b.p, .3, 1.5); b.v.x = k.vx * .6 + cos(k.w) * kant * 2; b.v.z = k.vz * .6 - sin(k.w) * kant * 2; b.v.y = hoe === 'kaal' ? 0 : hoe === 'nat' ? 2 : 4; b.grond = false; b.keer = 1; b.los = .25; b.kijk = k.w; if (achter) q.gast = null; else if (q.gast && !hoe) { q.s = q.gast; q.gast = null; zeg(q.s, 'Jij stuurt nu!', 'You are steering now!', 2.4); } else { const g = q.gast; q.s = null; q.gast = null; q.uit = .8; if (g) { g.slede = q; q.gast = g; af(g, hoe); } } };
  const plek = (k, a, b = 0) => { const l = SLEEEN[k.soort].lang; return { x: k.x + sin(k.w) * a * l + cos(k.w) * b, z: k.z + cos(k.w) * a * l - sin(k.w) * b }; };
  const zetOp = (s, k, a) => { const b = s.b, p = plek(k, a); b.p.x = p.x; b.p.z = p.z; b.p.y = k.y + .30 - sin(k.pits) * a * SLEEEN[k.soort].lang; b.v.x = k.vx; b.v.z = k.vz; b.v.y = 0; b.grond = true; b.zwem = false; b.kijk = k.w; s.kijkWens = k.w + PI; s.rust = 0; };
  const M = { grond: (x, z, y) => R.grond(x, z, y), duw: (p, a, h) => R.duw(p, a, h), sneeuw: SNEEUW, ijs: opIjs, water: (x, z) => R.water?.(x, z) ?? -99, anderen: [], meld: () => {} };
  const rit = (s, dt, I) => { const q = s.slede, k = q.k, druk = s.I.druk, duo = !!SLEEEN[k.soort].twee; s.sledeT += dt;
    if (q.gast === s) { if (s.sledeT > .3 && (druk.has('spring') || druk.has('buk') || druk.has('gebruik'))) { af(s); geluid('spring'); return false; } zetOp(s, k, -.34); return true; }
    if (s.sledeT > .3) { if (druk.has('gebruik') && wissel(s, k, q)) { /* een andere slee, op dezelfde plek */ } else if (druk.has('buk') || druk.has('gebruik')) { af(s); geluid('spring'); return false; } }
    M.anderen = []; for (const o of sleden) if (o.s && o !== q) M.anderen.push({ k: o.k, vast: weg(o.s), van: o.s }); for (const w of wie) if (w !== s && !w.slede && !w.vlucht && !w.gw && !w.rit && !w.klim) M.anderen.push({ w, vast: !!(weg(w) || w.b.zit || w.b.hang), van: w });
    M.meld = (n, hard, o) => { if (n === 'spring') return geluid('spring'); tril(s); if (n === 'land') { geluid('land'); return spat(k.x, k.y + .2, k.z, WIT, min(26, 8 + hard * 2), 1.3, .6); } geluid(hard > 6 ? 'sneeuwschuur' : 'stoot'); if (hard > 6) geluid('stoot'); spat(k.x + sin(k.w) * .8, k.y + .5, k.z + cos(k.w) * .8, WIT, min(20, 4 + hard * 2), 1.2, .8); if (o) { tril(o.van); if (o.w && hard > 7) o.w.b.v.y = max(o.w.b.v.y, 2.5); } };
    sleeStap(k, { x: I.x || 0, y: I.y || 0, spring: druk.has('spring') }, dt, M); const v = hypot(k.vx, k.vz);
    if (k.klaar) { const hoe = k.klaar; if (hoe === 'nat') { geluid('plons'); spat(k.x, k.y + .3, k.z, ['#bfe8ff', '#ffffff'], 20, 1.4, 1); } else zeg(s, 'Hier ligt geen sneeuw meer', 'No more snow here', 2); af(s, hoe); return false; }
    zetOp(s, k, duo ? .2 : 0); if (!k.lucht && (q.spoor = (q.spoor || 0) - dt) < 0 && v > 2.5) { q.spoor = .05; const p = plek(k, -.8); spat(p.x - cos(k.w) * sign(k.zij || 1) * .2, k.y + .12, p.z, WIT, v > 11 || abs(k.zij) > 2 ? 3 : 1, .4 + v * .035, .4); if (v > 8 && (q.zoef = (q.zoef || 0) - 1) < 0) { q.zoef = 5; geluid('glijd'); } } return true; };
  /// Heb je meer sleeën en sta je stil, dan wissel je met de actieknop.
  const wissel = (s, k, q) => { const L = mijn(); if (L.length < 2 || k.lucht || hypot(k.vx, k.vz) > 2.2 || q.gast) return false; s.sleeSoort = L[(L.indexOf(k.soort) + 1) % L.length]; k.soort = s.sleeSoort; kleed(q.o, k.soort); geluid('klik'); tril(s); spat(k.x, k.y + .5, k.z, WIT, 12, 1, .7); zeg(s, SLEEEN[k.soort].naam[0], SLEEEN[k.soort].naam[1], 1.6); return true; };
  const vriend = (s) => sleden.find((q) => q.s && q.s !== s && !q.gast && SLEEEN[q.k.soort].twee && !q.k.lucht && hypot(q.k.vx, q.k.vz) < 4 && hypot(q.k.x - s.b.p.x, q.k.z - s.b.p.z) < 2.1 && abs(q.k.y - s.b.p.y) < 1.2), rust = (s) => s.sledeRust > t;
  const kanHier = (s) => mijn().length > 0 && vrij(s) && !rust(s) && s.b.grond && opSneeuw(s.b.p.x, s.b.p.z) && buiten(s.b.p);
  return { sleden, mijn, kleed, keuze, op, af, opSneeuw,
    /// Op de slee, of naast een slee met een lege plek achterop: dat gaat voor.
    hier(s) { const q = s.slede; if (q) { if (q.gast === s) return { tekst: ['Houd je vast! Springen = eraf', 'Hold on! Jump = hop off'], kan: false }; const ander = mijn().length > 1 && !q.gast && hypot(q.k.vx, q.k.vz) < 2.2; return { tekst: ander ? ['Bukken = eraf', 'Duck = get off'] : ['Springen = sprongetje. Bukken = eraf', 'Jump = hop. Duck = get off'], stil: !ander && !s.zegt, kan: true, knop: ander ? ['Andere slee', 'Other sleigh'] : ['Stap af', 'Get off'] }; } if (!vrij(s) || rust(s)) return null; const g = vriend(s); return g ? { tekst: [`Er is plek achterop bij ${g.s.naam || 'je vriend'}`, `Room on the back with ${g.s.naam || 'your friend'}`], kan: true, knop: ['Achterop', 'Hop on'] } : null; },
    gebruik(s) { if (s.slede) return true; if (!vrij(s) || rust(s)) return false; const g = vriend(s); return g ? achterop(s, g) : false; },
    /// Overal op de sneeuw, maar pas als er niets anders te doen is: dit komt achteraan in de rij van de actieknop.
    losHier(s) { if (!kanHier(s)) { if (!s.slede && s.b.grond) s.sneeuwT = 0; return null; } const nu = t; if (!s.sneeuwT) s.sneeuwT = nu; return { tekst: ['Pak je slee, overal op de sneeuw', 'Take your sleigh, anywhere on the snow'], stil: !s.zegt && nu - s.sneeuwT > 5, kan: true, knop: ['Slee', 'Sleigh'] }; },
    losGebruik(s) { return kanHier(s) ? op(s) : false; },
    speler(s, dt, I) { return s.slede ? rit(s, dt, I) : false; },
    stap(dt, wie_, tijd) { wie = wie_; t = tijd; for (const q of sleden) { if (q.gast && !wie.includes(q.gast)) { q.gast.slede = null; q.gast = null; } if (q.s && !wie.includes(q.s)) { q.s.slede = null; q.s = q.gast; q.gast = null; if (!q.s) q.uit = .8; } const k = q.k; if (q.s) { q.o.position.set(k.x, k.y + .04, k.z); q.o.rotation.copy(E.set(k.pits, k.w, k.rol, 'YXZ')); } else if (q.uit > 0) { q.uit -= dt; q.o.position.y -= dt * .7; } else q.o.position.y = -50; } } };
}
