// Wie speelt waarmee? Op een telefoon staan de woorden op de knop zelf; met alleen een controller of een toetsenbord zegt "Houd Werk vast" niets. Hier staan de namen per toestel, de regels voor het menu op Start of Esc, en het kiezen met de stick of de pijltjes. Zonder beeld, dus te toetsen in node.
export const soort = (s) => { const id = String(s?.id ?? ''); return id.startsWith('pad') ? 'pad' : id === 'toets' ? 'toets' : 'tel'; };
const WOORD = { pak: ['Pak', 'Grab'], werk: ['Werk', 'Work'], gooi: ['Gooi', 'Throw'], ren: ['Ren', 'Run'], roep: ['Roep', 'Call'] };
const NAAM = { pad: { pak: ['X', 'X'], werk: ['Y', 'Y'], gooi: ['A', 'A'], ren: ['RB', 'RB'], roep: ['LB', 'LB'] }, toets: { pak: ['E', 'E'], werk: ['J', 'J'], gooi: ['spatie', 'space'], ren: ['K', 'K'], roep: ['Q', 'Q'] } };
/// Welke toestellen doen er mee, telefoon eerst.
export const soorten = (S) => { const z = new Set([...S].map(soort)); return ['tel', 'pad', 'toets'].filter((k) => z.has(k)); };
/// Iedereen zonder telefoon? Dan mogen de woorden van de telefoon weg.
export const zonder = (S) => { const z = soorten(S); return z.length > 0 && !z.includes('tel'); };
/// De naam van een knop voor deze spelers: "Werk", "J", "Y / J" of "Werk (Y)".
export const knop = (S, k) => { const z = soorten(S), rest = z.filter((n) => n !== 'tel'); return [0, 1].map((i) => { const r = rest.map((n) => NAAM[n][k][i]).join(' / '); return z.length && !z.includes('tel') ? r : WOORD[k][i] + (r ? ` (${r})` : ''); }); };
/// Het strookje onderin het keuzescherm: per toestel zonder telefoon één regel met de knoppen.
export const strook = (S, menu) => soorten(S).filter((n) => n !== 'tel').map((n) => (menu ? [[n === 'pad' ? ['stick', 'stick'] : ['A D', 'A D'], ['keuken', 'kitchen']], [n === 'pad' ? ['stick op en neer', 'stick up and down'] : ['W S', 'W S'], ['niveau', 'level']], [NAAM[n].pak, ['koken', 'cook']]] : [[NAAM[n].pak, ['pakken', 'grab']], [NAAM[n].werk, ['vasthouden: werken', 'hold: work']], [NAAM[n].gooi, ['gooien', 'throw']], [NAAM[n].ren, ['rennen', 'run']], [NAAM[n].roep, ['roepen', 'call']]]));
/// De regels voor het menu op Start of Esc (js/spelmenu.js). Alleen wat nu echt kan, en elke regel stuurt hetzelfde bericht als de telefoon.
export function menuRegels({ fase, kies, KEUKENS, open, eersteVan, LAND, stand, STAND, keus, les }) {
  const R = [], r = (nl, en, doe) => R.push({ naam: [nl, en], doe }), nr = (i) => i - eersteVan(KEUKENS[i].land) + 1, heet = (i) => KEUKENS[i].naam.map((n) => `${nr(i)}. ${n}`);
  if (fase === 'menu') {
    r('Beginnen met koken', 'Start cooking', { doe: 'begin' });
    for (const [d, nl, en] of [[1, 'Volgende', 'Next'], [-1, 'Vorige', 'Back']]) if (KEUKENS[kies + d] && open(kies + d)) { const h = heet(kies + d); r(`${nl}: ${h[0]}`, `${en}: ${h[1]}`, { keuken: kies + d }); }
    const ander = LAND.filter((l) => l.id !== KEUKENS[kies].land && open(eersteVan(l.id))); for (const l of ander) r(`Naar ${l.naam[0]}`, `Go to ${l.naam[1]}`, { land: l.id });
    const v = (stand + 1) % STAND.length; r(`Niveau: ${STAND[stand][0]}, maak ${STAND[v][0]}`, `Level: ${STAND[stand][1]}, make it ${STAND[v][1]}`, { stand: v });
  } else if (fase === 'uitslag') {
    if (keus && Object.values(keus).includes('volgende')) r('Volgende keuken', 'Next kitchen', { doe: 'volgende' });
    r('Nog een keer', 'Play again', { doe: 'nogeens' }); r('Een keuken kiezen', 'Choose a kitchen', { doe: 'stop' });
  } else { if (les) r('De uitleg overslaan', 'Skip the lesson', { doe: 'les' }); r('Opnieuw beginnen', 'Start over', { doe: 'nogeens' }); r('Stoppen en een keuken kiezen', 'Stop and choose a kitchen', { doe: 'stop' }); }
  return R;
}
/// Kiezen zonder telefoon: één stap per tik, en wie vasthoudt loopt rustig door. Geeft { x, y } of null; M onthoudt per speler de vorige richting.
export function richting(I, M, t) {
  const D = I.druk, a = Math.abs(I.x), b = Math.abs(I.y); let x = a > .5 && a > b * 1.4 ? Math.sign(I.x) : 0, y = b > .5 && b > a * 1.4 ? Math.sign(I.y) : 0;
  if (D.has('rechts')) x = 1; else if (D.has('links')) x = -1; else if (D.has('omhoog')) y = -1; else if (D.has('omlaag')) y = 1; if (x) y = 0;
  const nu = x + ',' + y, was = M.nav; M.nav = nu; if (!x && !y) return null; if (nu === was && t < M.navT) return null; M.navT = t + (nu === was ? .28 : .5); return { x, y };
}
export const KNOPSTIJL = `.bihud .strook{position:absolute;left:50%;bottom:6.4%;translate:-50% 0;z-index:3;display:grid;gap:5px;justify-items:center;max-width:72%}.bihud .strook[hidden]{display:none}.bihud .strook p{margin:0;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:4px 16px;padding:6px 18px;border-radius:99px;background:#2a1424e0;color:#fff4dc;text-shadow:none;font:800 clamp(14px,2.5vh,26px)/1.2 Nunito,sans-serif}.bihud .strook span{display:inline-flex;align-items:center;gap:.45em;white-space:nowrap}.bihud .strook b,.bihud .uits .tk{display:inline-block;min-width:1.1em;padding:.08em .5em;border-radius:.45em;background:#fff4dc;color:#3a1a24;font-weight:900;text-align:center;box-shadow:0 3px 0 #b99a78}.bihud .uits .tk{margin-right:.5em}`;
