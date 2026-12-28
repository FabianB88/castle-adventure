// Verbinding tussen het grote scherm en de telefoons. Twee lijnen per telefoon: een zekere voor berichten en een snelle voor duim en knoppen.
import { bewaar } from './basis.js';
const VOOR = 'sterrenburcht-avontuur-', LET = 'ABCDEFGHJKLMNPRSTUVWXYZ'; export const nieuweCode = () => Array.from({ length: 4 }, () => LET[Math.floor(Math.random() * LET.length)]).join('');
/// Grote scherm: op(id, bericht) voor berichten, duim(id, lijst) voor de besturing, stand(id, aan).
export function maakHost({ code, op, duim, stand, status }) {
  const lijnen = new Map(); let peer, bezig;
  const open = () => { clearTimeout(bezig); try { peer?.destroy(); } catch { /* al weg */ } const ik = peer = new Peer(VOOR + code, { debug: 0 });
    ik.on('open', () => status(true)); ik.on('disconnected', () => { status(false); if (ik === peer) setTimeout(() => { try { ik.reconnect(); } catch { open(); } }, 1500); }); ik.on('error', (e) => { if (ik !== peer) return; if (e.type === 'unavailable-id') { bezig = setTimeout(open, 2500); status(false, 'bezet'); } else if (!/peer-unavailable/.test(e.type)) { status(false); bezig = setTimeout(open, 3000); } });
    ik.on('connection', (c) => { const id = String(c.metadata?.id || c.peer).slice(0, 40), snel = c.label === 'duim'; c.on('open', () => { const L = lijnen.get(id) || {}; const oud = L[snel ? 'duim' : 'vast']; if (oud && oud !== c) try { oud.close(); } catch { /* al dicht */ } L[snel ? 'duim' : 'vast'] = c; L.t = performance.now(); lijnen.set(id, L); if (!snel) stand(id, true); });
      c.on('data', (d) => { const L = lijnen.get(id); if (L) L.t = performance.now(); if (snel) { if (d?.p) { try { c.send({ p: d.p }); } catch { /* te laat */ } } else duim(id, d); } else if (d?.t === 'ping') { try { c.send({ t: 'pong', n: d.n }); } catch { /* te laat */ } } else op(id, d); });
      const dicht = () => { const L = lijnen.get(id); if (!L) return; if (snel ? L.duim === c : L.vast === c) { delete L[snel ? 'duim' : 'vast']; if (!snel) { lijnen.delete(id); stand(id, false); } } }; c.on('close', dicht); c.on('error', dicht); }); };
  open(); addEventListener('beforeunload', () => peer?.destroy()); setInterval(() => { const n = performance.now(); for (const [id, L] of lijnen) if (n - L.t > 9000) { try { L.vast?.close(); L.duim?.close(); } catch { /* al dicht */ } lijnen.delete(id); stand(id, false); } }, 2000);
  return { zetCode(c) { code = c; open(); }, stuur(id, d) { try { lijnen.get(id)?.vast?.send(d); } catch { /* valt zo uit de lijst */ } }, aan: (id) => lijnen.has(id), get peer() { return peer; } };
}
/// Telefoon: komt altijd terug, ook na slaapstand of een ververste pagina.
export function maakTelefoon({ code, hallo, op, status }) {
  const id = bewaar.pak('ik') || (() => { const n = 't' + Math.random().toString(36).slice(2, 11) + Date.now().toString(36); bewaar.leg('ik', n); return n; })(); let peer, vast, duim, klok, laatst = 0, vertraging = 0, dood = false;
  const opnieuw = (ms = 1200) => { clearTimeout(klok); klok = setTimeout(verbind, ms); };
  function verbind() { if (dood) return; clearTimeout(klok); try { peer?.destroy(); } catch { /* al weg */ } vast = duim = null; status('zoekt'); const ik = peer = new Peer({ debug: 0 }); klok = setTimeout(() => opnieuw(100), 9000);
    ik.on('open', () => { const v = ik.connect(VOOR + code, { label: 'vast', reliable: true, metadata: { id } }), d = ik.connect(VOOR + code, { label: 'duim', reliable: false, serialization: 'json', metadata: { id } });
      v.on('open', () => { if (ik !== peer) return; clearTimeout(klok); vast = v; laatst = performance.now(); v.send({ t: 'hallo', ...hallo() }); status('aan'); }); v.on('data', (m) => { laatst = performance.now(); if (m?.t !== 'pong') op(m); }); v.on('close', () => { if (ik === peer) { status('weg'); opnieuw(); } });
      d.on('open', () => { if (ik === peer) duim = d; }); d.on('data', (m) => { laatst = performance.now(); if (m?.p) vertraging = vertraging ? vertraging * .8 + (performance.now() - m.p) * .2 : performance.now() - m.p; }); });
    ik.on('error', (e) => { if (ik !== peer) return; status(e.type === 'peer-unavailable' ? 'onbekend' : 'weg'); opnieuw(e.type === 'peer-unavailable' ? 3000 : 1800); }); }
  verbind(); setInterval(() => { if (vast?.open) { try { vast.send({ t: 'ping' }); duim?.send({ p: performance.now() }); } catch { /* valt zo weg */ } if (performance.now() - laatst > 7000) { status('weg'); verbind(); } } }, 1500); document.addEventListener('visibilitychange', () => { if (!document.hidden && performance.now() - laatst > 3000) verbind(); });
  return { id, zend(d) { try { vast?.send(d); } catch { /* komt terug na verbinden */ } }, duim(L) { try { if (duim?.open) duim.send(L); else vast?.send({ t: 'd', L }); } catch { /* volgende keer */ } }, stop() { dood = true; peer?.destroy(); }, get ms() { return vertraging; } };
}
