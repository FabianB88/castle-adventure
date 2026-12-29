// Speeltoestellen die je overal neerzet: de draaimolen en de wip nemen je mee, op het springkussen veer je op, en op de klimkoepel loop je naar boven.
import { naar } from './basis.js';
const PAARD = 1.55;
/// Botsvormen die niet in één blok passen: rijtjes ronde zuiltjes, zodat het toestel in elke richting mag staan.
export const RONDS = {
  springkussen: [...[-.55, 0, .55].map((x) => [x, 2.35, .3, .27, 0]), ...[-1.6, -.8, 0, .8, 1.6].map((x) => [x, -2.0, .36, 2.0, 0]), ...[-1, 1].flatMap((s) => [-1.5, -.75, 0, .75, 1.5].map((z) => [s * 2.08, z, .3, 1.75, 0])), ...[[-2.05, -1.95], [2.05, -1.95], [-2.05, 1.95], [2.05, 1.95]].map(([x, z]) => [x, z, .48, 2.6, 0])],
  draaimolen: [[0, 0, .5, 2.8, .3]],
};
export function maakKermis(W, plaats, { geluid, tril, spat }) {
  let t = 0; const plek = (q, dx, dz) => ({ x: q.d.x + dx * Math.cos(q.d.h) + dz * Math.sin(q.d.h), z: q.d.z - dx * Math.sin(q.d.h) + dz * Math.cos(q.d.h) });
  const mee = (s, z, h) => { Object.assign(s.b.p, { x: z.x, y: z.y, z: z.z }); s.b.kijk = h; if (s.A) s.A.richting = h; };
  return { stap(dt, wie) { t += dt; for (const q of plaats.staat) { const n = q.d.n;
    if (n === 'draaimolen') { const op = wie.filter((s) => q.zit.includes(s.b.zit)); q.vaart = naar(q.vaart ?? .12, op.length ? .95 : .12, dt, .8); q.hoek = (q.hoek || 0) + q.vaart * dt; q.muziekT = (q.muziekT || 0) - dt; if (op.length && q.muziekT < 0) { q.muziekT = 1.6; geluid('tik'); }
      const L = q.deel ||= { plaat: q.o.getObjectByName('draaimolen__plaat'), p: [0, 1, 2, 3].map((i) => q.o.getObjectByName('draaimolen__p' + i)) }; if (L.plaat) L.plaat.rotation.y = q.hoek; q.zit.forEach((z, i) => { const a = q.hoek + i * Math.PI / 2, y = .3 + .24 * (.5 + .5 * Math.sin(t * 2.6 * (.35 + q.vaart) + i * 1.9)), dx = Math.sin(a) * PAARD, dz = Math.cos(a) * PAARD, e = L.p[i], h = a + Math.PI / 2; if (e) { e.position.set(dx, y, dz); e.rotation.y = h; } const w = plek(q, dx, dz); z.x = w.x; z.z = w.z; z.y = q.d.y + y + .62; z.h = q.d.h + h; }); for (const s of op) mee(s, s.b.zit, s.b.zit.h); }
    else if (n === 'wip') { const op = q.zit.map((z) => wie.find((s) => s.b.zit === z)), vol = op[0] && op[1]; q.f = (q.f || 0) + dt * (vol ? 3.1 : 2.3); const doel = op[0] || op[1] ? .27 * Math.sin(q.f) : .24; q.kant = naar(q.kant ?? .24, doel, dt, op[0] || op[1] ? 9 : 3); const L = q.deel ||= { plank: q.o.getObjectByName('wip__plank') }; if (L.plank) L.plank.rotation.z = q.kant; const kant = Math.sign(Math.cos(q.f)); if ((op[0] || op[1]) && kant !== q.vorige) { q.vorige = kant; geluid('boing'); }
      q.zit.forEach((z, i) => { const x = (i ? 1.55 : -1.55), w = plek(q, x * Math.cos(q.kant), 0); z.x = w.x; z.z = w.z; z.y = q.d.y + .55 + x * Math.sin(q.kant) + .08; if (op[i]) mee(op[i], z, z.h); }); }
    else if (n === 'springkussen') for (const s of wie) { const b = s.b, a = b.p.x - q.d.x, c = b.p.z - q.d.z, co = Math.cos(q.d.h), si = Math.sin(q.d.h), x = a * co - c * si, z = a * si + c * co; if (Math.abs(x) < 1.85 && z > -1.75 && z < 1.95 && b.grond && !b.zit && !s.plaats && Math.abs(b.p.y - q.d.y - .5) < .15) { b.v.y = 9.2; b.grond = false; b.keer = 1; b.stuit = true; geluid('boing'); tril(s); spat(b.p.x, b.p.y + .1, b.p.z, ['#ffd23c', '#ff9a2a', '#ffffff'], 6, .8, .5); q.indruk = 1; } }
    // De koepel is een halve bol waar je overheen klautert; de rand is steiler dan een trede, dus je klimt met een vaste snelheid (vanaf .33 m, anders trekt de grond je terug).
    if (n === 'klimkoepel') for (const s of wie) { const b = s.b, d = Math.hypot(b.p.x - q.d.x, b.p.z - q.d.z), top = d < 2 ? q.d.y + 2 * Math.sqrt(1 - d * d / 4) : -99; if (d < 2 && !b.zit && b.v.y <= .01 && b.p.y < top + .03 && b.p.y > q.d.y - .6) { b.p.y = Math.min(top, Math.max(b.p.y, q.d.y + .33) + 7 * dt); b.v.y = 0; b.grond = true; b.keer = 0; } }
    if (n === 'springkussen' && q.indruk > 0) { q.indruk = Math.max(0, q.indruk - dt * 3); q.o.scale.y = 1 - .07 * Math.sin(q.indruk * Math.PI); } } } };
}
