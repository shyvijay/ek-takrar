import { wording } from './wording.js';
import { ASK, area, fmt, localDate, route, usesWard } from './complaint.js';
import { topicIssue } from './topics.js';

export const X_MAX = 280;
// X खाती: ईमेल → खातं. X प्रोफाइलच्या शोधातून तपासली, २९ डिसेंबर २०२६ (सर्व खाती पुन्हा). फक्त तीच, ज्यांच्या प्रोफाइलवर अधिकृत असल्याचं किंवा विभागाचं
// स्वतःचं वर्णन आहे, सरकारी संकेतस्थळाची लिंक आहे, किंवा जिल्हा माहिती कार्यालय त्यांना टॅग करतं. अंदाज कधीही नाही.
// मुद्दाम वगळली, दोन खाती सापडली म्हणून: सांगली जि.प., अकोला जिल्हाधिकारी, माहिती तंत्रज्ञान.
// दोन खाती होती, पण एकच चालू आहे: कोल्हापूर (KolhapurMunici1 नाही), चंद्रपूर (CMCchandrapur नाही), सांगली (smkcsng नाही) मनपा, उच्च शिक्षण (htedu_ नाही).
// पुणे जिल्हाधिकारी: pune.gov.in वर दिलेलं खातं (जुनी collectorpune1, CollectorPune नाहीत).
// जिल्ह्याच्या संकेतस्थळावर तेच खातं: नाशिक, अमरावती, छ. संभाजीनगर, बीड, कोल्हापूर, लातूर, पालघर, रायगड, वर्धा जिल्हाधिकारी.
// मुंबई शहर, मुंबई उपनगर, नंदुरबार जिल्हाधिकारी: जिल्ह्याच्या संकेतस्थळावरून; X वर खातं असल्याची खात्री केली (जुनी CMumbaicity, CollectorMsd नाहीत).
// बंद दिसलं म्हणून: जालना जिल्हाधिकारी (२०१६ चं एकच ट्वीट).
// खात्री झाली नाही म्हणून: चंद्रपूर, परभणी, जळगाव, हिंगोली जि.प.; सहकार, ऊर्जा, पाणीपुरवठा, अन्न पुरवठा विभाग.
const LIST = {
  'electric@bestundertaking.com': '@myBESTElectric', 'customercare@tatapower.com': '@TATAPower_Mum', 'comm@kolhapurcorporation.gov.in': '@KolhapurKmc', 'com.chandrapur@gmail.com': '@ChandrapurC',
  'it.nagar@amc.gov.in': '@AmcNagar', 'comcjalna@gmail.com': '@mcjalna', 'smkcorporation@gmail.com': '@SangliSmkc',
  'customercare@mahadiscom.in': '@MSEDCL', 'helpdesk.mumbaielectricity@adani.com': '@Adani_Elec_Mum', 'transport@bestundertaking.com': '@myBESTBus', 'gmtraffic@msrtc.gov.in': '@msrtcofficial',
  'mc@thanecity.gov.in': '@TMCaTweetAway', 'commissioner@nmmc.gov.in': '@NMMConline', 'commissionerkdmc@gmail.com': '@KDMCOfficial', 'mbmc.commissioner@gmail.com': '@My_MBMC', 'vasaivirarcorporation@yahoo.com': '@vvcmc_official',
  'commissioner@bncmc.gov.in': '@bncmcbhiwandi', 'commissioner@umc.gov.in': '@DeptMunicipal', 'feedback@punecorporation.org': '@PMCPune', 'sarathi@pcmcindia.gov.in': '@pcmcindiagovin', 'mconagpur@gov.in': '@ngpnmc',
  'commissioner@nmc.gov.in': '@my_nmc', 'commissioner@solapurcorporation.in': '@smcsolapur', 'amravaticorporation@yahoo.in': '@amcamravati', 'dmc.dyadm@gmail.com': '@Dmc_dhule', 'commissioner@nwcmc.gov.in': '@nwmcnanded', 'mclatur@gmail.com': '@CityLatur', 'mlgmmc@gmail.com': '@Malegaon_MCorp',
  'amcakola@yahoo.co.in': '@AkolaMunicipal', 'panvelcorporation@gmail.com': '@PanvelCorp', 'jcmcjalgaon@gmail.com': '@JCMC_DIGITAL', 'contact@aurangabadmahapalika.org': '@commr_csmc',
  'dg.dgipr-mh@nic.in': '@MahaDGIPR', 'dig.mumbai@igrmaharashtra.gov.in': '@IGR_Maharashtra',
  ...at('mahapolice.gov.in', { 'cp.mumbai': 'MumbaiPolice', 'cp.thane': 'ThaneCityPolice', 'cp.navimumbai': 'Navimumpolice', 'cp.pune': 'PuneCityPolice', 'cp.nagpur': 'NagpurPolice', 'cp.nashik': 'nashikpolice', 'cp.amravati': 'AmtCityPolice', 'cp.mb-vv': 'MBVVPOLICE', 'cp.solapur': 'solapurpolice', 'cp.aurangabad': 'CSNCityPolice',
    'sp.satara': 'SataraPolice', 'sp.sangli': 'spsangli', 'sp.kolhapur': 'KOLHAPUR_POLICE', 'sp.pune.r': 'puneruralpolice', 'sp.raigad': 'RaigadPolice', 'sp.ratnagiri': 'RatnagiriPolice', 'sp.palghar': 'Palghar_Police', 'sp.thane.r': 'Thane_R_Police',
    'sp.nashik.r': 'SPNashikRural', 'sp.solapur.r': 'SpSolapurRural', 'sp.yavatmal': 'yavatmalpolice', 'sp.buldhana': 'buldhanapolice1', 'sp.beed': 'BEEDPOLICE', 'sp.akola': 'AkolaPolice', 'sp.chandrapur': 'SPChandrapur',
    'sp.amravati.r': 'AmtRuralPolice', 'sp.ahmednagar': 'NagarPolice', 'sp.gadchiroli': 'SP_GADCHIROLI', 'sp.gondia': 'Gondiapolice', 'sp.jalgaon': 'JalgaonPolice', 'sp.jalna': 'sp_jalna', 'sp.osmanabad': 'OsmanabadPolice', 'sp.dhule': 'SpDhule', 'sp.nandurbar': 'NANDURBARPOLICE',
    'sp.nanded': 'NandedPolice', 'sp.nagpur.r': 'SPNagpurrural', 'sp.parbhani': 'Parbhani_Police', 'sp.bhandara': 'BhandaraPolice', 'sp.latur': 'LaturPolice', 'sp.wardha': 'WardhaPolice', 'sp.washim': 'SP_Washim', 'sp.sindhudurg': 'Sindhudurg_SP', 'sp.hingoli': 'HingoliSp' }),
  'cp.pcpc-mh@gov.in': '@PCcityPolice',
  ...at('maharashtra.gov.in', { 'collector.pune': 'collector_pune', 'collector.amravati': 'amravati_dc', 'collector.yavatmal': 'yavatmalgov', 'collector.nanded': 'collectornanded', 'collector.dharashiv': 'Osmanabad_DM', 'collector.latur': 'LaturDm', 'collector.parbhani': 'CollectorParbh1',
    'collector.satara': 'sataracollector', 'collector.sangli': 'collectorsangli', 'collector.raigad': 'CollectorRaigad', 'collector.beed': 'CollectorBeed', 'collector.jalgaon': 'JalgaonDM', 'collector.chsambhajinagar': 'DMAurangabadMH', 'collector.chandrapur': 'collectorchanda',
    'collector.kolhapur': 'CollectorKolha1', 'collector.gondia': 'CollectorGondia', 'collector.thane': 'ThaneCollector', 'collector.palghar': 'collectorpal', 'collector.ratnagiri': 'DMRatnagiri', 'collector.wardha': 'DistWardha', 'collector.nashik': 'CollectorNashik', 'collector.nagpur': 'CollectorNagpur', 'collector.bhandara': 'collectbhandara', 'collector.nandurbar': 'DC_Nandurbar', 'collector.mumbaicity': 'COMumbaicity', 'collector.mumbaisuburb': 'MSDCollector', 'collector.gadchiroli': 'DM_GADCHIROLI',
    // जिल्हा परिषदा
    'ceozp.akola': 'ceozpakola', 'ceozp.amravati': 'zpamravati1', 'ceozp.pune': 'PuneZp', 'ceozp.nashik': 'zpnashik', 'ceozp.thane': 'ceozpthane', 'ceozp.nagpur': 'ZPNagpur', 'ceozp.nanded': 'CeoNanded', 'ceozp.satara': 'SataraZilla', 'ceozp.wardha': 'WardhaZP', 'ceozp.latur': 'ZPlatur',
    'ceozp.raigad': 'rzp_itcell', 'ceozp.palghar': 'PalgharCEO', 'ceozp.solapur': 'zpsolapur', 'ceozp.aurangabad': 'zpcsnofficial', 'ceozp.ratnagiri': 'zpratnagiri', 'ceozp.nandurbar': 'zpndbr', 'ceozp.dhule': 'dhulezp', 'ceozp.yavatmal': 'zpyavatmal', 'coud.ichalkaranji': 'Ichalkaranji_MC',
    // मंत्रालयीन विभाग
    'psec.revenue': 'maharevenue', 'psec.ud1': 'MAHA_UDD', 'acs.agri': 'AgriDeptGoM', 'psec.mdd': 'MddMaharashtra', 'acs.pwd': 'mahapwdofficial', 'acs.transport': 'TransportofMAHA', 'psec.socjustice': 'mahasjsa', 'psec.wchd': 'MahaWCD', 'sec.forest': 'MahaForest', 'sec.industry': 'SecIndustry_GoM',
    'sec.textile': 'MahaTextile', 'sec.vjntpbcsbcw': 'OBBWD_Maha', 'sec.dkv': 'DivyangkalyanMH', 'sec.wcd': 'SWCDepartment', 'psec.pubhealth': 'healthdeptMH', 'sec.marathi': 'BhashaMarathi', 'psec.adf': 'Dept_of_AHD_MH', 'psec.sded': 'GoM_SEEID', 'psec.tourism': 'maha_tourism',
    'psec.higheredu': 'htedmaharashtra', 'psec.env': 'EnvironmentMaha', 'sec.tribal': 'mahatribes', 'psec.excise': 'excise_state' }),
};
export const HANDLES = LIST;
function at(domain, o) { return Object.fromEntries(Object.entries(o).map(([k, v]) => [`${k}@${domain}`, `@${v}`])); }
// K/North आणि P/East या नव्या वॉर्डांची खाती सापडली नाहीत (तपासणी: २८ डिसेंबर २०२६); तिथे फक्त @mybmc
const NO_ACCOUNT = ['K/North', 'P/East'];
/** 'K/West' → @mybmcWardKW */
export const wardHandle = (ward) => { const [a, side = ''] = ward.split('/'); return ward && !NO_ACCOUNT.includes(ward) ? `@mybmcWard${a}${side[0] ?? ''}` : ''; };
export const handleFor = (to = '', ward = '') => { return to.endsWith('@mcgm.gov.in') ? ['@mybmc', wardHandle(ward)].filter(Boolean).join(' ') : HANDLES[to] ?? ''; };
/** X मोजतो तसं: देवनागरीतलं प्रत्येक चिन्ह (मात्रा धरून) एक */
export const size = (t) => [...t.normalize('NFC')].length;

/** जाहीर पोस्ट. नाव, पत्ता, तपशील आणि नकाशाची लिंक मुद्दाम घेत नाही. */
export function postText(type, f, { tag = true } = {}) {
  const { to, x } = route(type, f), who = tag && (x ?? handleFor(to, usesWard(type, f) ? f.ward : ''));
  const ask = type === 'civic' ? topicIssue(f)?.ask : ASK[type] ?? wording(f.v).need;
  const lines = [wording(f.v).post(f.issue, [f.place.trim(), area(type, f)].filter(Boolean).join(', ')), `तारीख: ${fmt(localDate(f.date))}`, ask && `${ask}.`];
  // टॅग शेवटी: @ ने सुरू होणारी पोस्ट X सगळ्यांना दाखवत नाही
  const join = (l) => [...l, who].filter(Boolean).join('\n');
  const full = join(lines);
  return size(full) > X_MAX ? join(lines.slice(0, 2)) : full;
}
export const xUrl = (text) => `https://x.com/intent/post?text=${encodeURIComponent(text)}`;
