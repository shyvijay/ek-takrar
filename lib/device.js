/** फोन आहे का, आणि Instagram किंवा Facebook च्या आतल्या ब्राउझरमध्ये आहोत का. तिथे Google लॉगिन चालत नाही. */
export function device(ua = '', touch = 0) {
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touch > 1);
  return { ios, phone: ios || /Android/.test(ua), inApp: /Instagram|FBAN|FBAV|FB_IAB|; wv\)/.test(ua) };
}
