import test from 'node:test';
import assert from 'node:assert/strict';
import { caseKey, complaints, isNew, today, visits } from '../lib/visit.js';
const mem = () => { const m = {}; return { getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = v; } }; };
const env = { base: 'https://db', anon: 'k' };
test('दिवसातून एकच भेट, भारतीय दिवसाप्रमाणे', () => {
  const s = mem(); assert.deepEqual([isNew('2026-12-30', s), isNew('2026-12-30', s), isNew('2026-12-31', s)], [true, false, true]);
  assert.equal(today(new Date('2026-12-30T19:00:00Z')), '2026-12-31');
  assert.equal(isNew('x', { getItem() { throw new Error(); } }), false);
});
test('टेस्ट मोड आणि रिफ्रेश मोजले जात नाहीत', async () => {
  const sent = [], store = mem(), get = async (_, o) => { sent.push(JSON.parse(o.body).p_add); return { ok: true, json: async () => 7 }; };
  assert.equal(await visits({ ...env, test: true, store, get }), 7); await visits({ ...env, store, get }); await visits({ ...env, store, get });
  assert.deepEqual(sent, [false, true, false]);
});
test('चूक झाली तर आकडा दिसत नाही', async () => {
  for (const get of [async () => { throw new Error(); }, async () => ({ ok: false }), async () => ({ ok: true, json: async () => ({ message: 'x' }) })]) assert.equal(await visits({ ...env, store: mem(), get }), 0);
  assert.equal(await visits({ base: '', anon: '' }), 0);
});
test('तयार झालेल्या तक्रारी: फक्त आकडा जातो, मजकूर नाही', async () => {
  const sent = [], get = async (u, o) => { sent.push([u, o.body]); return { ok: true, json: async () => 9 }; };
  assert.equal(await complaints(false, { ...env, get }), 9); assert.equal(await complaints(true, { ...env, get }), 9);
  assert.deepEqual(sent, [['https://db/rest/v1/rpc/count_complaint', '{"p_add":false}'], ['https://db/rest/v1/rpc/count_complaint', '{"p_add":true}']]);
});
test('नाव किंवा शब्द बदलले तरी तक्रार तीच, ठिकाण बदललं की वेगळी', () => {
  const f = { topic: 'road', issue: 'खड्डा', region: 'पुणे', place: 'कोथरूड', name: 'अ', v: 1 };
  assert.equal(caseKey('civic', f), caseKey('civic', { ...f, name: 'ब', v: 2, place: 'कोथरूड ' }));
  assert.notEqual(caseKey('civic', f), caseKey('civic', { ...f, place: 'वारजे' }));
});
