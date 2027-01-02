// Het menu in een apart spel voor wie geen telefoon heeft: Start op een controller, Esc op het toetsenbord. Werkt in elk spel hetzelfde en staat in je eigen beeld.
// Altijd: verder spelen en terug naar het kasteel. Een spel zet er zijn eigen regels tussen met menu(s) -> [{ naam: [nl, en], doe: bericht, aan?: true|false }]; kiezen stuurt precies het bericht dat de knop op de telefoon stuurt.
import { t as tx } from './taal.js';
export const DICHT = ['Verder spelen', 'Keep playing'], THUIS = ['Terug naar het kasteel', 'Back to the castle'];
/// Alleen de regels, zodat het zonder beeld te toetsen is.
export const regels = (G, s) => [{ naam: DICHT }, ...(G?.menu?.(s) || []), { naam: THUIS, weg: 1 }];
export function maakSpelmenu({ vak, geluid, doc = globalThis.document }) {
  const M = new Map(), pad = (s) => String(s.id).startsWith('pad'), heeft = (s) => pad(s) || s.id === 'toets';
  const teken = (s, m) => { m.el.replaceChildren(); const k = doc.createElement('h3'); k.textContent = s.naam; m.el.append(k); m.L.forEach((q, i) => { const e = doc.createElement('div'); e.className = i === m.i ? 'aan' : ''; e.textContent = tx(...q.naam); if (q.aan !== undefined) { const b = doc.createElement('i'); b.textContent = q.aan ? tx('aan', 'on') : tx('uit', 'off'); b.className = q.aan ? 'ja' : 'nee'; e.append(b); } m.el.append(e); }); const p = doc.createElement('p'); p.textContent = pad(s) ? tx('Stick of pijltjes · A kiest · B terug', 'Stick or D-pad · A chooses · B back') : tx('W en S · spatie kiest · Esc terug', 'W and S · space chooses · Esc back'); m.el.append(p); };
  // Het bordje "Start: menu". Het hangt in het beeld waar je nu in zit: gaan twee beelden samen, dan verhuist het mee en noemt één bordje ieders knop.
  const hang = (s, m) => { const v = vak(s); if (m.tipT <= 0 || !v) { m.tip?.remove(); m.tip = null; return; } const er = [...M.values()].find((q) => q !== m && q.tip?.parentNode === v);
    if (er) { m.tip?.remove(); m.tip = null; if (!er.tip.dataset.k.split(' / ').includes(m.knop)) { er.tip.dataset.k += ' / ' + m.knop; er.tip.textContent = er.tip.dataset.k + ': menu'; } er.tipT = Math.max(er.tipT, m.tipT); return; }
    if (!m.tip) { m.tip = doc.createElement('div'); m.tip.className = 'speltip spelhud'; m.tip.dataset.k = m.knop; m.tip.textContent = m.knop + ': menu'; } if (m.tip.parentNode !== v) v.append(m.tip); };
  const plaats = () => { const per = new Map(); for (const m of M.values()) if (m.el?.parentNode) per.set(m.el.parentNode, [...(per.get(m.el.parentNode) || []), m.el]); for (const E of per.values()) E.forEach((e, i) => { e.style.left = (i + .5) / E.length * 100 + '%'; }); };
  const dicht = (s) => { const m = M.get(s); if (!m?.el) return; m.el.remove(); m.el = null; m.los = .5; s.pauze = s.inMenu = false; s.I.druk.clear(); plaats(); };
  return { M, dicht,
    /// Weg uit het spel of uit het kasteel: niets laten hangen.
    weg(s) { const m = M.get(s); if (!m) return; dicht(s); m.tip?.remove(); M.delete(s); },
    /// Per stap, voordat het spel zelf de knoppen leest. true = het menu heeft de knoppen, het spel laat deze speler met rust.
    lees(s, dt, G, thuis) {
      if (!heeft(s) || !G) return false; let m = M.get(s); const D = s.I.druk;
      if (!m) M.set(s, m = { i: 0, tipT: 7, knop: pad(s) ? 'Start' : 'Esc' });
      if (m.tipT > 0) { m.tipT -= dt; hang(s, m); }
      if (!m.el) { /* pas weer spelen als de knop waarmee je koos los is, anders spring je meteen */ if (m.los > 0) { m.los -= dt; if (!D.has('menu')) { if (!Object.values(s.I.houd || {}).some(Boolean)) m.los = 0; D.clear(); return true; } } if (!D.has('menu')) return false; D.clear(); m.tip?.remove(); m.tip = null; m.L = regels(G, s); m.i = 0; m.wacht = 0; m.vorig = 0; m.el = doc.createElement('div'); /* spelhud: anders verbergt spel.css hem in een apart spel */ m.el.className = 'spelmenu spelhud'; m.el.style.setProperty('--k', s.kleur); vak(s)?.append(m.el); s.pauze = s.inMenu = true; teken(s, m); plaats(); geluid('klik'); return true; }
      const v = vak(s); if (v && m.el.parentNode !== v) { v.append(m.el); plaats(); }
      const y = Math.abs(s.I.y) > .5 ? Math.sign(s.I.y) : 0; m.wacht = y ? m.wacht - dt : 0; let d = (D.has('omlaag') ? 1 : 0) - (D.has('omhoog') ? 1 : 0); if (y && m.wacht <= 0) { d = y; m.wacht = m.vorig === y ? .16 : .34; } m.vorig = y;
      if (d) { m.i = (m.i + d + m.L.length) % m.L.length; teken(s, m); geluid('klik'); }
      if (D.has('menu') || D.has('buk')) { dicht(s); geluid('klik'); } else if (D.has('spring') || D.has('gebruik')) { const q = m.L[m.i]; geluid('klik'); dicht(s); if (q.weg) { this.weg(s); thuis(); } else if (q.doe) G.op(s, { t: 'spel', ...q.doe }); }
      D.clear(); return true; } };
}
