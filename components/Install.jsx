import { useEffect, useState } from 'react';

/** फोनच्या Home Screen वर ठेवण्यासाठी. आधीच ठेवलं असेल, कॉम्प्युटर असेल किंवा Instagram च्या आत असू तर दिसत नाही. */
export default function Install({ dev, hasLocal }) {
  const [ask, setAsk] = useState(null), [show, setShow] = useState(false), [open, setOpen] = useState(false);
  useEffect(() => {
    setShow(!matchMedia('(display-mode: standalone)').matches && !navigator.standalone);
    const on = (e) => { e.preventDefault(); setAsk(e); }, done = () => setShow(false);
    addEventListener('beforeinstallprompt', on); addEventListener('appinstalled', done);
    return () => { removeEventListener('beforeinstallprompt', on); removeEventListener('appinstalled', done); };
  }, []);
  if (!show || !dev.phone || dev.inApp || (!dev.ios && !ask)) return null;
  return <><button className="btn alt" id="install" aria-expanded={dev.ios ? open : undefined} onClick={() => (dev.ios ? setOpen(!open) : ask.prompt())}>फोनवर ॲपसारखं ठेवा</button>
    {open && <div className="opt"><ol className="steps"><li>ब्राउझरचं <b>Share</b> चिन्ह दाबा (चौकोनातून वर जाणारा बाण).</li><li>खाली सरकवा आणि <b>Add to Home Screen</b> निवडा.</li><li><b>Add</b> दाबा.</li></ol>
      {hasLocal && <p className="soft">लॉगिन न करता पाठवलेल्या तक्रारी इथेच राहतील, नवीन आयकॉनमध्ये दिसणार नाहीत.</p>}</div>}</>;
}
