'use client';
import { useEffect, useRef, useState } from 'react';
import { ICON, LIST, PLUS, Shop, TILE, hue } from './Art.jsx';
import Scene from './Scene.jsx';
import Camera from './Camera.jsx';
import Install from './Install.jsx';
import Rti from './Rti.jsx';
import ShareCard from './ShareCard.jsx';
import { RTI_DAYS, rtiAllowed } from '../lib/rti.js';
import { stamp, sharePhoto, toFile, toPng } from '../lib/photo.js';
import { canUpload, photoLink, removePhoto, uploadPhoto } from '../lib/upload.js';
import { Logo } from './Brand.jsx';
import { device } from '../lib/device.js';
import { firstOrg, isCentral } from '../lib/central.js';
import { anyWording } from '../lib/wording.js';
import Finder, { More, Picked } from './Finder.jsx';
import { DISTRICT_LIST, WARD_LIST, cityList, firstFew, orgList } from '../lib/find.js';
import { fullName, searchStations, stationsNamed } from '../lib/stations.js';
import Post from './Post.jsx';
import { postText } from '../lib/post.js';
import { goodCases, readJson as read, testMode } from '../lib/store.js';
import { SUPPLIERS, TOPICS, busesIn, suppliersIn } from '../lib/topics.js';
import { MUMBAI, REGIONS, VILLAGE, isTown, searchOffices } from '../lib/state.js';
import { db, hasDb, mayBeSignedIn } from '../lib/supabase.js';
import { COLLECTORS, CHECKED } from '../lib/directory.js';
import { caseKey, complaints, visits } from '../lib/visit.js';
import { ATTACHED, REMIND_DAYS, TYPES, area, calendarUrl, describe, emptyForm, fmt, gmailAppUrl, gmailUrl, isEmail, isRef, letter, localDate, mailtoUrl, mapUrl, meta, pickBody, pickOffice, portalFor, relocate, reminder, route, setStation, usesBody, usesWard, validate, validateMail, validateName } from '../lib/complaint.js';

const DRAFT = 'ek-takrar-draft', TEST = 'ek-takrar-test', PENDING = 'ek-takrar-pending', REGION = 'ek-takrar-region', LOCAL = 'ek-takrar-cases', PHOTOS = 'ek-takrar-photos';
const day = (back = 0) => new Intl.DateTimeFormat('en-CA').format(new Date(Date.now() - back * 864e5));
const days = (c) => Math.floor((Date.now() - new Date(c.sent_at)) / 864e5);
const fresh = () => ({ step: 0, type: '', form: emptyForm(), testTo: '', manualTo: '', subject: null, body: null, opened: false, id: null, photo: null, sign: false, full: false, up: null, via: 'mail' });
const VIA = [['mail', 'ईमेल'], ['x', 'X (Twitter)']];
const SITE = 'https://ek-takrar.vercel.app';
/** नाव किंवा ठिकाण कधीही जात नाही, फक्त विषय */
const shareUrl = (kind) => `https://wa.me/?text=${encodeURIComponent(`${kind ? `मी ‘${kind}’ या विषयावर तक्रार पाठवली. तुमच्या भागात अडचण असेल तर तुम्हीही करा.` : 'खड्डा, कचरा, वीज, पाणी की इंग्रजी पाटी? विषय निवडा, तक्रार मेल तयार मिळतो.'}\n\nएक तक्रार: ${SITE}`)}`;
const out = { target: '_blank', rel: 'noopener noreferrer' };

function OfficePicker({ value, region, onPick }) {
  const [q, setQ] = useState('');
  if (value) return <Picked label="कार्यालय" value={value === 'other' ? 'यादीत नाही' : value} onChange={() => { setQ(''); onPick(''); }} />;
  const { shown: found, more } = firstFew(searchOffices(q, region));
  return <div className="picker"><label>कार्यालय<input id="office" type="search" autoComplete="off" placeholder={region === MUMBAI ? 'शोधा: महसूल, RTO, तहसील' : 'शोधा: महसूल, पोलीस, जिल्हा परिषद'} value={q} onChange={(e) => setQ(e.target.value)} /></label>
    <div className="opts" role="group" aria-label="कार्यालयांची यादी">{found.map(([g, l]) => <div key={g}><p>{g}</p>{l.map((o) => <button key={o.name} onClick={() => onPick(o.name)}>{o.name.replace(', मंत्रालय', '')}</button>)}</div>)}{!found.length && <p>या नावाचं कार्यालय यादीत नाही.</p>}</div><More n={more} />
    <button className="link" onClick={() => onPick('other')}>यादीत नाही, नाव लिहायचं आहे</button></div>;
}

const savedRegion = () => { try { const r = localStorage.getItem(REGION); return REGIONS.includes(r) ? r : ''; } catch { return ''; } };

/** आज, काल किंवा दुसरा दिवस. ब्राउझरची इंग्रजी तारीख फक्त गरज असेल तेव्हाच दिसते. */
function DateField({ value, onChange }) {
  const quick = [['आज', day()], ['काल', day(1)]], [other, setOther] = useState(!!value && !quick.some(([, d]) => d === value));
  return <div className="field" role="group" aria-label="तारीख"><b>तारीख</b><div className="chips">{quick.map(([t, d]) => <button type="button" key={t} aria-pressed={!other && value === d} onClick={() => { setOther(false); onChange(d); }}>{t}</button>)}<button type="button" aria-pressed={other} onClick={() => setOther(true)}>दुसरा दिवस</button></div>
    {other && <input id="date" type="date" aria-label="दुसरा दिवस" max={day()} value={value} onChange={(e) => onChange(e.target.value)} />}{value && <span className="soft">{fmt(localDate(value))}</span>}</div>;
}

const FAR = 1000; // मीटर. याहून ढोबळ लोकेशन विभागाची दिशाभूल करेल
const mapOf = (g) => (g && g.acc <= FAR ? `${g.lat.toFixed(5)},${g.lng.toFixed(5)}` : '');
/** तक्रारीचं लोकेशन. मेलमध्ये नकाशाची लिंक जाते; ती पाठवण्याआधी वापरकर्ता बघू किंवा काढू शकतो. */
function Place({ map, onChange }) {
  const [msg, setMsg] = useState(''), [busy, setBusy] = useState(false);
  function find() {
    if (!navigator.geolocation) return setMsg('या ब्राउझरमध्ये लोकेशन मिळत नाही.');
    setBusy(true); setMsg('');
    navigator.geolocation.getCurrentPosition(({ coords: c }) => { setBusy(false); const m = mapOf({ lat: c.latitude, lng: c.longitude, acc: c.accuracy }); if (m) onChange(m); else setMsg('लोकेशन फार ढोबळ आहे. फोनच्या Settings मध्ये ब्राउझरसाठी Precise Location चालू करा.'); },
      (e) => { setBusy(false); setMsg(e.code === 1 ? 'लोकेशनची परवानगी नाही. फोनच्या Settings मध्ये ब्राउझरसाठी Location चालू करा.' : 'लोकेशन मिळालं नाही. पुन्हा प्रयत्न करा.'); }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
  }
  return <div className="field" role="group" aria-label="लोकेशन"><b>लोकेशन <span className="soft">(ऐच्छिक)</span></b>
    {map ? <><p className="got">लोकेशन जोडलं. मेलमध्ये नकाशाची लिंक जाईल.</p><div className="acts"><a className="link" href={mapUrl(map)} {...out}>नकाशावर बघा</a><button type="button" className="link" onClick={() => onChange('')}>काढून टाका</button></div></>
      : <><button type="button" className="btn alt snap" id="locate" disabled={busy} onClick={find}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.500s7-6.200 7-11.500a7 7 0 0 0-14 0c0 5.300 7 11.500 7 11.500z" /><circle cx="12" cy="10" r="2.600" /></svg>{busy ? 'शोधत आहे…' : 'माझं लोकेशन जोडा'}</button><span className="soft" role="status">{msg || 'तक्रारीच्या ठिकाणी उभे असाल तरच जोडा.'}</span></>}</div>;
}

const unmark = () => document.querySelectorAll('[data-err]').forEach((x) => delete x.dataset.err);

export default function Portal() {
  const [s, setS] = useState(fresh);
  const [ready, setReady] = useState(!hasDb);
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState('new');
  const [mine, setMine] = useState([]); // खात्यातल्या नोंदी
  const [locals, setLocals] = useState([]); // लॉगिन न करता पाठवलेल्या, फक्त या ब्राउझरमध्ये
  const [dev, setDev] = useState({});
  const [rti, setRti] = useState(null); // ज्या तक्रारीचा RTI अर्ज उघडला आहे तिचा id
  const [cam, setCam] = useState(false), [pic, setPic] = useState(''); // pic: माहिती छापलेला फोटो
  const cases = [...mine, ...locals].sort((a, b) => new Date(b.sent_at) - new Date(a.sent_at));
  const [error, setError] = useState(''), [marked, setMarked] = useState(false); // marked: चूक रकान्यापाशीच दाखवली
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [seen, setSeen] = useState(0), [made, setMade] = useState(0), counted = useRef(''); // एकूण भेटी, तयार झालेल्या तक्रारी, शेवटची मोजलेली
  const [test, setTest] = useState(false); // ?test=1: मेल फक्त स्वतःला, या टॅबपुरतं
  const [pending, setPending] = useState([]); // मेल उघडला, पण पाठवल्याची खात्री बाकी (या ब्राउझरपुरतं)
  const head = useRef(null), moved = useRef(false), saving = useRef(null);
  const [pops, setPops] = useState(0), guard = useRef(false), skip = useRef(false), nav = useRef({});
  const f = s.form, type = s.type;
  const showMade = (n) => setMade((o) => Math.max(o, n));
  /** मेल किंवा X उघडताच तक्रार एकदाच मोजतो; चाचणी मोजत नाही */
  function tally() { const k = caseKey(type, f); if (test || counted.current === k) return; counted.current = k; complaints(true).then(showMade); }
  const up = (p) => { unmark(); setError(''); setNote(''); setS((o) => ({ ...o, ...p })); };
  const go = (step, p) => { moved.current = true; up({ ...p, step }); };
  // चूक त्या रकान्यापाशीच दिसते; फोनवर तळाशी आलेला संदेश नजरेत येत नाही
  const fail = (msg, id) => {
    unmark(); setError(msg); const el = id && document.getElementById(id); setMarked(!!el); if (!el) return;
    const box = el.closest('details'); if (box) box.open = true;
    (el.closest('label') ?? el).dataset.err = msg; el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'center' });
  };
  // फॉर्म बदलला की मजकूर पुन्हा तयार होतो
  const refill = (form) => up({ form, subject: null, body: null }), edit = (p) => refill({ ...f, ...p });
  const set = (k) => (e) => edit({ [k]: e.target.value });

  useEffect(() => { // लॉगिनसाठी Google कडे जाऊन परत आल्यावर मसुदा पुन्हा भरतो
    try { const d = JSON.parse(sessionStorage.getItem(DRAFT)); if (d) { setS({ ...d.s, form: { ...emptyForm(), ...d.s.form } }); setTab(d.tab); sessionStorage.removeItem(DRAFT); } } catch {}
    const t = testMode(location.search, TEST); setTest(t); visits({ test: t }).then(setSeen); complaints().then(showMade); setPending(read(PENDING, []));
    if (location.hash === '#mine') setTab('mine'); // Home Screen आयकॉनचा शॉर्टकट
    setPhotos(read(PHOTOS, {})); setLocals(goodCases(read(LOCAL, [])));
    let share = false; try { share = navigator.canShare({ files: [new File(['x'], 'x.jpg', { type: 'image/jpeg' })] }); } catch {}
    setDev({ ...device(navigator.userAgent, navigator.maxTouchPoints), share });
    if (!hasDb || !mayBeSignedIn()) return setReady(true);
    let off, gone = false;
    db().then((s) => { if (gone) return; const { data } = s.auth.onAuthStateChange((_e, session) => { setUser(session?.user ?? null); setReady(true); }); off = () => data.subscription.unsubscribe(); }, () => setReady(true));
    return () => { gone = true; off?.(); };
  }, []);
  useEffect(() => { if (user) load(); else setMine([]); }, [user?.id]);
  useEffect(() => { // लॉगिन झालं की नाव आपोआप भरतो
    if (user && s.step === 2) up({ testTo: s.testTo || user.email || '', form: { ...f, name: f.name || user.user_metadata?.full_name || '' } });
  }, [user?.id, s.step]);
  useEffect(() => { if (moved.current) { head.current?.focus({ preventScroll: true }); scrollTo(0, 0); } }, [s.step]);

  async function load() {
    const { data, error: e } = await (await db()).from('complaints').select('*').order('sent_at', { ascending: false });
    if (e) setNote('तक्रारी आणता आल्या नाहीत. पान पुन्हा उघडून बघा.'); else setMine(data);
  }
  async function login() {
    try { sessionStorage.setItem(DRAFT, JSON.stringify({ s, tab })); } catch {}
    const { error: e } = await (await db()).auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin } });
    if (e) fail('लॉगिन सुरू झालं नाही. पुन्हा प्रयत्न करा.');
  }

  const live = !test;
  const move = (change) => refill(relocate(type, f, change));
  const r = type && f.region && route(type, f), auto = r && letter(type, f);
  const subject = s.subject ?? auto?.subject, body = s.body ?? auto?.body;
  const to = !r ? '' : live ? r.to || s.manualTo.trim() : s.testTo.trim();
  const mail = { to, cc: live && r ? r.cc : '', subject: live ? subject : `[चाचणी] ${subject}`, body };
  const post = r && s.step === 3 ? `${postText(type, f, { tag: live })}${live ? '' : '\n[चाचणी]'}` : '';
  const topic = type === 'civic' ? f.topic : type, tags = r && s.step === 3 ? (postText(type, f).match(/(?<!\S)@\w+/g) ?? []).join(' ') : '';
  const mailHref = (x) => (dev.phone ? mailtoUrl(x) : gmailUrl(x)), tab_ = dev.phone ? {} : out;
  // छापील माहिती फॉर्मप्रमाणेच राहावी म्हणून ठिकाण किंवा विषय बदलला की फोटोवर पुन्हा छापतो
  const info = type ? { title: f.issue || meta(type, f).name, where: [f.place, area(type, f)].filter(Boolean).join(', '), name: s.sign ? f.name.trim() : '' } : {};
  useEffect(() => {
    if (!s.photo) return setPic('');
    let gone = false; stamp(s.photo.raw, { ...info, at: s.photo.at, gps: s.photo.gps }).then((u) => { if (!gone) setPic(u); }, () => { if (!gone) setNote('फोटोवर माहिती छापता आली नाही. पुन्हा काढा.'); });
    return () => { gone = true; };
  }, [s.photo, info.title, info.where, info.name]);
  const social = !s.opened && s.via === 'x'; // जाहीर पोस्टसाठी फोटो सर्व्हरवर लागत नाही
  const [sending, setSending] = useState(''); // फोटो अपलोड: '' | 'busy' | 'fail'
  const [photos, setPhotos] = useState({}); // तक्रार id → { path, key }; key असल्यामुळे वापरकर्ता स्वतः फोटो काढू शकतो
  const uploaded = useRef(''); // कुठला फोटो अपलोड झाला. ठिकाण किंवा नाव बदललं तर पुन्हा लागतो.
  const forget = (x) => x && removePhoto(x).catch(() => {});
  useEffect(() => { // मेलच्या पानावर येताच अपलोड, म्हणजे बटण दाबल्यावर थांबावं लागत नाही
    if (!canUpload || s.step !== 3 || social || s.opened || !pic || (f.link && uploaded.current === pic)) return;
    let gone = false; setSending('busy');
    const t = setTimeout(async () => {
      try {
        const x = await uploadPhoto(pic); if (gone) return forget(x);
        forget(s.up); uploaded.current = pic; const link = photoLink(SITE, x.path);
        setS((o) => ({ ...o, up: x, form: { ...o.form, link }, body: o.body === null ? null : o.form.link && o.body.includes(o.form.link) ? o.body.replace(o.form.link, link) : o.body.includes(ATTACHED) ? o.body.replace(ATTACHED, `छायाचित्र: ${link}`) : `${o.body}\n\nछायाचित्र: ${link}` })); setSending('');
      } catch { if (!gone) setSending('fail'); }
    }, 300);
    return () => { gone = true; clearTimeout(t); };
  }, [s.step, s.opened, pic, social]);
  const waiting = canUpload && !!pic && sending === 'busy', attach = !!pic && !f.link; // attach: अपलोड जमलं नाही, फोटो हाताने जोडायचा
  const png = useRef(null); // आधीच तयार ठेवतो; टॅपनंतर उशीर झाला तर iPhone कॉपी करू देत नाही
  useEffect(() => { png.current = null; if (pic && dev.ios) toPng(pic).then((b) => { png.current = b; }, () => {}); }, [pic, dev.ios]);
  const setPhoto = (photo) => { setCam(false); forget(s.up); uploaded.current = ''; up({ photo, up: null, form: { ...f, link: '', photo: photo ? 'yes' : '', map: mapOf(photo?.gps) || f.map }, body: null }); };
  const viaShare = attach && dev.share && dev.phone && !dev.ios; // Android: फोटो, विषय आणि मजकूर एकत्र जातात; फक्त पत्ता पेस्ट करावा लागतो
  const toId = live ? 'manualTo' : 'testTo';

  const copyText = (c) => copy(`${c.subject}\n\n${c.body}`);
  const copy = (text) => navigator.clipboard.writeText(text).then(() => setNote('मजकूर कॉपी झाला.'), () => setNote('कॉपी झालं नाही. मजकूर निवडून कॉपी करा.'));
  /** state बदलतो आणि याच ब्राउझरमध्ये जतनही करतो */
  const keep = (key, setter) => (fn) => setter((o) => { const n = fn(o); try { localStorage.setItem(key, JSON.stringify(n)); } catch {} return n; });
  const setPend = keep(PENDING, setPending), keepLocal = keep(LOCAL, setLocals), keepPhotos = keep(PHOTOS, setPhotos);
  async function dropPhoto(id) {
    try { await removePhoto(photos[id]); } catch { return setNote('फोटो काढता आला नाही. पुन्हा प्रयत्न करा.'); }
    keepPhotos(({ [id]: _, ...rest }) => rest); setNote('फोटो काढला. मेलमधली लिंक साधारण तासाभरात बंद होईल.');
  }
  const settled = (ids) => setPend((l) => l.filter((x) => !ids.includes(x)));
  /** मेल उघडताच नोंद जतन होते: लॉगिन असेल तर खात्यात, नसेल तर याच ब्राउझरमध्ये. एकाच तक्रारीसाठी दोनदा नाही. */
  function save() {
    if (s.id) return Promise.resolve(s.id);
    return (saving.current ??= (async () => {
      const row = { type: type === 'shop' || type === 'school' ? type : 'office', place: f.place.trim(), area: area(type, f), recipient: to, cc: mail.cc, subject: mail.subject, body, is_test: test };
      let saved = { ...row, id: crypto.randomUUID(), status: 'sent', reference_no: '', sent_at: new Date().toISOString(), local: true, name: f.name.trim() };
      if (user) {
        const { data, error: e } = await (await db()).from('complaints').insert(row).select().single();
        if (e) { setError(e.message?.includes('daily_limit') ? 'आजची ५ तक्रारींची मर्यादा पूर्ण झाली आहे. ही तक्रार ‘माझ्या तक्रारी’ मध्ये जतन झाली नाही.' : 'नोंद जतन झाली नाही. मेल पाठवला असेल तर ‘हो, पाठवला’ दाबा, पुन्हा प्रयत्न करू.'); return null; }
        saved = data; setMine((l) => [saved, ...l]);
      } else keepLocal((l) => [saved, ...l]);
      setPend((l) => [...l, saved.id]); if (s.up) keepPhotos((o) => ({ ...o, [saved.id]: s.up })); setS((o) => ({ ...o, id: saved.id }));
      return saved.id;
    })().catch(() => { setError('नोंद जतन झाली नाही. इंटरनेट तपासा.'); return null; }).finally(() => { saving.current = null; }));
  }
  /** पत्ता किंवा मजकूर चुकीचा असेल तर रकान्यापाशी सांगतो */
  const badMail = () => { if (isEmail(to)) { const x = validateMail({ subject, body }); if (x) fail(x[1], x[0]); return !!x; } fail(live ? 'विभागाचा योग्य ईमेल टाका.' : 'चाचणीसाठी तुमचा स्वतःचा ईमेल इथे टाका.', toId); return true; };
  function openMail(e) { if (badMail()) { e?.preventDefault(); return false; } up({ opened: true }); tally(); save(); return true; }
  function savePic() { // फक्त Android आणि कॉम्प्युटर. iPhone वर हा मार्ग भरवशाचा नाही.
    const file = toFile(pic), a = document.createElement('a'), url = URL.createObjectURL(file); a.href = url; a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 5000);
    setNote(dev.inApp ? 'फोटो जतन झाला नसेल तर त्यावर बोट दाबून ठेवा.' : social ? 'फोटो जतन झाला. आता तो पोस्टमध्ये जोडा.' : 'फोटो जतन झाला. आता मेल उघडा आणि फोटो जोडा.');
  }
  /** iPhone: फोटो क्लिपबोर्डवर, मग पत्त्यासह भरलेला मेल. तिथे फक्त Paste करायचं. */
  async function pasteMail() {
    if (badMail()) return;
    try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': png.current ?? toPng(pic) })]); }
    catch { return setNote('फोटो कॉपी झाला नाही. ‘शेअर करा’ वापरून बघा.'); }
    up({ opened: true }); tally(); save(); location.href = mailtoUrl(mail);
  }
  async function shareMail() {
    if (badMail()) return;
    const done = await sharePhoto(toFile(pic), { copy: [to, mail.cc].filter(Boolean).join(', '), title: mail.subject, text: body });
    if (done === 'ok') { up({ opened: true }); tally(); save(); } else if (done === 'fail') setNote('शेअर झालं नाही. दुसरा मार्ग वापरून बघा.');
  }
  async function markSent() { setBusy(true); const id = await save(); setBusy(false); if (id) { settled([id]); go(4, { id }); } }
  async function notSent() { setBusy(true); const id = saving.current ? await saving.current : s.id; if (!id || await remove([id])) { up({ opened: false, id: null }); setNote('नोंद काढली. मजकूर बदलून पुन्हा पाठवू शकता.'); } setBusy(false); }
  async function patch(c, change, ok) {
    if (!c.local && (await (await db()).from('complaints').update(change).eq('id', c.id)).error) return setNote('बदल जतन झाला नाही.');
    (c.local ? keepLocal : setMine)((l) => l.map((x) => (x.id === c.id ? { ...x, ...change } : x))); setNote(ok);
  }
  async function remove(ids) {
    const acc = mine.filter((x) => ids.includes(x.id)).map((x) => x.id), rest = (l) => l.filter((x) => !ids.includes(x.id));
    if (acc.length && (await (await db()).from('complaints').delete().in('id', acc)).error) { setNote('नोंद काढता आली नाही.'); return false; }
    setMine(rest); keepLocal(rest); settled(ids); setNote('नोंद काढली.');
    if (s.step === 3 && ids.includes(s.id)) up({ opened: false, id: null });
    return true;
  }
  const openRti = (id) => { setNote(''); setRti(id); scrollTo(0, 0); };
  const show = (t) => { setRti(null); setNote(''); setError(''); setTab(t); if (s.step === 4) { moved.current = false; setS(fresh()); } scrollTo(0, 0); };

  /** मुख्य पान. भरलेला फॉर्म तोच विषय पुन्हा निवडल्यास परत मिळतो; पाठवून झालेली तक्रार मात्र संपते. */
  function goHome() { setRti(null); setNote(''); setError(''); setTab('new'); if (s.step === 4 || s.opened) setS(fresh()); else setS((o) => ({ ...o, step: 0 })); moved.current = false; scrollTo(0, 0); }
  const goBack = () => (cam ? setCam(false) : rti ? openRti(null) : tab === 'mine' || s.step === 1 || s.step === 4 || s.opened ? goHome() : go(s.step - 1));
  const err = error && <p className={marked ? 'err sr' : 'err'} role="alert">{error}</p>;
  const signIn = dev.inApp ? <p className="soft">इथे Google लॉगिन चालत नाही. वरच्या ⋯ मधून हे पान {dev.ios ? 'Safari' : 'Chrome'} मध्ये उघडा.</p> : <button type="button" className="btn alt" onClick={login} disabled={!ready}>Google ने लॉगिन करा</button>;
  const h2 = (t) => <h2 tabIndex={-1} ref={head}>{t}</h2>;
  /** तक्रार कुठे जाणार ते विषयाच्या रंगात */
  const goes = (title, more) => <div {...hue(topic, 'goes')}><span>{title}</span><b>{r.label}</b>{more}</div>;
  const sel = (id, list, first) => <select id={id} value={f[id]} onChange={set(id)}>{first && <option value="">{first}</option>}{list.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>;
  const calendar = (c, cls) => <a className={cls} href={calendarUrl(c, SITE)} {...out}>{REMIND_DAYS.toLocaleString('mr-IN')} दिवसांनी आठवण ठेवा</a>;
  const portal = (c) => portalFor(c) && <a className="link" href={portalFor(c).url} onClick={() => copyText(c)} {...out}>मजकूर कॉपी करून {portalFor(c).name} उघडा</a>;
  const reference = (c) => <form onSubmit={(e) => { e.preventDefault(); const no = new FormData(e.currentTarget).get('ref').trim(); if (!isRef(no)) return fail('क्रमांक तपासा. त्यात किमान एक अंक हवा.', `ref-${c.id}`); unmark(); setError(''); patch(c, { reference_no: no }, 'क्रमांक जतन झाला.'); }}>
    <label>तक्रार क्रमांक, मिळाला असल्यास<span className="ref"><input name="ref" id={`ref-${c.id}`} maxLength={60} defaultValue={c.reference_no} /><button className="btn alt">जतन करा</button></span></label></form>;
  const testNote = (c) => c.is_test && <p className="soft">ही चाचणी नोंद आहे. ती सरकारी पोर्टलवर नोंदवू नका.</p>;
  const m = type && meta(type, f);
  const placeBox = type && <label>{m.place}<input id="place" maxLength={90} value={f.place} onChange={set('place')} /></label>;
  const station = (v) => refill(setStation(f, v));
  const found = type === 'rail' ? searchStations(f.place) : [], chosen = found.some((x) => x.name === f.place);
  const stationBox = type === 'rail' && <div className="picker"><label>{m.place}<span className="soft">स्थानक निवडलं की जिल्हा आणि विभाग आपोआप येतो.</span><input id="place" type="search" autoComplete="off" placeholder="शोधा: दादर, सोलापूर, Pune" maxLength={90} value={f.place} onChange={(e) => station(e.target.value)} /></label>
    {f.place.trim() && !chosen && (found.length ? <div className="opts" role="group" aria-label="सुचवलेली स्थानकं">{found.map((x) => <button type="button" key={x.name} onClick={() => station(x.name)}>{x.name} <span className="soft">{x.region}</span></button>)}</div> : <p className="soft">हे नाव यादीत नाही. तसंच ठेवा आणि खाली जिल्हा निवडा.</p>)}</div>;
  const start = (k, topic = '') => go(1, { type: k, via: 'mail', subject: null, body: null, photo: type === k && f.topic === topic ? s.photo : null, up: type === k && f.topic === topic ? s.up : null, form: type === k && f.topic === topic ? f : { ...emptyForm(), region: savedRegion(), org: firstOrg(k, savedRegion()), topic, date: day(), name: f.name, v: anyWording() } });
  const mr = (n) => n.toLocaleString('mr-IN'), open = cases.filter((c) => c.status !== 'resolved');
  // लक्ष द्यायच्या तक्रारी वर
  const isHot = (c) => c.status !== 'resolved' && (pending.includes(c.id) || days(c) >= REMIND_DAYS);
  const sorted = [...cases.filter(isHot), ...cases.filter((c) => !isHot(c))];
  const typed = type !== 'office' || f.office === 'other'; // नाव हाताने लिहायचं की यादीतून आलं
  const current = cases.find((c) => c.id === s.id), asked = tab === 'mine' && cases.find((c) => c.id === rti);
  const mailBtn = <a className="btn" id="gmail" href={mailHref(mail)} onClick={openMail} {...tab_}>{dev.phone ? 'मेल उघडा' : 'Gmail मध्ये उघडा'}</a>;
  const share = (kind) => <a className="btn alt" href={shareUrl(kind)} {...out}>WhatsApp वर मित्राला पाठवा</a>;

  const view = [
    () => null,
    () => <><div {...hue(topic, `kind t-${type}`)}>{TILE[type] ?? ICON[f.topic]}<div><b>{type === 'civic' ? m.name : f.place || m.name}</b><span>{f.issue || m.desc}</span></div></div>{h2(type === 'civic' ? 'काय झालं?' : 'काय आढळलं?')}<div className="form flow">
      <div className="chips" id="issue" tabIndex={-1} role="group" aria-label={type === 'civic' ? 'काय झालं?' : 'काय आढळलं?'}>{m.issues.map((x) => x.name ?? x).map((x) => <button key={x} aria-pressed={f.issue === x} onClick={() => edit({ issue: x })}>{x}</button>)}</div>
      {stationBox}
      <Finder id="region" label="जिल्हा" list={DISTRICT_LIST} value={f.region} placeholder="शोधा: नाशिक, Satara" onPick={(v) => { try { localStorage.setItem(REGION, v); } catch {} move({ region: v }); }} />
      {f.region && <>
      {isCentral(type) && type !== 'post' && <Finder id="org" label={m.org} list={orgList(type, f.region)} value={f.org} placeholder={type === 'bank' ? 'शोधा: SBI, Canara' : 'शोधा: पुणे विभाग, Konkan'} onPick={(v) => edit({ org: v })} />}
      {type === 'office' && <label>कार्यालय कोणाचं?<select id="body" value={f.body} onChange={(e) => refill(pickBody(f, e.target.value))}><option value="state">राज्य सरकार</option><option value="local">{f.region === MUMBAI ? 'BMC वॉर्ड' : 'महापालिका, नगरपरिषद किंवा ग्रामपंचायत'}</option></select></label>}
      {type === 'office' && f.body === 'state' && <OfficePicker key={f.region} region={f.region} value={f.office} onPick={(n) => refill(pickOffice(f, n))} />}
      {typed && type !== 'civic' && type !== 'rail' && !usesBody(type, f) && placeBox}
      {usesBody(type, f) && <Finder id="city" label="शहर किंवा गाव" list={cityList(f.region)} value={f.city} placeholder="शोधा: कल्याण, Bhiwandi" onPick={(v) => move({ city: v, town: '' })} />}
      {usesBody(type, f) && isTown(f) && <label>{f.city === VILLAGE ? 'गावाचं नाव' : 'शहराचं नाव'}<input id="town" maxLength={30} value={f.town} onChange={(e) => move({ town: e.target.value })} /></label>}
      {f.topic === 'bus' && f.region === MUMBAI && <label>बस कोणाची?{sel('busOp', [['best', 'BEST'], ['st', 'एसटी']])}</label>}
      {f.topic === 'bus' && f.region !== MUMBAI && busesIn(f.region).length > 0 && <label>बस कोणाची?{sel('busOp', [['st', 'एसटी'], ...busesIn(f.region).map((b) => [b.id, `${b.name} (${b.city})`])])}</label>}
      {f.topic === 'bus' && f.region !== MUMBAI && !busesIn(f.region).length && <p className="soft">या जिल्ह्यात सध्या फक्त एसटी बसच्या तक्रारी जातात.</p>}
      {usesWard(type, f) ? <Finder id="ward" label="वॉर्ड" list={WARD_LIST} value={f.ward} placeholder="शोधा: दादर, Andheri, K/West" onPick={(v) => move({ ward: v })} /> : typed && type !== 'civic' && !isCentral(type) && f.region === MUMBAI && <label>भाग{sel('district', Object.keys(COLLECTORS).map((d) => [d, d]), 'निवडा')}</label>}
      {f.topic === 'power' && f.supplier && suppliersIn(f).length > 1 && <label>वीज कंपनी<span className="soft">भागावरून निवडली आहे. बिलावर वेगळं नाव असेल तर बदला.</span>{sel('supplier', suppliersIn(f).map((k) => [k, SUPPLIERS[k].name]))}</label>}
      {type === 'civic' && placeBox}
      {type === 'school' && f.region === MUMBAI && <label>विभाग{sel('level', [['primary', 'प्राथमिक'], ['secondary', 'माध्यमिक']])}</label>}
      {f.office === 'other' && <label>कार्यालयाचा ईमेल (ऐच्छिक)<span className="soft">नसेल तर तक्रार जिल्हाधिकाऱ्यांकडे जाईल.</span><input id="officeEmail" type="email" value={f.officeEmail} onChange={set('officeEmail')} /></label>}
      </>}
      {type === 'civic' && f.issue && !validate(type, { ...f, place: 'x', date: day() }) && r.to && goes('तक्रार इथे जाईल', r.phone && <span>{f.topic === 'ration' ? 'रेशन हेल्पलाइन' : 'तातडीचं किंवा धोकादायक असेल तर आधी फोन करा'}: <a href={`tel:${r.phone}`}>{r.phone}</a></span>)}
      {err}<div className="acts stick"><button className="btn" onClick={() => { const e = validate(type, { ...f, date: day() }); if (e) return fail(e[1], e[0]); const [x] = type === 'rail' ? stationsNamed(f.place) : []; go(2, x?.region === f.region ? { form: setStation(f, fullName(x)) } : {}); }}>पुढे</button></div></div></>,
    () => <>{h2('थोडी अधिक माहिती')}<form className="form flow" noValidate onSubmit={(e) => { e.preventDefault(); const x = validate(type, f) ?? validateName(f.name); x ? fail(x[1], x[0]) : go(3); }}>
      <DateField key={type + f.topic} value={f.date} onChange={(d) => edit({ date: d })} />
      <div className="field" role="group" aria-label="फोटो"><b>फोटो <span className="soft">(ऐच्छिक)</span></b>
        {s.photo ? <><img className="shot" src={pic || s.photo.raw} alt="माहिती छापलेला फोटो" /><div className="acts"><button type="button" className="link" onClick={() => setCam(true)}>पुन्हा काढा</button><button type="button" className="link" onClick={() => setPhoto(null)}>काढून टाका</button></div><label className="ck"><input type="checkbox" checked={s.sign} onChange={(e) => up({ sign: e.target.checked })} /><span>फोटोवर माझं नावही छापा</span></label></>
          : <><button type="button" className="btn alt snap" id="camera" onClick={() => setCam(true)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5 7 7.5H4A1.5 1.5 0 0 0 2.500 9v9.500A1.500 1.500 0 0 0 4 20h16a1.500 1.500 0 0 0 1.500-1.500V9A1.500 1.500 0 0 0 20 7.500h-3L15.500 5z" /><circle cx="12" cy="13.500" r="3.700" /></svg>कॅमेरा उघडा</button><span className="soft">तारीख, वेळ आणि ठिकाण फोटोवर छापलं जाईल.{canUpload && ' मेलमध्ये फोटोची लिंक जाते; लिंक असलेला कोणीही तो बघू शकतो.'} लोकांचे चेहरे टाळा.</span></>}</div>
      <Place map={f.map} onChange={(map) => up({ form: { ...f, map }, body: null, photo: map || !s.photo ? s.photo : { ...s.photo, gps: null } })} />
      <details open={!!(f.address || f.details) || undefined}><summary>अधिक माहिती (ऐच्छिक)</summary><div className="form">
        <label>पत्ता<input id="address" maxLength={120} value={f.address} onChange={set('address')} /></label>
        <label>तपशील<span className="soft">व्यक्तींची नावं टाळा.</span><textarea id="details" rows={3} maxLength={280} value={f.details} onChange={set('details')} /></label></div></details>
      <label>तुमचं नाव<span className="soft">पत्राच्या शेवटी येईल.</span><input id="name" maxLength={60} autoComplete="name" value={f.name} onChange={set('name')} /></label>
      {hasDb && !user && <div className="opt"><b>नोंद सगळीकडे दिसायला हवी?</b><p>लॉगिन केलं तर तक्रार दुसऱ्या फोनवरही दिसते. लॉगिन ऐच्छिक आहे. तुमचा Gmail आम्ही वाचत नाही.</p>{signIn}</div>}
      {err}<div className="acts stick"><button className="btn">पुढे</button></div></form></>,
    () => <>{h2(social ? 'पोस्ट तयार आहे' : 'मेल तयार आहे')}<div className="form flow">
      {!s.opened && <div className="field" role="group" aria-label="तक्रार कुठे करायची?"><b>तक्रार कुठे करायची?</b><div className="chips">{VIA.map(([k, t]) => <button type="button" key={k} aria-pressed={(s.via === 'x') === (k === 'x')} onClick={() => up({ via: k })}>{t}</button>)}</div></div>}
      {social ? <>{goes(live ? 'तक्रार या विभागाची' : 'चाचणी नसताना या विभागाला टॅग होईल', tags && <p className="to">{live && 'टॅग: '}{tags}</p>)}<Post key={post} auto={post} tagged={/(^|\s)@\w/.test(post)} pic={pic} ios={dev.ios} canShare={dev.share && dev.phone} onSave={savePic} onPost={tally} /></> : <>
      {goes(live ? 'हा मेल इथे जाईल' : 'चाचणी नसताना मेल इथे जाईल', r.to ? <><p className="to">{r.to}{r.cc && `, ${r.cc}`}</p>{r.source && <p className="soft">{r.ccSourceOnly ? 'जिल्हाधिकाऱ्यांच्या ईमेलचा स्रोत' : 'स्रोत'}: <a href={r.source.url} {...out}>{r.source.name}</a>, {fmt(localDate(r.source.checked ?? CHECKED))}</p>}</> : <p className="soft">अधिकृत स्रोतात ईमेल सापडला नाही.{type === 'bank' && ' बँकेच्या संकेतस्थळावर तक्रार निवारण (Nodal Officer) पानावर तो मिळतो.'}{r.find && <> <a href={r.find} {...out}>अधिकृत तक्रार पान</a> उघडून थेटही नोंदवू शकता.</>}</p>)}
      {!s.opened && (!live ? <label>चाचणी: मेल या ईमेलवर जाईल<input id="testTo" type="email" autoComplete="email" value={s.testTo} onChange={(e) => up({ testTo: e.target.value })} /></label> : !r.to && <label>विभागाचा ईमेल<input id="manualTo" type="email" value={s.manualTo} onChange={(e) => up({ manualTo: e.target.value })} /></label>)}
      {pic && <figure><img className="shot" src={pic} alt="माहिती छापलेला फोटो" />{f.link && <figcaption className="soft">फोटोची लिंक मेलमध्ये आहे. ९० दिवसांनी फोटो आपोआप काढला जातो.</figcaption>}</figure>}
      <div className={s.full ? 'paper' : 'paper short'}><b>{subject}</b><div>{body}</div>{!s.full && <button className="link" onClick={() => up({ full: true })}>पूर्ण पत्र बघा</button>}</div>
      {!s.opened && s.subject === null && s.body === null && <button type="button" className="link" id="reword" onClick={() => up({ form: { ...f, v: anyWording() }, full: true })}>वेगळ्या शब्दांत लिहा</button>}
      {!s.opened && <details><summary>मजकूर बदला</summary><div className="form"><label>विषय<input id="subject" maxLength={250} value={subject} onChange={(e) => up({ subject: e.target.value })} /></label>
        <label>मजकूर<textarea id="text" rows={14} maxLength={3500} value={body} onChange={(e) => up({ body: e.target.value })} /></label></div></details>}
      {live && !s.opened && <p>हा मेल थेट या कार्यालयाला जाईल. माहिती खरी आहे याची खात्री करा.</p>}
      {err}{!s.opened && waiting ? <div className="acts stick"><button className="btn" disabled>फोटो अपलोड होतोय…</button></div>
        : !s.opened && attach ? <div className="acts stick"><p className="tip" role="status">{note || (viaShare ? 'पुढे Gmail निवडा. विभागाचा ईमेल कॉपी होईल, तो ‘To’ मध्ये पेस्ट करा.' : dev.ios ? 'मेल उघडला की मजकुरावर बोट दाबून ठेवा आणि Paste निवडा. फोटो तिथे येईल.' : 'आधी फोटो जतन करा. मग मेल उघडून तो जोडा.')}</p>{viaShare ? <button className="btn" id="share" onClick={shareMail}>फोटोसह पाठवा</button> : dev.ios ? <><button className="btn" id="paste" onClick={pasteMail}>फोटो कॉपी करून मेल उघडा</button>{dev.share && <button className="link" id="share" onClick={shareMail}>शेअर करा</button>}</> : <><button className="btn alt" id="keep" onClick={savePic}>फोटो जतन करा</button>{mailBtn}</>}</div>
        : !s.opened ? <div className="acts stick">{mailBtn}<button className="link" onClick={() => { if (openMail()) copyText(mail); }}>कॉपी करा</button></div>
        : <div className="ask stick"><b>मेलमध्ये ‘पाठवा’ दाबलं का?</b>{note && <p role="status">{note}</p>}<div className="acts"><button className="btn" id="sent" disabled={busy} onClick={markSent}>हो, पाठवला</button><button className="link" disabled={busy} onClick={notSent}>नाही</button><a className="link" id="gmail" href={mailHref(mail)} onClick={openMail} {...tab_}>मेल पुन्हा उघडा</a></div>
          {attach && (dev.ios ? <p className="help">मेलमध्ये मजकुरावर बोट दाबून ठेवा आणि <b>Paste</b> निवडा. फोटो आला नाही? {dev.share && <><button className="link" onClick={shareMail}>फोटो शेअर करा</button> आणि Gmail निवडा, किंवा </>}वरच्या फोटोवर बोट दाबून जतन करा.</p>
            : <p className="help">फोटो जोडला ना? नसेल तर <button className="link" onClick={savePic}>फोटो जतन करा</button> आणि मेलमध्ये जोडा.</p>)}
          {dev.phone && <p className="help">मेल उघडला नाही? {dev.ios && <><a href={gmailAppUrl(mail)}>Gmail ॲप उघडा</a> किंवा </>}<button className="link" onClick={() => copyText(mail)}>मजकूर कॉपी करा</button> आणि <span className="to">{to}</span> वर पाठवा.</p>}</div>}</>}</div></>,
    () => <><div className="won"><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="36" fill="#1f5a49" /><path d="m20 37 11 11 22-24" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /></svg>{h2('तक्रार पाठवली!')}<p>पहिलं पाऊल तुम्ही उचललं. आता पाठपुरावा करूया.</p></div>{current && <div className="form">
      <div><p>उत्तर आलं का ते विसरू नये, म्हणून Google Calendar मध्ये आठवण ठेवा.</p><div className="acts" style={{ marginTop: 12 }}>{calendar(current, 'btn')}</div></div>
      {portalFor(current) && <div><p>तक्रार क्रमांक हवा असेल तर सरकारी पोर्टलवरही नोंदवा.</p>{testNote(current)}{portal(current)}</div>}
      {reference(current)}{current.local && <p className="soft">ही नोंद फक्त या ब्राउझरमध्ये आहे.</p>}<button className="link" onClick={() => show('mine')}>माझ्या तक्रारी पाहा</button>
      <ShareCard title={describe(current).title} area={current.area} icon={ICON[describe(current).topic] ?? TILE[describe(current).topic] ?? TILE[current.type]} site="ek-takrar.vercel.app" canShare={dev.share && dev.phone} phone={dev.phone}>{share(describe(current).kind)}</ShareCard></div>}</>,
  ];

  const home = tab === 'new' && s.step === 0, tabs = home || tab === 'mine', wide = home ? 'wrap wide' : 'wrap';
  // फोनचं back बटण: मुख्य पानाबाहेर असताना इतिहासात एकच जास्तीची नोंद ठेवतो. back दाबलं की ती निघते आणि "मागे" बटणासारखंच होतं.
  nav.current = { home, goBack };
  useEffect(() => {
    if (!home && !guard.current) { guard.current = true; history.pushState({}, ''); }
    else if (home && guard.current) { guard.current = false; skip.current = true; history.back(); }
  }, [home, pops]);
  useEffect(() => {
    const onPop = () => { if (skip.current) { skip.current = false; return; } if (nav.current.home) return; guard.current = false; nav.current.goBack(); setPops((n) => n + 1); };
    addEventListener('popstate', onPop); return () => removeEventListener('popstate', onPop);
  }, []);
  return <>
    {test && <p className="testbar">चाचणी मोड: मेल विभागाकडे जाणार नाही. <a href="/?test=0">बंद करा</a></p>}
    <div className={tabs ? 'top tabbed' : 'top'}><header className="wrap wide"><a className="brand" href="/" aria-label="एक तक्रार, मुख्य पान" onClick={(e) => { e.preventDefault(); goHome(); }}><Logo />एक तक्रार</a><nav aria-label="मुख्य">{[['new', 'नवी'], ['mine', 'माझ्या तक्रारी']].map(([k, t]) => <a key={k} href={`#${k}`} aria-current={tab === k ? 'page' : undefined} onClick={(e) => { e.preventDefault(); show(k); }}>{t}</a>)}</nav></header>
      {home && <section className="intro wrap wide"><h1><span>खड्डा, कचरा की इंग्रजी पाटी?</span> <span>एक तक्रार करा.</span></h1><p>विषय निवडा. विभाग आणि पत्र आम्ही तयार करतो. पाठवता तुम्ही, तुमच्या ईमेलवरून. लॉगिनची गरज नाही.</p></section>}</div>
    {home && <main className="home wrap wide"><h2>तक्रार कशाबद्दल आहे?</h2>
      <div className="topics">{Object.entries(TOPICS).map(([k, t]) => <button key={k} {...hue(k)} onClick={() => start('civic', k)}>{ICON[k]}<span><b>{t.name}</b>{t.hint && <small>{t.hint}</small>}</span></button>)}</div>
      <h2 className="sub">मराठी भाषेबद्दल</h2>
      <div className="tiles">{Object.entries(TYPES).map(([k, t]) => <button key={k} {...hue(k, `t-${k}`)} onClick={() => start(k)}>{TILE[k]}<span><b>{t.name}<i aria-hidden="true">→</i></b><small>{t.desc}</small></span></button>)}</div>
      <ol className="how"><li><b>विषय निवडा</b>विभाग आणि मजकूर आपोआप येतो.</li><li><b>ईमेलवरून पाठवा</b>मेल तुमच्याच नावाने जातो.</li><li><b>पाठपुरावा करा</b>१५ दिवसांनी आठवण आणि तयार मेल.</li></ol>
      <p className="soft">रेल्वे, बँक आणि पोस्टाबाबत इथून फक्त मराठी वापराच्या तक्रारी जातात.</p>
      <div className="keep">{share()}<Install dev={dev} hasLocal={locals.length > 0} /></div></main>}
    {home && <section className="finale"><Scene /><div className="wrap wide"><Shop /></div></section>}
    {!home && <main className={wide}>
      <button className="back" onClick={goBack}><span aria-hidden="true">←</span> {asked ? 'माझ्या तक्रारी' : tab === 'mine' || s.step === 4 || s.opened ? 'मुख्य पान' : 'मागे'}</button>
      {tab === 'new' ? <>{<div className="bar" role="progressbar" aria-label="प्रगती" aria-valuemin={0} aria-valuemax={4} aria-valuenow={s.step}><i style={{ width: `${s.step * 25}%` }} /></div>}{view[s.step]()}</>
        : asked ? <Rti key={asked.id} c={asked} defaultName={asked.name || user?.user_metadata?.full_name || ''} copy={copy} note={note} />
        : <><h1>माझ्या तक्रारी</h1>
          {!cases.length ? <p className="soft">{hasDb && !user ? 'या ब्राउझरमध्ये अजून एकही तक्रार नाही.' : 'अजून एकही तक्रार नाही.'}</p>
            : <div className="mine">
              <div className="stats"><span><b>{mr(open.length)}</b>चालू</span><span><b>{mr(cases.length - open.length)}</b>निकाली</span><button className="btn alt" onClick={goHome}>नवी तक्रार</button></div>
              {sorted.map((c) => { const done = c.status === 'resolved', asks = !done && pending.includes(c.id), hot = isHot(c), d = describe(c); return <article className={`item${hot ? ' hot' : ''}${done ? ' done' : ''}`} key={c.id}>
              <div {...hue(ICON[d.topic] || TILE[d.topic] ? d.topic : c.type, 'what')}>{ICON[d.topic] ?? TILE[d.topic] ?? TILE[c.type]}<div><span>{d.kind}</span><h2>{d.title}</h2><p>{c.place}, {c.area}</p></div></div>
              {asks && <div className="ask"><b>हा मेल पाठवला का?</b><div className="acts"><button className="btn" onClick={() => { settled([c.id]); if (s.step === 3 && s.id === c.id) { moved.current = false; setS(fresh()); } setNote('जतन झालं.'); }}>हो, पाठवला</button><button className="link" onClick={() => { if (photos[c.id] && s.id !== c.id) dropPhoto(c.id); remove([c.id]); }}>नाही, नोंद काढा</button></div></div>}
              {!asks && <div className="days"><div className="bar"><i style={{ width: `${done ? 100 : Math.max(4, Math.min(100, (days(c) / REMIND_DAYS) * 100))}%`, background: done ? 'var(--ok)' : undefined }} /></div><b>{done ? 'निकाली निघाली. बदल घडला!' : days(c) >= REMIND_DAYS ? 'आता आठवण मेल पाठवा' : `आठवणीला ${(REMIND_DAYS - days(c)).toLocaleString('mr-IN')} दिवस बाकी`}</b></div>}
              <p className="soft">{asks ? 'नोंदवली' : 'पाठवली'}: {fmt(c.sent_at)}{c.is_test && ' · चाचणी'}{c.reference_no && ` · क्रमांक: ${c.reference_no}`}</p>
              <div className="acts">{!done && !asks && <a className={days(c) >= REMIND_DAYS ? 'btn' : 'btn alt'} href={mailHref({ to: c.recipient, cc: c.cc, ...reminder(c, c.name || user?.user_metadata?.full_name) })} {...tab_}>आठवण मेल</a>}<button className={asks ? 'link' : 'btn alt'} onClick={() => patch(c, { status: done ? 'sent' : 'resolved' }, 'जतन झालं.')}>{done ? 'पुन्हा सुरू करा' : 'निकाली निघाली'}</button>{!done && !asks && days(c) >= RTI_DAYS && rtiAllowed(c) && <button className="btn alt" onClick={() => openRti(c.id)}>माहिती अधिकार अर्ज</button>}</div>
              <details><summary>अधिक</summary><div className="form">{!done && <div className="acts">{calendar(c, 'link')}{portal(c)}{!asks && days(c) < RTI_DAYS && rtiAllowed(c) && <button className="link" onClick={() => openRti(c.id)}>माहिती अधिकार अर्ज</button>}</div>}{testNote(c)}{reference(c)}{photos[c.id] && <button className="link" onClick={() => dropPhoto(c.id)}>फोटो सर्व्हरवरून काढा</button>}<button className="link" onClick={() => remove([c.id])}>नोंद काढा</button></div></details>
            </article>; })}</div>}
          {hasDb && !user && <div className="opt"><b>आधी लॉगिन करून तक्रार पाठवली होती?</b><p>लॉगिन केल्यावर ती इथे दिसेल.{locals.length > 0 && ' इथल्या नोंदी मात्र फक्त या ब्राउझरमध्ये आहेत.'}</p>{signIn}{err}</div>}
          {(user || cases.length > 1) && <p className="soft">{user && <>{user.email} · <button className="link soft" onClick={() => db().then((s) => s.auth.signOut())}>लॉगआउट</button></>}{cases.length > 1 && <>{user && ' · '}<button className="link soft" onClick={() => remove(cases.map((c) => c.id))}>सर्व नोंदी काढा</button></>}</p>}</>}
      <p className="soft" role="status">{tab === 'new' && s.step === 3 && !social && (s.opened || attach) ? '' : note}</p>
    </main>}
    {cam && <Camera title={info.title} where={info.where} onShot={setPhoto} onClose={() => setCam(false)} />}
    <footer className={tabs ? `${wide} tabbed` : wide}>हे सरकारी पोर्टल नाही. महाराष्ट्रासाठी. सर्वसाधारण माहिती, कायदेशीर सल्ला नाही. <a href="/gopniyata">गोपनीयता</a>{[['तयार झालेल्या तक्रारी', made], ['एकूण भेटी', seen]].map(([t, n]) => n > 0 && <span className="seen" key={t}>{t}: <b>{n.toLocaleString('mr-IN-u-nu-deva')}</b></span>)}</footer>
    {tabs && <nav className="tabs" aria-label="मुख्य">{[['new', 'नवी तक्रार', PLUS], ['mine', 'माझ्या तक्रारी', LIST]].map(([k, t, i]) => <a key={k} href={`#${k}`} aria-current={tab === k ? 'page' : undefined} onClick={(e) => { e.preventDefault(); show(k); }}>{i}{t}</a>)}</nav>}
  </>;
}
