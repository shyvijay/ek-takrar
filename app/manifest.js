export const dynamic = 'force-static';
export default function manifest() {
  return {
    name: 'एक तक्रार', short_name: 'एक तक्रार', description: 'विषय निवडा, विभाग आणि तक्रार मेल तयार.', lang: 'mr', id: '/', start_url: '/', scope: '/', display: 'standalone', background_color: '#c94a06', theme_color: '#c94a06', categories: ['government', 'utilities'],
    icons: [{ src: '/icons/192.png', sizes: '192x192', type: 'image/png' }, { src: '/icons/512.png', sizes: '512x512', type: 'image/png' }, { src: '/icons/maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
    shortcuts: [{ name: 'माझ्या तक्रारी', url: '/#mine' }],
  };
}
