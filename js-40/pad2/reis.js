// De reis: wat jij en jullie samen al hebben gedaan. Per speler: glimmers, niveau en kralen. Samen: welke tochten open zijn, lantaarns, droomflesjes, spreuken en het spreukenboek.
import { WEEF, WEEFSELS, SPREUK, HAND, inHand } from './spreuken.js'; import { STUK, SOORTEN, TRAP, kost, mist, pakVan } from './uitrusting.js'; const { min, max, floor, round } = Math;
/// Kralen aan je staf. Zes gaatjes; elk niveau kies je er een uit drie. Vier smaken, zodat je echt anders gaat spelen.
export const KRAAL = {
  hart: { k: '#ff7a9a', soort: 'wachter', naam: ['Warm hart', 'Warm Heart'], doet: ['Je hebt 18 leven meer.', 'You have 18 more life.'], max: 3 },
  staf: { k: '#ffb03a', soort: 'jager', naam: ['Zware knop', 'Heavy Knob'], doet: ['Je stokslagen zijn een derde sterker.', 'Your staff strokes are a third stronger.'], max: 1 },
  vaart: { k: '#5ad0ff', soort: 'wever', naam: ['Vlugge vingers', 'Quick Fingers'], doet: ['Spreuken zijn een kwart sneller terug.', 'Spells return a quarter faster.'], max: 2 },
  wijd: { k: '#8ae8ff', soort: 'wever', naam: ['Wijde kring', 'Wide Ring'], doet: ['Je kringen reiken een derde verder.', 'Your rings reach a third further.'], max: 1 },
  wever: { k: '#ff8ae0', soort: 'wever', naam: ['Lange draad', 'Long Thread'], doet: ['Je hebt anderhalf keer zo lang om te weven.', 'You have one and a half times as long to weave.'], max: 1 },
  dubbel: { k: '#c58bff', soort: 'wever', naam: ['Echo', 'Echo'], doet: ['Twee keer dezelfde spreuk is nu ook een weefsel.', 'The same spell twice now also makes a weave.'], max: 1 },
  sprong: { k: '#8ae05a', soort: 'jager', naam: ['Springveer', 'Spring Coil'], doet: ['Je springt nog een keer in de lucht.', 'You jump once more in mid-air.'], max: 1 },
  gloed: { k: '#ffe27a', soort: 'roeper', naam: ['Oliedruppel', 'Drop of Oil'], doet: ['Lont is een derde sneller klaar voor actie.', 'Wick is ready for action a third sooner.'], max: 2 },
  kracht: { k: '#ff6a3a', soort: 'jager', naam: ['Vonkenkraal', 'Spark Bead'], doet: ['Alles wat je doet raakt een tiende harder.', 'Everything you do hits a tenth harder.'], max: 3 },
  splits: { k: '#ff9a4a', soort: 'jager', naam: ['Drieling', 'Triplet'], doet: ['Je vuurpijl vliegt in drieën.', 'Your fire bolt flies in three.'], max: 1 },
  meer: { k: '#d8b0ff', soort: 'roeper', naam: ['Volle hand', 'Full Hand'], doet: ['Meer sterren in je regen, en peperzaad stuitert vaker.', 'More stars in your rain, and pepper seeds bounce more often.'], max: 1 },
  trek: { k: '#6fc84a', soort: 'roeper', naam: ['Sterke wortels', 'Strong Roots'], doet: ['Wortels trekken alles naar je toe.', 'Roots pull everything towards you.'], max: 1 },
  dauw: { k: '#a8ffb0', soort: 'wachter', naam: ['Dauwdruppel', 'Dewdrop'], doet: ['Elke droom die in slaap valt geeft je 2 leven.', 'Every dream that falls asleep gives you 2 life.'], max: 2 },
};
export const nodig = (n) => round(55 + n * 32 + n * n * 3), TOP = 20;
export function maakReis(bewaar, wereld) {
  const D = bewaar.pak('toverpad', null) || { v: 1, open: ['staart'], lantaarn: {}, fles: {}, lint: {}, spreuken: ['vuurpijl'], boek: {}, verhaal: 0, pit: 1, wie: {} }; for (const [k, v] of Object.entries({ open: ['staart'], lantaarn: {}, fles: {}, lint: {}, spreuken: ['vuurpijl'], boek: {}, wie: {} })) D[k] ||= v; for (const [baas, eerste] of [['kruin', 'kolenklauw'], ['haard', 'kerkhof']]) if (D.lantaarn[baas]?.[0] && !D.open.includes(eerste)) D.open.push(eerste); const leg = () => bewaar.leg('toverpad', D);
  const van = (s) => { const q = D.wie[s.id] ||= { glim: 0, niveau: 1, kralen: {}, keus: 0, bod: null }; if (!q.kast) { q.kast = {}; q.aan = {}; q.draad ||= 0; for (const [k, S] of Object.entries(STUK)) if (S.begin) { q.kast[k] = 1; q.aan[S.soort] = k; } } return q; }, rnd = (n) => floor(Math.random() * n);
  const mij = { D, leg, van,
    /// Wat een held mee het pad op neemt.
    held(s) { const q = van(s), K = q.kralen, P = pakVan(q.aan, q.kast); /* de scheepsfluit van Kapitein Rijp */ if (D.fluit) P.lamp = (P.lamp || 1) * 1.25; return { naam: s.naam, pak: P, leven: 60 + 4 * (q.niveau - 1) + 18 * (K.hart || 0) + P.leven, kracht: (1 + .03 * (q.niveau - 1)) * (1 + .1 * (K.kracht || 0)), spreuken: [...mij.hand(s)], kent: D.spreuken, kralen: { staf: !!K.staf, wijd: !!K.wijd, wever: !!K.wever, dubbel: !!K.dubbel, gloed: K.gloed || 0, dauw: K.dauw || 0, splits: !!K.splits, meer: !!K.meer, trek: !!K.trek }, boek: D.boek, snelkoel: .75 ** (K.vaart || 0) * P.koel, dubbel: (K.sprong ? 1 : 0) + (D.mantel ? 1 : 0), ketel: D.ketel ? 1 : 0 }; },
    /// De Slapende Reus in de trofeeënkamer van het kasteel: 1 ster voor de eerste reus wakker, 2 voor drie, 3 voor alle vijf.
    trofee: () => { const n = mij.vondst().reuzen.length; return n >= 5 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0; },
    /// Bij Mothilde: hoeveel flesjes er samen zijn, en welke reuzen wakker zijn. Daar hangen de patronen aan.
    vondst: () => ({ flessen: Object.values(D.fles).reduce((n, L) => n + L.length, 0), reuzen: ['kruin', 'haard', 'rijp'].filter((k) => D.lantaarn[k]?.[0]) }),
    /// Wat je aanhebt, met de trap erbij: zo tekent het beeld het.
    kleren(s) { const q = van(s); return Object.fromEntries(SOORTEN.map((k) => [k, { id: q.aan[k], trap: min(TRAP, max(1, q.kast[q.aan[k]] || 1)) }])); },
    draag(s, id) { const q = van(s), S = STUK[id]; if (!S || !q.kast[id] || q.aan[S.soort] === id) return false; q.aan[S.soort] = id; leg(); return true; },
    /// Laat Mothilde iets maken, of een trap mooier. Je trekt het meteen aan. Geeft 'nieuw', 'beter', 'arm' of null.
    maak(s, id) { const q = van(s), S = STUK[id]; if (!S) return null; const trap = q.kast[id] || 0, p = kost(id, trap); if (p === null || !trap && mist(id, mij.vondst())) return null; if (q.draad < p) return 'arm'; q.draad -= p; q.kast[id] = trap + 1; q.aan[S.soort] = id; leg(); return trap ? 'beter' : 'nieuw'; },
    draad(s, n) { const q = van(s), k = round(n * pakVan(q.aan, q.kast).glim); q.draad += k; return k; },
    /// De vier spreuken onder je duim. Tot vier heb je alles; daarna kies je zelf op je telefoon.
    hand(s) { const q = van(s); q.hand = (q.hand || []).filter((k) => D.spreuken.includes(k)); for (const k of D.spreuken) if (q.hand.length < HAND && !q.hand.includes(k)) q.hand.push(k); return q.hand; },
    pak(s, k) { const q = van(s); if (!D.spreuken.includes(k)) return false; mij.hand(s); if (q.hand.includes(k)) return false; const i = q.hand.findIndex((h) => SPREUK[h].el === SPREUK[k].el); q.hand[i < 0 ? 0 : i] = k; leg(); return true; },
    /// Glimmers erbij. Geeft terug hoeveel niveaus je steeg.
    krijg(s, n) { const q = van(s), was = q.niveau; q.glim += n; while (q.niveau < TOP && q.glim >= nodig(q.niveau)) { q.glim -= nodig(q.niveau); q.niveau++; q.keus++; } mij.bod(s); return q.niveau - was; },
    /// Drie kralen om uit te kiezen, zo veel mogelijk van verschillende smaak.
    bod(s) { const q = van(s); if (!q.keus) { q.bod = null; return null; } if (q.bod) return q.bod; const L = Object.keys(KRAAL).filter((k) => (q.kralen[k] || 0) < KRAAL[k].max), B = []; while (B.length < 3 && L.length) { let i = rnd(L.length); if (B.some((k) => KRAAL[k].soort === KRAAL[L[i]].soort)) i = max(0, L.findIndex((k) => !B.some((b) => KRAAL[b].soort === KRAAL[k].soort))); B.push(L.splice(min(i, L.length - 1), 1)[0]); } if (!B.length) { q.keus = 0; return null; } return q.bod = B; },
    kies(s, k) { const q = van(s); if (!q.bod?.includes(k)) return false; q.kralen[k] = (q.kralen[k] || 0) + 1; q.keus--; q.bod = null; mij.bod(s); leg(); return true; },
    leer(k) { if (!D.spreuken.includes(k)) { D.spreuken.push(k); for (const q of Object.values(D.wie)) if (q.hand) inHand(q.hand, k); leg(); } }, /* het boek kent elke vorm apart; kamp.js telt die zelf al, hier wordt bewaard wat nieuw is */ weefde(id, vorm) { const k = vorm ? id + ':' + vorm : id, G = D.gezien ||= {}, nieuw = !G[k]; D.boek[id] = (D.boek[id] || 0) + 1; G[k] = 1; if (nieuw) leg(); return nieuw; }, boek: () => Object.values(WEEF).map((w) => ({ id: w.id, naam: w.naam, k: w.k, n: D.boek[w.id] || 0, L: Object.entries(WEEFSELS[w.id]).map(([v, naam]) => ({ v, naam, n: D.gezien?.[w.id + ':' + v] ? D.boek[w.id + ':' + v] || 1 : 0 })) })),
    /// Een tocht is af: lantaarns erbij, de volgende gaat open.
    klaar(id, { flessen, lint, volgende }) { const F = D.fles[id] ||= []; let nieuw = 0; for (const n of flessen) if (!F.includes(n)) { F.push(n); nieuw++; } const L = D.lantaarn[id] ||= [0, 0, 0], eerst = !L[0], was = [...L]; L[0] = 1; if (F.length >= 3) L[1] = 1; if (lint) L[2] = 1; const mantel = id === 'kruin' && !D.mantel; if (mantel) D.mantel = 1; const ketel = id === 'haard' && !D.ketel; if (ketel) D.ketel = 1; const fluit = id === 'rijp' && !D.fluit; if (fluit) D.fluit = 1; if (volgende && !D.open.includes(volgende)) D.open.push(volgende); leg(); return { eerst, nieuw, lantaarn: [...L], was, cadeau: mantel || ketel || fluit }; },
  }; void wereld; return mij;
}
