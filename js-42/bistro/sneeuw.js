// Sneeuwtoppen: in elke keuken één ding dat verandert hoe je samenwerkt. Alleen rekenwerk, geen three.js; landen.js roept dit aan.
// 1 schuif: wat je over het ijs gooit glijdt door en springt aan de overkant vanzelf op de plank. 2 adem: voer Smeul en zijn warme adem ontdooit alles wat voor zijn bek ligt. 3 kruip: dicht bij elkaar blaast de wind je niet weg. 4 brug: één tegelijk, anders breekt het ijs. 5 dooft: de storm blaast fornuizen uit, en jij steekt ze weer aan. 6 vriest: wat los ligt bevriest als Opa Vorst blaast, dus houd het vast.
const { hypot, sin, cos, min, max, floor, round, abs } = Math;
export const ADEM = 2.6, BRUGWEG = 7, VRIES = 2.2; // seconden: zo lang blaast Smeul warm, zo lang is een brug weg, zo lang waarschuwt Opa Vorst
export function maakSneeuw(K, { rnd, meld, TEGEL, eten }) {
  const { L, koks, stations: S } = K, IX = (x) => round(x / TEGEL + (K.B - 1) / 2), IZ = (z) => round(z / TEGEL + (K.H - 1) / 2), leeft = (P) => !P.weg && P.valT <= 0 && !P.vlucht, mag = () => K.land?.mag;
  // --- 1. schuiven
  const schuif = (q, dt) => { if (!L.schuif || q.loopt || q.y > .35 || !q.glij) return false; const v = hypot(q.vx, q.vz); if (v < .5) { q.glij = 0; return false; } const rx = q.vx / v, rz = q.vz / v;
    const P = koks.find((k) => (k !== q.van || q.t > .8) && !k.heeft && leeft(k) && hypot(k.b.p.x - q.x, k.b.p.z - q.z) < .62); if (P) { K.los.splice(K.los.indexOf(q), 1); P.heeft = q.e; K.raak(q.e, P); meld('vang', { P, van: q.van }); return true; }
    q.y = .1; q.vy = 0; q.x += q.vx * dt; q.z += q.vz * dt; const g = K.land.opIJs(q.x, q.z) ? .12 : .9, n = max(0, v - g * v * dt - .15 * dt); q.vx = rx * n; q.vz = rz * n;
    const s = S.find((s) => abs(s.x - q.x - rx * .22) < TEGEL / 2 && abs(s.z - q.z - rz * .22) < TEGEL / 2); if (s) { /* tegen een aanrecht: met een sprongetje erop, en de gewone regels bepalen of het er past */ q.glij = 0; q.x = s.x - rx * .1; q.z = s.z - rz * .1; q.y = 1.22; q.vx = rx * .2; q.vz = rz * .2; q.vy = .6; meld('glijop', { s, q }); }
    return true; };
  // --- 2. warme adem
  const bekken = S.filter((s) => s.soort === 'bek'), inAdem = (x, z) => K.adem > 0 && bekken.some((s) => abs(s.z - z) < TEGEL * 1.55 && (!K.L.ploeg || x * s.x > 0));
  // --- 3. bij elkaar kruipen
  const beschut = (P) => koks.some((Q) => Q !== P && leeft(Q) && hypot(Q.b.p.x - P.b.p.x, Q.b.p.z - P.b.p.z) < 1.5), luwte = (P) => { const w = K.wind, x = P.b.p.x - w.wx * TEGEL * .8, z = P.b.p.z - w.wz * TEGEL * .8; return S.some((s) => abs(s.x - x) < TEGEL * .62 && abs(s.z - z) < TEGEL * .62); };
  // --- 4. bruggen van ijs: L.brug = [[i, j]]
  const BR = (L.brug || []).map(([i, j]) => ({ i, j, x: K.X(i), z: K.Z(j), h: 1, weg: 0, op: 0, kraakt: 0 })), brugBij = (i, j) => BR.find((b) => b.i === i && b.j === j), bruggen = (dt) => { for (const b of BR) { if (b.weg > 0) { b.weg -= dt; if (b.weg <= 0) { b.weg = 0; b.h = 1; b.kraakt = 0; meld('brugterug', { b }); } continue; }
    b.op = koks.filter((P) => leeft(P) && abs(P.b.p.x - b.x) < TEGEL * .62 && abs(P.b.p.z - b.z) < TEGEL * .55).length; const ander = BR.some((o) => o !== b && o.weg > 0 && (!L.ploeg || (o.x > 0) === (b.x > 0)));
    if (b.op > 1) b.h -= dt * 1.5; else if (b.op === 1) b.h -= dt * .22; else b.h = min(1, b.h + dt * .25); if (ander) b.h = max(.2, b.h); /* nooit allebei tegelijk weg: dan zat je vast */ if (b.h < .6 && !b.kraakt) { b.kraakt = 1; meld('kraakt', { b }); } if (b.h > .8) b.kraakt = 0; if (b.h <= 0) { b.weg = BRUGWEG; meld('brugweg', { b }); } } };
  // --- 5. fornuizen die uitwaaien
  const vuren = S.filter((s) => s.soort === 'fornuis' || s.soort === 'oven'), doof = () => { /* één kok alleen (in het spel helpt Pit dan altijd mee) komt er niet aan toe */ if (koks.length < 2) return; const Q = vuren.filter((s) => !s.koud && !(s.vuur > 0)); let n = min(Q.length, 1 + floor(koks.length / 5)); while (n-- > 0) { const s = Q.splice(floor(rnd() * Q.length), 1)[0]; s.koud = 1; s.blaas = 0; meld('dooft', { s }); } }, steek = (P, s) => { s.koud = 0; s.blaas = 0; meld('weeraan', { P, s }); };
  // --- 6. Opa Vorst blaast: na een waarschuwing bevriest wat los ligt
  let vriesT = 0; const vries = () => { let n = 0; for (const e of [...S.filter((s) => (s.soort === 'blad' || s.soort === 'plank') && !(s.vuur > 0)).map((s) => s.op), ...K.los.map((q) => q.e)]) if (e && (eten(e) || e.n === 'bord' && e.inh?.length) && !(e.ijs > 0)) { e.ijs = 1; n++; } meld('bevriest', { n }); }; void sin; void cos; void mag;
  return { BR, vries: () => vriesT, inAdem,
    /// een worp in de schuifkeuken blijft laag en glijdt
    worp(q) { if (!L.schuif) return; q.glij = 1; q.y = .3; q.vy = 0; const v = hypot(q.vx, q.vz) || 1; q.vx *= 7.6 / v; q.vz *= 7.6 / v; },
    los: schuif, warm: (x, z) => inAdem(x, z) ? 2.2 : 0, gat: (i, j) => brugBij(i, j)?.weg > 0, broos: (i, j, P) => { const b = brugBij(i, j); return !!b && (b.weg > 0 || b.h < .5 || koks.some((Q) => Q !== P && leeft(Q) && abs(Q.b.p.x - b.x) < TEGEL * .9 && abs(Q.b.p.z - b.z) < TEGEL * .5)); },
    /// hoe hard de wind deze kok duwt: in je eentje hard, bij elkaar of achter een aanrecht bijna niet
    greep: (P) => !L.kruip ? .7 : (P.schuilt = beschut(P)) ? .1 : luwte(P) ? .6 : 2.3,
    hoor(w) { if (w === 'voer' && L.adem) { K.adem = ADEM; meld('adem', {}); } if (w === 'wind' && L.dooft) doof(); if (w === 'blaast' && L.vriest) { vriesT = VRIES; meld('vriest', {}); } },
    pak(P, s, h) { if (h?.n !== 'kool' || !s.koud) return false; P.heeft = null; steek(P, s); return true; },
    werk(P, s, dt) { if (!s.koud || P.heeft) return false; /* gloeiende kooltjes aanblazen: samen gaat het drie keer zo snel */ (s.blazers ||= new Map()).set(P, K.t); let n = 0; for (const u of s.blazers.values()) if (K.t - u < .12) n++; s.blaas = (s.blaas || 0) + dt * (n > 1 ? 1.5 : 1) / 3; P.bezig = 'aanblaas'; if (s.blaas >= 1) steek(P, s); return true; },
    stap(dt) { if (K.adem > 0) K.adem = max(0, K.adem - dt); if (BR.length) bruggen(dt); if (vriesT > 0 && (vriesT -= dt) <= 0) { vriesT = 0; vries(); } } };
}
