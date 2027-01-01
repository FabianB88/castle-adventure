// De Zwevende Werelden: de kern van een level. Alles wat er gebeurt, zonder iets te tekenen: spelers, beesten, dingen, wie er wint.
// Het beeld (wereld.js) leest hieruit; robots (proef/zweef-robot.mjs) spelen er rechtstreeks in, duizend keer sneller dan echt.
import { ruimte } from './ruimte.js'; import { speler, stap as loop, stuiter, uitDruppel, DT, V } from './loop.js'; import { maakSpoor } from './spoor.js'; import { DING } from './dingen.js'; import { BEEST, beestStap } from './beesten.js';
const { hypot, sin, cos, atan2, min, max, abs, floor, PI } = Math;
export { DT, V };
export const GEZOND = 3;
export function maakKern(L, meld = () => {}) {
  const R = ruimte(), Z = new Map(), cel = (x, z) => floor(x / 5) * 4096 + floor(z / 5);
  const K = { L, R, t: 0, n: 0, meld, spelers: [], dingen: [], beesten: [], grond: [], zaden: [], zaad: 0, klok: [false, false, false], post: -1, klaar: null, spoor: Object.assign(maakSpoor(L.oog), { toren: L.toren || null }), bord: null, stilte: 0,
    stuiter,
    /// Iemand erbij. Komt binnen op de begin- of wachtplek, of in een bel bij de rest.
    erbij(id, o = {}) { const n = K.spelers.length, p = K.beginplek(n), b = speler(p.x, p.y, p.z); b.kijk = p.h; b.grond = true; const P = { id, b, kracht: o.kracht || null, in: { x: 0, z: 0, spring: false, buk: false, druk: new Set() }, gezond: GEZOND, onk: 0, bel: null, dood: 0, hang: null, hangT: 0, rit: null, veilig: { ...p }, stilT: 0, reeks: 0, ver: 0, zaad: 0, klaar: false, slaT: 0, ...o }; if (P.kracht) { b[P.kracht] = true; b.gloed = 1; } P.ev = (naam, u, op) => gebeurt(P, naam, u, op); K.spelers.push(P); if (o.rustig) b.rustig = true; b.extra = b.rustig ? 1 : 0; bijwerken(); if (K.spelers.some((q) => q !== P && actief(q)) && K.t > 1) inBel(P); return P; },
    eraf(id) { K.spelers = K.spelers.filter((P) => P.id !== id); bijwerken(); },
    /// Rustig spelen: een extra sprong in de lucht, en vallen kost niets.
    rustig(P, aan) { P.b.rustig = !!aan; P.b.extra = aan ? 1 : 0; P.rustig = !!aan; },
    beginplek(n) { const w = K.post >= 0 ? K.dingen[K.post] : null, [x, y, z, h] = w ? [w.x + sin(w.h || PI / 2) * 1.2, w.y, w.z + 1.2, w.h || PI / 2] : L.begin; return { x: x - (n % 2) * 1.3, y, z: z + (n > 1 ? 1.4 : 0) + (n % 2) * .6, h }; },
    actief: (P) => actief(P),
    /// Een stamp laat alles in de buurt bloeien.
    golf(x, y, z, r = 9, wie = null, nat = false) { meld('golf', { x, y, z, r, P: wie, nat }); for (const d of K.dingen) d.T.golf?.(K, d, hypot(d.x - x, d.z - z), abs((d.ty ?? d.y) - y), r, wie, nat, x, z); for (const b of K.beesten) if (!b.s.weg) BEEST[b.n].golf?.(K, b, hypot(b.s.x - x, b.s.z - z), abs(b.s.y - y), r, wie, nat); },
    /// De druppel knapt: jij springt eruit, en alles eromheen krijgt water.
    plons(P, golf = true) { const b = P.b; if (b.staat !== 'druppel') return; const { x, y, z } = b; uitDruppel(b, golf ? 11 : 9); P.dropT = .7; meld('plons', { P, x, y, z, golf }); if (golf) K.golf(x, y, z, 10, P, true); },
    /// Iemand krijgt een kracht om te dragen.
    kracht(P, n) { P.b[n] = true; P.b.gloed = 1; P.kracht = n; meld('kracht', { P, n }); },
    krijgZaad(n, P, x, y, z) { const v = floor(K.zaad / 100); K.zaad += n; if (P) P.zaad += n; meld('zaad', { n, P, x, y, z }); if (floor(K.zaad / 100) > v) { for (const q of K.spelers) q.gezond = GEZOND; meld('honderd', { P }); } },
    /// Wie nog niets gedaan heeft, leest misschien nog: die wordt met rust gelaten.
    raakt(P, x, z, hard = 6.5) { if (!P.wakker || P.onk > 0 || P.bel || P.dood || P.klaar || P.rit) return false; if (P.b.staat === 'druppel') { K.plons(P, false); P.onk = .9; return false; } P.gezond--; if (P.b.lamp) P.b.lampUit = .9; P.onk = 1.7; laatLos(P); const b = P.b, dx = b.x - x, dz = b.z - z, l = hypot(dx, dz) || 1; if (P.gezond <= 0) { meld('dood', { P }); b.vx = b.vz = 0; b.vy = 15; P.dood = .95; b.staat = ''; return true; } b.vx = dx / l * hard; b.vz = dz / l * hard; stuiter(b, 9.5, true); b.vast = .28; b.duwde = b.wervelde = true; meld('au', { P }); return true; },
    inBel: (P) => inBel(P), laatLos: (P) => laatLos(P),
    af(P, d, ring) { if (K.klaar && P.klaar) return; const n = [50, 30, 20, 10, 5][ring] ?? 5; K.plons(P, false); P.klaar = true; P.ring = ring; K.krijgZaad(n, P, P.b.x, P.b.y + 1, P.b.z); if (!K.klaar) { K.klaar = { t: K.t, d, geheim: !!d.geheim }; meld('af', { P, d, ring, n }); } else meld('ook', { P, d, ring, n }); },
    /// Alles behalve zaden, sterren en de wachtplek weer zoals het was.
    opnieuw() { for (const d of K.dingen) { if (d.T.blijft) continue; d.s = d.T.begin?.(d) ?? {}; d.T.na?.(K, d); } for (const b of K.beesten) { b.s = BEEST[b.n].begin(b); if (b.min) { b.er = false; b.s.weg = 1; } } bijwerken(); R.tijd(K.t); R.tijd(K.t); },
    /// Een foto van alles wat kan veranderen, om naar terug te kunnen. Voor robots.
    foto() { return { t: K.t, n: K.n, zaad: K.zaad, klok: K.klok.slice(), post: K.post, klaar: K.klaar, zw: K.zaden.map((q) => q.weg), d: K.dingen.map((d) => ({ ...d.s })), b: K.beesten.map((b) => ({ ...b.s })), s: K.spelers.map((P) => ({ ...P, draagt: null, gedragen: null, b: { ...P.b }, veilig: { ...P.veilig }, in: null, ev: null, bel: P.bel && { ...P.bel } })) }; },
    zet(f) { K.t = f.t; K.n = f.n; K.zaad = f.zaad; K.klok = f.klok.slice(); K.post = f.post; K.klaar = f.klaar; f.zw.forEach((w, i) => { K.zaden[i].weg = w; }); f.d.forEach((s, i) => { const d = K.dingen[i]; d.s = { ...s }; d.T.na?.(K, d); }); f.b.forEach((s, i) => { K.beesten[i].s = { ...s }; }); f.s.forEach((s, i) => { const P = K.spelers[i], { in: I, ev } = P, b = P.b; Object.assign(P, s, { in: I, ev, b, veilig: { ...s.veilig }, bel: s.bel && { ...s.bel } }); Object.assign(b, s.b); }); R.tijd(K.t); R.tijd(K.t); },
    stap() { K.n++; K.t = K.n * DT; const S = K.spelers, dicht = (q, w) => { for (const P of S) if (abs(P.b.x - q.x) < w && abs(P.b.z - q.z) < w) return true; return false; };
      for (const d of K.dingen) if (d.T.stap && (d.T.altijd || dicht(d, d.ver || 36))) d.T.stap(K, d); R.buurt = null; R.tijd(K.t);
      for (const b of K.beesten) if (!b.s.weg && dicht(b.s, 34)) { R.dichtbij(b.s.x, b.s.z); beestStap(K, b); }
      let voor = null, vu = -1; for (const P of S) if (actief(P)) { P.u = K.spoor.op(P.b.x, P.b.y, P.b.z, P.u ?? null).u; if (P.u > vu) { vu = P.u; voor = P; } } K.leider = voor;
      for (const P of S) spelerStap(P); if (K.klaar && !K.klaar.op && K.t - K.klaar.t > SAMEN) for (const P of S) if (!P.klaar && !P.bel && !P.dood && !(P.feestT > K.t - 6)) { P.feestT = K.t; inBel(P); }
      if (L.duur && !K.klaar && K.t >= L.duur && voor) { K.klaar = { t: K.t, d: { x: voor.b.x, y: voor.b.y, z: voor.b.z }, op: true }; for (const P of S) P.klaar = true; meld('tijdop', { P: voor }); } if (S.length && !S.some(actief) && !S.some((P) => P.dood > 0) && !K.klaar) allemaalTerug(); },
  };
  /// Zoveel tellen na de eerste mag de rest er nog zelf over doen; daarna drijven ze naar het feest.
  const SAMEN = K.SAMEN = 20; K.wachtOp = () => K.klaar && !K.klaar.op && K.spelers.some((P) => !P.klaar) ? max(0, K.klaar.t + SAMEN - K.t) : 0;
  /// Met meer spelers komen er beesten bij. Gaat er iemand weg, dan verdwijnen de extra's ook weer.
  function bijwerken() { for (const b of K.beesten) if (b.min) { const er = K.spelers.length >= b.min; if (er && !b.er) b.s = BEEST[b.n].begin(b); if (!er) b.s.weg = 1; b.er = er; } }
  const actief = (P) => !P.bel && !P.dood && !P.weg;
  const laatLos = (P) => { if (P.draagt) { P.draagt.gedragen = null; P.draagt = null; } if (P.gedragen) { P.gedragen.draagt = null; P.gedragen = null; } if (P.b.staat === 'druppel') uitDruppel(P.b, 0); if (P.hang) { const s = P.hang.s; P.hang = null; P.hangT = .45; s.wie = max(0, (s.wie || 1) - 1); } P.rit = null; P.b.staat = P.b.staat === 'zweef' || P.b.staat === 'zwaai' || P.b.staat === 'zit' ? '' : P.b.staat; };
  const inBel = (P) => { laatLos(P); const b = P.b; P.bel = { t: 0 }; P.gezond = GEZOND; b.vx = b.vy = b.vz = 0; b.staat = ''; b.grond = false; b.bel = true; b.op = null; P.ver = 0; meld('bel', { P }); };
  const uitBel = (P, door) => { P.bel = null; P.u = null; P.b.bel = false; stuiter(P.b, 7); P.onk = 1.2; meld('belknap', { P, door }); };
  const allemaalTerug = () => { K.opnieuw(); K.spelers.forEach((P, i) => { const p = K.beginplek(i), b = P.b; Object.assign(b, { r: .33, h: 1.35, x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, kijk: p.h, staat: '', grond: true, op: null, bel: false, reeks: 0 }); P.bel = null; P.dood = 0; P.gezond = GEZOND; P.onk = 1.2; P.veilig = { ...p }; P.u = null; P.wakker = false; }); meld('terug', { alle: true }); };
  const gevallen = (P) => { const samen = K.spelers.some((q) => q !== P && actief(q)); laatLos(P); if (!P.b.rustig) P.gezond--; meld('gevallen', { P }); if (P.gezond <= 0) { P.gezond = 0; if (samen) inBel(P); else allemaalTerug(); return; } const b = P.b; Object.assign(b, { x: P.veilig.x, y: P.veilig.y + 1.2, z: P.veilig.z, vx: 0, vy: 0, vz: 0, staat: '', grond: false, op: null }); P.onk = 1.5; P.u = null; P.wakker = false; meld('terug', { P }); };
  const slaat = (P) => { const s = P.b.staat; return s === 'druppel' || s === 'rol' || s === 'rolsprong' || s === 'duw' || s === 'naduw' && P.b.t < .1 || s === 'wervel' || s === 'stamp' || P.b.draaiT > 0; };
  K.slaat = slaat;
  /// Wat de beweging meldt, en wat dat met de wereld doet.
  function gebeurt(P, naam, u, op) { const b = P.b;
    if (naam === 'plons') { K.plons(P); return; } if (naam === 'drupland') { op?.ding?.T.land?.(K, op.ding, P, u, op); } else if (naam === 'land') { P.reeks = 0; op?.ding?.T.land?.(K, op.ding, P, u, op); } else if (naam === 'plof') { P.reeks = 0; meld('plof', { P }); op?.ding?.T.plof?.(K, op.ding, P); K.golf(b.x, b.y, b.z, b.ster ? 16 : 9, P); return; } else if (naam === 'ster') { if (!b.ster) K.golf(b.x, b.y, b.z, 16, P); b.ster = false; } else if (naam === 'stoot') u.stoot?.ding?.T.stoot?.(K, u.stoot.ding, P);
    meld(naam, { P, u, op }); }
  function spelerStap(P) { const b = P.b, I = P.in; P.onk = max(0, P.onk - DT); P.hangT = max(0, P.hangT - DT); P.dropT = max(0, (P.dropT || 0) - DT);
    if (P.dood > 0) { P.dood -= DT; b.vy -= 38 * DT; b.y += b.vy * DT; if (P.dood <= 0) { P.dood = 0; if (K.spelers.some((q) => q !== P && actief(q))) inBel(P); else { P.bel = { t: 0 }; P.gezond = GEZOND; } } I.druk.clear(); return; }
    if (P.bel) { belStap(P); I.druk.clear(); return; }
    if (!P.wakker && (I.x || I.z || I.druk.size)) P.wakker = true;
    // samen: buk naast een vriend en hij kan je optillen (slaan), en nog een keer slaan is gooien
    if (P.gedragen) { const q = P.gedragen, o = q.b; if (!actief(q) || q.draagt !== P) { P.gedragen = null; b.staat = ''; } else { b.x = o.x; b.y = o.y + 1.3; b.z = o.z; b.vx = o.vx; b.vz = o.vz; b.vy = 0; b.kijk = o.kijk; b.grond = false; b.op = null; b.staat = 'gedragen'; if (I.druk.has('spring') || I.druk.has('rol')) { P.gedragen = q.draagt = null; b.staat = ''; b.y += .15; stuiter(b, V.spring); meld('spring', { P }); } I.druk.clear(); return; } }
    if (P.draagt) { I.x *= V.til; I.z *= V.til; if (I.druk.has('aanval')) { I.druk.delete('aanval'); const q = P.draagt, o = q.b; P.draagt = q.gedragen = null; o.staat = ''; o.y += .1; stuiter(o, V.gooiOp, true); o.vx = sin(b.kijk) * V.gooi + b.vx * .4; o.vz = cos(b.kijk) * V.gooi + b.vz * .4; o.kijk = b.kijk; q.hangT = .2; meld('gooi', { P, q }); } if (I.druk.has('buk')) { I.druk.delete('buk'); const q = P.draagt; P.draagt = q.gedragen = null; q.b.staat = ''; q.b.x += sin(b.kijk) * .8; q.b.z += cos(b.kijk) * .8; } I.druk.delete('rol'); }
    else if (b.grond && I.druk.has('aanval')) for (const q of K.spelers) if (q !== P && actief(q) && !q.gedragen && !q.draagt && !q.klaar && q.b.grond && q.in.buk && hypot(q.b.x - b.x, q.b.z - b.z) < 1.6 && abs(q.b.y - b.y) < .8) { I.druk.delete('aanval'); laatLos(q); P.draagt = q; q.gedragen = P; meld('til', { P, q }); break; }
    if (P.hang) P.hang.T.sleep(K, P.hang, P); else if (P.rit) P.rit.T.rijd(K, P.rit, P); else { R.dichtbij(b.x, b.z); if (P.klaar) { STIL.druk.clear(); loop(b, STIL, R, P.ev); } else loop(b, I, R, P.ev); }
    const drijf = I.druk.has('gebruik'); I.druk.clear(); R.buurt = null; if (b.grond) { const o = b.op; P.stilT += DT; if (P.stilT > .05 && o && !o.baan && !o.los && R.grond(b.x + .45, b.z, b.y + .1) && R.grond(b.x - .45, b.z, b.y + .1) && R.grond(b.x, b.z + .45, b.y + .1) && R.grond(b.x, b.z - .45, b.y + .1)) { P.veilig.x = b.x; P.veilig.y = b.y; P.veilig.z = b.z; } } else P.stilT = 0;
    if (P.klaar) return;
    // zaden rapen
    if ((K.n & 3) === 0) { const cy = b.y + .7; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const L = Z.get(cel(b.x + i * 5, b.z + j * 5)); if (L) for (const q of L) if (!q.weg && abs(q.x - b.x) < .52 + b.r && abs(q.z - b.z) < .52 + b.r && abs(q.y - cy) < 1.15) { q.weg = 1; K.krijgZaad(1, P, q.x, q.y, q.z); } } }
    for (const d of K.dingen) if (d.T.raak) { const w = d.bereik || 1; if (abs((d.s.x ?? d.x) - b.x) < w && abs((d.s.z ?? d.z) - b.z) < w) d.T.raak(K, d, P); if (P.bel || P.dood) return; }
    for (const q of K.beesten) if (!q.s.weg) { BEEST[q.n].speler?.(K, q, P); const s = q.s, B = BEEST[q.n], ry = s.y - b.y; if (s.slap > 0 || ry > b.h + .2 || ry < -B.hoog - .4) continue; const dx = s.x - b.x, dz = s.z - b.z, d2 = dx * dx + dz * dz, sl = slaat(P), rr = B.r + b.r + (sl ? b.staat === 'wervel' || b.draaiT > 0 ? .62 : .22 : -.06); if (d2 > rr * rr) continue;
        const boven = b.vy < 1 && b.y > s.y + B.hoog * .5; if (boven && !B.stekel && b.staat !== 'stamp' && b.staat !== 'druppel') { const v = typeof B.sprong === 'function' ? B.sprong(q) : B.sprong ?? 13; P.reeks++; b.y = max(b.y, s.y + B.hoog * .7); stuiter(b, v * (P.in.spring ? 1.12 : 1), !P.in.spring); if (P.in.spring) b.houdt = true; B.plat(K, q, P); if (B.zaad !== 0) K.krijgZaad(min(8, P.reeks), P, s.x, s.y + 1, s.z); meld('op', { P, q, reeks: P.reeks }); }
        else if (sl && !(boven && B.stekel && b.staat === 'stamp')) { B.klap(K, q, P, b.staat === 'stamp'); } else if (!(B.lief === true || B.lief?.(q)) && K.raakt(P, s.x, s.z)) meld('prikt', { P, q }); if (P.bel || P.dood) return; }
    // elkaars hoofd als springplank
    for (const q of K.spelers) if (q !== P && actief(q) && b.vy < -2 && !q.klaar) { const o = q.b, dy = b.y - o.y; if (dy > .8 && dy < 1.5 && hypot(o.x - b.x, o.z - b.z) < .62) { stuiter(b, 14.6, !P.in.spring); q.deuk = 1; meld('hoofd', { P, q }); } }
    if (b.y < K.diepte(P)) { gevallen(P); return; }
    // iedereen heeft zijn eigen beeld, dus niemand wordt meegesleurd: wie ver achter is, mág op een pluis naar voren drijven
    const l = K.leider; P.achter = !!l && l !== P && hypot(l.b.x - b.x, (l.b.y - b.y) * .8, l.b.z - b.z) > 19; if (P.achter && drijf) inBel(P); }
  const STIL = { x: 0, z: 0, spring: false, buk: false, druk: new Set() };
  K.diepte = (P) => L.onder ?? K.spoor.op(P.b.x, P.b.y, P.b.z, P.u ?? null).y - 11;
  function belStap(P) { const b = P.b, B = P.bel, l = K.leider, i = K.spelers.indexOf(P); B.t += DT; if (!l) return; const a = K.t * 1.1 + i * 2.1, tx = l.b.x + sin(a) * 1.7 - sin(l.b.kijk) * 1.2 + P.in.x * 2.4, tz = l.b.z + cos(a) * 1.7 - cos(l.b.kijk) * 1.2 + P.in.z * 2.4, ty = l.b.y + 1.9 + sin(K.t * 2 + i) * .3, dx = tx - b.x, dy = ty - b.y, dz = tz - b.z, d = hypot(dx, dy, dz) || 1, v = min(26, d * 3.4) * DT / d; b.x += dx * v; b.y += dy * v; b.z += dz * v; if (B.t < .7) return;
    for (const q of K.spelers) if (q !== P && actief(q) && hypot(q.b.x - b.x, q.b.y + .6 - b.y - .6, q.b.z - b.z) < 1.35 && (slaat(q) || !q.b.grond)) { uitBel(P, q); return; }
    if ((P.in.druk.has('spring') || B.t > 9) && d < 6 && R.grond(b.x, b.z, b.y + .2)) uitBel(P, null); if (K.klaar && B.t > 1.2) { const D = K.klaar.d; b.x = D.x + sin(i * 2) * 2.4; b.z = D.z + cos(i * 2) * 2.4; b.y = D.y + 3; uitBel(P, null); } }
  // melk: { x, z, hx, hz of r, y, diep, vlak(x, z, t) = hoeveel hoger of lager het hier nu staat, stroom(x, z, t) = [vx, vz] }
  if (L.water) { const uit = {}; K.water = L.water; K.vlak = (w, x, z, t = K.t) => w.y + (w.vlak ? w.vlak(x, z, t, K) : 0); R.water = (x, y, z) => { for (const w of L.water) { if (w.r ? hypot(x - w.x, z - w.z) > w.r : abs(x - w.x) > w.hx || abs(z - w.z) > w.hz) continue; const v = K.vlak(w, x, z); if (y > v + .4 || y < w.y - w.diep - 1) continue; uit.y = v; uit.vy = w.vlak ? (v - w.y - w.vlak(x, z, K.t - .02, K)) / .02 : 0; uit.diep = v - w.y + w.diep; const s = w.stroom?.(x, z, K.t, K); uit.sx = s ? s[0] : 0; uit.sz = s ? s[1] : 0; uit.w = w; return uit; } return null; }; }
  // ---- opbouwen
  for (const q0 of L.grond) { const q = { h: 0, ...q0 }; q.y0 ??= q.y1 - (q.d || 2.2); K.grond.push({ q, o: R.bij({ ...q }) }); }
  for (const [x, y, z] of L.zaden || []) { const q = { x, y, z, weg: 0 }; K.zaden.push(q); const k = cel(x, z); if (!Z.has(k)) Z.set(k, []); Z.get(k).push(q); }
  K.bijDing = (q) => { const T = DING[q.n]; if (!T) throw Error('onbekend ding: ' + q.n); const d = { y: 0, ...q, T, i: K.dingen.length }; d.s = {}; K.dingen.push(d); T.maak?.(K, d); d.s = T.begin?.(d) ?? {}; T.na?.(K, d); return d; }; (L.dingen || []).forEach(K.bijDing);
  (L.beesten || []).forEach((q, i) => { const B = BEEST[q.n]; if (!B) throw Error('onbekend beest: ' + q.n); const b = { h: -PI / 2, ...q, i }; b.y ??= (R.grond(b.x, b.z, (q.op ?? 60)), max(-50, R.gy)); b.s = B.begin(b); K.beesten.push(b); });
  // naast elk loopbeest is plek voor een maatje bij twee spelers, en nog een bij vier
  if (!L.duur && !L.baas && !L.kaart && !L.verhaal) for (const b of K.beesten.slice()) if ((b.n === 'bolletje' || b.n === 'erwtje' || b.n === 'prik') && !b.alleen) [[2, 1.7], [4, -1.7]].forEach(([n, w]) => { const x = b.x + sin(b.h) * w, z = b.z + cos(b.h) * w, g = R.grond(x, z, b.y + .4), g2 = R.grond(x + sin(b.h) * w * .4, z + cos(b.h) * w * .4, b.y + .4); if (!g || g.baan || !g2 || abs(R.grond(x, z, b.y + .4) && R.gy - b.y) > .3) return; const q = { ...b, x, z, y: b.y, min: n, er: false, i: K.beesten.length, fase: (b.fase || 0) + n * .3 }; q.s = BEEST[q.n].begin(q); q.s.weg = 1; K.beesten.push(q); });
  R.tijd(0); return K;
}
