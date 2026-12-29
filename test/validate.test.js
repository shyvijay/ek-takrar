import { rtiOnline } from '../lib/rti.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { describe, emptyForm, isEmail, isRef, letter, route, validate, validateMail, validateName } from '../lib/complaint.js';
import { DISTRICTS, REGIONS, officesFor } from '../lib/state.js';
import { TOPICS } from '../lib/topics.js';
import { HANDLES, postText } from '../lib/post.js';
import { searchStations, STATIONS } from '../lib/stations.js';
const now = new Date(2026, 11, 28), shop = (o) => validate('shop', { ...emptyForm(), region: 'पुणे', issue: 'x', place: 'नमुना', date: '2026-12-20', ...o }, now);

test('ठिकाण अर्थपूर्ण हवं', () => {
  for (const place of ['.', '--', '12', 'क', '👍👍']) assert.equal(shop({ place })?.[0], 'place', place);
  for (const place of ['एस. व्ही. रोड', 'MG Road 12', 'ST', 'दुकान क्र. ४, FC रोड', 'गट नं. 1234567']) assert.equal(shop({ place }), null, place);
});
test('जाहीर होणाऱ्या ठिकाणात फोन किंवा ईमेल नाही', () => {
  for (const place of ['राम 9876543210', 'राम ९८७६५ ४३२१०', '98765-43210 दुकान', 'a@b.in दुकान']) assert.match(shop({ place })?.[1] ?? '', /फोन/, place);
  assert.equal(validate('civic', { ...emptyForm(), region: 'पुणे', topic: 'garbage', issue: 'x', city: 'village', town: '9876543210', place: 'x रोड', date: '2026-12-20' }, now)[0], 'town');
});
test('तारीख एका वर्षाच्या आतली', () => {
  assert.deepEqual(['2026-12-29', '2025-12-01', '0026-12-20', '2026-13-x'].map((date) => shop({ date })?.[0]), Array(4).fill('date'));
  assert.equal(shop({ date: '2025-12-28' }), null); assert.equal(shop({ date: '2026-12-28' }), null);
});
test('नाव, मजकूर आणि क्रमांक', () => {
  for (const n of ['', ' ', '.', '123', 'अ', 'राम 98', 'a@b.in']) assert.equal(validateName(n)?.[0], 'name', n);
  for (const n of ['राम', "D'Souza", 'श्री. अ. ब. पाटील', 'Om']) assert.equal(validateName(n), null, n);
  assert.deepEqual([validateMail({ subject: ' ', body: 'क'.repeat(50) }), validateMail({ subject: 'विषय', body: ' ' }), validateMail({ subject: 'विषय', body: 'क'.repeat(50) })].map((x) => x?.[0]), ['subject', 'text', undefined]);
  assert.deepEqual(['', 'MH/2026/123', 'क्र. १२३', 'abc', '1', '<b>12</b>'].map(isRef), [true, true, true, false, false, false]);
});
test('ईमेल', () => {
  for (const e of ['a@b', 'a b@c.in', 'राम@b.in', 'a..b@c.in', 'a@b..in', 'a@b.in,', 'a@.in', '']) assert.ok(!isEmail(e), e);
  for (const e of ['a.b+c@mail.co.in', ...Object.keys(HANDLES), ...Object.values(DISTRICTS).flatMap((d) => [d.collector, d.zp, d.sp]), ...REGIONS.flatMap((r) => officesFor(r).flatMap(([, l]) => l.map((o) => o.email).filter(Boolean)))]) assert.ok(isEmail(e), e);
});
test('यादीतून आलेलं प्रत्येक ठिकाण चालतं', () => {
  for (const s of STATIONS) for (const { name, region } of searchStations(s.name)) assert.notEqual(validate('rail', { ...emptyForm(), region, org: 'x', issue: 'x', place: name, date: '2026-12-20' }, now)?.[0], 'place', name);
  for (const r of REGIONS) for (const [, l] of officesFor(r)) for (const o of l) assert.equal(shop({ place: o.name }), null, o.name);
});
test('शौचालय स्थानिक संस्थेकडे, ग्रंथालय संचालनालयाकडे', () => {
  const g = (o) => ({ ...emptyForm(), place: 'नमुना', date: '2026-12-20', name: 'नाव', ...o }), first = (t) => TOPICS[t].issues[0].name;
  const m = route('civic', g({ region: 'मुंबई', ward: 'K/West', topic: 'toilet', issue: first('toilet') })); assert.deepEqual([m.to, m.cc], ['ac.kw@mcgm.gov.in', 'che.swm@mcgm.gov.in']);
  assert.equal(route('civic', g({ region: 'पुणे', city: 'पुणे', topic: 'toilet', issue: first('toilet') })).to, 'feedback@punecorporation.org');
  const lib = (o) => { const f = g({ topic: 'library', issue: first('library'), ...o }), l = letter('civic', f); assert.equal(validate('civic', f, now), null); assert.equal(describe({ ...l, area: f.region, type: 'office' }).topic, 'library'); assert.match(postText('civic', f), /@DolMaharashtra$/); assert.equal(rtiOnline({ ...l, recipient: route('civic', f).to }), false); return route('civic', f).to; };
  assert.deepEqual([lib({ region: 'मुंबई', ward: 'G/North' }), lib({ region: 'मुंबई', ward: 'K/West' }), lib({ region: 'ठाणे' }), lib({ region: 'पालघर' })], ['dlomumbai.dol@maharashtra.gov.in', 'dlomsuburban.dol@maharashtra.gov.in', 'dlo.thane@dol.maharashtra.gov.in', 'director.dol@maharashtra.gov.in']);
  for (const region of REGIONS.slice(1)) assert.equal(lib({ region }).startsWith('dlo'), region !== 'पालघर', region);
});
