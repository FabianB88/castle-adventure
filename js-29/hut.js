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
