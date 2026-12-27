import './globals.css';

const title = 'एक तक्रार', description = 'खड्डा, कचरा, वीज, पाणी की इंग्रजी पाटी? विषय निवडा, विभाग आणि तक्रार मेल तयार. संपूर्ण महाराष्ट्रासाठी.';
export const metadata = { metadataBase: new URL('https://ek-takrar.vercel.app'), title, description, openGraph: { title, description, url: '/', siteName: title, locale: 'mr_IN', type: 'website' }, twitter: { card: 'summary_large_image' }, appleWebApp: { capable: true, title, statusBarStyle: 'default' } };
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#c94a06' };
const FONTS = ['khand-devanagari-700', 'mukta-devanagari-400'];
export default function Layout({ children }) { return <html lang="mr"><head>{FONTS.map((f) => <link key={f} rel="preload" href={`/fonts/${f}.woff2`} as="font" type="font/woff2" crossOrigin="anonymous" />)}</head><body>{children}</body></html>; }
