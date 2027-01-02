// Schaduwklank: de geluiden die alleen in de Schaduwmark klinken. Wordt bij KLANK gevoegd (js/gewelfklank.js).
import { Geluid } from './geluid.js'; const N = (...a) => Geluid.toon(...a), R = (...a) => Geluid.ruis(...a), z = () => .9 + Math.random() * .2;
export const LANDKLANK = {
  donder: () => { R(0, 2.6, .42, 180 * z(), 50, .5); R(.12, 1.4, .3, 420, 70, .6); N(46, .05, 2.2, .3, 'sine', 24); R(.9, 1.8, .16, 160, 50, .5); },
  fluit: () => { N(1850, 0, .16, .13, 'sine', 2350); N(2350, .17, .3, .14, 'sine', 1700); R(0, .4, .03, 3600, 3000, 3); },
  huil: () => { const k = z(); N(300 * k, 0, .5, .13, 'triangle', 520 * k); N(520 * k, .5, .8, .15, 'triangle', 480 * k); N(480 * k, 1.3, .7, .1, 'triangle', 280 * k); R(0, 1.7, .025, 900, 700, 3); },
  hap: () => { R(0, .06, .3, 2600 * z(), 700, 1.6); N(190 * z(), 0, .12, .22, 'sawtooth', 70); R(.07, .05, .22, 1900, 500, 1.5); },
  grom: () => { const k = z(); N(78 * k, 0, .7, .2, 'sawtooth', 62); N(82 * k, .02, .68, .16, 'sawtooth', 58); R(0, .7, .12, 260, 170, 1.4); },
  aambeeld: () => { const k = z(); N(1320 * k, 0, .7, .11, 'triangle', 1290 * k); N(2790 * k, 0, .5, .06, 'sine'); N(3890 * k, 0, .3, .035, 'sine'); R(0, .04, .2, 4200, 1800, 1.2); N(180, 0, .09, .16, 'square', 90); },
  taak: () => { [[392, 0], [494, .13], [587, .26], [784, .42]].forEach(([f, t]) => { N(f, t, .9, .11, 'triangle'); N(f / 2, t, .9, .07, 'sine'); }); R(.42, .6, .03, 6000, 4000, 1); },
  taakstap: () => { N(587, 0, .28, .1, 'triangle'); N(880, .11, .5, .11, 'triangle'); N(440, .11, .5, .05, 'sine'); },
  blad: () => { R(0, .16, .14, 3400 * z(), 1500, 1.2); R(.06, .14, .09, 2100, 3600, 1.4); },
  deur: () => { R(0, 1.3, .26, 210, 120, .8); N(52, 0, 1.2, .24, 'sawtooth', 40); R(1.2, .3, .34, 480, 70, .5); N(60, 1.2, .5, .4, 'sine', 28); },
  vogel: () => { const f = 2300 + Math.random() * 1500; for (let i = 0; i < 2 + Math.random() * 3; i++) N(f * z(), i * .13, .07, .022, 'sine', f * (1.1 + Math.random() * .3)); },
  kraai: () => { for (let i = 0; i < 2 + (Math.random() > .5); i++) { N(520 * z(), i * .34, .2, .05, 'sawtooth', 380); R(i * .34, .2, .05, 1500, 900, 2.4); } },
  uil: () => { N(400, 0, .22, .06, 'sine', 380); N(400, .42, .16, .05, 'sine', 390); N(395, .64, .5, .07, 'sine', 360); },
  knapper: () => { R(0, .03, .07 * Math.random() + .02, 1800 + Math.random() * 2600, 900, 2.6); },
};
/// Wat je hoort als er niets gebeurt: wind door het woud, vogels bij dag, een uil bij nacht, het vuur als je dichtbij bent.
export function maakOmgeving(G, land) { let wind = 1, dier = 5, vuur = 0; const r = Math.random; return { stap(dt) { if (G.stil || land.film && land.film.t < .2) return; if ((wind -= dt) < 0) { wind = 2.4 + r() * 2.2; const k = G.L.L.binnen ? .4 : 1; R(0, 3.6 + r() * 2, .022 * k + .02 * land.sf.nu.regen, 260 + r() * 260, 420 + r() * 380, .5); if (land.sf.nu.regen > .3 && !G.L.L.binnen) R(0, 3.4, .05 * land.sf.nu.regen, 5200, 4600, .4); if (G.L.L.binnen) { if (r() < .4) N(1400 + r() * 900, r(), .12, .03, 'sine', 2400); } } if (!G.L.L.binnen && (dier -= dt) < 0) { dier = 5 + r() * 11; if (land.sf.nu.regen < .4) G.geluid(land.nacht ? (r() < .7 ? 'uil' : 'huil') : r() < .7 ? 'vogel' : 'kraai'); } if ((vuur -= dt) < 0) { vuur = .08 + r() * .25; for (const P of G.spelers) if (P.mee && G.L.vuren.some((v) => Math.hypot(v.x - P.b.p.x, v.z - P.b.p.z) < 6)) { G.geluid('knapper'); break; } } } }; }
