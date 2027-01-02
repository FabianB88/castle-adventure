// Schaduwscherf: scherven van de gebroken ster. Je zet ze bij de smid in je spullen. Wat een scherf doet, hangt af van waar je hem zet: wapen, lijf (helm en harnas) of klein (handschoenen, laarzen, amulet).
// Drie gelijke worden één grotere; een stralende scherf geeft er een hele kracht bij (zie TREKKEN in js/gewelfbuit.js). Alleen de lijst en het rekenwerk; wat er in het spel gebeurt staat in js/schaduwscherfdoe.js.
export const SCHERF = {
  gloed: { n: ['Gloedscherf', 'Ember Shard'], k: '#ff7a3a', st: ['kracht', 'leven', 'kracht'], trek: ['vonk', 'egel', 'olie'] },
  rijp: { n: ['Rijpscherf', 'Frost Shard'], k: '#86d8ff', st: ['koel', 'koel', 'koel'], trek: ['kou', 'spiegel', 'tel'] },
  donder: { n: ['Donderscherf', 'Thunder Shard'], k: '#ffe04a', st: ['crit', 'crit', 'snel'], trek: ['schok', 'beul', 'dubbel'] },
  roos: { n: ['Rozenscherf', 'Rose Shard'], k: '#ff5a8c', st: ['leven', 'leven', 'leven'], trek: ['dorst', 'drank', 'taai'] },
  maan: { n: ['Maanscherf', 'Moon Shard'], k: '#c4a6ff', st: ['spreuk', 'spreuk', 'spreuk'], trek: ['echo', 'ster', 'echo'] },
  mos: { n: ['Mosscherf', 'Moss Shard'], k: '#8fd05a', st: ['pantser', 'pantser', 'pantser'], trek: ['storm', 'vuurvast', 'magneet'] },
};
export const MAAT = [['Kleine', 'Small'], ['Heldere', 'Clear'], ['Stralende', 'Radiant']], SOORTEN = Object.keys(SCHERF);
const DEEL = { wapen: 0, hoed: 1, gewaad: 1, hand: 2, laars: 2, amulet: 2 }, PER = { kracht: 6, leven: 14, crit: 4, snel: 4, koel: 6, spreuk: 8, pantser: 7 }, KEER = [.5, .95, 1.6];
/// 'gloed2' -> { soort: 'gloed', maat: 1 }; onbekend -> null, zodat een oude held nooit vastloopt.
export const leesScherf = (c) => { const m = /^([a-z]+)([123])$/.exec(String(c)); return m && SCHERF[m[1]] ? { soort: m[1], maat: m[2] - 1 } : null; };
export const naamScherf = (c) => { const q = leesScherf(c); return MAAT[q.maat].map((a, i) => `${a} ${SCHERF[q.soort].n[i]}`); }, kleurScherf = (c) => SCHERF[leesScherf(c).soort].k;
/// Wat een scherf op deze plek geeft: [eigenschap, hoeveel, kracht of null].
export const geeft = (c, plek) => { const q = leesScherf(c), S = SCHERF[q.soort], d = DEEL[plek], k = S.st[d]; return [k, Math.max(1, Math.round(PER[k] * KEER[q.maat])), q.maat === 2 ? S.trek[d] : null]; };
/// Hoeveel plekken een ding heeft. Volgt uit zijn eigen nummer, dus ook spullen van vroeger hebben ze, en het verandert nooit.
const cijfer = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995) >>> 0; return ((h ^ h >>> 15) >>> 0) % 1000 / 1000; };
export const gaten = (q) => !q || q.r < 1 || String(q.id).startsWith('begin-') ? 0 : q.erf || q.stel ? 1 : q.r === 1 ? (cijfer(q.id) < .4 ? 1 : 0) : q.r === 2 ? 1 : q.r === 3 ? (cijfer(q.id) < .45 ? 2 : 1) : 2;
export const gezet = (q) => (Array.isArray(q?.in) ? q.in : []).filter(leesScherf).slice(0, gaten(q));
/// Het ding met zijn scherven meegeteld; zonder scherven gewoon het ding zelf.
export const vol = (q) => { const L = q?.in?.length ? gezet(q) : null; if (!L?.length) return q; const st = { ...q.st }, trek = [...q.trek]; for (const c of L) { const [k, n, t] = geeft(c, q.plek); st[k] = (st[k] || 0) + n; if (t && !trek.includes(t)) trek.push(t); } return { ...q, st, trek }; };
/// Welke scherf er valt: hoe verder je bent, hoe groter. r = toeval.
export const welke = (niveau, r = Math.random, beter = 0) => { const g = r() - beter; return SOORTEN[Math.floor(r() * SOORTEN.length)] + (niveau >= 16 && g < .06 ? 3 : niveau >= 7 && g < .3 ? 2 : 1); };
/// Een scherf als plaatje: een geslepen splinter in zijn eigen kleur, groter en met een krans als hij stralend is.
export const beeldScherf = (c) => { const q = leesScherf(c), k = SCHERF[q.soort].k, s = [.72, .88, 1][q.maat], straal = q.maat === 2 ? `<g stroke="${k}" stroke-width="3" stroke-linecap="round" opacity=".85">${[0, 45, 90, 135, 180, 225, 270, 315].map((h) => `<path d="M50 9V2" transform="rotate(${h} 50 50)"/>`).join('')}</g>` : ''; return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${straal}<g transform="translate(50 50) scale(${s}) translate(-50 -50)"><path d="M50 10 72 38 64 80 50 91 33 76 28 40Z" fill="${k}" stroke="#2a1a0e" stroke-width="4" stroke-linejoin="round"/><path d="M50 10 72 38 52 46Z" fill="#fff" opacity=".55"/><path d="M50 10 28 40 52 46Z" fill="#fff" opacity=".28"/><path d="M52 46 64 80 50 91Z" fill="#000" opacity=".2"/><path d="M28 40 52 46 50 91 33 76Z" fill="#000" opacity=".08"/></g></svg>`); };
