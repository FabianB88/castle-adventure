// Elke keuken van de Zilverhaven een eigen huis: een eigen draak in zijn eigen kleur, een eigen werkblad, een eigen rand om het dek en een hoekstuk op het aanrecht. Zo herken je een keuken aan de omtrek, ook op de kaart.
const { PI, min, max } = Math;
/// naam = hoe de draak heet, lijf en vin = zijn kleuren, blad = de bovenkant van elk aanrecht, kast = de voorkant, dek = de planken eronder.
export const HUIS = {
  h1: { nr: 1, naam: ['Smeul', 'Smeul'], lijf: '#2fae96', vin: '#ff6a4a', blad: '#e8b06a', kast: '#b8682f', dek: '#9a5a2c' },
  h2: { nr: 2, naam: ['Vonk', 'Spark'], lijf: '#f4623a', vin: '#ffd23a', blad: '#54384a', kast: '#e8402e', dek: '#8a2a22' },
  h3: { nr: 3, naam: ['Zilt', 'Brine'], lijf: '#8f62ea', vin: '#ff9ad0', blad: '#dfeaf2', kast: '#2f8fd8', dek: '#3a6a90' },
  h4: { nr: 4, naam: ['Korst', 'Crust'], lijf: '#f4b62e', vin: '#d8482e', blad: '#2f6a5c', kast: '#c8482e', dek: '#8a4630' },
  h5: { nr: 5, naam: ['Bries', 'Breeze'], lijf: '#f480ba', vin: '#fff0a0', blad: '#2f5f8c', kast: '#eef5fa', dek: '#3a5a78' },
  h6: { nr: 6, naam: ['Fluweel', 'Velvet'], lijf: '#efe6ff', vin: '#ffc22e', blad: '#2a1c36', kast: '#a45ae0', dek: '#4a1f7a' },
};
/// De balk achter langs: per stuk dek waar achter niets meer is [midden x, rand z, breedte].
export const achterrand = (kaart, K, t) => { const U = []; kaart.forEach((r, j) => { let a = -1; for (let i = 0; i <= r.length; i++) { const open = i < r.length && r[i] !== ' ' && (kaart[j - 1]?.[i] ?? ' ') === ' '; if (open && a < 0) a = i; else if (!open && a >= 0) { U.push([(K.X(a) + K.X(i - 1)) / 2, K.Z(j) - t / 2, (i - a) * t]); a = -1; } } }); return U; };
/// Hoe de draak van deze keuken heet. In de andere landen is het altijd Smeul.
export const drakenaam = (L) => HUIS[L?.id]?.naam || HUIS.h1.naam;
/// Zet de vaste tinten van een model om naar die van een huis. regels: [tint van, tint tot (graden), hoe fel minstens, kleur in het model, nieuwe kleur, (x, y, z) => mag?]. Licht en donker blijven zoals ze geschilderd zijn.
export function verf(T, geo, regels) {
  const K = geo.attributes.color, P = geo.attributes.position; if (!K) return geo; const g = geo.clone(), A = new Float32Array(K.count * 3), c = new T.Color(), h = {}, licht = (q) => q.r * .3 + q.g * .59 + q.b * .11, R = regels.map(([a, b, s, van, naar, mag]) => ({ a, b, s, l: licht(new T.Color(van)), n: new T.Color(naar), mag }));
  for (let i = 0; i < K.count; i++) { c.setRGB(K.getX(i), K.getY(i), K.getZ(i)); c.getHSL(h, T.SRGBColorSpace); const t = h.h * 360; for (const q of R) if (t >= q.a && t <= q.b && h.s >= q.s && (!q.mag || q.mag(P.getX(i), P.getY(i), P.getZ(i)))) { const f = licht(c) / q.l; c.setRGB(min(1, q.n.r * f), min(1, q.n.g * f), min(1, q.n.b * f)); break; } A[i * 3] = c.r; A[i * 3 + 1] = c.g; A[i * 3 + 2] = c.b; }
  g.setAttribute('color', new T.BufferAttribute(A, 3)); return g;
}
/// De schubben en de vinnen van de draak.
export const draakverf = (H) => [[140, 190, .25, '#2fae96', H.lijf], [0, 27, .6, '#ff6a4a', H.vin]];
const kastverf = (H) => [[18, 48, .3, '#d29a58', H.blad, (x, y) => y > .9 && y < 1.056], [0, 16, .5, '#e8604a', H.kast, (x, y) => y < .93]];
/// Het blok op wielen dat in de bocht schuift: zelfde huis, maar de deurtjes in de kleur van de vinnen, zodat je ziet dat dit blok anders is.
const railverf = (H) => [[185, 215, .3, '#e0f2fb', H.blad, (x, y) => y > .93], [185, 215, .3, '#3f9fd0', H.kast, (x, y) => y <= .93], [0, 15, .4, '#e8604a', H.vin, (x, y) => y > .15]];
/// Licht eten verdwijnt op een licht blad: in de bakkerij, de uitkijkpost en de feestzaal is het lege werkblad daarom donker, net als de stations ertussen.
const BLAD = { 4: '#fff6e6', 5: '#f4f8fa', 6: '#fff8f0' }, bladverf = (H) => BLAD[H.nr] ? [[0, 360, 0, BLAD[H.nr], H.blad, (x, y) => y > .925]] : null;
export function maakThuis({ T, B, M, smelt }) {
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .62 }), glans = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), uit = new Map(), heeft = !!M.bi_bl1;
  /// Eén model, samengesmolten tot hooguit twee vormen en in de kleuren van dit huis.
  const vorm = (naam, id, regels) => { const k = naam + '/' + id; let o = uit.get(k); if (!o) { o = smelt(T, B.kl(naam), mat, glans); if (regels) o.traverse((m) => { if (m.isMesh) m.geometry = verf(T, m.geometry, regels); }); o.traverse((m) => { if (m.isMesh) m.castShadow = m.receiveShadow = m.material === mat; }); uit.set(k, o); } return o; };
  const P = new T.Object3D(), veel = (o, L) => o.children.filter((m) => m.isMesh).map((m) => { const v = new T.InstancedMesh(m.geometry, m.material, L.length); L.forEach(([x, y, z, h], i) => { P.position.set(x, y, z); P.rotation.set(0, h, 0); P.updateMatrix(); v.setMatrixAt(i, P.matrix); }); v.castShadow = v.receiveShadow = m.material === mat; v.frustumCulled = false; return v; });
  return { heeft,
    huis: (L) => heeft ? HUIS[L?.id] || null : null,
    /// Een deel van de draak in de kleur van dit huis.
    draak: (naam, H) => vorm(naam, H?.nr || 0, H && H.nr > 1 ? draakverf(H) : null).clone(),
    /// Een station met het werkblad en de kastkleur van dit huis.
    station(naam, H) { return vorm(naam, H.nr, naam.startsWith('kist_') ? null : naam === 'rail' ? railverf(H) : kastverf(H)).clone(); },
    /// Alle lege werkbladen, de rand om het dek en de hoekstukken: samen maar een paar tekenopdrachten.
    zet({ K, H, L, TEGEL }) { const blad = K.stations.filter((s) => s.soort === 'blad' && !s.rail && s.c !== 'g').map((s) => [s.x, 0, s.z, 0]), rand = [], C = (i, j) => L.kaart[j]?.[i] ?? ' ', hoek = [], t2 = TEGEL / 2 + .15;
      /* de rand volgt de omtrek: overal waar naast een tegel geen dek meer is. Op elke buitenhoek met een leeg werkblad staat een hoekstuk */
      L.kaart.forEach((r, j) => [...r].forEach((c, i) => { if (c === ' ') return; const x = K.X(i), z = K.Z(j), z1 = C(i, j + 1) === ' ', o = C(i + 1, j) === ' ', w = C(i - 1, j) === ' ', n = C(i, j - 1) === ' '; if (z1) rand.push([x, .02, z + t2, 0]); if (o) rand.push([x + t2, .02, z, PI / 2]); if (w) rand.push([x - t2, .02, z, -PI / 2]); if (c === '#' && (o || w) && (n || z1)) hoek.push([x, 0, z, z1 ? 0 : PI]); }));
      return [...veel(vorm('bl' + H.nr, H.nr, bladverf(H)), blad), ...veel(vorm('rd' + H.nr, H.nr), rand), ...veel(vorm('hk' + H.nr, H.nr), hoek)]; },
  };
}
void max;
