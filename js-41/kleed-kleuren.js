// De kleuren waarin je een kledingstuk kunt verven. 0 is de kleur waarin het gemaakt is. De laatste zijn bijzonder en verdien je met het familieniveau.
// [kleur, Nederlands, Engels, vanaf familieniveau, soort]
export const KLEUREN = [
  [null, 'Eigen kleur', 'Own colour', 0], ['#e8323f', 'Rood', 'Red', 0], ['#ff7a2b', 'Oranje', 'Orange', 0], ['#ffc531', 'Geel', 'Yellow', 0], ['#5ac043', 'Groen', 'Green', 0], ['#12a48c', 'Zeegroen', 'Teal', 0], ['#38a8f0', 'Lichtblauw', 'Light blue', 0], ['#2f49c8', 'Blauw', 'Blue', 0],
  ['#7a3fd0', 'Paars', 'Purple', 0], ['#ff6fb5', 'Roze', 'Pink', 0], ['#8a5a34', 'Bruin', 'Brown', 0], ['#f6f1e6', 'Wit', 'White', 0], ['#2b2d3d', 'Zwart', 'Black', 0],
  ['#c4ccd8', 'Zilver', 'Silver', 6, 'metaal'], ['#ffc83a', 'Goud', 'Gold', 9, 'metaal'], ['#5af0ff', 'Sterrengloed', 'Starglow', 12, 'gloed'],
];
/// Dingen die juist bestaan uit hun eigen kleuren: die verf je niet.
export const NIET = ['regenboog', 'lampjes', 'slinger', 'ballonnen', 'klaver', 'sterrenkring', 'boom'];
