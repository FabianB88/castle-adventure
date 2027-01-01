// De Zwevende Werelden: lijnen door de ruimte. Een spoor voor de camera, een kromme voor alles wat een route aflegt.
const { hypot, atan2, sin, cos, min, max, PI } = Math, klem = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, hoek = (a) => atan2(sin(a), cos(a));
/// Waar je op het spoor bent: het dichtstbijzijnde punt op de lijn door alle punten. u telt in meters vanaf het begin.
export function maakSpoor(punten) {
  const L = punten.map((q) => ({ y: 0, h: PI, k: .42, a: 14, ...q })); let u = 0; L.forEach((q, i) => { if (i) { const p = L[i - 1]; u += hypot(q.x - p.x, q.y - p.y, q.z - p.z); } q.u = u; });
  return { L, lang: u,
    op(x, y, z, bij = null) { let best = 1e9, uit = { u: 0, ...L[0] }; for (let i = 0; i < L.length - 1; i++) { const p = L[i], q = L[i + 1]; if (bij !== null && (q.u < bij - 30 || p.u > bij + 30)) continue; const dx = q.x - p.x, dy = q.y - p.y, dz = q.z - p.z, l = dx * dx + dy * dy + dz * dz || 1, f = klem(((x - p.x) * dx + (y - p.y) * dy + (z - p.z) * dz) / l), d = hypot(p.x + dx * f - x, (p.y + dy * f - y) * 1.4, p.z + dz * f - z); if (d < best) { best = d; const g = f * f * (3 - 2 * f); uit = { u: p.u + (q.u - p.u) * f, i, f, d, x: p.x + dx * f, y: p.y + dy * f, z: p.z + dz * f, h: p.h + hoek(q.h - p.h) * g, k: p.k + (q.k - p.k) * g, a: p.a + (q.a - p.a) * g }; } } return uit; },
    punt(w) { w = klem(w, 0, u); let i = 0; while (i < L.length - 2 && L[i + 1].u < w) i++; const p = L[i], q = L[i + 1] || p, f = klem((w - p.u) / (q.u - p.u || 1)); return { x: p.x + (q.x - p.x) * f, y: p.y + (q.y - p.y) * f, z: p.z + (q.z - p.z) * f, h: atan2(q.x - p.x, q.z - p.z) }; } };
}
/// Een vloeiende lijn door punten [x, y, z], op te vragen per meter. rond: het eind loopt door in het begin.
export function kromme(P, rond = false, stapje = .4) {
  const n = P.length, g = (i) => rond ? P[(i % n + n) % n] : P[klem(i, 0, n - 1)], q = (i, t, k) => { const a = g(i - 1)[k], b = g(i)[k], c = g(i + 1)[k], d = g(i + 2)[k]; return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); };
  const ruw = []; for (let i = 0; i < (rond ? n : n - 1); i++) for (let j = 0; j < 24; j++) ruw.push([0, 1, 2].map((k) => q(i, j / 24, k))); ruw.push(rond ? ruw[0].slice() : P[n - 1].slice());
  // de stapjes precies laten passen: anders is het laatste stukje korter en verspringt alles waar een rondje sluit
  { let heel = 0; for (let i = 1; i < ruw.length; i++) heel += hypot(ruw[i][0] - ruw[i - 1][0], ruw[i][1] - ruw[i - 1][1], ruw[i][2] - ruw[i - 1][2]); stapje = heel / max(1, Math.round(heel / stapje)) || stapje; }
  const T = [ruw[0]]; let l = 0; for (let i = 1; i < ruw.length; i++) { let a = ruw[i - 1]; const b = ruw[i], d = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); let w = T.length * stapje - l; while (w <= d - 1e-6) { const f = w / (d || 1); T.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]); w += stapje; } l += d; } T.push(ruw[ruw.length - 1]);
  const uit = { x: 0, y: 0, z: 0, h: 0 };
  /// Plek en richting op u meter. Bewaar het antwoord niet: het is steeds hetzelfde ding.
  return { lang: l, rond, op(u) { if (rond) u = (u % l + l) % l; else u = klem(u, 0, l); const i = min(T.length - 2, Math.floor(u / stapje)), f = klem(u / stapje - i), a = T[i], b = T[i + 1], n1 = T.length - 1, c = T[i + 2 > n1 ? rond ? i + 2 - n1 : n1 : i + 2], e = T[i ? i - 1 : rond ? n1 - 1 : 0]; uit.x = a[0] + (b[0] - a[0]) * f; uit.y = a[1] + (b[1] - a[1]) * f; uit.z = a[2] + (b[2] - a[2]) * f; uit.h = atan2(c[0] - e[0], c[2] - e[2]); return uit; } };
}
