// Elke sprong in een baan kondigt zich aan: pijlborden ervoor, een gestreepte rand waar je loskomt en een landingsbaan met pijlen waar je neerkomt.
// Zo ziet een gat in de weg er nooit uit als een fout. Werkt vanzelf voor elk stuk met soort 'open' dat daalt en voor elk stuk 'zweef'.
const { max, min, abs } = Math;
/// Waar de sprongen zitten: [{ van, tot, zweef }] in meters langs de hoofdweg. Een open rand zonder afdaling is gewoon een bocht zonder muur, geen sprong.
export function sprongen(baan) {
  const uit = [], n = Math.floor(baan.lang), P = Array.from({ length: n }, (_, s) => baan.plek(s)); let b = -1;
  for (let s = 0; s <= n; s++) { const q = P[s % n], op = s < n && (q.soort === 'open' || q.soort === 'zweef'); if (op && b < 0) b = s; if (!op && b >= 0) { const daal = P[b].y - P[min(s, n - 1)].y; if (P[b].soort === 'zweef' || daal > 2.5) uit.push({ van: b, tot: s, zweef: P[b].soort === 'zweef', daal }); b = -1; } }
  return uit;
}
/// Een band over de weg, met de bocht en de helling mee: lint(van, tot, deel van de breedte, herhalingen dwars, lengte van een herhaling, stof, hoogte).
export function maakLint(T, baan, g) {
  const doek = (b, h, teken) => { const c = document.createElement('canvas'); c.width = b; c.height = h; teken(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; };
  const streep = doek(128, 128, (c) => { c.fillStyle = '#fff8e8'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#ff6a2a'; for (const x of [-128, 0, 128]) { c.beginPath(); c.moveTo(x, 128); c.lineTo(x + 64, 128); c.lineTo(x + 192, 0); c.lineTo(x + 128, 0); c.fill(); } });
  const stof = (map, o = {}) => new T.MeshStandardMaterial({ map, roughness: .6, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: .28, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...o });
  const lint = (a, b, deel, nx, lang, mat, hoog = .05) => { const n = Math.ceil(b - a), v = [], uv = [], ix = []; for (let i = 0; i <= n; i++) { const s = a + (b - a) * i / n, w = baan.plek(s).w * deel; for (const k of [-1, 1]) { const q = baan.plek(s, w * k, hoog); v.push(q.x, q.y, q.z); uv.push((k + 1) / 2 * nx, (s - a) / lang); } if (i < n) { const j = i * 2; ix.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); } } const m = new T.BufferGeometry(); m.setAttribute('position', new T.Float32BufferAttribute(v, 3)); m.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); m.setIndex(ix); m.computeVertexNormals(); const o = new T.Mesh(m, mat); mat.side = T.DoubleSide; o.receiveShadow = true; g.add(o); return o; };
  return Object.assign(lint, { doek, stof, streep: stof(streep) });
}
export function maakSchansen(T, baan, kleur = {}) {
  const g = new T.Group(), fel = [], L = sprongen(baan); if (!L.length) return { g, L, stap() {} };
  const lint = maakLint(T, baan, g), { doek, stof, streep: mS } = lint;
  const pijl = (voor, achter) => doek(128, 128, (c) => { if (achter) { c.fillStyle = achter; c.fillRect(0, 0, 128, 128); } c.strokeStyle = voor; c.lineWidth = 24; c.lineJoin = 'miter'; c.beginPath(); c.moveTo(14, 92); c.lineTo(64, 38); c.lineTo(114, 92); c.stroke(); });
  const mL = stof(pijl('#ffffff'), { transparent: true, emissiveIntensity: .5 }), mA = stof(pijl('#ffffff', null), { transparent: true, emissiveIntensity: .5 }), bordT = pijl('#fff8e8', '#ff6a2a'), paalM = new T.MeshStandardMaterial({ color: '#fff3d8', roughness: .6 }), lijstM = new T.MeshStandardMaterial({ color: '#7a3a1a', roughness: .7 }), paalG = new T.CylinderGeometry(.09, .12, 3, 10).translate(0, 1.5, 0), plank = new T.BoxGeometry(1.7, 1.7, .14), vlak = new T.PlaneGeometry(1.5, 1.5);
  const bord = (s, kant, fase) => { const q = baan.plek(s, (baan.plek(s).w + 1.5) * kant), o = new T.Group(), p = new T.Mesh(paalG, paalM), b = new T.Mesh(plank, lijstM), m = new T.MeshStandardMaterial({ map: bordT, emissive: '#ffffff', emissiveMap: bordT, emissiveIntensity: .4, roughness: .5 }), f = new T.Mesh(vlak, m); b.position.y = 3.3; f.position.set(0, 3.3, -.08); f.rotation.y = Math.PI; for (const e of [p, b]) e.castShadow = true; o.add(p, b, f); o.position.set(q.x, q.y - .4, q.z); o.rotation.y = q.h; g.add(o); fel.push({ m, fase }); };
  for (const { van, tot, zweef } of L) {
    lint(van - 4.5, van + .3, .98, max(3, Math.round(baan.plek(van).w / 2)), 2.4, mS, .06);
    lint(van - 24, van - 5.5, .2, 1, 3.4, mA, .05);
    [[30, 0], [20, 1], [10, 2]].forEach(([d, f]) => { for (const k of [-1, 1]) bord(van - d, k, f); });
    /* de landingsbaan: bij een gewone sprong over het hele dalende stuk, bij zweven waar de weg weer begint */
    lint(zweef ? tot - 2 : van + (tot - van) * .45, tot + (zweef ? 26 : 8), .34, 1, 4.4, mL, .06); lint(tot + (zweef ? 0 : 8), tot + (zweef ? 1.4 : 9.4), .98, max(3, Math.round(baan.plek(tot).w / 2)), 2.4, mS, .065);
  }
  return { g, L, stap(t) { for (const q of fel) q.m.emissiveIntensity = .3 + .9 * max(0, Math.sin(t * 7 - q.fase * 1.1)); const s = (t * 1.1) % 1; mA.map.offset.y = -s; mL.map.offset.y = -s; } };
}
