import test from 'node:test';
import assert from 'node:assert/strict';
import { searchStations, stationsNamed } from '../lib/stations.js';
import { DISTRICT_LIST, MAX, WARD_LIST, cityList, findIn, firstFew, orgList } from '../lib/find.js';
import { CITIES, REGIONS, searchOffices } from '../lib/state.js';
import { WARDS } from '../lib/directory.js';
const top = (l, q) => findIn(l, q).shown.map((o) => o.v);
test('कुठेही चारपेक्षा जास्त पर्याय नाहीत', () => {
  for (const l of [DISTRICT_LIST, WARD_LIST, ...REGIONS.map(cityList), ...REGIONS.map((r) => orgList('rail', r)), orgList('bank', 'पुणे')]) for (const q of ['', 'a', 'न', 'पुणे']) assert.ok(findIn(l, q).shown.length <= MAX);
  for (const q of ['', 'पोलीस']) assert.ok(firstFew(searchOffices(q, 'पुणे')).shown.reduce((n, [, l]) => n + l.length, 0) <= MAX);
});
test('प्रत्येक जिल्हा, शहर आणि वॉर्ड मराठी व इंग्रजी नावाने पहिला सापडतो', () => {
  assert.equal(DISTRICT_LIST.length, REGIONS.length);
  for (const o of DISTRICT_LIST) { assert.ok(o.k, o.v); assert.equal(top(DISTRICT_LIST, o.v)[0], o.v); assert.equal(top(DISTRICT_LIST, o.k.split(' ')[0])[0], o.v); }
  for (const c of CITIES) { const l = cityList(c.district), o = l.find((x) => x.v === c.name); assert.ok(o.k, c.name); assert.ok(top(l, c.name).includes(c.name)); assert.ok(top(l, o.k.split(' ')[0]).includes(c.name)); }
  for (const w of WARDS) assert.equal(top(WARD_LIST, w[0])[0], w[0]);
  assert.equal(top(WARD_LIST, 'andheri west')[0], 'K/West'); assert.equal(top(WARD_LIST, 'दादर')[0], 'G/North'); assert.equal(top(DISTRICT_LIST, 'Aurangabad')[0], 'छत्रपती संभाजीनगर');
});
test('ग्रामपंचायत आणि नगरपरिषद नेहमी दिसतात, न सापडलेलं कळतं', () => {
  assert.deepEqual(top(cityList('ठाणे'), 'शहापूर'), ['council', 'village']); assert.equal(findIn(DISTRICT_LIST, 'दिल्ली').none, true); assert.ok(top(orgList('bank', 'पुणे'), 'sbi').includes('sbi'));
});
test('शुद्धलेखनातला छोटा फरक चालतो', () => {
  for (const [q, v] of [['पूणे', 'पुणे'], ['सोलापुर', 'सोलापूर'], ['नासिक', 'नाशिक'], ['ठाने', 'ठाणे'], ['मुम्बई', 'मुंबई'], ['जलगांव', 'जळगाव']]) assert.equal(top(DISTRICT_LIST, q)[0], v, q);
  assert.equal(top(WARD_LIST, 'अन्धेरी')[0], 'K/East'); assert.equal(stationsNamed('सोलापुर स्टेशन')[0].org, 'sur'); assert.equal(searchStations('डोंबीवली')[0].name, 'डोंबिवली स्थानक'); assert.ok(searchOffices('पोलिस', 'पुणे').length);
});
