// Elke spreuk raakt anders: van zeep tol je, van kaas sla je over de kop, onder een pompoen word je een pannenkoek. Alleen beeld; hoe lang je stilstaat bepaalt js/ren/spreuk.js.
import { verfGetal } from './stof.js';
const { sin, cos, PI, min, max, abs, exp } = Math, zacht = (u) => 1 - (1 - u) ** 3, veer = (t) => 1 - exp(-t * 6) * cos(t * 19);
/// Hoe lang je eraan ziet dat je geraakt bent, in seconden.
export const DUUR = { inkt: 2, zeep: 2, nepboek: 2, kaas: 2, trompet: 2, ster: 2, schapen: 2, pompoen: 2, gevaar: 1.2 };
/// Hoeveel verf er op wagen en rijder zit, t tellen na de klap: er meteen vol op, op het eind druipt het eraf.
export const verf = (n, t, d) => ({ inkt: 1, zeep: .62, pompoen: .6, schapen: .5 }[n] || 0) * min(1, t / .07) * min(1, max(0, d - t) / .55);
/// Waardoor werd iemand geraakt? door = het ding op de weg, of de rijder in een pompoen of op een ster.
export const waardoor = (door) => DUUR[door?.n] ? door.n : door?.pompoen > 0 ? 'pompoen' : door?.ster > 0 ? 'ster' : 'gevaar';
export const schrik = (k, n, kant = 1) => { k.schrik = { n, t: 0, d: DUUR[n] || 1, kant }; };
/// De stand van wagen en rijder t tellen na de klap: omhoog, drie draaiingen en twee rekmaten (breed en hoog).
const S = { y: 0, rx: 0, ry: 0, rz: 0, breed: 1, hoog: 1 };
export function stand(n, t, d, kant = 1) { /* draaien en springen is na ruim een tel klaar: dan stuur je weer zelf. Plat, onder de verf en met sterren om je hoofd blijf je langer */ const u = min(1, t / min(d, 1.45)), uit = 1 - u; S.y = S.rx = S.ry = S.rz = 0; S.breed = S.hoog = 1;
  if (n === 'inkt') { /* glibberen: je vliegt alle kanten op maar draait niet rond */ S.ry = .95 * sin(t * 12) * uit; S.rz = .24 * sin(t * 12 + 1) * uit; }
  else if (n === 'zeep') { /* twee keer rond, plat en soepel, met een wiebel erin */ S.ry = kant * 4 * PI * zacht(min(1, u * 1.15)); S.rz = .12 * sin(t * 15) * uit; S.y = .22 * abs(sin(u * PI * 3)) * uit; }
  else if (n === 'nepboek') { /* hap! dichtgeslagen, en dan springt alles weer open */ const k = t < .1 ? 1 - .62 * (t / .1) : t < .8 ? .38 + .03 * sin(t * 60) : .38 + .62 * veer(t - .8); S.hoog = k; S.breed = 1 + (1 - k) * .55; S.y = t > .8 ? .9 * max(0, sin(min(1, (t - .8) / .4) * PI)) : 0; }
  else if (n === 'kaas') { /* over de kop */ const v = min(1, t / 1.0); S.y = 2.5 * sin(v * PI); S.rx = 2 * PI * (v < .5 ? 2 * v * v : 1 - 2 * (1 - v) ** 2); S.hoog = t > 1 ? .78 + .22 * veer(t - 1) : 1; S.breed = 1 + (1 - S.hoog) * .5; }
  else if (n === 'trompet') { /* je klappert van voor tot achter */ S.ry = .2 * sin(t * 37) * uit; S.rz = .13 * sin(t * 53) * uit; S.y = .09 * abs(sin(t * 45)) * uit; S.hoog = 1 + .07 * sin(t * 61) * uit; }
  else if (n === 'ster') { /* opzij geslingerd, een keer om je lengteas */ const v = min(1, t / 1.05); S.y = 1.75 * sin(v * PI); S.rz = kant * 2 * PI * zacht(v); S.ry = kant * .5 * sin(v * PI); }
  else if (n === 'schapen') { /* vier paar hoeven over je heen */ const h = abs(sin(u * PI * 4)); S.y = .55 * h * uit; S.hoog = 1 - .34 * (1 - h) * uit; S.breed = 1 + (1 - S.hoog) * .5; S.ry = .35 * sin(t * 9) * uit; }
  else if (n === 'pompoen') { /* een pannenkoek, die langzaam weer bol wordt */ const T = 1.25, k = t < .08 ? 1 - .84 * (t / .08) : t < T ? .16 + .03 * abs(sin(t * 9)) : .16 + .84 * veer(t - T); S.hoog = k; S.breed = 1 + (1 - k) * .75; S.y = t > T ? .9 * max(0, sin(min(1, (t - T) / .4) * PI)) : 0; S.ry = t < T ? .12 * sin(t * 26) : 0; }
  else if (n === 'gevaar') { S.ry = kant * 4 * PI * zacht(u); S.y = .5 * sin(min(1, u * 1.6) * PI); } return S; }
/// Zet de stand op de wagen. Bij een salto draait hij om zijn midden, niet om zijn wielen.
export function maakSchrik(T) { const c = new T.Vector3(), Q = new T.Quaternion(), E = new T.Euler(0, 0, 0, 'YXZ');
  return { zet(k, dt) { const R = k.schrik, g = k.g; if (!R) return false; R.t += dt; if (R.t >= R.d || k.weg > 0) { k.schrik = null; g.scale.setScalar(1); if (g.waas) g.waas.verf = 0; return false; } if (g.waas) g.waas.verf = verfGetal(R.n, verf(R.n, R.t, R.d)); const s = stand(R.n, R.t, R.d, R.kant), H = .8; Q.setFromEuler(E.set(s.rx, s.ry, s.rz)); c.set(0, H, 0).applyQuaternion(Q); c.set(-c.x, H - c.y, -c.z).applyQuaternion(g.quaternion); g.quaternion.multiply(Q); if (abs(s.rx) + abs(s.rz) > .2) g.position.add(c); g.position.y += s.y; g.scale.set(s.breed, s.hoog, s.breed); return true; },
    /// Wat er tegelijk van je af spat. ST = js/ren/stofjes.js
    spat(k, n, ST, sterk = 1) { const { x, y, z } = k.p, vx = sin(k.h) * k.v * .35, vz = cos(k.h) * k.v * .35, p = (...a) => ST.plof(x, y + .8, z, ...a, vx, vz), m = (q) => Math.round(q * sterk * 1.5); ST.spat(x, y + .9, z, '#ffffff', .9, .45, vx, 0, vz, 0, 'ring');
      if (n === 'inkt') { p(m(16), ['#4a1fc0', '#7a4aff', '#2a1080'], .36, 1, 6.5, 6.5, 13, 'druppel'); p(7, ['#5a35c8', '#7a4aff'], .75, .9, 3, 1.5, 0, 'puf'); } else if (n === 'zeep') { p(m(18), ['#ffffff', '#b8f4ff', '#ffd0f4', '#d8d0ff'], .42, 1.7, 4, 2.4, -.8, 'bel'); p(6, '#ffffff', .4, .9, 3, 2, 0, 'wol'); } else if (n === 'nepboek') p(m(15), ['#fff6e0', '#ffffff', '#ffe9b0'], .48, 1.7, 5, 6, 5, 'papier'); else if (n === 'kaas') { p(m(18), ['#ffc21e', '#ffe27a', '#e09a1a'], .32, 1.1, 6, 6.5, 14, 'kruimel'); p(4, '#fff0b8', .5, .6, 3, 1, 0, 'puf'); } else if (n === 'trompet') p(m(10), ['#ffe27a', '#ff8ad0', '#7ae0ff', '#ffffff'], .5, 1.6, 4.5, 3.6, 0, 'noot');
      else if (n === 'ster') p(m(16), ['#fff27a', '#ffd21e', '#ffffff'], .42, 1.3, 7, 6.5, 11, 'ster'); else if (n === 'schapen') p(m(14), ['#ffffff', '#fff2e0'], .6, 1.7, 4.5, 4, 2.5, 'wol'); else if (n === 'pompoen') { p(m(12), ['#ff7a1a', '#ffb04a', '#e0560a'], .38, 1.1, 6.5, 6.5, 14, 'kruimel'); p(8, ['#fff27a', '#ffffff'], .36, 1.2, 5, 6, 9, 'ster'); p(6, '#5ed23a', .34, 1.2, 4, 4, 4, 'loof'); } else p(m(12), ['#ffd23c', '#ffffff'], .28, .8, 6, 5, 11, 'ster'); } };
}
