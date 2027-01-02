// Gewelfklank: in de gewelven klinkt alles zwaarder dan in het kasteel. Zelfde toongenerator (js/geluid.js), eigen klanken: staal, bot, steen, en een dreun onder elke rake klap.
import { Geluid } from './geluid.js'; import { LANDKLANK } from './schaduwklank.js';
const N = (...a) => Geluid.toon(...a), R = (...a) => Geluid.ruis(...a), z = () => .9 + Math.random() * .2;
export const KLANK = {
  raak: () => { const k = z(); R(0, .07, .3, 2300 * k, 500, .8); N(128 * k, 0, .16, .34, 'sine', 40); R(.015, .13, .2, 520 * k, 120, .7); },
  zwaar: () => { const k = z(); N(84 * k, 0, .5, .52, 'sine', 27); R(0, .3, .36, 1500, 80, .5); N(210 * k, 0, .13, .16, 'square', 46); R(.05, .22, .14, 420, 90, .6); },
  slam: () => { N(58, 0, .9, .58, 'sine', 22); R(0, .7, .42, 620, 50, .4); R(.09, .5, .16, 240, 60, .5); },
  tik: () => { const k = z(); N(2150 * k, 0, .22, .1, 'triangle', 1900); N(3270 * k, 0, .16, .06, 'sine'); R(0, .05, .26, 3600 * k, 1500, 1); N(170, 0, .08, .16, 'square', 80); },
  perfect: () => { N(1450, 0, .5, .13, 'triangle', 1380); N(2920, 0, .42, .08, 'sine'); R(0, .07, .32, 4200, 1600, 1); N(80, 0, .4, .4, 'sine', 32); },
  dreig: () => { const k = z(); N(92 * k, 0, .5, .15, 'sawtooth', 128); R(0, .46, .1, 260 * k, 420, 1.1); },
  brul: () => { const k = z(); N(74 * k, 0, 1.1, .3, 'sawtooth', 40); N(111 * k, .03, .9, .12, 'square', 58); R(0, 1.05, .26, 330 * k, 110, .8); },
  bons: () => { N(76 * z(), 0, .3, .36, 'sine', 30); R(0, .2, .2, 480, 90, .6); R(.12, .18, .1, 300, 80, .6); },
  botten: () => { for (let i = 0; i < 9; i++) { const t = i * .045 + Math.random() * .03; R(t, .05, .2 - i * .012, 1500 + Math.random() * 1700, 700, 3.2); N(420 + Math.random() * 520, t, .06, .07, 'triangle', 260); } N(90, 0, .22, .26, 'sine', 36); },
  tikbot: () => { R(0, .04, .09, 1700 + Math.random() * 1200, 800, 3); },
  steenbreuk: () => { N(62, 0, .5, .42, 'sine', 26); for (let i = 0; i < 7; i++) R(i * .05 + Math.random() * .03, .12, .24 - i * .02, 640 + Math.random() * 500, 120, .9); },
  verbrandt: () => { R(0, .9, .2, 900, 3200, .7); R(0, .5, .16, 380, 160, .8); N(300, 0, .7, .06, 'sine', 90); },
  toverschot: () => { const k = z(); N(620 * k, 0, .16, .12, 'triangle', 1240); N(1240 * k, .02, .14, .05, 'sine', 700); R(0, .1, .06, 3200, 5200, 1.4); },
  toverknal: () => { N(96 * z(), 0, .6, .42, 'sine', 30); N(880, 0, .5, .1, 'triangle', 180); R(0, .5, .3, 2400, 200, .7); R(.08, .4, .1, 5200, 2600, 1.6); },
  schild: () => { const k = z(); N(310 * k, 0, .3, .2, 'square', 120); N(1180 * k, 0, .26, .1, 'triangle', 900); R(0, .12, .34, 1300 * k, 240, .8); N(70, 0, .22, .3, 'sine', 34); },
  boogtrek: () => { N(170, 0, .3, .05, 'sawtooth', 260); R(0, .28, .05, 700, 1100, 2.4); }, boogschot: () => { N(240 * z(), 0, .12, .16, 'triangle', 90); R(0, .12, .2, 1800, 4200, .8); },
  opstaan: () => { N(52, 0, 1.2, .24, 'sine', 84); R(0, 1.1, .12, 200, 700, 1); for (let i = 0; i < 5; i++) R(.35 + i * .11, .05, .13, 1800 + i * 160, 900, 3); },
};
const laatst = {}; /// Speelt de zware klank als die er is; anders de gewone.
export const gewelfKlank = (gewoon) => (n, x) => { const k = KLANK[n] || LANDKLANK[n]; if (!k) return gewoon(n, x); const t = performance.now(); if (t - (laatst[n] || 0) < 42) return; laatst[n] = t; if (Geluid.c && Geluid.aan) k(x); };
