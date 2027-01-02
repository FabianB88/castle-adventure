// Waar de herkenningspunten van het eiland staan. Alleen getallen, zodat de grond, de paden, de bomen en de bouwwerken dezelfde plek gebruiken.
import { SPOORLIJN } from './trein-spoor.js';
/// [x, z, halve breedte, halve diepte, hoogte van de vlakke grond, draaiing]. De draaiing wijst de voorkant naar waar je vandaan komt.
export const BAKENS = { molen: [16, 212, 10.5, 10.5, 10.4, -3.03], zonring: [-104, 140, 7.4, 7.4, 23.6, 2.25], ballon: [-57, 152, 4.6, 4.6, 3.2, 2.17], pompoen: [140, 84, 8.2, 8.2, 13.2, -2.48], kegel: [119, 20, 2.4, 7.6, 3, 0], stronk: [178, 65, 5.7, 5.7, 4.1, Math.PI / 2], galjoen: [-142, 194.6, 12, 4.4, .7, 3.08], iglo: [-146.5, 24.5, 6.6, 7.4, 1.7, -2.61] };
/// De kaap met de vuurtoren steekt als een rots de zee in: midden, straal, hoogte, en de landrug ernaartoe.
export const KAAP = { x: -80, z: 252, r: 10.5, y: 5.2, h: 2.756, van: [-64, 226, 3] };
/// Rotsblokken om de voet van de vuurtoren (hoek, straal), niet waar de trap begint. Zelfde lijst in bron/eiland.py.
export const KEIEN = Array.from({ length: 15 }, (_, i) => [i * 2 * Math.PI / 15 + .1, .8 + .35 * (i * .618 % 1)]).filter(([a]) => a < 2.25 || a > 3.75);
/// Nieuwe paden: elk herkenningspunt heeft er een.
export const EILANDPADEN = [
  [1.7, [[2, 184], [5, 196], [2, 208], [4, 219], [12, 226], [21, 222]]],
  [1.6, [[-8, 206], [-26, 213], [-46, 218], [-62, 226], [-72, 238], [-77, 246]]],
  [1.5, [[-18.4, 132.4], [-29, 143], [-42, 149], [-54.4, 150.4]]],
  [1.3, [[48, 90], [47, 95.5]]],
  [1.5, [[128.4, 62], [130.5, 69], [135, 77.4]]], [1.7, [[88, -62], [98, -68], [108, -67.5], [115, -70], [118.2, -75.3]]], [1.5, [[42.5, -106.4], [45.5, -108], [50, -116], [46.5, -125.5], [36, -130], [29, -131]]], [1.2, [[45.5, -108], [36, -112.5], [20, -114.5], [8.5, -122], [8, -134], [14.5, -143.5], [27, -147.4]]], [1.3, [[-62, 226], [-64.5, 213], [-71, 201], [-81, 190], [-94, 182.5], [-109, 180], [-121, 182.5], [-129.5, 188.5]]] ];
/// Zichtlijnen: van plekken waar je vaak staat naar de herkenningspunten. Daar groeien geen bomen die het zicht wegnemen: [x, z, ooghoogte, x, z, hoogte van het doel].
const DOEL = { molen: [16, 212, 18], vuurtoren: [-80, 252, 15], zonring: [-104, 140, 26], boom: [46, 102, 14], ballon: [-57, 152, 11], /* het slapende gezicht van de vulkaan, en zijn krater met rook */ gezicht: [129, -79, 3.5], krater: [138, -103, 15] };
export const ZICHT = [[0, 62, 2.4, 'molen'], [0, 62, 2.4, 'vuurtoren'], [0, 62, 2.4, 'zonring'], [0, 62, 2.4, 'ballon'], [0, 114, 2.4, 'molen'], [0, 114, 2.4, 'vuurtoren'], [0, 114, 2.4, 'zonring'], [0, 114, 2.4, 'boom'], [46, 142, 3, 'molen'], [46, 142, 3, 'zonring'], [-2, 224, 7, 'vuurtoren'], [-90, 66, 3, 'zonring'], [80, 188, 4, 'molen'], [120, -50, 2.6, 'gezicht'], [106, -58, 2.6, 'gezicht'], [99, -68, 2.6, 'gezicht'], [84, -44, 3, 'gezicht'], [95, -56, 2.6, 'gezicht'], [84, -50, 3, 'krater'], [88, -30, 3, 'krater']].map(([x, z, y, d]) => [x, z, y, ...DOEL[d]]);
/// Staat een boom van deze hoogte in een zichtlijn?
export const inZicht = (x, z, top) => { for (const [ax, az, ay, bx, bz, by] of ZICHT) { const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz, t = ((x - ax) * dx + (z - az) * dz) / l2; if (t < .02 || t > .97) continue; if (Math.abs((x - ax) * dz - (z - az) * dx) / Math.sqrt(l2) < 3.4 + 5 * t && top > ay + (by - ay) * t - 1) return true; } return false; };
/// Wat je onderweg vindt: [x, z, draaiing].
export const VONDSTEN = { wensput: [-37, 127.6, .5], vogelschrik: [9.5, 189, -2.6], picknick: [35.6, 109, .4], fles: [-52, 240, .7] };
/// De stuiterpaddenstoelen langs het strandpad: [x, z, soort] en daarboven zweven sterren.
export const ZWAMMEN = [[13.5, 160, 0], [17, 164.6, 1], [22, 168.6, 2], [27.4, 164, 1]];
/// Hier komt geen boom, steen of struik: vondsten, paddenstoelen en het bollenveld.
export const vrijhouden = (x, z) => Math.abs(x - VELD.x) < VELD.b / 2 + 2 && Math.abs(z - VELD.z) < VELD.rijen * VELD.stap / 2 + 1.5 || Object.values(VONDSTEN).some(([a, b]) => (x - a) ** 2 + (z - b) ** 2 < 12) || ZWAMMEN.some(([a, b]) => (x - a) ** 2 + (z - b) ** 2 < 9);
/// Onder bouwwerken groeit geen gras: 0 = kaal, 1 = gewoon.
const KAAL = [[16, 212, 4.6], [-104, 140, 6.4], [-57, 152, 3.4], [-80, 252, 3.8], [VONDSTEN.wensput[0], VONDSTEN.wensput[1], 1.2], [VONDSTEN.picknick[0], VONDSTEN.picknick[1], 1.7], [140, 84, 6.6], [119, 12.6, 2.9], [119, 15.6, 2.9], [119, 18.6, 2.9], [119, 21.6, 2.9], [119, 24.6, 2.9], [119, 27, 2.9], [178, 65, 5.1], [-175.5, 262.5, 3.2], [-171.3, 258.8, 1.4]];
export const kaal = (x, z) => { for (const [a, b, r] of KAAL) { const d = Math.hypot(x - a, z - b); if (d < r + 1.2) return Math.max(0, (d - r) / 1.2); } return 1; };
/// Het bollenveld onder de molen: rijen naast elkaar op de helling die je vanaf de poort ziet.
export const VELD = { x: 24, z: 187, b: 25, rijen: 8, stap: 2.5 };
/// Ingangen van grotten met monsters: { naam: [x, z, draaiing] }. Het eiland bouwt alleen de ingang en de dreiging eromheen; het gevecht zelf hoort bij de gewelven, die hier op naam aan te sluiten zijn.
export const GROTPOORTEN = {};
/// Wat de landen nodig hebben zonder bomen, rotsen of bloemen: [x, z, straal] en lijnen [x, z, x, z, breedte].
export const LANDVRIJ = { rond: [[-146.5, 24.5, 9.5], [-124, -33, 7], [-167, -79, 7], [-131.5, -9.5, 5.5], [-178, -92, 13], [112, 49, 3], [129, 41, 3], [147.5, 37, 3], [164, 19, 3], [149, 11, 3], [177, 56, 3], [178, 65, 8.5], [184.5, 65, 3], [104, 76, 3], [173, 29.5, 7], [-168, 200.5, 4], [-190, 206, 4], [-186, 193, 5], [-180, 203.5, 4], [-199.5, 187, 4], [-152, 186.5, 4], [-172, 189, 4], [-175.5, 262.5, 5.5], [-171.3, 258.8, 3]], lijn: [[-124, -33, -167, -79, 4.6]] };
LANDVRIJ.lijn.push(...SPOORLIJN); /* de Eikelexpres */
export const landVrij = (x, z) => LANDVRIJ.rond.some(([a, b, r]) => (a - x) ** 2 + (b - z) ** 2 < r * r) || LANDVRIJ.lijn.some(([a, b, c, d, w]) => { const dx = c - a, dz = d - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz))); return (x - a - dx * t) ** 2 + (z - b - dz * t) ** 2 < w * w; });
