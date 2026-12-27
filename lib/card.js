import { loadImage } from './photo.js';

/** कार्डवर फक्त जिल्हा किंवा शहर. वॉर्ड, गाव, ठिकाण आणि नाव कधीही नाही. */
export const cardCity = (area = '') => area.split(',').at(-1).trim();
const COLORS = { '--ic-gap': '#fff4e8', '--ic-brown': '#5a3420', '--ic': '#161616' };
/** पानावरचा आयकॉन चित्रात बदलतो. चित्रात CSS रंग चालत नाहीत म्हणून ते भरतो. */
export const iconUrl = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace(/var\((--ic[a-z-]*)\)/g, (_, k) => COLORS[k]).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"').replace(/ xmlns="[^"]+"(?=.* xmlns=)/, ''))}`;

function lines(g, text, max) {
  const out = [];
  for (const w of text.split(' ')) { const t = out.length ? `${out.at(-1)} ${w}` : w; if (out.length && g.measureText(t).width <= max) out[out.length - 1] = t; else out.push(w); }
  return out;
}
/** Instagram story: १०८० × १९२० */
export async function drawCard({ title, area, svg, site }) {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1080; c.height = 1920;
  const city = cardCity(area), all = `मीही तक्रार केली. एक ${title} ${city} तुमच्या भागात काय अडचण आहे? ${site}`;
  await Promise.all([...['700 100px Khand', '600 40px Mukta', '800 40px Mukta'].map((f) => document.fonts.load(f, all))]).catch(() => {});
  const [bg, icon] = await Promise.all([loadImage('/card.jpg'), svg ? loadImage(iconUrl(svg)).catch(() => null) : null]);
  g.drawImage(bg, 0, 0, 1080, 1920); g.textBaseline = 'alphabetic'; g.fillStyle = '#fff';
  g.save(); g.translate(90, 236); g.scale(1.15, 1.15); g.fill(new Path2D('M10 6h44a6 6 0 0 1 6 6v28a6 6 0 0 1-6 6H33L19 58V46h-9a6 6 0 0 1-6-6V12a6 6 0 0 1 6-6z'));
  g.fillStyle = '#c94a06'; g.fill(new Path2D('M28 13h9l-1.6 16h-5.8z')); g.beginPath(); g.arc(32.5, 36.5, 3.8, 0, 7); g.fill(); g.restore();
  g.fillStyle = '#fff'; g.font = '700 62px Khand, Mukta, sans-serif'; g.fillText('एक तक्रार', 184, 290);
  g.font = '700 236px Khand, Mukta, sans-serif'; ['मीही तक्रार', 'केली.'].forEach((t, i) => g.fillText(t, 84, 560 + i * 256));
  let size = 92, rows; do { g.font = `700 ${size}px Khand, Mukta, sans-serif`; rows = lines(g, title, 600); size -= 6; } while ((rows.length > 2 || rows.some((r) => g.measureText(r).width > 600)) && size > 50);
  size += 6; const h = Math.max(250, 130 + rows.length * size * 1.04), y = 910;
  g.fillStyle = '#fff4e8'; g.beginPath(); g.roundRect(84, y, 912, h, 36); g.fill();
  if (icon) g.drawImage(icon, 128, y + h / 2 - 85, 170, 170);
  const top = y + (h - rows.length * size * 1.04 - 58) / 2; g.fillStyle = '#161616'; rows.forEach((r, i) => g.fillText(r, 344, top + size * 0.86 + i * size * 1.04));
  g.font = '600 44px Mukta, sans-serif'; g.fillStyle = '#5a3420'; g.fillText(city, 346, top + rows.length * size * 1.04 + 46);
  g.fillStyle = '#fff'; g.font = '600 46px Mukta, sans-serif'; g.fillText('तुमच्या भागात काय अडचण आहे?', 86, y + h + 86);
  g.font = '800 46px Mukta, sans-serif'; const w = g.measureText(site).width + 72; g.fillStyle = '#1d1410'; g.beginPath(); g.roundRect(84, y + h + 116, w, 84, 42); g.fill(); g.fillStyle = '#fff'; g.fillText(site, 120, y + h + 174);
  return c.toDataURL('image/jpeg', 0.88);
}
