// Het knooppunt: van het kasteel naar een ander spel en terug. Een spel is een map met spel.js (groot scherm) en pad.js (telefoon); zie js/spellen-lijst.js.
//
// spel.js:  export async function maak(H) -> { erin(s), eruit(s), speler(s, dt), stap(dt), beeld(rechthoek, dt, spelers), op(s, bericht), opnieuw(s), lied(), samen(a, b) }
//   erin(s)     zet de speler in het spel. `s.gw` is dan { spel: id, ... } en daar mag het spel alles van deze speler in bewaren.
//   even weg    s.pauze of s.aan === false: de telefoon is even weg. Is iedereen weg, dan staat alles stil. Zo niet: deze speler is veilig (niets raakt hem) of een robot neemt over, en hij gaat verder waar hij was.
//   speler(s)   per stap: lees s.I (stick x en y, houd, druk) en beweeg. Het kasteel doet niets met wie weg is.
//   menu(s)     mag: eigen regels in het menu voor wie geen telefoon heeft (Start of Esc): [{ naam: [nl, en], doe: bericht, aan? }], zie js/spelmenu.js. Alles wat je op de telefoon kunt kiezen, hoort hier ook.
//   beeld       tekent de eigen scène in die rechthoek [x, y, b, h] (0..1); een eigen camera, licht en lucht. true als er getekend is.
//   op          berichten van de telefoon: alles met t: 'spel'.   samen(a, b): zitten deze twee in één beeld? (standaard ja)
// H = { W, id, geluid, stuur(s, bericht), terug(s), vak(s), bewaar, spanning, buit(s, { munten, stof, zolder }) }.   pad.js:  export function maakPad(T) -> { op(bericht), weg() }
import { SPEL } from './spellen-lijst.js'; import { maakWarp } from './warp.js'; import { maakSpelmenu } from './spelmenu.js';
export function maakSpellen(W, H) {
  const LOS = { gewelf: H.gewelf }, laden = {}, warp = maakWarp(H.vak), menu = maakSpelmenu(H), van = (s) => s.gw ? LOS[s.gw.spel || 'gewelf'] : null, KORT = 1.7;
  const haal = (id) => LOS[id] ? Promise.resolve(LOS[id]) : (laden[id] ||= import(SPEL[id].mod).then(async (m) => (LOS[id] = await m.maak({ ...H, W, id, terug: (s) => mij.uit(s, true) }))).catch((e) => { laden[id] = null; throw e; }));
  const meld = (s, d) => H.stuur(s, { t: 'warp', ...d });
  const mij = {
    SPEL, warp, LOS, van, menu,
    /// Welk spel opent dit portaal? Het nieuwste dat klaar is.
    achter: (poort) => Object.keys(SPEL).filter((id) => SPEL[id].poort === poort && SPEL[id].klaar).pop() || null,
    /// Springen: de draaikolk draait terwijl het spel geladen wordt, minstens zolang dat je de titel kunt lezen.
    async ga(s, id) { if (s.gw || s.warp || !SPEL[id]) return false; const S = SPEL[id], w = s.warp = { id, t: 0 }; s.poort = S.poort; warp.start(s, S); H.geluid('poort'); meld(s, { aan: 1, id, naam: S.naam, onder: S.onder, k: S.k }); s.b.v.x = s.b.v.z = 0;
      try { const G = await haal(id); while (w.t < KORT && s.warp === w) await new Promise((k) => setTimeout(k, 40)); if (s.warp !== w) return false; if (id === 'gewelf') await G.ga(s); else { s.gw = { spel: id }; await G.erin(s); } H.groep(); warp.aan(s); meld(s, { aan: 2, id }); return true; } catch (e) { console.warn('springen lukt niet: ' + id, e); if (s.gw?.spel === id) s.gw = null; warp.weg(s); meld(s, { aan: 0 }); H.mislukt(s); return false; } finally { if (s.warp === w) s.warp = null; } },
    /// Terug naar het kasteel, of weg omdat iemand het spel verlaat.
    uit(s, thuis) { menu.weg(s); if (s.warp) { s.warp = null; warp.weg(s); } const G = van(s); if (!G) return; if (G === LOS.gewelf) { G.uit(s); return; } G.eruit(s); s.gw = null; meld(s, { aan: 0 }); if (thuis) { H.thuis(s); H.groep(); } },
    speler: (s, dt) => !!s.warp || !!s.gw && menu.lees(s, dt, van(s), () => { if (van(s) === LOS.gewelf) { LOS.gewelf.uit(s); H.thuis(s); H.groep(); } else mij.uit(s, true); }) || (van(s)?.speler?.(s, dt) ?? false), stap(dt) { let weg = 0, n = 0; for (const s of H.spelers()) { n++; if (s.gw) weg++; if (s.warp) s.warp.t += dt; } document.body.classList.toggle('allen-elders', n > 0 && weg === n); warp.stap(dt); for (const G of Object.values(LOS)) G.stap(dt); },
    beeld: (L, rh, dt) => !!van(L[0])?.beeld(rh, dt, L), op: (s, d) => van(s)?.op(s, d), opnieuw: (s) => { const id = s.gw?.spel; if (id) meld(s, { aan: 2, id }); van(s)?.opnieuw?.(s); },
    samen: (a, b) => !!a.gw && !!b.gw && (a.gw.spel || 'gewelf') === (b.gw.spel || 'gewelf') && van(a).samen?.(a, b) !== false, lied: (s) => van(s)?.lied?.(s) || 'gewelf',
  };
  return mij;
}
