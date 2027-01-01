// Wat je in de Drakenbistro draagt: een muts en een schort, mooier naarmate jullie meer sterren hebben. Alleen hier; in het kasteel heb je gewoon weer je eigen kleren aan.
export const RANG = [
  { van: 0, naam: ['Afwashulp', 'Dish washer'], L: ['kok', 'schort1'] },
  { van: 3, naam: ['Leerling-kok', 'Apprentice'], L: ['kok', 'schort2'] },
  { van: 7, naam: ['Kok', 'Cook'], L: ['kok2', 'schort2'] },
  { van: 12, naam: ['Chef', 'Chef'], L: ['kok2', 'schort3'] },
  { van: 17, naam: ['Drakenchef', 'Dragon chef'], L: ['kok3', 'schort4'] },
];
export const rang = (D) => { const n = Object.values(D.sterren || {}).reduce((a, q) => a + q, 0); let i = 0; while (RANG[i + 1] && n >= RANG[i + 1].van) i++; return { ...RANG[i], nr: i, sterren: n, straks: RANG[i + 1] || null }; };
export async function maakKleding(T) {
  const SP = (await import('../spullen.js')).maakSpullen(T);
  return { SP, kleed(A, wie, L) { if (!A?.o) return; const f = A.kleed ??= { o: A.o, d: A.D, g: A.g, tal: {} }; A.o.name = wie; for (const k in A.D) if (A.D[k].isObject3D && !A.D[k].userData.r) A.D[k].userData.r = new T.Euler(); SP.draag(f, L); A.kleedK = L.length ? 'bistro:' + L.join() : ''; } };
}
