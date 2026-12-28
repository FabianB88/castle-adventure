// Beeld: hoe vol, licht en sterk de kleuren zijn. Knop op de laptop, met schuiven; de keuze blijft bewaard.
import { bewaar, klem } from './basis.js';
export const STAND = { zacht: [.92, 1, 1], vol: [1.22, 1.01, 1.05], knal: [1.45, 1.02, 1.12] };
const REGELS = [['Volle kleuren', 'Colour fullness', .5, 1.8], ['Licht', 'Brightness', .7, 1.35], ['Contrast', 'Contrast', .8, 1.3]];
export function maakBeeld(doek, knop, tx, geluid = () => {}) {
  let q = bewaar.pak('beeld'), el = null; if (!Array.isArray(q) || q.length !== 3 || q.some((v) => !Number.isFinite(v))) q = [...STAND.vol];
  const zet = () => { const [k, l, c] = q; doek.style.filter = q.every((v) => Math.abs(v - 1) < .005) ? '' : `saturate(${k}) brightness(${l}) contrast(${c})`; };
  const kies = (n) => { q = n.map((v, i) => klem(v, REGELS[i][2], REGELS[i][3])); bewaar.leg('beeld', q); zet(); el?.querySelectorAll('input').forEach((e, i) => { e.value = q[i]; }); };
  const dicht = () => { el?.remove(); el = null; };
  const open = () => { el = document.createElement('div'); el.id = 'beeldmenu'; const h = document.createElement('h3'); h.textContent = tx('Kleuren', 'Colours'); const x = document.createElement('button'); x.className = 'sluit'; x.textContent = '✕'; x.setAttribute('aria-label', tx('Sluiten', 'Close')); x.onclick = dicht; el.append(h, x);
    REGELS.forEach(([nl, en, min, max], i) => { const l = document.createElement('label'), s = document.createElement('span'), r = document.createElement('input'); s.textContent = tx(nl, en); Object.assign(r, { type: 'range', min, max, step: .01, value: q[i] }); r.oninput = () => { const n = [...q]; n[i] = +r.value; kies(n); }; r.onkeydown = (e) => e.stopPropagation(); l.append(s, r); el.append(l); });
    const rij = document.createElement('div'); for (const [k, nl, en] of [['zacht', 'Zacht', 'Soft'], ['vol', 'Vol', 'Full'], ['knal', 'Knallend', 'Popping']]) { const b = document.createElement('button'); b.dataset.k = k; b.textContent = tx(nl, en); b.onclick = () => { kies(STAND[k]); geluid('klik'); b.blur(); }; rij.append(b); } el.append(rij); document.body.append(el); };
  knop.onclick = () => { knop.blur(); geluid('klik'); if (el) dicht(); else open(); }; knop.title = tx('Kleuren', 'Colours'); zet(); return { kies, stand: () => [...q] };
}
