// De beker: races achter elkaar, punten na elke race, en wie er aan het eind bovenaan staat. Alleen rekenwerk; js/ren/spel.js laat het zien.
/// Punten voor de 1e, 2e, 3e... Ook de laatste krijgt nog iets, zodat inhalen altijd de moeite waard blijft.
export const PUNTEN = [20, 16, 13, 11, 9, 7, 6, 5, 4, 3, 2, 1];
/// Munten aan het eind van een beker van vier races.
export const PRIJS = [120, 85, 60, 45, 35, 28, 22, 18, 15, 12, 10, 8];
export function maakBeker(def) {
  const P = new Map(); let i = 0;
  // Gelijk aantal punten: dan telt wie de beste uitslag had, daarna de op een na beste, en anders wie in de laatste race voor lag.
  const beter = (a, b) => { if (a.p !== b.p) return b.p - a.p; const x = [...a.races].sort((q, r) => q - r), y = [...b.races].sort((q, r) => q - r); for (let n = 0; n < Math.max(x.length, y.length); n++) if ((x[n] ?? 99) !== (y[n] ?? 99)) return (x[n] ?? 99) - (y[n] ?? 99); return (a.races.at(-1) ?? 99) - (b.races.at(-1) ?? 99); };
  return {
    def, get nr() { return i; }, get aantal() { return def.banen.length; }, get baan() { return def.banen[i]; }, get laatste() { return i >= def.banen.length - 1; }, get volgende() { return def.banen[i + 1] || null; },
    /// L = [{ wie, naam }] in volgorde van aankomst. Geeft de tussenstand terug.
    tel(L) { L.forEach((q, n) => { const r = P.get(q.wie) || { wie: q.wie, naam: q.naam, p: 0, erbij: 0, races: [] }; r.erbij = PUNTEN[n] ?? 0; r.p += r.erbij; r.races.push(n + 1); P.set(q.wie, r); }); return this.stand(); },
    stand: () => [...P.values()].sort(beter), punten: (wie) => P.get(wie)?.p ?? 0,
    verder() { if (this.laatste) return false; i++; return true; }, opnieuw() { P.clear(); i = 0; }, weg(wie) { P.delete(wie); },
    prijs(plek) { const deel = def.banen.length / 4; return { munten: Math.max(5, Math.round((PRIJS[plek - 1] ?? 5) * deel)), ster: plek < 4 ? Math.max(1, Math.round((4 - plek) * 2 * deel)) : 0 }; },
  };
}
