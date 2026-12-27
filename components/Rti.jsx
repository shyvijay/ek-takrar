import { useState } from 'react';
import { ONLINE, RULES, rtiAsk, rtiForm, rtiOnline } from '../lib/rti.js';

/** तक्रारीवर काय झालं हे विचारणारा माहिती अधिकार अर्ज. पत्ता कुठेही जतन होत नाही. */
export default function Rti({ c, defaultName, copy, note }) {
  const [v, setV] = useState({ name: defaultName, address: '', place: '', bpl: false });
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });
  const text = rtiForm(c, v), online = rtiOnline(c);
  return <><h1>माहिती अधिकार अर्ज</h1>
    <p>तुमच्या तक्रारीवर काय कार्यवाही झाली, हे कार्यालयाला लेखी सांगावं लागतं. कायद्यानुसार साधारण ३० दिवसांत उत्तर मिळायला हवं.</p>
    {c.is_test && <p className="err">ही चाचणी नोंद आहे. हा अर्ज प्रत्यक्ष पाठवू नका.</p>}
    {online && <div className="opt"><b>ऑनलाइन अर्ज</b><p>सरकारी पोर्टलवर यादीतून तुमचं कार्यालय निवडा. प्रश्न कॉपी झालेले असतील, ते अर्जाच्या रकान्यात पेस्ट करा. शुल्क तिथेच भरता येतं.</p><a className="btn" id="rtionline" href={ONLINE} target="_blank" rel="noopener noreferrer" onClick={() => copy(rtiAsk(c))}>प्रश्न कॉपी करून पोर्टल उघडा</a><p className="soft" role="status">{note}</p></div>}
    <h2>{online ? 'किंवा कागदावर अर्ज' : 'कागदावर अर्ज'}</h2>
    {!online && <p className="soft">हे कार्यालय ऑनलाइन RTI पोर्टलच्या यादीत सापडलं नाही.</p>}
    <div className="form">
      <label>पूर्ण नाव<input id="rtiname" autoComplete="name" maxLength={80} value={v.name} onChange={set('name')} /></label>
      <label>टपालाचा पत्ता<span className="soft">उत्तर याच पत्त्यावर येतं. आम्ही तो जतन करत नाही.</span><textarea id="rtiaddress" rows={3} maxLength={250} autoComplete="street-address" value={v.address} onChange={set('address')} /></label>
      <label>ठिकाण<input id="rtiplace" maxLength={40} value={v.place} onChange={set('place')} /></label>
      <label className="ck"><input type="checkbox" checked={v.bpl} onChange={(e) => setV({ ...v, bpl: e.target.checked })} /><span>मी दारिद्र्यरेषेखालील आहे</span></label>
    </div>
    <div className="paper sheet"><div>{text}</div></div>
    <ol className="steps"><li>अर्ज प्रिंट करा आणि सही करा.</li><li>{v.bpl ? 'दारिद्र्यरेषेखालील असल्याच्या पुराव्याची प्रत जोडा. शुल्क लागत नाही.' : '₹10 चा कोर्ट फी स्टॅम्प लावा, किंवा कार्यालयात रोख भरून पावती घ्या.'}</li><li>कार्यालयात द्या किंवा टपालाने पाठवा. एक प्रत स्वतःकडे ठेवा.</li></ol>
    <p className="soft">स्रोत: <a href={RULES} target="_blank" rel="noopener noreferrer">महाराष्ट्र माहितीचा अधिकार नियम, ७ जुलै २०२६</a></p>
    <div className="acts"><button className="btn" id="print" onClick={() => window.print()}>प्रिंट करा</button><button className="link" onClick={() => copy(text)}>अर्ज कॉपी करा</button></div></>;
}
