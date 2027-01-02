// Je bed staat in de hal zolang het begin duurt: Mos heeft je er vannacht met bed en al neergezet. Daarna staat het gewoon boven, in je eigen kamer.
// st.bed: 0 = het bed staat in de hal, 3 = het staat boven. 1 en 2 waren van de oude bedtocht, toen je achter Mos aan liep; die bedden staan nu boven. st.bedVan = de telefoon van wie het bed is.
const HAL = { x: -5.5, y: 0, z: 12.5, h: Math.PI / 2 }, WOL = ['#fff6e0', '#ffffff', '#e6dcf2'];
const pt = (x, z, h, u, v) => ({ x: x + u * Math.cos(h) + v * Math.sin(h), z: z - u * Math.sin(h) + v * Math.cos(h) });
export function maakBedtocht(leven, K, eigen) {
  const { W, R, S, veld, zitjes, spat } = K, D = leven.D, st = D.st, B = leven.B, F = eigen.F; if (!eigen.Q) return null;
  const bewaar = () => veld.krijg('hout', 0), van = () => F[st.bedVan], kamer = () => eigen.Q[van()?.k]; let bed = null;
  if (st.bed < 3 && (!van() || st.bed > 0 || st.stap >= 8)) st.bed = 3;
  // ---- het bed in de hal
  const zetHal = () => { const e = van(); bed = eigen.losBed(st.bedVan); bed.position.set(HAL.x, 0, HAL.z); bed.rotation.y = HAL.h; W.S.add(bed); bed.kl = e.kleur; bed.wie = e.wie; bed.bots = R.blok(HAL.x, HAL.z, 3.5, 2.7, .85); bed.zit = [-.62, .62].map((u) => { const q = pt(HAL.x, HAL.z, HAL.h, u, .78), z = { x: q.x, y: .66, z: q.z, h: HAL.h, lig: true, eigen: 'hal' }; zitjes.push(z); return z; }); B.weg.wis(HAL.x, HAL.z, 5); };
  const pakHal = () => { if (bed?.bots) { R.weg(bed.bots); bed.bots = null; } for (const z of bed?.zit || []) { z.uit = true; const i = zitjes.indexOf(z); if (i >= 0) zitjes.splice(i, 1); for (const s of S.values()) if (s.b.zit === z) { s.b.zit = null; s.b.v.y = 3; } } B.weg.wis(HAL.x, HAL.z, 5); };
  const ruim = () => { const e = van(); if (e && (e.bed === 0 || e.bedOp)) { delete e.bed; delete e.bedOp; eigen.verf(kamer()); eigen.meld(); } if (bed) { spat(HAL.x, .8, HAL.z, WOL, 40, 1.8, 1.2); pakHal(); bed.removeFromParent(); bed = null; } };
  const stap = (dt, spelers) => {
    if (st.bed === undefined) { if (st.stap >= 5) return; const s = spelers.find((q) => F[q.id]); if (!s) return; st.bedVan = s.id; st.bed = 0; F[s.id].bed = 0; bewaar(); eigen.verf(eigen.Q[F[s.id].k]); eigen.meld(); }
    if (st.bed < 3 && (st.stap >= 8 || !van())) { st.bed = 3; bewaar(); } if (st.bed >= 3) return ruim();
    if (!bed) zetHal(); else if (bed.kl !== van().kleur || bed.wie !== van().wie) { pakHal(); bed.removeFromParent(); zetHal(); } };
  D.haken.stap.push(stap);
  return { get bed() { return bed; }, HAL };
}
