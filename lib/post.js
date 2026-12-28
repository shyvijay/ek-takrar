import { area, fmt, localDate, route, usesWard } from './complaint.js';
import { topicIssue } from './topics.js';

export const X_MAX = 280;
// X खाती: ईमेल → खातं. फक्त तीच, ज्यांच्या प्रोफाइलवर अधिकृत असल्याचं लिहिलं आहे किंवा सरकारी संकेतस्थळाची लिंक आहे (तपासणी: २८ डिसेंबर २०२६).
// बाकी विभागांचा टॅग वापरकर्ता स्वतः जोडतो; अंदाज कधीही नाही. दोन खाती सापडली किंवा खात्री झाली नाही ती मुद्दाम वगळली आहेत.
const LIST = {
  'customercare@mahadiscom.in': '@MSEDCL', 'helpdesk.mumbaielectricity@adani.com': '@Adani_Elec_Mum', 'transport@bestundertaking.com': '@myBESTBus', 'gmtraffic@msrtc.gov.in': '@msrtcofficial',
  'mc@thanecity.gov.in': '@TMCaTweetAway', 'commissioner@nmmc.gov.in': '@NMMConline', 'commissionerkdmc@gmail.com': '@KDMCOfficial', 'mbmc.commissioner@gmail.com': '@My_MBMC', 'vasaivirarcorporation@yahoo.com': '@vvcmc_official',
  'commissioner@bncmc.gov.in': '@bncmcbhiwandi', 'commissioner@umc.gov.in': '@DeptMunicipal', 'feedback@punecorporation.org': '@PMCPune', 'sarathi@pcmcindia.gov.in': '@pcmcindiagovin', 'mconagpur@gov.in': '@ngpnmc',
  'commissioner@nmc.gov.in': '@my_nmc', 'commissioner@solapurcorporation.in': '@smcsolapur', 'amravaticorporation@yahoo.in': '@amcamravati', 'dmc.dyadm@gmail.com': '@Dmc_dhule', 'commissioner@nwcmc.gov.in': '@nwmcnanded', 'mclatur@gmail.com': '@CityLatur', 'mlgmmc@gmail.com': '@Malegaon_MCorp',
  ...at('mahapolice.gov.in', { 'cp.mumbai': 'MumbaiPolice', 'cp.thane': 'ThaneCityPolice', 'cp.navimumbai': 'Navimumpolice', 'cp.pune': 'PuneCityPolice', 'cp.nagpur': 'NagpurPolice', 'cp.nashik': 'nashikpolice', 'cp.amravati': 'AmtCityPolice', 'cp.mb-vv': 'MBVVPOLICE',
    'sp.satara': 'SataraPolice', 'sp.sangli': 'spsangli', 'sp.kolhapur': 'KOLHAPUR_POLICE', 'sp.pune.r': 'puneruralpolice', 'sp.raigad': 'RaigadPolice', 'sp.ratnagiri': 'RatnagiriPolice', 'sp.palghar': 'Palghar_Police', 'sp.thane.r': 'Thane_R_Police',
    'sp.nashik.r': 'SPNashikRural', 'sp.solapur.r': 'SpSolapurRural', 'sp.yavatmal': 'yavatmalpolice', 'sp.buldhana': 'buldhanapolice1', 'sp.beed': 'BEEDPOLICE', 'sp.akola': 'AkolaPolice', 'sp.chandrapur': 'SPChandrapur' }),
  'cp.pcpc-mh@gov.in': '@PCcityPolice',
  ...at('maharashtra.gov.in', { 'collector.pune': 'collectorpune1', 'collector.amravati': 'amravati_dc', 'collector.yavatmal': 'yavatmalgov', 'collector.nanded': 'collectornanded', 'collector.dharashiv': 'Osmanabad_DM', 'collector.latur': 'LaturDm', 'collector.parbhani': 'CollectorParbh1',
    'collector.satara': 'CollectorSatara', 'collector.sangli': 'collectorsangli', 'collector.raigad': 'CollectorRaigad', 'collector.beed': 'CollectorBeed', 'collector.jalgaon': 'JalgaonDM', 'collector.chsambhajinagar': 'DMAurangabadMH', 'collector.chandrapur': 'collectorchanda' }),
};
export const HANDLES = LIST;
function at(domain, o) { return Object.fromEntries(Object.entries(o).map(([k, v]) => [`${k}@${domain}`, `@${v}`])); }
// K/North आणि P/East या नव्या वॉर्डांची खाती सापडली नाहीत (तपासणी: २८ डिसेंबर २०२६); तिथे फक्त @mybmc
const NO_ACCOUNT = ['K/North', 'P/East'];
/** 'K/West' → @mybmcWardKW */
export const wardHandle = (ward) => { const [a, side = ''] = ward.split('/'); return ward && !NO_ACCOUNT.includes(ward) ? `@mybmcWard${a}${side[0] ?? ''}` : ''; };
export const handleFor = (to = '', ward = '') => { return to.endsWith('@mcgm.gov.in') ? ['@mybmc', wardHandle(ward)].filter(Boolean).join(' ') : HANDLES[to] ?? ''; };
const ASK = { office: 'कृपया संबंधित मजकूर मराठीत उपलब्ध करून द्यावा', shop: 'कृपया पाहणी करून नियमानुसार कार्यवाही करावी', school: 'कृपया चौकशी करून नियमानुसार कार्यवाही करावी', central: 'कृपया ही माहिती मराठीतही उपलब्ध करून द्यावी' };
/** X मोजतो तसं: देवनागरीतलं प्रत्येक चिन्ह (मात्रा धरून) एक */
export const size = (t) => [...t.normalize('NFC')].length;

/** जाहीर पोस्ट. नाव, पत्ता, तपशील आणि नकाशाची लिंक मुद्दाम घेत नाही. */
export function postText(via, type, f, { tag = true } = {}) {
  const { to, x } = route(type, f), who = via === 'x' && tag && (x ?? handleFor(to, usesWard(type, f) ? f.ward : ''));
  const ask = type === 'civic' ? topicIssue(f)?.ask : ASK[type] ?? ASK.central;
  const lines = [`${f.issue}: ${[f.place.trim(), area(type, f)].filter(Boolean).join(', ')}`, `तारीख: ${fmt(localDate(f.date))}`, ask && `${ask}.`];
  // टॅग शेवटी: @ ने सुरू होणारी पोस्ट X सगळ्यांना दाखवत नाही
  const join = (l) => [...l, who].filter(Boolean).join('\n');
  const full = join(lines);
  return via === 'x' && size(full) > X_MAX ? join(lines.slice(0, 2)) : full;
}
export const xUrl = (text) => `https://x.com/intent/post?text=${encodeURIComponent(text)}`;
export const FACEBOOK = 'https://www.facebook.com/';
