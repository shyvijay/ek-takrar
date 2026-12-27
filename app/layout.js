import './globals.css';

const site = 'एक तक्रार', title = 'एक तक्रार: खड्डा, कचरा की इंग्रजी पाटी?', description = 'विषय निवडा. योग्य विभाग आणि तक्रार मेल तयार मिळतो. पाठवा तुमच्याच ईमेलवरून, लॉगिनशिवाय. संपूर्ण महाराष्ट्रासाठी.';
export const metadata = { metadataBase: new URL('https://ek-takrar.vercel.app'), title: { default: title, template: `%s · ${site}` }, applicationName: site, description,
  openGraph: { title, description, url: '/', siteName: site, locale: 'mr_IN', type: 'website' }, twitter: { card: 'summary_large_image', title, description }, appleWebApp: { capable: true, title: site, statusBarStyle: 'default' } };
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#c94a06' };
const FONTS = ['khand-devanagari-700', 'mukta-devanagari-400'];
export default function Layout({ children }) { return <html lang="mr"><head>{FONTS.map((f) => <link key={f} rel="preload" href={`/fonts/${f}.woff2`} as="font" type="font/woff2" crossOrigin="anonymous" />)}</head><body>{children}</body></html>; }
