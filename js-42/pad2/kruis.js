// Kruisschot: vliegen de spreuken van twee vrienden tegen elkaar, dan knallen ze samen uit elkaar. Het element van allebei telt, en het is een stuk sterker dan twee losse schoten.
// En: wie zijn spreuken afwisselt heeft ze eerder terug.
import { weefsel } from './spreuken.js'; const { hypot, max, sign } = Math;
export const KRUISR = 3.8, KRUISMAAL = 1.5, WISSELWINST = .1, WISSELTEL = .2;
/// Elke tik: raken twee schoten van verschillende helden elkaar?
export function kruis(Z) {
  const L = Z.P.filter((p) => p.van?.spreuken && p.n > 0 && p.el && p.leef > 0); if (L.length < 2 || Z.H.length < 2) return;
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const p = L[i], q = L[j]; if (p.van === q.van || p.gekruist || q.gekruist || hypot(p.x - q.x, p.y - q.y) > max(1.1, p.r + q.r + .5)) continue;
    p.gekruist = q.gekruist = true; const x = (p.x + q.x) / 2, y = (p.y + q.y) / 2, n = (p.n + q.n) * KRUISMAAL, w = weefsel(p.el, q.el); Z.meld.push({ s: 'kruis', x, y, a: p.el, b: q.el, id: w?.id, k: w?.k || '#ffffff', r: KRUISR, h: p.van, h2: q.van });
    for (const e of Z.W) { if (e.weg || e.slaap || hypot(e.x - x, e.y + e.hoog / 2 - y) > KRUISR + e.half) continue; /* het beste van de twee elementen telt: samen is er altijd iets dat werkt */ const o = (el, h, m) => ({ h, el, soort: 'weefsel', vx: sign(e.x - x) * 6, vy: 7, vanX: x, k: 'kruis', brand: el === 'vuur' ? 2 : 0 }); Z.raak(e, n / 2, o(p.el, p.van)); if (!e.weg && !e.slaap) Z.raak(e, n / 2, o(q.el, q.van)); }
    for (const h of [p.van, q.van]) Z.stroom(h, 'kruis', 14); }
  Z.P = Z.P.filter((p) => !p.gekruist);
}
/// Een andere spreuk dan de vorige: de rest laadt een tik door.
export const afwissel = (h, k, wachttijd) => { if (h.vorigeK && h.vorigeK !== k) for (const j in h.koel) if (j !== k && h.koel[j] > 0) h.koel[j] = max(0, h.koel[j] - WISSELTEL - wachttijd(j) * WISSELWINST); h.vorigeK = k; };
