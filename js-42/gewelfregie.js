// Gewelfregie: houdt het voor iedere speler apart spannend. Wie al een tijd met veel leven vecht krijgt hardere klappen, wie net lag of bijna omvalt juist zachtere.
// Zo valt er op Avontuur per keer een of twee keer iemand om, of je nu twaalf bent of zestig, en speelt een ongelijke groep toch samen.
import { klem } from './basis.js';
/// Per moeilijkheid: begin en hoogste druk, hoe snel die groeit per seconde vechten, wat er na omvallen van over is, en hoeveel van je leven één klap hoogstens kost.
export const DRUK = [{ begin: .7, top: 1.0, groei: .002, na: .6, klap: .3 }, { begin: 1.5, top: 5.5, groei: .032, na: .3, klap: .45 }, { begin: 1.6, top: 5.2, groei: .032, na: .32, klap: .5 }, { begin: 1.7, top: 4.8, groei: .03, na: .32, klap: .6 }];
/// In de Schaduwmark telt wat je draagt en leert: daar loopt de druk nauwelijks op, zodat een gewone wacht licht slaat, een heer zwaar, en een beter harnas echt scheelt.
/// In de Schaduwmark slaat een gewone groep iets harder dan zijn getallen; een heer slaat van zichzelf al hard genoeg. Gemeten op 1 januari: zonder dit viel een slordige speler in het eerste gebied maar 8 van de 120 keer.
const GROEP = (van) => ((van?.sterk || 1) < 1 ? 1.1 : 1.25); /* rond het kamp leer je het vak, dieper het land in telt elke fout */
export const DRUKLAND = [{ begin: .75, top: .9, groei: .002, na: .7, klap: .34 }, { begin: 1.05, top: 1.35, groei: .0025, na: .75, klap: .45 }, { begin: 1.15, top: 1.5, groei: .003, na: .75, klap: .5 }, { begin: 1.25, top: 1.7, groei: .0035, na: .75, klap: .6 }];
export function maakRegie(G) {
  const D = () => (G.land ? DRUKLAND : DRUK)[G.graadNr];
  return {
    stap(dt) { const d = D(), heer = G.land && G.vijanden.some((e) => !e.weg && e.q?.groot && e.q.eigen && !e.slaapt); /* tegen een heer telt alleen wat hij doet: een lang gevecht maakt zijn klappen niet stiekem zwaarder */ for (const P of G.spelers) { if (!P.mee || P.neer || P.bel) continue; P.druk ??= d.begin; if (P.zacht > 0) P.zacht -= dt; P.vechtT = (P.vechtT || 0) - dt; if (P.vechtT > 0) { const h = P.hp / P.max; if (h > .5 && !heer) P.druk += dt * d.groei * (h > .8 ? 1.6 : 1); else if (h < .3) P.druk -= dt * P.druk * .09; } P.druk = klem(P.druk, d.begin * .45, d.top); } },
    /// Er staat een wakkere vijand bij deze speler in de buurt.
    vecht(P) { P.vechtT = 1.2; },
    /// Hoe hard komt een klap aan? Vuur op de grond telt per tel en krijgt dus geen grens per klap.
    klap(P, d, vuur, baas, van) { const q = (P.druk ?? D().begin) * (G.land && !(van?.q?.groot && van.q.eigen) ? GROEP(van) : 1), k = d * (baas ? q ** .5 * [1, .78, .8, .55][G.graadNr] : q) * (G.entree || 1) ** [.8, .8, .65, .5][G.graadNr] * (P.zacht > 0 ? [.5, .5, .6, .75][G.graadNr] : 1); /* een baas slaat van zichzelf al hard genoeg; wie sterker binnenkomt krijgt hardere klappen terug, anders wordt een tweede bezoek een wandeling; wat je onderweg vindt telt niet mee */ return vuur ? k : Math.min(k, P.max * D().klap); },
    neer(P) { P.druk = (P.druk ?? 1) * D().na; P.zacht = 18; /* wie net lag krijgt even lucht, zodat één keer vallen er geen tien worden */ },
  };
}
