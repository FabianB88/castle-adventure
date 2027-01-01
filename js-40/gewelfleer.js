// Gewelfleer: een nieuwe speler begint met de stick, de klap en één spreuk. De andere knoppen komen er één voor één bij, op het moment dat je ze voor het eerst nodig hebt.
// Wat je geleerd hebt blijft bij je held bewaard.
export const LEER = ['rol', 'spring', 's1', 's2', 's3', 'ster', 'drank', 'tas'];
export const WOORD = { aanval: ['Slaan', 'Hit'], rol: ['Duiken', 'Dodge'], spring: ['Sprong', 'Jump'], s0: ['Vuur', 'Fire'], s1: ['IJs', 'Ice'], s2: ['Wind', 'Wind'], s3: ['Bliksem', 'Bolt'], ster: ['Ster', 'Star'], drank: ['Drankje', 'Potion'], tas: ['Tas', 'Bag'] };
export const UITLEG = { rol: ['Duik weg voor een klap. Sta stil voor je schild.', 'Dive away from a hit. Stand still for your shield.'], spring: ['Spring op iets hogers of over een gat.', 'Jump onto something higher or over a gap.'], s1: ['Bevries ze even.', 'Freeze them for a moment.'], s2: ['Blaas ze van je af, ook over de rand!', 'Blow them away, even over the edge!'], s3: ['Springt van de een op de ander.', 'Leaps from one to the next.'], ster: ['Je ster is vol: laat hem los!', 'Your star is full: let it loose!'], drank: ['Drink en je hebt weer kracht.', 'Drink to get your strength back.'], tas: ['Er zit iets nieuws in je tas.', 'There is something new in your bag.'] };
export const masker = (P) => LEER.reduce((a, k, i) => a | (P.leer.has(k) ? 1 << i : 0), 0);
/// Hoe vaak je een knop gebruikt moet hebben voor de volgende spreuk erbij komt, en hoeveel seconden vechten er hooguit overheen gaan als je hem nooit aanraakt.
export const OEFEN = 5, GEDULD = 75;
const KETEN = [['s1', 's0'], ['s2', 's1'], ['s3', 's2']];
export function leerNieuw(G, dt) { const vecht = G.vijanden.filter((e) => !e.weg && !e.vriend && !e.baas), druk = vecht.length > 0 || !!G.brok.actief;
  for (const P of G.spelers) { if (!P.mee) continue; const K = P.keer ||= { aanval: 0, s0: 0, s1: 0, s2: 0, s3: 0 }, oud = P.koelOud ||= [0, 0, 0, 0]; /* tellen wat echt lukt: een spreuk die afgaat, een klap die begint */ for (let i = 0; i < 4; i++) { if (P.koel[i] > oud[i] + .05) K['s' + i]++; oud[i] = P.koel[i]; } if (P.kl && P.kl !== P.klOud) K.aanval++; P.klOud = P.kl;
    if (P.leer.size === LEER.length) continue; P.leerT -= dt; if (druk && !P.neer) P.oefenT = (P.oefenT || 0) + dt; const p = P.b.p, nu = (k, rust = 6) => { if (P.leer.has(k)) return false; P.leer.add(k); P.leerT = rust; P.oefenT = 0; P.gestuurd = null; (P.leerLog ||= []).push({ k, t: G.tel.tijd, zaal: P.zaal?.nr, keer: { ...K } }); G.zegBij?.(P, [`Nieuwe knop: ${WOORD[k][0]}`, `New button: ${WOORD[k][1]}`]); return true; };
    /* wat haast heeft mag altijd meteen */
    if (P.hp < P.max * .6 && P.drank > 0 && P.leerT < 4.5 && nu('drank')) continue; if (P.ster >= 100 && nu('ster')) continue;
    if (!P.leer.has('rol') && (P.hp < P.max || vecht.some((e) => e.staat === 'dreig' && Math.hypot(e.p.x - p.x, e.p.z - p.z) < 4)) && nu('rol', 5)) continue;
    if (!P.leer.has('spring')) { const v = Math.hypot(P.in.wx, P.in.wz); if (v > .4) { const x = p.x + P.in.wx / v * 1.5, z = p.z + P.in.wz / v * 1.5, h = G.L.hoogte(x, z), op = P.laatY ?? p.y; if (!Number.isFinite(h) || h - op > .45 || op - h > 1.2) { if (G.L.zaalVan(x, z) || (P.zaal?.nr || 0) > 1) { nu('spring', 3); continue; } } } }
    if (P.leerT > 0) continue; if ((P.nieuw.length || P.tas.length) && nu('tas', 3)) continue; if (!druk) continue;
    /* de volgende spreuk pas als je de vorige echt kent; raak je hem nooit aan, dan komt hij na een poos toch */
    for (const [k, voor] of KETEN) { if (P.leer.has(k)) continue; if ((K[voor] >= OEFEN && K.aanval >= OEFEN) || P.oefenT > GEDULD) nu(k, 7); break; } } }
