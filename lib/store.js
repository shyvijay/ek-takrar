/** localStorage मधलं JSON. बंद असेल, मोडलेलं असेल किंवा अपेक्षित आकाराचं नसेल तर fallback; पान कधीही कोसळू नये. */
export function readJson(key, fallback, store) {
  try { const v = JSON.parse((store ?? globalThis.localStorage).getItem(key)); return v && typeof v === 'object' && Array.isArray(v) === Array.isArray(fallback) ? v : fallback; } catch { return fallback; }
}
/** जतन केलेल्या नोंदींपैकी दाखवता येतील अशाच */
export const goodCases = (l) => l.filter((c) => c && ['id', 'type', 'place', 'area', 'recipient', 'subject', 'body'].every((k) => typeof c[k] === 'string') && !Number.isNaN(Date.parse(c.sent_at)));
/** ?test=1 चालू, ?test=0 बंद, नाहीतर या टॅबमध्ये आधी काय होतं ते. storage बंद असलं तरी लिंकमधला test=1 पाळलाच पाहिजे, नाहीतर चाचणीचा मेल खऱ्या विभागाला जाईल. */
export function testMode(search, key, store) {
  const q = new URLSearchParams(search).get('test');
  try { const s = store ?? globalThis.sessionStorage; if (q === '1') s.setItem(key, '1'); else if (q === '0') s.removeItem(key); return q === '1' || (q !== '0' && s.getItem(key) === '1'); } catch { return q === '1'; }
}
