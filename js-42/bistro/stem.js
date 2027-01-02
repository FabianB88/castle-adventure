// Eén stem tegelijk in het hele beeld. Alles wat iets zegt gaat hierdoor: brand voor aanbranden, dan de meeuw, dan de draak of een gast, dan een tip. Alleen regels, dus zonder scherm te toetsen.
export const RANG = { brand: 5, aan: 4, meeuw: 3, draak: 2, gast: 2, tip: 1 };
export function maakStem() {
  let nu = null, nr = 0; return {
    /// Wat er nu gezegd wordt: { soort, vorm, tekst: [nl, en], t (nog zo lang), op (al zo lang), nr }, of null.
    get nu() { return nu; },
    /// Zolang de uitleg van de eerste keer loopt zegt niemand anders iets.
    dicht: false,
    /// Zeg iets. Is er iets belangrijkers bezig, dan blijft het stil; het geluid en het beeld vertellen het dan. Geeft terug of het gezegd wordt.
    zeg(q) { const rang = q.rang ?? RANG[q.soort], d = q.d ?? 1.8; if (this.dicht) return false; if (nu) { if (nu.rang > rang) return false; if (nu.soort === q.soort && nu.tekst.join('|') === q.tekst.join('|') && nu.s === q.s) { nu.t = Math.max(nu.t, d); return true; } /* even lezen kan altijd */ if (nu.rang === rang && nu.op < .35) return false; } nu = { ...q, rang, t: d, op: 0, nr: ++nr }; return true; },
    stap(dt) { if (this.dicht) nu = null; if (!nu) return; nu.op += dt; nu.t -= dt; /* de reden is weg: dan stopt de zin ook */ if (nu.weg?.()) nu.t = Math.min(nu.t, .15); if (nu.t <= 0) nu = null; },
    /// De reden is weg (het vuur is uit, de meeuw is verjaagd): dan stopt de zin ook.
    stil(soort) { if (nu?.soort === soort) nu.t = Math.min(nu.t, .15); },
    weg() { nu = null; } };
}
