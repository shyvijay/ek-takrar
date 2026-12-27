import '@fontsource/khand/600.css';
import '@fontsource/khand/700.css';
import '@fontsource/mukta/400.css';
import '@fontsource/mukta/600.css';
import '@fontsource/mukta/800.css';
import './globals.css';

export const metadata = { title: 'एक तक्रार', description: 'मराठी दिसत नाही? एक तक्रार करा. मुंबईसाठी तयार तक्रार मेल आणि पाठपुरावा.' };
export const viewport = { width: 'device-width', initialScale: 1 };
export default function Layout({ children }) { return <html lang="mr"><body>{children}</body></html>; }
