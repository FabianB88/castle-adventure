// Spelen op alleen een telefoon: dit toestel is het scherm én de controller. De gewone telefoonknoppen (js/telefoon.js) komen als doorzichtige laag over het beeld, en het beeld zelf wordt lichter getekend.
import { t as tx } from './taal.js';
const STIJL = `#knoppenlaag{position:fixed;inset:0;width:100%;height:100%;border:0;background:transparent;z-index:55}.solo #meedoen,.solo .welkom,.solo #taal,.solo #beeld,.solo #muziek,.solo #kaartknop,.solo #voorraad,.solo .vak>.bordje{display:none!important}.solo #doek{touch-action:none}#solodraai{position:fixed;inset:0;z-index:70;display:none;place-content:center;justify-items:center;gap:14px;background:#141a48;color:#ffe9b0;font:900 24px Nunito,sans-serif;text-align:center}#solodraai i{width:74px;height:44px;border:5px solid #ffc53d;border-radius:10px;animation:solodraai 2s ease-in-out infinite}@keyframes solodraai{0%,20%{transform:rotate(-90deg)}60%,100%{transform:none}}@media (orientation:portrait){#solodraai{display:grid}}`;
/// Zet de laag met knoppen over het spel en maakt het beeld lichter. Wordt één keer aangeroepen, als het spel geladen is.
export function zetSolo(W) {
  document.body.classList.add('solo'); const s = document.createElement('style'); s.textContent = STIJL; document.head.append(s);
  const laag = document.createElement('iframe'); laag.id = 'knoppenlaag'; laag.src = location.pathname + '?c=HIER&hier'; laag.allow = 'fullscreen; screen-wake-lock; vibrate; gyroscope; accelerometer'; laag.title = tx('Knoppen', 'Buttons'); document.body.append(laag);
  const d = document.createElement('div'); d.id = 'solodraai'; const i = document.createElement('i'), p = document.createElement('span'); p.textContent = tx('Houd je telefoon op zijn kant', 'Turn your phone sideways'); d.append(i, p); document.body.append(d);
  W.licht?.(true); return laag;
}
