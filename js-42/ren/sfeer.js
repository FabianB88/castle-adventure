// Wat er op een baan door de lucht dwarrelt en achter de wielen opwaait: bloesem op de weide, bladeren in het bos, spikkels in de keuken. Alleen beeld. De plaatjes zelf staan in js/ren/stofjes.js.
const { sin, cos, random, floor } = Math, kies = (L) => L[floor(random() * L.length)];
/// De vonken van een slip, per trap: eerst wit stof, dan mint, goud en roze. Eigen kleuren, met opzet niet die van een ander spel.
export const VONK = ['#ffffff', '#6affb0', '#ffd83a', '#ff5ac0'];
/// stof = kleur van het stof; wiel en lucht = [soort, kleuren, maat]; val = hoe snel het zakt (min = het stijgt); veel = hoe druk.
export const SFEER = {
  weide: { stof: '#f2e6cc', wiel: ['bloem', ['#ffffff', '#ffd0e8', '#fff0a0'], .2], lucht: ['bloem', ['#ffd0e8', '#ffffff', '#ffb8dc'], .19], val: .5, veel: 1 },
  haven: { stof: '#eadfc8', wiel: ['druppel', ['#bff2ff', '#ffffff', '#7ad8f4'], .17], lucht: ['bel', ['#ffffff', '#d4f6ff'], .2], val: -.35, veel: .7 },
  herfst: { stof: '#d8b890', wiel: ['loof', ['#ff8a1e', '#e0481e', '#ffc83a', '#b8661e'], .34], lucht: ['loof', ['#ff8a1e', '#e0481e', '#ffc83a'], .32], val: .8, veel: 1.5 },
  kaap: { stof: '#b8c4e0', wiel: ['glans', ['#9fd8ff', '#ffffff'], .2], lucht: ['glans', ['#fff2a0', '#ffe27a', '#c8ffb0'], .24], val: -.1, veel: 1.1 },
  paleis: { stof: '#ffffff', wiel: ['vlok', ['#ffffff', '#d4f0ff'], .24], lucht: ['vlok', ['#ffffff', '#e8f8ff'], .2], val: .7, veel: 1.25 },
  keuken: { stof: '#fff6ea', wiel: ['hagel', ['#ff5a8a', '#4ad0ff', '#ffd23c', '#7ae05a', '#ffffff'], .2], lucht: ['puf', ['#fff8ee'], .3], val: -.2, veel: .5 },
  kermis: { stof: '#ffe6f4', wiel: ['ster', ['#ff8ad0', '#ffe27a', '#8fe0ff'], .18], lucht: ['hagel', ['#ff5a8a', '#4ad0ff', '#ffd23c', '#b07aff', '#7ae05a'], .18], val: .9, veel: 1.3 },
  kasteel: { stof: '#e6dcc4', wiel: ['loof', ['#6ad04a', '#a8e05a', '#3aa84a'], .26], lucht: ['bloem', ['#ffe27a', '#ffffff', '#ffb0d8'], .18], val: .5, veel: .9 },
};
export const sfeerVan = (naam) => SFEER[naam] || SFEER.weide;
/// Achter de wielen, als iemand vaart heeft en op de grond rijdt. k = rijder.
export function waai(ST, q, k, dt) { if (!k.grond || k.v < 13 || k.weg > 0 || random() > dt * (k.speler ? 9 : 2) * (k.drift ? 2 : 1)) return; const z = random() < .5 ? -1 : 1, [n, L, m] = q.wiel; ST.spat(k.p.x - sin(k.h) * 1.1 + cos(k.h) * .7 * z, k.p.y + .2, k.p.z - cos(k.h) * 1.1 - sin(k.h) * .7 * z, kies(L), m * (.8 + random() * .5), 1, sin(k.h) * k.v * .35 + cos(k.h) * z * (1 + random() * 2), 2 + random() * 2.4, cos(k.h) * k.v * .35 - sin(k.h) * z * (1 + random() * 2), 5.5, n); }
/// In de lucht om een speler heen, vooral voor hem: daar kijkt hij. samen = hoeveel spelers er zijn, dan krijgt ieder er minder en blijft het totaal gelijk.
export function dwarrel(ST, q, k, dt, samen = 1) { if (random() > dt * 22 * q.veel / samen) return; const ver = 7 + random() * 24 + k.v * .5, op = (random() - .5) * 26, [n, L, m] = q.lucht; ST.spat(k.p.x + sin(k.h) * ver + cos(k.h) * op, k.p.y + (q.val > 0 ? 3.5 + random() * 6 : .6 + random() * 4), k.p.z + cos(k.h) * ver - sin(k.h) * op, kies(L), m * (.8 + random() * .6), 2.6, (random() - .5) * 1.6, q.val > 0 ? -.6 : .5, (random() - .5) * 1.6, q.val, n); }
