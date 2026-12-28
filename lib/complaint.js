import { wording } from './wording.js';
import { stationsNamed } from './stations.js';
import { BMC, EDUCATION_EMAIL, SHOPS_EMAIL, SOURCES, wardEmail, wardRoute } from './directory.js';
import { MUMBAI, bodyArea, bodyName, bodyRoute, collectorOf, collectorRoute, findOffice, isTown, officesFor, zpRoute } from './state.js';
import { CENTRAL_PORTAL, CENTRAL_TYPES, centralLaw, centralOf, centralRoute, firstOrg, isCentral } from './central.js';
import { TOPICS, suppliersIn, topicIssue, topicRoute } from './topics.js';

export const TYPES = {
  office: { name: 'सरकारी कार्यालय', desc: 'अर्ज, नोटीस, पत्र किंवा संकेतस्थळ मराठीत नाही', place: 'कार्यालयाचं नाव', hint: 'उदा. तहसील कार्यालय, अंधेरी',
    issues: ['अर्ज किंवा फॉर्म मराठीत नाही', 'नोटीस किंवा पत्र मराठीत नाही', 'संकेतस्थळ किंवा ॲप मराठीत नाही', 'कार्यालयातील फलक मराठीत नाहीत'] },
  shop: { name: 'दुकानाची पाटी', desc: 'दुकान किंवा आस्थापनेचं नाव मराठीत नाही', place: 'दुकानाचं किंवा आस्थापनेचं नाव', hint: 'पाटीवर दिसतं तसं लिहा',
    issues: ['पाटीवर मराठी अजिबात नाही', 'पाटीवर मराठी आहे, पण ठळक नाही'] },
  school: { name: 'शाळा', desc: 'पहिली ते दहावीत मराठी शिकवत नाहीत', place: 'शाळेचं नाव', hint: 'शाळेचं पूर्ण नाव',
    issues: ['मराठी विषय शिकवला जात नाही', 'काही इयत्तांत मराठी शिकवत नाहीत', 'मराठीसाठी शिक्षक नाही'] },
  ...CENTRAL_TYPES,
};
/** civic: सेवेची तक्रार, विषय f.topic मध्ये */
export const meta = (type, f) => (type === 'civic' ? TOPICS[f.topic] : TYPES[type]);
export const emptyForm = () => ({ region: '', city: '', town: '', busOp: 'best', topic: '', supplier: '', org: '', body: 'state', office: '', district: '', ward: '', officeEmail: '', level: 'primary', place: '', address: '', date: '', issue: '', details: '', name: '', photo: '', link: '', map: '', v: 0 });

const LAW = {
  state: 'महाराष्ट्र राजभाषा अधिनियम, १९६४ (सुधारणा २०२१) नुसार अपवाद वगळता कार्यालयीन कामकाज आणि जनतेशी पत्रव्यवहार मराठीत करणे आवश्यक आहे.',
  local: 'महाराष्ट्र स्थानिक प्राधिकरणे (राजभाषा) अधिनियम, २०२२ नुसार अपवाद वगळता कार्यालयीन आणि जनतेशी संबंधित कामकाज मराठीत करणे आवश्यक आहे.',
  shop: 'महाराष्ट्र दुकाने व आस्थापना अधिनियम, २०१७ च्या कलम 36A नुसार नामफलक देवनागरी लिपीत मराठीत असणे आवश्यक आहे.',
  school: 'शाळांमध्ये मराठी भाषेच्या सक्तीच्या अध्यापन व अध्ययनाबाबतच्या २०२० च्या अधिनियमानुसार पहिली ते दहावी मराठी शिकवणे बंधनकारक आहे.',
};

export const WARD_OFFICE = 'BMC वॉर्ड कार्यालय';
/** कार्यालय निवडलं की नाव, जिल्हा आणि तपासलेला ईमेल भरतो */
export const pickOffice = (f, name) => { const o = findOffice(name, f.region); return { ...f, office: name, place: o?.name ?? '', district: o?.district ?? (f.region === MUMBAI ? '' : f.region), officeEmail: o?.email ?? '' }; };
export const pickBody = (f, body) => ({ ...f, body, office: '', officeEmail: '', district: '', ward: '', place: body !== 'local' ? '' : f.region === MUMBAI ? WARD_OFFICE : bodyName(f) });
/** जिल्हा, शहर, गाव किंवा वॉर्ड बदलला की त्यावर अवलंबून असलेलं पुन्हा ठरवतो */
export function relocate(type, f, change) {
  const n = { ...f, ...change };
  if (change.region !== undefined) Object.assign(n, { ward: '', city: '', town: '', busOp: n.region === MUMBAI ? 'best' : 'st', district: '', office: '', officeEmail: '', place: type === 'office' ? '' : f.place, ...(type === 'rail' && { org: firstOrg(type, n.region) }) });
  if (type === 'office' && n.body === 'local') n.place = n.region === MUMBAI ? WARD_OFFICE : bodyName(n);
  if (n.topic === 'power') n.supplier = (n.region === MUMBAI ? n.ward : n.city) ? suppliersIn(n)[0] : '';
  return n;
}

/** स्थानकाचं नाव जुळलं की जिल्हा आणि रेल्वे विभाग आपोआप. जुळलं नाही तर जिल्ह्यावरून. */
export function setStation(f, place) {
  const all = stationsNamed(place), here = all.filter((s) => s.region === f.region), hits = here.length ? here : all;
  if (!hits.length) return { ...f, place, org: stationsNamed(f.place).some((s) => s.org === f.org) ? firstOrg('rail', f.region) : f.org };
  if (hits.some((s) => s.region !== hits[0].region)) return { ...f, place };
  const n = hits[0].region === f.region ? f : relocate('rail', f, { region: hits[0].region });
  return { ...n, place, org: hits.length === 1 ? hits[0].org : hits.some((s) => s.org === n.org) ? n.org : '' };
}

export const usesWard = (type, f) => f.region === MUMBAI && (type === 'shop' || (type === 'civic' && !TOPICS[f.topic].noWard) || (type === 'office' && f.body === 'local'));
/** मुंबईबाहेर महापालिका, नगरपरिषद किंवा ग्रामपंचायत विचारायची का */
export const usesBody = (type, f) => !!f.region && f.region !== MUMBAI && ((type === 'civic' && !TOPICS[f.topic].noBody) || (type === 'office' && f.body === 'local'));
export const area = (type, f) => (usesWard(type, f) ? (f.ward ? `${f.ward} वॉर्ड, मुंबई` : '') : usesBody(type, f) ? bodyArea(f) : type === 'civic' || isCentral(type) ? f.region : f.region === MUMBAI || type === 'office' ? f.district : f.region);
const SCHOOL_DEPT = officesFor(MUMBAI).flatMap(([, l]) => l).find((o) => o.name.startsWith('शालेय शिक्षण'));

export const localDate = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
export const fmt = (d) => new Date(d).toLocaleDateString('mr-IN', { day: 'numeric', month: 'long', year: 'numeric' });

/** तक्रार कोणाकडे जाते. ईमेल सापडला नसेल तर to रिकामं राहतं; अंदाज कधीही नाही. */
export function route(type, f) {
  if (type === 'civic') return topicRoute(f);
  if (isCentral(type)) return centralRoute(type, f);
  if (f.region && f.region !== MUMBAI) {
    if (type === 'shop') return { ...collectorRoute(f, 'संबंधित विभागाला'), label: `जिल्हाधिकारी, जिल्हा मराठी भाषा समितीचे अध्यक्ष, ${f.region}`, salute: `जिल्हाधिकारी तथा अध्यक्ष,\nजिल्हा मराठी भाषा समिती, ${f.region}` };
    if (type === 'school') return zpRoute(f, 'शिक्षण विभाग');
    if (usesBody(type, f)) return bodyRoute(f);
  }
  if (type === 'shop') return { to: SHOPS_EMAIL, cc: wardEmail(f.ward), label: 'दुकाने व आस्थापना विभाग (प्रत: वॉर्डचे सहायक आयुक्त)', salute: `प्रमुख अधिकारी, दुकाने व आस्थापना विभाग,\n${BMC}`, source: SOURCES.diary };
  if (usesWard(type, f)) return wardRoute(f.ward);
  if (type === 'office') {
    const c = collectorOf(f.district);
    const known = f.officeEmail && findOffice(f.office, f.region)?.source;
    if (known) return { to: f.officeEmail, cc: c.email, label: `${f.place} (प्रत: जिल्हाधिकारी)`, salute: `मराठी भाषा अधिकारी,\n${f.place}`, source: known };
    return f.officeEmail
      ? { to: f.officeEmail, cc: c.email, label: 'तुम्ही दिलेला कार्यालयाचा ईमेल (प्रत: जिल्हाधिकारी)', salute: `मराठी भाषा अधिकारी,\n${f.place || '(कार्यालयाचं नाव)'}`, source: c.source, ccSourceOnly: true }
      : { to: c.email, cc: '', label: 'जिल्हाधिकारी, जिल्हा मराठी भाषा समितीचे अध्यक्ष', salute: `जिल्हाधिकारी तथा अध्यक्ष,\nजिल्हा मराठी भाषा समिती, ${f.district || '(जिल्हा)'}`, source: c.source };
  }
  return f.level === 'primary'
    ? { to: EDUCATION_EMAIL, cc: '', label: 'BMC शिक्षणाधिकारी', salute: `शिक्षणाधिकारी,\n${BMC}`, source: SOURCES.diary }
    // शिक्षण निरीक्षकांचा पडताळलेला ईमेल सापडलेला नाही, म्हणून त्यांच्या वरचा विभाग
    : { to: SCHOOL_DEPT.email, cc: '', label: `${SCHOOL_DEPT.name} (शिक्षण निरीक्षकांना निर्देशासाठी)`, salute: `प्रधान सचिव,\n${SCHOOL_DEPT.name}`, source: SCHOOL_DEPT.source, via: 'शिक्षण निरीक्षकांना' };
}

/** अपलोड झाला असेल तर लिंक, नसेल तर फोटो मेलला जोडायचा असतो */
export const ATTACHED = 'सोबत: छायाचित्र';
const photoLine = (f) => f.photo && (f.link ? `छायाचित्र: ${f.link}` : ATTACHED);
const mapLine = (f) => (f.map ? `\nनकाशा: ${mapUrl(f.map)}` : '');
/** विनंतीचं वाक्य: पत्र आणि X पोस्ट दोन्हीत */
export const ASK = { office: 'कृपया संबंधित मजकूर मराठीत उपलब्ध करून द्यावा', shop: 'कृपया पाहणी करून नियमानुसार कार्यवाही करावी', school: 'कृपया चौकशी करून नियमानुसार कार्यवाही करावी' };
const signed = (sign, name) => `${sign}\n${name || '(तुमचं नाव)'}`;
export const mapUrl = (map) => `https://maps.google.com/?q=${map}`;
export function letter(type, f) {
  const where = area(type, f), w = wording(f.v), date = f.date ? fmt(localDate(f.date)) : '(तारीख)';
  if (type === 'civic') {
    const t = TOPICS[f.topic], x = topicIssue(f), to = topicRoute(f), at = [f.place || '(ठिकाण)', f.address].filter(Boolean).join(', ');
    return {
      subject: `${t.about} तक्रार: ${f.issue || '(काय झालं)'}, ${f.place || '(ठिकाण)'}${where ? `, ${where}` : ''}`,
      body: [`प्रति,\n${to.salute}`, w.greet, w.lead, `ठिकाण: ${at}, ${where}${mapLine(f)}\nतारीख: ${date}`,
        `${x?.text ?? '(काय झालं)'}${f.details ? `\n${f.details}` : ''}`, x?.marathi && to.lawful && LAW[to.lawful === 'state' ? 'state' : 'local'],
        w.end(to.via ? `कृपया संबंधित ${to.via} तातडीने कार्यवाहीचे निर्देश द्यावेत` : x?.ask ?? 'कृपया कार्यवाही करावी'),
        photoLine(f), signed(w.sign, f.name)].filter(Boolean).join('\n\n'),
    };
  }
  const via = route(type, f).via, viaCollector = type === 'office' && !usesWard(type, f) && !usesBody(type, f) && !f.officeEmail;
  const ask = via ? `कृपया चौकशी करून ${via.startsWith('संबंधित') ? via : `संबंधित ${via}`} आवश्यक ते निर्देश द्यावेत` : viaCollector ? 'कृपया चौकशी करून संबंधित कार्यालयाला मराठी वापराचे निर्देश द्यावेत'
    : ASK[type] ?? 'महाराष्ट्रातील नागरिकांसाठी ही माहिती आणि सेवा कृपया मराठीतही उपलब्ध करून द्यावी';
  const spot = [f.place || `(${TYPES[type].place})`, f.address, where].filter(Boolean).join(', ');
  return {
    subject: `${isCentral(type) ? `${TYPES[type].name}: ` : ''}${w.about} तक्रार: ${f.place || TYPES[type].name}${where ? `, ${where}` : ''}`,
    body: [
      `प्रति,\n${route(type, f).salute}`, w.greet,
      `${w.found(spot, date)}\n${f.issue || '(काय आढळलं)'}.${f.details ? `\n${f.details}` : ''}${mapLine(f)}`,
      isCentral(type) ? centralLaw(type, f) : LAW[type !== 'office' ? type : findOffice(f.office, f.region)?.statutory ? 'local' : f.body],
      [type === 'office' || isCentral(type) ? w.why : '', w.end(ask)].filter(Boolean).join(' '),
      photoLine(f), signed(w.sign, f.name),
    ].filter(Boolean).join('\n\n'),
  };
}

export const reminder = (c, name) => ({
  subject: `आठवण: ${c.subject}`,
  body: `महोदय/महोदया,\n\n${c.place}, ${c.area} याबाबत मी ${fmt(c.sent_at)} रोजी तक्रार पाठवली होती.${c.reference_no ? ` तक्रार क्रमांक: ${c.reference_no}.` : ''} त्यावर झालेल्या कार्यवाहीची माहिती कृपया कळवावी.\n\n${signed('आपला/आपली नम्र,', name)}`,
});

const query = (list) => list.filter(([, v]) => v).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
export function gmailUrl({ to = '', cc = '', subject, body }) {
  return `https://mail.google.com/mail/?${query([['view', 'cm'], ['fs', '1'], ['to', to], ['cc', cc], ['su', subject], ['body', body]])}`;
}

const mailQuery = (list) => query(list.map(([k, v]) => [k, v?.replace(/\r?\n/g, '\r\n')]));
/** फोनवर Gmail ची वेब लिंक मेल भरत नाही, म्हणून mailto */
export const mailtoUrl = ({ to = '', cc = '', subject, body }) => `mailto:${encodeURIComponent(to).replaceAll('%40', '@')}?${mailQuery([['cc', cc], ['subject', subject], ['body', body]])}`;
/** iPhone वर Apple Mail सेट नसेल तर Gmail ॲप */
export const gmailAppUrl = ({ to = '', cc = '', subject, body }) => `googlegmail:///co?${mailQuery([['to', to], ['cc', cc], ['subject', subject], ['body', body]])}`;

export const isEmail = (s) => s.length <= 200 && !s.includes('..') && /^[\w.+%-]+@[a-z\d-]+(\.[a-z\d-]+)*\.[a-z]{2,}$/i.test(s);
/** किमान एक अक्षर आणि एकूण दोन चिन्हं: '.', '12' किंवा 'क' चालत नाही */
const isText = (s) => /\p{L}/u.test(s) && s.replace(/[^\p{L}\p{M}\p{N}]/gu, '').length > 1;
const DIGIT = '[\\d०-९]';
/** मोबाइल नंबर किंवा ईमेल. ठिकाण X पोस्टमध्ये जाहीर होतं, म्हणून तिथे चालत नाही. */
const hasContact = (s) => /\S@\S/.test(s) || new RegExp(`(?<!${DIGIT})[6-9६-९](?:[\\s-]?${DIGIT}){9}(?!${DIGIT})`).test(s);
const OLD_DAYS = 365;
/** नाव लिहिल्यावरची तपासणी; validate सारखंच [रकाना, संदेश] किंवा null */
export const validateName = (name) => (!name.trim() ? ['name', 'कृपया तुमचं नाव लिहा.'] : !isText(name) || /[\d०-९@]/.test(name) ? ['name', 'नाव तपासा. फक्त अक्षरं लिहा.'] : null);
/** पाठवण्याआधी विषय आणि मजकूर; वापरकर्त्याने हाताने बदललेला असू शकतो */
export const validateMail = ({ subject = '', body = '' }) => (!isText(subject) ? ['subject', 'विषय रिकामा आहे.'] : body.trim().length < 20 ? ['text', 'मजकूर रिकामा किंवा फार छोटा आहे.'] : null);
/** मिळालेला तक्रार क्रमांक; रिकामा चालतो, म्हणजे काढून टाकता येतो */
export const isRef = (s) => !s || (s.length > 2 && /[\d०-९]/.test(s) && /^[\p{L}\p{M}\p{N}\s/._#:()-]+$/u.test(s));

/** पहिली त्रुटी [field, message] किंवा null */
export function validate(type, f, now = new Date()) {
  const need = [['issue', type === 'civic' ? 'काय झालं' : 'काय आढळलं'], ['region', 'जिल्हा'], ...(isCentral(type) ? [['org', TYPES[type].org]] : []), ...(usesBody(type, f) ? [['city', 'शहर किंवा गाव'], ...(isTown(f) ? [['town', 'गावाचं किंवा शहराचं नाव']] : [])] : []), ...(type === 'office' && f.body === 'state' ? [['office', 'कार्यालय']] : []), ...(type === 'civic' ? [] : [['place', meta(type, f).place]]), ...(usesWard(type, f) ? [['ward', 'वॉर्ड']] : type === 'civic' || isCentral(type) || usesBody(type, f) || f.region !== MUMBAI ? [] : [['district', 'जिल्हा']]), ...(type === 'civic' && f.topic === 'power' ? [['supplier', 'वीज कंपनी']] : []), ['place', meta(type, f).place], ['date', 'तारीख']];
  const miss = need.find(([k]) => !f[k].trim());
  if (miss) return [miss[0], `हे राहिलं आहे: ${miss[1]}`];
  for (const [k, label] of [['town', 'गावाचं किंवा शहराचं नाव'], ['place', meta(type, f).place]]) {
    if (!f[k].trim() || (k === 'town' && !usesBody(type, f))) continue;
    if (hasContact(f[k])) return [k, 'इथे फोन नंबर किंवा ईमेल लिहू नका.'];
    if (!isText(f[k])) return [k, `नीट लिहा: ${label}`];
  }
  if (Number.isNaN(+localDate(f.date)) || now - localDate(f.date) > (OLD_DAYS + 1) * 864e5) return ['date', 'तारीख एका वर्षापेक्षा जुनी आहे. कृपया तपासा.'];
  if (localDate(f.date) > now) return ['date', 'तारीख भविष्यातली आहे. कृपया तपासा.'];
  if (f.officeEmail && !isEmail(f.officeEmail)) return ['officeEmail', 'कार्यालयाचा ईमेल तपासा.'];
  return null;
}

export const REMIND_DAYS = 15;
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

/** Google Calendar मध्ये आठवण: सकाळी १० वाजता, भारतीय वेळ */
export function calendarUrl(c, site) {
  const d = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(addDays(c.sent_at, REMIND_DAYS)).replaceAll('-', '');
  const q = { action: 'TEMPLATE', text: `एक तक्रार: ${c.place} कडून उत्तर आलं का?`, dates: `${d}T100000/${d}T101500`, ctz: 'Asia/Kolkata', details: `उत्तर आलं नसेल तर आठवण मेल पाठवा: ${site}` };
  return `https://calendar.google.com/calendar/render?${query(Object.entries(q))}`;
}

/** वॉर्डशी संबंधित तक्रारी BMC कडे, बाकी राज्याच्या पोर्टलवर */
export const portalFor = (c) => (centralOf(c.subject) ? CENTRAL_PORTAL[centralOf(c.subject)] : /^(\[चाचणी\] )?(विजेबाबत|(BEST )?बसबाबत) तक्रार/.test(c.subject ?? '') ? null : c.area.endsWith('वॉर्ड, मुंबई')
  ? { name: 'MyBMC MARG', url: 'https://marg.mcgm.gov.in' }
  : { name: 'आपले सरकार', url: 'https://grievances.maharashtra.gov.in/mr/post-grievance/add' });

/** जतन केलेल्या नोंदीवरून कार्डसाठी विषय आणि शीर्षक. विषय ओळ वापरकर्त्याने बदलली असेल तर प्रकारावरून. */
export function describe(c) {
  const [, about, rest = ''] = /^(?:\[चाचणी\] )?(?:BEST )?(\S+) तक्रार: (.*)$/s.exec(c.subject ?? '') ?? [];
  const [topic, t] = Object.entries(TOPICS).find(([, x]) => x.about === about) ?? [];
  if (t) return { topic, kind: t.name, title: t.issues.find((x) => rest.startsWith(x.name))?.name ?? t.name };
  const k = centralOf(c.subject);
  if (k) return { topic: k, kind: `${TYPES[k].name}, मराठी वापर`, title: 'मराठीत माहिती नाही' };
  return { topic: '', kind: TYPES[c.type]?.name ?? '', title: { office: 'मराठीत कामकाज नाही', shop: 'पाटी मराठीत नाही', school: 'मराठी शिकवत नाहीत' }[c.type] ?? 'तक्रार' };
}
