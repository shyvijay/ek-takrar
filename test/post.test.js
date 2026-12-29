import test from 'node:test';
import { sharePhoto } from '../lib/photo.js';
import assert from 'node:assert/strict';
import { emptyForm, gmailAppUrl, gmailUrl, mailtoUrl, pickOffice } from '../lib/complaint.js';
import { SUPPLIERS, TOPICS } from '../lib/topics.js';
import { COLLECTORS, WARDS } from '../lib/directory.js';
import { CITIES, DISTRICTS, REGIONS, collectorOf, officesFor, policeRoute } from '../lib/state.js';
import { HANDLES, X_MAX, handleFor, postText, size, wardHandle, xUrl } from '../lib/post.js';
const f = (o) => ({ ...emptyForm(), region: 'मुंबई', ward: 'K/West', topic: 'road', issue: 'रस्त्यात खड्डे', place: 'एस. व्ही. रोड', date: '2026-12-20', ...o });

test('जाहीर पोस्टमध्ये खासगी माहिती नाही', () => {
  const t = postText('civic', f({ name: 'गुप्तनाव', address: 'गुप्तपत्ता', details: 'गुप्ततपशील', map: '19.1,72.8', link: 'https://x.in/p/a.jpg' }));
  assert.match(t, /रस्त्यात खड्डे: एस\. व्ही\. रोड, K\/West/); assert.ok(t.endsWith('\n@mybmc @mybmcWardKW')); assert.doesNotMatch(t, /गुप्त|19\.1|https/);
});
test('सर्वात लांब ठिकाणासहही X च्या मर्यादेत', () => {
  for (const [topic, t] of Object.entries(TOPICS)) for (const x of t.issues) assert.ok(size(postText('civic', f({ topic, issue: x.name, place: 'क'.repeat(90) }))) <= X_MAX);
});
test('फक्त खात्रीची खाती', () => {
  assert.deepEqual(['a@mcgm.gov.in', 'customercare@mahadiscom.in', 'x@adani.com', ''].map((t) => handleFor(t)), ['@mybmc', '@MSEDCL', '', '']);
  assert.equal(new URL(xUrl('अ & ब\n#१')).searchParams.get('text'), 'अ & ब\n#१');
});
test('वॉर्डचं X खातं', () => {
  assert.deepEqual(['A', 'F/South', 'G/North', 'H/East', 'R/Central', 'K/North', 'P/East', ''].map(wardHandle), ['@mybmcWardA', '@mybmcWardFS', '@mybmcWardGN', '@mybmcWardHE', '@mybmcWardRC', '', '', '']);
  assert.equal(new Set(WARDS.map((w) => wardHandle(w[0])).filter(Boolean)).size, 24);
  assert.ok(postText('civic', f({ ward: 'K/North' })).endsWith('\n@mybmc'));
  assert.ok(postText('shop', f({ ward: 'T' })).endsWith('@mybmc @mybmcWardT'));
});
test('X यादीतला प्रत्येक ईमेल खरंच वापरात आहे', () => {
  const D = Object.keys(DISTRICTS), used = new Set([...CITIES.map((c) => c.email), ...Object.values(COLLECTORS).map((c) => c.email), ...D.map((d) => collectorOf(d).email), ...D.flatMap((d) => [DISTRICTS[d].sp, DISTRICTS[d].zp]), ...REGIONS.flatMap((x) => officesFor(x).flatMap(([, l]) => l.map((o) => o.email))), ...CITIES.map((c) => policeRoute({ region: c.district, city: c.name }).to), ...Object.values(SUPPLIERS).map((x) => x.to), 'transport@bestundertaking.com', 'gmtraffic@msrtc.gov.in']);
  assert.deepEqual(Object.keys(HANDLES).filter((e) => !used.has(e)), []);
  assert.ok(Object.values(HANDLES).every((h) => /^@\w{4,15}$/.test(h)));
});
test('मुंबई आणि नंदुरबार जिल्हाधिकारी: टॅग पोस्टमध्ये येतो', () => {
  for (const [district, h] of [['मुंबई शहर', '@COMumbaicity'], ['मुंबई उपनगर', '@MSDCollector']]) assert.ok(postText('office', f({ district, officeEmail: '' })).endsWith(`\n${h}`), district);
  assert.equal(handleFor(collectorOf('नंदुरबार').email), '@DC_Nandurbar');
});
test('एकच खातं दोन कार्यालयांना नाही', () => { const l = Object.values(HANDLES).map((h) => h.toLowerCase()); assert.deepEqual(l.filter((h, i) => l.indexOf(h) !== i), []); });
test('जिल्हा परिषद आणि मंत्रालय: टॅग योग्य खात्याला', () => {
  const school = f({ region: 'पुणे', city: 'ग्रामपंचायत', town: 'वाघोली', ward: '', issue: 'x' });
  assert.ok(postText('school', school).endsWith('\n@PuneZp'));
  assert.ok(postText('office', pickOffice(f({ issue: 'x' }), 'महसूल विभाग, मंत्रालय')).endsWith('\n@maharevenue'));
});
test('चाचणी मोडमध्ये टॅग नाही', () => assert.ok(!postText('civic', f(), { tag: false }).includes('@')));

test('विषय आणि मजकूर तयार नसतानाही मेलची लिंक मोडत नाही', () => {
  for (const u of [gmailUrl, mailtoUrl, gmailAppUrl]) assert.doesNotMatch(u({ to: 'a@b.in' }), /undefined/);
});
test('फोटो शेअर: मजकूर आधी कॉपी होतो आणि रद्द केलेलं चूक मानलं जात नाही', async () => {
  const run = async (err) => { const log = []; const nav = { clipboard: { writeText: async (t) => { log.push(`copy ${t}`); } }, share: async (d) => { log.push(`share ${d.text} ${d.files.length} ${'copy' in d}`); if (err) throw Object.assign(new Error(), { name: err }); } }; return [await sharePhoto({}, { copy: 'क', text: 'क' }, nav), ...log]; };
  assert.deepEqual(await run(), ['ok', 'copy क', 'share क 1 false']); assert.equal((await run('AbortError'))[0], 'cancel'); assert.equal((await run('NotAllowedError'))[0], 'fail');
});
