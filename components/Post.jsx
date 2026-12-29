import { useState } from 'react';
import { sharePhoto, toFile } from '../lib/photo.js';
import { X_MAX, size, xUrl } from '../lib/post.js';

/** X वरची जाहीर पोस्ट. मजकूर इथे बदलता येतो; पोस्ट वापरकर्ता स्वतः करतो. */
export default function Post({ auto, tagged, pic, ios, canShare, onSave, onPost }) {
  const [text, setText] = useState(auto), [msg, setMsg] = useState('');
  const n = size(text), bad = !text.trim() || n > X_MAX, viaShare = !!pic && canShare, out = { target: '_blank', rel: 'noopener noreferrer' };
  const copy = () => navigator.clipboard.writeText(text).then(() => setMsg('मजकूर कॉपी झाला.'), () => setMsg('कॉपी झालं नाही. मजकूर निवडून कॉपी करा.'));
  async function share() {
    const done = await sharePhoto(toFile(pic), { copy: text, text });
    if (done === 'ok') onPost();
    if (done !== 'cancel') setMsg(done === 'ok' ? 'X मध्ये मजकूर आला नसेल तर पेस्ट करा, तो कॉपी झालेला आहे.' : 'शेअर झालं नाही. फोटो जतन करून ‘X वर उघडा’ दाबा.');
  }
  return <>
    <label>पोस्टचा मजकूर<textarea id="post" rows={7} value={text} onChange={(e) => { setText(e.target.value); setMsg(''); }} /><span className={n > X_MAX ? 'err' : 'soft'}>{n.toLocaleString('mr-IN')} / {X_MAX.toLocaleString('mr-IN')} अक्षरं</span></label>
    {!tagged && <p className="soft">संबंधित विभागाचं अधिकृत X खातं माहीत असेल तर पोस्टमध्ये टॅग करा.</p>}
    {pic && <figure><img className="shot" src={pic} alt="माहिती छापलेला फोटो" /><figcaption className="soft">{viaShare ? '‘फोटोसह शेअर करा’ दाबा आणि X निवडा. मजकूरही कॉपी होतो; पोस्टमध्ये आला नाही तर पेस्ट करा. फक्त फोटो हवा असेल तर: ' : 'फोटो आपोआप जात नाही, तो पोस्टमध्ये स्वतः जोडा. '}{ios ? 'जतन करायला फोटोवर बोट दाबून ठेवा.' : <button className="link" onClick={onSave}>फोटो जतन करा</button>}</figcaption></figure>}
    <p><b>ही पोस्ट सर्वांना दिसेल.</b> माहिती खरी आहे याची खात्री करा. अधिकृत नोंद आणि पाठपुराव्यासाठी ईमेलही पाठवा; पोस्टची नोंद ‘माझ्या तक्रारी’ मध्ये होत नाही.</p>
    {msg && <p role="status">{msg}</p>}
    <div className="acts stick">{viaShare && <button className="btn" id="share-x" disabled={bad} onClick={share}>फोटोसह शेअर करा</button>}
      {bad ? !viaShare && <button className="btn" disabled>X वर उघडा</button> : <a className={viaShare ? 'link' : 'btn'} id="post-x" href={xUrl(text)} onClick={onPost} {...out}>X वर उघडा</a>}
      <button className="link" onClick={copy}>कॉपी करा</button></div></>;
}
