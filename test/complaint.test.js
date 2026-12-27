import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyForm, gmailUrl, letter, normalizeMobile, route, validate, isEmail } from '../lib/complaint.js';
import { WARDS } from '../lib/directory.js';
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
test('मोबाईल', () => { assert.equal(normalizeMobile('९८७६५ ४३२१०'), '+919876543210'); assert.equal(normalizeMobile('+91 98765-43210'), '+919876543210'); assert.equal(normalizeMobile('12345'), null); });
test('तपासणी', () => { assert.equal(validate('shop', f({}))[0], 'ward'); assert.equal(validate('shop', f({ ward: 'A', date: '2099-01-01' }))[0], 'date'); assert.equal(validate('shop', f({ ward: 'A' }), new Date(2026, 11, 27)), null); });
