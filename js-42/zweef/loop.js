// De Zwevende Werelden: hoe je beweegt. Eigen bewegingen, los van het kasteel, want hier draait alles om springen.
// Rekent altijd in vaste stapjes van 1/120 tel, dus op elke computer en op elke beeldsnelheid springt iedereen precies even ver.
const { hypot, sin, cos, atan2, abs, min, max, sqrt, sign, PI } = Math;
export const DT = 1 / 120;
/// Alle getallen van het gevoel bij elkaar. proef/zweef-meet.mjs meet wat eruit komt (hoogte, afstand, tijd).
export const V = {
  loop: 4.4, ren: 8.3, vol: 9.9, volNa: .9,          // wandelen, rennen, volle vaart (na .9 tel rennen)
  optrek: 30, optrekTop: 13, rem: 36, slip: 46,      // hoe snel je op gang komt en stilstaat
  draai: 13, draaiVol: 7.5,                          // bochten: hoe harder, hoe wijder
  lucht: 27, luchtRem: 9,                            // sturen in de lucht
  spring: 14.2, springVaart: .17,                    // springen; met vaart iets hoger
  op: 42, los: 104, top: 2.3, topZwaar: .52, val: 50, valMax: 24,   // zwaartekracht: omhoog, knop los, even hangen op het hoogste punt, omlaag
  rand: .12, vroeg: .15,                             // te laat springen mag, te vroeg drukken ook
  tel: .2, twee: 1.05, drie: 1.24,                   // drie sprongen op rij: steeds hoger
  verV: 13.3, verOp: 10.8, verZwaar: 30,             // verre sprong: bukken en springen in volle ren
  rol: 13.2, rolT: .46, rolSprongV: 13.7, rolOp: 12.8, rolZwaar: 33.5, rolWacht: .18,
  duw: 12.4, duwT: .15,                              // vooruitschieten in de lucht, één keer per sprong
  wervel: 5.6, wervelT: .34,                         // draaien in de lucht: een klein zetje omhoog, één keer per sprong
  stampWacht: .15, stamp: 27, stampHerstel: .16, stampSprong: 18.7, stampTijd: .28,
  duikV: 13.6, duikOp: 5.4, duikZwaar: 33,           // vanuit de stamp: duik vooruit, en rol door als je landt
  sterStamp: 21.7, sterVoor: .1, sterNa: .06,        // springen precies als je neerkomt: hoger, en de golf reikt twee keer zo ver
  til: .75, gooi: 11.2, gooiOp: 17.2,                // een vriend optillen, en gooien
  salto: 17.9, saltoV: 2.6, slipSprong: 17.2,        // hoog springen vanuit bukken of uit een slip
  muurGlij: 3.1, muurAf: 8.8, muurOp: 14.2, muurVast: .17,
  randHoog: 1.42, randLaag: .5, hang: 1.12, optrekT: .2,
  stuit: 12.4, stuitHoog: 17.2,                      // op een beest springen, met de knop vast hoger
  windT: .95, windOp: 27.2,                        // de opwindsleutel: zo lang bukken tot hij vol is, en zo hard omhoog
  zeilWind: 7.5, zeilStuur: 4.2, zeilGrip: 2.4, zeilVal: 2.5, zeilRuk: 9, zeilRukT: .5,   // het zeil: wat de wind doet, wat jij erbij stuurt, hoe zacht je daalt en hoe hard een draaiende wind je optilt
  lampV: 7.8, lampVal: 1.5, lampT: 2.1,              // de lampion: zo hard, zo zacht omlaag en zo lang zweef je op je gloed
  zwem: 5.6, zwemOp: 6.6, zwemNeer: 5.4, zwemSpring: 15.2, zwemHoog: 18.2, zwemDuw: 11.5,   // zwemmen: vooruit, omhoog, duiken, uit het water springen, en hoger als je van diep komt
  drupA: 17, drupV: 10.8, drupMax: 18.5, drupSpring: 13.6, drupStuit: .46, drupDuw: 15,   // in een dauwdruppel: rollen, bergaf harder, stuiteren
};
export const speler = (x = 0, y = 0, z = 0) => ({ x, y, z, vx: 0, vy: 0, vz: 0, r: .33, h: 1.35, grond: false, op: null, kijk: PI / 2, staat: '', t: 0, rand: 0, vroeg: 0, reeks: 0, reeksT: 0, volT: 0, duwde: false, wervelde: false, vast: 0, stil: 0, slip: 0, zwaar: 0, muurT: 0, landT: 9, wachtRol: 0, houdt: false, extra: 0, plek: { x, y, z } });
export const nul = (b) => { b.staat = ''; b.t = 0; b.zwaar = 0; };
/// Omhoog van iets af (een beest, een bloem): alle luchtdingen mogen daarna weer.
export const stuiter = (b, v, vast = false) => { b.vy = v; b.grond = false; b.op = null; b.rand = 0; b.duwde = b.wervelde = b.dook = false; b.houdt = !vast; b.gegooid = vast; if (b.staat !== 'druppel') nul(b); b.extra = b.rustig ? 1 : 0; };
/// In een dauwdruppel stappen, en er weer uit.
export const inDruppel = (b) => { nul(b); b.staat = 'druppel'; b.dm = 0; b.r = .92; b.h = 1.84; b.duwT = 0; b.vyG = 0; b.kijk = Math.hypot(b.vx, b.vz) > 1 ? atan2(b.vx, b.vz) : b.kijk; }, uitDruppel = (b, v = 10) => { nul(b); b.dm = 0; b.r = .33; b.h = 1.35; b.y += .25; stuiter(b, v, true); };
/// Een druppel rolt: traag op gang, hard bergaf, en hij stuitert. De knop voor stampen laat hem knappen.
function druppel(b, inv, R, ev) { const dt = DT, D = inv.druk, m = min(1, hypot(inv.x, inv.z)); b.duwT = max(0, b.duwT - dt); b.landT += dt; b.rand = max(0, b.rand - dt);
  if (D.has('buk')) { ev('plons'); return; } let s = hypot(b.vx, b.vz); if (m > .14) { const a = V.drupA * (b.grond ? 1 : .62) * dt, w = hypot(b.vx + inv.x * a, b.vz + inv.z * a); if (w < max(V.drupV * (1 + .05 * (b.dm || 0)) * m, s)) { b.vx += inv.x * a; b.vz += inv.z * a; } else { b.vx = (b.vx + inv.x * a) * s / w; b.vz = (b.vz + inv.z * a) * s / w; } }
  if (b.grond) { b.rand = V.rand; const o = b.op, e = .3; if (o && (o.helling || o.bol)) { b.vx += (R.top(o, b.x - e, b.z) - R.top(o, b.x + e, b.z)) / (2 * e) * 27 * dt; b.vz += (R.top(o, b.x, b.z - e) - R.top(o, b.x, b.z + e)) / (2 * e) * 27 * dt; } const f = 1 - (m > .14 ? .16 : .7) * dt; b.vx *= f; b.vz *= f; } s = hypot(b.vx, b.vz); if (s > V.drupMax) { b.vx *= V.drupMax / s; b.vz *= V.drupMax / s; } if (s > .6) b.kijk = atan2(b.vx, b.vz);
  if (D.has('rol') && b.duwT <= 0) { b.duwT = 1.1; const k = m > .14 ? atan2(inv.x, inv.z) : b.kijk, w = max(s, V.drupDuw); b.vx = sin(k) * w; b.vz = cos(k) * w; ev('sproei'); } if (b.vroeg > 0 && (b.grond || b.rand > 0)) { b.vroeg = 0; b.rand = 0; b.vy = V.drupSpring + max(0, b.vyG) * .6; b.grond = false; b.op = null; b.houdt = true; ev('drupspring'); } if (!inv.spring) b.houdt = false;
  if (!b.grond) b.vy = max(-V.valMax, b.vy - (b.vy > 0 && b.houdt ? 34 : 44) * dt); const g0 = b.grond, y0 = b.y, vx = b.vx, vz = b.vz, u = R.beweeg(b, dt); if (u.muur && hypot(vx, vz) > 3) { const vn = vx * u.nx + vz * u.nz; if (vn < -3) { b.vx = (vx - 1.62 * vn * u.nx); b.vz = (vz - 1.62 * vn * u.nz); ev('drupstoot', u); } }
  if (b.grond && g0) b.vyG = b.vyG * .8 + (b.y - y0) / dt * .2; else if (g0 && !b.grond) { b.vy = max(0, b.vyG); b.vyG = 0; } else if (u.land) { b.vyG = 0; b.landT = 0; const v = -u.val; ev('drupland', u, b.op); if (v > 5.5 && !b.op?.ding?.T.land) { b.vy = v * V.drupStuit; b.grond = false; b.op = null; b.rand = V.rand; } } }
/// Zwemmen. Bovenaan dobber je; bukken is duiken, springen vasthouden is omhoog, en wie met vaart boven komt schiet eruit als een dolfijn.
function zwem(b, inv, R, ev, w) { const dt = DT, D = inv.druk; let m = min(1, hypot(inv.x, inv.z)); if (m < .14) m = 0; const l = hypot(inv.x, inv.z) || 1, ix = m ? inv.x / l : 0, iz = m ? inv.z / l : 0;
  if (b.staat !== 'zwem') { const v = b.vy; nul(b); b.staat = 'zwem'; b.slagT = 0; b.duwde = b.wervelde = b.dook = false; b.vy = max(v * .5, -9); b.vx *= .8; b.vz *= .8; b.diepst = 0; ev('plonsin', { val: v, y: w.y }); }
  b.slagT = max(0, b.slagT - dt); b.volT = 0; b.muurT = 0; const diep = w.y - .82 - b.y, boven = diep < .16; b.diepst = max(b.diepst * (1 - .5 * dt), diep); b.boven = boven; const sx = w.sx || 0, sz = w.sz || 0;
  if (D.has('rol') && b.slagT <= .15) { b.slagT = .95; const k = m ? atan2(ix, iz) : b.kijk; b.kijk = k; b.vx = sin(k) * V.zwemDuw; b.vz = cos(k) * V.zwemDuw; if (inv.buk) b.vy = -6; else if (inv.spring && !boven) b.vy = 7; ev('slag'); }
  const g = b.slagT > .5 ? 1.2 : 5.5; b.vx += (ix * m * V.zwem + sx - b.vx) * min(1, g * dt); b.vz += (iz * m * V.zwem + sz - b.vz) * min(1, g * dt); if (m) { let d = atan2(ix, iz) - b.kijk; d = atan2(sin(d), cos(d)); b.kijk += d * min(1, 8 * dt); }
  if (boven && (b.vroeg > 0 || inv.spring && b.vy > 4.2)) { const hoog = b.diepst > 1.5 && b.vy > 3; b.vroeg = 0; b.y = max(b.y, w.y - .84); omhoog(b, (hoog ? V.zwemHoog : V.zwemSpring) + max(0, w.vy || 0) * .5, ev, 'zwemsprong'); b.uitT = .3; return; }
  const doel = inv.buk && diep < (w.diep || 9) - 1.2 ? -V.zwemNeer : inv.spring && !boven ? V.zwemOp : boven ? diep * 8 + (w.vy || 0) : 1.7 + max(0, w.vy || 0); b.vy += (doel - b.vy) * min(1, (boven && !inv.buk ? 11 : 5) * dt);
  // aan de kant: een rand die vlak boven het water ligt pak je vast
  const mu = m && boven ? R.muur(b, ix, iz) : null; if (mu) { const h = mu.top - b.y; if (h < 2.1 && h > .1 && !mu.o.glibber && R.vrij(b.x - mu.nx * .8, mu.top + .03, b.z - mu.nz * .8, b.r, b.h)) { b.nx = mu.nx; b.nz = mu.nz; b.staat = 'hang'; b.t = 0; b.hangO = mu.o; b.y = mu.top - V.hang; b.kijk = atan2(-mu.nx, -mu.nz); b.vx = b.vy = b.vz = 0; ev('rand'); return; } }
  b.grond = false; b.op = null; const u = R.beweeg(b, dt); if (b.grond && w.y - b.y < .78) { nul(b); b.landT = 0; b.reeks = 0; ev('sta'); } void u; }
/// Eén stapje van 1/120 tel. inv = { x, z (richting in de wereld, lengte 0..1), spring, buk (vast), druk: Set }. ev(naam, ...) vertelt wat er gebeurt.
export function stap(b, inv, R, ev) {
  const dt = DT; let m = min(1, hypot(inv.x, inv.z)); if (m < .14) m = 0; const l = hypot(inv.x, inv.z) || 1, ix = m ? inv.x / l : 0, iz = m ? inv.z / l : 0, D = inv.druk, s = hypot(b.vx, b.vz);
  b.t += dt; b.landT += dt; b.vast = max(0, b.vast - dt); b.slip = max(0, b.slip - dt); b.stil = max(0, b.stil - dt); b.wachtRol = max(0, b.wachtRol - dt); b.muurT = max(0, b.muurT - dt); b.vroeg = D.has('spring') ? V.vroeg : max(0, b.vroeg - dt); b.reeksT = max(0, b.reeksT - dt);
  if (b.staat === 'druppel') { druppel(b, inv, R, ev); return; } b.uitT = max(0, (b.uitT || 0) - dt); b.hupT = max(0, (b.hupT || 0) - dt); if (R.water && b.staat !== 'hang' && b.staat !== 'optrek' && b.uitT <= 0) { const w = R.water(b.x, b.y, b.z); if (w && (b.staat === 'zwem' || b.y + .92 < w.y)) { zwem(b, inv, R, ev, w); return; } if (b.staat === 'zwem') nul(b); } if (b.lamp) { b.lampUit = max(0, (b.lampUit || 0) - dt); if (b.grond || b.staat === 'hang' || b.staat === 'glij') b.gloed = 1; }
  // ---- hangen aan een rand en je optrekken
  if (b.staat === 'hang') { b.vx = b.vy = b.vz = 0; const o = b.hangO; if (!o.aan) { nul(b); return; } if (o.baan) { const e = R.un || 1; b.x += o.dx * e; b.y += o.dy * e; b.z += o.dz * e; } const naar = -(ix * b.nx + iz * b.nz); if (D.has('buk') || naar < -.5 && b.t > .15) { nul(b); b.vast = .18; b.vx = b.nx * 2; b.vz = b.nz * 2; ev('los'); return; } if (b.vroeg > 0 || naar > .4 && b.t > .13) { b.vroeg = 0; b.staat = 'optrek'; b.t = 0; b.van = { x: b.x, y: b.y, z: b.z }; ev('optrek'); } return; }
  if (b.staat === 'optrek') { const o = b.hangO, q = min(1, b.t / V.optrekT), top = R.top(o, b.x - b.nx * .7, b.z - b.nz * .7); if (o.baan) { const e = R.un || 1; b.van.x += o.dx * e; b.van.y += o.dy * e; b.van.z += o.dz * e; } b.y = b.van.y + (top + .02 - b.van.y) * min(1, q * 1.7); const v = max(0, (q - .4) / .6) * .72; b.x = b.van.x - b.nx * v; b.z = b.van.z - b.nz * v; b.vx = b.vy = b.vz = 0; if (q >= 1) { nul(b); b.grond = true; b.op = o; b.y = top; b.vx = -b.nx * 4 * m; b.vz = -b.nz * 4 * m; b.reeks = 0; b.duwde = b.wervelde = b.dook = false; ev('sta'); } return; }
  // ---- stampen
  if (b.staat === 'stamp') { b.vx *= .9; b.vz *= .9; if (b.t < V.stampWacht) { b.vy = 0; } else b.vy = -V.stamp; if (D.has('rol') && b.t > .05 && !b.dook) { const k = m ? atan2(ix, iz) : b.kijk; nul(b); b.staat = 'duik'; b.dook = b.duwde = b.wervelde = true; b.kijk = k; b.vx = sin(k) * V.duikV; b.vz = cos(k) * V.duikV; b.vy = V.duikOp; b.zwaar = V.duikZwaar; b.vroeg = 0; ev('duik'); } else { const u = R.beweeg(b, dt); if (u.land) { nul(b); b.staat = 'plat'; b.landT = 0; b.ster = b.vroeg > V.vroeg - V.sterVoor; ev('plof', u, b.op); } return; } }
  if (b.staat === 'plat') { b.vx = b.vz = 0; if (b.vroeg > 0 && b.grond) { b.vroeg = 0; const top = b.ster || D.has('spring') && b.t < V.sterNa; omhoog(b, top ? V.sterStamp : V.stampSprong, ev, top ? 'ster' : 'hoog'); } else { R.beweeg(b, dt); if (b.t > V.stampHerstel && (m || b.t > V.stampTijd) || !b.grond) nul(b); return; } }
  // ---- op de grond
  if (b.grond) {
    b.rand = V.rand; b.duwde = b.wervelde = b.dook = false; b.extra = b.rustig ? 1 : 0; const buk = !!inv.buk;
    if (b.staat === 'ver' || b.staat === 'rolsprong' || b.staat === 'duw' || b.staat === 'salto' || b.staat === 'wervel') nul(b);
    if (D.has('rol') && b.wachtRol <= 0 && b.staat !== 'rol') { const k = m ? atan2(ix, iz) : b.kijk; b.staat = 'rol'; b.t = 0; b.kijk = k; b.vx = sin(k) * max(V.rol, s); b.vz = cos(k) * max(V.rol, s); ev('rol'); }
    if (b.staat === 'rol') { const w = hypot(b.vx, b.vz), k0 = atan2(b.vx, b.vz); let k = k0; if (m) { let d = atan2(ix, iz) - k0; d = atan2(sin(d), cos(d)); k += max(-3.2 * dt, min(3.2 * dt, d)); } const doel = b.t < V.rolT * .55 ? V.rol : V.ren, w2 = w + max(-16 * dt, min(30 * dt, doel - w)); b.vx = sin(k) * w2; b.vz = cos(k) * w2; b.kijk = k; if (b.t > V.rolT) { nul(b); b.wachtRol = V.rolWacht; b.volT = V.volNa; } }
    else if (buk) { if (b.staat !== 'buk') { b.staat = 'buk'; b.t = 0; ev(s > 5 ? 'glij' : 'buk'); } const f = max(0, 1 - (s > 5 ? 1.5 : 7) * dt); b.vx *= f; b.vz *= f; if (m && s < 1.6) { b.kijk = atan2(ix, iz); b.vx = ix * 1.5 * m; b.vz = iz * 1.5 * m; }
      if (b.wind && s < 1.7) { const o = b.span || 0; b.span = min(1, o + dt / V.windT); if (Math.floor(b.span * 5) !== Math.floor(o * 5)) ev(b.span >= 1 ? 'opgewonden' : 'winden'); } }
    else { if (b.staat === 'buk') nul(b); b.span = 0;
      const omkeer = m && s > 5.2 && (ix * b.vx + iz * b.vz) / s < -.5; if (omkeer && !b.slip) { b.slip = .26; ev('slip'); }
      if (b.slip > 0 && m) { const w = max(0, s - V.slip * dt); if (s > .01) { b.vx *= w / s; b.vz *= w / s; } if (w < .6) { b.slip = 0; b.kijk = atan2(ix, iz); } b.volT = 0; }
      else if (m) { b.volT = m > .9 && s > V.ren - .6 ? b.volT + dt : max(0, b.volT - 3 * dt); const doel = m > .9 ? (b.volT >= V.volNa ? V.vol : V.ren) : V.loop * min(1, m / .7) + (m > .7 ? (V.ren - V.loop) * (m - .7) / .2 : 0), k0 = s > .3 ? atan2(b.vx, b.vz) : atan2(ix, iz); let d = atan2(ix, iz) - k0; d = atan2(sin(d), cos(d)); const rate = (V.draai + (V.draaiVol - V.draai) * min(1, s / V.ren)) * dt, k = k0 + max(-rate, min(rate, d)), scherp = 1 - .35 * min(1, abs(d)), a = (s < doel * .7 ? V.optrek : V.optrekTop) * dt, w = s < doel * scherp ? min(doel * scherp, s + a) : max(doel * scherp, s - V.rem * .55 * dt); b.vx = sin(k) * w; b.vz = cos(k) * w; b.kijk = k; }
      else { b.volT = 0; const w = max(0, s - V.rem * (b.op?.glad ? .16 : 1) * dt); if (s > .001) { b.vx *= w / s; b.vz *= w / s; } } }
    if (b.vroeg > 0) { b.vroeg = 0; const w = hypot(b.vx, b.vz), hk = atan2(b.vx, b.vz);
      if (b.staat === 'rol') { omhoog(b, V.rolOp, ev, 'rolsprong'); b.zwaar = V.rolZwaar; b.vx = sin(hk) * V.rolSprongV; b.vz = cos(hk) * V.rolSprongV; b.staat = 'rolsprong'; b.duwde = b.wervelde = true; }
      else if (buk && w > 4.6) { const k = m ? atan2(ix, iz) : hk; omhoog(b, V.verOp, ev, 'ver'); b.zwaar = V.verZwaar; b.vx = sin(k) * V.verV; b.vz = cos(k) * V.verV; b.kijk = k; b.staat = 'ver'; b.duwde = b.wervelde = true; }
      else if (buk && b.span > .45) { omhoog(b, V.windOp * (.6 + .4 * b.span), ev, 'windsprong'); b.gegooid = true; /* een veer die losschiet, schiet helemaal los: kort tikken is genoeg */ b.span = 0; b.staat = ''; }
      else if (buk) { omhoog(b, V.salto, ev, 'salto'); b.vx = -sin(b.kijk) * V.saltoV; b.vz = -cos(b.kijk) * V.saltoV; b.staat = 'salto'; }
      else if (b.slip > 0) { b.slip = 0; b.kijk = m ? atan2(ix, iz) : b.kijk; b.vx = sin(b.kijk) * 5; b.vz = cos(b.kijk) * 5; omhoog(b, V.slipSprong, ev, 'hoog'); }
      else { const n = b.reeksT > 0 && w > 4.5 ? b.reeks + 1 : 1; b.reeks = n > 3 ? 1 : n; omhoog(b, (V.spring + V.springVaart * min(w, V.vol)) * [1, 1, V.twee, V.drie][b.reeks], ev, ['', 'spring', 'spring2', 'spring3'][b.reeks]); } }
  } else {
    // ---- in de lucht
    b.rand = max(0, b.rand - dt); b.span = 0; const w = hypot(b.vx, b.vz);
    if (b.vroeg > 0 && b.rand > 0) { b.vroeg = 0; b.rand = 0; b.reeks = 1; if (inv.buk && w > 4.6) { omhoog(b, V.verOp, ev, 'ver'); b.zwaar = V.verZwaar; const k = atan2(b.vx, b.vz); b.vx = sin(k) * V.verV; b.vz = cos(k) * V.verV; b.staat = 'ver'; b.duwde = b.wervelde = true; } else if (b.staat === 'rol') { const k = atan2(b.vx, b.vz); omhoog(b, V.rolOp, ev, 'rolsprong'); b.zwaar = V.rolZwaar; b.vx = sin(k) * V.rolSprongV; b.vz = cos(k) * V.rolSprongV; b.staat = 'rolsprong'; b.duwde = b.wervelde = true; } else omhoog(b, V.spring + V.springVaart * min(w, V.vol), ev, 'spring'); }
    if (b.staat === 'rol' && b.rand <= 0) nul(b); if (b.staat === 'buk') nul(b);
    // sturen: nooit ineens harder, wel altijd bij te sturen
    if (b.staat === 'duw') { if (b.t > V.duwT) { b.staat = 'naduw'; b.t = 0; } else b.vy = 0; }
    else if (b.vast <= 0 && m) { const a = V.lucht * (b.staat === 'ver' || b.staat === 'rolsprong' || b.staat === 'duik' ? .5 : 1) * dt, cap = max(V.ren * m, min(w, V.verV)); b.vx += ix * a; b.vz += iz * a; const q = hypot(b.vx, b.vz); if (q > cap) { b.vx *= cap / q; b.vz *= cap / q; } if (b.staat !== 'salto' && b.staat !== 'muur') { let d = atan2(ix, iz) - b.kijk; d = atan2(sin(d), cos(d)); b.kijk += d * min(1, 9 * dt); } }
    else if (b.vast <= 0) { const q = max(0, w - V.luchtRem * dt); if (w > .001) { b.vx *= q / w; b.vz *= q / w; } }
    // muur: glijden, afzetten, rand pakken
    const mu = m && b.staat !== 'duw' ? R.muur(b, ix, iz) : null;
    if (mu && b.vast <= 0) { const h = mu.top - b.y; b.muurT = .12; b.nx = mu.nx; b.nz = mu.nz; b.muurO = mu.o;
      if (h < V.randLaag && b.vy < 5 && !mu.o.glibber && R.vrij(b.x - mu.nx * .8, mu.top + .03, b.z - mu.nz * .8, b.r, b.h)) { /* je voeten zijn er bijna: je stapt er vanzelf op */ b.vy = max(b.vy, sqrt(2 * V.op * (h + .16))); b.houdt = true; b.hupT = .3; ev('hup'); }
      else if (h >= V.randLaag && h < V.randHoog && b.vy < 2.5 && !mu.o.glibber && R.vrij(b.x - mu.nx * .8, mu.top + .03, b.z - mu.nz * .8, b.r, b.h)) { b.staat = 'hang'; b.t = 0; b.hangO = mu.o; b.y = mu.top - V.hang; b.kijk = atan2(-mu.nx, -mu.nz); b.vx = b.vy = b.vz = 0; b.duwde = b.wervelde = b.dook = false; b.zwaar = 0; ev('rand'); return; } }
    if (b.vroeg > 0 && b.muurT > 0 && b.rand <= 0) { b.vroeg = 0; b.muurT = 0; b.vx = b.nx * V.muurAf; b.vz = b.nz * V.muurAf; b.vy = V.muurOp; b.kijk = atan2(b.nx, b.nz); nul(b); b.staat = 'muur'; b.vast = V.muurVast; b.houdt = true; b.gegooid = false; b.duwde = b.wervelde = b.dook = false; b.reeks = 0; ev('muursprong'); }
    else if (b.vroeg > 0 && b.extra > 0 && b.rand <= 0) { b.vroeg = 0; b.extra--; omhoog(b, V.spring * .94, ev, 'dubbel'); }
    if (D.has('buk') && b.staat !== 'stamp') { nul(b); b.staat = 'stamp'; ev('stamp'); return; }
    if (D.has('rol') && !b.duwde) { b.duwde = b.wervelde = true; const k = m ? atan2(ix, iz) : b.kijk; nul(b); b.staat = 'duw'; b.kijk = k; b.vx = sin(k) * V.duw; b.vz = cos(k) * V.duw; b.vy = 0; ev('duw'); }
    if (D.has('aanval') && !b.wervelde) { b.wervelde = b.duwde = true; nul(b); b.staat = 'wervel'; b.vy = max(b.vy, V.wervel); b.houdt = false; b.gegooid = true; ev('wervel'); }
    if (b.staat === 'wervel' && b.t > V.wervelT) nul(b);
    // de lampion: de knop vasthouden terwijl je daalt. Je zweeft zolang hij gloeit.
    if (b.lamp && b.staat !== 'duw' && !(b.zeil && b.wx !== undefined)) { if (b.staat === 'lamp') { if (!inv.spring || b.gloed <= 0 || b.lampUit > 0) { if (b.gloed <= 0) ev('lampuit'); nul(b); } } else if (inv.spring && b.vy < -.3 && b.gloed > .06 && !(b.lampUit > 0) && b.staat !== 'glij' && b.muurT <= 0) { nul(b); b.staat = 'lamp'; b.gegooid = false; ev('lamp'); }
      if (b.staat === 'lamp') { b.gloed = max(0, b.gloed - dt / V.lampT); const q = hypot(b.vx, b.vz); if (q > V.lampV) { const f = max(V.lampV / q, 1 - 1.6 * dt); b.vx *= f; b.vz *= f; } if (b.warm > 0) { b.warm -= dt; b.gloed = 1; b.vy += (b.warmV - b.vy) * min(1, 6 * dt); } else b.vy += (-V.lampVal - b.vy) * min(1, 8 * dt); const u = R.beweeg(b, dt); if (u.stoot) ev('stoot', u, u.stoot); if (u.land) { nul(b); b.landT = 0; b.reeksT = V.tel; ev('land', u, b.op); } return; } }
    /* het zeil van de Stormzee: hou springen ingedrukt en je hangt eraan. De wind (wx, wz: gezet door DING.weer) draagt je, sturen doe je er zelf bij; draait de wind, dan geeft het doek een ruk omhoog */
    if (b.zeil && b.staat !== 'duw' && (b.wx !== undefined || !b.lamp)) { if (b.staat === 'zeil') { if (!inv.spring) nul(b); } else if (inv.spring && b.vy < -.3 && b.staat !== 'glij' && b.muurT <= 0) { nul(b); b.staat = 'zeil'; b.gegooid = false; ev('zeil'); }
      if (b.staat === 'zeil') { const q = min(1, V.zeilGrip * dt), ix = inv.x || 0, iz = inv.z || 0; b.vx += ((b.wx || 0) * V.zeilWind + ix * V.zeilStuur - b.vx) * q; b.vz += ((b.wz || 0) * V.zeilWind + iz * V.zeilStuur - b.vz) * q; if (b.rukT > 0) { b.rukT -= dt; b.vy += (V.zeilRuk - b.vy) * min(1, 9 * dt); } else b.vy += (-V.zeilVal - b.vy) * min(1, 5 * dt); if (hypot(b.vx, b.vz) > 1.5) b.kijk = atan2(b.vx, b.vz); const u = R.beweeg(b, dt); if (u.stoot) ev('stoot', u, u.stoot); if (u.land) { nul(b); b.landT = 0; b.reeksT = V.tel; ev('land', u, b.op); } return; } }
    if (!inv.spring) b.houdt = false;
    const glijdt = b.muurT > .09 && b.vy < 0 && b.staat !== 'duw';
    if (glijdt) { b.vy = max(b.vy - 20 * dt, -V.muurGlij); if (b.staat !== 'glij') { nul(b); b.staat = 'glij'; ev('muur'); } } else { if (b.staat === 'glij') nul(b); if (b.staat !== 'duw') { const g = b.zwaar ? b.zwaar : b.vy > 0 ? (b.houdt || b.gegooid || b.hupT > 0 ? V.op : V.los) : V.val; b.vy = max(-V.valMax, b.vy - g * (abs(b.vy) < V.top && !b.zwaar ? V.topZwaar : 1) * (b.licht || 1) * dt); } }
  }
  if (D.has('aanval') && b.grond && b.staat !== 'rol') { b.draaiT = .32; ev('draai'); } b.draaiT = max(0, (b.draaiT || 0) - dt);
  const u = R.beweeg(b, dt);
  if (u.stoot) { b.houdt = false; ev('stoot', u, u.stoot); }
  if (u.land) { b.gegooid = false; b.landT = 0; b.reeksT = V.tel; if (b.staat === 'ver' || b.staat === 'rolsprong' || b.staat === 'naduw') b.volT = V.volNa; if (b.staat === 'duik') { const w = max(V.rol, hypot(b.vx, b.vz)); nul(b); b.staat = 'rol'; b.vx = sin(b.kijk) * w; b.vz = cos(b.kijk) * w; b.wachtRol = 0; ev('koprol'); } if (b.staat !== 'rol') nul(b); ev('land', u, b.op); } else if (!b.grond && b.rand === V.rand && b.vy <= 0) b.vy = 0;
}
function omhoog(b, v, ev, naam) { b.vy = v; b.grond = false; b.op = null; b.rand = 0; b.houdt = true; b.gegooid = false; b.zwaar = 0; b.t = 0; b.staat = ''; b.sprong = naam; ev(naam); }
