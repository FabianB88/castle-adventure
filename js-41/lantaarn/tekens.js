// De acht tekens van de bewoners in Postvogels, getekend met lijnen: op de gevel en op je telefoon precies hetzelfde.
const { sin, cos, PI } = Math, D = {
  ster: (g) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 - PI / 2, r = i % 2 ? .42 : 1; g.lineTo(cos(a) * r, sin(a) * r); } g.closePath(); g.fill(); g.stroke(); },
  maan: (g) => { g.beginPath(); g.arc(0, 0, .95, .9, PI * 2 - .9); g.quadraticCurveTo(-.25, -.1, .59, .745); g.closePath(); g.fill(); g.stroke(); },
  hart: (g) => { g.beginPath(); g.moveTo(0, .95); g.bezierCurveTo(-1.5, -.1, -.8, -1.25, 0, -.42); g.bezierCurveTo(.8, -1.25, 1.5, -.1, 0, .95); g.closePath(); g.fill(); g.stroke(); },
  appel: (g) => { g.beginPath(); g.moveTo(0, -.4); g.bezierCurveTo(1.3, -1, 1.2, 1.1, 0, .85); g.bezierCurveTo(-1.2, 1.1, -1.3, -1, 0, -.4); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, -.42); g.quadraticCurveTo(.02, -.8, .22, -1); g.stroke(); },
  vis: (g) => { g.beginPath(); g.ellipse(-.15, 0, .8, .52, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(.55, 0); g.lineTo(1.05, -.5); g.lineTo(1.05, .5); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#1a1848'; g.beginPath(); g.arc(-.55, -.12, .11, 0, 7); g.fill(); },
  sleutel: (g) => { g.lineWidth *= 1; g.beginPath(); g.arc(-.5, 0, .45, 0, 7); g.moveTo(-.28, 0); g.arc(-.5, 0, .2, 0, 7, true); g.fill('evenodd'); g.stroke(); g.beginPath(); g.moveTo(-.06, -.14); g.lineTo(1, -.14); g.lineTo(1, .5); g.lineTo(.74, .5); g.lineTo(.74, .16); g.lineTo(.52, .16); g.lineTo(.52, .42); g.lineTo(.28, .42); g.lineTo(.28, .14); g.lineTo(-.06, .14); g.closePath(); g.fill(); g.stroke(); },
  bloem: (g) => { for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; g.beginPath(); g.arc(cos(a) * .56, sin(a) * .56, .37, 0, 7); g.fill(); g.stroke(); } g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(0, 0, .33, 0, 7); g.fill(); g.stroke(); },
  boot: (g) => { g.beginPath(); g.moveTo(-1, .35); g.lineTo(1, .35); g.lineTo(.6, .9); g.lineTo(-.6, .9); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-.02, .2); g.lineTo(-.02, -1); g.lineTo(.8, .2); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-.16, .2); g.lineTo(-.16, -.7); g.lineTo(-.75, .2); g.closePath(); g.fill(); g.stroke(); } };
/// Tekent een teken met middelpunt x, y en straal r in de kleur k.
export function teken(g, naam, x, y, r, k) { g.save(); g.translate(x, y); g.scale(r, r); g.fillStyle = k; g.strokeStyle = '#1a1848'; g.lineWidth = .11; g.lineJoin = 'round'; D[naam](g); g.restore(); }
export const TEKENS = Object.keys(D);
