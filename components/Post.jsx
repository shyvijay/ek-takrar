import { useState } from 'react';
import { FACEBOOK, X_MAX, handleFor, size, xUrl } from '../lib/post.js';

/** X किंवा Facebook वरची जाहीर पोस्ट. मजकूर इथे बदलता येतो; पोस्ट वापरकर्ता स्वतः करतो. */
export default function Post({ via, auto, to, pic, ios, onSave, back }) {
  const [text, setText] = useState(auto), [msg, setMsg] = useState('');
  const x = via === 'x', n = size(text), bad = !text.trim() || (x && n > X_MAX), out = { target: '_blank', rel: 'noopener noreferrer' };
  const copy = () => navigator.clipboard.writeText(text).then(() => setMsg(x ? 'मजकूर कॉपी झाला.' : 'मजकूर कॉपी झाला. Facebook वर नवी पोस्ट उघडून तो पेस्ट करा.'), () => setMsg('कॉपी झालं नाही. मजकूर निवडून कॉपी करा.'));
  return <>
    <label>पोस्टचा मजकूर<textarea id="post" rows={7} value={text} onChange={(e) => { setText(e.target.value); setMsg(''); }} />{x && <span className={n > X_MAX ? 'err' : 'soft'}>{n.toLocaleString('mr-IN')} / {X_MAX.toLocaleString('mr-IN')} अक्षरं</span>}</label>
    {!(x && handleFor(to)) && <p className="soft">संबंधित विभागाचं अधिकृत {x ? 'X खातं' : 'Facebook पान'} माहीत असेल तर पोस्टमध्ये टॅग करा.</p>}
    {pic && <figure><img className="shot" src={pic} alt="माहिती छापलेला फोटो" /><figcaption className="soft">फोटो आपोआप जात नाही, तो पोस्टमध्ये स्वतः जोडा. {ios ? 'जतन करायला फोटोवर बोट दाबून ठेवा.' : <button className="link" onClick={onSave}>फोटो जतन करा</button>}</figcaption></figure>}
    <p><b>ही पोस्ट सर्वांना दिसेल.</b> माहिती खरी आहे याची खात्री करा. अधिकृत नोंद आणि पाठपुराव्यासाठी ईमेलही पाठवा; पोस्टची नोंद ‘माझ्या तक्रारी’ मध्ये होत नाही.</p>
    {msg && <p role="status">{msg}</p>}
    <div className="acts stick">{bad ? <button className="btn" disabled>{x ? 'X वर उघडा' : 'मजकूर कॉपी करून Facebook उघडा'}</button>
      : x ? <a className="btn" id="post-x" href={xUrl(text)} {...out}>X वर उघडा</a> : <a className="btn" id="post-fb" href={FACEBOOK} onClick={copy} {...out}>मजकूर कॉपी करून Facebook उघडा</a>}
      {x && <button className="link" onClick={copy}>कॉपी करा</button>}{back}</div></>;
}
