// Lantaarnnacht: wat elk kort spel deelt. Alleen rekenen; het beeld leest hieruit, robots en toetsen spelen er zonder scherm in.
// Een kort spel: { id, naam, doe, tip, soort, duur, maak(K) -> { stap(dt), robot(P, dt), uitslag?() } }. K = { t, over, spelers, rnd, meld(wat, d), R, S }.
// Speler P = { id, naam, kleur, wie, b: lichaam, I: { x, y, houd, druk }, punt, robot, weg }. weg = even van je telefoon: veilig, je staat stil en je speelt verder waar je was.
import { Ruimte } from '../fysica.js'; import { lichaam, beweeg } from '../speler.js'; import { maakBotsers } from '../botsen.js';
const { hypot, min, max, sin, cos, atan2, PI } = Math;
export const STAP = 1 / 60;
export const speler = (id, naam = id, kleur = '#ffb03a', wie = 'vos', robot = false) => ({ id, naam, kleur, wie, robot, weg: false, b: lichaam(), I: { x: 0, y: 0, houd: {}, druk: new Set() }, punt: 0, licht: 0, aard: { vlug: .8, slim: .7 } });
/// Een vloer uit een functie (x, z) -> hoogte; buiten de rand -40, dan val je en kom je terug.
export const tuin = (vloer) => { const R = new Ruimte(); R.vloer = vloer; R.water = null; return R; };
export const naarPunt = (P, x, z, m = 1) => { const dx = x - P.b.p.x, dz = z - P.b.p.z, l = hypot(dx, dz) || 1, v = m * min(1, l / .5); P.I.x = dx / l * v; P.I.y = dz / l * v; return l; };
export const afstand = (P, Q) => hypot(P.b.p.x - Q.b.p.x, P.b.p.z - Q.b.p.z);
/// Een vaste reeks toevalsgetallen, zodat een toets altijd hetzelfde doet.
export const maakToeval = (z = 7) => { z = max(1, floorInt(z * 7919 + 13) % 2147483647); return () => (z = z * 16807 % 2147483647) / 2147483647; }; function floorInt(q) { return Math.floor(q); }
/// Neerzetten in een kring, met het gezicht naar het midden.
export const kring = (L, r, y = 0, x = 0, z = 0) => L.forEach((P, i) => { const a = i / L.length * PI * 2 + PI / 8; Object.assign(P.b.p, { x: x + sin(a) * r, y, z: z + cos(a) * r }); Object.assign(P.b.v, { x: 0, y: 0, z: 0 }); P.b.kijk = atan2(-sin(a), -cos(a)); P.b.grond = true; P.b.rol = 0; P.b.wankel = 0; });
/// Eén ronde van een kort spel. Rekent met vaste stapjes; geef gewoon de tijd van een beeldje.
export function maakRonde(SPEL, spelers, { rnd = Math.random, meld: naar = () => {} } = {}) {
  /* Wat een spel al roept terwijl het nog gemaakt wordt (de eerste vraag van de quiz), wacht tot de eerste stap: wie luistert, kijkt dan in een ronde die er echt is. */ let af = false; const rij = [], meld = (w, d) => { if (af) naar(w, d); else rij.push([w, d]); };
  const K = { t: 0, over: SPEL.duur, spelers, rnd, meld, R: null, S: null, SPEL, klaar: false, vallen: true, loopt: true }; for (const P of spelers) Object.assign(P, { b: lichaam(), /* een vers lichaam: het oude onthoudt zijn laatste vrije plek, en die ligt in een ander spel */ punt: 0, valT: 0, d: {}, bot: null /* een robot begint elk spel met een leeg hoofd */ }); K.S = SPEL.maak(K);
  const botsers = K.R ? maakBotsers(K.R, (wat, s, o, k) => { meld('bots', { wat, P: s, Q: o, k }); K.S.bots?.(wat, s, o); }) : null; let rest = 0;
  const een = () => { K.t += STAP; K.over = max(0, SPEL.duur - K.t);
    for (const P of K.spelers) { if (P.weg) { P.I.x = P.I.y = 0; P.I.houd = {}; P.I.druk.clear(); } else if (P.robot) { P.I.houd = {}; K.S.robot(P, STAP); }
      if (K.R && K.loopt) { if (P.valT > 0) { P.valT -= STAP; if (P.valT <= 0) K.S.terug(P); } else { beweeg(P.b, P.I, K.R, STAP, (n) => K.S.gebeurt?.(P, n)); if (P.b.p.y < -7) { P.valT = 1.1; P.b.v.x = P.b.v.y = P.b.v.z = 0; meld('val', { P }); K.S.val?.(P); } } } }
    if (botsers) botsers.stap(K.spelers.filter((P) => P.valT <= 0), STAP); K.S.stap(STAP); for (const P of K.spelers) P.I.druk.clear(); if (K.t >= SPEL.duur || K.S.af) { K.klaar = true; K.S.klaar?.(); } };
  return Object.assign(K, { stap(dt) { if (!af) { af = true; for (const q of rij) naar(...q); } rest = min(rest + dt, .25); while (rest >= STAP && !K.klaar) { rest -= STAP; een(); } return K.klaar; },
    /// Op volgorde, met gelijke plaatsen: [{ P, punt, plek }].
    uitslag() { const L = K.spelers.map((P) => ({ P, punt: Math.round(P.punt), rang: (K.S.rang?.(P) || 0) + Math.round(P.punt), plek: 0 })).sort((a, b) => b.rang - a.rang); L.forEach((q, i) => { q.plek = K.S.gelijk?.() ? 1 : i && L[i - 1].rang === q.rang ? L[i - 1].plek : i + 1; }); return L; } });
}
/// De plaatsen van de hele avond, op volgorde: wie evenveel licht en evenveel gewonnen spellen heeft, deelt zijn plaats. stand = spelers, de beste voorop.
export const erelijst = (stand) => stand.reduce((L, P, i) => { const v = L[i - 1]; L.push({ P, plek: v && v.P.licht === P.licht && (v.P.gewonnen || 0) === (P.gewonnen || 0) ? v.plek : i + 1 }); return L; }, []);
/// "Mia", "Mia en Tijn", "Mia, Tijn en Daan".
export const samen = (N, en) => N.length < 2 ? N[0] || '' : N.slice(0, -1).join(', ') + ' ' + en + ' ' + N[N.length - 1];
