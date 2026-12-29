const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const VISIT_KEY = 'ek-takrar-visit';
export const today = (d = new Date()) => d.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
/** एका ब्राउझरची दिवसातून एकच भेट. storage बंद असेल तर मोजत नाही, नाहीतर प्रत्येक रिफ्रेश मोजला जाईल. */
export function isNew(day, store) {
  try { const s = store ?? globalThis.localStorage; if (s.getItem(VISIT_KEY) === day) return false; s.setItem(VISIT_KEY, day); return s.getItem(VISIT_KEY) === day; } catch { return false; }
}
/** आकडा वाढवतो (add) आणि एकूण देतो. काहीही चुकलं तर 0, म्हणजे आकडा दिसत नाही; पानाला अडथळा नाही. keepalive: मेल उघडताना पान मागे गेलं तरी विनंती पोहोचते. */
async function count(fn, add, { get = globalThis.fetch, base = url, anon = key } = {}) {
  if (!base || !anon) return 0;
  try {
    const r = await get(`${base}/rest/v1/rpc/${fn}`, { method: 'POST', keepalive: true, headers: { apikey: anon, 'content-type': 'application/json' }, body: JSON.stringify({ p_add: add }), signal: AbortSignal.timeout?.(8000) });
    const n = r.ok ? await r.json() : 0;
    return Number.isSafeInteger(n) && n > 0 ? n : 0;
  } catch { return 0; }
}
export const visits = ({ test = false, store, ...o } = {}) => count('count_visit', !test && isNew(today(), store), o);
/** तयार झालेल्या तक्रारी, लॉगिन असो वा नसो. फक्त आकडा; मजकूर, नाव किंवा कार्यालय जात नाही. */
export const complaints = (add = false, o) => count('count_complaint', add, o);
/** मेल आणि X दोन्हीकडे पाठवली किंवा मेल पुन्हा उघडला तरी तक्रार तीच */
export const caseKey = (type, f) => JSON.stringify([type, f.topic, f.issue, f.region, f.city, f.office, f.org, f.place.trim()]);
