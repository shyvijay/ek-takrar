import { fmt } from './complaint.js';

export const MAX_SIDE = 1600;
/** सकाळी ९:०५, दुपारी ४:०२ */
export function clock(at) {
  const d = new Date(at), h = d.getHours(), n = (x, w) => x.toLocaleString('mr-IN', { minimumIntegerDigits: w });
  return `${h < 4 || h >= 20 ? 'रात्री' : h < 6 ? 'पहाटे' : h < 12 ? 'सकाळी' : h < 17 ? 'दुपारी' : 'संध्याकाळी'} ${n(h % 12 || 12, 1)}:${n(d.getMinutes(), 2)}`;
}
/** फोटोवर छापायच्या ओळी. GPS मिळालं नसेल तर ती ओळ येतच नाही. */
export const stampLines = ({ title, where, at, gps, name }) => [title, where,
  `${fmt(at)}, ${clock(at)}`,
  gps && `GPS ${gps.lat.toFixed(5)}, ${gps.lng.toFixed(5)} (±${Math.round(gps.acc)} m)`, name && `तक्रारदार: ${name}`].filter(Boolean);
/** आत्ताच काढलेला आहे का. जुन्या फोटोवर आजची वेळ छापली तर ती खोटी ठरेल. */
export const isFresh = (modified, now = Date.now()) => Math.abs(now - modified) < 10 * 60e3;

/** व्हिडिओ किंवा चित्र कमाल मापात बसवून JPEG */
export function grab(src, w, h) {
  const k = Math.min(1, MAX_SIDE / Math.max(w, h)), c = document.createElement('canvas');
  c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.88);
}
export const loadImage = (url) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });

function wrap(g, text, max) {
  const out = [];
  for (const w of text.split(' ')) { const t = out.length ? `${out.at(-1)} ${w}` : w; if (out.length && g.measureText(t).width <= max) out[out.length - 1] = t; else out.push(w); }
  return out;
}
export async function stamp(raw, info) {
  const img = await loadImage(raw), c = document.createElement('canvas'), g = c.getContext('2d'), W = c.width = img.width, H = c.height = img.height;
  const u = Math.min(W, H) / 100, pad = 3.4 * u, lines = stampLines(info);
  await Promise.all(['800', '600'].map((x) => document.fonts.load(`${x} 20px Mukta`, lines.join('')))).catch(() => {});
  g.drawImage(img, 0, 0);
  const rows = lines.flatMap((t, i) => { const size = (i ? 3.3 : 4.8) * u, font = `${i ? 600 : 800} ${size}px Mukta, sans-serif`; g.font = font; return wrap(g, t, W - pad * 2 - u * 2).map((x) => ({ x, size, font })); });
  const tall = rows.reduce((s, r) => s + r.size * 1.42, pad * 1.4);
  g.fillStyle = 'rgba(20,14,10,.8)'; g.fillRect(0, H - tall, W, tall); g.fillStyle = '#ff8a1f'; g.fillRect(0, H - tall, u * 1.2, tall);
  let y = H - tall + pad * 0.7; g.textBaseline = 'middle'; g.fillStyle = '#fff';
  for (const r of rows) { g.font = r.font; g.fillText(r.x, pad + u, y + r.size * 0.71); y += r.size * 1.42; }
  g.font = `800 ${3.4 * u}px Mukta, sans-serif`; const tag = 'एक तक्रार', tw = g.measureText(tag).width + 4 * u;
  g.fillStyle = '#c94a06'; g.fillRect(W - tw, 0, tw, 6.6 * u); g.fillStyle = '#fff'; g.fillText(tag, W - tw + 2 * u, 3.5 * u);
  return c.toDataURL('image/jpeg', 0.84);
}
/** क्लिपबोर्ड फक्त PNG घेतो. मेलमध्ये पेस्ट करायला हलका राहावा म्हणून १२०० पिक्सेल. */
export async function toPng(url, side = 1200) {
  const i = await loadImage(url), k = Math.min(1, side / Math.max(i.width, i.height)), c = document.createElement('canvas');
  c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('png'))), 'image/png'));
}
export function toFile(url, name = 'ek-takrar.jpg') {
  const s = atob(url.split(',')[1]), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  return new File([b], name, { type: 'image/jpeg' });
}
/** फोटो phone च्या share मेनूतून देतो. काही ॲप मजकूर किंवा पत्ता सोडून देतात, म्हणून `copy` आधीच क्लिपबोर्डवर ठेवतो. → 'ok' | 'cancel' | 'fail' */
export async function sharePhoto(file, { copy, ...data }, nav = navigator) {
  nav.clipboard?.writeText(copy).catch(() => {}); // share च्या आधी, नाहीतर परवानगी जाते
  try { await nav.share({ files: [file], ...data }); return 'ok'; } catch (e) { return e.name === 'AbortError' ? 'cancel' : 'fail'; }
}
