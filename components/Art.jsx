'use client';
import { useState } from 'react';

const WORDS = [['BAKERY', 'बेकरी'], ['MEDICAL', 'औषधालय'], ['SWEETS', 'मिठाई'], ['TAILOR', 'शिंपी'], ['GROCERY', 'किराणा']];

/** टॅप केल्यावर इंग्रजी पाटी मराठीत बदलते. key बदलला की animation पुन्हा चालतं. */
export function Shop() {
  const [i, setI] = useState(0);
  const [en, mr] = WORDS[i % WORDS.length];
  return <div className="shop">
    <svg viewBox="0 0 520 430" aria-hidden="true">
      <path d="M12 404h496v10H12z" fill="#7d0d0d" />
      <path d="M40 22h440v382H40z" fill="#ffd23f" /><path d="M444 22h36v382h-36z" fill="#eab91f" /><path d="M28 12h464v16H28z" fill="#161616" />
      <path d="M72 226h216v132H72z" fill="#161616" /><path d="M82 236h196v112H82z" fill="#fff6d8" />
      <path d="M82 296h196v6H82z" fill="#161616" />
      <path d="M96 296v-16a15 15 0 0 1 30 0v16zM134 296v-24a15 15 0 0 1 30 0v24zM172 296v-12a15 15 0 0 1 30 0v12z" fill="#d98a3a" /><path d="M214 268h46v28h-46z" fill="#c21a1a" /><path d="M233 268h8v28h-8z" fill="#fff" />
      <path d="M98 348v-18h48v18zM156 348v-26h30v26z" fill="#1f5a49" /><circle cx="214" cy="335" r="13" fill="#d98a3a" /><circle cx="244" cy="335" r="13" fill="#d98a3a" />
      <path d="M322 226h112v178H322z" fill="#1f5a49" /><path d="M336 240h84v80h-84z" fill="#d6ece4" /><path d="M336 240h84l-84 80z" fill="#fff" opacity=".6" /><circle cx="418" cy="342" r="6" fill="#ffd23f" />
      <path d="M52 358h236v46H52z" fill="#eab91f" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => <path key={n} d={`M${28 + n * 58} 158h58v44a29 24 0 0 1-58 0z`} fill={n % 2 ? '#fff' : '#161616'} />)}
      <path d="M28 158h464v10H28z" fill="#000" opacity=".25" />
    </svg>
    <button className="sign" key={i} onClick={() => setI(i + 1)} aria-label={`पाटी: ${mr}. पुढची पाटी बघा`}><span className="flip"><span className="en" lang="en">{en}</span><span className="mr">{mr}</span></span></button>
    <p className="hint" aria-hidden="true">पाटीवर टॅप करा</p>
  </div>;
}

export const TILE = {
  office: <svg viewBox="0 0 160 110" preserveAspectRatio="xMinYMid" aria-hidden="true"><path d="M8 100h144v10H8z" fill="#161616" /><path d="M24 44h112v56H24z" fill="#fff" /><path d="M14 44 80 8l66 36z" fill="#c21a1a" /><path d="M36 54h12v46H36zM60 54h12v46H60zM88 54h12v46H88zM112 54h12v46h-12z" fill="#161616" /><circle cx="80" cy="31" r="6" fill="#ffd23f" /></svg>,
  shop: <svg viewBox="0 0 160 110" preserveAspectRatio="xMinYMid" aria-hidden="true"><path d="M8 100h144v10H8z" fill="#7d0d0d" /><path d="M24 40h112v60H24z" fill="#ffd23f" /><path d="M34 66h50v26H34z" fill="#fff" /><path d="M96 66h28v34H96z" fill="#161616" /><path d="M34 6h92v20H34z" fill="#fff" /><path d="M46 13h68v6H46z" fill="#161616" />{[0, 1, 2, 3, 4, 5].map((n) => <path key={n} d={`M${17 + n * 21} 32h21v16a10.5 9 0 0 1-21 0z`} fill={n % 2 ? '#fff' : '#161616'} />)}</svg>,
  school: <svg viewBox="0 0 160 110" preserveAspectRatio="xMinYMid" aria-hidden="true"><path d="M10 6h140v86H10z" fill="#d98a3a" /><path d="M18 14h124v70H18z" fill="#143d31" /><text x="80" y="63" textAnchor="middle" fontFamily="Khand" fontWeight="700" fontSize="44" fill="#fff">अ आ इ</text><path d="M30 92h100v7H30z" fill="#a9651f" /><path d="M104 87h20v5h-20z" fill="#fff" /></svg>,
};
