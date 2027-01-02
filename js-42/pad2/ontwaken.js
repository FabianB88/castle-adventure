// Het Toverpad: een reus wordt wakker. Daar heb je een heel hoofdstuk voor gespeeld, dus de camera stijgt op, het hoofd komt achter het land omhoog en de ogen gaan open.
const { min, max, abs, sin, random } = Math, klem = (v, a = 0, b = 1) => max(a, min(b, v)), zacht = (u) => u * u * (3 - 2 * u);
/// Per eindbaas: welk hoofd, hoe groot, hoe ver naar achteren, hoe hoog het slaapt en hoe hoog het komt, en de kleuren van het licht eromheen. eigen: het hoofd staat al in de wereld en beweegt daar zelf.
export const HOOFD = {
  sluimer: { kaal: 1, m: 'reuskop', maat: 19, z: -27, laag: -17, hoog: 7, licht: ['#ffe9a0', '#8affd8', '#ffffff'] },
  stoker: { kaal: 1, m: 'gloedkop', maat: 19, z: -27, laag: -17, hoog: 7, licht: ['#ffd86a', '#ff9a5a', '#5ae8e0'] },
  rijp: { m: 'vinkop', maat: 12, z: -9, laag: -15, hoog: 7, /* het schip hangt onder haar buik: ze kijkt tussen dek en buik door; het schip strijkt zijn zeilen voor haar (vinbeeld.js) */ licht: ['#8af4ff', '#ffb0e8', '#ffffff'] },
  nalezer: { eigen: 1, maat: 26, z: -34, hoog: 6, licht: ['#ffe08a', '#ffb0c0', '#ffffff'] },
};
/// De baas slaapt (of lacht) en gaat opzij: wie wakker wordt, hoort niet achter zijn rug te staan. Zweeft hij nog, dan is hij beneden voor haar ogen opengaan.
export function opzij(Z, w, eind, dt) { /* wie slaapt vliegt niet meer weg van een late klap */ w.til = w.dizzy = w.ijs = w.wortel = 0; w.vx = 0; if (eind < .8) return; let a = 0, n = 0; for (const h of Z.H) if (!h.weg) { a += h.x; n++; } const K = HOOFD[Z.baas?.id], m = K?.vast ?? (n ? a / n : w.x), wijd = 10.5, k = Z.baas?.kader || [-26, 26]; w.zij ??= w.x >= m ? (m + wijd < k[1] - 2 ? 1 : -1) : (m - wijd > k[0] + 2 ? -1 : 1); const naar = (zij) => klem(m + zij * wijd, k[0] + 3, k[1] - 3); /* loopt iemand hem achterna tot in de hoek, dan glipt hij naar de andere kant */ if (abs(naar(w.zij) - m) < wijd - 2 && abs(naar(-w.zij) - m) > abs(naar(w.zij) - m) + 3) { w.zij = -w.zij; w.glip = 1; } const d = naar(w.zij) - w.x, v = w.glip ? 16 : 9; if (abs(w.x - m) < wijd - .5 || w.glip) w.x += max(-v * dt, min(v * dt, d)) * klem((eind - .8) * 1.4); if (abs(d) < 1) w.glip = 0; }
export function maakOntwaken({ T, S, X, M, V, Z }) {
  let B = Z.baas; const K = B && HOOFD[B.id]; if (!K) return null;
  const g = !K.eigen && M[K.m] ? X.kopie(M[K.m], { mist: .22, licht: 1, blijf: 1 }) : null, thuis = new Map(); let schaal = 1, midden = 0, klok = 0, x = null, v0 = 0, vx = 0;
  if (g) { const b = new T.Box3().setFromObject(g); schaal = K.maat / max(1, b.max.y - b.min.y); midden = (b.max.y + b.min.y) / 2 * schaal; g.scale.setScalar(schaal); g.visible = false; for (const n of ['lidL', 'lidR']) if (g.D[n]) thuis.set(n, g.D[n].position.y); S.add(g); }
  const mij = { g, u: 0, x: 0, y: 0, z: K.z, half: K.maat / 2, /// u: hoe ver de camera al naar het hoofd kijkt.
    stap(dt) { klok += dt; /* valt iedereen, dan maakt Z.opnieuw een nieuwe baas: altijd de baas van nu volgen */ B = Z.baas; const wa = B.wakker || 0; if (!wa) { mij.u = 0; x = null; if (g) { g.visible = false; X.U.wijk.value.z = 0; X.U.wijkL.value = -100; } return; }
      /* het hoofd komt op achter de plek waar de spelers staan, dus het is altijd in beeld */ if (x === null) { let a = 0, n = 0; for (const h of Z.H) if (!h.weg) { a += h.x; n++; } x = K.vast ?? (n ? a / n : B.w.x); v0 = B.w.grond ? B.w.y : 0; for (const h of Z.H) if (!h.weg && h.grond) v0 = min(v0, h.y); /* de planken in de lucht vouwen zich op: wie erop staat komt zacht op de grond */ if (K.kaal) { v0 = min(v0, B.w.thuisY ?? v0, Z.L.onder(x, 3)?.y ?? v0); for (const b of Z.L.B) if (b.s === 'plank' && !b.vaar && abs((b.x0 + b.x1) / 2 - x) < K.maat * 1.5) b.weg = true; } }
      /* rent iedereen weg, dan kijkt ze mee: het hoofd schuift rustig achter de spelers aan en blijft in beeld */ if (K.vast === undefined) { let a = 0, n = 0; for (const h of Z.H) if (!h.weg) { a += h.x; n++; } const d = n ? a / n - x : 0, wil = max(-7, min(7, (d - max(-5, min(5, d))) * 1.6)); vx += (wil - vx) * min(1, dt * 3); x += vx * dt; }
      const op = zacht(klem(wa * 1.5)), oog = zacht(klem((wa - .42) * 2.6)); mij.u = zacht(klem(wa * 2.2)); mij.x = x; mij.y = v0 + K.hoog; if (!g) return;
      X.U.wijk.value.set(x, K.maat * 1.9, 30 * zacht(klem(wa * 1.9))); /* eerst wijkt het land, dan komt zij */ X.U.wijkL.value = K.kaal ? v0 : -100;
      g.visible = true; g.position.set(x, v0 + K.laag + (K.hoog - K.laag) * op - midden + .35 * sin(klok * .9), K.z); g.rotation.set(.1 - .12 * op, .1 * sin(klok * .5), .05 * (1 - op) + .02 * sin(klok * .7));
      const knip = oog > .95 && klok % 3.4 < .14 ? 0 : oog; for (const n of ['oogL', 'oogR']) if (g.D[n]) g.D[n].visible = knip > .15; for (const n of ['lidL', 'lidR']) if (g.D[n]) { g.D[n].position.y = thuis.get(n) + 2.4 * knip; g.D[n].scale.y = 1 - .78 * knip; }
      for (const [n, r] of [['vinL', -1], ['vinR', 1]]) if (g.D[n]) g.D[n].rotation.z = r * .12 * sin(klok * (.6 + wa)) * (1 + 2 * wa);
      /* licht dat van haar opstijgt, naast het hoofd en nooit voor haar ogen */ if (random() < dt * 16) { const r = random() < .5 ? -1 : 1; V.een(x + r * (K.maat * .5 + random() * 7), v0 - 1 + random() * 9, K.licht[(random() * K.licht.length) | 0], .5 + random() * .7, 2.2, 0, 1.6 + random() * 2, { vorm: 1, z: K.z + 4, draai: 1, a: .8 }); } } };
  return mij;
}
