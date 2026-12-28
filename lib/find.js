// लांब याद्यांसाठी शोध: एका वेळी जास्तीत जास्त चार पर्याय दिसतात.
import { fold } from './fold.js';
import { CITIES, COUNCIL, MUMBAI, REGIONS, VILLAGE } from './state.js';
import { WARDS } from './directory.js';
import { orgsFor } from './central.js';

export const MAX = 4;
const flat = (t) => fold(t).replace(/[\s.,\-/()]/g, '');
const EN = { मुंबई: 'mumbai bombay', अकोला: 'akola', अमरावती: 'amravati', अहिल्यानगर: 'ahilyanagar ahmednagar अहमदनगर', कोल्हापूर: 'kolhapur', गडचिरोली: 'gadchiroli', गोंदिया: 'gondia', चंद्रपूर: 'chandrapur', 'छत्रपती संभाजीनगर': 'sambhajinagar aurangabad औरंगाबाद संभाजीनगर', जळगाव: 'jalgaon', जालना: 'jalna', ठाणे: 'thane', धाराशिव: 'dharashiv osmanabad उस्मानाबाद', धुळे: 'dhule', नंदुरबार: 'nandurbar', नांदेड: 'nanded', नागपूर: 'nagpur', नाशिक: 'nashik nasik', परभणी: 'parbhani', पालघर: 'palghar', पुणे: 'pune', बीड: 'beed bid', बुलढाणा: 'buldhana buldana बुलडाणा', भंडारा: 'bhandara', यवतमाळ: 'yavatmal', रत्नागिरी: 'ratnagiri', रायगड: 'raigad', लातूर: 'latur', वर्धा: 'wardha', वाशिम: 'washim', सांगली: 'sangli', सातारा: 'satara', सिंधुदुर्ग: 'sindhudurg', सोलापूर: 'solapur', हिंगोली: 'hingoli',
  इचलकरंजी: 'ichalkaranji', उल्हासनगर: 'ulhasnagar', 'कल्याण-डोंबिवली': 'kalyan dombivli डोंबिवली kdmc', 'नवी मुंबई': 'navi mumbai nmmc', 'नांदेड-वाघाळा': 'nanded waghala', पनवेल: 'panvel', 'पिंपरी-चिंचवड': 'pimpri chinchwad चिंचवड pcmc', 'भिवंडी-निजामपूर': 'bhiwandi', मालेगाव: 'malegaon', 'मीरा-भाईंदर': 'mira bhayandar भाईंदर', 'वसई-विरार': 'vasai virar विरार', 'सांगली-मिरज-कुपवाड': 'sangli miraj kupwad मिरज कुपवाड' };
const WARD_EN = { A: 'colaba fort churchgate csmt', B: 'dongri masjid', C: 'kalbadevi marine lines', D: 'grant road malabar hill', E: 'byculla', 'F/South': 'parel sewri', 'F/North': 'matunga sion शीव', 'G/South': 'worli prabhadevi', 'G/North': 'dadar dharavi mahim माहीम', 'H/East': 'bandra east santacruz', 'H/West': 'bandra west khar', 'K/East': 'andheri east vile parle', 'K/North': 'jogeshwari east', 'K/West': 'andheri west jogeshwari', L: 'kurla', 'M/East': 'govandi mankhurd', 'M/West': 'chembur', N: 'ghatkopar', 'P/East': 'malad east', 'P/North': 'malad west', 'P/South': 'goregaon', 'R/Central': 'borivali', 'R/North': 'dahisar', 'R/South': 'kandivali', S: 'bhandup vikhroli powai पवई', T: 'mulund' };
const ORG_EN = { bb: 'central mumbai', bct: 'western mumbai central', pa: 'central pune', sur: 'central solapur', bsl: 'central bhusawal', ngp: 'central nagpur', ned: 'south central nanded', sc: 'south central secunderabad', hyb: 'south central hyderabad', nag: 'south east central secr nagpur', kr: 'konkan', sbi: 'state bank', bom: 'bank of maharashtra', bob: 'bank of baroda', canara: 'canara' };
// शोधण्याआधी दिसणारे जिल्हे
const FIRST = [MUMBAI, 'ठाणे', 'पुणे', 'नागपूर'];

// पर्याय: { v, t: दिसणारं नाव, k: शोधाचे इतर शब्द, pin: नेहमी दिसणारा }
export const DISTRICT_LIST = [...FIRST, ...REGIONS.filter((r) => !FIRST.includes(r))].map((v) => ({ v, t: v === MUMBAI ? 'मुंबई (शहर आणि उपनगर)' : v, k: EN[v] }));
export const cityList = (region) => [...CITIES.filter((c) => c.district === region).map((c) => ({ v: c.name, t: `${c.name} महानगरपालिका`, k: EN[c.name] })), { v: COUNCIL, t: 'नगरपरिषद किंवा नगरपंचायत', pin: true }, { v: VILLAGE, t: 'ग्रामपंचायत (गाव)', pin: true }];
export const WARD_LIST = WARDS.map(([v, , at]) => ({ v, t: `${v}: ${at}`, k: WARD_EN[v] }));
export const orgList = (type, region) => orgsFor(type, region).flat().map(([v, t]) => ({ v, t, k: ORG_EN[v], pin: v === 'other' }));

/** जास्तीत जास्त चार पर्याय. शब्दाच्या सुरुवातीला जुळणारे आधी; pin असलेले शोधात नसले तरी शेवटी राहतात. */
export function findIn(list, q = '', max = MAX) {
  const w = flat(q), pins = list.filter((o) => o.pin), rest = list.filter((o) => !o.pin);
  const words = (o) => [flat(o.t), ...`${o.t} ${o.k ?? ''}`.split(/[\s,:()\-]+/).map(flat)].filter(Boolean);
  const rank = (o) => (w && flat(o.v) === w ? -1 : !w || words(o).some((x) => x.startsWith(w)) ? 0 : flat(`${o.t}${o.k ?? ''}`).includes(w) ? 1 : 2);
  const hits = rest.map((o) => [rank(o), o]).filter(([n]) => n < 2).sort((a, b) => a[0] - b[0]).map(([, o]) => o);
  return { shown: [...hits.slice(0, max - pins.length), ...pins], more: Math.max(0, hits.length - (max - pins.length)), none: !hits.length };
}
/** गटांच्या यादीतले पहिले चार */
export function firstFew(groups, max = MAX) {
  let left = max; const total = groups.reduce((n, [, l]) => n + l.length, 0);
  const shown = groups.map(([g, l]) => { const take = l.slice(0, left); left -= take.length; return [g, take]; }).filter(([, l]) => l.length);
  return { shown, more: Math.max(0, total - max) };
}
