// Drie plekken voor twee waar jullie allebei iets anders doen. Koekjeskust: de een houdt de stolp omhoog, de ander gaat eronder, en dan andersom. Uurwerkhoogte: de een rent in de rol, de ander vliegt.
// Paddenstoelendiep: de een ziet het fluisterpad, de ander moet eroverheen. Alleen kom je nergens vast te zitten; er gebeurt dan gewoon niets.
import { DING } from './dingen.js'; import { DT, stuiter } from './loop.js';
const { max, min, abs, hypot } = Math, klem = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
/// Zaadjes na het lukken, en iedereen weer gezond.
const prijs = (K, s, x, y, z, na = .5) => { if (s.t >= 0 && s.n < 30 && K.t > s.t + na + s.n * .05) { s.n++; K.krijgZaad(1, null, x, y, z); } };
const gelukt = (K, s) => { s.t = K.t; s.n = 0; for (const q of K.spelers) q.gezond = 3; };
/// r, hoog: de stolp. op: zo ver gaat hij omhoog. uit: van het midden tot een stolp. heft, valt: zo snel, in stolpen per tel.
export const STOLP = { r: 1.2, hoog: 2.35, op: 2.3, uit: 3, knop: .7, heft: 2.1, valt: 9 };
/// uit: van het midden tot de rol en de stoel. tijd: zo lang voluit rennen tot hij vol is. v0, v1: zo hard vlieg je, van een beetje tot helemaal opgewonden.
export const STOEL = { uit: 2.4, hoog: 1.5, zak: 1.1, tijd: 2.2, v0: 17, v1: 35, ster: 12.4, los: .18 };
export const PAD = { r: 1.15, na: .5 };
export const stoelTop = (s) => STOEL.hoog - STOEL.zak * (s?.c || 0);
Object.assign(DING, {
  stolp: { blijft: true, altijd: true, maak(K, d) { d.ver = 80; d.dz ??= 1.2; d.tekst ??= ['Suikerstolpen voor twee. Houd er een omhoog voor je vriend, dan doet die hetzelfde voor jou!', 'Sugar domes for two. Hold one up for your friend, and they will do the same for you!'];
      d.stolpen = [-1, 1].map((k) => [d.x + k * STOLP.uit, d.y, d.z]); d.knoppen = [[d.x, d.y, d.z + d.dz], ...d.stolpen];
      d.knoppen.forEach(([x, y, z], i) => K.R.bij({ x, z, y0: y - .3, y1: y + .14, r: i ? .55 : STOLP.knop, ding: d, los: true, kant: i }));
      const baan = (k) => () => ({ y: (d.s?.[k] || 0) * STOLP.op }); d.wand = d.stolpen.map(([x, y, z], i) => K.R.bij({ x, z, y0: y - .05, y1: y + STOLP.hoog - .35, r: STOLP.r, ding: d, los: true, baan: baan(i ? 'b' : 'a') })); d.dop = d.stolpen.map(([x, y, z], i) => K.R.bij({ x, z, y0: y + STOLP.hoog - .35, y1: y + STOLP.hoog, r: .95, ding: d, los: true, baan: baan(i ? 'b' : 'a') })); }, begin: () => ({ a: 0, b: 0, t: -1, n: 0 }),
    stap(K, d) { const s = d.s, druk = [0, 0, 0]; let wie = null; for (const P of K.spelers) { const o = P.b.grond && K.actief(P) ? P.b.op : null; if (o?.ding !== d || o.kant === undefined) continue; druk[o.kant] = 1; if (o.kant === 2) wie = P; if (o.kant === 0 && s.t < 0) { P.bord = d; P.bordT = K.t; } }
      if (druk[2] && s.t < 0) { gelukt(K, s); K.meld('stolpfeest', { d, P: wie }); }
      for (const [i, k] of [[0, 'a'], [1, 'b']]) { const voor = s[k], op = s.t >= 0 || druk[i]; s[k] = klem(voor + DT * (op ? STOLP.heft : -STOLP.valt)); if (op && !voor) K.meld('stolpop', { d, i }); if (!op && voor && !s[k]) K.meld('stolpneer', { d, i }); }
      /* wie eronder staat, kan er altijd uit: de stolp kantelt voor hem op */ d.wand.forEach((o, i) => { const [x, y, z] = d.stolpen[i]; o.aan = !K.spelers.some((P) => hypot(P.b.x - x, P.b.z - z) < STOLP.r - .05 && P.b.y < y + 1.6); }); prijs(K, s, d.stolpen[1][0], d.y + 1.4, d.z); } },
  opwindstoel: { blijft: true, altijd: true, maak(K, d) { d.ver = 90; d.k ??= 1; d.ster ??= STOEL.ster; d.tekst ??= ['Een opwindstoel voor twee. De een rent in de rol, de ander zit. Spring van de rol af en de stoel schiet los!', 'A wind-up chair for two. One runs on the roller, the other sits. Jump off the roller and the chair lets go!'];
      d.rol = [d.x - d.k * STOEL.uit, d.y, d.z]; d.stoel = [d.x + d.k * STOEL.uit, d.y, d.z]; d.oR = K.R.bij({ x: d.rol[0], z: d.z, y0: d.y - .5, y1: d.y + .3, hx: 1.05, hz: .85, ding: d, los: true, kant: 0 }); d.oS = K.R.bij({ x: d.stoel[0], z: d.z, y0: d.y - 1.2, y1: d.y, r: .95, ding: d, los: true, kant: 1, baan: () => ({ y: stoelTop(d.s) }) }); }, begin: () => ({ c: 0, loopt: -9, v: 0, vol: 0, t0: -9, c0: 0, t: -1, n: 0 }),
    stap(K, d) { const s = d.s; let ren = 0; for (const P of K.spelers) { const b = P.b; if (!K.actief(P)) continue; const o = b.grond ? b.op : null;
          if (o === d.oR) { /* de rol draait onder je door: je rent, en blijft op je plek */ b.x -= b.vx * DT; b.x += (d.rol[0] - b.x) * min(1, DT * 4); if (abs(b.vx) > 2) ren = b.vx; }
          if (o?.ding === d && s.t < 0) { P.bord = d; P.bordT = K.t; } if (P.stoel === d.i && !b.grond && s.t < 0 && hypot(b.x - d.stoel[0], b.z - d.z) < 2.6 && b.y + b.h > d.y + d.ster - .9 && b.y < d.y + d.ster + 1) { gelukt(K, s); K.meld('stoelster', { d, P, x: b.x, y: d.y + d.ster, z: b.z }); } if (b.grond && K.t > s.t0 + .1) P.stoel = -1; }
      s.v = ren; if (ren) { s.loopt = K.t; { const q = Math.floor(s.c * 12); s.c = min(1, s.c + DT * abs(ren) / 8 / STOEL.tijd); if (Math.floor(s.c * 12) > q) K.meld('stoeltik', { d, n: q }); } if (s.c >= 1 && !s.vol) { s.vol = 1; K.meld('stoelvol', { d }); } }
      else if (s.c > 0 && K.t - s.loopt > STOEL.los) { const c = s.c; s.c = 0; s.vol = 0; s.t0 = K.t; s.c0 = c; let mee = 0; for (const P of K.spelers) { const b = P.b; if (!b.grond || b.op !== d.oS || !K.actief(P)) continue; mee = 1; P.stoel = d.i; b.y = max(b.y, d.y + STOEL.hoog); stuiter(b, STOEL.v0 + (STOEL.v1 - STOEL.v0) * c, true); b.vx *= .2; b.vz *= .2; K.meld('stoelvlieg', { d, P, c }); } if (!mee) K.meld('stoelleeg', { d, c }); }
      prijs(K, s, d.stoel[0], d.y + 2.4, d.z); } },
  fluisterpad: { blijft: true, altijd: true, maak(K, d) { d.ver = 90; /* een steen is geen plek om naar terug te keren */ d.broos = true; d.tekst ??= ['De kijkzwam ziet een pad dat niemand anders ziet. Blijf erop staan, en vertel je vriend waar hij moet springen!', 'The looking mushroom sees a path nobody else can see. Stay on it, and tell your friend where to jump!'];
      d.o = K.R.bij({ x: d.x, z: d.z, y0: d.y - .3, y1: d.y + .32, r: .95, ding: d, los: true, kant: 0 }); d.stenen = d.pad.map(([x, y, z], i) => K.R.bij({ x, z, y0: y - .5, y1: y, r: PAD.r, ding: d, los: true, steen: i, aan: false })); const [x, y, z] = d.eiland; d.oE = K.R.bij({ x, z, y0: y - 1.3, y1: y, r: 2.1, ding: d, los: true, kant: 1 }); }, begin: () => ({ kijk: -9, wie: null, r: -1, rt: -9, t: -1, n: 0 }), na: (K, d) => zichtbaar(K, d),
    stap(K, d) { const s = d.s; for (const P of K.spelers) { const o = P.b.grond && K.actief(P) ? P.b.op : null; if (o === d.o) { if (P.kijkt !== d.i) { P.kijkt = d.i; if (s.t < 0) K.meld('fluisterkijk', { d, P }); } s.kijk = K.t; if (s.t < 0) { P.bord = d; P.bordT = K.t; } } else if (P.kijkt === d.i) delete P.kijkt; if (o === d.oE && s.t < 0) { gelukt(K, s); K.meld('fluisteropen', { d, P }); } } zichtbaar(K, d); prijs(K, s, d.eiland[0], d.eiland[1] + 1.5, d.eiland[2]); },
    land(K, d, P, u, op) { if (op?.steen === undefined || d.s.t >= 0) return; d.s.r = op.steen; d.s.rt = K.t; K.meld('fluisterstap', { d, P, i: op.steen }); } },
});
/// Stenen zijn er zolang iemand kijkt. Wie er al op staat, houdt zijn steen: je valt nooit door de grond.
function zichtbaar(K, d) { const aan = d.s.t >= 0 || K.t - d.s.kijk < PAD.na; for (const o of d.stenen) o.aan = aan || K.spelers.some((P) => P.b.grond && P.b.op === o); }
