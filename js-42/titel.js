// Het titelscherm: zolang er nog niemand meedoet vliegt de camera langs het mooiste van de wereld, met af en toe een bewoner van dichtbij.
// Tussen twee beelden trekt er even een nachtblauw waas voorbij; dezelfde overgang brengt je het spel in.
import { klem, glad } from './basis.js';
/// Elk beeld: van en naar [x, y, z] waar de camera staat, kijk en kijk2 waar hij naar kijkt, duur in seconden, lens in graden.
export const BEELDEN = [
  { n: 'aankomst', van: [-34, 13, 132], naar: [-14, 9, 86], kijk: [0, 11, 20], kijk2: [0, 12, 10], duur: 11, lens: 46 },
  { n: 'hal', van: [-22, 6.6, 20.5], naar: [15, 4.4, 20.5], kijk: [2, 4.2, -8], kijk2: [-3, 4.6, -10], duur: 11, lens: 54 },
  { n: 'bewoner', duur: 7, lens: 34 },
  { n: 'botenhuis', van: [96, 5, 118], naar: [89, 6.4, 111], kijk: [20, 8, 60], kijk2: [10, 9, 40], duur: 10, lens: 48 },
  { n: 'eetzaal', van: [-46.5, 2.5, -1.8], naar: [-53, 2.9, -3.4], kijk: [-60, 1.2, -6.5], kijk2: [-64, 1.6, -6], duur: 8, lens: 50 },
  { n: 'bewoner', duur: 7, lens: 34 },
  { n: 'grot', van: [-82, 21, 120], naar: [-56, 17, 111], kijk: [-20, 6, 70], kijk2: [0, 8, 40], duur: 10, lens: 48 },
  { n: 'boek', van: [67, 4.9, 4], naar: [63.5, 5.3, 4.5], kijk: [52, 2, 16], kijk2: [49, 2.2, 18], duur: 8, lens: 52 },
  { n: 'zaal', van: [25, 8.4, 0], naar: [8, 9.6, 14], kijk: [-6, 2, 3], kijk2: [-7, 2.4, -6], duur: 10, lens: 54 },
  { n: 'bewoner', duur: 7, lens: 34 },
  { n: 'hoogte', van: [78, 44, 96], naar: [30, 38, 112], kijk: [0, 6, 16], kijk2: [-10, 4, 24], duur: 12, lens: 44 },
];
export function maakTitel(W, { H, land, R, leven }) {
  const waas = document.createElement('div'); waas.id = 'waas'; document.body.append(waas);
  let i = 0, t = 0, B = null, wie = 0, dicht = 0, open = 1; const mix = (a, b, k) => a.map((v, j) => v + (b[j] - v) * k);
  /// Staat er iets tussen of vlak voor de lens, ook als het laag of rond is?
  const vol = (a, c, y) => { for (let k = .25; k <= 1.12; k += .08) { const x = a.x + (c.x - a.x) * k, z = a.z + (c.z - a.z) * k; for (const o of R.bij(x, z)) if (!o.uit && !o.dun && o.y0 < y + 1.5 && o.y1 > y + .55 && (o.r ? Math.hypot(o.x - x, o.z - z) < o.r + .3 : o.x0 !== undefined && x > o.x0 - .25 && x < o.x1 + .25 && z > o.z0 - .25 && z < o.z1 + .25)) return true; } return false; };
  /// Een bewoner die ergens staat: van schuin voren, op ooghoogte, en alleen als er niets tussen zit.
  const portret = (B0) => { const L = leven.B?.L?.filter((n) => n.aan && !n.stil && !n.slaapt && !n.gesprek && n.y < 5).sort((a, b) => !!a.pad - !!b.pad || (a.gezien || 0) - (b.gezien || 0)) || []; for (let k = 0; k < L.length; k++) { const n = L[k], maat = n.q.maat || 1, oog = n.y + 1.25 * maat; for (const zij of [.5, -.5, .9, -.9]) { const a = n.kijk + zij, d = 3.5 * maat + .7, c = { x: n.p.x + Math.sin(a) * d, z: n.p.z + Math.cos(a) * d }; if (R.straal(n.p, c, oog, oog + .3) < 1 || vol(n.p, c, n.y)) continue; n.gezien = ++wie; return { ...B0, wie: n, a, d, maat }; } } return null; };
  const kies = () => { for (let k = 0; k < BEELDEN.length; k++) { const q = BEELDEN[i % BEELDEN.length]; i++; const b = q.van ? q : portret(q); if (b) return b; } return BEELDEN[0]; };
  return {
    get nu() { return B?.n; }, ga(n) { i = BEELDEN.findIndex((q) => q.n === n); B = null; },
    /// Eén beeldje van de vlucht. Zet z klaar zoals de gewone camera dat doet en geeft terug hoe buiten het is.
    stap(z, dt) {
      t += dt; if (!B || t > B.duur) { if (B?.wie) B.wie.kijkNaar = null; B = kies(); t = 0; } dicht = Math.max(1 - glad(t / .7), glad((t - B.duur + .6) / .6)); waas.style.opacity = dicht;
      const k = t / B.duur, C = z.C; let c, l;
      if (B.wie) { if (t > 1.3 && !B.zwaai) { B.zwaai = true; B.wie.A.speel?.('zwaai'); } const n = B.wie, a = B.a + .28 * (k - .5), d = B.d * (1.06 - .12 * k); l = [n.p.x - Math.cos(a) * .2 * B.maat, n.y + 1.12 * B.maat, n.p.z + Math.sin(a) * .2 * B.maat]; c = [n.p.x + Math.sin(a) * d, n.y + 1.42 * B.maat, n.p.z + Math.cos(a) * d]; if (n.pad && B.duur - t > .6) t = B.duur - .6; /* loopt hij weg, dan door naar het volgende beeld */ else n.kijkNaar = { x: c[0], z: c[2] }; }
      else { c = mix(B.van, B.naar, k); l = mix(B.kijk, B.kijk2, glad(k)); }
      const dx = c[0] - l[0], dy = c[1] - l[1], dz = c[2] - l[2], ver = Math.hypot(dx, dz); let bij = 99; for (const q of H.kamers) bij = Math.min(bij, Math.hypot(Math.max(q[1] - c[0], c[0] - q[3], 0), Math.max(q[2] - c[2], c[2] - q[4], 0)));
      const bu = z.buiten = c[1] > 14 ? 1 : glad(bij / 7); if (bu > .5) c[1] = Math.max(c[1], land.hoogte(c[0], c[2]) + .8);
      // het punt waar licht en scherpte om draaien: een stukje voor de camera
      const voor = Math.min(ver, bu > .5 ? 26 : 9) / (ver || 1); z.x = c[0] - dx * voor; z.z = c[2] - dz * voor; z.y = bu > .5 ? land.hoogte(z.x, z.z) : c[1] > 6 && c[1] < 12 && !B.wie && !['hal', 'zaal'].includes(B.n) ? 6 : 0; if (leven.B) leven.B.kijker = z;
      z.hoek = z.kijk = Math.atan2(dx, dz); z.kantel = Math.atan2(dy, ver); z.f = bu > .5 ? 2.2 : 1.5; z.af = undefined; z.hoog = c[1] - z.y; if (z.lens !== B.lens) { z.lens = C.fov = B.lens; C.updateProjectionMatrix(); }
      C.position.set(...c); C.rotation.set(-z.kantel, z.hoek, 0, 'YXZ'); C.updateMatrixWorld(); open = 1; return bu;
    },
    /// Zodra er iemand meedoet: het waas trekt op vanaf het eerste beeld in het spel.
    uit(dt) { if (open <= 0) return; if (B?.wie) B.wie.kijkNaar = null; B = null; if (leven.B) leven.B.kijker = null; open = Math.max(0, open - dt / .8); waas.style.opacity = klem(open * 1.2); },
  };
}
