// Rust op het grote scherm: wat je nu niet nodig hebt, is er niet. De code om mee te doen verdwijnt als iedereen binnen is, de tellers komen alleen als er iets verandert of als je bouwt of koopt, en de knopjes alleen als de muis beweegt.
const STIJL = `.stilcode #meedoen,.stilcode #taal,.stilknop #muziek,.stilknop #beeld,.stilknop #kaartknop,.stiltel #voorraad{opacity:0}
.loopt.grootcode #meedoen{transform:scale(1.8);transform-origin:0 0;z-index:9}#meedoen{transition:opacity .35s,transform .35s}`;
export function maakRust(spelers) {
  const st = document.createElement('style'); st.textContent = STIJL; document.head.append(st); const K = document.body.classList; let mee = 0, groot = 0, muis = 0, tel = 0, was = 0;
  addEventListener('mousemove', () => { muis = 5; }); addEventListener('mousedown', () => { muis = 5; });
  return {
    /// Iemand vraagt op de telefoon om de code: groot in beeld, zodat je hem vanaf de bank kunt scannen.
    code(s = 40) { mee = Math.max(mee, s); groot = s; },
    /// Er veranderde iets aan de voorraad.
    telling() { tel = 6; },
    stap(dt) { const L = [...spelers()], n = L.length; if (n > was) { mee = Math.max(mee, 25); groot = 0; } was = n; mee -= dt; groot -= dt; muis -= dt; tel -= dt; const kwijt = L.some((s) => !s.aan), winkelt = L.some((s) => s.plaats || /^(koop|buy)/i.test(s.hier?.knop?.[0] || ''));
      K.toggle('stilcode', n > 0 && mee <= 0 && muis <= 0 && !kwijt); K.toggle('stilknop', n > 0 && muis <= 0); K.toggle('stiltel', n > 0 && tel <= 0 && muis <= 0 && !winkelt); K.toggle('grootcode', n > 0 && groot > 0); },
  };
}
