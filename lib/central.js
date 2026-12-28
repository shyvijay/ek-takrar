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
// X: झोन आणि DRM दोघांनाही टॅग. DRM खाती X प्रोफाइलच्या शोधातून तपासली, २८ डिसेंबर २०२६.
const cr = (id, city, drm) => ({ id, name: `मध्य रेल्वे, ${city} विभाग`, to: `drm@${id}.railnet.gov.in`, cc: 'gm@cr.railnet.gov.in', x: `@Central_Railway ${drm}`, source: src('रेल्वे बोर्ड निर्देशिका, मध्य रेल्वे', `${DIR}cr_dmd`) });
const RAIL_FIND = 'https://railmadad.indianrailways.gov.in', POST_FIND = 'https://www.indiapost.gov.in/grievance-redressal/file-a-complaint';
// to नसेल तर अधिकृत ईमेल पडताळता आलेला नाही; वापरकर्ता स्वतः टाकतो. find: तो शोधायचं अधिकृत पान.
const ORGS = {
  rail: [cr('bb', 'मुंबई', '@drmmumbaicr'), { id: 'bct', name: 'पश्चिम रेल्वे, मुंबई सेंट्रल विभाग', to: 'drm@bct.railnet.gov.in', cc: 'gm@wr.railnet.gov.in', x: '@WesternRly @drmbct', source: src('रेल्वे बोर्ड निर्देशिका, पश्चिम रेल्वे', `${DIR}wr_dmd`) },
    cr('pa', 'पुणे', '@drmpune'), cr('sur', 'सोलापूर', '@DRMSolapur'), cr('bsl', 'भुसावळ', '@BhusavalDivn'), cr('ngp', 'नागपूर', '@drmcrngp'),
    { id: 'ned', name: 'दक्षिण मध्य रेल्वे, नांदेड विभाग', to: 'drm@ned.railnet.gov.in', cc: 'srdcm@ned.railnet.gov.in', x: '@SCRailwayIndia @drmned', source: src('रेल्वे बोर्ड निर्देशिका, दक्षिण मध्य रेल्वे', `${DIR}south_central-railway_dmd`) },
    { id: 'sc', name: 'दक्षिण मध्य रेल्वे, सिकंदराबाद विभाग', to: 'drm@sc.railnet.gov.in', x: '@SCRailwayIndia @drmsecunderabad', source: src('रेल्वे बोर्ड निर्देशिका, दक्षिण मध्य रेल्वे', `${DIR}south_central-railway_dmd`) }, { id: 'hyb', name: 'दक्षिण मध्य रेल्वे, हैदराबाद विभाग', to: 'drm@hyb.railnet.gov.in', x: '@SCRailwayIndia @drmhyb', source: src('रेल्वे बोर्ड निर्देशिका, दक्षिण मध्य रेल्वे', `${DIR}south_central-railway_dmd`) },
    { id: 'nag', name: 'दक्षिण पूर्व मध्य रेल्वे, नागपूर विभाग', to: 'drm@nag.railnet.gov.in', x: '@drmngpsecr', source: src('रेल्वे बोर्ड निर्देशिका, दक्षिण पूर्व मध्य रेल्वे', `${DIR}secr_dmd`) }, { id: 'kr', name: 'कोकण रेल्वे', x: '@KonkanRailway', officer: 'व्यवस्थापकीय संचालक', find: RAIL_FIND }],
  bank: [{ id: 'sbi', name: 'भारतीय स्टेट बँक (SBI)', x: '@OfficialSBICare', source: src('SBI, संपर्क', 'https://sbi.bank.in/web/customer-care/contact-us') },
    { id: 'bom', name: 'बँक ऑफ महाराष्ट्र', x: '@mahabank' }, { id: 'bob', name: 'बँक ऑफ बडोदा', x: '@bankofbaroda' }, { id: 'canara', name: 'कॅनरा बँक', x: '@canarabank' }, { id: 'other', name: 'इतर राष्ट्रीय किंवा खासगी बँक', bare: true }],
  post: [{ id: 'mh', name: 'महाराष्ट्र डाक परिमंडळ', x: '@cpmgmaharashtra', officer: 'मुख्य पोस्टमास्टर जनरल', find: POST_FIND }],
};
// जिल्हानिहाय रेल्वे विभाग आणि ओळखीची स्थानकं. स्रोत: RailGrid India (DataMeet) ची ८३५ स्थानकं, २८ डिसेंबर २०२६ ला जुळवली.
// मुंबईबाहेर बाकीचे विभागही "इतर" मध्ये दिसतात: सीमा बदलतात आणि डेटात काही स्थानकांचा विभाग नाही.
export const RAIL_MAP = Object.fromEntries(`मुंबई|bb भायखळा, घाटकोपर, मुलुंड|bct चर्चगेट, वांद्रे, अंधेरी
ठाणे|bb ठाणे, कल्याण, वाशी|bct मीरा रोड, भाईंदर
पालघर|bct विरार, पालघर, डहाणू रोड|bb जुचंद्र, कामण रोड
रायगड|bb पनवेल, कर्जत, पेण|kr माणगाव, कोलाड, वीर
रत्नागिरी|kr
सिंधुदुर्ग|kr
पुणे|pa पुणे, दौंड, जेजुरी|bb लोणावळा, खंडाळा|sur भिगवण, मळथण
सातारा|pa
कोल्हापूर|pa
सांगली|pa सांगली, मिरज, किर्लोस्करवाडी|sur कवठे महांकाळ, जत रोड, ढालगाव
सोलापूर|sur
धाराशिव|sur
लातूर|sur लातूर, मुरुड, हरंगुळ|sc लातूर रोड, उदगीर, चाकूर
बीड|pa बीड, नवी आष्टी, अमळनेर|sc परळी वैजनाथ, घाटनांदूर
अहिल्यानगर|pa
नाशिक|bsl नाशिक रोड, मनमाड, देवळाली|ned नगरसोल|bb इगतपुरी|pa येवला
धुळे|bsl धुळे, शिरूड|bct दोंडाईचा, शिंदखेडा, नरडाणा
जळगाव|bsl जळगाव, भुसावळ, चाळीसगाव|bct अमळनेर, धरणगाव, पाळधी
नंदुरबार|bct
छत्रपती संभाजीनगर|ned
जालना|ned
परभणी|ned
हिंगोली|ned
नांदेड|ned नांदेड, हिमायतनगर, हदगाव रोड|hyb धर्माबाद, उमरी, करखेली
बुलढाणा|bsl
अकोला|bsl अकोला, मूर्तिजापूर, पारस|ned बार्शीटाकळी, अकोट, शिवणी शिवापूर
वाशिम|ned
अमरावती|bsl अमरावती, बडनेरा, चांदूर बाजार|ngp धामणगाव, चांदूर रेल्वे, मोर्शी
यवतमाळ|ngp
वर्धा|ngp
नागपूर|ngp नागपूर, अजनी, बुटीबोरी|nag रामटेक, कामठी, कळमना
चंद्रपूर|ngp चंद्रपूर, बल्लारशाह, वरोरा|nag चांदा फोर्ट, मूल मारोडा, सिंदेवाही|sc माणिकगड, विरूर
भंडारा|nag
गोंदिया|nag
गडचिरोली|nag`.split('\n').map((l) => { const [d, ...v] = l.split('|'); return [d, v.map((x) => { const [, id, eg = ''] = /^(\S+) ?(.*)$/.exec(x); return { id, eg }; })]; }));
const pair = (o) => [o.id, o.name];
/** [या जिल्ह्यातले, इतर] */
export function orgsFor(type, region) {
  if (type !== 'rail') return [ORGS[type].map(pair), []];
  const near = RAIL_MAP[region] ?? [];
  return [near.map(({ id, eg }) => { const [v, name] = pair(ORGS.rail.find((o) => o.id === id)); return [v, eg ? `${name} (${eg})` : name]; }), region === MUMBAI ? [] : ORGS.rail.filter((o) => !near.some((x) => x.id === o.id)).map(pair)];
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
