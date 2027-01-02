// Van jou, maar niet op slot: iedereen mag in je kamer komen, zitten en springen, maar jouw spullen blijven staan. En de bel naast je deur gaat op je eigen telefoon.
// Wie langer dan een maand weg is, raakt zijn kamer kwijt aan iemand anders; zijn spullen wachten in een doos met zijn naam op de zolderoverloop.
import { klem } from './basis.js';
export function maakBuren(leven, K, eigen) {
  const { S, H, W, R, veld, plaats, geluid, toon, tril, stuur, spat } = K, { F, Q } = eigen, D = leven.D, dozen = veld.F.dozen ||= [], beeld = [];
  /// Van wie is de kamer waar dit punt in ligt? null = van iedereen.
  const baas = (x, y, z) => { for (const k of eigen.IDS) { const r = H.P.kamers[k], y0 = r[0] * 6; if (y > y0 - .6 && y < y0 + 5.7 && x > r[1] && x < r[3] && z > r[2] && z < r[4]) { const id = eigen.vanKamer(k); return id && F[id].bed !== 0 ? id : null; } } return null; };
  plaats.regels({ baas, naam: (id) => F[id]?.naam || '' });
  // ---- de bel
  const bijBel = (s) => { if (s.b.zit || s.plaats) return null; for (const o of Object.values(Q)) { const b = o.belPlek; if (o.delen.bel.visible && Math.abs(s.b.p.y - b.y) < 1.2 && Math.hypot(s.b.p.x - b.x, s.b.p.z - b.z) < 1.35) return o; } return null; };
  const bel = (s, o) => { if (o.belT < .7) return; o.belT = 0; s.A.speel('zwaai'); for (const [f, d] of [[1318, 0], [1046, .28]]) setTimeout(() => { toon(f, 1.1, .09, 'sine'); toon(f * 2.76, .5, .03, 'sine'); }, d * 1000); const b = o.belPlek; spat(b.x, b.y + 1.9, b.z, ['#ffc53d', '#fff6e0'], 6, .5, .6); const id = eigen.vanKamer(o.k), w = S.get(id), n = F[id].naam; tril(s);
    if (id === s.id) { s.zegt = { t: 2.4, tekst: ['Jouw bel doet het!', 'Your bell works!'] }; return; } if (!w?.aan) { s.zegt = { t: 3.4, tekst: [`${n} is er nu niet. Leg iets liefs op het nachtkastje`, `${n} isn’t here now. Leave something nice on the bedside table`] }; return; }
    s.zegt = { t: 2.4, tekst: eigen.kamerBinnen(o, w) ? [`${n} is thuis`, `${n} is in`] : [`${n} hoort je bel`, `${n} can hear your bell`] }; w.zegt = { t: 3.6, tekst: [`${s.naam} staat voor je deur!`, `${s.naam} is at your door!`] }; stuur(w, { t: 'bel', van: s.naam }); };
  D.haken.hier.unshift((s) => { const o = bijBel(s); if (!o) return doosHier(s); const id = eigen.vanKamer(o.k); return { tekst: id === s.id ? ['Jouw deurbel', 'Your doorbell'] : [`De bel van ${F[id].naam}`, `${F[id].naam}’s doorbell`], kan: true, knop: ['Bel aan', 'Ring'] }; });
  D.haken.gebruik.unshift((s) => { const o = bijBel(s); if (!o) return false; bel(s, o); return true; });
  // ---- dozen van wie lang weg is
  const PLEK = [[57, -19.05], [56.05, -19.05], [57.95, -19.05]], zetDozen = () => { for (const b of beeld) { b.o.removeFromParent(); R.weg(b.bots); } beeld.length = 0; dozen.slice(-3).forEach((d, i) => { const o = H.K.kdoos.clone(true), [x, z] = PLEK[i]; o.scale.setScalar(2.5); o.position.set(x, 12, z); o.rotation.y = .2 * (i - 1); eigen.tint(o, d.kleur); W.S.add(o); beeld.push({ o, d, x, z, bots: R.rond(x, z, .42, 12.8, { y0: 12 }) }); }); };
  const doosHier = (s) => { if (s.b.p.y < 11.5 || s.b.p.y > 13) return null; const b = beeld.find((q) => Math.hypot(s.b.p.x - q.x, s.b.p.z - q.z) < 1.3); return b ? { tekst: [`Doos van ${b.d.naam}: ${b.d.n} spullen, voor als ${b.d.naam} terugkomt`, `${b.d.naam}’s box: ${b.d.n} things, for when ${b.d.naam} comes back`], kan: false } : null; };
  /// De kamer gaat naar iemand anders: alles wat van de vorige was, gaat in een doos.
  const vrij = (id, e) => { const L = plaats.ruim((d) => d.van === id); if (!L.length) return; dozen.push({ id, naam: e.naam, kleur: e.kleur, n: L.length, L }); zetDozen(); };
  const terug = (s) => { const i = dozen.findIndex((d) => d.id === s.id); if (i < 0) return; const d = dozen.splice(i, 1)[0]; plaats.opZolder(d.L); zetDozen(); s.zegt = { t: 6, tekst: [`Welkom terug! Je ${d.n} spullen van vorige keer staan klaar bij Inrichten`, `Welcome back! Your ${d.n} things from last time are ready under Decorate`] }; };
  zetDozen(); eigen.alsVrij(vrij);
  return { baas, vrij, terug, dozen, stap(dt) { for (const o of Object.values(Q)) { o.belT = (o.belT ?? 9) + dt; if (o.belT < 1.6) o.delen.bel.rotation.x = Math.sin(o.belT * 19) * .16 * klem(1 - o.belT / 1.5); else if (o.delen.bel.rotation.x) o.delen.bel.rotation.x = 0; } for (const b of beeld) b.o.visible = [...S.values()].some((s) => s.b.p.y > 8 && s.b.p.y < 20); } };
}
