const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const VISIT_KEY = 'ek-takrar-visit';
export const today = (d = new Date()) => d.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
/** एका ब्राउझरची दिवसातून एकच भेट. storage बंद असेल तर मोजत नाही, नाहीतर प्रत्येक रिफ्रेश मोजला जाईल. */
export function isNew(day, store) {
  try { const s = store ?? globalThis.localStorage; if (s.getItem(VISIT_KEY) === day) return false; s.setItem(VISIT_KEY, day); return s.getItem(VISIT_KEY) === day; } catch { return false; }
}
/** एकूण भेटी. काहीही चुकलं तर 0, म्हणजे आकडा दिसत नाही; पानाला अडथळा नाही. */
export async function visits({ test = false, store, get = globalThis.fetch, base = url, anon = key } = {}) {
  if (!base || !anon) return 0;
  try {
    const r = await get(`${base}/rest/v1/rpc/count_visit`, { method: 'POST', headers: { apikey: anon, 'content-type': 'application/json' }, body: JSON.stringify({ p_add: !test && isNew(today(), store) }), signal: AbortSignal.timeout?.(8000) });
    const n = r.ok ? await r.json() : 0;
    return Number.isSafeInteger(n) && n > 0 ? n : 0;
  } catch { return 0; }
}
