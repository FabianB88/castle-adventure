// Elkaar plagen: staat in het menu, en standaard uit. Staat het aan, dan vliegt een vriend omhoog van jouw slag of spreuk. Het kost nooit leven, en boven de diepte gebeurt het niet.
const { abs, sign, max } = Math;
export const PLAAGRUST = 1.1;
export function plaag(Z) {
  for (const h of Z.H) if (h.plaagT > 0) h.plaagT -= 1 / 60; if (!Z.plaag || Z.H.length < 2) return;
  const kan = (h) => !h.neer && !h.klaar && !(h.plaagT > 0) && !(h.rolT > 0) && !h.geleid && !(h.baanT > 0) && [-3, 0, 3].every((d) => { const o = Z.L.onder(h.x + d, h.y + 1); return o && h.y - o.y < 5; });
  const tik = (h, door, r, hard, el) => { h.plaagT = PLAAGRUST; h.vx = r * 6 * hard; h.vy = max(h.vy, 8 + 3 * hard); h.gegooid = true; h.houd = true; h.grond = false; h.verdoofd = max(h.verdoofd || 0, .18); h.slag = null; Z.meld.push({ s: 'geplaagd', x: h.x, y: h.y + .9, h, door, el }); };
  for (const p of Z.P) { if (!p.van?.spreuken || !(p.n > 0)) continue; for (const h of Z.H) if (h !== p.van && abs(p.x - h.x) < h.half + p.r + .1 && p.y > h.y - .2 && p.y < h.y + h.hoog + .2 && kan(h)) { tik(h, p.van, sign(p.vx) || 1, 1.1, p.el); p.leef = 0; p.weg = true; break; } }
  Z.P = Z.P.filter((p) => !p.weg);
  for (const a of Z.H) { if (!a.slag || a.slag === 'neer' || a.neer) { a.plaagSlag = null; continue; } if (a.plaagSlag === a.slag || a.slagT < .05) continue; for (const h of Z.H) { const d = (h.x - a.x) * a.kijk; if (h !== a && d > -.3 && d < 1.9 && abs(h.y - a.y) < 1.4 && kan(h)) { a.plaagSlag = a.slag; tik(h, a, a.kijk || 1, .8); } } }
}
