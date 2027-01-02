// Na de dienst krijgt elke kok een eigen prijs, om wat hij of zij het meest deed. Alleen rekenen, dus zonder scherm te toetsen.
/// [wat er geteld is, hoe vaak een gewone kok dat in één dienst doet, naam, waarom]
export const PRIJS = [
  ['gehakt', 8, ['Hakkampioen', 'Chop champion'], ['gesneden', 'chopped']], ['schoon', 4, ['Bubbelbaas', 'Bubble boss'], ['afgewassen', 'washed up']], ['goed', 5, ['Sterober', 'Star waiter'], ['geserveerd', 'served']], ['voer', 2.5, ['Drakenvriend', 'Dragon friend'], ['de draak gevoerd', 'fed the dragon']], ['geblust', .8, ['Brandweerheld', 'Fire hero'], ['geblust', 'put out a fire']], ['gooi', 4, ['Vliegende kok', 'Flying chef'], ['gegooid', 'thrown']], ['vang', 1.8, ['Gouden handjes', 'Golden hands'], ['gevangen', 'caught']], ['verjaagd', .8, ['Meeuwenschrik', 'Gull scarer'], ['meeuw verjaagd', 'shooed a gull']],
  ['roep', 5, ['Luidste kok', 'Loudest cook'], ['geroepen', 'called']], ['val', .8, ['Duikkampioen', 'Diving champion'], ['van de draak gegleden', 'slid off the dragon']], ['kist', 12, ['Voorraadbaas', 'Supply boss'], ['iets gehaald', 'fetched something']], ['bij', 12, ['Meesterkok', 'Master chef'], ['iets samengevoegd', 'put together']], ['bots', 16, ['Botsauto', 'Bumper car'], ['gebotst', 'bumped']], ['wortelweg', 2, ['Wortelhakker', 'Root ripper'], ['wortels gehakt', 'chopped roots']], ['lamp', 2, ['Lichtbrenger', 'Light bringer'], ['een lamp gebracht', 'brought a lamp']], ['ren', 14, ['Wervelwind', 'Whirlwind'], ['gerend', 'dashed']],
];
export const TROOST = [[['Beste gezelschap', 'Best company'], ['altijd gezellig', 'always good fun']], [['Rustpunt', 'Cool head'], ['bleef kalm', 'kept calm']], [['Voorproever', 'Taste tester'], ['keurde alles goed', 'approved it all']], [['Mascotte', 'Lucky charm'], ['bracht geluk', 'brought luck']], [['Sfeermaker', 'Mood maker'], ['lachte het hardst', 'laughed loudest']], [['Snuffelaar', 'Super sniffer'], ['rook het eten', 'smelled dinner']], [['Dromer', 'Dreamer'], ['dacht aan taart', 'thought of cake']], [['Nieuwsgierig', 'Curious one'], ['keek overal', 'looked around']]].map(([naam, waarom]) => ({ naam, waarom }));
/// Wat je bij je prijs omhoog houdt (een model, of iets te eten) en welk gebaar je maakt.
export const TOON = { gehakt: ['pr_mes', 'juich'], schoon: ['pr_spons', 'zwaai'], goed: ['gerecht', 'zwaai'], voer: ['kool', 'held'], geblust: ['pr_emmer', 'held'], gooi: ['tomaat', 'juich'], vang: ['pan', 'held'], verjaagd: ['meeuw', 'held'], roep: ['pr_toeter', 'zwaai'], val: ['pr_band', 'zwaai'], kist: ['sla', 'juich'], bij: ['pot', 'juich'], bots: ['deeg', 'juich'], wortelweg: ['pr_mes', 'held'], lamp: ['lamp', 'held'], ren: ['pr_beker', 'juich'], troost: ['pr_beker', 'zwaai'] };
/// Iedereen een andere prijs: telkens de kok die ergens het verst boven gewoon uitkomt.
export function verdeel(koks) {
  const K = koks.flatMap((P) => PRIJS.map((q) => ({ P, q, n: P.tel?.[q[0]] || 0 })).filter((r) => r.n > 0)).sort((a, b) => b.n / b.q[1] - a.n / a.q[1]), uit = new Map(), op = new Set();
  for (const r of K) if (!uit.has(r.P) && !op.has(r.q)) { uit.set(r.P, { naam: r.q[2], waarom: r.q[3].map((w) => `${r.n}× ${w}`), n: r.n, wat: r.q[0] }); op.add(r.q); }
  let n = 0; return koks.map((P) => ({ P, ...(uit.get(P) || { ...TROOST[n++ % TROOST.length], n: 0, wat: 'troost' }) })); /* ook wie niets telde krijgt iets van zichzelf */
}
/// Welke knop doet wat op de scorekaart: de grote (3) en Werk (1).
export const keuze = (st, volgende) => st && volgende ? { 3: 'volgende', 1: 'opnieuw' } : { 3: 'opnieuw', 1: 'keukens' };
export const KNOP = { volgende: ['Volgende', 'Next'], opnieuw: ['Nog eens', 'Again'], keukens: ['Keukens', 'Kitchens'] }, KNOPLANG = { volgende: ['Volgende keuken', 'Next kitchen'], opnieuw: ['Nog een keer', 'Play again'], keukens: ['Andere keuken', 'Other kitchens'] };
/// '1 bord', '2 borden'.
export const aantal = (n, een, meer) => `${n} ${n === 1 ? een : meer}`;
