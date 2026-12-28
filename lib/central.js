// रेल्वे, बँक आणि पोस्ट: फक्त मराठी वापराबाबतच्या तक्रारी. स्रोत २८ डिसेंबर २०२६ ला बघितले.
import { MUMBAI } from './state.js';

const src = (name, url) => ({ name, url, checked: '2026-12-28' });
const RAIL = 'रेल्वेच्या स्थानक चिन्हफलक मार्गदर्शक सूचनांनुसार (मार्च २०२३) हिंदीभाषक नसलेल्या राज्यांत फलकांवरील माहिती प्रादेशिक भाषा, हिंदी आणि इंग्रजी या क्रमाने असावी.';
const RBI = 'भारतीय रिझर्व्ह बँकेच्या Commercial Banks – Responsible Business Conduct Directions, 2025 नुसार';
const i = (name, law) => ({ name, law });

/** मराठीबाबत स्पष्ट लेखी नियम सापडला तिथेच law; बाकी ठिकाणी फक्त विनंती. */
export const CENTRAL_TYPES = {
  rail: { name: 'रेल्वे', desc: 'फलक, घोषणा किंवा सूचना मराठीत नाहीत', place: 'स्थानकाचं किंवा गाडीचं नाव', hint: 'उदा. दादर स्थानक', org: 'रेल्वे विभाग',
    issues: [i('स्थानकावरचे फलक मराठीत नाहीत', RAIL), i('घोषणा मराठीत होत नाहीत'), i('अर्ज किंवा सूचना मराठीत नाहीत'), i('ॲप किंवा संकेतस्थळ मराठीत नाही')] },
  bank: { name: 'बँक', desc: 'फॉर्म, पासबुक किंवा फलक मराठीत नाहीत', place: 'बँकेचं आणि शाखेचं नाव', hint: 'उदा. SBI, दादर पश्चिम शाखा', org: 'बँक',
    issues: [i('फॉर्म, स्लिप किंवा पासबुक मराठीत नाही', `${RBI} खातं उघडण्याचे अर्ज, पैसे भरण्याच्या स्लिप, पासबुक आणि इतर छापील साहित्य इंग्रजी, हिंदी आणि प्रादेशिक भाषेत उपलब्ध करणे आवश्यक आहे.`),
      i('सूचना फलक मराठीत नाही', `${RBI} हिंदीभाषक नसलेल्या राज्यांत शाखेतील सूचना फलक त्रैभाषिक असणे आवश्यक आहे.`), i('ATM किंवा ॲपमध्ये मराठी नाही'), i('संदेश किंवा पत्रं मराठीत मिळत नाहीत')] },
  post: { name: 'पोस्ट ऑफिस', desc: 'फॉर्म, फलक किंवा सूचना मराठीत नाहीत', place: 'पोस्ट ऑफिसचं नाव', hint: 'उदा. पुणे मुख्य टपाल कार्यालय', org: 'कार्यालय',
    issues: [i('फॉर्म मराठीत नाहीत'), i('फलक किंवा सूचना मराठीत नाहीत'), i('ॲप किंवा संकेतस्थळ मराठीत नाही')] },
};
export const isCentral = (type) => type in CENTRAL_TYPES;

const DIR = 'https://dir.railnet.gov.in/wiki/';
const cr = (id, city) => ({ id, name: `मध्य रेल्वे, ${city} विभाग`, to: `drm@${id}.railnet.gov.in`, cc: 'gm@cr.railnet.gov.in', x: '@Central_Railway', source: src('रेल्वे बोर्ड निर्देशिका, मध्य रेल्वे', `${DIR}cr_dmd`) });
const RAIL_FIND = 'https://railmadad.indianrailways.gov.in', POST_FIND = 'https://www.indiapost.gov.in/grievance-redressal/file-a-complaint';
// to नसेल तर अधिकृत ईमेल पडताळता आलेला नाही; वापरकर्ता स्वतः टाकतो. find: तो शोधायचं अधिकृत पान.
const ORGS = {
  rail: [cr('bb', 'मुंबई'), { id: 'bct', name: 'पश्चिम रेल्वे, मुंबई सेंट्रल विभाग', to: 'drm@bct.railnet.gov.in', cc: 'gm@wr.railnet.gov.in', x: '@WesternRly', source: src('रेल्वे बोर्ड निर्देशिका, पश्चिम रेल्वे', `${DIR}wr_dmd`) },
    cr('pa', 'पुणे'), cr('sur', 'सोलापूर'), cr('bsl', 'भुसावळ'), cr('ngp', 'नागपूर'),
    { id: 'ned', name: 'दक्षिण मध्य रेल्वे, नांदेड विभाग', to: 'srdcm@ned.railnet.gov.in', x: '@SCRailwayIndia', officer: 'वरिष्ठ विभागीय वाणिज्य व्यवस्थापक', source: src('दक्षिण मध्य रेल्वे, नांदेड वाणिज्य शाखा', 'https://scr.indianrailways.gov.in/view_section.jsp?lang=0&id=0%2C1%2C291%2C356%2C1130') },
    { id: 'nag', name: 'दक्षिण पूर्व मध्य रेल्वे, नागपूर विभाग', x: '@drmngpsecr', find: RAIL_FIND }, { id: 'kr', name: 'कोकण रेल्वे', x: '@KonkanRailway', officer: 'व्यवस्थापकीय संचालक', find: RAIL_FIND }],
  bank: [{ id: 'sbi', name: 'भारतीय स्टेट बँक (SBI)', x: '@OfficialSBICare', source: src('SBI, संपर्क', 'https://sbi.bank.in/web/customer-care/contact-us') },
    { id: 'bom', name: 'बँक ऑफ महाराष्ट्र', x: '@mahabank' }, { id: 'bob', name: 'बँक ऑफ बडोदा', x: '@bankofbaroda' }, { id: 'canara', name: 'कॅनरा बँक', x: '@canarabank' }, { id: 'other', name: 'इतर राष्ट्रीय किंवा खासगी बँक', bare: true }],
  post: [{ id: 'mh', name: 'महाराष्ट्र डाक परिमंडळ', x: '@cpmgmaharashtra', officer: 'मुख्य पोस्टमास्टर जनरल', find: POST_FIND }],
};
// जिल्ह्यातून जाणारे रेल्वे विभाग (ढोबळ). सीमा बदलतात, म्हणून मुंबईबाहेर बाकीचे विभागही "इतर" मध्ये दिसतात.
const NEAR = Object.fromEntries(Object.entries({
  'bb bct': [MUMBAI, 'ठाणे', 'पालघर'], 'bb kr': ['रायगड'], kr: ['रत्नागिरी', 'सिंधुदुर्ग'], 'pa sur bb': ['पुणे'], pa: ['सातारा', 'कोल्हापूर'], 'pa sur': ['सांगली', 'अहिल्यानगर'], sur: ['सोलापूर', 'धाराशिव'], 'sur ned': ['लातूर', 'बीड'],
  'bsl bb ned': ['नाशिक'], 'bsl bct': ['धुळे', 'जळगाव'], bct: ['नंदुरबार'], ned: ['छत्रपती संभाजीनगर', 'जालना', 'परभणी', 'हिंगोली', 'नांदेड'], 'bsl ned': ['अकोला', 'वाशिम'], bsl: ['बुलढाणा'], 'bsl ngp': ['अमरावती'], 'ngp bsl ned': ['यवतमाळ'],
  ngp: ['वर्धा'], 'ngp nag': ['नागपूर', 'चंद्रपूर'], nag: ['भंडारा', 'गोंदिया', 'गडचिरोली'],
}).flatMap(([ids, l]) => l.map((d) => [d, ids.split(' ')])));
const pair = (o) => [o.id, o.name];
/** [या जिल्ह्यातले, इतर] */
export function orgsFor(type, region) {
  if (type !== 'rail') return [ORGS[type].map(pair), []];
  const near = NEAR[region] ?? [];
  return [near.map((id) => pair(ORGS.rail.find((o) => o.id === id))), region === MUMBAI ? [] : ORGS.rail.filter((o) => !near.includes(o.id)).map(pair)];
}
/** एकच पर्याय असेल तर तो आपोआप */
export const firstOrg = (type, region) => { if (!ORGS[type]) return ''; const [near] = orgsFor(type, region); return near.length === 1 ? near[0][0] : ''; };

export function centralRoute(type, f) {
  const o = ORGS[type].find((x) => x.id === f.org);
  if (!o) return { to: '', cc: '', label: '', salute: `(${CENTRAL_TYPES[type].org})`, source: null };
  // SBI: मुंबई मेट्रो आणि महाराष्ट्र अशी दोन मंडळं आहेत
  const to = o.id === 'sbi' ? `agmcustomer.${f.region === MUMBAI ? 'lhomum' : 'lhomah'}@sbi.co.in` : o.to ?? '';
  const officer = o.officer ?? (type === 'rail' ? 'मंडल रेल्वे व्यवस्थापक' : 'ग्राहक तक्रार निवारण अधिकारी');
  return { to, cc: o.cc ?? '', label: o.name, salute: `${officer},\n${o.bare ? f.place.trim() || '(बँकेचं नाव)' : o.name}`, source: o.source ?? null, x: o.x, find: o.find };
}
export const centralLaw = (type, f) => CENTRAL_TYPES[type]?.issues.find((x) => x.name === f.issue)?.law;
/** जतन केलेल्या नोंदीच्या विषयावरून प्रकार; टेबलात या तक्रारी 'office' म्हणून राहतात */
export const centralOf = (subject = '') => Object.keys(CENTRAL_TYPES).find((k) => subject.replace('[चाचणी] ', '').startsWith(`${CENTRAL_TYPES[k].name}: मराठी`));
export const CENTRAL_PORTAL = { rail: { name: 'RailMadad', url: RAIL_FIND }, bank: null, post: { name: 'CPGRAMS', url: 'https://pgportal.gov.in' } };
