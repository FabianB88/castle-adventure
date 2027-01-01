// De weg vinden voor bewoners: over vloeren, trappen en heuvels, om muren en meubels heen, en netjes door het midden van een deur.
// De wereld wordt pas bekeken waar iemand zoekt, en wat bekend is blijft bewaard. Een zoektocht is in stukjes verdeeld, zodat het beeld nooit hapert.
const M = .5, OP = .29 /* een echt lichaam stapt hooguit .30 op */, NEER = .55, HOOG = 2;
const R8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.4142], [1, -1, 1.4142], [-1, 1, 1.4142], [-1, -1, 1.4142]];

export const maakWeg = (R) => {
  const soorten = new Map(), rij = [], P = { x: 0, y: 0, z: 0 }; let bezig = null, teller = 0, versie = 1;
  // Bewegende dingen (vlotten, schommels) horen niet op de kaart: die staan er straks niet meer.
  const stil = (doe) => { const L = R.los; R.los = []; try { return doe(); } finally { R.los = L; } };
  const diep = (x, z, g) => { const w = R.water ? R.water(x, z) : -99; return w > -90 && g < w - .22; };
  const raakt = (x, y, z, r, h) => { P.x = x; P.y = y; P.z = z; if (!R.duw(P, r, h)) return 0; return Math.hypot(P.x - x, P.z - z); };
  /// Een afgrond vlakbij? Dan loopt daar niemand: zo valt er nooit iemand van een trap of galerij.
  const rand = (x, z, y, r = .38) => { for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]) if (y - R.grond(x + a, z + b, y + .05, .05) > .5) return true; return false; };
  const sleutel = (i, j, y) => ((i + 1024) * 2048 + j + 1024) * 64 + Math.round(y / HOOG) + 20;
  const kaart = (r, h) => { const k = r + '|' + h; let s = soorten.get(k); if (!s) soorten.set(k, s = { r, h, N: new Map() }); return s; };
  /// Staat hier alleen iets kleins en ronds (een randsteen, een paaltje, een kruk)? Daar loopt een bewoner niet overheen.
  const wiebel = (x, z, y) => { R.grond(x, z, y + .05); const o = R.laatst; return !!o && o.r > 0 && o.r < .45; };
  /// Een punt op de kaart, of null als je daar niet kunt staan.
  const punt = (s, i, j, y) => { const k = sleutel(i, j, y); let n = s.N.get(k); if (n !== undefined && (!n || Math.abs(n.y - y) < .6)) return n; const x = i * M, z = j * M; n = null; if (!diep(x, z, y) && raakt(x, y, z, s.r, s.h) < .1 && !rand(x, z, y) && !wiebel(x, z, y)) n = { k, i, j, x, z, y, duur: raakt(x, y, z, s.r + .5, s.h) ? raakt(x, y, z, s.r + .22, s.h) ? 1.5 : .6 : 0, buren: null, beurt: 0, g: 0, f: 0, van: null, dicht: false }; s.N.set(k, n); return n; };
  /// Kun je in één pas van hoogte y naar (x, z)? Geeft de nieuwe hoogte, of null.
  const pas = (x0, z0, y, x1, z1) => { for (let q = 1; q <= 2; q++) { const g = R.grond(x0 + (x1 - x0) * q / 2, z0 + (z1 - z0) * q / 2, y); if (g - y > OP || y - g > NEER) return null; y = g; } return y; };
  const burenVan = (s, n) => { if (n.buren) return n.buren; const L = []; for (const [di, dj, d] of R8) { const x = (n.i + di) * M, z = (n.j + dj) * M, y = pas(n.x, n.z, n.y, x, z); if (y === null) continue; const b = punt(s, n.i + di, n.j + dj, y); if (!b) continue; if (di && dj && (raakt((n.x + x) / 2, (n.y + y) / 2, (n.z + z) / 2, s.r, s.h) > .1)) continue; L.push(b, d * M * (1 + b.duur) + Math.abs(y - n.y) * .6); } return n.buren = L; };
  /// Het dichtstbijzijnde punt waar je echt kunt staan.
  const dichtbij = (s, p, ver = 6, niet = null) => { const i0 = Math.round(p.x / M), j0 = Math.round(p.z / M); let best = null, bd = 1e9; for (let q = 0; q <= ver && !best; q++) for (let i = -q; i <= q; i++) for (let j = -q; j <= q; j++) { if (Math.max(Math.abs(i), Math.abs(j)) !== q) continue; const x = (i0 + i) * M, z = (j0 + j) * M, y = R.grond(x, z, p.y + .1); if (Math.abs(y - p.y) > .9) continue; const n = punt(s, i0 + i, j0 + j, y), d = Math.hypot(x - p.x, z - p.z) + Math.abs(y - p.y) * 2.5; if (n && d < bd && !niet?.has(n)) { bd = d; best = n; } } return best; };
  // Een hoop: altijd het kansrijkste punt bovenaan.
  const erin = (H, n) => { let i = H.length; H.push(n); while (i) { const o = (i - 1) >> 1; if (H[o].f <= n.f) break; H[i] = H[o]; i = o; } H[i] = n; };
  const eruit = (H) => { const top = H[0], n = H.pop(); if (H.length) { let i = 0; for (;;) { let k = 2 * i + 1; if (k >= H.length) break; if (k + 1 < H.length && H[k + 1].f < H[k].f) k++; if (H[k].f >= n.f) break; H[i] = H[k]; i = k; } H[i] = n; } return top; };
  const schat = (n, d) => (Math.hypot(n.x - d.x, n.z - d.z) + Math.abs(n.y - d.y) * 1.5) * 1.25;
  /// Kun je in een rechte lijn van a naar b lopen, met wat ruimte over?
  const recht = (s, a, b) => { const L = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(L / .25); let y = a.y; for (let i = 1; i <= n; i++) { const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n, g = R.grond(x, z, y); if (g - y > OP || y - g > NEER || diep(x, z, g) || raakt(x, g, z, s.r + .1, s.h) || rand(x, z, g)) return false; y = g; } return Math.abs(y - b.y) < .3; };
  const glad = function* (s, L) { const U = [L[0]]; let i = 0; while (i < L.length - 1) { let k = i + 1; for (let q = Math.min(L.length - 1, i + 28); q > i + 1; q -= q - i > 8 ? 4 : 1) { yield; if (recht(s, L[i], L[q])) { k = q; break; } } U.push(L[k]); i = k; } return U.map((n) => ({ x: n.x, y: n.y, z: n.z })); };
  const af = (v, pad) => { bezig = null; v.af = true; if (!v.weg) v.klaar(pad); };
  /// Een hoekje waar je niet uit kunt (onder een tafel, tussen stoelen)? Geeft de punten van dat hoekje, of null als het gewoon open is.
  const hoekje = function* (s, n, max = 260) { if (n.open === versie) return null; const Z = new Set([n]), L = [n]; for (let i = 0; i < L.length; i++) { if (i % 6 === 5) yield; if (L[i].open === versie || L.length > max) { for (const m of L) m.open = versie; return null; } const B = burenVan(s, L[i]); for (let q = 0; q < B.length; q += 2) if (!Z.has(B[q])) { Z.add(B[q]); L.push(B[q]); } } return Z; };
  /// Het dichtstbijzijnde punt met een uitweg. Zo loopt iemand naar de tafel toe in plaats van eindeloos te zoeken naar een plek eronder.
  const bereikbaar = function* (s, p, ver) { let niet = null; for (let k = 0; k < 6; k++) { const n = dichtbij(s, p, ver, niet); if (!n) return null; const Z = yield* hoekje(s, n); if (!Z) return n; niet = niet ? new Set([...niet, ...Z]) : Z; } return null; }, af1 = (g) => { for (;;) { const q = g.next(); if (q.done) return q.value; } };
  /// Duurt een zoektocht lang, dan kijken we ook vanaf het doel. Is dat een afgesloten stuk (een steile heuvel, een dak), dan is het antwoord meteen nee en hoeft niemand te wachten.
  const VLOED = 1500, vloed = (s, v) => { const F = v.F ??= { Z: new Set([v.b]), L: [v.b], i: 0 }; if (F.i >= F.L.length) return true; const B = burenVan(s, F.L[F.i++]); for (let q = 0; q < B.length; q += 2) if (!F.Z.has(B[q])) { F.Z.add(B[q]); F.L.push(B[q]); } return false; };
  const dicht = (n, van) => n.hok && n.hokV === versie && !n.hok.has(van);
  const begin = function* (v) { const s = v.s = kaart(v.r, v.h); v.a = yield* bereikbaar(s, v.van, 6); v.b = yield* bereikbaar(s, v.naar, v.ruim ?? 6); v.beurt = ++teller; v.H = []; v.n = 0; if (!v.a || !v.b || dicht(v.b, v.a)) return af(v, null); v.a.beurt = v.beurt; v.a.g = 0; v.a.van = null; v.a.dicht = false; v.a.f = schat(v.a, v.b); erin(v.H, v.a); };
  /// Zoekt verder, hooguit `ms` milliseconden.
  const stap = (ms = 1.2) => stil(() => {
    const eind = performance.now() + ms; do {
      if (!bezig) { bezig = rij.shift() || null; if (!bezig) return; if (bezig.weg) { bezig = null; continue; } bezig.gen = begin(bezig); }
      const v = bezig; if (v.weg) { bezig = null; continue; } if (v.gen) { if (v.gen.next().done) v.gen = null; continue; }
      for (let q = 0; q < 8 && bezig; q++) {
        if (!v.H.length || v.n > 90000) { af(v, null); break; }
        if (v.n > VLOED && !v.F?.Z.has(v.a) && vloed(v.s, v)) { for (const m of v.F.Z) { m.hok = v.F.Z; m.hokV = versie; } af(v, null); break; }
        const n = eruit(v.H); if (n.dicht) continue; n.dicht = true; v.n++;
        if (n === v.b) { const L = []; for (let m = n; m; m = m.van) L.push(m); L.reverse(); v.gen = (function* () { af(v, yield* glad(v.s, L)); })(); break; }
        const B = burenVan(v.s, n); for (let i = 0; i < B.length; i += 2) { const b = B[i], g = n.g + B[i + 1]; if (b.beurt === v.beurt && (b.dicht || g >= b.g)) continue; b.beurt = v.beurt; b.dicht = false; b.g = g; b.van = n; b.f = g + schat(b, v.b); erin(v.H, b); }
      }
    } while (performance.now() < eind);
  });
  /// Vraagt een weg aan. klaar(pad) krijgt een lijst punten, of null als er geen weg is.
  const vraag = (van, naar, klaar, { r = .42, h = 1.4, ruim } = {}) => { const v = { van: { ...van }, naar: { ...naar }, klaar, r, h, ruim, weg: false, af: false }; rij.push(v); return v; };
  /// Er is iets neergezet of weggehaald: dat stuk van de kaart opnieuw bekijken.
  const wis = (x, z, ver = 6) => { versie++; for (const s of soorten.values()) { if (x === undefined) { s.N.clear(); continue; } for (const [k, n] of s.N) { const i = Math.floor(k / 64 / 2048) - 1024, j = Math.floor(k / 64) % 2048 - 1024; if (Math.abs(i * M - x) < ver && Math.abs(j * M - z) < ver) s.N.delete(k); else if (n && Math.abs(i * M - x) < ver + 1 && Math.abs(j * M - z) < ver + 1) n.buren = null; } } if (bezig && !bezig.weg) { rij.unshift(bezig); bezig = null; } };
  return { stap, vraag, wis, plek: (p, r = .42, h = 1.4, ver = 6) => stil(() => { const n = af1(bereikbaar(kaart(r, h), p, ver)); return n && { x: n.x, y: n.y, z: n.z, ruim: !n.duur }; }), recht: (a, b, r = .42, h = 1.4) => stil(() => recht(kaart(r, h), a, b)), get wacht() { return rij.length + (bezig ? 1 : 0); }, get punten() { let n = 0; for (const s of soorten.values()) n += s.N.size; return n; }, get bekeken() { return bezig ? bezig.n : 0; } };
};
