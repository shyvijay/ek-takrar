import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyForm, gmailUrl, letter, route, validate, isEmail, calendarUrl, portalFor, reminder, pickOffice, pickBody } from '../lib/complaint.js';
import { WARDS, OFFICES, searchOffices } from '../lib/directory.js';
import { TOPICS, SUPPLIERS, supplierFor } from '../lib/topics.js';
const f = (o) => ({ ...emptyForm(), place: 'नमुना', date: '2026-12-20', issue: 'x', ...o });

test('योग्य विभागाकडे जाते', () => {
  assert.deepEqual([route('shop', f({ ward: 'K/West' })).to, route('shop', f({ ward: 'K/West' })).cc], ['ci.se@mcgm.gov.in', 'ac.kw@mcgm.gov.in']);
  assert.equal(route('office', f({ body: 'local', ward: 'H/East' })).to, 'ac.heast@mcgm.gov.in');
  assert.equal(route('office', f({ district: 'मुंबई उपनगर' })).to, 'collector.mumbaisuburb@maharashtra.gov.in');
  assert.equal(route('office', f({ district: 'मुंबई शहर', officeEmail: 'a@b.in' })).cc, 'collector.mumbaicity@maharashtra.gov.in');
});
test('न सापडलेला ईमेल रिकामाच राहतो', () => assert.equal(route('school', f({ level: 'secondary' })).to, ''));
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
