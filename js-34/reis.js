// Reizen: waar ben je, en in één tik ergens anders heen. De grote hal kan altijd, ook halverwege een klim of glijbaan.
/// [id, naam, soort]. De kamers staan met hun maat in levels/kasteel.json; buiten en de werelden hebben hier een vaste plek.
export const PLAATSEN = [
  ['hal', ['Grote hal', 'Great hall'], 'thuis'],
  ['poort', ['Buiten, voor de deur', 'Outside, at the door'], 'buiten', 0, 33], ['speel', ['Speelweide', 'Play meadow'], 'buiten', 0, 112], ['heuvel', ['De heuvel', 'The hill'], 'buiten', -62, 108],
  ['toren', ['Klimtoren', 'Climbing Tower'], 'wereld'],
  ...[['keuken', 'Keuken', 'Kitchen'], ['eetzaal', 'Eetzaal', 'Dining room'], ['boek', 'Bibliotheek', 'Library'], ['speelkamer', 'Speelkamer', 'Games room'], ['werkplaats', 'Werkplaats', 'Workshop'], ['garderobe', 'Garderobe', 'Wardrobe'], ['tuin', 'Binnentuin', 'Inner garden'], ['muziek', 'Muziekkamer', 'Music room'], ['kas', 'Kas', 'Greenhouse'],
    ['slaap1', 'Rode kamer', 'Red room'], ['slaap2', 'Blauwe kamer', 'Blue room'], ['slaap3', 'Groene kamer', 'Green room'], ['slaap4', 'Gouden kamer', 'Golden room'], ['slaap5', 'Paarse kamer', 'Purple room'], ['slaap6', 'Witte kamer', 'White room'], ['trofee', 'Trofeeënkamer', 'Trophy room'], ['sterren', 'Sterrenkamer', 'Star room']].map(([id, nl, en]) => [id, [nl, en], 'kamer'])];
const VERDIEPING = 6, BUITEN = ['Buiten', 'Outside'], TOREN = ['Klimtoren', 'Climbing Tower'];
export function maakReis({ R, kamers, klim, los, poef }) {
  const vrij = (x, z, y) => { const g = R.grond(x, z, y + .5); if (Math.abs(g - y) > .4) return null; const q = { x, y: g, z }; R.duw(q, .55, 1.6); return Math.hypot(q.x - x, q.z - z) < .02 ? q : null; };
  /// Een vrije plek zo dicht mogelijk bij het midden: nooit in een kast of door een muur.
  const plek = (x, z, y, r) => { for (let i = 0; i < 160; i++) { const a = i * 2.4, d = r * Math.sqrt(i / 160), q = vrij(x + Math.sin(a) * d, z + Math.cos(a) * d, y); if (q) return q; } return null; };
  return {
    waar(s) { if (s.klim) return TOREN; const p = s.b.p, v = p.y > VERDIEPING - 1.2 ? 1 : 0; for (const k of Object.values(kamers)) if ((k[0] === v || k[0] === 0 && k[5] === 'Grote hal') && p.x >= k[1] && p.x < k[3] && p.z >= k[2] && p.z < k[4]) return [k[5], k[6]]; return BUITEN; },
    /// Brengt speler s er meteen heen. Geeft false als de plek niet bestaat of nergens vrij is.
    naar(s, id) {
      // Een zelf aangetikte plek op de kaart: 'x:x,z,verdieping'. Je blijft in de kamer die je aantikte.
      if (id.startsWith('x:')) { const [x, z, v] = id.slice(2).split(',').map(Number); if (![x, z, v].every(Number.isFinite)) return false; const k = Object.values(kamers).find((k) => k[0] === v && x >= k[1] && x < k[3] && z >= k[2] && z < k[4]), r = k ? Math.min(9, Math.hypot(k[3] - k[1], k[4] - k[2]) / 2) : 9; let q = null; for (let i = 0; i < 260 && !q; i++) { const a = i * 2.4, d = r * Math.sqrt(i / 260), a1 = x + Math.sin(a) * d, b1 = z + Math.cos(a) * d; if (k && !(a1 > k[1] + .7 && a1 < k[3] - .7 && b1 > k[2] + .7 && b1 < k[4] - .7)) continue; const y = k ? v * VERDIEPING : Math.max(R.land(a1, b1), 0); if (!k && R.land(a1, b1) < -.3) continue; q = vrij(a1, b1, y); } if (!q) return false; los(s); poef(s.b.p); Object.assign(s.b.p, q); Object.assign(s.b.v, { x: 0, y: 0, z: 0 }); s.b.veilig = { ...q }; s.b.vloerO = null; s.b.grond = true; s.b.zwem = false; s.sprong = true; poef(s.b.p); return true; }
      const P = PLAATSEN.find((q) => q[0] === id), k = kamers[id]; if (!P) return false;
      let q = null; if (P[2] === 'buiten') q = plek(P[3], P[4], R.grond(P[3], P[4], 30), 6); else if (P[2] !== 'wereld') q = id === 'hal' ? plek(0, 14, 0, 9) : plek((k[1] + k[3]) / 2, (k[2] + k[4]) / 2, k[0] * VERDIEPING, Math.min(k[3] - k[1], k[4] - k[2]) / 2 - 1);
      if (!q && P[2] !== 'wereld') return false;
      los(s); poef(s.b.p); if (P[2] === 'wereld') { klim.ga(s); return true; }
      Object.assign(s.b.p, q); Object.assign(s.b.v, { x: 0, y: 0, z: 0 }); s.b.veilig = { ...q }; s.b.vloerO = null; s.b.grond = true; s.b.zwem = false; s.b.kijk = id === 'hal' ? Math.PI : 0; s.sprong = true; poef(s.b.p); return true;
    } };
}
