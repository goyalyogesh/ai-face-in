import { NAME } from '@/lib/site';

export default function manifest() {
  return {
    name: `${NAME}: AI, आपकी भाषा में`, short_name: NAME, start_url: '/', display: 'browser', lang: 'hi-IN',
    background_color: '#fbfaf7', theme_color: '#14161f',
    icons: [{ src: '/icon.svg', type: 'image/svg+xml', sizes: 'any' }, { src: '/apple-icon', type: 'image/png', sizes: '180x180' }],
  };
}
