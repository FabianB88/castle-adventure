// Alleen op je telefoon liggen de knoppen over het beeld. Een tekstballon schuift dan opzij tot hij geen knop raakt, en lukt dat niet, dan omhoog.
/// K = vakken {left, right, top, bottom} van knoppen; x = midden, y = onderkant van de ballon, b = halve breedte, h = hoogte, B = schermbreedte. Geeft [x, y].
export const ontwijk = (K, x, y, b, h, B, top = 6) => {
  const raakt = (x, y) => K.filter((r) => r.right > x - b && r.left < x + b && r.bottom > y - h && r.top < y); if (!raakt(x, y).length) return [x, y];
  const past = (q) => q - b >= 4 && q + b <= B - 4, kan = []; for (const dy of [0, .5, 1, 1.5, 2, 3]) { const yy = y - dy * h; if (yy - h < top) break; const L = [x, ...K.flatMap((r) => [r.left - b - 6, r.right + b + 6])].filter((q) => past(q) && !raakt(q, yy).length); for (const q of L) kan.push([Math.abs(q - x) + dy * h * 1.2, q, yy]); }
  if (!kan.length) return [x, y]; kan.sort((a, b) => a[0] - b[0]); return [kan[0][1], kan[0][2]]; };
