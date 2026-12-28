import { loadImage } from './photo.js';

/** कार्डवर फक्त जिल्हा किंवा शहर. वॉर्ड, गाव, ठिकाण आणि नाव कधीही नाही. */
export const cardCity = (area = '') => area.split(',').at(-1).trim();
const COLORS = { '--ic-gap': '#fff4e8', '--ic-brown': '#5a3420', '--ic': '#161616', '--ic-hue': '#ff8a1f', '--ic-wall': '#ffd9ad' };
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
  const city = cardCity(area);
  await Promise.all(['700 100px Khand', '600 40px Mukta', '800 40px Mukta'].map((f) => document.fonts.load(f, `मीही तक्रार केली. एक ${title} ${city} ${site}`))).catch(() => {});
  const [bg, icon] = await Promise.all([loadImage('/card.png'), svg ? loadImage(iconUrl(svg)).catch(() => null) : null]);
  g.drawImage(bg, 0, 0, 1080, 1920);
  g.fillStyle = '#fff4e8'; g.beginPath(); g.arc(264, 480, 180, 0, 7); g.fill(); if (icon) g.drawImage(icon, 154, 370, 220, 220);
  g.fillStyle = '#fff'; g.font = '700 236px Khand, Mukta, sans-serif'; ['मीही तक्रार', 'केली.'].forEach((x, k) => g.fillText(x, 84, 910 + k * 250));
  let size = 96, rows; do { g.font = `700 ${size}px Khand, Mukta, sans-serif`; rows = lines(g, title, 912); size -= 6; } while (rows.length > 1 && size > 66);
  size += 6; g.fillStyle = '#ffe6cc'; rows.slice(0, 2).forEach((x, k) => g.fillText(x, 84, 1312 + k * size * 1.08));
  g.font = '600 50px Mukta, sans-serif'; g.fillText(city, 86, 1312 + (Math.min(rows.length, 2) - 1) * size * 1.08 + 78);
  g.fillStyle = '#fff'; g.font = '800 50px Mukta, sans-serif'; g.fillText(site, 86, 1550);
  return c.toDataURL('image/jpeg', 0.88);
}
