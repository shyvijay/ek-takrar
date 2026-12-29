'use client';
import { useEffect, useRef, useState } from 'react';

const WORDS = [['BAKERY', 'बेकरी'], ['MEDICAL', 'औषधालय'], ['SWEETS', 'मिठाई'], ['TAILOR', 'शिंपी'], ['GROCERY', 'किराणा']];

/** टॅप केल्यावर इंग्रजी पाटी मराठीत बदलते. key बदलला की animation पुन्हा चालतं. */
export function Shop() {
  const [i, setI] = useState(0);
  const box = useRef(null), [seen, setSeen] = useState(false); // पाटी दिसल्यावरच पहिल्यांदा उलटते
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); o.disconnect(); } }, { threshold: 0.6 });
    o.observe(box.current); return () => o.disconnect();
  }, []);
  const [en, mr] = WORDS[i % WORDS.length];
  return <div className="shop" ref={box}>
    <svg viewBox="0 0 520 430" aria-hidden="true">
      <path d="M12 404h496v10H12z" fill="#161616" />
      <path d="M40 22h440v382H40z" fill="#fff1dc" /><path d="M444 22h36v382h-36z" fill="#f0d3a8" /><path d="M28 12h464v16H28z" fill="#161616" />
      <path d="M72 226h216v132H72z" fill="#161616" /><path d="M82 236h196v112H82z" fill="#fffaf2" />
      <path d="M82 296h196v6H82z" fill="#161616" />
      <path d="M96 296v-16a15 15 0 0 1 30 0v16zM134 296v-24a15 15 0 0 1 30 0v24zM172 296v-12a15 15 0 0 1 30 0v12z" fill="#c9772b" /><path d="M214 268h46v28h-46z" fill="#ff8a1f" /><path d="M233 268h8v28h-8z" fill="#fff" />
      <path d="M98 348v-18h48v18zM156 348v-26h30v26z" fill="#5a3420" /><circle cx="214" cy="335" r="13" fill="#c9772b" /><circle cx="244" cy="335" r="13" fill="#c9772b" />
      <path d="M322 226h112v178H322z" fill="#5a3420" /><path d="M336 240h84v80h-84z" fill="#ffe9d0" /><path d="M336 240h84l-84 80z" fill="#fff" opacity=".6" /><circle cx="418" cy="342" r="6" fill="#ff8a1f" />
      <path d="M52 358h236v46H52z" fill="#f0d3a8" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => <path key={n} d={`M${28 + n * 58} 158h58v44a29 24 0 0 1-58 0z`} fill={n % 2 ? '#fff' : '#161616'} />)}
      <path d="M28 158h464v10H28z" fill="#000" opacity=".25" />
    </svg>
    <button className="sign" key={i} onClick={() => setI(i + 1)} aria-label={`पाटी: ${mr}. पुढची पाटी बघा`}><span className={seen ? 'flip' : 'flip wait'}><span className="en" lang="en">{en}</span><span className="mr">{mr}</span></span></button>
    <p className="hint" aria-hidden="true">पाटीवर टॅप करा</p>
  </div>;
}

const K = 'var(--ic)', S = 'var(--ic-hue)', L = 'var(--ic-wall)', W = 'var(--ic-gap)', B = 'var(--ic-brown)'; // डार्क मोडमध्ये फिकट होतो
// प्रत्येक विषयाचा रंग. चित्र, चौकोन आणि बाण तिघांनाही इथूनच मिळतो.
const HUE = { garbage: '#12966f', road: '#f08a00', water: '#1e88e5', drain: '#5b7c99', power: '#f5b800', bus: '#e5383b', ration: '#c98a1b', hawker: '#e0407b', tree: '#3fa535', noise: '#8e5bd9', toilet: '#17a2b8', library: '#a8563a', office: '#ff8a1f', shop: '#e0407b', school: '#1f7a54', rail: '#1e78d6', bank: '#0f9488', post: '#dc3030' };
/** {...hue('water')} → className आणि रंग */
export const hue = (k, cls = '') => ({ className: `hue ${cls}`.trim(), style: { '--ic-hue': HUE[k] ?? '#ff8a1f' } });
export const TILE = {
  office: <svg viewBox="0 0 160 110" preserveAspectRatio="xMinYMid" aria-hidden="true"><path d="M8 100h144v10H8z" fill={K} /><path d="M24 44h112v56H24z" fill={L} /><path d="M14 44 80 8l66 36z" fill={S} /><path d="M36 54h12v46H36zM60 54h12v46H60zM88 54h12v46H88zM112 54h12v46h-12z" fill="#161616" /><circle cx="80" cy="31" r="6" fill="#fff1dc" /></svg>,
  shop: <svg viewBox="0 0 160 110" preserveAspectRatio="xMinYMid" aria-hidden="true"><path d="M8 100h144v10H8z" fill={K} /><path d="M24 40h112v60H24z" fill={L} /><path d="M34 66h50v26H34z" fill="#fff" /><path d="M96 66h28v34H96z" fill="#161616" /><path d="M34 6h92v20H34z" fill={K} /><path d="M46 13h68v6H46z" fill={W} />{[0, 1, 2, 3, 4, 5].map((n) => <path key={n} d={`M${17 + n * 21} 32h21v16a10.5 9 0 0 1-21 0z`} fill={n % 2 ? S : K} />)}</svg>,
  school: <svg viewBox="0 0 160 110" preserveAspectRatio="xMinYMid" aria-hidden="true"><path d="M10 6h140v86H10z" fill="#c9772b" /><path d="M18 14h124v70H18z" fill={S} /><text x="80" y="63" textAnchor="middle" fontFamily="Khand" fontWeight="700" fontSize="44" fill="#fff">अ आ इ</text><path d="M30 92h100v7H30z" fill="#a9651f" /><path d="M104 87h20v5h-20z" fill="#fff" /></svg>,
  rail: <svg viewBox="0 0 160 110" preserveAspectRatio="xMinYMid" aria-hidden="true"><path d="M8 100h144v10H8z" fill={K} /><path d="M34 14h92a12 12 0 0 1 12 12v62H22V26a12 12 0 0 1 12-12z" fill={S} /><path d="M34 30h42v28H34zM84 30h42v28H84z" fill="#161616" /><path d="M22 66h116v8H22z" fill="#fff1dc" /><circle cx="40" cy="81" r="5" fill="#fff1dc" /><circle cx="120" cy="81" r="5" fill="#fff1dc" /><path d="M34 88h20v12H34zM106 88h20v12h-20z" fill="#161616" /></svg>,
  bank: <svg viewBox="0 0 160 110" preserveAspectRatio="xMinYMid" aria-hidden="true"><path d="M8 100h144v10H8z" fill={K} /><path d="M24 10h112v80H24z" fill={L} /><path d="M24 10h112v16H24z" fill={S} /><path d="M36 38h54v6H36zM36 52h88v6H36zM36 66h88v6H36z" fill="#161616" /><circle cx="116" cy="40" r="9" fill={S} /><path d="M24 90h112v10H24z" fill={S} /></svg>,
  post: <svg viewBox="0 0 160 110" preserveAspectRatio="xMinYMid" aria-hidden="true"><path d="M8 100h144v10H8z" fill={K} /><path d="M46 100V40a34 30 0 0 1 68 0v60z" fill={S} /><path d="M40 40h80v8H40z" fill="#161616" /><path d="M58 58h44v8H58z" fill="#161616" /><path d="M62 74h36v18H62z" fill="#fff1dc" /><path d="m62 74 18 11 18-11" fill="none" stroke="#161616" strokeWidth="3" /></svg>,
};

export const PLUS = <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 12v40M12 32h40" stroke="currentColor" strokeWidth="7" strokeLinecap="round" /></svg>, LIST = <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 18h5M12 32h5M12 46h5M26 18h26M26 32h26M26 46h26" stroke="currentColor" strokeWidth="6" strokeLinecap="round" /></svg>;
const I = (c) => <svg viewBox="0 0 64 64" aria-hidden="true">{c}</svg>;
export const ICON = {
  garbage: I(<><path d="M14 20h36l-4 38H18z" fill={S} /><path d="M10 12h44v7H10zM26 6h12v6H26z" fill={K} /><path d="M24 27h4l1 24h-4zM36 27h4l-1 24h-4z" fill={K} /></>),
  road: I(<><path d="M22 6h20l16 52H6z" fill={K} /><path d="M30.5 10h3l.5 8h-4zM29.5 24h5l.5 9h-6z" fill={W} /><path d="M20 46c3-7 21-8 25-1 2 6-6 9-13 9s-14-2-12-8z" fill={S} /><path d="M25 46c3-4 13-4 16 0 0 3-5 4-9 4s-8-1-7-4z" fill={B} /></>),
  water: I(<><path d="M8 20h28c9 0 14 5 14 13v5H38v-4c0-2-1-3-4-3H8z" fill={K} /><path d="M22 10h4v10h-4zM12 6h24v6H12zM4 16h6v19H4z" fill={K} /><path d="M44 42c4 6 7 9 7 12a7 7 0 0 1-14 0c0-3 3-6 7-12z" fill={S} /></>),
  drain: I(<><circle cx="32" cy="32" r="27" fill={K} /><circle cx="32" cy="32" r="21" fill={S} /><path d="M20 20h24v4H20zM16 28h32v4H16zM16 36h32v4H16zM20 44h24v4H20z" fill={K} /></>),
  power: I(<path d="M38 3 10 37h17l-5 24 32-37H35z" fill={S} stroke={K} strokeWidth="4" strokeLinejoin="round" />),
  ration: I(<><path d="M14 20h36l5 34c0 3-2 5-5 5H14c-3 0-5-2-5-5z" fill={S} /><path d="M18 8c5 5 9-2 14 2 5-4 9 3 14-2l3 12H15z" fill={K} /><path d="M32 30v22M32 38l-7-6M32 38l7-6M32 46l-7-6M32 46l7-6" stroke={W} strokeWidth="4" strokeLinecap="round" fill="none" /></>),
  hawker: I(<><path d="M8 8h48v8H8z" fill={K} /><path d="M8 16h12v6a6 6 0 0 1-12 0zM32 16h12v6a6 6 0 0 1-12 0z" fill={S} /><path d="M20 16h12v6a6 6 0 0 1-12 0zM44 16h12v6a6 6 0 0 1-12 0z" fill={W} /><path d="M12 26h4v14h-4zM48 26h4v14h-4zM8 38h48v12H8z" fill={K} /><circle cx="24" cy="34" r="5" fill={S} /><circle cx="34" cy="34" r="5" fill={B} /><circle cx="18" cy="54" r="6" fill={S} stroke={K} strokeWidth="3" /><circle cx="46" cy="54" r="6" fill={S} stroke={K} strokeWidth="3" /></>),
  tree: I(<><path d="M28 34h8v26h-8z" fill={B} /><circle cx="32" cy="18" r="13" fill={S} /><circle cx="20" cy="30" r="12" fill={S} /><circle cx="44" cy="30" r="12" fill={S} /><path d="M32 46V22M32 36l-9-8M32 32l9-8" stroke={W} strokeWidth="4" strokeLinecap="round" fill="none" /></>),
  toilet: I(<><path d="M31 6h3v52h-3z" fill={K} /><circle cx="17" cy="13" r="6" fill={S} /><path d="M9 22h16v18h-3v18h-4V42h-2v16h-4V40H9z" fill={S} /><circle cx="48" cy="13" r="6" fill={K} /><path d="M43 22h10l6 22h-6v14h-4V44h-2v14h-4V44h-6z" fill={K} /></>),
  library: I(<><path d="M8 12h12v40H8z" fill={S} /><path d="M22 6h11v46H22z" fill={K} /><path d="m36 14 11-3 10 39-11 3z" fill={S} /><path d="M8 19h12v4H8zM8 41h12v4H8zM22 14h11v4H22z" fill={W} /><path d="M4 52h56v6H4z" fill={K} /></>),
  noise: I(<><path d="M8 25h11l17-14v42L19 39H8z" fill={K} /><path d="M43 24c4 5 4 11 0 16M49 16c9 9 9 23 0 32" stroke={S} strokeWidth="5" strokeLinecap="round" fill="none" /></>),
  bus: I(<><path d="M8 8h48v44H8z" fill={S} /><path d="M13 20h17v15H13zM34 20h17v15H34zM16 11h32v6H16z" fill={K} /><path d="M13 41h7v5h-7zM44 41h7v5h-7z" fill={W} /><path d="M12 52h10v7H12zM42 52h10v7H42z" fill={K} /></>),
};
