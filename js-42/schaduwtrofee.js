// Heersers van de Schaduwmark en wat ze waard zijn in de trofeeënkamer van het kasteel: één ster voor de eerste heerser, twee voor alle drie, drie voor de koning zelf.
export const HEERSERS = ['odulf', 'gehoornd', 'koningin'], KONING = 'koning';
/// Schrijft een verslagen aanvoerder op in het geheugen van het verhaal en zegt hoeveel sterren dat nu zijn (0 = dit was geen heerser).
export const heerser = (geh, soort) => { if (soort !== KONING && !HEERSERS.includes(soort)) return 0; const D = geh.heersers ||= {}; D[soort] = 1; return sterren(geh); };
export const sterren = (geh) => { const D = geh?.heersers || {}; return D[KONING] ? 3 : HEERSERS.every((k) => D[k]) ? 2 : HEERSERS.some((k) => D[k]) ? 1 : 0; };
