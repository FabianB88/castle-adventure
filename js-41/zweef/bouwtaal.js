// Korte woorden om levels mee op te schrijven. Hoogtes zijn bovenkanten, maten in meters.
const { sin, cos, PI, round, hypot, max, min, abs, atan2 } = Math, n2 = (x) => round(x * 100) / 100;
/// Rechthoekig stuk grond (hx, hz = halve maten) en rond stuk grond.
export const e = (x, z, y1, hx, hz, o = {}) => ({ x, z, y1, hx, hz, ...o }), r = (x, z, y1, s, o = {}) => ({ x, z, y1, r: s, ...o });
/// Zaden op een rij, in een boog (h hoog), in een kring.
export const rij = (a, b, n) => Array.from({ length: n }, (_, i) => { const f = n < 2 ? 0 : i / (n - 1); return a.map((v, k) => n2(v + (b[k] - v) * f)); });
export const boog = (a, b, n, h) => rij(a, b, n).map(([x, y, z], i) => { const f = i / (n - 1); return [x, n2(y + h * 4 * f * (1 - f)), z]; });
export const kring = (x, y, z, s, n, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * 2 * PI; return [n2(x + sin(a) * s), y, n2(z + cos(a) * s)]; });
export const klok = (x, y, z, k) => ({ n: 'klok', x, y, z, k }), knop = (x, y, z, o = {}) => ({ n: 'knop', x, y, z, ...o }), peul = (x, y, z, o = {}) => ({ n: 'peul', x, y, z, ...o });
/// Een route in de lucht van a naar b die onderweg golft of een bocht maakt.
export const slinger = (a, b, n, dy = 0, dz = 0, golven = 1) => Array.from({ length: n + 1 }, (_, i) => { const f = i / n, w = sin(f * PI * 2 * golven); return [n2(a[0] + (b[0] - a[0]) * f), n2(a[1] + (b[1] - a[1]) * f + dy * w), n2(a[2] + (b[2] - a[2]) * f + dz * w)]; });
/// Een goot om in te rollen: een lijn van punten [x, y, z], b = halve breedte, rand = hoogte van de randen (0 = geen). Schuine stukken die net over elkaar heen liggen.
export const goot = (P, b = 4.4, { rand = .9, d = 2.4, over = .8, tint } = {}) => P.slice(1).flatMap((q, i) => { const p = P[i], dx = q[0] - p[0], dz = q[2] - p[2], l = hypot(dx, dz), ux = dx / l, uz = dz / l, hel = q[1] - p[1], af = hel < 0, L = l / 2 + over, extra = abs(hel) * over / l, x = (p[0] + q[0]) / 2, z = (p[2] + q[2]) / 2, y1 = min(p[1], q[1]) - extra, h = atan2(-uz, ux) + (af ? PI : 0), helling = abs(hel) + 2 * extra, o = { h, helling: helling < .02 ? 0 : helling, wortel: 0, rond: .3, goot: true, grof: 2.4, ...(tint === undefined ? {} : { tint }) }; return [{ x: n2(x), z: n2(z), y1: n2(y1), hx: L, hz: b, d, ...o }, ...(rand ? [-1, 1].map((k) => ({ x: x - uz * k * (b + .35), z: z + ux * k * (b + .35), y1: n2(y1 + rand), hx: L, hz: .5, d: d + rand + .4, ...o, rand: true })) : [])]; });
/// De adem van de Slaper: één tel voor alles in dat level. 0 = helemaal uit, 1 = helemaal vol. Van .5 tot .9 van elke ronde blaast hij uit.
export const ADEM = 7, adem = (t) => { const f = ((t % ADEM) + ADEM) % ADEM / ADEM, z = (q) => q * q * (3 - 2 * q); return f < .42 ? z(f / .42) : f < .5 ? 1 : f < .9 ? 1 - z((f - .5) / .4) : 0; };
/// Elke derde keer gaapt hij: hoe ver zijn mond open is.
export const gaap = (t) => { const n = Math.floor(t / ADEM) % 3, f = (t % ADEM) / ADEM; return n !== 2 ? 0 : f < .1 ? f / .1 : f < .62 ? 1 : f < .72 ? 1 - (f - .62) / .1 : 0; };
