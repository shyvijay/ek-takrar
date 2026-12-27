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
