import { useState } from 'react';
import { MAX, findIn } from '../lib/find.js';

const focus = (id) => requestAnimationFrame(() => document.getElementById(id)?.focus({ preventScroll: true }));
export const More = ({ n }) => (n > 0 ? <p className="more soft" role="status">आणखी {n.toLocaleString('mr-IN')} आहेत. नाव लिहून शोधा.</p> : null);

/** निवडलेला पर्याय आणि तो बदलायचं बटण */
export const Picked = ({ label, value, onChange, ...rest }) => <div className="picked"><span className="soft">{label}</span><b>{value}</b><button type="button" className="link" aria-label={`${label} बदला`} onClick={onChange} {...rest}>बदला</button></div>;

/** लांब यादीऐवजी शोध आणि जास्तीत जास्त चार पर्याय. चार किंवा कमी पर्याय असतील तर साधी यादी. */
export default function Finder({ id, label, list, value, placeholder, onPick }) {
  const [q, setQ] = useState(''), [from, setFrom] = useState(null); // from: 'बदला' दाबलं तेव्हाची निवड; ती बदलली की शोध बंद
  if (list.length <= MAX) return <label>{label}<select id={id} value={value} onChange={(e) => onPick(e.target.value)}><option value="">निवडा</option>{list.map((o) => <option key={o.v} value={o.v}>{o.t}</option>)}</select></label>;
  const now = list.find((o) => o.v === value);
  if (now && from !== value) return <Picked label={label} value={now.t} id={`${id}-change`} onChange={() => { setQ(''); setFrom(value); focus(id); }} />;
  const { shown, more, none } = findIn(list, q);
  const pick = (v) => { setFrom(null); setQ(''); onPick(v); focus(`${id}-change`); };
  return <div className="picker"><label>{label}<input id={id} type="search" autoComplete="off" placeholder={placeholder} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && q.trim() && !none) { e.preventDefault(); pick(shown[0].v); } }} /></label>
    {none && <p className="soft" role="status">या नावाचा पर्याय यादीत नाही.</p>}
    {shown.length > 0 && <div className="opts" role="group" aria-label={`${label}: पर्याय`}>{shown.map((o) => <button type="button" key={o.v} onClick={() => pick(o.v)}>{o.t}</button>)}</div>}
    <More n={more} /></div>;
}
