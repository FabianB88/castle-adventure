// Zelf bouwen, stuk voor stuk: vloeren, muren, ramen, deuren, trappen, daken. Alles klikt vast op vakken van 2 m en verdiepingen van 2,76 m.
export const VAK = 2, ETAGE = 2.76;
const S = (nl, en, prijs, bouw) => ({ naam: [nl, en], prijs, maat: null, bouw });
export const BOUWSEL = {
  hvloer: S('Houten vloer', 'Wooden floor', { hout: 1 }, 'vloer'), hmuur: S('Houten muur', 'Wooden wall', { hout: 2 }, 'rand'), hraam: S('Muur met raam', 'Wall with window', { hout: 2, bloem: 1 }, 'rand'), hdeur: S('Muur met deur', 'Wall with door', { hout: 2 }, 'rand'), hhalf: S('Halve muur', 'Half wall', { hout: 1 }, 'rand'), hgevel: S('Schuine gevel', 'Sloping gable', { hout: 1 }, 'gevel'), hdak: S('Rood dak', 'Red roof', { hout: 2 }, 'dak'), htrap: S('Houten trap', 'Wooden stairs', { hout: 3 }, 'trap'), hpaal: S('Houten paal', 'Wooden post', { hout: 1 }, 'paal'), hhek: S('Wit hek', 'White fence', { hout: 1 }, 'rand'),
  svloer: S('Stenen vloer', 'Stone floor', { steen: 1 }, 'vloer'), smuur: S('Stenen muur', 'Stone wall', { steen: 2 }, 'rand'), sraam: S('Stenen muur met raam', 'Stone wall with window', { steen: 2, bloem: 1 }, 'rand'), sdeur: S('Stenen muur met deur', 'Stone wall with door', { steen: 2 }, 'rand'), shalf: S('Halve stenen muur', 'Half stone wall', { steen: 1 }, 'rand'), sgevel: S('Schuine stenen gevel', 'Sloping stone gable', { steen: 1 }, 'gevel'), sdak: S('Blauw dak', 'Blue roof', { steen: 2 }, 'dak'), strap: S('Stenen trap', 'Stone stairs', { steen: 3 }, 'trap'), spaal: S('Stenen pilaar', 'Stone pillar', { steen: 1 }, 'paal'), spad: S('Stapstenen', 'Stepping stones', { steen: 1 }, 'pad') };
const recht = (h) => ((Math.round(h / (Math.PI / 2)) % 4) + 4) % 4 * Math.PI / 2, midden = (v) => Math.floor(v / VAK) * VAK + VAK / 2, lijn = (v) => Math.round(v / VAK) * VAK;
/// De plek waar een stuk vastklikt. b = speler, p = {n, dr: kwartslagen, op: verdieping erbij}, staat = alles wat er al staat.
export function klik(soort, b, p, staat, R, CAT) {
  const k = b.kijk, ver = soort === 'paal' ? 1.5 : soort === 'rand' || soort === 'gevel' ? 1.7 : 2.2, tx = b.p.x + Math.sin(k) * ver, tz = b.p.z + Math.cos(k) * ver, cx = midden(tx), cz = midden(tz); let x = cx, z = cz, h = recht(k + Math.PI) + (p.dr || 0) * Math.PI / 2;
  if (soort === 'paal') { x = lijn(tx); z = lijn(tz); h = 0; }
  if (soort === 'rand' || soort === 'gevel') { let m = 1e9; for (const [ex, ez, eh] of [[cx - 1, cz, 1], [cx + 1, cz, 1], [cx, cz - 1, 0], [cx, cz + 1, 0]]) { const dwars = Math.abs(eh ? Math.sin(k) : Math.cos(k)), d = Math.hypot(ex - tx, ez - tz) - dwars * .9; if (d < m) { m = d; x = ex; z = ez; h = eh * Math.PI / 2 + ((p.dr || 0) % 2) * Math.PI; } } }
  // hoogte: sluit aan bij wat er al staat, anders op de grond
  const mij = b.p.y + (p.op || 0) * ETAGE; let y = null, best = 1e9; for (const s of staat) { const q = CAT[s.d.n]?.bouw; if (!q || q === 'pad' || Math.hypot(s.d.x - x, s.d.z - z) > 3.1) continue; for (const j of [-1, 0, 1]) { const v = s.d.y + j * ETAGE, a = Math.abs(v - mij); if (a < best - .01) { best = a; y = v; } } }
  const hoek = soort === 'paal' ? [[0, 0]] : [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]], g = Math.max(...hoek.map(([a, c]) => R.grond(x + a * .98, z + c * .98, b.p.y + .6, .02)));
  if (soort === 'pad') y = R.grond(x, z, b.p.y + .6, .02); else if (y === null || best > 1.7) y = Math.max(g, .3) + (p.op || 0) * ETAGE;
  const diep = R.land ? R.land(x, z) : 0, groep = soort === 'gevel' ? 'gevel' : soort === 'pad' ? 'vloer' : soort, bezet = staat.some((s) => { const q = CAT[s.d.n]?.bouw; return q && (q === 'pad' ? 'vloer' : q) === groep && Math.abs(s.d.y - y) < .8 && Math.hypot(s.d.x - x, s.d.z - z) < .3; });
  return { x: +x.toFixed(2), y: +y.toFixed(2), z: +z.toFixed(2), h: h % (Math.PI * 2), fout: bezet || diep < -7 };
}
/// Botsvormen van een stuk, zodat je erop, erin en eronder kunt lopen.
export function vormen(R, soort, n, { x, y, z, h }) {
  const c = Math.cos(h), s = Math.sin(h), L = [], blok = (lx, lz, b, d, y1, y0) => { const om = Math.abs(s) > .7; L.push(R.blok(x + lx * c + lz * s, z - lx * s + lz * c, om ? d : b, om ? b : d, y + y1, { y0: y + y0, hut: true })); };
  if (soort === 'vloer') blok(0, 0, 2, 2, .16, -.06); else if (soort === 'paal') L.push(R.rond(x, z, .14, y + ETAGE, { y0: y, hut: true }));
  else if (soort === 'rand') { if (n.endsWith('deur')) { for (const a of [-.82, .82]) blok(a, 0, .36, .2, ETAGE, 0); blok(0, 0, 1.28, .2, ETAGE, 2.14); } else blok(0, 0, 2, .2, n.endsWith('half') ? 1.05 : n === 'hhek' ? 1 : ETAGE, 0); }
  else if (soort === 'gevel') for (let i = 0; i < 4; i++) blok(-.75 + i * .5, 0, .5, .2, .33 * (i + 1), 0);
  else if (soort === 'trap') for (let i = 0; i < 10; i++) blok(0, .9 - i * .2, 1.9, .2, ETAGE / 10 * (i + 1), Math.max(0, ETAGE / 10 * (i + 1) - .5));
  else if (soort === 'dak') for (let i = 0; i < 6; i++) blok(0, 1 - (i + .5) / 3, 2, 1 / 3, 1.3 / 6 * (i + 1) + .06, 1.3 / 6 * i - .1);
  return L;
}
/// Poten onder een vloer die boven de grond of het water hangt.
export function poten(T, K, R, { x, y, z, h }) { const g = []; for (const [a, c] of [[-.88, -.88], [.88, -.88], [-.88, .88], [.88, .88]]) { const l = y - (R.land ? R.land(x + a, z + c) : 0); if (l < .12 || l > 9) continue; const o = K.hpoot.clone(true), k = Math.cos(h), s = Math.sin(h); o.scale.y = l + .1; o.position.set(a * k - c * s, .06, a * s + c * k); o.traverse((m) => { if (m.isMesh) m.castShadow = true; }); g.push(o); } return g; }
/// Kant-en-klare huizen, opgebouwd uit dezelfde losse stukken: [stuk, x, y, z, draai] rond het midden. Voordeur aan de kant van +z.
const O = Math.PI / 2, huis = (m, diep, { dak = m, boven = 0, open = false } = {}) => {
  const L = [], z1 = diep, zet = (n, x, y, z, h = 0) => L.push([n, x, y, z, h]), lagen = boven ? 2 : 1;
  for (let l = 0; l < lagen; l++) { const y = l * ETAGE, n = l ? boven : m;
    for (let i = 0; i < 2; i++) for (let j = 0; j < diep; j++) { const gat = l && i === 1 && j === 0; if (!gat) zet(n + 'vloer', -1 + i * 2, y, -z1 + 1 + j * 2); }
    if (open) { for (const x of [-2, 2]) for (let j = 0; j <= diep; j++) zet(n + 'paal', x, y, -z1 + j * 2); for (let j = 0; j < diep; j++) for (const s of [-1, 1]) zet(n === 'h' ? 'hhek' : 'shalf', 2 * s, y, -z1 + 1 + j * 2, s * O); continue; }
    zet(n + (l ? 'raam' : 'deur'), -1, y, z1); zet(n + 'raam', 1, y, z1); zet(n + 'muur', -1, y, -z1, 2 * O); zet(n + (lagen > 1 ? 'muur' : 'raam'), 1, y, -z1, 2 * O);
    for (let j = 0; j < diep; j++) { zet(n + (j % 2 ? 'raam' : 'muur'), -2, y, -z1 + 1 + j * 2, 3 * O); zet(n + (j % 2 || diep === 2 && j ? 'raam' : 'muur'), 2, y, -z1 + 1 + j * 2, O); } }
  if (boven) zet(m + 'trap', 1, .16, -z1 + 1);
  const y = lagen * ETAGE, n = boven || m; for (let j = 0; j < diep; j++) { zet(dak + 'dak', -1, y, -z1 + 1 + j * 2, 3 * O); zet(dak + 'dak', 1, y, -z1 + 1 + j * 2, O); }
  for (const z of [-z1, z1]) { zet(n + 'gevel', -1, y, z); zet(n + 'gevel', 1, y, z, 2 * O); } return L; };
export const HUIZEN = { huisje: { naam: ['Kant-en-klaar: houten huisje', 'Ready-made: wooden cabin'], set: huis('h', 2) }, stenenhuis: { naam: ['Kant-en-klaar: stenen huis', 'Ready-made: stone house'], set: huis('s', 3, { dak: 'h' }) }, hooghuis: { naam: ['Kant-en-klaar: huis met verdieping', 'Ready-made: two-storey house'], set: huis('s', 3, { dak: 's', boven: 'h' }) }, prieel: { naam: ['Kant-en-klaar: open tuinhuis', 'Ready-made: open garden house'], set: huis('h', 2, { dak: 's', open: true }) } };
for (const H of Object.values(HUIZEN)) { H.maat = null; H.prijs = {}; for (const [n] of H.set) for (const [k, m] of Object.entries(BOUWSEL[n].prijs)) H.prijs[k] = (H.prijs[k] || 0) + m; }
/// Zet de stukken van een huis om naar hun plek in de wereld.
export const losse = (L, { x, y, z, h }) => { const c = Math.round(Math.cos(h)), s = Math.round(Math.sin(h)); return L.map(([n, a, b, d, r, v]) => ({ n, k: 0, x: +(x + a * c + d * s).toFixed(2), y: +(y + b).toFixed(2), z: +(z - a * s + d * c).toFixed(2), h: +((r + h) % (Math.PI * 2)).toFixed(3), ...(v ? { v } : {}) })); };
/// Waar een heel huis vastklikt: op het vakkenraster, op de hoogste grond eronder. fout: 1 = er staat iets in de weg, 2 = te scheef of te diep water.
export function klikHuis(b, p, staat, R, CAT) {
  const V = p.set.filter((q) => /vloer$/.test(q[0])), G = V.length ? V : p.set, X = G.map((q) => q[1]), Z = G.map((q) => q[3]), bx = Math.max(...X) - Math.min(...X) + 2, bz = Math.max(...Z) - Math.min(...Z) + 2, mx = (Math.max(...X) + Math.min(...X)) / 2, mz = (Math.max(...Z) + Math.min(...Z)) / 2, h = (recht(b.kijk + Math.PI) + (p.dr || 0) * O) % (Math.PI * 2), c = Math.round(Math.cos(h)), s = Math.round(Math.sin(h)), k = b.kijk, ver = Math.max(bx, bz) / 2 + 2.2;
  const tx = b.p.x + Math.sin(k) * ver, tz = b.p.z + Math.cos(k) * ver, ex = X[0] * c + Z[0] * s, ez = -X[0] * s + Z[0] * c, x = midden(tx - (mx * c + mz * s) + ex) - ex, z = midden(tz - (-mx * s + mz * c) + ez) - ez; const op = { x, y: 0, z, h };
  let hoog = -9, laag = 99, fout = 0; const vloer = losse(G, op), bodem = Math.min(...G.map((q) => q[2])); for (const q of vloer) if (q.y < bodem + 1) for (const [a, d] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]]) { const g = R.grond(q.x + a * .98, q.z + d * .98, b.p.y + 3, .02); hoog = Math.max(hoog, g); laag = Math.min(laag, R.land ? R.land(q.x + a * .98, q.z + d * .98) : g); }
  const y = Math.max(hoog, .3) - bodem; if (hoog - laag > 3.2 || laag < -4 || Math.abs(y + bodem - b.p.y) > 4) fout = 2;
  op.y = +y.toFixed(2); const L = losse(p.set, op), top = Math.max(...L.map((q) => q.y)) + 1.2; for (const o of R.vast) { if (fout) break; if (o.uit || o.dun || o.y1 < y + bodem + .12 || o.y0 > top) continue; const r = o.r || 0, x0 = o.r ? o.x - r : o.x0, x1 = o.r ? o.x + r : o.x1, z0 = o.r ? o.z - r : o.z0, z1 = o.r ? o.z + r : o.z1; for (const q of vloer) if (x0 < q.x + .95 && x1 > q.x - .95 && z0 < q.z + .95 && z1 > q.z - .95) { fout = 1; break; } }
  return { ...op, fout };
}
/// Alles wat aan een stuk vastzit: het hele huis. Een huis dat in één keer is neergezet heeft een eigen nummer (hid), dus de buren blijven staan.
export function heelHuis(q, staat, CAT) { const L = [q], open = [q]; while (open.length) { const a = open.pop(); for (const e of staat) if (CAT[e.d.n].bouw && CAT[e.d.n].bouw !== 'pad' && !L.includes(e) && !(q.d.hid && e.d.hid && q.d.hid !== e.d.hid) && Math.hypot(e.d.x - a.d.x, e.d.z - a.d.z) < (CAT[e.d.n].bouw === CAT[a.d.n].bouw && /vloer|dak/.test(CAT[a.d.n].bouw) ? 2.1 : 1.5) && Math.abs(e.d.y - a.d.y) < ETAGE + .3) { L.push(e); open.push(e); } } return L; }
/// Stoepje voor een deur die hoger staat dan de grond: treden van een kwart meter, zodat je altijd naar binnen kunt.
export function stoep(R, { x, y, z, h }) { const s = Math.sin(h), c = Math.cos(h), L = []; for (let i = 0; i < 9; i++) { const a = .26 + i * .32, px = x + s * a, pz = z + c * a, g = R.land ? R.land(px, pz) : y, top = y + .02 - i * .24; if (top - g < .04 || top - g > 3) break; L.push({ x: px, z: pz, y1: top, y0: Math.min(top - .2, g - .1) }); } return L; }
