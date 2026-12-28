import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyForm } from '../lib/complaint.js';
import { TOPICS } from '../lib/topics.js';
import { X_MAX, handleFor, postText, size, xUrl } from '../lib/post.js';
const f = (o) => ({ ...emptyForm(), region: 'मुंबई', ward: 'K/West', topic: 'road', issue: 'रस्त्यात खड्डे', place: 'एस. व्ही. रोड', date: '2026-12-20', ...o });

test('जाहीर पोस्टमध्ये खासगी माहिती नाही', () => {
  const t = postText('x', 'civic', f({ name: 'गुप्तनाव', address: 'गुप्तपत्ता', details: 'गुप्ततपशील', map: '19.1,72.8', link: 'https://x.in/p/a.jpg' }), 'ac.kw@mcgm.gov.in');
  assert.match(t, /रस्त्यात खड्डे: एस\. व्ही\. रोड, K\/West/); assert.ok(t.endsWith('\n@mybmc')); assert.doesNotMatch(t, /गुप्त|19\.1|https/);
});
test('सर्वात लांब ठिकाणासहही X च्या मर्यादेत', () => {
  for (const [topic, t] of Object.entries(TOPICS)) for (const x of t.issues) assert.ok(size(postText('x', 'civic', f({ topic, issue: x.name, place: 'क'.repeat(90) }), 'a@mcgm.gov.in')) <= X_MAX);
});
test('फक्त खात्रीची खाती, Facebook वर X चा टॅग नाही', () => {
  assert.deepEqual(['a@mcgm.gov.in', 'customercare@mahadiscom.in', 'x@adani.com', ''].map(handleFor), ['@mybmc', '@MSEDCL', '', '']);
  assert.ok(!postText('facebook', 'civic', f(), 'a@mcgm.gov.in').includes('@'));
  assert.equal(new URL(xUrl('अ & ब\n#१')).searchParams.get('text'), 'अ & ब\n#१');
});
