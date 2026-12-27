import { useEffect, useRef, useState } from 'react';
import { grab, isFresh, loadImage, stampLines } from '../lib/photo.js';

/** पोर्टलमधला कॅमेरा. फोटो फक्त या फोनवर राहतो; GPS ची परवानगी नसली तरी फोटो निघतो. */
export default function Camera({ title, where, onShot, onClose }) {
  const box = useRef(null), video = useRef(null);
  const [gps, setGps] = useState(null), [gpsOff, setGpsOff] = useState(false), [state, setState] = useState('wait'), [now, setNow] = useState(Date.now()), [msg, setMsg] = useState('');
  useEffect(() => {
    let stream, gone = false; const d = box.current; d.showModal();
    const stop = () => stream?.getTracks().forEach((t) => t.stop());
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
        if (gone) return stop();
        video.current.srcObject = stream; await video.current.play(); setState('live');
      } catch { if (!gone) setState('none'); }
    })();
    const tick = setInterval(() => setNow(Date.now()), 5000);
    const w = navigator.geolocation?.watchPosition((p) => { setGps({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }); }, () => setGpsOff(true), { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 });
    return () => { gone = true; stop(); clearInterval(tick); if (w !== undefined) navigator.geolocation.clearWatch(w); };
  }, []);
  const shoot = () => { const v = video.current; if (v.videoWidth) onShot({ raw: grab(v, v.videoWidth, v.videoHeight), at: Date.now(), gps }); };
  async function fromPhone(e) {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    if (!isFresh(f.lastModified)) return setMsg('हा जुना फोटो आहे. आत्ता काढलेला फोटो हवा.');
    const url = URL.createObjectURL(f);
    try { const i = await loadImage(url); onShot({ raw: grab(i, i.naturalWidth, i.naturalHeight), at: Date.now(), gps }); } catch { setMsg('फोटो उघडता आला नाही. पुन्हा काढा.'); } finally { URL.revokeObjectURL(url); }
  }
  return <dialog className="cam" ref={box} aria-label="कॅमेरा" onCancel={(e) => { e.preventDefault(); onClose(); }}>
    <video ref={video} playsInline muted hidden={state === 'none'} />
    {state === 'none' ? <div className="nocam"><b>कॅमेरा उघडला नाही</b><p>ब्राउझरला कॅमेऱ्याची परवानगी द्या, किंवा फोनचा कॅमेरा वापरा.</p><label className="btn">फोनच्या कॅमेऱ्याने काढा<input type="file" accept="image/*" capture="environment" onChange={fromPhone} /></label>{msg && <p role="alert">{msg}</p>}</div>
      : <div className="stamp">{stampLines({ title, where, at: now, gps }).map((t, i) => (i ? <span key={i}>{t}</span> : <b key={i}>{t}</b>))}{!gps && <span>{gpsOff ? 'GPS नाही. लोकेशनची परवानगी दिली तर ठिकाणही छापलं जाईल.' : 'GPS शोधत आहे…'}</span>}</div>}
    <div className="keys"><button onClick={onClose}>रद्द करा</button>{state !== 'none' && <button className="shut" aria-label="फोटो काढा" disabled={state !== 'live'} onClick={shoot} />}<span /></div>
  </dialog>;
}
