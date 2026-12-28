import test from 'node:test';
import assert from 'node:assert/strict';
import { REGIONS } from '../lib/state.js';
import { area, describe, emptyForm, isEmail, letter, portalFor, relocate, route, validate } from '../lib/complaint.js';
import { CENTRAL_TYPES, orgsFor } from '../lib/central.js';
import { X_MAX, postText, size } from '../lib/post.js';
import { rtiAllowed } from '../lib/rti.js';
const f = (o) => ({ ...emptyForm(), region: 'मुंबई', place: 'दादर', date: '2026-12-20', name: 'न', ...o });

test('रेल्वे, बँक, पोस्ट योग्य ठिकाणी', () => {
  assert.deepEqual([route('rail', f({ org: 'pa' })).to, route('rail', f({ org: 'pa' })).cc], ['drm@pa.railnet.gov.in', 'gm@cr.railnet.gov.in']);
  assert.deepEqual(['मुंबई', 'पुणे'].map((region) => route('bank', f({ org: 'sbi', region })).to), ['agmcustomer.lhomum@sbi.co.in', 'agmcustomer.lhomah@sbi.co.in']);
  for (const t of Object.keys(CENTRAL_TYPES)) for (const [org] of orgsFor(t).flat()) { const r = route(t, f({ org })); assert.ok(r.to ? isEmail(r.to) && r.source?.url : !r.source || r.source.url); assert.ok(r.label); }
});
test('इतर बँकेच्या पत्रात रिकामी जागा राहत नाही', () => assert.doesNotMatch(letter('bank', f({ org: 'other', issue: 'x' })).body, /\(/));
test('तपासणी: संस्था हवी, वॉर्ड किंवा जिल्हा उपविभाग नको', () => {
  const x = f({ issue: 'घोषणा मराठीत होत नाहीत' }), now = new Date(2026, 11, 28);
  assert.equal(validate('rail', x, now)[0], 'org'); assert.equal(validate('rail', { ...x, org: 'bb' }, now), null); assert.equal(area('rail', x), 'मुंबई');
});
test('नियम फक्त जिथे सापडला तिथेच', () => {
  const b = (t, issue, org) => letter(t, f({ issue, org })).body;
  assert.match(b('rail', 'स्थानकावरचे फलक मराठीत नाहीत', 'bb'), /प्रादेशिक भाषा, हिंदी आणि इंग्रजी/); assert.doesNotMatch(b('rail', 'घोषणा मराठीत होत नाहीत', 'bb'), /नुसार/);
  assert.match(b('bank', 'फॉर्म, स्लिप किंवा पासबुक मराठीत नाही', 'sbi'), /रिझर्व्ह बँकेच्या/); assert.doesNotMatch(b('post', 'फॉर्म मराठीत नाहीत', 'mh'), /अधिनियम|नुसार|undefined/);
});
test('जतन नोंदीवरून प्रकार, पोर्टल आणि RTI', () => {
  const c = (t) => ({ type: 'office', area: 'पुणे', subject: `[चाचणी] ${letter(t, f({ org: 'mh' })).subject}` });
  assert.deepEqual(['rail', 'bank', 'post'].map((t) => describe(c(t)).topic), ['rail', 'bank', 'post']);
  assert.deepEqual(['rail', 'bank', 'post'].map((t) => portalFor(c(t))?.name), ['RailMadad', undefined, 'CPGRAMS']);
  assert.equal(rtiAllowed(c('rail')), false); assert.equal(describe({ type: 'office', subject: 'मराठी भाषेबाबत तक्रार: x' }).topic, '');
});
test('X पोस्ट मर्यादेत आणि टॅगसह', () => {
  for (const [t, m] of Object.entries(CENTRAL_TYPES)) for (const [org] of orgsFor(t).flat()) for (const i of m.issues) assert.ok(size(postText('x', t, f({ org, issue: i.name, place: 'क'.repeat(90) }))) <= X_MAX);
  assert.ok(postText('x', 'rail', f({ org: 'bct', issue: 'x' })).endsWith('\n@WesternRly @drmbct'));
  for (const [org, name] of orgsFor('rail', 'सोलापूर').flat()) { const { x } = route('rail', f({ org })); assert.match(x, /^@\w{4,15}( @\w{4,15})?$/, name); if (!['kr', 'nag'].includes(org)) assert.equal(x.split(' ').length, 2, name); }
});
test('रेल्वे विभाग जिल्ह्यानुसार', () => {
  const ids = (r) => orgsFor('rail', r).map((l) => l.map((x) => x[0]));
  assert.deepEqual(ids('मुंबई'), [['bb', 'bct'], []]); assert.ok(REGIONS.every((r) => ids(r)[0].length)); assert.equal(ids('सोलापूर').flat().length, 11);
  assert.deepEqual([ids('लातूर')[0], ids('नाशिक')[0], ids('नांदेड')[0]], [['sur', 'sc'], ['bsl', 'ned', 'bb', 'pa'], ['ned', 'hyb']]);
  assert.match(orgsFor('rail', 'लातूर')[0][1][1], /सिकंदराबाद विभाग \(.*उदगीर/); assert.equal(route('rail', f({ org: 'sc' })).label, 'दक्षिण मध्य रेल्वे, सिकंदराबाद विभाग');
  assert.equal(relocate('rail', f({ org: 'sur' }), { region: 'मुंबई' }).org, ''); assert.equal(relocate('rail', f(), { region: 'सोलापूर' }).org, 'sur');
  assert.equal(relocate('bank', f({ org: 'sbi' }), { region: 'पुणे' }).org, 'sbi');
});
