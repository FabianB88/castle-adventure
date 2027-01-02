// Welke werelden zijn open? Wat nog niet af is, is nergens te zien: geen deur, geen naam, geen plaatje. Een nieuwe wereld begint hier op false, met een adres (?naam) en een omgevingsnaam voor de toetsen.
export const OPEN4 = true;   // het Paddenstoelendiep
export const OPEN5 = true;   // de Verffabriek
export const OPEN6 = typeof location !== 'undefined' && new URLSearchParams(location.search).has('zolder') || typeof process !== 'undefined' && process.env?.ZOLDER === '1';   // de Speelgoedzolder: in aanbouw
export const OPEN7 = typeof location !== 'undefined' && new URLSearchParams(location.search).has('storm') || typeof process !== 'undefined' && process.env?.STORM === '1';   // de Stormzee: alleen de regels en het eerste level, nog geen beeld
