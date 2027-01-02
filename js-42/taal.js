// Taal: standaard Engels (Fabian, 2 januari 2027); Nederlands kies je zelf en blijft bewaard. Elke tekst staat er in het Nederlands én Engels, altijd als paar. t('Loop', 'Walk') of t(['Loop', 'Walk']).
import { bewaar } from './basis.js';
let nu = new URL(location.href).searchParams.get('taal') || bewaar.pak('taal') || 'en'; if (nu !== 'nl') nu = 'en'; const luister = new Set(); document.documentElement.lang = nu;
export const taal = () => nu, t = (nl, en) => Array.isArray(nl) ? nl[nu === 'nl' ? 0 : 1] : nu === 'nl' ? nl : en;
export const bijTaal = (f) => { luister.add(f); f(); return () => luister.delete(f); };
export const zetTaal = (x) => { nu = x === 'nl' ? 'nl' : 'en'; bewaar.leg('taal', nu); document.documentElement.lang = nu; for (const f of luister) f(); };
