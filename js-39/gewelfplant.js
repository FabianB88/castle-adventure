// Planten met een eigen willetje. De springbloem veert je omhoog (stampen kan dan van extra hoog); de slaapbol blaast bij een klap een wolk stuifmeel: wie erin blijft staan, dut in. Ook jij.
import { naar, klem } from './basis.js';
const r = Math.random, af = (p, q) => Math.hypot(p.x - q.x, p.z - q.z), WOLK = 3.2;
export function maakPlanten(G) {
  const { fx, L, volk } = G, veren = L.dingen.filter((d) => d.q.veer), bollen = L.dingen.filter((d) => d.q.slaap), wolken = [];
  const pof = (d, P) => { if (d.rust > 0) return; d.rust = 9; d.knik = 1; G.geluid('poef'); G.geluid('genees'); wolken.push({ x: d.x, y: d.y, z: d.z, t: 0, duur: 3.4, P }); fx.golf(d.x, d.y, d.z, WOLK, '#d8b8ff', .5, .3); fx.spat('wolk', d.x, d.y + 1, d.z, ['#e0c8ff', '#ffd0f0', '#fff0ff'], 22, 5, .5, 1.6, -.4); if (!G.slaapUitleg) { G.slaapUitleg = true; G.zeg(['Slaapstuifmeel! Blijf er zelf ook uit.', 'Sleepy pollen! Better stay out of it yourself.'], 2.6); } };
  const stap = (dt) => {
    for (const d of veren) { d.in = naar(d.in || 0, 0, dt, 5); if ((d.wacht = (d.wacht || 0) - dt) > 0) continue; for (const P of G.spelers) { const b = P.b; if (!P.mee || P.neer || P.bel || af(b.p, d) > .95 || b.p.y - d.y > .7 || b.p.y < d.y - .3 || b.v.y > 1) continue; b.v.y = 12.5; b.grond = false; P.valVan = d.y + 3.6; d.in = 1; d.wacht = .25; G.geluid('boing'); fx.golf(d.x, d.y + .2, d.z, 1.5, '#ff9ec4', .35, .25); fx.spat('ster', d.x, d.y + .5, d.z, ['#ff9ec4', '#ffe25a'], 7, 4, .12, .5, 5); } }
    for (const d of bollen) { d.rust = Math.max(0, (d.rust || 0) - dt); d.knik = naar(d.knik || 0, 0, dt, 3); }
    for (let i = wolken.length - 1; i >= 0; i--) { const q = wolken[i]; q.t += dt; if (q.t > q.duur) { wolken.splice(i, 1); continue; } if (r() < dt * 26) { const a = r() * 6.28, k = Math.sqrt(r()) * WOLK; fx.spat('wolk', q.x + Math.sin(a) * k, q.y + .3 + r(), q.z + Math.cos(a) * k, ['#e0c8ff', '#ffd0f0'], 1, .6, .42, 1.1, -.3); }
      for (const e of G.vijanden) if (!e.weg && !e.vriend && !e.baas && !(e.slaapVrij > G.t) && e.pop > .8 && Math.abs(e.p.y - q.y) < 1.8 && af(e.p, q) < WOLK) { if (!(e.duizel > .2)) G.verdoof(e, e.leider ? 1.2 : 2.6); e.dut = e.duizel; e.slaapVrij = G.t + 5; }
      for (const P of G.spelers) if (P.mee && !P.neer && !P.bel && !(P.dutVrij > G.t) && Math.abs(P.b.p.y - q.y) < 1.6 && af(P.b.p, q) < WOLK * .9) { P.suf = (P.suf || 0) + dt * 1.6; if (P.suf > 1.5) { P.suf = 0; P.dutVrij = G.t + 6; P.stootT = 1.1; fx.getal(P.b.p.x, P.b.p.y + 2.1, P.b.p.z, 'z z z', '#d8c8ff', 1.3); G.geluid('neer'); } } }
    for (const P of G.spelers) P.suf = Math.max(0, (P.suf || 0) - dt * .6);
    for (const e of G.vijanden) if (e.dut > 0) { e.dut -= dt; if (e.weg || !(e.duizel > 0)) e.dut = 0; else if (r() < dt * 1.6) fx.getal(e.p.x + .3, e.p.y + e.q.h * e.maat + .3, e.p.z, 'z', '#d8c8ff', .9); } };
  const teken = () => { for (const d of veren) { d.veer ||= d.o?.getObjectByName(d.q.m.replace('gv_', 'tu_') + '_veer') || d.o?.children[0]; if (d.veer) d.veer.scale.y = 1 - .45 * (d.in || 0) + .06 * Math.sin(G.t * 3 + d.x); } for (const d of bollen) if (d.o) { const m = d.rust > 0 ? .78 : 1 + .04 * Math.sin(G.t * 2 + d.z); d.o.scale.set(d.s * (2 - m), d.s * m, d.s * (2 - m)); d.o.rotation.z = .3 * (d.knik || 0) * Math.sin(G.t * 18); } for (const q of wolken) fx.teken('cirkel', q.x, q.y, q.z, WOLK, WOLK, 0, 1, 0, '#c89aff', .55 * klem(1.2 - q.t / q.duur)); };
  void volk; return { pof, stap, teken, /// Voor de proefspelers: sta ik in stuifmeel?
    in: (p) => wolken.find((q) => af(p, q) < WOLK + .4 && Math.abs(q.y - p.y) < 1.6) || null };
}
