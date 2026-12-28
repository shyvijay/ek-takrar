import { area, fmt, localDate, usesWard } from './complaint.js';
import { topicIssue } from './topics.js';

export const X_MAX = 280;
// फक्त खात्री झालेली X खाती. बाकी विभागांचा टॅग वापरकर्ता स्वतः जोडतो; अंदाज कधीही नाही.
const HANDLES = [['@mcgm.gov.in', '@mybmc'], ['@mahadiscom.in', '@MSEDCL']];
// K/North आणि P/East या नव्या वॉर्डांची खाती सापडली नाहीत (तपासणी: २८ डिसेंबर २०२६); तिथे फक्त @mybmc
const NO_ACCOUNT = ['K/North', 'P/East'];
/** 'K/West' → @mybmcWardKW */
export const wardHandle = (ward) => { const [a, side = ''] = ward.split('/'); return ward && !NO_ACCOUNT.includes(ward) ? `@mybmcWard${a}${side[0] ?? ''}` : ''; };
export const handleFor = (to = '', ward = '') => { const h = HANDLES.find(([d]) => to.endsWith(d))?.[1] ?? ''; return h === '@mybmc' ? [h, wardHandle(ward)].filter(Boolean).join(' ') : h; };
const ASK = { office: 'कृपया संबंधित मजकूर मराठीत उपलब्ध करून द्यावा', shop: 'कृपया पाहणी करून नियमानुसार कार्यवाही करावी', school: 'कृपया चौकशी करून नियमानुसार कार्यवाही करावी' };
/** X मोजतो तसं: देवनागरीतलं प्रत्येक चिन्ह (मात्रा धरून) एक */
export const size = (t) => [...t.normalize('NFC')].length;

/** जाहीर पोस्ट. नाव, पत्ता, तपशील आणि नकाशाची लिंक मुद्दाम घेत नाही. */
export function postText(via, type, f, to) {
  const ask = type === 'civic' ? topicIssue(f)?.ask : ASK[type];
  const lines = [`${f.issue}: ${[f.place.trim(), area(type, f)].filter(Boolean).join(', ')}`, `तारीख: ${fmt(localDate(f.date))}`, ask && `${ask}.`];
  // टॅग शेवटी: @ ने सुरू होणारी पोस्ट X सगळ्यांना दाखवत नाही
  const join = (l) => [...l, via === 'x' && handleFor(to, usesWard(type, f) ? f.ward : '')].filter(Boolean).join('\n');
  const full = join(lines);
  return via === 'x' && size(full) > X_MAX ? join(lines.slice(0, 2)) : full;
}
export const xUrl = (text) => `https://x.com/intent/post?text=${encodeURIComponent(text)}`;
export const FACEBOOK = 'https://www.facebook.com/';
