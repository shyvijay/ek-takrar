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
const mantralaya = (name, email) => ({ name: `${name}, मंत्रालय`, district: CITY, email, source: SOURCES.diary });
// email नसेल तर तक्रार जिल्हाधिकाऱ्यांकडे जाते. statutory: २०२२ चा कायदा लागू असलेली प्राधिकरणं.
export const OFFICES = [
  ['जिल्हा आणि तहसील', [
    { name: 'जिल्हाधिकारी कार्यालय, फोर्ट', district: CITY }, { name: 'जिल्हाधिकारी कार्यालय, वांद्रे', district: SUB },
    { name: 'तहसीलदार कार्यालय, अंधेरी', district: SUB, email: 'tahsildarandheri@gmail.com', source: SOURCES.tahsil },
    { name: 'तहसीलदार कार्यालय, बोरिवली', district: SUB, email: 'tahsildarborivli11@gmail.com', source: SOURCES.tahsil },
    { name: 'तहसीलदार कार्यालय, कुर्ला (मुलुंड)', district: SUB, email: 'tahsildarkurlaest@gmail.com', source: SOURCES.tahsil }]],
  ['परिवहन (RTO)', [
    { name: 'RTO मुंबई मध्य, ताडदेव', district: CITY }, { name: 'RTO मुंबई पूर्व, वडाळा', district: CITY },
    { name: 'RTO मुंबई पश्चिम, अंधेरी', district: SUB }, { name: 'RTO बोरिवली', district: SUB }]],
  ['इतर कार्यालयं', [
    { name: 'नोंदणी उपमहानिरीक्षक कार्यालय, मुंबई', district: CITY, email: 'dig.mumbai@igrmaharashtra.gov.in', source: SOURCES.igr },
    { name: 'मुंबई पोलीस आयुक्त कार्यालय', district: CITY },
    { name: 'म्हाडा (MHADA)', district: SUB, statutory: true }, { name: 'झोपडपट्टी पुनर्वसन प्राधिकरण (SRA)', district: SUB, statutory: true }, { name: 'MMRDA', district: SUB, statutory: true }]],
  ['मंत्रालय', [
    mantralaya('अन्न व नागरी पुरवठा विभाग', 'sec.fes@maharashtra.gov.in'), mantralaya('उद्योग विभाग', 'sec.industry@maharashtra.gov.in'),
    mantralaya('कामगार विभाग', 'sec.labour@maharashtra.gov.in'), mantralaya('गृह विभाग', 'acs.home@maharashtra.gov.in'),
    mantralaya('गृहनिर्माण विभाग', 'acs.housing@maharashtra.gov.in'), mantralaya('नगर विकास विभाग', 'psec.ud1@maharashtra.gov.in'),
    mantralaya('परिवहन विभाग', 'acs.transport@maharashtra.gov.in'), mantralaya('महसूल विभाग', 'psec.revenue@maharashtra.gov.in'),
    mantralaya('महिला व बालविकास विभाग', 'psec.wchd@maharashtra.gov.in'), mantralaya('शालेय शिक्षण विभाग', 'acs.schedu2@maharashtra.gov.in'),
    mantralaya('सामाजिक न्याय विभाग', 'psec.socjustice@maharashtra.gov.in'), mantralaya('सार्वजनिक आरोग्य विभाग', 'psec.pubhealth@maharashtra.gov.in')]],
];
export const findOffice = (name) => OFFICES.flatMap(([, l]) => l).find((o) => o.name === name);
