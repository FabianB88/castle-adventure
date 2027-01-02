// De loper in de garderobe, alleen de regels: een thema, even tijd om je te verkleden, om de beurt lopen en een jury van drie mopperende spiegels. Geen three.js, dus de toets draait zonder browser.
// Elke spiegel let op iets anders, en zegt dat ook: Glim op het thema, Mopper op de kleuren, Bravoer op lef en op hoe je loopt. Zo leer je waarom je een cijfer krijgt.
const { max, min, round, floor, abs, hypot } = Math;
const w = (t) => new Set(t.split(' '));
export const THEMA = [
  { id: 'zee', naam: ['Diep in zee', 'Deep sea'], tip: ['Alles wat nat mag worden', 'Anything that may get wet'], past: w('piraat ooglap snorkel flippers zwemband surfplank schelpkroon schelpketting papierboot kokoshelm rietrok schepnet'), tint: 'blauw' },
  { id: 'winter', naam: ['Min twintig', 'Twenty below'], tip: ['Warm, warmer, warmst', 'Warm, warmer, warmest'], past: w('muts sjaal trui schaatsen skibril poolstaf ijskroon laars boa jas sloffen'), tint: 'wit' },
  { id: 'taart', naam: ['Om op te eten', 'Good enough to eat'], tip: ['Trek iets lekkers aan', 'Wear something tasty'], past: w('taart friet pannenkoek kaas ananas lolly zuurstok koek ijsje kok aardbei pollepel goudlepel cadeaustrik'), tint: 'roze' },
  { id: 'held', naam: ['Red het koninkrijk', 'Save the kingdom'], tip: ['Helden slapen niet in sloffen', 'Heroes don’t wear slippers'], past: w('cape ridderhelm schild houtzwaard viking masker medaille kampioen kroon laars staf'), tint: 'rood' },
  { id: 'feest', naam: ['Het langste feest', 'The longest party'], tip: ['Hoe meer glitter, hoe beter', 'The more glitter, the better'], past: w('feest hoed strik boa tutu ballon ballonnen sterbril hartbril lampjes lampion microfoon kraag cadeaustrik regenboog'), tint: 'geel' },
  { id: 'bos', naam: ['Woont in een boom', 'Lives in a tree'], tip: ['Liefst met een takje erin', 'Preferably with a twig in it'], past: w('vogelnest bijenkorf gewei eikelhoed paddenhoed bladercape bloemen roos boeket slakhuis mandkat bloempot'), tint: 'groen' },
  { id: 'ruimte', naam: ['Niet van deze planeet', 'Not from this planet'], tip: ['Kom je in vrede?', 'Do you come in peace?'], past: w('ufo antenne raket sterrenkring aureool pixelbril koptelefoon sterbril opwinder lampjes karton lampion'), tint: 'paars' },
  { id: 'rock', naam: ['Heel hard geluid', 'Very loud noise'], tip: ['Oordoppen voor de jury', 'Earplugs for the jury'], past: w('hanenkam gitaar microfoon zonbril koptelefoon trompet bandana cowboylaars stekels kuif matje dreads rolschaats'), tint: 'zwart' },
  { id: 'deftig', naam: ['Op de thee bij de koning', 'Tea with the king'], tip: ['Pink omhoog', 'Little finger up'], past: w('hoed monocle strik kraag snor kroon amulet ketting waaier paraplu knot kasteelhoed bel'), tint: 'paars' },
  { id: 'slaap', naam: ['Net wakker', 'Just woke up'], tip: ['Doe geen moeite', 'Make no effort'], past: w('slaapmuts sloffen teddy krulspelden beurs baard karton langhaar'), tint: 'blauw' },
  { id: 'dier', naam: ['Meer dier dan jij', 'More animal than you'], tip: ['Je bent al een dier. Word er twee', 'You are an animal already. Be two'], past: w('oren dino bijenpak bijvleugels drakenvleugel vlinder vleugels schildpad gewei mandkat slakhuis lei'), tint: 'geel' },
  { id: 'reis', naam: ['Koffers gepakt', 'Bags packed'], tip: ['Waar ga je heen?', 'Where are you off to?'], past: w('rugzak camera vergroot strohoed cowboy poncho regenlaars filmbril zonbril gympen sleutel surfplank paraplu vlag'), tint: 'oranje' },
];
/// Kleurfamilie van een kleur: waar Mopper op let.
export const familie = (hex) => { if (!hex || !/^#[0-9a-f]{6}$/i.test(hex)) return null; const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), M = max(r, g, b), m = min(r, g, b), d = M - m, l = (M + m) / 2; if (l > .9) return 'wit'; if (l < .22) return 'zwart'; if (d < .09) return 'grijs'; const h = 60 * (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4); return h < 16 || h >= 345 ? l > .68 ? 'roze' : 'rood' : h < 42 ? 'oranje' : h < 68 ? 'geel' : h < 170 ? 'groen' : h < 245 ? 'blauw' : h < 290 ? 'paars' : 'roze'; };
const KRING = ['rood', 'oranje', 'geel', 'groen', 'blauw', 'paars', 'roze'], stil = (f) => f === 'wit' || f === 'zwart' || f === 'grijs', cijfer = (v) => max(1, min(10, round(v)));
/// Drie cijfers en waarom. stuks = [{ id, plek, kleur: hex of null, patroon: 0.. }], gang = { pose: 0..3, sprong, val, dans }, keer = hoe vaak je precies dit al liet zien.
export function keur(T, stuks, { gang = {}, eigen = 0, keer = 0 } = {}) {
  const raak = stuks.filter((q) => T.past.has(q.id)).length, F = stuks.map((q) => familie(q.kleur)).filter(Boolean), kleurig = F.filter((f) => !stil(f)), inThema = F.filter((f) => f === T.tint).length;
  const glim = cijfer(stuks.length ? 2 + raak * 2.1 + min(2, inThema) : 1), anders = new Set(kleurig), buren = [...anders].every((a) => [...anders].some((b) => { const d = abs(KRING.indexOf(a) - KRING.indexOf(b)); return a !== b && (d === 1 || d === KRING.length - 1); }));
  /* kleuren: één of twee families is sterk, buren van elkaar ook, zes door elkaar is een ongeluk; niets geverfd is netjes maar saai */ const mopper = cijfer(!stuks.length ? 1 : !F.length ? 4 : 5 + min(3, F.length) + (anders.size <= 1 ? 1.5 : anders.size === 2 ? 2 : anders.size >= 5 ? -4 : buren ? 1 : anders.size >= 4 ? -2.5 : -.5));
  const pat = stuks.filter((q) => q.patroon).length, bravoer = cijfer(1 + min(3, stuks.length * .55) + min(2, pat) + min(1, eigen * .5) + min(3, gang.pose || 0) + (gang.dans ? 1 : 0) + (gang.sprong ? .5 : 0) - (gang.val ? 1 : 0) - min(3, keer * 1.5));
  return { c: [glim, mopper, bravoer], som: glim + mopper + bravoer, waarom: [!stuks.length ? 0 : raak >= 3 ? 3 : raak ? 2 : 1, !stuks.length ? 0 : !F.length ? 1 : mopper >= 8 ? 3 : mopper >= 5 ? 2 : 4, keer ? 4 : bravoer >= 8 ? 3 : bravoer >= 5 ? 2 : (gang.pose || 0) ? 1 : 0] };
}
/// Wat ze zeggen. Per spiegel: hoe je het deed (waarom hierboven).
export const PRAAT = [
  [['Ik zie alleen jou. Dat is niet genoeg.', 'I only see you. That is not enough.'], ['Mooi. Maar wat heeft het met het thema te maken?', 'Lovely. But what does it have to do with the theme?'], ['Ja, ik zie waar je heen wilt.', 'Yes, I see where you are going.'], ['Dít is het thema. Hang hem in een museum.', 'THIS is the theme. Put it in a museum.']],
  [['Kleur? Waar?', 'Colour? Where?'], ['Alles zoals het uit de winkel kwam. Gaap.', 'All just as the shop sold it. Yawn.'], ['Het vloekt niet. Dat is al wat.', 'It doesn’t clash. That is something.'], ['Hm. Goed. Zeg tegen niemand dat ik dat zei.', 'Hm. Good. Tell nobody I said so.'], ['Mijn glas barst. Kies twee kleuren. Twéé.', 'My glass is cracking. Pick two colours. TWO.']],
  [['Je liep. Meer was het niet.', 'You walked. That was about it.'], ['Die pose redde je.', 'That pose saved you.'], ['Lef! Meer!', 'Nerve! More!'], ['JA! NOG EEN KEER! Oh nee, mag niet.', 'YES! AGAIN! Oh no, not allowed.'], ['Dit had je vorige keer ook aan.', 'You wore this last time.']],
];
/// Wat het oplevert: alleen wat beter is dan je beste keer bij dit thema, dus nog een keer hetzelfde geeft niets.
export const loon = (som, beste = 0) => { const m = (s) => s >= 27 ? 30 : s >= 23 ? 20 : s >= 18 ? 12 : s >= 12 ? 6 : 2; return max(0, m(som) - (beste ? m(beste) : 0)); };
export const ROZET = [[27, 'goud'], [23, 'zilver'], [18, 'brons']], rozet = (som) => ROZET.find(([n]) => som >= n)?.[1] || null;
export const TIJD = { kleed: 75, kleedKort: 4, op: 16, pose: 4.5, cijfer: 6.5, slot: 7 };
/// De show. spelers geven alleen { id, b: { p } } en wat ze aanhebben via keurVan(s); plek = { begin, eind, straal } op de loper.
export function maakShow({ rnd = Math.random, meld = () => {}, keurVan, plek }) {
  const S = { fase: 'rust', t: 0, thema: null, mee: [], beurt: -1, uit: [], vorig: null, gang: null };
  const wie = () => S.mee[S.beurt], los = (L) => { S.mee = S.mee.filter((s, i) => { if (L.includes(s)) return true; if (i <= S.beurt) { if (i === S.beurt && S.fase !== 'rust') S.wegT = 1; S.beurt--; } meld('weg', { s }); return false; }); };
  const volgende = () => { S.beurt++; if (S.beurt >= S.mee.length) { S.beurt = -1; if (!S.uit.length) { Object.assign(S, { fase: 'rust', t: 0, mee: [] }); meld('klaar', { uit: [] }); return; } S.fase = 'slot'; S.t = TIJD.slot; S.uit.sort((a, b) => b.K.som - a.K.som); meld('slot', { uit: S.uit }); return; } S.fase = 'op'; S.t = TIJD.op; S.gang = { pose: 0, sprong: 0, val: 0, dans: 0, eind: false, klok: 0, vorigePose: -9, grond: true }; meld('op', { s: wie() }); };
  const jury = () => { const s = wie(), K = keur(S.thema, ...keurVan(s, S.gang)); S.uit.push({ s, K }); S.fase = 'cijfer'; S.t = TIJD.cijfer; S.K = K; meld('cijfer', { s, K }); };
  return Object.assign(S, {
    wie, /// Meedoen: de eerste begint de show, de rest stapt in zolang er nog verkleed wordt.
    doe(s) { if (S.fase === 'rust') { const K = THEMA.filter((q) => q !== S.vorig); S.thema = S.vorig = K[floor(rnd() * K.length)]; Object.assign(S, { fase: 'kleed', t: TIJD.kleed, mee: [s], uit: [], beurt: -1, K: null }); meld('begin', { s, thema: S.thema }); return true; } if (S.fase === 'kleed') { if (!S.mee.includes(s)) { S.mee.push(s); S.klaar?.delete(s); meld('mee', { s }); return true; } (S.klaar ??= new Set()).add(s); if (S.mee.every((q) => S.klaar.has(q))) S.t = min(S.t, TIJD.kleedKort); meld('klaarmaken', { s }); return true; } return false; },
    /// Een pose op de loper: telt als je even wacht tussen twee, en aan het eind het meest.
    pose(s, soort) { if (S.fase !== 'op' || wie() !== s) return false; const g = S.gang; if (soort === 'dans') g.dans = 1; if (g.klok - g.vorigePose < 1.1) return true; g.vorigePose = g.klok; g.pose = min(3, g.pose + (g.eind ? 1.5 : 1)); meld('pose', { s, n: g.pose }); return true; },
    stap(dt, L) { if (S.fase === 'rust') return; S.wegT = 0; los(L); if (!S.mee.length) { Object.assign(S, { fase: 'rust', t: 0, beurt: -1 }); S.klaar?.clear(); meld('klaar', { uit: [] }); return; } S.t -= dt;
      if (S.fase === 'kleed') { if (S.t <= 0) { S.klaar?.clear(); volgende(); } return; }
      if (S.wegT && (S.fase === 'op' || S.fase === 'cijfer')) { volgende(); return; }
      if (S.fase === 'op') { const s = wie(), p = s.b.p, g = S.gang; g.klok += dt; if (!g.eind && hypot(p.x - plek.eind.x, p.z - plek.eind.z) < plek.straal) { g.eind = true; S.t = min(S.t, TIJD.pose); meld('eind', { s }); } if (s.b.grond === false && g.grond && s.b.v?.y > 2) g.sprong = 1; g.grond = s.b.grond !== false; if (g.opLoper && p.y < plek.y - .2) { g.opLoper = false; g.val++; meld('val', { s }); } else if (p.y > plek.y - .1 && plek.op(p)) g.opLoper = true; /* even poseren aan het eind, of de tijd is om */ if (S.t <= 0) jury(); return; }
      if (S.t > 0) return; if (S.fase === 'cijfer') volgende(); else { const uit = S.uit; Object.assign(S, { fase: 'rust', t: 0, mee: [], uit: [], beurt: -1, K: null }); meld('klaar', { uit }); } },
  });
}
