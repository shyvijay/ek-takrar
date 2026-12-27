import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyForm, gmailUrl, letter, route, validate, isEmail, calendarUrl, portalFor, reminder, pickOffice, pickBody } from '../lib/complaint.js';
import { WARDS, OFFICES, searchOffices } from '../lib/directory.js';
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
  assert.equal(new Set(all.map((o) => o.name)).size, all.length); assert.ok(all.every((o) => o.name.length <= 60 && o.district)); console.log('offices', all.length, 'with email', all.filter((o) => o.email).length);
  const hit = (q) => searchOffices(q).flatMap((x) => x[1]).map((o) => o.name);
  assert.deepEqual(hit('महसूल'), ['महसूल विभाग, मंत्रालय']); assert.deepEqual(hit('Revenue'), ['महसूल विभाग, मंत्रालय']); assert.equal(hit('आरटीओ').length, 4); assert.equal(hit('xyz').length, 0);
});
