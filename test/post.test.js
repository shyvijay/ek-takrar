import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyForm } from '../lib/complaint.js';
import { TOPICS } from '../lib/topics.js';
import { WARDS } from '../lib/directory.js';
import { CITIES, DISTRICTS, collectorOf, policeRoute } from '../lib/state.js';
import { SUPPLIERS } from '../lib/topics.js';
import { HANDLES, X_MAX, handleFor, postText, size, wardHandle, xUrl } from '../lib/post.js';
const f = (o) => ({ ...emptyForm(), region: 'मुंबई', ward: 'K/West', topic: 'road', issue: 'रस्त्यात खड्डे', place: 'एस. व्ही. रोड', date: '2026-12-20', ...o });

test('जाहीर पोस्टमध्ये खासगी माहिती नाही', () => {
  const t = postText('x', 'civic', f({ name: 'गुप्तनाव', address: 'गुप्तपत्ता', details: 'गुप्ततपशील', map: '19.1,72.8', link: 'https://x.in/p/a.jpg' }));
  assert.match(t, /रस्त्यात खड्डे: एस\. व्ही\. रोड, K\/West/); assert.ok(t.endsWith('\n@mybmc @mybmcWardKW')); assert.doesNotMatch(t, /गुप्त|19\.1|https/);
});
test('सर्वात लांब ठिकाणासहही X च्या मर्यादेत', () => {
  for (const [topic, t] of Object.entries(TOPICS)) for (const x of t.issues) assert.ok(size(postText('x', 'civic', f({ topic, issue: x.name, place: 'क'.repeat(90) }))) <= X_MAX);
});
test('फक्त खात्रीची खाती, Facebook वर X चा टॅग नाही', () => {
  assert.deepEqual(['a@mcgm.gov.in', 'customercare@mahadiscom.in', 'x@adani.com', ''].map((t) => handleFor(t)), ['@mybmc', '@MSEDCL', '', '']);
  assert.ok(!postText('facebook', 'civic', f()).includes('@'));
  assert.equal(new URL(xUrl('अ & ब\n#१')).searchParams.get('text'), 'अ & ब\n#१');
});
test('वॉर्डचं X खातं', () => {
  assert.deepEqual(['A', 'F/South', 'G/North', 'H/East', 'R/Central', 'K/North', 'P/East', ''].map(wardHandle), ['@mybmcWardA', '@mybmcWardFS', '@mybmcWardGN', '@mybmcWardHE', '@mybmcWardRC', '', '', '']);
  assert.equal(new Set(WARDS.map((w) => wardHandle(w[0])).filter(Boolean)).size, 24);
  assert.ok(postText('x', 'civic', f({ ward: 'K/North' })).endsWith('\n@mybmc'));
  assert.ok(postText('x', 'shop', f({ ward: 'T' })).endsWith('@mybmc @mybmcWardT'));
});
test('X यादीतला प्रत्येक ईमेल खरंच वापरात आहे', () => {
  const D = Object.keys(DISTRICTS), used = new Set([...CITIES.map((c) => c.email), ...D.map((d) => collectorOf(d).email), ...D.map((d) => DISTRICTS[d].sp), ...CITIES.map((c) => policeRoute({ region: c.district, city: c.name }).to), ...Object.values(SUPPLIERS).map((x) => x.to), 'cp.mumbai@mahapolice.gov.in', 'transport@bestundertaking.com', 'gmtraffic@msrtc.gov.in']);
  assert.deepEqual(Object.keys(HANDLES).filter((e) => !used.has(e)), []);
  assert.ok(Object.values(HANDLES).every((h) => /^@\w{4,15}$/.test(h)));
});
test('चाचणी मोडमध्ये टॅग नाही', () => assert.ok(!postText('x', 'civic', f(), { tag: false }).includes('@')));
