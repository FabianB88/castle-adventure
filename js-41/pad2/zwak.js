// Waar een droom niet tegen kan, en waar hij niets om geeft. Een weefsel telt mee met zijn eigen element; stoom, peper en wind zijn voor iedereen gelijk, dus samen weven helpt altijd.
/// Per droom: [zwak voor, sterk tegen, en is dat laatste helemaal niets (1) of de helft].
export const ZWAK = { klis: ['vuur', 'groei'], dofmot: ['ster', 'groei'], dekselkever: ['groei', 'vuur'], zoemer: ['vorst', 'ster'], wiegje: ['ster', 'vorst'],
  kooltje: ['vorst', 'vuur', 1], blaaspad: ['groei', 'vuur'], aambeelder: ['vorst', 'ster'], vonkloper: ['groei', 'vuur'],
  pegelaar: ['vuur', 'vorst', 1], pekelgeest: ['ster', 'groei'], ankeraar: ['groei', 'vorst'], kaapmeeuw: ['ster', 'vorst'],
  vouwling: ['vuur', 'vorst'], vlekker: ['vorst', 'groei'], kaftkaak: ['vuur', 'ster'], stempelaar: ['ster', 'groei'] };
export const MAAL = { zwak: 1.6, sterk: .5 };
/// Hoeveel keer telt dit element bij deze droom? 1 = gewoon, 0 = het doet niets.
export const telt = (s, el) => { const q = ZWAK[s]; return !q || !el ? 1 : q[0] === el ? MAAL.zwak : q[1] === el ? q[2] ? 0 : MAAL.sterk : 1; };
/// Wat Lont zegt als je het voor het eerst merkt.
const EL = { vuur: ['vuur', 'fire'], vorst: ['vorst', 'frost'], groei: ['groei', 'growth'], ster: ['sterren', 'stars'] };
export const KRUISTIP = ['Jullie spreuken botsten in de lucht: een kruisschot! Dat is sterker dan twee losse.', 'Your spells met in the air: a cross shot! That is stronger than two single ones.'];
/// {vuur} en zo worden de naam en het plaatje van de knop op je telefoon (bericht.js, noem).
export const tip = (s, naam) => { const q = ZWAK[s]; if (!q) return null; const [a, b] = q; return q[2] ? [`Een ${naam[0]} eet ${EL[b][0]}! Probeer {${a}}.`, `A ${naam[1]} eats ${EL[b][1]}! Try {${a}}.`] : [`Een ${naam[0]} kan niet tegen {${a}}. Van {${b}} merkt hij weinig.`, `A ${naam[1]} cannot stand {${a}}. It hardly notices {${b}}.`]; };
/// Een regel voor in het dromenboek: de soort, met erachter hoe die spreuken bij jou heten. ken = [[id, { el, naam }], ...]
export const regel = (s, ken = []) => { const q = ZWAK[s]; if (!q) return ['', '']; const G = (w) => w[0].toUpperCase() + w.slice(1), R = (el, i) => { const L = ken.filter(([, d]) => d.el === el).slice(0, 2).map(([, d]) => d.naam[i]); return EL[el][i] + (L.length ? ` (${L.join(', ')})` : ''); }, [a, b] = q; return q[2] ? [`Kan niet tegen ${R(a, 0)}. ${G(EL[b][0])} doet niets.`, `Cannot stand ${R(a, 1)}. ${G(EL[b][1])} does nothing.`] : [`Kan niet tegen ${R(a, 0)}. ${G(EL[b][0])} doet maar de helft.`, `Cannot stand ${R(a, 1)}. ${G(EL[b][1])} only does half.`]; };
