// De winkelstraat: alle winkels op een rij, met wat je er koopt. Voor het menu op de telefoon, de controller en het toetsenbord. Kopen doe je in de winkel zelf.
/// Twee keer per uur is het tien minuten avond in de stad: van tien voor half tot half, en van tien voor heel tot heel.
export const uurAvond = (d = new Date()) => { const m = d.getMinutes(); return m >= 20 && m < 30 || m >= 50; };
/// Hoe laat het weer verandert, als 21:20.
export const wisseltijd = (d = new Date()) => { const q = new Date(d), m = d.getMinutes(); q.setMinutes([20, 30, 50, 60].find((e) => e > m), 0, 0); return String(q.getHours()).padStart(2, '0') + ':' + String(q.getMinutes()).padStart(2, '0'); };
/// De namen zijn die van de gevels (proef/toets-winkelstraat.mjs controleert dat). beeld = iets wat je er echt koopt.
export const WINKELS = [
  { id: 'kleren', naam: ['Knoop & Zoom', 'Button & Hem'], wat: ['Kleren, hoeden, schoenen en kapsels', 'Clothes, hats, shoes and hairstyles'], beeld: 'kleren/hoed' },
  { id: 'meubel', naam: ['De Kromme Stoel', 'The Crooked Chair'], wat: ['Meubels en lampen voor je kamer', 'Furniture and lamps for your room'], beeld: 'spul/bank' },
  { id: 'speel', naam: ['Het Blije Blok', 'The Jolly Block'], wat: ['Speelgoed en dingen om mee te spelen', 'Toys and things to play with'], beeld: 'spul/katapult' },
  { id: 'behang', naam: ['Verf & Vlek', 'Splash & Blot'], wat: ['Behang en vloeren', 'Wallpaper and floors'], beeld: 'markt/m12' },
  { id: 'loods', naam: ['De Bouwloods', "The Builder's Yard"], wat: ['Kant-en-klare huizen, trappen en torens', 'Ready-made houses, stairs and towers'], beeld: 'spul/huisje' },
  { id: 'haak', naam: ['Haak & Touw', 'Hook & Rope'], wat: ['Klimspullen, een zweefcape en het strand', 'Climbing gear, a glider cape and the beach'], beeld: 'markt/klimhand' },
  { id: 'stal', naam: ['De Vier Hoeven', 'The Four Hooves'], wat: ['Dieren om op te rijden', 'Animals you can ride'], beeld: 'markt/hert' },
  { id: 'zoet', naam: ['Zoete Zaken', 'Sweet Matters'], wat: ['Snoep dat iets geks met je doet', 'Sweets that do something silly to you'], beeld: 'markt/krimp' },
  { id: 'herberg', naam: ['De Slapende Zeehond', 'The Snoozing Seal'], wat: ['Warme drankjes en soep', 'Warm drinks and soup'], beeld: 'markt/choco' },
  { id: 'kraam', naam: ['De marktkramen', 'The market stalls'], wat: ['Hapjes, bloemen, potten en hoeden', 'Snacks, flowers, pots and hats'], beeld: 'markt/broodje' },
  { id: 'ruil', naam: ['De Ruilkar', 'The Swap Cart'], wat: ['Verkoop wat je gevonden hebt voor munten', 'Sell what you have found for coins'], beeld: 'markt/hout' },
  { id: 'koopman', naam: ['De rondreizende koopman', 'The travelling merchant'], wat: ['Elke dag iets bijzonders, en je mag afdingen', 'Something special every day, and you can haggle'], beeld: 'spul/globe' },
];
/// Wat er nu anders is dan anders: of de nachtmarkt open is, en anders hoe laat hij begint. aan = is het nu avond in de stad (iemand kan ook de klok geluid hebben).
export const nachtregel = (aan, d = new Date()) => { const vast = uurAvond(d), u = wisseltijd(vast && !aan ? new Date(+d + 6e5) : d); return aan ? vast ? [`Nachtmarkt: 40% korting tot ${u}`, `Night market: 40% off until ${u}`] : ['Nachtmarkt: nu 40% korting', 'Night market: 40% off now'] : [`Nachtmarkt met 40% korting om ${u}`, `Night market with 40% off at ${u}`]; };
/// Wie in zijn eigen lijst een winkel kiest: wat het grote scherm laat zien.
export const schermlijst = (munt, regel) => ({ t: 'winkel', id: 'winkels', naam: ['Winkels', 'Shops'], kleur: '#ffc53d', munt, open: 1, hoe: [['Stick: kiezen · A: ga erheen · B: sluiten', 'Stick: choose · A: go there · B: close'], ['Pijltjes: kiezen · E: ga erheen · Esc: sluiten', 'Arrows: choose · E: go there · Esc: close']], L: WINKELS.map((q) => ({ soort: 'winkel', id: q.id, beeld: q.beeld, naam: q.naam, prijs: 0, kost: q.wat, kan: true, knop: q.id === 'kraam' ? regel : ['Ga erheen', 'Go there'] })) });
export const MAND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h18l-2 10.5H5zM8 9l3-6M16 9l-3-6M9.5 12.5v3.6M14.5 12.5v3.6"/></svg>';
/// Waar je komt te staan en waar je dan naar kijkt: voor de deur, voor een kraam of bij de kar. P = het plan van de stad (js/markt-plan.js).
export const deurVan = (P, id, { kar, baas } = {}) => { const voor = (x, z, y, h, r) => ({ x: x + r * Math.sin(h), z: z + r * Math.cos(h), y, naarX: x, naarZ: z }), h = WINKELS.some((q) => q.id === id) && P.huizen.find((q) => q.id === id); if (h) return voor(h.x + h.deur * Math.cos(h.h), h.z - h.deur * Math.sin(h.h), h.y, h.h, h.d / 2 + 1.7); if (id === 'kraam') { const [x, y, z, g] = P.kramen[0]; return voor(x, z, y, g * Math.PI / 180, 1.9); } if (id === 'ruil' && kar) return { x: kar.x + 1.6, z: kar.z + 1.9, y: kar.y, naarX: kar.x, naarZ: kar.z }; return id === 'koopman' && baas ? voor(baas.x, baas.z, baas.y, baas.h, 1.9) : null; };
