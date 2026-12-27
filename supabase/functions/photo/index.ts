// Complaint photos: stores one and returns its path. Portal use needs no login, so instead of a JWT this checks
// the site origin, JPEG type, 1 MB size and the limits in reserve_photo().
import { createClient } from 'npm:@supabase/supabase-js@2';

const SITES = ['https://ek-takrar.vercel.app', 'http://localhost:3000'];
const MAX = 1048576, KEEP_DAYS = 90, secret = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const db = createClient(Deno.env.get('SUPABASE_URL')!, secret, { auth: { persistSession: false } });
const PATH = /^[A-Za-z0-9_-]{22}\.jpg$/;

const b64 = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function sign(text: string) {
  const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64(new Uint8Array(await crypto.subtle.sign('HMAC', k, e.encode(text))));
}
function same(a: string, b: string) { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ (b.charCodeAt(i) || 0); return d === 0; }

// File first, then the row: if removing the file fails, tomorrow's run tries again.
async function clean() {
  const old = new Date(Date.now() - KEEP_DAYS * 864e5).toISOString();
  const { data } = await db.from('photo_uploads').select('path').lt('at', old).limit(500);
  if (!data?.length) return 0;
  const paths = data.map((x) => x.path);
  const { error } = await db.storage.from('photos').remove(paths);
  if (error) throw error;
  await db.from('photo_uploads').delete().in('path', paths);
  return paths.length;
}

Deno.serve(async (req) => {
  const origin = req.headers.get('origin') ?? '', url = new URL(req.url);
  const headers = { 'Access-Control-Allow-Origin': SITES.includes(origin) ? origin : SITES[0], 'Access-Control-Allow-Methods': 'POST, DELETE', 'Access-Control-Allow-Headers': 'content-type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' };
  const say = (status: number, body: unknown) => Response.json(body, { status, headers });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  try {
    // Daily job. Only removes expired photos, so it is harmless if anyone else calls it.
    if (req.method === 'POST' && url.searchParams.get('task') === 'clean') return say(200, { removed: await clean() });
    if (!SITES.includes(origin)) return say(403, { error: 'origin' });

    if (req.method === 'DELETE') {
      const path = url.searchParams.get('path') ?? '', key = url.searchParams.get('key') ?? '';
      if (!PATH.test(path) || !same(await sign(`delete:${path}`), key)) return say(403, { error: 'key' });
      const { error } = await db.storage.from('photos').remove([path]);
      if (error) throw error;
      await db.from('photo_uploads').update({ removed: true }).eq('path', path);
      return say(200, { ok: true });
    }
    if (req.method !== 'POST') return say(405, { error: 'method' });
    if (Number(req.headers.get('content-length') ?? 0) > MAX) return say(413, { error: 'size' });
    const body = new Uint8Array(await req.arrayBuffer());
    if (body.length > MAX || body.length < 1000) return say(413, { error: 'size' });
    if (body[0] !== 0xff || body[1] !== 0xd8 || body[2] !== 0xff) return say(415, { error: 'type' });

    // The IP is never stored, only a hash that changes every day.
    const ip = (req.headers.get('cf-connecting-ip') ?? req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim();
    const path = `${b64(crypto.getRandomValues(new Uint8Array(16)))}.jpg`, who = await sign(`${new Date().toISOString().slice(0, 10)}:${ip}`);
    const { data: ok, error } = await db.rpc('reserve_photo', { p_path: path, p_who: who });
    if (error) throw error;
    if (!ok) return say(429, { error: 'limit' });
    const up = await db.storage.from('photos').upload(path, body, { contentType: 'image/jpeg', cacheControl: '3600' });
    if (up.error) { await db.from('photo_uploads').update({ removed: true }).eq('path', path); throw up.error; }
    return say(200, { path, key: await sign(`delete:${path}`) });
  } catch (e) {
    console.error(e);
    return say(500, { error: 'server' });
  }
});
