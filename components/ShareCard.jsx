import { useEffect, useRef, useState } from 'react';
import { cardCity, drawCard } from '../lib/card.js';
import { toFile } from '../lib/photo.js';

/** तक्रार पाठवल्यावर story साठी चित्र. ब्राउझरमध्येच बनतं. */
export default function ShareCard({ title, area, icon, site, canShare, phone, children }) {
  const box = useRef(null), [img, setImg] = useState(''), [msg, setMsg] = useState('');
  useEffect(() => { let gone = false; drawCard({ title, area, svg: box.current?.innerHTML, site }).then((u) => { if (!gone) setImg(u); }, () => {}); return () => { gone = true; }; }, [title, area]);
  async function share() {
    const file = toFile(img, 'ek-takrar-story.jpg');
    if (canShare) { try { await navigator.share({ files: [file] }); } catch (e) { if (e.name !== 'AbortError') setMsg('शेअर झालं नाही. चित्रावर बोट दाबून ठेवा आणि जतन करा.'); } return; }
    if (phone) return setMsg('चित्रावर बोट दाबून ठेवा आणि जतन करा, मग story वर टाका.');
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); setMsg('चित्र डाउनलोड झालं.');
  }
  return <div className="opt story"><span hidden ref={box}>{icon}</span><b>एकाची तक्रार, अनेकांचा आवाज</b><p>कार्डवर फक्त विषय आणि ‘{cardCity(area)}’ आहे. तुमचं नाव आणि ठिकाण नाही.</p>
    {img && <img className="shot" src={img} width="1080" height="1920" alt={`मीही तक्रार केली: ${title}, ${cardCity(area)}`} />}
    <div className="acts"><button className="btn" id="story" disabled={!img} onClick={share}>{canShare || phone ? 'Story वर शेअर करा' : 'चित्र डाउनलोड करा'}</button>{children}</div>{msg && <p role="status">{msg}</p>}</div>;
}
