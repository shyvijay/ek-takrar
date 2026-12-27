import { toFile } from './photo.js';
const base = process.env.NEXT_PUBLIC_SUPABASE_URL, api = `${base}/functions/v1/photo`;
export const canUpload = !!base;
/** मेलमध्ये आपल्या साइटचा पत्ता जातो; vercel.json तो साठवणीकडे वळवतो. साठवण बदलली तरी जुन्या लिंक चालतील. */
export const photoLink = (site, path) => `${site}/p/${path}`;
export async function uploadPhoto(dataUrl) {
  const r = await fetch(api, { method: 'POST', headers: { 'content-type': 'image/jpeg' }, body: await toFile(dataUrl).arrayBuffer(), signal: AbortSignal.timeout?.(25000) });
  if (!r.ok) throw new Error(`upload ${r.status}`);
  return r.json(); // { path, key }: key असेल तोच फोटो काढू शकतो
}
export const removePhoto = ({ path, key }) => fetch(`${api}?path=${path}&key=${key}`, { method: 'DELETE' }).then((r) => { if (!r.ok) throw new Error(`remove ${r.status}`); });
