// फक्त अधिकृत स्रोतात सापडलेले ईमेल. बदलताना SOURCES आणि CHECKED दोन्ही अपडेट करा.
export const CHECKED = '2026-12-27';
export const SOURCES = {
  diary: { name: 'BMC डायरी २०२६', url: 'https://mcgm.gov.in/irj/go/km/docs/documents/HomePage%20Data/BMC%20Diary/English%20Diary%202026.pdf' },
  city: { name: 'मुंबई शहर जिल्हाधिकारी कार्यालय', url: 'https://mumbaicity.gov.in/?p=1520' },
  suburb: { name: 'मुंबई उपनगर जिल्हाधिकारी कार्यालय', url: 'https://mumbaisuburban.gov.in/en/contact-us/' },
};
export const COLLECTORS = {
  'मुंबई शहर': { email: 'collector.mumbaicity@maharashtra.gov.in', source: SOURCES.city },
  'मुंबई उपनगर': { email: 'collector.mumbaisuburb@maharashtra.gov.in', source: SOURCES.suburb },
};
export const SHOPS_EMAIL = 'ci.se@mcgm.gov.in';
export const EDUCATION_EMAIL = 'eo01.edu@mcgm.gov.in';
// P/East: डायरीत P/North चाच पत्ता छापला आहे. फोनवर खात्री करणं बाकी.
// [वॉर्ड, ईमेल, परिसर (ढोबळ)]
export const WARDS = [
  ['A', 'ac.a@mcgm.gov.in', 'कुलाबा, फोर्ट'],
  ['B', 'ac.b@mcgm.gov.in', 'डोंगरी, मशीद बंदर'],
  ['C', 'ac.c@mcgm.gov.in', 'काळबादेवी, मरीन लाइन्स'],
  ['D', 'ac.d@mcgm.gov.in', 'ग्रँट रोड, मलबार हिल'],
  ['E', 'ac.e@mcgm.gov.in', 'भायखळा'],
  ['F/South', 'ac.fs@mcgm.gov.in', 'परळ, शिवडी'],
  ['F/North', 'ac.fn@mcgm.gov.in', 'माटुंगा, सायन'],
  ['G/South', 'ac.gs@mcgm.gov.in', 'वरळी, प्रभादेवी'],
  ['G/North', 'ac.gn@mcgm.gov.in', 'दादर, धारावी'],
  ['H/East', 'ac.heast@mcgm.gov.in', 'वांद्रे पूर्व, सांताक्रूझ पूर्व'],
  ['H/West', 'ac.hw@mcgm.gov.in', 'वांद्रे पश्चिम, खार'],
  ['K/East', 'ac.ke@mcgm.gov.in', 'अंधेरी पूर्व, विलेपार्ले पूर्व'],
  ['K/North', 'ac.kn@mcgm.gov.in', 'जोगेश्वरी पूर्व'],
  ['K/West', 'ac.kw@mcgm.gov.in', 'अंधेरी पश्चिम, जोगेश्वरी पश्चिम'],
  ['L', 'ac.l@mcgm.gov.in', 'कुर्ला'],
  ['M/East', 'ac.meast@mcgm.gov.in', 'गोवंडी, मानखुर्द'],
  ['M/West', 'ac.mw@mcgm.gov.in', 'चेंबूर'],
  ['N', 'ac.n@mcgm.gov.in', 'घाटकोपर'],
  ['P/East', 'ac.pn@mcgm.gov.in', 'मालाड पूर्व'],
  ['P/North', 'ac.pn@mcgm.gov.in', 'मालाड पश्चिम'],
  ['P/South', 'ac.ps@mcgm.gov.in', 'गोरेगाव'],
  ['R/Central', 'ac.rc@mcgm.gov.in', 'बोरिवली'],
  ['R/North', 'ac.rn@mcgm.gov.in', 'दहिसर'],
  ['R/South', 'ac.rs@mcgm.gov.in', 'कांदिवली'],
  ['S', 'ac.s@mcgm.gov.in', 'भांडुप, विक्रोळी'],
  ['T', 'ac.t@mcgm.gov.in', 'मुलुंड'],
];

SOURCES.tahsil = { name: 'मुंबई उपनगर जिल्हा संकेतस्थळ', url: 'https://mumbaisuburban.gov.in/en/divisions/tahsildar/' };
SOURCES.igr = { name: 'नोंदणी व मुद्रांक विभाग', url: 'https://igrmaharashtra.gov.in/pdf/documents/OfficesAddress/Mumbai.pdf' };
const CITY = 'मुंबई शहर', SUB = 'मुंबई उपनगर';
SOURCES.sarkar = { name: 'आपले सरकार, अधिकारी संपर्क', url: 'https://grievances.maharashtra.gov.in/mr/officer-contact' };
SOURCES.names = { name: 'शासन निर्णय संकेतस्थळ, विभागांची यादी', url: 'https://gr.maharashtra.gov.in/gr' };
const own = (n, url) => ({ name: `${n} संकेतस्थळ`, url });
const DEPT_SRC = { d: SOURCES.diary, s: SOURCES.sarkar, g: own('सामान्य प्रशासन विभाग', 'https://gad.maharashtra.gov.in/'), h: own('गृह विभाग', 'https://home.maharashtra.gov.in/en/directory/'), w: own('वित्त विभाग', 'https://finance.maharashtra.gov.in/'), f: own('अन्न व नागरी पुरवठा विभाग', 'https://mahafood.gov.in/?p=194'), v: own('दिव्यांग कल्याण विभाग', 'https://depwd.maharashtra.gov.in/'), t: own('आदिवासी विकास विभाग', 'https://tribal.maharashtra.gov.in/') };
// नावं: २४ जून २०२६ च्या पुनर्रचनेनंतरची (SOURCES.names). ईमेल: विभागाचं स्वतःचं संकेतस्थळ, मग डायरी, मग आपले सरकार.
// पुनर्रचनेत वेगळ्या झालेल्या विभागाचा स्वतंत्र ईमेल सापडला नाही तर रिकामा: तक्रार जिल्हाधिकाऱ्यांकडे जाते.
// [नाव, इंग्रजी (शोधासाठी), ईमेल, स्रोत: d = BMC डायरी २०२६, s = आपले सरकार]. दोन्हीकडे वेगळा असेल तर डायरीतला (नवा) घेतला; डायरीत छपाईची चूक दिसली तिथे आपले सरकार.
const DEPTS = `अन्न व औषध प्रशासन|fda food drug||
अन्न, नागरी पुरवठा व ग्राहक संरक्षण|food civil supplies ration consumer|psec.fcs|f
अल्पसंख्याक विकास|minorities|psec.mdd|s
आदिवासी विकास|tribal|sec.tribal|t
इतर मागास बहुजन कल्याण|obc bahujan|sec.vjntpbcsbcw|d
इलेक्ट्रॉनिक्स, माहिती तंत्रज्ञान व कृत्रिम बुद्धिमत्ता|information technology it ai|psec.it|g
उच्च व तंत्र शिक्षण|higher technical education college|psec.higheredu|s
उद्योग व खनिकर्म|industry mining|sec.industry|d
ऊर्जा|energy|psec.energy|d
कामगार|labour|sec.labour|d
कृषी|agriculture|acs.agri|d
कौशल्य विकास व उद्योजकता|skill development employment|psec.sded|s
क्रीडा|sports||
गृह|home police|acs.home|h
गृहनिर्माण|housing|acs.housing|d
ग्राम विकास|ग्रामविकास पंचायत rural development|sec.rdd|d
जलसंपदा|water resources irrigation|psecwr.wrd|d
दिव्यांग कल्याण|divyang disability|sec.dkv|v
नगर विकास|urban development|psec.ud1|d
नियोजन|planning|acs.planning|d
पणन|marketing||
परिवहन|transport ports बंदरे|acs.transport|h
पर्यटन|tourism|psec.tourism|d
पर्यावरण|environment climate|psec.env|d
पशुसंवर्धन, दुग्धव्यवसाय विकास व मत्स्यव्यवसाय|animal husbandry dairy fisheries|psec.adf|d
पाणीपुरवठा व स्वच्छता|water supply sanitation|psec.wssd|d
मदत व पुनर्वसन|relief rehabilitation disaster||
मराठी भाषा|marathi language|sec.marathi|s
महसूल|revenue|psec.revenue|d
महिला व बाल विकास|महिला बालविकास women child|psec.wchd|d
माहिती व जनसंपर्क|information public relations|dg.dgipr-mh@nic.in|g
मृद व जलसंधारण|soil water conservation रोजगार हमी egs nrega|sec.wcd|d
वन|वने forest|sec.forest|s
वस्त्रोद्योग|textile|sec.textile|d
वित्त|finance|acs.finance|w
विधी व न्याय|law judiciary|psec.rla|d
वैद्यकीय शिक्षण|medical education|psec.mededu|d
शालेय शिक्षण|school education|acs.schedu2|d
शिष्टाचार|राजशिष्टाचार protocol|psec.protocol|g
संसदीय कार्य|parliamentary affairs|sec.pad|s
सहकार|cooperation|psec.coop|d
सांस्कृतिक कार्य|culture||
सामाजिक न्याय व विशेष सहाय्य|social justice|psec.socjustice|d
सामान्य प्रशासन|general administration gad|acs.gadservices|d
सार्वजनिक आरोग्य|public health|psec.pubhealth|d
सार्वजनिक बांधकाम|public works pwd|acs.pwd|d`.split('\n').map((l) => { const [n, en, e, src] = l.split('|'); return { name: `${n} विभाग, मंत्रालय`, en: `${en} mantralaya`, district: CITY, ...(e && { email: e.includes('@') ? e : `${e}@maharashtra.gov.in`, source: DEPT_SRC[src] }) }; });

// email नसेल तर तक्रार जिल्हाधिकाऱ्यांकडे जाते. statutory: २०२२ चा कायदा लागू असलेली प्राधिकरणं.
export const OFFICES = [
  ['जिल्हा आणि तहसील', [
    { name: 'जिल्हाधिकारी कार्यालय, फोर्ट', en: 'collector', district: CITY }, { name: 'जिल्हाधिकारी कार्यालय, वांद्रे', en: 'collector bandra', district: SUB },
    { name: 'तहसीलदार कार्यालय, अंधेरी', en: 'tahsildar tehsil andheri', district: SUB, email: 'tahsildarandheri@gmail.com', source: SOURCES.tahsil },
    { name: 'तहसीलदार कार्यालय, बोरिवली', en: 'tahsildar tehsil borivali', district: SUB, email: 'tahsildarborivli11@gmail.com', source: SOURCES.tahsil },
    { name: 'तहसीलदार कार्यालय, कुर्ला (मुलुंड)', en: 'tahsildar tehsil kurla mulund', district: SUB, email: 'tahsildarkurlaest@gmail.com', source: SOURCES.tahsil }]],
  ['परिवहन (RTO)', [
    { name: 'RTO मुंबई मध्य, ताडदेव', en: 'आरटीओ tardeo central', district: CITY }, { name: 'RTO मुंबई पूर्व, वडाळा', en: 'आरटीओ wadala', district: CITY },
    { name: 'RTO मुंबई पश्चिम, अंधेरी', en: 'आरटीओ andheri', district: SUB }, { name: 'RTO बोरिवली', en: 'आरटीओ borivali', district: SUB }]],
  ['इतर कार्यालयं', [
    { name: 'नोंदणी उपमहानिरीक्षक कार्यालय, मुंबई', en: 'registration stamp', district: CITY, email: 'dig.mumbai@igrmaharashtra.gov.in', source: SOURCES.igr },
    { name: 'मुंबई पोलीस आयुक्त कार्यालय', en: 'police commissioner', district: CITY, email: 'cp.mumbai@mahapolice.gov.in', source: SOURCES.sarkar },
    { name: 'माहिती व जनसंपर्क महासंचालनालय', en: 'dgipr information public relations', district: CITY, email: 'dg.dgipr-mh@nic.in', source: DEPT_SRC.g },
    { name: 'राज्य उत्पादन शुल्क आयुक्त कार्यालय', en: 'state excise commissioner', district: CITY }, { name: 'सर ज. जी. (J.J.) रुग्णालय', en: 'jj hospital जे जे', district: CITY },
    { name: 'महाराष्ट्र प्रदूषण नियंत्रण मंडळ', en: 'mpcb pollution', district: CITY, statutory: true }, { name: 'एसटी महामंडळ (MSRTC)', en: 'state transport bus', district: CITY, statutory: true }, { name: 'महावितरण (MSEDCL)', en: 'mahavitaran electricity', district: SUB, statutory: true },
    { name: 'म्हाडा (MHADA)', en: 'housing', district: SUB, statutory: true }, { name: 'झोपडपट्टी पुनर्वसन प्राधिकरण (SRA)', en: 'झोपु slum', district: SUB, statutory: true }, { name: 'MMRDA', en: 'एमएमआरडीए', district: SUB, statutory: true }]],
  ['मंत्रालयीन विभाग', [...DEPTS, { name: 'गृह विभाग (राज्य उत्पादन शुल्क), मंत्रालय', en: 'state excise', district: CITY, email: 'psec.excise@maharashtra.gov.in', source: DEPT_SRC.h }]],
];
export const findOffice = (name) => OFFICES.flatMap(([, l]) => l).find((o) => o.name === name);
const norm = (t) => t.toLowerCase().replace(/[\s.,()]+/g, ' ').trim();
/** नावातला किंवा इंग्रजी शब्द टाकून शोध */
export const searchOffices = (q) => { const w = norm(q).split(' ').filter(Boolean); return OFFICES.map(([g, l]) => [g, l.filter((o) => { const t = norm(`${o.name} ${o.en ?? ''}`); return w.every((x) => t.includes(x)); })]).filter(([, l]) => l.length); };
