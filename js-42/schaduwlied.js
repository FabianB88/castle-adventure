// Schaduwlied: de eigen muziek van de Schaduwmark, zelf gecomponeerd. Vorm en afspraken als in js/muziek.js. Wordt pas toegevoegd als je de Schaduwmark opent.
import { LIEDEN } from './muziek.js';
export const MARKLIED = {
  // Het woud en het kamp: een langzame wijs in zes achtsten.
  mark: { b: 76, m: 6, v: .62, stem: 'fluit', slag: 'geen', begeleid: 'arp', akk: 'Em Em C D Em G D Bm  C G Am Em C D Em Em', zang: 'e5:3 g5:1 f#5:1 e5:1  b4:5 r:1  c5:2 e5:2 g5:2  f#5:4 d5:2  e5:3 g5:1 a5:1 b5:1  b5:3 a5:1 g5:2  a5:3 f#5:3  f#5:4 r:2  g5:2 e5:2 c5:2  d5:2 b4:2 g4:2  a4:2 c5:2 e5:2  g5:3 f#5:1 e5:2  e5:2 g5:2 c6:2  b5:2 a5:2 f#5:2  e5:6  r:6' },
  // Onder de heuvel: losse klanken in een grote ruimte.
  markgraf: { b: 60, m: 8, v: .5, stem: 'bel', slag: 'geen', begeleid: 'arp', akk: 'Dm Bb Gm A Dm Gm A Dm', zang: 'd5:4 f5:4  f5:3 d5:5  a#4:4 d5:4  c#5:4 a4:4  a4:2 d5:2 a5:4  g5:4 d5:4  e5:3 c#5:5  d5:4 r:4' },
  // Een aanvoerder: galopperend en zonder adempauze.
  markheer: { b: 152, m: 8, v: .82, stem: 'pluk', slag: 'galop', begeleid: 'hik', akk: 'Dm Dm Bb C Dm Gm A A Bb C Dm A', zang: 'd5:1 r:1 d5:1 f5:1 a5:2 f5:2  d5:1 r:1 d5:1 f5:1 a5:1 g5:1 f5:2  d5:1 f5:1 a#5:2 a5:1 g5:1 f5:2  e5:1 g5:1 c6:2 a#5:1 a5:1 g5:2  a5:2 d6:2 c6:1 a5:1 f5:2  a#5:2 a5:1 g5:1 d5:2 g5:2  a5:1 g5:1 e5:1 c#5:1 e5:2 a4:2  c#5:1 e5:1 a5:2 g5:1 e5:1 c#5:2  d5:2 f5:1 a#5:1 d6:2 a#5:2  c6:2 g5:1 c6:1 e6:2 c6:2  d6:2 a5:1 f5:1 d5:2 f5:2  e5:2 c#5:2 a4:4' },
  // Bij het vuur: thuis, voor zolang het duurt.
  markhaven: { b: 92, m: 8, v: .56, stem: 'pluk', slag: 'geen', begeleid: 'pluk', akk: 'G D Em C G D C G  Em C G D C G D G', zang: 'd5:2 g5:1 a5:1 b5:2 g5:2  a5:2 f#5:1 d5:1 a4:2 d5:2  e5:1 g5:1 b5:2 a5:1 g5:1 e5:2  g5:2 e5:2 c5:4  b4:1 d5:1 g5:2 b5:1 a5:1 g5:2  f#5:2 a5:2 d5:2 r:2  c5:1 e5:1 g5:2 e5:2 d5:2  d5:2 b4:2 g4:4  b5:2 g5:1 b5:1 e6:2 b5:2  c6:2 b5:1 a5:1 g5:2 e5:2  d6:2 b5:1 g5:1 d5:2 g5:2  a5:4 f#5:2 d5:2  e5:1 g5:1 c6:2 b5:1 a5:1 g5:2  b5:2 g5:2 d5:2 b4:2  c5:1 d5:1 f#5:2 a5:2 f#5:2  g5:5 r:3' },
  // Het Kroonwoud: oud, hoog en een beetje droevig.
  markkroon: { b: 84, m: 6, v: .6, stem: 'bel', slag: 'geen', begeleid: 'arp', akk: 'Am C G D Am F Em Am  F C G Am Dm F E Am', zang: 'a4:2 c5:1 e5:3  g5:3 e5:1 c5:2  d5:3 b4:1 g4:2  f#4:2 a4:1 d5:3  e5:2 a5:1 c6:3  c6:1 b5:1 a5:4  g5:3 e5:1 b4:2  a4:6  f5:2 a5:1 c6:3  g5:4 e5:2  b5:2 a5:1 g5:3  e5:4 c5:2  d5:2 f5:1 a5:3  c6:2 a5:1 f5:3  e5:2 g#5:1 b5:3  a5:4 r:2' },
  // 's Nachts buiten: bijna niets, en dat hoor je.
  marknacht: { b: 58, m: 8, v: .5, stem: 'fluit', slag: 'geen', begeleid: 'arp', akk: 'Em Am B Em C Am B Em', zang: 'b4:5 e5:3  c5:4 a4:4  f#5:3 d#5:5  e5:6 r:2  g5:4 e5:4  a5:3 e5:3 c5:2  b4:3 d#5:3 f#5:2  e5:5 r:3' },
  // Onder de Holle Eik: druppels in het donker.
  markwortel: { b: 66, m: 6, v: .52, stem: 'bel', slag: 'geen', begeleid: 'arp', akk: 'Am F Dm E Am C Dm E', zang: 'e5:3 c5:3  a4:2 c5:2 f5:2  d5:4 a4:2  g#4:3 b4:3  a4:2 e5:4  g5:3 e5:1 c5:2  f5:3 d5:3  e5:4 r:2' },
  // De smokkelkelder: een drinklied van mensen die te veel weten.
  marksmokkel: { b: 118, m: 6, v: .66, stem: 'pluk', slag: 'sluip', begeleid: 'pluk', akk: 'Dm Dm C C Dm Dm A Dm  F C Gm Dm Gm Dm A Dm', zang: 'd5:2 d5:1 f5:2 d5:1  a5:2 f5:1 d5:3  c5:2 c5:1 e5:2 c5:1  g5:2 e5:1 c5:3  d5:2 e5:1 f5:2 g5:1  a5:2 d6:1 a5:3  g5:1 f5:1 e5:1 c#5:2 e5:1  d5:4 r:2  a5:2 c6:1 a5:2 f5:1  g5:2 e5:1 c5:3  a#5:2 g5:1 d5:2 g5:1  a5:2 f5:1 d5:3  d6:2 a#5:1 g5:2 a#5:1  a5:2 f5:1 a5:3  e5:1 g5:1 a5:1 c#6:2 a5:1  d6:3 r:3' },
  // Waar het graan nog staat: helder, met een steek erin.
  markdal: { b: 88, m: 8, v: 0.62, stem: 'fluit', slag: 'geen', begeleid: 'arp', akk: 'G C G D Em C Am D  G C Em Bm C G Am D', zang: 'd5:2 g5:3 a5:1 b5:2  c6:3 b5:1 g5:4  b5:2 a5:1 g5:1 d5:4  f#5:3 e5:1 d5:4  e5:2 g5:3 a5:1 b5:2  e6:3 d6:1 c6:2 g5:2  a5:2 c6:2 b5:1 a5:1 e5:2  a5:6 r:2  d6:3 b5:1 g5:4  e6:2 d6:1 c6:1 g5:4  b5:3 a5:1 g5:2 e5:2  f#5:4 d5:4  e5:2 g5:2 c6:3 b5:1  b5:2 g5:2 d5:4  c5:2 e5:2 a5:3 g5:1  f#5:4 d5:2 r:2' },
  // Het graf van de koningin: een wals waar niemand meer op danst.
  markroos: { b: 74, m: 6, v: 0.54, stem: 'bel', slag: 'geen', begeleid: 'arp', akk: 'Em C G D Em C Am B', zang: 'b5:2 g5:1 e5:3  c6:2 g5:1 e5:3  d6:2 b5:1 g5:3  a5:2 f#5:1 d5:3  g5:2 b5:1 e6:3  c6:1 b5:1 g5:1 e5:3  a5:2 c6:1 e6:2 d#6:1  b5:4 r:2' },
  // De Grote Heuvel: zwaar en warm, als goud.
  markheuvel: { b: 64, m: 8, v: 0.54, stem: 'fluit', slag: 'geen', begeleid: 'arp', akk: 'Dm Gm Dm A Bb F Gm A', zang: 'd5:3 e5:1 f5:4  g5:3 f5:1 d5:4  a5:4 f5:2 d5:2  c#5:4 e5:4  d5:2 f5:2 a#5:4  a5:3 g5:1 f5:4  g5:2 a#5:2 d6:2 a#5:2  a5:5 r:3' },
  // Koning Hadewin: een mars die niet wil ophouden.
  markkoning: { b: 144, m: 8, v: 0.86, stem: 'pluk', slag: 'galop', begeleid: 'hik', akk: 'Dm C Bb A Dm F Gm A Bb C Dm Bb Gm A Dm A', zang: 'd5:2 a5:2 d6:1 c6:1 a5:2  c6:2 g5:1 e5:1 c5:2 g5:2  a#5:2 f5:1 d5:1 a#5:1 a5:1 f5:2  a5:2 e5:1 c#5:1 e5:2 a5:2  d6:1 r:1 d6:1 e6:1 f6:2 d6:2  c6:1 a5:1 f5:2 c6:1 a#5:1 a5:2  g5:1 a#5:1 d6:2 a#5:1 a5:1 g5:2  a5:1 c#6:1 e6:2 c#6:2 a5:2  d6:2 a#5:1 f5:1 d6:1 c6:1 a#5:2  e6:2 c6:1 g5:1 e6:1 d6:1 c6:2  f6:2 d6:1 a5:1 f6:1 e6:1 d6:2  d6:1 c6:1 a#5:2 f5:2 a#5:2  g5:1 a5:1 a#5:1 g5:1 d6:2 a#5:2  a5:1 c#6:1 e6:1 g6:1 e6:2 c#6:2  d6:3 a5:1 f5:2 d5:2  a5:4 r:4' },
  // Een grote groep wakker gemaakt.
  markstrijd: { b: 138, m: 8, v: .78, stem: 'pluk', slag: 'galop', begeleid: 'hik', akk: 'Em Em C D Em Em Am B', zang: 'e5:1 r:1 e5:1 g5:1 b5:2 a5:1 g5:1  e5:1 r:1 e5:1 f#5:1 g5:2 f#5:2  c5:1 e5:1 g5:2 c6:1 b5:1 g5:2  d5:1 f#5:1 a5:2 d6:1 c6:1 a5:2  b5:1 r:1 b5:1 a5:1 g5:1 f#5:1 e5:2  g5:1 b5:1 e6:2 d6:1 b5:1 g5:2  a5:1 c6:1 e6:1 c6:1 a5:2 e5:2  b4:1 d#5:1 f#5:1 a5:1 b5:2 r:2' },
};
/// Welk lied hoort nu? Een aanvoerder gaat voor, dan een groot gevecht, dan waar je bent. Een gevecht blijft even hangen, anders springt de muziek heen en weer.
const EIGEN = { mark3: 'markdal', koningin: 'markroos', heuvel1: 'markheuvel', heuvel2: 'markheuvel', mark2: 'markkroon', wortel: 'markwortel', smokkel: 'marksmokkel' };
export function maakLied(G, land) {
  let druk = 0, rust = 0, haven = 0; return {
    stap(dt) { const P = G.spelers.filter((q) => q.mee && !q.bel); let n = 0; for (const e of G.vijanden) if (!e.weg && !e.vriend && !e.slaapt && P.some((q) => Math.hypot(q.b.p.x - e.p.x, q.b.p.z - e.p.z) < 17)) n += e.q.groot || e.leider ? 3 : e.kampioen ? 2 : 1; druk = n >= 4 ? druk + dt : 0; if (druk > 1.2) rust = 7; else if (n) rust = Math.max(rust, Math.min(rust, 7)); if (!n) rust = Math.max(0, rust - dt); const thuis = P.length && P.every((q) => land.isVeilig(q.b.p)); haven = thuis ? Math.min(3, haven + dt) : Math.max(0, haven - dt * 2); },
    nu: () => land.leider ? land.kaart === 'heuvel2' ? 'markkoning' : 'markheer' : rust > 0 ? 'markstrijd' : EIGEN[land.kaart] && land.L.binnen ? EIGEN[land.kaart] : land.L.binnen ? 'markgraf' : haven > 1.5 && !land.film ? 'markhaven' : land.nacht ? 'marknacht' : EIGEN[land.kaart] || 'mark' };
}
Object.assign(LIEDEN, MARKLIED);
