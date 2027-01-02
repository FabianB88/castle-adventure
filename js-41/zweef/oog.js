// De Zwevende Werelden: de camera. Iedere speler heeft er een. Hij hangt aan een spoor door het level: elk punt zegt waar je heen kijkt, hoe steil en van hoe ver.
// Rustig is het belangrijkste: hij kijkt vooruit in de richting waarin je rent, en gaat pas omhoog als je ergens landt, dus springen schudt het beeld niet.
import { klem } from '../basis.js';
const { sin, cos, exp, hypot, max, min, abs, PI, atan2 } = Math, glij = (a, b, dt, r) => a + (b - a) * (1 - exp(-r * dt)), hoek = (a) => atan2(sin(a), cos(a));
/// Hoe diep iemand onder de melk zit, en waar het oppervlak is. Alleen in zeeën waar je onder water kunt kijken.
export const onderMelk = (K, x, y, z) => { const w = K.water?.[0]; if (!w?.onder) return { diep: -9 }; const zee = K.vlak(w, x, z); return { diep: zee - y - .9, zee }; };
const OVER = .75;
export function maakOog(T, spoor) {
  const C = new T.PerspectiveCamera(36, 16 / 9, .5, 1100), S = { x: 0, y: 0, z: 0, vx: 0, vz: 0, h: PI, k: .4, a: 14, ruim: 0, tril: 0, u: null, vast: null, op: 0, duik: 0, m: 1, nat: false, kk: 0, dy: 0 }; let nieuw = true;
  return { C, S, spring() { nieuw = true; S.u = null; }, schok(n) { S.tril = min(.5, max(S.tril, n)); },
    /// Van stick naar wereld: omhoog is altijd van de camera af.
    richting(x, y) { const h = S.h; return { x: sin(h) * y - cos(h) * x, z: cos(h) * y + sin(h) * x }; },
    /// L: wie er meedoet { x, y, z, vx, vz, grond, gy }. gy = hoogte van de laatste grond onder de voeten.
    stap(dt, L, vorm = 16 / 9) {
      // een smal beeld (samen op één scherm) kijkt ruimer, zodat je net zo ver vooruit ziet
      const f = atan2(max(.35, min(.58, .47 / vorm)), 1) * 360 / PI; if (abs(C.fov - f) > .01 || abs(C.aspect - vorm) > .001) { C.fov = f; C.aspect = vorm; C.updateProjectionMatrix(); }
      if (!L.length) return; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9, vx = 0, vz = 0, mm = 1; for (const b of L) if (b.m) mm = b.m; /* wie klein is, ziet de wereld van dichtbij; niet helemaal in verhouding, zodat je ook ziet dat je klein of groot bent */ S.m = nieuw ? mm ** .82 : glij(S.m, mm ** .82, dt, 4.2); for (const b of L) { const y = b.y > b.gy + 2.3 * mm ? b.y - 2.3 * mm : b.y < b.gy ? b.y : b.gy; x0 = min(x0, b.x); x1 = max(x1, b.x); z0 = min(z0, b.z); z1 = max(z1, b.z); y0 = min(y0, y); y1 = max(y1, y); vx += b.vx / L.length; vz += b.vz / L.length; }
      let mx = (x0 + x1) / 2; const my = (y0 + y1) / 2, mz = (z0 + z1) / 2, q = S.vast || spoor.op(mx, my, mz, S.u); S.u = q.u ?? S.u; /* rond een toren: altijd van jou naar het midden kijken */ const W = spoor.toren; if (W && !S.vast && my > W.y0 && my < W.y1 && hypot(mx - W.x, mz - W.z) < W.r) { q.h = W.h ?? atan2(W.x - mx, W.z - mz); q.a = W.a ?? q.a; q.k = W.k ?? q.k; S.mid = W.h !== undefined ? W.x : null; } else S.mid = null; const breed = hypot(x1 - x0, z1 - z0), hoog = y1 - y0, ruim = klem(max(breed * .62 - 3, hoog * 1.1 - 2.4), 0, S.vast?.ruim ?? 11);
      if (S.mid !== null) { mx = S.mid; vx = 0; } /* tussen twee muren: het midden blijft het midden */
      if (nieuw) { nieuw = false; Object.assign(S, { x: mx, y: my, z: mz, h: q.h, k: q.k, a: q.a, ruim, vx: 0, vz: 0 }); }
      // vooruitkijken: traag op gang, zodat een korte draai het beeld niet heen en weer gooit
      const s = hypot(vx, vz) / mm, v = s > 2 ? min(1, (s - 2) / 6) * (vorm < 1.2 ? 3.7 : 2.7) / s : 0; S.vx = glij(S.vx, vx * v, dt, 2.1); S.vz = glij(S.vz, vz * v, dt, 2.1);
      // waar de weg klimt of daalt, kijkt hij alvast die kant op, en een eind verder weg
      const p = !S.vast && S.u !== null ? spoor.punt(S.u + 7) : null, op = p ? klem((p.y - q.y) * .5, -3.6, 2.6) : 0; S.op = glij(S.op, op, dt, 1.6); /* wie duikt of in een bel stijgt, kijkt die kant op */ let dk = 0; for (const b of L) dk += (b.duik || 0) / L.length; S.duik = glij(S.duik, klem(dk * .62, -3.4, 3.4), dt, 2.2);
      S.x = glij(S.x, mx, dt, 9); S.z = glij(S.z, mz, dt, 9); S.y = glij(S.y, my, dt, my < S.y ? 7.5 : 5.4); S.h += hoek(q.h - S.h) * (1 - exp(-2.3 * dt)); S.k = glij(S.k, q.k, dt, 2.3); S.a = glij(S.a, q.a, dt, 2.3); S.ruim = glij(S.ruim, ruim, dt, ruim > S.ruim ? 4 : 1.2); S.tril = max(0, S.tril - dt * 1.6);
      const a = (S.a + abs(S.op) * .9) * S.m + S.ruim, tx = S.x + S.vx, tz = S.z + S.vz, ty0 = S.y + 1.35 * S.m + klem(S.op + S.duik, -4.4, 3.4) * min(1, S.m);
      // wie onder de melk zwemt, neemt de camera mee naar beneden: het oppervlak mag nooit tussen jou en het beeld zitten
      let zee = 1e9; for (const b of L) if (b.diep > (S.nat ? .35 : .8)) zee = min(zee, b.zee); S.nat = zee < 1e8; const dy = S.nat ? min(0, zee - .75 - ty0) : 0; S.dy = glij(S.dy, dy, dt, S.nat ? 9 : 4); const ty = ty0 + S.dy, kk = S.nat ? min(0, Math.asin(klem((zee - .55 - ty) / a, -.3, 1)) - S.k) : 0; S.kk = glij(S.kk, kk, dt, S.nat ? 9 : 4); const k = S.k + S.kk, ck = cos(k), t = S.tril * S.tril, w = performance.now() / 1000; C.position.set(tx - sin(S.h) * ck * a + t * sin(w * 71), ty + sin(k) * a + t * sin(w * 93), tz - cos(S.h) * ck * a);
      // vlak bij het oppervlak zie je alleen een brede roze band: die strook slaat de camera over, er meteen onder of er meteen boven
      { let z0; for (const b of L) if (b.zee !== undefined) z0 = b.zee; if (z0 !== undefined) { const d = C.position.y - z0; if (S.nat ? d < OVER : d < OVER && d > -OVER) C.position.y = S.nat ? min(C.position.y, z0 - OVER) : z0 + OVER; } }
      C.lookAt(tx + t * .5 * sin(w * 83), ty, tz); C.updateMatrixWorld();
    } };
}
