import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyForm, gmailAppUrl, gmailUrl, mailtoUrl, letter, route, validate, isEmail, calendarUrl, portalFor, reminder, pickOffice, pickBody, relocate, area, describe } from '../lib/complaint.js';
import { WARDS, OFFICES } from '../lib/directory.js';
import { CITIES, DISTRICTS, REGIONS, officesFor, searchOffices } from '../lib/state.js';
import { TOPICS, SUPPLIERS, supplierFor } from '../lib/topics.js';
import { clock, isFresh, stampLines } from '../lib/photo.js';
import { rtiAllowed, rtiAsk, rtiForm, rtiOffice, rtiOnline } from '../lib/rti.js';
import { cardCity, iconUrl } from '../lib/card.js';
import { device } from '../lib/device.js';
const f = (o) => ({ ...emptyForm(), region: 'मुंबई', place: 'नमुना', date: '2026-12-20', issue: 'x', ...o });

test('योग्य विभागाकडे जाते', () => {
  assert.deepEqual([route('shop', f({ ward: 'K/West' })).to, route('shop', f({ ward: 'K/West' })).cc], ['ci.se@mcgm.gov.in', 'ac.kw@mcgm.gov.in']);
  assert.equal(route('office', f({ body: 'local', ward: 'H/East' })).to, 'ac.heast@mcgm.gov.in');
  assert.equal(route('office', f({ district: 'मुंबई उपनगर' })).to, 'collector.mumbaisuburb@maharashtra.gov.in');
  assert.equal(route('office', f({ district: 'मुंबई शहर', officeEmail: 'a@b.in' })).cc, 'collector.mumbaicity@maharashtra.gov.in');
});
test('न सापडलेल्या ईमेलऐवजी वरचा अधिकृत विभाग', () => {
  const s = route('school', f({ level: 'secondary' })); assert.ok(s.to.endsWith('.gov.in') && s.source?.url); assert.match(letter('school', f({ level: 'secondary' })).body, /संबंधित शिक्षण निरीक्षकांना आवश्यक ते निर्देश/);
  const t = { topic: 'power', region: 'ठाणे', city: 'भिवंडी-निजामपूर', supplier: 'torrent', issue: TOPICS.power.issues[0].name }; assert.equal(route('civic', f(t)).to, 'customercare@mahadiscom.in'); assert.match(letter('civic', f(t)).body, /संबंधित टोरंट पॉवर फ्रँचायझीला/);
});
test('शहर बस योग्य जिल्ह्यात आणि योग्य पत्त्यावर', () => {
  const to = (region, busOp) => route('civic', f({ topic: 'bus', region, busOp })).to;
  assert.deepEqual([to('पुणे', 'pmpml'), to('ठाणे', 'nmmt'), to('ठाणे', 'tmt'), to('ठाणे', 'st'), to('बीड', 'pmpml'), to('पुणे', 'best')], ['complaints@pmpml.org', 'commissioner@nmmc.gov.in', 'mc@thanecity.gov.in', 'gmtraffic@msrtc.gov.in', 'gmtraffic@msrtc.gov.in', 'gmtraffic@msrtc.gov.in']);
  assert.equal(relocate('civic', f({ topic: 'bus', region: 'पुणे', busOp: 'pmpml' }), { region: 'ठाणे' }).busOp, 'st');
});
test('२६ वॉर्ड, सर्व अधिकृत डोमेनवर', () => { assert.equal(WARDS.length, 26); assert.ok(WARDS.every((w) => isEmail(w[1]) && w[1].endsWith('@mcgm.gov.in'))); });
test('पत्रात ठिकाण आणि तपशील येतो, Gmail मर्यादेत राहतो', () => {
  const l = letter('shop', f({ ward: 'K/West', place: 'क'.repeat(90), address: 'क'.repeat(120), details: 'क'.repeat(280), name: 'क'.repeat(60) }));
  assert.match(l.body, /K\/West/);
  assert.ok(gmailUrl({ to: 'a@b.in', ...l }).length < 14000);
});
test('Gmail लिंकमध्ये विशेष चिन्हं सुरक्षित', () => { const u = new URL(gmailUrl({ to: 'a@b.in', subject: 'A&B=1', body: 'x&cc=evil@x.com\nओळ' })); assert.equal(u.searchParams.get('su'), 'A&B=1'); assert.equal(u.searchParams.get('cc'), null); });
test('कॅलेंडर १५ दिवसांनी, भारतीय तारखेनुसार', () => { const u = new URL(calendarUrl({ place: 'अ&ब', sent_at: '2026-12-27T20:00:00Z' }, 'https://x.in')); assert.equal(u.searchParams.get('dates'), '20270112T100000/20270112T101500'); assert.match(u.searchParams.get('text'), /अ&ब/); });
test('योग्य पोर्टल', () => { assert.equal(portalFor({ area: 'K/West वॉर्ड, मुंबई' }).name, 'MyBMC MARG'); assert.equal(portalFor({ area: 'मुंबई शहर' }).name, 'आपले सरकार'); });
test('आठवणीत तक्रार क्रमांक', () => { const c = { subject: 's', place: 'p', area: 'a', sent_at: '2026-12-27T00:00:00Z', reference_no: 'T-9' }; assert.match(reminder(c, 'न').body, /T-9/); assert.doesNotMatch(reminder({ ...c, reference_no: '' }, 'न').body, /क्रमांक/); });
test('यादीतलं कार्यालय नाव, जिल्हा आणि ईमेल भरतं', () => {
  const g = pickOffice(f({}), 'तहसीलदार कार्यालय, अंधेरी'), r = route('office', g);
  assert.deepEqual([g.place, g.district, r.to, r.cc], ['तहसीलदार कार्यालय, अंधेरी', 'मुंबई उपनगर', 'tahsildarandheri@gmail.com', 'collector.mumbaisuburb@maharashtra.gov.in']);
  assert.equal(route('office', pickOffice(f({}), 'RTO बोरिवली')).to, 'collector.mumbaisuburb@maharashtra.gov.in');
  assert.match(letter('office', pickOffice(f({}), 'MMRDA')).body, /२०२२/);
  const o = pickOffice(g, 'other'); assert.deepEqual([o.place, o.officeEmail, validate('office', o)[0]], ['', '', 'place']);
  assert.equal(validate('office', f({}))[0], 'office');
  assert.equal(validate('office', { ...pickBody(f({}), 'local'), ward: 'A' }, new Date(2026, 11, 27)), null);
  assert.ok(OFFICES.flatMap((x) => x[1]).every((x) => !x.email || (isEmail(x.email) && x.source?.url)));
});
test('तपासणी', () => { assert.equal(validate('shop', f({}))[0], 'ward'); assert.equal(validate('shop', f({ ward: 'A', date: '2099-01-01' }))[0], 'date'); assert.equal(validate('shop', f({ ward: 'A' }), new Date(2026, 11, 27)), null); });

test('विभाग यादी: नावं वेगळी, शोध मराठी आणि इंग्रजीत', () => {
  const all = OFFICES.flatMap((x) => x[1]);
  assert.equal(new Set(all.map((o) => o.name)).size, all.length); assert.ok(all.every((o) => o.name.length <= 80 && o.district)); console.log('offices', all.length, 'with email', all.filter((o) => o.email).length);
  const hit = (q) => searchOffices(q).flatMap((x) => x[1]).map((o) => o.name);
  assert.deepEqual(hit('महसूल'), ['महसूल विभाग, मंत्रालय']); assert.deepEqual(hit('Revenue'), ['महसूल विभाग, मंत्रालय']); assert.equal(hit('आरटीओ').length, 4); assert.equal(hit('xyz').length, 0);
});

test('विषय निवडला की विभाग आणि मजकूर', () => {
  const c = (topic, issue, o) => f({ topic, issue, ward: 'K/West', ...o });
  const g = route('civic', c('garbage', 'कचरा उचलत नाहीत')); assert.deepEqual([g.to, g.cc], ['ac.kw@mcgm.gov.in', 'che.swm@mcgm.gov.in']);
  assert.equal(route('civic', c('drain', 'पावसाचं पाणी साचतं')).cc, 'che.swd@mcgm.gov.in'); assert.equal(route('civic', c('road', 'रस्त्यावरचे दिवे बंद')).cc, '');
  assert.deepEqual(['A', 'G/North', 'K/West', 'T'].map(supplierFor), ['best', 'best', 'adani', 'msedcl']);
  assert.equal(route('civic', c('power', 'वीज बंद आहे', { supplier: 'tata' })).to, SUPPLIERS.tata.to); assert.equal(validate('civic', c('power', 'वीज बंद आहे'))[0], 'supplier');
  const m = 'बिल किंवा सूचना मराठीत नाही'; assert.match(letter('civic', c('power', m, { supplier: 'msedcl' })).body, /अधिनियम/); assert.doesNotMatch(letter('civic', c('power', m, { supplier: 'adani' })).body, /अधिनियम/);
  assert.equal(validate('civic', f({ topic: 'bus' }), new Date(2026, 11, 27)), null); assert.equal(portalFor({ subject: '[चाचणी] विजेबाबत तक्रार: x', area: 'A वॉर्ड' }), null);
  for (const [k, t] of Object.entries(TOPICS)) for (const x of t.issues) { assert.ok(isEmail(route('civic', c(k, x.name, { supplier: 'best' })).to)); const l = letter('civic', c(k, x.name, { supplier: 'best' })); assert.ok(l.body.includes(x.text) && l.body.includes(x.ask) && !/undefined|\((काय|ठिकाण|वॉर्ड|वीज)/.test(l.body + l.subject), k + x.name); assert.ok(l.subject.length < 280); }
});

test('महाराष्ट्र: यादी पूर्ण आणि ईमेल योग्य', () => {
  assert.equal(REGIONS.length, 35); assert.equal(CITIES.length, 28);
  for (const c of CITIES) { assert.ok(DISTRICTS[c.district], c.name); assert.ok(isEmail(c.email) && c.source?.url, c.name); }
  for (const [d, x] of Object.entries(DISTRICTS)) { assert.ok([x.collector, x.zp, x.sp].every(isEmail), d); for (const o of officesFor(d).flatMap((g) => g[1])) assert.ok(!o.email || (isEmail(o.email) && o.source?.url), o.name); }
});
test('महाराष्ट्र: योग्य विभाग', () => {
  const g = (region, topic, o) => { const t = TOPICS[topic]; return relocate('civic', f({ region, topic, issue: t.issues[0].name }), o ?? {}); };
  const to = (x) => route('civic', x).to;
  assert.equal(to(g('पुणे', 'garbage', { city: 'पुणे' })), 'feedback@punecorporation.org'); assert.equal(route('civic', g('पुणे', 'garbage', { city: 'पुणे' })).cc, 'collector.pune@maharashtra.gov.in');
  const v = g('सातारा', 'water', { city: 'village', town: 'वडगाव' }); assert.equal(to(v), 'ceozp.satara@maharashtra.gov.in'); assert.match(letter('civic', v).body, /ग्रामपंचायतीला/); assert.equal(area('civic', v), 'वडगाव, सातारा');
  assert.equal(to(g('पुणे', 'road', { city: 'council', town: 'बारामती' })), 'collector.pune@maharashtra.gov.in');
  assert.deepEqual([['पुणे', 'पिंपरी-चिंचवड'], ['पुणे', 'पुणे'], ['ठाणे', 'नवी मुंबई'], ['पालघर', 'वसई-विरार'], ['लातूर', 'लातूर']].map(([d, c]) => to(g(d, 'noise', { city: c }))), ['cp.pcpc-mh@gov.in', 'cp.pune@mahapolice.gov.in', 'cp.navimumbai@mahapolice.gov.in', 'cp.mb-vv@mahapolice.gov.in', 'sp.latur@mahapolice.gov.in']);
  assert.equal(to(g('नागपूर', 'power', { city: 'नागपूर' })), 'customercare@mahadiscom.in'); assert.equal(to(g('ठाणे', 'power', { city: 'भिवंडी-निजामपूर' })), 'customercare@mahadiscom.in');
  assert.equal(to(g('बीड', 'bus')), 'gmtraffic@msrtc.gov.in'); assert.equal(to(g('मुंबई', 'bus')), 'transport@bestundertaking.com'); assert.equal(to(g('धाराशिव', 'ration')), 'collector.dharashiv@maharashtra.gov.in');
  assert.equal(validate('civic', g('पुणे', 'garbage'))[0], 'city'); assert.equal(validate('civic', g('पुणे', 'garbage', { city: 'village' }))[0], 'town'); assert.equal(validate('civic', f({ region: '', topic: 'bus' }))[0], 'region');
  assert.equal(route('school', f({ region: 'नाशिक' })).to, 'ceozp.nashik@maharashtra.gov.in'); assert.equal(route('shop', f({ region: 'नाशिक' })).to, 'collector.nashik@maharashtra.gov.in'); assert.match(letter('shop', f({ region: 'नाशिक' })).body, /36A[\s\S]*संबंधित विभागाला/);
  const l = relocate('office', pickBody(f({ region: 'नागपूर' }), 'local'), { city: 'नागपूर' }); assert.equal(l.place, 'नागपूर महानगरपालिका'); assert.equal(route('office', l).to, 'mconagpur@gov.in'); assert.match(letter('office', l).body, /२०२२/); assert.equal(validate('office', l, new Date(2026, 11, 27)), null);
  const o = pickOffice(f({ region: 'नागपूर' }), 'other'); assert.equal(route('office', { ...o, place: 'तहसील' }).to, 'collector.nagpur@maharashtra.gov.in');
  assert.equal(route('office', pickOffice(f({ region: 'पुणे' }), 'पोलीस अधीक्षक कार्यालय, पुणे')).to, 'sp.pune.r@mahapolice.gov.in');
  for (const region of REGIONS.slice(1)) for (const [k, t] of Object.entries(TOPICS)) for (const x of t.issues) { const q = relocate('civic', f({ region, topic: k, issue: x.name }), { city: 'village', town: 'नमुना' }); const m = letter('civic', q); assert.ok(isEmail(to(q)) && !/undefined/.test(m.body + m.subject + route('civic', q).label), region + k); assert.ok(area('civic', q).length <= 60); }
});

test('नोंदीवरून कार्डचं शीर्षक', () => {
  assert.deepEqual(describe({ type: 'office', subject: '[चाचणी] गटाराबाबत तक्रार: मॅनहोलचं झाकण नाही, xyz, D वॉर्ड, मुंबई' }), { topic: 'drain', kind: 'गटार', title: 'मॅनहोलचं झाकण नाही' });
  assert.equal(describe({ type: 'office', subject: 'BEST बसबाबत तक्रार: बस वेळेवर येत नाही, x' }).topic, 'bus');
  assert.equal(describe({ type: 'office', subject: 'पाण्याबाबत तक्रार: जलवाहिनी फुटली, गळती, x' }).title, 'जलवाहिनी फुटली, गळती');
  assert.equal(describe({ type: 'school', subject: '[चाचणी] मराठी भाषेबाबत तक्रार: xyz, मुंबई शहर' }).kind, 'शाळा'); assert.equal(describe({ type: 'shop', subject: 'काहीही' }).kind, 'दुकानाची पाटी');
});

test('फोनवरची मेल लिंक सगळं भरते', () => {
  const m = { to: 'a@b.in', cc: 'c@d.in', subject: 'पाणी & वीज', body: 'ओळ १\nओळ २' }, u = new URL(mailtoUrl(m));
  assert.equal(u.pathname, 'a@b.in');
  assert.deepEqual([u.searchParams.get('cc'), u.searchParams.get('subject'), u.searchParams.get('body')], ['c@d.in', 'पाणी & वीज', 'ओळ १\r\nओळ २']);
  assert.ok(!mailtoUrl({ ...m, cc: '' }).includes('cc='));
  assert.match(gmailAppUrl(m), /^googlegmail:\/\/\/co\?to=a%40b\.in&cc=/);
});
test('फोन आणि Instagram ब्राउझर ओळखतो', () => {
  assert.deepEqual(device('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Instagram 350.0'), { ios: true, phone: true, inApp: true });
  assert.deepEqual(device('Mozilla/5.0 (Linux; Android 15; Pixel 8) Chrome/140 Mobile Safari/537.36'), { ios: false, phone: true, inApp: false });
  assert.deepEqual(device('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/140'), { ios: false, phone: false, inApp: false });
});

test('फोटोवरच्या ओळी आणि पत्रातला नकाशा', () => {
  const at = new Date(2026, 11, 27, 16, 5).getTime(), base = { title: 'खड्डा', where: 'पैठण', at };
  assert.equal(stampLines(base).length, 3);
  assert.deepEqual([at, new Date(2026, 0, 1, 0, 9)].map(clock), ['दुपारी ४:०५', 'रात्री १२:०९']);
  assert.equal(stampLines({ ...base, gps: { lat: 19.4812345, lng: 75.38, acc: 11.6 } })[3], 'GPS 19.48123, 75.38000 (±12 m)');
  assert.ok(isFresh(at, at + 60e3) && !isFresh(at, at + 36e5));
  const link = 'नकाशा: https://maps.google.com/?q=19.1,72.8';
  for (const [k, o] of [['shop', { ward: 'K/West' }], ['civic', { topic: 'road', ward: 'K/West' }]]) { assert.ok(letter(k, f({ ...o, map: '19.1,72.8' })).body.includes(link)); assert.ok(!letter(k, f(o)).body.includes('नकाशा')); }
  assert.ok(!letter('shop', f({ ward: 'K/West' })).body.includes('छायाचित्र'));
});

test('RTI अर्ज: कार्यालय, १५० शब्द, ऑनलाइन की कागदावर', () => {
  const l = letter('civic', f({ topic: 'garbage', region: 'पुणे', city: 'पुणे', place: 'क '.repeat(45).trim(), issue: TOPICS.garbage.issues[0].name })), c = { ...l, recipient: 'feedback@punecorporation.org', sent_at: '2026-11-20T10:00:00Z', reference_no: 'क/१२३' };
  assert.equal(rtiOffice(c), 'आयुक्त, पुणे महानगरपालिका यांचे कार्यालय');
  assert.ok(rtiAsk(c).split(/\s+/).length <= 150, String(rtiAsk(c).split(/\s+/).length));
  assert.match(rtiForm(c, { name: 'नमुना' }), /कलम ६\(१\)[\s\S]*नमुना[\s\S]*नाही/);
  assert.deepEqual([rtiOnline(c), rtiOnline({ recipient: 'ac.a@mcgm.gov.in' }), rtiAllowed({ recipient: 'customercare@tatapower.com' }), rtiAllowed({ recipient: 'helpdesk.mumbaielectricity@adani.com' })], [true, false, false, false]);
});

test('शेअर कार्डवर वॉर्ड किंवा गाव येत नाही', () => {
  assert.deepEqual(['A वॉर्ड, मुंबई', 'पैठण, छत्रपती संभाजीनगर', 'पुणे'].map(cardCity), ['मुंबई', 'छत्रपती संभाजीनगर', 'पुणे']);
  assert.ok(!decodeURIComponent(iconUrl('<svg viewBox="0 0 1 1"><path fill="var(--ic-gap)"/><path fill="var(--ic)"/></svg>')).includes('var('));
});

test('फोटो अपलोड झाला तर पत्रात लिंक, नाहीतर सोबत जोडल्याचा उल्लेख', () => {
  const b = (o) => letter('civic', f({ topic: 'road', ward: 'A', photo: 'yes', ...o })).body;
  assert.match(b({ link: 'https://ek-takrar.vercel.app/p/x.jpg' }), /छायाचित्र: https:\/\/ek-takrar\.vercel\.app\/p\/x\.jpg/); assert.ok(!b({ link: 'x' }).includes('सोबत')); assert.match(b({}), /सोबत: छायाचित्र/);
});
