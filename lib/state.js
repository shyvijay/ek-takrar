// मुंबईबाहेरचा महाराष्ट्र: ३४ जिल्हे आणि २८ महापालिका.
import { fold } from './fold.js';
import { COLLECTORS, OFFICES, SOURCES } from './directory.js';

export const MUMBAI = 'मुंबई';
const S = SOURCES.sarkar, site = (n, url) => ({ name: `${n} संकेतस्थळ`, url });
const POLICE = { name: 'महाराष्ट्र पोलीस संकेतस्थळ', url: 'https://www.mahapolice.gov.in/uploads/contact_email/cpcontact2.pdf' };
// जिल्हा | जिल्हाधिकारी | जिल्हा परिषद | पोलीस अधीक्षक. जिल्हाधिकाऱ्यांचे अहिल्यानगर, छत्रपती संभाजीनगर, धाराशिवचे नवे पत्ते जिल्ह्याच्या संकेतस्थळावरून; बाकी सर्व आपले सरकार.
const D = `अकोला|akola
अमरावती|amravati||amravati.r
अहिल्यानगर|ahilyanagar|ahmednagar|ahmednagar
कोल्हापूर|kolhapur
गडचिरोली|gadchiroli
गोंदिया|gondia
चंद्रपूर|chandrapur
छत्रपती संभाजीनगर|chsambhajinagar|aurangabad|aurangabad.r
जळगाव|jalgaon
जालना|jalna
ठाणे|thane||thane.r
धाराशिव|dharashiv|osmanabad|osmanabad
धुळे|dhule
नंदुरबार|nandurbar
नांदेड|nanded
नागपूर|nagpur||nagpur.r
नाशिक|nashik||nashik.r
परभणी|parbhani
पालघर|palghar
पुणे|pune||pune.r
बीड|beed
बुलढाणा|buldhana
भंडारा|bhandara
यवतमाळ|yavatmal
रत्नागिरी|ratnagiri
रायगड|raigad
लातूर|latur
वर्धा|wardha
वाशिम|washim
सांगली|sangli
सातारा|satara
सिंधुदुर्ग|sindhudurg
सोलापूर|solapur||solapur.r
हिंगोली|hingoli`;
const NEW = {
  अहिल्यानगर: site('अहिल्यानगर जिल्हा', 'https://ahmednagar.nic.in/'),
  'छत्रपती संभाजीनगर': site('छत्रपती संभाजीनगर जिल्हा', 'https://chhatrapatisambhajinagar.maharashtra.gov.in/en/divisions/collector-office-chhatrapati-sambhajinagar/'),
  धाराशिव: site('धाराशिव जिल्हा', 'https://dharashiv.maharashtra.gov.in/en/department/collector-office/'),
};
export const DISTRICTS = Object.fromEntries(D.split('\n').map((l) => {
  const [n, c, z, p] = l.split('|');
  return [n, { collector: `collector.${c}@maharashtra.gov.in`, source: NEW[n] ?? S, zp: `ceozp.${z || c}@maharashtra.gov.in`, sp: `sp.${p || c}@mahapolice.gov.in` }];
}));
export const REGIONS = [MUMBAI, ...Object.keys(DISTRICTS)];
export const collectorOf = (d) => COLLECTORS[d] ?? (DISTRICTS[d] && { email: DISTRICTS[d].collector, source: DISTRICTS[d].source }) ?? { email: '', source: null };

// महापालिका: [नाव, जिल्हा, ईमेल, पोलीस आयुक्तालय, स्वतःचं संकेतस्थळ असल्यास स्रोत]
export const CITIES = [
  ['अकोला', 'अकोला', 'amcakola@yahoo.co.in'],
  ['अमरावती', 'अमरावती', 'amravaticorporation@yahoo.in', 'amravati'],
  ['अहिल्यानगर', 'अहिल्यानगर', 'it.nagar@amc.gov.in', '', 'https://amc.gov.in/'],
  ['इचलकरंजी', 'कोल्हापूर', 'coud.ichalkaranji@maharashtra.gov.in', '', 'https://ichalkaranjimnp.in/contact-us-ichalkaranji/'],
  ['उल्हासनगर', 'ठाणे', 'commissioner@umc.gov.in', 'thane'],
  ['कल्याण-डोंबिवली', 'ठाणे', 'commissionerkdmc@gmail.com', 'thane'],
  ['कोल्हापूर', 'कोल्हापूर', 'comm@kolhapurcorporation.gov.in'],
  ['चंद्रपूर', 'चंद्रपूर', 'com.chandrapur@gmail.com'],
  ['छत्रपती संभाजीनगर', 'छत्रपती संभाजीनगर', 'contact@aurangabadmahapalika.org', 'aurangabad', 'https://chhsambhajinagarmc.org/f9a40a4780f5e1306c46f1c8daecee3b'],
  ['जळगाव', 'जळगाव', 'jcmcjalgaon@gmail.com'],
  ['जालना', 'जालना', 'comcjalna@gmail.com', '', 'https://jcmcjalna.org/contact'],
  ['ठाणे', 'ठाणे', 'mc@thanecity.gov.in', 'thane'],
  ['धुळे', 'धुळे', 'dmc.dyadm@gmail.com'],
  ['नवी मुंबई', 'ठाणे', 'commissioner@nmmc.gov.in', 'navimumbai', 'https://divcomkonkan.gov.in/en/directory/'],
  ['नांदेड-वाघाळा', 'नांदेड', 'commissioner@nwcmc.gov.in'],
  ['नागपूर', 'नागपूर', 'mconagpur@gov.in', 'nagpur', 'https://nmcnagpur.gov.in/honorable-commissioner-and-additional-municipal-commissioner'],
  ['नाशिक', 'नाशिक', 'commissioner@nmc.gov.in', 'nashik', 'https://nmc.gov.in/home/getfrontpage/7/123/'],
  ['पनवेल', 'रायगड', 'panvelcorporation@gmail.com', 'navimumbai'],
  ['परभणी', 'परभणी', 'pcmcparbhani@gmail.com'],
  ['पिंपरी-चिंचवड', 'पुणे', 'sarathi@pcmcindia.gov.in', 'pcpc'],
  ['पुणे', 'पुणे', 'feedback@punecorporation.org', 'pune', 'https://www.pmc.gov.in/en/b/drainage-connection'],
  ['भिवंडी-निजामपूर', 'ठाणे', 'commissioner@bncmc.gov.in', 'thane'],
  ['मालेगाव', 'नाशिक', 'mlgmmc@gmail.com', '', 'https://malegaoncorporation.org/contact'],
  ['मीरा-भाईंदर', 'ठाणे', 'mbmc.commissioner@gmail.com', 'mbvv'],
  ['लातूर', 'लातूर', 'mclatur@gmail.com'],
  ['वसई-विरार', 'पालघर', 'vasaivirarcorporation@yahoo.com', 'mbvv'],
  ['सांगली-मिरज-कुपवाड', 'सांगली', 'smkcorporation@gmail.com'],
  ['सोलापूर', 'सोलापूर', 'commissioner@solapurcorporation.in', 'solapur'],
].map(([name, district, email, cp, url]) => ({ name, district, email, cp, source: url ? site(name === 'नवी मुंबई' ? 'कोकण विभागीय आयुक्त' : `${name} महापालिका`, url) : S }));
const CP = { mbvv: ['cp.mb-vv@mahapolice.gov.in', 'मीरा-भाईंदर, वसई-विरार पोलीस आयुक्त', POLICE], pcpc: ['cp.pcpc-mh@gov.in', 'पिंपरी-चिंचवड पोलीस आयुक्त', POLICE], thane: ['', 'ठाणे पोलीस आयुक्त'], navimumbai: ['', 'नवी मुंबई पोलीस आयुक्त'], pune: ['', 'पुणे पोलीस आयुक्त'], nagpur: ['', 'नागपूर पोलीस आयुक्त'], nashik: ['', 'नाशिक पोलीस आयुक्त'], amravati: ['', 'अमरावती पोलीस आयुक्त'], aurangabad: ['', 'छत्रपती संभाजीनगर पोलीस आयुक्त'], solapur: ['', 'सोलापूर पोलीस आयुक्त'] };

export const COUNCIL = 'council', VILLAGE = 'village';
export const cityOf = (f) => CITIES.find((c) => c.name === f.city && c.district === f.region);
export const isTown = (f) => f.city === COUNCIL || f.city === VILLAGE;
/** "पुणे महानगरपालिका", "बारामती नगरपरिषद", "वडगाव ग्रामपंचायत" */
export const bodyName = (f) => (cityOf(f) ? `${f.city} महानगरपालिका` : isTown(f) && f.town.trim() ? `${f.town.trim()} ${f.city === COUNCIL ? 'नगरपरिषद' : 'ग्रामपंचायत'}` : '');
export const bodyArea = (f) => { const n = cityOf(f) ? f.city : f.town.trim(); return !n ? '' : n === f.region ? n : `${n}, ${f.region}`; };

export function collectorRoute(f, via) {
  const c = collectorOf(f.region);
  return { to: c.email, cc: '', label: `जिल्हाधिकारी, ${f.region}`, salute: `जिल्हाधिकारी,\n${f.region}`, source: c.source, via };
}
/** नागरी सुविधा: महापालिका, नगरपरिषद (जिल्हाधिकाऱ्यांमार्फत) किंवा ग्रामपंचायत (जिल्हा परिषदेमार्फत) */
export function bodyRoute(f) {
  const d = DISTRICTS[f.region], c = cityOf(f);
  if (c) return { to: c.email, cc: d.collector, label: `${bodyName(f)}, आयुक्त (प्रत: जिल्हाधिकारी)`, salute: `आयुक्त,\n${bodyName(f)}`, source: c.source, lawful: true };
  if (f.city === VILLAGE) return { to: d.zp, cc: d.collector, label: `जिल्हा परिषद, ${f.region} (प्रत: जिल्हाधिकारी)`, salute: `मुख्य कार्यकारी अधिकारी,\nजिल्हा परिषद, ${f.region}`, source: S, via: 'ग्रामपंचायतीला', lawful: true };
  return { ...collectorRoute(f, 'नगरपरिषदेला'), lawful: true };
}
export function policeRoute(f) {
  const c = cityOf(f), p = c?.cp && CP[c.cp];
  if (p) return { to: p[0] || `cp.${c.cp}@mahapolice.gov.in`, cc: '', label: p[1], salute: `पोलीस आयुक्त,\n${p[1].replace(' पोलीस आयुक्त', '')}`, source: p[2] ?? S };
  return { to: DISTRICTS[f.region].sp, cc: '', label: `पोलीस अधीक्षक, ${f.region}`, salute: `पोलीस अधीक्षक,\n${f.region}`, source: S };
}
export const zpRoute = (f) => ({ to: DISTRICTS[f.region].zp, cc: DISTRICTS[f.region].collector, label: `जिल्हा परिषद, ${f.region}, शिक्षण विभाग (प्रत: जिल्हाधिकारी)`, salute: `मुख्य कार्यकारी अधिकारी (शिक्षण विभाग),\nजिल्हा परिषद, ${f.region}`, source: S });

/** "राज्य सरकार" यादी: मुंबईत सर्व कार्यालयं, बाहेर जिल्ह्यातली मुख्य कार्यालयं आणि मंत्रालयीन विभाग */
export const officesFor = (region) => (!DISTRICTS[region] ? OFFICES : [[`${region} जिल्हा`, [
  { name: `जिल्हाधिकारी कार्यालय, ${region}`, en: 'collector', district: region },
  { name: `जिल्हा परिषद, ${region}`, en: 'zp zilla parishad', district: region, email: DISTRICTS[region].zp, source: S, statutory: true },
  { name: `पोलीस अधीक्षक कार्यालय, ${region}`, en: 'police sp', district: region, email: DISTRICTS[region].sp, source: S },
  ...[...new Set(CITIES.filter((c) => c.district === region && c.cp).map((c) => c.cp))].map((k) => ({ name: `${CP[k][1]} कार्यालय`, en: 'police commissioner', district: region, email: CP[k][0] || `cp.${k}@mahapolice.gov.in`, source: CP[k][2] ?? S })),
]], OFFICES.at(-1)]);
export const findOffice = (name, region) => officesFor(region).flatMap(([, l]) => l).find((o) => o.name === name);
const norm = (t) => fold(t).replace(/[\s.,()]+/g, ' ').trim();
/** नावातला किंवा इंग्रजी शब्द टाकून शोध */
export const searchOffices = (q, region) => { const w = norm(q).split(' ').filter(Boolean); return officesFor(region).map(([g, l]) => [g, l.filter((o) => { const t = norm(`${o.name} ${o.en ?? ''}`); return w.every((x) => t.includes(x)); })]).filter(([, l]) => l.length); };
