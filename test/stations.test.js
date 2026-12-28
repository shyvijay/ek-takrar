import test from 'node:test';
import assert from 'node:assert/strict';
import { STATIONS, searchStations, stationsNamed } from '../lib/stations.js';
import { orgsFor } from '../lib/central.js';
import { emptyForm, setStation } from '../lib/complaint.js';
const go = (place, f = {}) => { const r = setStation({ ...emptyForm(), ...f }, place); return [r.region, r.org]; };
test('स्थानकांचा विभाग त्या जिल्ह्याच्या यादीत असतो', () => {
  for (const s of STATIONS) { assert.ok(s.name && s.en, JSON.stringify(s)); assert.ok(orgsFor('rail', s.region)[0].some(([id]) => id === s.org), `${s.name} ${s.region} ${s.org}`); }
});
test('एकाच नावाची स्थानकं फक्त माहीत असलेली', () => {
  const dup = [...new Set(STATIONS.filter((s) => stationsNamed(s.name).length > 1 || stationsNamed(s.en).length > 1).map((s) => s.name))];
  assert.deepEqual(dup, ['दादर']);
});
test('स्थानकावरून जिल्हा आणि विभाग', () => {
  assert.deepEqual(go('सोलापूर'), ['सोलापूर', 'sur']); assert.deepEqual(go('Solapur Junction'), ['सोलापूर', 'sur']); assert.deepEqual(go('उदगीर स्थानक', { region: 'पुणे', org: 'pa' }), ['लातूर', 'sc']);
  assert.deepEqual(go('अंधेरी रेल्वे स्टेशन'), ['मुंबई', 'bct']); assert.deepEqual(go('दादर'), ['मुंबई', '']); assert.deepEqual(go('दादर', { region: 'मुंबई', org: 'bct' }), ['मुंबई', 'bct']);
  assert.deepEqual(go('लातूर रो', { region: 'लातूर', org: 'sur', place: 'लातूर' }), ['लातूर', '']); assert.deepEqual(go('अनोळखी', { region: 'सोलापूर', org: 'sur' }), ['सोलापूर', 'sur']);
});
test('शोधात जास्तीत जास्त चार स्थानकं', () => {
  const names = (q) => searchStations(q).map((s) => s.name);
  for (const q of ['न', 'a', 'गाव', 'रोड']) assert.equal(names(q).length, 4);
  assert.equal(names('सोला')[0], 'सोलापूर स्थानक'); assert.equal(names('sola')[0], 'सोलापूर स्थानक'); assert.equal(names('लातूर')[0], 'लातूर स्थानक');
  assert.equal(names('दादर').filter((n) => n === 'दादर स्थानक').length, 1); assert.deepEqual(names(''), []); assert.deepEqual(names('डेक्कन क्वीन'), []);
});
test('जवळपास सारखी नावं मिसळत नाहीत', () => {
  assert.deepEqual(['अजनी', 'अंजनी', 'सेलू', 'शेलू'].map((n) => go(n)[0]), ['नागपूर', 'रत्नागिरी', 'परभणी', 'रायगड']);
  for (const s of STATIONS) assert.equal(searchStations(s.name)[0].name.replace(' स्थानक', ''), s.name);
});
