// Het kasteelfeest op familieniveau 10: alle bewoners komen naar de grote hal, dansen, en zeggen iets aardigs. Daarna kun je Mos altijd om nog een feest vragen.
const MIDDEN = { x: 0, y: 0, z: 9 }, DUUR = 100;
const TOOST = {
  mos: ['Driehonderd jaar… en dit is de luidste avond. En de beste.', 'Three hundred years… and this is the loudest evening. And the best.'],
  pruim: ['Er is taart, er is soep, er is taartsoep! Niemand gaat met honger naar bed!', 'There is cake, there is soup, there is cake soup! Nobody goes to bed hungry!'],
  sprokkel: ['Ik heb de confettimachine zelf gebouwd! Ga er niet te dicht bij staan!', 'I built the confetti machine myself! Don’t stand too close to it!'],
  krul: ['Ik ben drie dagen geleden vertrokken om op tijd te zijn.', 'I set out three days ago to be on time.'],
  pekel: ['Op een vloer die niet beweegt danst een kapitein het best!', 'A captain dances best on a floor that stays put!'],
  fladder: ['Ik had de uitnodigingen moeten rondbrengen! Ze liggen nog in mijn tas!', 'I was supposed to deliver the invitations! They’re still in my bag!'],
  tint: ['Ik ben vanavond zeven kleuren tegelijk. Graag gedaan.', 'I am seven colours at once tonight. You’re welcome.'],
  kluit: ['Dit bal krijgt van mij een adellijke titel!', 'I hereby grant this ball a noble title!'],
  gloor: ['Kijk… vannacht is er geen ster overgeslagen.', 'Look… not one star was left out tonight.'],
  rits: ['IK MAG OPBLIJVEN! IK MAG OPBLIJVEN!', 'I GET TO STAY UP! I GET TO STAY UP!'],
  kei: ['Is dit wat er buiten de steen was? Al die tijd?', 'Is this what was outside the stone? All that time?'],
};
const KLEUR = ['#ffc53d', '#ff5a8c', '#5ac8ff', '#7fe06a', '#ffffff', '#b07cff'];
export function maakFeest(leven, K, D) {
  const { veld, geluid, tril, spat } = K, st = D.st, B = leven.B, bewaar = () => veld.krijg('hout', 0); let f = null, vraagT = 0;
  const inHal = (p) => Math.abs(p.x) < 27 && p.z > -8 && p.z < 25 && p.y < 3, gasten = () => B.L.filter((n) => n.aan);
  const begin = () => { const L = gasten(); f = { t: 0, L, zegT: 5, wie: L.map((n) => n.id).sort(() => Math.random() - .5), c: 0, muts: {} }; L.forEach((n, i) => { const a = i / L.length * Math.PI * 2, r = 5.6 + (i % 2) * 1.7, p = B.weg.plek({ x: MIDDEN.x + Math.sin(a) * r, y: 0, z: MIDDEN.z + Math.cos(a) * r }, n.q.r, n.q.h, 6) || MIDDEN; n.slaapt = n.zitNu = false; n.samen = null; n.vast = f; n.magLopen = true; if (inHal({ ...n.p, y: n.y })) B.ga(n, p, null, 1.5); else B.zet(n, p, Math.atan2(MIDDEN.x - p.x, MIDDEN.z - p.z)); n.dansT = Math.random() * 2; }); D.banier(['Kasteelfeest!', 'Castle party!'], ['Iedereen is er. Dansen!', 'Everyone is here. Dance!'], null, 4.5, 'gewonnen'); };
  const einde = (net) => { for (const n of f.L) if (n.vast === f) { n.vast = null; n.magLopen = false; n.t = 1.5 + Math.random() * 9; } f = null; if (!net) return; if (st.feest !== 2) { st.feest = 2; D.banier(['Dit is nu jullie kasteel', 'This castle is yours now'], ['Zin in nog een feest? Vraag het aan Mos', 'Fancy another party? Ask Moss'], null, 6, 'perfect'); } bewaar(); };
  const stap = (dt, wie) => { vraagT -= dt; if (!st.feest && D.niveau() >= 9) { st.feest = 1; bewaar(); } if (!f && st.feest === 1 && !D.stilVerhaal && wie.some((s) => inHal(s.b.p) && !leven.gesprek(s) && !s.glijd)) begin(); if (!f) return; f.t += dt; if (f.t > DUUR || !wie.length || (f.t > 20 && !wie.some((s) => inHal(s.b.p)))) { einde(f.t > DUUR || f.t > 20); return; }
    for (const n of f.L) { if (n.pad || n.gesprek) continue; n.kijk = Math.atan2(MIDDEN.x - n.p.x, MIDDEN.z - n.p.z) + Math.sin(f.t * 1.4 + n.dansT * 3) * .5; if ((n.dansT -= dt) < 0) { n.dansT = 2.8 + Math.random() * 1.6; n.A.speel(Math.random() < .78 ? 'dans' : 'juich'); } }
    if ((f.c -= dt) < 0) { f.c = .55; const a = Math.random() * 6.28, r = Math.random() * 9; spat(MIDDEN.x + Math.sin(a) * r, 4.6, MIDDEN.z + Math.cos(a) * r, KLEUR, 9, 1.8, .7); } if ((f.zegT -= dt) < 0) { f.zegT = 7.2; const id = f.wie.shift(); if (id) { f.wie.push(id); const n = B.wie[id]; if (n && !n.gesprek && TOOST[id]) B.zeg(n, TOOST[id], 2); } }
    for (const s of wie) if (s.A.doe === 'dans' && s.A.doeT > .5 && s.A.doeT < .6 && inHal(s.b.p)) { spat(s.b.p.x, s.b.p.y + 2, s.b.p.z, KLEUR, 12, 1.2, 1.3); tril(s); } };
  // Later nog eens? Mos vindt het altijd een goed idee, maar vraagt het niet elke keer.
  D.haken.praat.push((s, n) => { if (n.id !== 'mos' || st.feest !== 2 || f || vraagT > 0) return null; vraagT = 150; return { regels: [{ z: ['Zullen we… nog eens dansen? Met z’n allen?', 'Shall we… dance again? All of us?'], keuze: [{ z: ['Ja, feest!', 'Yes, party!'], doe: () => { st.feest = 1; bewaar(); return [{ z: ['Goed. Ik doe de zware pas. Voorzichtig.', 'Good. I shall do the heavy step. Carefully.'], beweeg: 'juich' }]; } }, { z: ['Straks', 'Later'], doe: () => [{ z: ['Ik sta hier nog wel… even.', 'I shall be standing here… for a while.'] }] }] }] }; });
  D.haken.stap.push(stap); const oud = leven.D.verhaalRegel, volg = leven.D.volg; leven.D.verhaalRegel = () => oud?.() || (st.feest === 1 && !f ? [['Feest! Kom naar de grote hal', 'Party! Come to the great hall'], ''] : null); leven.D.volg = () => volg?.() || (st.feest === 1 && !f ? { ...MIDDEN } : null);
  return { get bezig() { return !!f; }, get t() { return f?.t || 0; }, versnel(s) { if (f) f.t += s; } };
}
