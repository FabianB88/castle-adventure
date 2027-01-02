// De sokkel in de trofeeënkamer van het kasteel: één ster voor een hele wereld, twee voor drie werelden, drie voor alles wat er in drie werelden verstopt zit.
import { LEVELS } from './levels.js'; import { REIS } from './kaart.js'; import { REIS2 } from './kaart2.js'; import { REIS3 } from './kaart3.js'; import { REIS4 } from './kaart4.js'; import { REIS5 } from './kaart5.js'; import { REIS6 } from './kaart6.js'; import { REIS7 } from './kaart7.js'; import { NOOT } from './noten.js'; import { OPEN4, OPEN5, OPEN6, OPEN7 } from './open.js';
const WERELDEN = [REIS, REIS2, REIS3, ...(OPEN4 ? [REIS4] : []), ...(OPEN5 ? [REIS5] : []), ...(OPEN6 ? [REIS6] : []), ...(OPEN7 ? [REIS7] : [])].map((L) => L.map((q) => q.id));
const heel = (S, L) => L.every((id) => S[id]?.af), heeft = (id, n) => LEVELS[id].dingen.some((d) => d.n === n);
/// Alles gevonden in een wereld: elk zangklokje, elke geheime uitgang en elke gouden noot.
const allesVan = (S, L) => L.every((id) => { const q = S[id] || {}, klokken = LEVELS[id].dingen.filter((d) => d.n === 'klok').map((d) => d.k); return klokken.every((k) => q.klok?.[k]) && (!heeft(id, 'maan') || q.geheim) && (!NOOT[id] || q.noot); });
export const sterren = (S) => { const af = WERELDEN.filter((L) => heel(S, L)).length, vol = WERELDEN.filter((L) => heel(S, L) && allesVan(S, L)).length; return vol >= 3 ? 3 : af >= 3 ? 2 : af >= 1 ? 1 : 0; };
/// Meldt het voor iedereen die erbij was. Minder dan je al had verandert daar niets, dus dit mag elke keer.
export const meldTrofee = (H, S, spelers) => { const n = sterren(S); if (n) for (const s of spelers) H.trofee?.(s, 'zweef', n); return n; };
