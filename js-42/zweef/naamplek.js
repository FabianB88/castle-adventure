// Waar de namen van je vrienden in jouw beeld komen te staan. Nooit over je eigen figuur, nooit over de tellers, de titel of een bord, en nooit over elkaar.
// Rekent in beeldpunten, zonder scherm te toetsen. Een vak is [links, boven, rechts, onder].
const raakt = (a, b, m = 0) => a[0] < b[2] + m && a[2] > b[0] - m && a[1] < b[3] + m && a[3] > b[1] - m;
/// Hoe breed een naam ongeveer wordt (Nunito 900), zodat we het beeld niet hoeven op te meten.
export const naamMaat = (naam, px) => [Math.max(1, [...(naam || '')].reduce((n, c) => n + ('ilIjt.\'!'.includes(c) ? .36 : 'mwMW'.includes(c) ? .95 : .64), 0)) * px + px * .5, px * 1.3];
/// Vier plekken boven het hoofd, steeds een regel hoger, en dan ernaast.
const KEUS = [[0, 0], [0, -1], [0, -2], [0, -3], [.62, .9], [-.62, .9], [.62, -1], [-.62, -1], [.62, 2.2], [-.62, 2.2], [0, -9], [0, -10], [2, 0], [-2, 0]];
/// namen: [{ id, x, y, b, h, kop? }] met x, y = midden onder (boven het hoofd). vast: vakken waar niets overheen mag. W, H: het beeld. oud: Map(id -> keus van de vorige keer), zodat een naam blijft staan waar hij stond.
export function schikNamen(namen, vast, W, H, oud = new Map()) {
  const uit = new Map(), bezet = [], m = 2;
  for (const n of [...namen].sort((a, b) => b.y - a.y || (a.id < b.id ? -1 : 1))) {
    /* staat je vriend achter jou, dan hangt zijn naam boven jouw hoofd of ernaast */ const ik = vast[0], vak = (k) => { const [dx, dy] = KEUS[k], x = dx > 1 ? ik[2] + n.b / 2 + 4 : dx < -1 ? ik[0] - n.b / 2 - 4 : n.x + dx * n.b * 1.25, y = dy < -5 ? ik[1] - 4 - (dy + 9) * -(n.h + 2) : n.y + dy * (n.h + 1), /* half buiten beeld: schuif de naam naar binnen */ l = Math.min(W - n.b - 2, Math.max(2, x - n.b / 2)), o = Math.max(n.h + 2, y); return [l, o - n.h, l + n.b, o]; }, kan = (v, marge) => v[0] >= 0 && v[2] <= W && v[1] >= 0 && v[3] <= H && !vast.some((q) => raakt(v, q, marge)) && !bezet.some((q) => raakt(v, q, marge));
    const v0 = oud.get(n.id); let k = -1; if (v0 !== undefined && v0 >= 0 && kan(vak(v0), 0)) { k = v0; /* terug naar een betere plek pas als daar ruim plaats is */ for (let i = 0; i < v0; i++) if (kan(vak(i), m * 4)) { k = i; break; } } else k = KEUS.findIndex((_, i) => kan(vak(i), m));
    oud.set(n.id, k); if (k < 0) { uit.set(n.id, null); continue; } const v = vak(k); bezet.push(v); uit.set(n.id, [(v[0] + v[2]) / 2, v[3]]);
  }
  return uit;
}
/// Pijlen naar wie buiten beeld is: aan de rand, los van elkaar en van de tellers.
export function schikPijlen(pijlen, vast, W, H, maat) {
  const uit = new Map(), bezet = [], r = maat / 2, x0 = r + 4, x1 = W - r - 4, y0 = r + 4, y1 = H - r - 4, om = 2 * (x1 - x0 + y1 - y0);
  const rand = (s) => { s = (s % om + om) % om; const a = x1 - x0, b = y1 - y0; return s < a ? [x0 + s, y0] : s < a + b ? [x1, y0 + s - a] : s < 2 * a + b ? [x1 - (s - a - b), y1] : [x0, y1 - (s - 2 * a - b)]; };
  for (const p of pijlen) { const dx = p.x - W / 2, dy = p.y - H / 2, s = Math.max(Math.abs(dx) / (x1 - W / 2), Math.abs(dy) / (y1 - H / 2), .001), X = W / 2 + dx / s, Y = H / 2 + dy / s, a = x1 - x0, b = y1 - y0, op = Y <= y0 + .5 ? X - x0 : X >= x1 - .5 ? a + Y - y0 : Y >= y1 - .5 ? a + b + x1 - X : 2 * a + b + y1 - Y;
    let plek = null; for (let i = 0; i < 40 && !plek; i++) { const q = rand(op + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * maat * .55), v = [q[0] - r, q[1] - r, q[0] + r, q[1] + r]; if (!vast.some((w) => raakt(v, w)) && !bezet.some((w) => raakt(v, w))) { plek = q; bezet.push(v); } } uit.set(p.id, { plek: plek || rand(op), hoek: Math.atan2(dy, dx) }); }
  return uit;
}
