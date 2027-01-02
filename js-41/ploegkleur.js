// Jouw kleur op je hele figuur: mantel, hoed en das. Voor spellen waarin iedereen door elkaar loopt, zodat je jezelf in één oogopslag vindt. Je vacht, staart en kleren uit de kleedkamer blijven van jou; terug() geeft je eigen kleuren weer terug.
import { PALET } from './uiterlijk-palet.js'; import { TINT } from './uiterlijk.js';
export const meng = (h, n, a) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - a) + parseInt(n.slice(i, i + 2), 16) * a).toString(16).padStart(2, '0')).join('');
/// Welke kleur welk deel krijgt. De nummers zijn de plaatsen in DELEN van js/uiterlijk.js.
export const delen = (k) => ({ mantel: [2, k], voering: [3, meng(k, '#1a1020', .4)], das: [4, meng(k, '#ffffff', .72)], hoed: [5, meng(k, '#1a1020', .1)], band: [6, meng(k, '#ffffff', .82)] });
export function zetKleur(T, A, wie, k) {
  const D = delen(k), p = PALET[wie], lin = (h) => new T.Color(h); for (const [, h] of Object.values(D)) TINT[h] = h; /* een kleur onder zijn eigen naam komt niet in de keuzelijst van de kleedkamer */
  if (!A.verfM) { A.uiterlijk?.(Object.fromEntries(Object.entries(D).map(([n, [, h]]) => [n, h]))); A.leenkleur = true; return; }
  const s = { uniforms: {}, vertexShader: '', fragmentShader: '' }; A.verfM.onBeforeCompile(s); const U = s.uniforms; if (!U?.uVerf) return; for (const [n, [i, h]] of Object.entries(D)) if (p?.[n]) { const a = lin(h), b = lin(p[n]); U.uVerf.value[i].set(a.r - b.r, a.g - b.g, a.b - b.b); } if (U.uPat) U.uPat.value.y = 0; A.leenkleur = true;
}
export const terug = (W, A, naam, wie) => { if (!A?.leenkleur) return; A.leenkleur = false; if (W.uiterlijk) W.uiterlijk(A, naam, wie); else A.uiterlijk?.(null); };
