import test from 'node:test';
import assert from 'node:assert/strict';
import { goodCases, readJson, testMode } from '../lib/store.js';
const store = (o = {}) => ({ getItem: (k) => o[k] ?? null, setItem: (k, v) => { o[k] = v; }, removeItem: (k) => { delete o[k]; } });
const blocked = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); }, removeItem() { throw new Error('denied'); } };

test('मोडलेला जतन डेटा पान कोसळवत नाही', () => {
  for (const v of ['{bad', 'null', '{"a":1}', '5', '"x"', undefined]) assert.deepEqual(readJson('k', [], store({ k: v })), [], v);
  for (const v of ['[1]', 'null', 'x']) assert.deepEqual(readJson('k', {}, store({ k: v })), {}, v);
  assert.deepEqual(readJson('k', [], store({ k: '[1]' })), [1]); assert.deepEqual(readJson('k', [], blocked), []);
  const c = { id: '1', type: 'office', place: 'x', area: 'y', recipient: 'a@b.in', subject: 's', body: 'b', sent_at: '2026-12-01T05:00:00Z' };
  assert.deepEqual(goodCases([null, 5, {}, { ...c, sent_at: 'x' }, { ...c, subject: undefined }, c]), [c]);
});
test('storage बंद असतानाही चाचणी मोड पाळला जातो', () => {
  assert.equal(testMode('?test=1', 't', blocked), true); assert.equal(testMode('', 't', blocked), false);
  const s = store(); assert.deepEqual([testMode('?test=1', 't', s), testMode('', 't', s), testMode('?test=0', 't', s), testMode('', 't', s)], [true, true, false, false]);
});
