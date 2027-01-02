// Wat je draagt leeft mee: elk stuk van Mothilde laat op zijn eigen moment iets kleins zien. Het keteltje stoomt als je een tik krijgt, de verenmantel laat veertjes los als je zweeft. Zo zie je wat het doet, ook bij een ander. Alleen beeld: aan de kracht verandert hier niets.
const R = Math.random, sin = Math.sin, PI = Math.PI;
/// Wanneer laat een stuk iets zien? Namen van wat er in het spel gebeurt; 'zweeft', 'vol' en 'stil' zijn toestanden die hieronder per beeld bekeken worden.
export const MOMENT = { reis: 'genees', mos: 'rust', veer: 'zweeft', lappen: 'weef', vonk: 'rol', zeil: 'dubbel', inkt: 'au', blad: 'rol', pet: 'vol', punt: 'spreuk', zwam: 'stoot', ketel: 'au', ster: 'glim', steek: 'raak', vouw: 'weef', wandel: 'sprong', krom: 'raak', klok: 'raak', glas: 'spreuk', hamer: 'raak', anker: 'raak', pen: 'zwaai' };
export function maakKleedbeeld({ V, helden }) {
  let klok = 0; const rust = new Map(), /* niet vaker dan nodig: een effect mag nooit een vlek worden */ mag = (h, id, t) => { const k = id + (h.sp?.id ?? h.x), q = rust.get(h) || rust.set(h, {}).get(h); void k; if ((q[id] || -9) > klok - t) return false; q[id] = klok; return true; };
  const kop = (h) => [h.x + (helden.get(h)?.zij || 0), h.y + (h.om < 0 ? -1.75 : 1.75), h.om < 0 ? -1 : 1];
  const pluim = (x, y, o, n, k, s = .34) => { for (let i = 0; i < n; i++) V.een(x + (R() - .5) * .25, y + R() * .15, k[i % k.length], s * (.8 + R() * .5), .55 + R() * .4, (R() - .5) * 1.2, o * (1.2 + R() * 1.6), { vorm: 3, plus: false, groei: 1.7, a: .75 }); }, strooi = (x, y, n, k, s, v, o = {}) => V.bots(x, y, k, n, v, s, .8, { vorm: 4, plus: false, draai: 5, zw: 5, rem: 1.5, ...o });
  const DOE = {
    ketel: (h) => { const [x, y, o] = kop(h), r = h.kijk || 1; /* stoom uit de tuit, en het deksel klappert */ for (let i = 0; i < 7; i++) V.een(x + r * (.34 + i * .05), y + o * .12, i % 3 ? '#eef4ff' : '#cfe0f4', .26 + i * .035, .5 + R() * .3, r * (2.4 + R() * 1.6), o * (1 + R() * 1.4), { vorm: 3, plus: false, groei: 1.9, a: .85 }); pluim(x, y + o * .3, o, 3, ['#ffffff', '#dfe8f8'], .24); },
    punt: (h, m, K) => { const [x, y, o] = kop(h); for (let i = 0; i < 6; i++) V.een(x - (h.kijk || 1) * .12, y + o * .55, K || (i % 2 ? '#ffe27a' : '#c58bff'), .2, .6 + R() * .3, (R() - .5) * 2, o * (1.4 + R() * 1.6), { vorm: 1, zw: 3 }); },
    zwam: (h) => { const [x, y] = kop(h); strooi(x, y, 9, ['#ffd8b0', '#ff8a6a', '#fff2dc'], .2, 3.4, { zw: 1.2, draai: 2 }); },
    ster: (h) => { const [x, y, o] = kop(h), a = klok * 7; for (let i = 0; i < 2; i++) V.een(x + .42 * sin(a + i * PI), y + o * .1, '#ffe88a', .17, .35, 0, o * .7, { vorm: 1 }); },
    steek: (h) => { for (const [v, q] of helden) if (v !== h && !v.neer && Math.hypot(v.x - h.x, v.y - h.y) < 4) { const [x, y, o] = kop(v); V.een(x + (q.zij ? 0 : 0), y + o * .25, '#ffd24a', .24, .5, 0, o * 1.1, { vorm: 1 }); } const [x, y, o] = kop(h); V.een(x, y + o * .3, '#ffd24a', .28, .5, 0, o * 1.1, { vorm: 1 }); },
    vouw: (h) => { const [x, y, o] = kop(h); for (let i = 0; i < 3; i++) V.een(x, y + o * .2, ['#ffffff', '#fff0c8', '#dfe8ff'][i], .36, 1.1, (i - 1) * 2.6, o * (1.6 + R()), { vorm: 4, plus: false, draai: 1.5 + R() }); },
    pet: (h) => { const [x, y, o] = kop(h); V.een(x + (h.kijk || 1) * .2, y + o * .02, '#ffc04a', .22, .4, 0, o * .5, { vorm: 1 }); },
    reis: (h) => { for (let i = 0; i < 2; i++) V.een(h.x + (R() - .5) * .5, h.y + .6, '#ff9ab8', .2, .8, 0, 1.1, {}); },
    mos: (h) => strooi(h.x, h.y + .7, 2, ['#8ae06a', '#c8f09a'], .17, 1.1, { zw: -.6 }),
    veer: (h) => V.een(h.x - (h.kijk || 1) * .35, h.y + .9, R() < .5 ? '#ffffff' : '#bfe4ff', .24, 1.2, -(h.kijk || 1) * .6, -.5, { vorm: 4, plus: false, draai: 3, zw: .6 }),
    lappen: (h) => strooi(h.x, h.y + .9, 7, ['#ff5a7a', '#ffc83a', '#4ad0a0', '#4aa8ff'], .19, 4),
    vonk: (h) => { for (let i = 0; i < 6; i++) V.een(h.x - (h.kijk || 1) * i * .12, h.y + .2 + R() * .5, i % 2 ? '#ff8a3a' : '#ffd24a', .2, .5, -(h.kijk || 1) * R() * 2, 1 + R() * 2, { vorm: 1, zw: 4 }); },
    zeil: (h) => { for (let i = 0; i < 5; i++) V.een(h.x + (i - 2) * .2, h.y + .1, '#f4f8ff', .3, .4, (i - 2) * .8, -2.4, { vorm: 3, plus: false, groei: 1.5, a: .7 }); },
    inkt: (h) => strooi(h.x, h.y + .9, 8, ['#2a2050', '#4a3a90', '#6a5ad0'], .2, 4.5, { vorm: 3, zw: 12, draai: 0 }),
    blad: (h) => strooi(h.x, h.y + .6, 5, ['#fff6dc', '#ffe8c0', '#ffffff'], .26, 3),
    wandel: (h) => strooi(h.x, h.y + .1, 2, ['#9ad86a', '#e0c060'], .17, 1.6),
    krom: (h, m) => V.een(m.x, m.y, '#fff0c0', .3, .22, 0, 0, { vorm: 1 }),
    klok: (h, m) => { for (const r of [-1, 1]) V.een(m.x + r * .25, m.y + .2, '#ffe08a', .17, .4, r * 1.6, .8, { vorm: 1 }); },
    glas: (h) => { const K = ['#ff8ab0', '#ffe27a', '#8affc0', '#8ad0ff', '#c8a0ff']; for (let i = 0; i < 5; i++) V.een(h.x + (h.kijk || 1) * .6, h.y + 1, K[i], .2, .45, (h.kijk || 1) * 2.4, (i - 2) * 1.1, { vorm: 1 }); },
    hamer: (h, m) => V.bots(m.x, m.y, ['#ffb04a', '#ffe08a'], 6, 6, .17, .4, { vorm: 1, zw: 16 }),
    anker: (h, m) => { for (let i = 0; i < 3; i++) V.een(m.x, m.y - .2, '#bfe8ff', .18, .5, (i - 1) * 1.4, 1.8, { zw: 9 }); },
    pen: (h) => V.een(h.x + (h.kijk || 1) * .9, h.y + .9, '#4a3aa0', .2, .5, (h.kijk || 1) * 1.2, .6, { vorm: 3, plus: false, zw: 8 }),
  }, WACHT = { ster: .12, mos: .5, steek: .5, wandel: .3, krom: .2, klok: .25, hamer: .25, anker: .3, pen: .15, punt: .3, glas: .3, reis: .4 };
  const draagt = (h) => ['hoed', 'mantel', 'staf'].map((p) => h.kleren?.[p]?.id).filter((id) => DOE[id]), laat = (h, moment, m) => { if (!h || h.slaapt) return 0; let n = 0; for (const id of draagt(h)) if (MOMENT[id] === moment && mag(h, id, WACHT[id] || .2)) { DOE[id](h, m); n++; } return n; };
  const wie = (m) => m.h || [...helden.keys()].reduce((b, h) => { const d = Math.hypot(h.x - m.x, h.y - m.y); return d < (b?.d ?? 2.5) ? { h, d } : b; }, null)?.h;
  return { DOE, laat, /// Er gebeurt iets in het spel.
    meld(m) { if (['genees', 'rust', 'weef', 'rol', 'luchtrol', 'dubbel', 'au', 'spreuk', 'stoot', 'glim', 'raak', 'zwaai', 'sprong'].includes(m.s)) laat(wie(m), m.s === 'luchtrol' ? 'rol' : m.s, m); },
    /// Elk beeld: zweven, en een lamp die vol is.
    stap(dt) { klok += dt; for (const h of helden.keys()) { if (h.glijT > 0) { if (R() < dt * 9) laat(h, 'zweeft', h); } if (h.lamp >= 100 && R() < dt * 2.2) laat(h, 'vol', h); } },
    weg(h) { rust.delete(h); } }; }
