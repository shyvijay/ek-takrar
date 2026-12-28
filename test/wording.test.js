import test from 'node:test';
import assert from 'node:assert/strict';
import { VARIANTS, anyWording, wording } from '../lib/wording.js';
import { area, emptyForm, gmailUrl, letter, route } from '../lib/complaint.js';
import { CENTRAL_TYPES, centralOf } from '../lib/central.js';
import { TOPICS } from '../lib/topics.js';
import { X_MAX, postText, size } from '../lib/post.js';
const base = { ...emptyForm(), region: 'पुणे', city: 'पुणे', place: 'नमुना ठिकाण', date: '2026-12-28', name: 'नमुना नाव' };
const cases = [['rail', { org: 'pa', issue: CENTRAL_TYPES.rail.issues[0].name }], ['post', { org: 'mh', issue: 'फॉर्म मराठीत नाहीत' }], ['shop', { issue: 'पाटी मराठीत नाही' }], ['civic', { topic: 'road', issue: TOPICS.road.issues[0].name }]];
test('शब्द बदलले तरी माहिती, नियम आणि प्रकार तेच', () => {
  for (const [type, o] of cases) {
    const zero = letter(type, { ...base, ...o }), law = zero.body.match(/[^\n]*(अधिनियम|मार्गदर्शक)[^\n]*/)?.[0], seen = new Set();
    for (let v = 0; v < VARIANTS; v += 97) {
      const f = { ...base, ...o, v }, l = letter(type, f); seen.add(l.body);
      for (const x of ['नमुना ठिकाण', '२८ डिसेंबर, २०२६', 'नमुना नाव', route(type, f).salute, 'ईमेलवर', area(type, f)]) assert.ok(l.body.includes(x), `${type} ${v} ${x}`);
      if (law) assert.ok(l.body.includes(law)); assert.doesNotMatch(l.body + l.subject, /undefined|\.\.|\n\n\n/); assert.equal(centralOf(l.subject), centralOf(zero.subject));
    }
    assert.ok(seen.size > 50, `${type} ${seen.size}`);
  }
});
test('मूळ मजकूर, मर्यादा आणि स्थिरता', () => {
  assert.equal(wording(0).greet, 'महोदय/महोदया,'); assert.deepEqual(wording(1234), wording(1234)); for (let i = 0; i < 50; i++) { const v = anyWording(); assert.ok(v >= 0 && v < VARIANTS); }
  const long = { ...base, place: 'क'.repeat(90), address: 'क'.repeat(120), details: 'क'.repeat(280), name: 'क'.repeat(60) };
  for (let v = 0; v < VARIANTS; v += 97) for (const [t, o] of cases) { assert.ok(gmailUrl({ to: 'a@b.in', ...letter(t, { ...long, ...o, v }) }).length < 14000); assert.ok(size(postText(t, { ...long, ...o, v })) <= X_MAX); }
});
