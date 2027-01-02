// Verbinding tussen het grote scherm en de telefoons. Twee lijnen per telefoon: een zekere voor berichten en een snelle voor duim en knoppen.
import { bewaar } from './basis.js';
const VOOR = 'sterrenburcht-avontuur-', LET = 'ABCDEFGHJKLMNPRSTUVWXYZ'; export const nieuweCode = () => Array.from({ length: 4 }, () => LET[Math.floor(Math.random() * LET.length)]).join('');
/// Grote scherm: op(id, bericht) voor berichten, duim(id, lijst) voor de besturing, stand(id, aan).
export function maakHost({ code, op, duim, stand, status }) {
  const lijnen = new Map(), duimen = new Map(), dicht = (c) => { try { c?.close(); } catch { /* al dicht */ } }; let peer, bezig;
  const open = () => { clearTimeout(bezig); try { peer?.destroy(); } catch { /* al weg */ } const ik = peer = new Peer(VOOR + code, { debug: 0 });
    ik.on('open', () => status(true)); ik.on('disconnected', () => { status(false); if (ik === peer) setTimeout(() => { try { ik.reconnect(); } catch { open(); } }, 1500); }); ik.on('error', (e) => { if (ik !== peer) return; if (e.type === 'unavailable-id') { bezig = setTimeout(open, 2500); status(false, 'bezet'); } else if (!/peer-unavailable/.test(e.type)) { status(false); bezig = setTimeout(open, 3000); } });
    /* Een telefoon mag een paar pogingen tegelijk doen. Een lijn telt pas als de telefoon er 'hallo' op zegt: dat doet hij alleen op de lijn die het eerst openging. Tot die tijd blijft de oude lijn gewoon werken. */
    ik.on('connection', (c) => { const id = String(c.metadata?.id || c.peer).slice(0, 40), p = id + ' ' + (c.metadata?.p || ''), snel = c.label === 'duim'; if (snel) duimen.set(p, c);
      c.on('data', (d) => { const L = lijnen.get(id); if (snel) { if (L?.p !== p) return; L.t = performance.now(); if (d?.p) { try { c.send({ p: d.p }); } catch { /* te laat */ } } else duim(id, d); return; }
        if (d?.t === 'hallo' && L?.vast !== c) { lijnen.set(id, { vast: c, p, t: performance.now() }); if (L) { dicht(L.vast); dicht(duimen.get(L.p)); duimen.delete(L.p); } stand(id, true); return op(id, d); }
        if (L?.vast !== c) return; L.t = performance.now(); if (d?.t === 'ping') { try { c.send({ t: 'pong', n: d.n }); } catch { /* te laat */ } } else op(id, d); });
      const weg = () => { if (snel) { if (duimen.get(p) === c) duimen.delete(p); return; } if (lijnen.get(id)?.vast === c) { lijnen.delete(id); stand(id, false); } }; c.on('close', weg); c.on('error', weg); }); };
  open(); addEventListener('beforeunload', () => peer?.destroy()); setInterval(() => { const n = performance.now(); for (const [id, L] of lijnen) if (n - L.t > 9000) { lijnen.delete(id); dicht(L.vast); dicht(duimen.get(L.p)); duimen.delete(L.p); stand(id, false); } }, 2000);
  return { zetCode(c) { code = c; open(); }, stuur(id, d) { try { lijnen.get(id)?.vast?.send(d); } catch { /* valt zo uit de lijst */ } }, aan: (id) => lijnen.has(id), get peer() { return peer; } };
}
/// Telefoon: komt altijd terug, ook na slaapstand of een ververste pagina.
/// Lijkt de lijn dood, dan gooit hij haar niet weg: hij zoekt ernaast een nieuwe, met om de paar tellen een extra poging. Wie het eerst opengaat wint; leeft de oude toch nog, dan blijft die. (31 december: eerst kostte één mislukte poging negen tellen.)
export function maakTelefoon({ code, hallo, op, status }) {
  const id = bewaar.pak('ik') || (() => { const n = 't' + Math.random().toString(36).slice(2, 11) + Date.now().toString(36); bewaar.leg('ik', n); return n; })(), proef = new Set(); let lijn = null, zoekt = null, tik = 0, nr = 0, laatst = 0, vertraging = 0, dood = false;
  const sluit = (q) => { proef.delete(q); try { q.peer.destroy(); } catch { /* al weg */ } }, leeft = () => !!lijn?.v?.open, klaar = () => { clearInterval(zoekt); zoekt = null; for (const q of [...proef]) sluit(q); };
  const gewonnen = (q) => { const oud = lijn; proef.delete(q); lijn = q; laatst = Date.now(); klaar(); try { q.v.send({ t: 'hallo', ...hallo() }); } catch { /* komt terug */ } if (oud) setTimeout(() => sluit(oud), 300); status('aan'); };
  const hoor = (q) => { if (lijn !== q) return false; laatst = Date.now(); if (zoekt) { klaar(); status('aan'); } return true; };
  const poging = () => { if (dood) return; const q = { sinds: Date.now(), peer: new Peer({ debug: 0 }) }, extra = { metadata: { id, p: Date.now().toString(36) + ++nr } }; proef.add(q);
    q.peer.on('open', () => { if (!proef.has(q) || q.v) return; const v = q.v = q.peer.connect(VOOR + code, { label: 'vast', reliable: true, ...extra }), d = q.d = q.peer.connect(VOOR + code, { label: 'duim', reliable: false, serialization: 'json', ...extra });
      v.on('open', () => { if (proef.has(q)) gewonnen(q); else if (lijn !== q) sluit(q); }); v.on('data', (m) => { if (hoor(q) && m?.t !== 'pong') op(m); }); v.on('close', () => { if (lijn === q) { lijn = null; sluit(q); status('weg'); zoek(); } else sluit(q); });
      d.on('data', (m) => { if (hoor(q) && m?.p) { const ms = performance.now() - m.p; vertraging = vertraging ? vertraging * .8 + ms * .2 : ms; } }); });
    q.peer.on('error', (e) => { if (lijn === q && leeft()) return; /* alleen de wegwijzer is weg, de lijn zelf niet */ if (lijn === q) lijn = null; sluit(q); if (e.type === 'peer-unavailable') status('onbekend'); if (!lijn) zoek(); }); };
  const zoek = () => { if (dood || zoekt) return; tik = 0; zoekt = setInterval(() => { tik++; for (const q of [...proef]) if (Date.now() - q.sinds > 12000) sluit(q); if (leeft()) { if (tik === 3) status('zoekt'); try { lijn.v.send({ t: 'ping' }); } catch { /* dan maar niet */ } } if ((tik % 7 === 0 || !proef.size && tik % 3 === 0) && proef.size < 3) poging(); }, 500); if (!leeft()) status('zoekt'); poging(); };
  zoek(); setInterval(() => { if (document.hidden || zoekt) return; if (!leeft()) return zoek(); try { lijn.v.send({ t: 'ping' }); if (lijn.d?.open) lijn.d.send({ p: performance.now() }); } catch { /* valt zo weg */ } if (Date.now() - laatst > 6500) zoek(); }, 1500);
  /* terug van een andere app: de klok van de pagina kan hebben stilgestaan, dus de echte tijd telt. Zoeken kost niets meer, want de oude lijn blijft: na een tel zonder antwoord begint het al */
  const kijkLijn = () => { if (document.hidden || dood) return; if (zoekt) { if (proef.size < 3) poging(); return; } if (!leeft() || Date.now() - laatst > 8500) return zoek(); const toen = laatst; try { lijn.v.send({ t: 'ping' }); } catch { return zoek(); } setTimeout(() => { if (!document.hidden && laatst === toen) zoek(); }, 1000); }; document.addEventListener('visibilitychange', kijkLijn); addEventListener('pageshow', (e) => { if (e.persisted) kijkLijn(); }); addEventListener('online', kijkLijn);
  return { id, zend(d) { try { lijn?.v.send(d); } catch { /* komt terug na verbinden */ } }, duim(L) { try { if (lijn?.d?.open) lijn.d.send(L); else lijn?.v.send({ t: 'd', L }); } catch { /* volgende keer */ } }, stop() { dood = true; klaar(); if (lijn) sluit(lijn); }, get ms() { return vertraging; }, get pogingen() { return nr; }, get peer() { return lijn?.peer; } };
}
/// Alles op één telefoon: het spel en de knoppen zitten in hetzelfde toestel. De knoppen staan in een doorzichtige laag over het beeld (een venster in de pagina) en praten rechtstreeks met het spel, met dezelfde berichten als over de lijn. Daardoor werkt elk spel ook zo.
export function maakHier({ op, duim, stand, status }) {
  let tel = null; const k = (d) => structuredClone(d), H = { meld(t) { tel = t; stand(t.id, true); op(t.id, k({ t: 'hallo', ...t.hallo() })); return true; }, zend(d) { if (!tel) return; if (d?.t === 'd') duim(tel.id, k(d.L)); else if (d?.t !== 'ping') op(tel.id, k(d)); }, duim(L) { if (tel) duim(tel.id, k(L)); }, weg() { if (tel) { const t = tel; tel = null; stand(t.id, false); } } };
  window.HIER = H; status(true); return { zetCode() {}, stuur(id, d) { if (tel && tel.id === id) { const b = k(d); queueMicrotask(() => tel?.op(b)); } }, aan: (id) => tel?.id === id, peer: null };
}
/// De kant van de knoppen. Wacht tot het spel eronder klaar is met laden en meldt zich dan.
export function maakHierTelefoon({ hallo, op, status }) {
  const id = bewaar.pak('ik') || (() => { const n = 't' + Math.random().toString(36).slice(2, 11) + Date.now().toString(36); bewaar.leg('ik', n); return n; })(); let H = null, dood = false; status('zoekt'); const zoek = () => { if (dood) return; H = parent.HIER; if (!H) return setTimeout(zoek, 150); H.meld({ id, op, hallo }); status('aan'); }; zoek();
  return { id, zend: (d) => H?.zend(d), duim: (L) => H?.duim(L), stop() { dood = true; H?.weg(); }, ms: 0, pogingen: 1, peer: null };
}
