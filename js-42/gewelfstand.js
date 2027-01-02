// Gewelfstand: hoe een wapen, schild, bol of boog in de handen zit, per stand. De pols draait mee, zodat een kling bij een slag naar voren wijst en niet omhoog, en een schild echt vóór je staat.
// Hand van elk figuur (bron/figuren.py): x ±.525, y .425, z .165; de arm draait om x ±.27, y .76. Hieronder steeds ten opzichte van dat draaipunt.
import { glad, klem } from './basis.js';
export const HAND = [.255, -.335, .165];
/// Pols in rust per wapensoort: 0 = recht omhoog, 1.57 = recht vooruit.
const RUST = { staf: .3, hamer: -.5, dolk: 1.35, zwaard: .8, toverstok: 1.0 };
const SCHILD = { rust: [.66, .5, .2, 0, 1.0, .06], slaan: [.7, .56, .02, 0, 1.4, .1], blok: [.16, .6, .76, -.1, .06, 0], stoot: [.08, .66, 1.1, -.2, 0, 0] };
export function maakStand(G) {
  const { T } = G;
  /// Zet het net gepakte wapen precies in de hand; een boog hangt los van de arm, want die moet recht vooruit wijzen.
  const pak = (P) => { const k = P.s.A.tm?.children[0]; if (!k) return; if (P.W.trekt) k.position.set(0, 0, 0); else k.position.set(-HAND[0], HAND[1], HAND[2]); P.pols = null; P.houd = null; };
  /// Het tweede ding: schild (aan het lijf, met een eigen plek per stand), bol (zweeft boven de linkerhand) of tweede dolk.
  const links = (P, l, soort) => { const D = P.s.A.D, h = new T.Group(); h.add(l); if (soort === 'schild') { D.armL.parent.add(h); P.sg = h; } else { if (soort === 'bol') { l.position.set(HAND[0] + .1, HAND[1] + .28, HAND[2] + .16); P.orb = l; } else l.position.set(HAND[0], HAND[1], HAND[2]); D.armL.add(h); } h.traverse((m) => { if (m.isMesh) m.castShadow = true; }); P.links = h; };
  const los = (P) => { P.links?.removeFromParent(); P.links = P.sg = P.orb = null; };
  const volg = (P, sl, doel, dt, k) => { const H = P.houd ||= {}, q = H[sl] ||= [...doel], s = 1 - Math.exp(-dt * k); for (let i = 0; i < doel.length; i++) q[i] += (doel[i] - q[i]) * s; return q; };
  const stap = (P, dt) => { const A = P.s.A, D = A.D, K = P.kl, W = P.W, gr = A.tm, k = gr?.children[0]; if (!k) return; const s = P.aan.wapen.soort, stoot = W.schild && K && K.i === 2, zw = K && K.i === 3;
    if (W.eigen) { const q = G.wapens.pols(P, K), p = volg(P, 'pols', [q.p, q.stoot], dt, K || P.uitval ? 40 : 15); k.rotation.x = p[0] - 1.25; k.position.y = HAND[1] - p[1]; k.visible = q.rechts; if (P.links) { P.links.children[0].rotation.x = p[0]; P.links.visible = q.links; } return; }
    if (W.trekt) { const span = K ? 1 : P.laad > .05 ? 1 : 0, u = P.laad > .05 ? glad(klem(P.laad)) : K && K.t < K.aan ? klem(K.t / K.aan) : 0, q = volg(P, 'boog', span ? [-.1, .8, .7, .05, 0, -.16] : [-.62, .5, .3, .5, -.35, .12], dt, 26); gr.position.set(q[0], q[1], q[2]); gr.rotation.set(q[3], q[4], q[5]); if (span) { D.armR.rotation.set(-1.42, 0, .62); D.armL.rotation.set(-1.45 + .12 * u, 0, -.5 + .34 * u); } P.trekU = span ? u : 0; return; }
    const r = RUST[s] ?? 1.25, doel = P.neer ? 1.3 : W.bol && (K || P.laad > .1) ? (K ? 3 : 3.3) : zw || K && K.i === 2 && !stoot ? 2.3 : stoot ? 3.05 : K ? 2.85 : P.tov || P.naT > 0 ? 2.3 : P.laad > .1 ? 1.7 : P.schild ? (W.schild ? 1.15 : 1.0) : r; const p = volg(P, 'pols', [doel], dt, K ? 42 : 16)[0]; k.rotation.x = p - 1.25;
    if (P.links && W.twee) P.links.children[0].rotation.x = p; if (P.orb) { P.orb.position.y = HAND[1] + .28 + .035 * Math.sin(G.t * 2.6); P.orb.rotation.y = G.t * 1.2; }
    if (P.sg) { const w = zw || P.duwT > 0 ? 'stoot' : P.schild ? 'blok' : K || P.tov ? 'slaan' : 'rust', S = SCHILD[w], loop = w === 'rust' && P.b.grond ? Math.min(1, Math.hypot(P.b.v.x, P.b.v.z) / 5) * .06 * Math.sin((P.b.stap || G.t * 9)) : 0, q = volg(P, 'schild', S, dt, w === 'rust' ? 14 : 34); P.sg.position.set(q[0], q[1] + loop * .4, q[2] + loop); P.sg.rotation.set(q[3], q[4], q[5]); if (w === 'blok') D.armL.rotation.set(-1.15, 0, -.5); else if (w === 'stoot') D.armL.rotation.set(-1.5, 0, -.42); } };
  return { pak, links, los, stap };
}
