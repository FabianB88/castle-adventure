// Het Toverpad: wie en wat valt op? Vaste volgorde in elk gevecht: eerst de spelers, dan het gevaar, dan waar je op kunt staan, en het decor als laatste. Alleen rekenen; toets: proef/toets-padlees.mjs.
const { min, max, abs, sign } = Math, klem = (v, a = 0, b = 1) => min(b, max(a, v)), deel = (k) => [1, 3, 5].map((i) => parseInt(k.slice(i, i + 2), 16) / 255), hex = (v) => '#' + v.map((q) => Math.round(klem(q) * 255).toString(16).padStart(2, '0')).join('');
/// Hoe licht een kleur is voor het oog (0 tot 1), en hoe sterk twee kleuren van elkaar verschillen (1 tot 21).
export const helder = (k) => { const [r, g, b] = (typeof k === 'string' ? deel(k) : k).map((c) => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; }, contrast = (a, b) => { const x = helder(a), y = helder(b); return (max(x, y) + .05) / (min(x, y) + .05); };
export const DONKER = '#120830';
/// Je eigen kleur, zo licht gemaakt dat hij ook naast de donkere lijn duidelijk is.
export const randKleur = (k) => { let v = deel(k); for (let i = 0; i < 40 && helder(v) < .44; i++) v = v.map((c) => c + (1 - c) * .05); return hex(v); };
/// Alles wat pijn doet heeft deze kleuren: een rood hart, een lichte rand en een donkere lijn. Niets anders in het spel gebruikt ze samen.
export const GEVAAR = { hart: '#ff1f45', licht: '#ffe14a', rand: '#22041f' };
/// De lichte bovenrand van alles waar je op kunt staan.
export const TREDE = '#fff0a6';
/// Spelers die in beeld op elkaar staan schuiven iets uit elkaar: alleen in de tekening, het spel rekent gewoon door. Geeft per speler hoeveel opzij.
export const ZIJ = { ruim: 1.12, hoog: 1.25, hooguit: 1.7 };
/// Waar kan een zinnetje onderin staan zonder iemand te bedekken? X = waar de spelers onderin staan (0 links, 1 rechts). Leeg = gewoon in het midden.
export const uitwijk = (X) => !X.length ? '' : X.every((x) => x < .44) ? 'rechts' : X.every((x) => x > .56) ? 'links' : '';
/// De pijltjes boven de hoofden schuiven ook uit elkaar: twee letters op elkaar zijn er geen een. P = [{ x, y }] in beeldpunten, m = hoe breed een pijltje is.
export function pijlenUit(P, m) { const X = P.map((p) => p.x); for (let n = 0; n < 8; n++) for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const d = X[j] - X[i], te = m - abs(d); if (te <= 0 || abs(P[i].y - P[j].y) > m * 1.1) continue; const r = abs(d) < .01 ? 1 : sign(d); X[i] -= r * te / 2; X[j] += r * te / 2; } return X; }
/// Staat er een speler achter een naambalkje? vak = { x, y, b, h } van het balkje, P = [{ x, y, r }] de spelers op het scherm: dan wordt dat balkje doorzichtig.
/// Een speldje blijft onder de levensbalk van een baas (midden boven in beeld) en valt nooit boven uit beeld. De punt van het speldje zit op y, het rondje erboven.
export const onderBalk = (x, y, b, h, baas) => max(y, h * (baas && abs(x / b - .5) < .31 ? .172 : .056));
/// Lopen twee spelers ver genoeg uit elkaar voor een eigen beeld? Eerst kijkt de camera van verder weg; pas als de een in het beeld van de ander toch niet meer te zien zou zijn, splitst het. Terug pas als ze echt weer bij elkaar zijn.
export const uiteen = (was, dx, dy) => was ? dx > 20 || dy > 9.5 : dx > 28 || dy > 13;
/// Waar de camera naast een baas mag kijken: voorbij de rand van zijn veld mag, tot een derde van het beeld. Anders zit een gevecht in de hoek in de hoek van het beeld.
export const middenBij = (x, zicht, kader) => !kader ? x : zicht * 2 >= kader[1] - kader[0] + zicht * .7 ? x : max(kader[0] + zicht * .3, min(kader[1] - zicht * .3, x));
export const erachter = (vak, P) => P.some((p) => p.x + p.r > vak.x && p.x - p.r < vak.x + vak.b && p.y + p.r * 1.3 > vak.y && p.y - p.r * 1.3 < vak.y + vak.h);
export function uitElkaar(H) { const X = H.map((h) => h.x), los = (h) => h.neer || h.klaar || h.vogel || h.hang !== undefined; for (let n = 0; n < 12; n++) for (let i = 0; i < H.length; i++) for (let j = i + 1; j < H.length; j++) { const a = H[i], b = H[j]; if (los(a) || los(b) || a.om !== b.om || abs(a.y - b.y) > ZIJ.hoog) continue; const d = X[j] - X[i], te = ZIJ.ruim - abs(d); if (te <= 0) continue; const r = abs(d) < .02 ? 1 : sign(d); X[i] -= r * te / 2; X[j] += r * te / 2; } /* past het niet, dan schuift iedereen naar verhouding minder: zo blijft de afstand gelijk verdeeld */ const ver = max(ZIJ.hooguit, ...H.map((h, i) => abs(X[i] - h.x))) / ZIJ.hooguit; return H.map((h, i) => (X[i] - h.x) / ver); }
/// Wordt er gevochten? Dan wordt het decor rustiger.
export const inGevecht = (Z) => !!(Z.baas && !Z.baas.eind && !Z.baas.klaar && Z.baas.stand !== 'komt') || Z.D.some((d) => d.s === 'gevecht' && d.golf >= 0 && !d.klaar);
