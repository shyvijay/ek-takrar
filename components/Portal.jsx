'use client';
import { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { WARDS, COLLECTORS, CHECKED } from '../lib/directory.js';
import { ICONS } from '../lib/icons.js';
import { TYPES, area, emptyForm, fmt, gmailUrl, isEmail, letter, localDate, normalizeMobile, reminder, route, usesWard, validate } from '../lib/complaint.js';

const STEPS = ['प्रकार', 'माहिती', 'ओळख', 'मेल', 'पाठपुरावा'];
const DRAFT = 'ek-takrar-draft';
const EXAMPLE = { ...emptyForm(), district: 'मुंबई शहर', place: 'नमुना कार्यालय', date: '2026-12-21', issue: TYPES.office.issues[0] };
const fresh = () => ({ step: 0, type: '', form: emptyForm(), live: false, testTo: '', manualTo: '', subject: null, body: null, opened: false, id: null });
const plus = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const Icon = ({ name }) => <svg viewBox="0 0 60 60" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICONS[name] }} />;

export default function Portal() {
  const [s, setS] = useState(fresh);
  const [ready, setReady] = useState(!supabase);
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState('new');
  const [cases, setCases] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [mobile, setMobile] = useState('');
  const [consent, setConsent] = useState(false);
  const head = useRef(null), moved = useRef(false);
  const up = (p) => { if ('live' in p || 'testTo' in p || 'manualTo' in p) setError(''); setS((o) => ({ ...o, ...p })); };
  const f = s.form, type = s.type;

  useEffect(() => { // लॉगिनसाठी Google कडे जाऊन परत आल्यावर मसुदा पुन्हा भरतो
    try { const d = JSON.parse(sessionStorage.getItem(DRAFT)); if (d) { setS(d); sessionStorage.removeItem(DRAFT); } } catch {}
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_e, session) => { setUser(session?.user ?? null); setReady(true); });
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => { if (user) load(); else if (supabase) setCases([]); }, [user?.id]);
  useEffect(() => { // लॉगिन झालं की नाव भरून पुढे
    if (user && s.step === 2) up({ step: 3, testTo: s.testTo || user.email || '', form: { ...f, name: f.name || user.user_metadata?.full_name || '' } });
  }, [user?.id, s.step]);
  useEffect(() => { if (moved.current) { head.current?.focus({ preventScroll: true }); scrollTo(0, 0); } }, [s.step]);

  const go = (step) => { moved.current = true; setError(''); up({ step }); };
  const fail = (msg, id) => { setError(msg); if (id) document.getElementById(id)?.focus(); };
  const set = (k) => (e) => { setError(''); up({ form: { ...f, [k]: e.target.value }, subject: null, body: null }); };

  async function load() {
    const { data, error: e } = await supabase.from('complaints').select('*, complaint_contacts(complaint_id)').order('sent_at', { ascending: false });
    if (e) setNote('तक्रारी आणता आल्या नाहीत. पान पुन्हा उघडून बघा.'); else setCases(data);
  }
  async function login() {
    try { sessionStorage.setItem(DRAFT, JSON.stringify(s)); } catch {}
    const { error: e } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin } });
    if (e) fail('लॉगिन सुरू झालं नाही. पुन्हा प्रयत्न करा.');
  }

  const ex = !type, vt = type || 'office', vf = ex ? EXAMPLE : f;
  const r = route(vt, vf), auto = letter(vt, vf);
  const subject = s.subject ?? auto.subject, body = s.body ?? auto.body;
  const to = s.live ? r.to || s.manualTo.trim() : s.testTo.trim();
  const mail = { to, cc: s.live ? r.cc : '', subject: s.live ? subject : `[चाचणी] ${subject}`, body };

  function openMail(e) { if (!isEmail(to)) { e.preventDefault(); fail('मेल पाठवण्यासाठी योग्य ईमेल टाका.', s.live ? 'manualTo' : 'testTo'); } else { setError(''); up({ opened: true }); } }
  async function copy() { try { await navigator.clipboard.writeText(`विषय: ${mail.subject}\n\n${body}`); setNote('मजकूर कॉपी झाला.'); } catch { setNote('कॉपी झालं नाही. मजकूर निवडून कॉपी करा.'); } up({ opened: true }); }
  async function markSent() {
    if (!isEmail(to)) return fail('ज्या ईमेलवर पाठवलं तो भरा.', s.live ? 'manualTo' : 'testTo');
    const row = { type, place: f.place.trim(), area: area(type, f), recipient: to, cc: mail.cc, subject: mail.subject, body, is_test: !s.live };
    setBusy(true);
    let saved = { ...row, id: crypto.randomUUID(), status: 'sent', sent_at: new Date().toISOString() };
    if (supabase) {
      const { data, error: e } = await supabase.from('complaints').insert(row).select().single();
      if (e) { setBusy(false); return fail(e.message.includes('daily_limit') ? 'आजची ५ तक्रारींची मर्यादा पूर्ण झाली आहे. उद्या पुन्हा नोंदवा.' : 'नोंद जतन झाली नाही. पुन्हा प्रयत्न करा.'); }
      saved = data;
    }
    setBusy(false); setNote(''); setCases((c) => [saved, ...c]); moved.current = true; up({ step: 4, id: saved.id });
  }
  const finish = () => { setS(fresh()); setMobile(''); setConsent(false); setError(''); moved.current = false; setTab('mine'); scrollTo(0, 0); };
  async function saveMobile() {
    const n = normalizeMobile(mobile);
    if (!n) return fail('कृपया योग्य १० अंकी मोबाईल नंबर लिहा.', 'mobile');
    if (!consent) return fail('पाठपुराव्यासाठी संमती आवश्यक आहे.', 'consent');
    if (supabase) {
      setBusy(true);
      const { error: e } = await supabase.from('complaint_contacts').insert({ complaint_id: s.id, mobile: n });
      setBusy(false);
      if (e) return fail('नंबर जतन झाला नाही. पुन्हा प्रयत्न करा.');
    }
    setCases((c) => c.map((x) => (x.id === s.id ? { ...x, complaint_contacts: { complaint_id: s.id } } : x)));
    finish();
  }
  async function setStatus(c) {
    const status = c.status === 'sent' ? 'resolved' : 'sent';
    if (supabase && (await supabase.from('complaints').update({ status }).eq('id', c.id)).error) return setNote('बदल जतन झाला नाही.');
    setCases((l) => l.map((x) => (x.id === c.id ? { ...x, status } : x)));
  }
  async function remove(ids) {
    if (supabase && (await supabase.from('complaints').delete().in('id', ids)).error) return setNote('नोंद काढता आली नाही.');
    setCases((l) => l.filter((x) => !ids.includes(x.id))); setNote('नोंद काढली.');
  }

  const err = <p className="err" role="alert">{error}</p>;
  const back = <button className="btn alt" onClick={() => go(s.step - 1)}>मागे</button>;
  const h2 = (t) => <h2 tabIndex={-1} ref={head}>{t}</h2>;
  const sel = (id, value, list, first) => <select id={id} value={value} onChange={set(id)}><option value="">{first}</option>{list.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>;

  const view = [
    () => <>{h2('तक्रार कशाबद्दल आहे?')}
      <div className="pick">{Object.entries(TYPES).map(([k, t]) => <button key={k} type="button" aria-pressed={type === k} onClick={() => { moved.current = true; up({ type: k, step: 1, subject: null, body: null, form: type === k ? f : { ...f, issue: '' } }); }}><Icon name={k} /><span><b>{t.name}</b>{t.desc}</span></button>)}</div>
      <p className="small">रेल्वे, राष्ट्रीय बँका आणि केंद्र सरकारची कार्यालयं राज्याच्या राजभाषा कायद्याखाली येत नाहीत.</p></>,
    () => <>{h2('काय आढळलं?')}
      {type === 'office' && <label>कार्यालयाचा प्रकार<select id="body" value={f.body} onChange={set('body')}><option value="state">राज्य सरकारी कार्यालय</option><option value="local">BMC चं वॉर्ड कार्यालय</option></select></label>}
      <label>{TYPES[type].place}<input id="place" maxLength={90} placeholder={TYPES[type].hint} value={f.place} onChange={set('place')} /></label>
      <div className="two">
        {usesWard(type, f) ? <label>वॉर्ड{sel('ward', f.ward, WARDS.map((w) => [w[0], `${w[0]}: ${w[2]}`]), 'वॉर्ड निवडा')}</label> : <label>जिल्हा{sel('district', f.district, Object.keys(COLLECTORS).map((d) => [d, d]), 'जिल्हा निवडा')}</label>}
        <label>तारीख<input id="date" type="date" value={f.date} onChange={set('date')} /></label>
      </div>
      {type === 'office' && f.body === 'state' && <label>कार्यालयाचा ईमेल, माहीत असल्यास<span className="small">रिकामा ठेवला तर तक्रार जिल्हाधिकाऱ्यांकडे जाईल.</span><input id="officeEmail" type="email" value={f.officeEmail} onChange={set('officeEmail')} /></label>}
      {type === 'school' && <label>शाळेचा विभाग<select id="level" value={f.level} onChange={set('level')}><option value="primary">प्राथमिक</option><option value="secondary">माध्यमिक</option></select></label>}
      <label>पत्ता किंवा परिसर<input id="address" maxLength={120} value={f.address} onChange={set('address')} /></label>
      <label>काय आढळलं?{sel('issue', f.issue, TYPES[type].issues.map((x) => [x, x]), 'एक पर्याय निवडा')}</label>
      <label>तुमच्या शब्दांत थोडक्यात<span className="small">खरा तपशील लिहा. व्यक्तींची नावं टाळा.</span><textarea id="details" rows={3} maxLength={280} value={f.details} onChange={set('details')} /></label>
      <label className="ck"><input type="checkbox" checked={!!f.photo} onChange={(e) => up({ form: { ...f, photo: e.target.checked ? 'yes' : '' }, body: null })} /><span>माझ्याकडे फोटो आहे. तो मी Gmail मध्ये जोडेन.</span></label>
      {err}<div className="acts"><button className="btn" onClick={() => { const e = validate(type, f); e ? fail(e[1], e[0]) : go(2); }}>पुढे</button>{back}</div></>,
    () => <>{h2('तक्रार कोणाच्या नावाने?')}
      {supabase ? <><p>Google मधून आम्ही तुमचं नाव आणि ईमेल घेतो. तुमचा Gmail आम्ही वाचत नाही. <a href="/gopniyata">गोपनीयता</a></p>{err}<div className="acts"><button className="btn" onClick={login} disabled={!ready}>Google ने लॉगिन करा</button>{back}</div></>
        : <><p>लॉगिन अजून जोडलेलं नाही. सध्या नाव इथे लिहा.</p><label>तुमचं नाव<input id="name" maxLength={60} autoComplete="name" value={f.name} onChange={set('name')} /></label>{err}<div className="acts"><button className="btn" onClick={() => (f.name.trim() ? go(3) : fail('कृपया तुमचं नाव लिहा.', 'name'))}>पुढे</button>{back}</div></>}</>,
    () => <>{h2('मेल तपासा आणि पाठवा')}
      <div className="warn"><b>{r.label}</b><br />{r.to ? <>प्रति: {r.to}{r.cc && <><br />प्रत: {r.cc}</>}<br />{f.officeEmail && type === 'office' && !usesWard(type, f) ? 'जिल्हाधिकाऱ्यांच्या ईमेलचा स्रोत' : 'स्रोत'}: <a style={{ color: 'inherit' }} href={r.source?.url} target="_blank" rel="noopener noreferrer">{r.source?.name}</a>, {fmt(localDate(CHECKED))} ला तपासला</> : 'अधिकृत स्रोतात ईमेल सापडला नाही. तुमच्याकडे असेल तर खाली टाका.'}</div>
      <label className="ck"><input id="live" type="checkbox" checked={s.live} onChange={(e) => up({ live: e.target.checked, opened: false })} /><span>ही खरी तक्रार आहे. वरच्या विभागाला पाठवायची आहे.</span></label>
      {!s.live ? <label>चाचणी मोड: स्वतःचा ईमेल<input id="testTo" type="email" autoComplete="email" value={s.testTo} onChange={(e) => up({ testTo: e.target.value })} /></label> : !r.to && <label>विभागाचा ईमेल<input id="manualTo" type="email" value={s.manualTo} onChange={(e) => up({ manualTo: e.target.value })} /></label>}
      <label>विषय<input id="subject" maxLength={250} value={subject} onChange={(e) => up({ subject: e.target.value })} /></label>
      <label>मजकूर<textarea id="text" rows={12} maxLength={3500} value={body} onChange={(e) => up({ body: e.target.value })} /></label>
      {err}<div className="acts"><a className="btn" id="gmail" href={gmailUrl(mail)} target="_blank" rel="noopener noreferrer" onClick={openMail}>Gmail मध्ये उघडा</a><button className="btn alt" onClick={copy}>मजकूर कॉपी करा</button><button className="btn alt" onClick={() => go(supabase ? 1 : 2)}>मागे</button></div>
      {s.opened && <div><p><b>Gmail मध्ये ‘पाठवा’ दाबलं का?</b></p><div className="acts"><button className="btn" id="sent" disabled={busy} onClick={markSent}>हो, मेल पाठवला</button></div></div>}</>,
    () => <>{h2('पाठपुरावा करायचा का?')}<p>मोबाईल नंबर दिला, तर या तक्रारीच्या पाठपुराव्यासाठी आम्ही संपर्क करू शकू. SMS आठवण अजून सुरू झालेली नाही.</p>
      <label>मोबाईल नंबर<input id="mobile" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={16} placeholder="१० अंकी नंबर" value={mobile} onChange={(e) => { setError(''); setMobile(e.target.value); }} /></label>
      <label className="ck"><input id="consent" type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /><span>हा नंबर फक्त या तक्रारीच्या पाठपुराव्यासाठी वापरायला माझी संमती आहे. नोंद काढली की नंबरही निघेल.</span></label>
      {err}<div className="acts"><button className="btn" id="save" disabled={busy} onClick={saveMobile}>नंबर जतन करा</button><button className="btn alt" onClick={finish}>नंबर न देता पुढे</button></div></>,
  ];

  return <>
    <div className="notice">हे सरकारी पोर्टल नाही. सध्या फक्त मुंबईसाठी.{!supabase && ' नमुना मोड: माहिती साठवली जात नाही.'}</div>
    <header><strong>एक तक्रार</strong><nav aria-label="मुख्य">{[['new', 'नवी तक्रार'], ['mine', 'माझ्या तक्रारी']].map(([k, t]) => <a key={k} href={`#${k}`} aria-current={tab === k ? 'page' : undefined} onClick={(e) => { e.preventDefault(); setNote(''); setTab(k); }}>{t}</a>)}</nav></header>
    <main>
      {tab === 'new' ? <section id="new">
        <div className="work"><h1>मराठी दिसत नाही? एक तक्रार करा.</h1>
          <ol className="steps">{STEPS.map((n, i) => <li key={n} className={i <= s.step ? 'on' : ''} aria-current={i === s.step ? 'step' : undefined}>{n}</li>)}</ol>
          <div id="step">{view[s.step]()}<p className="small" role="status">{note}</p></div></div>
        <aside className="desk" aria-label="तयार होणारा मेल"><div className="paper"><span className="stamp">{ex ? 'उदाहरण' : s.step === 4 ? 'पाठवली' : s.step === 3 ? 'तयार' : 'मसुदा'}</span>
          <dl><div><dt>प्रति: </dt><dd>{r.salute.replace('\n', ' ')}</dd></div><div><dt>विषय: </dt><dd>{subject}</dd></div></dl><pre>{body}</pre></div></aside>
      </section> : <section id="mine"><h1>माझ्या तक्रारी</h1>
        <div className="bar2"><p className="small">आठवणीच्या तारखा सुचवलेल्या आहेत, कायदेशीर मुदती नाहीत.</p>
          {user && <><span className="small">{user.email}</span><button className="link" onClick={() => supabase.auth.signOut()}>लॉगआउट</button></>}
          {cases.length > 1 && <button className="link" onClick={() => remove(cases.map((c) => c.id))}>सर्व नोंदी काढा</button>}</div>
        <p className="small" role="status">{note}</p>
        <div id="list">{supabase && !user ? <div className="acts"><button className="btn" onClick={login}>तक्रारी पाहण्यासाठी Google ने लॉगिन करा</button></div>
          : !cases.length ? <p>अजून एकही तक्रार नाही.</p>
          : cases.map((c) => { const done = c.status === 'resolved', m = reminder(c, user?.user_metadata?.full_name); return <article className="case" key={c.id}>
            <div><h2>{c.place}, {c.area}</h2><p className="small">{TYPES[c.type].name}{c.is_test && ' · चाचणी'} · {c.recipient}{c.complaint_contacts && ' · मोबाईल दिला आहे'}</p></div>
            <ol className="track"><li className="done"><b>तक्रार पाठवली</b>{fmt(c.sent_at)}</li><li className={!done && new Date() >= plus(c.sent_at, 15) ? 'done' : ''}><b>आठवण मेल</b>{fmt(plus(c.sent_at, 15))}</li><li className={done ? 'done' : ''}><b>{done ? 'निकाली निघाली' : 'पुढची पायरी'}</b>{done ? 'बदल घडला' : `${c.type === 'office' ? 'जिल्हा मराठी भाषा समिती' : 'वरिष्ठ कार्यालय'}, ${fmt(plus(c.sent_at, 30))}`}</li></ol>
            <div className="acts">{!done && <a className="btn" href={gmailUrl({ to: c.recipient, cc: c.cc, ...m })} target="_blank" rel="noopener noreferrer">आठवण मेल उघडा</a>}<button className="btn alt" onClick={() => setStatus(c)}>{done ? 'पुन्हा सुरू करा' : 'निकाली निघाली'}</button><button className="btn alt" onClick={() => remove([c.id])}>नोंद काढा</button></div>
          </article>; })}</div></section>}
    </main>
    <footer className="notice">सर्वसाधारण माहिती, कायदेशीर सल्ला नाही. तक्रार कार्यालय किंवा आस्थापनेविरुद्ध करा, व्यक्तीविरुद्ध नाही. <a href="/gopniyata">गोपनीयता</a></footer>
  </>;
}
