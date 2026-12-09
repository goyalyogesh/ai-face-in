// Site-wide settings for aiface.in. Text shown to readers lives in lib/i18n.js.
//
// Languages: Hindi is the main language and lives at the root (/news/...); English lives under /en
// (/en/news/...). Pages are built once under app/[lang]; next.config.mjs maps root URLs to /hi.
export const SITE = 'https://aiface.in';
export const NAME = 'AI Face';
export const LANGS = ['hi', 'en'];
export const DEFAULT_LANG = 'hi';
export const LOCALE = { hi: 'hi-IN', en: 'en-IN' };

// Google Analytics 4 measurement ID, e.g. 'G-ABC123XYZ'. Empty = analytics off.
export const GA_ID = 'G-JBPPW5NYY9';
// Google Search Console HTML-tag verification code. Empty = no tag (a DNS TXT record also works).
export const GOOGLE_VERIFICATION = '';
// Public contact email for corrections and privacy requests (shown on About, Privacy). Empty = hidden.
export const CONTACT_EMAIL = 'hello@tracheainc.com';
// WhatsApp Channel link (https://whatsapp.com/channel/...). Empty = the "Follow on WhatsApp" buttons are hidden.
export const WHATSAPP_CHANNEL = process.env.NEXT_PUBLIC_WHATSAPP_CHANNEL || '';
// IndexNow key (public by design; the same value is in public/<key>.txt). Tells Bing and others about new pages.
export const INDEXNOW_KEY = '5da87e1573cfe03235a3f0a8ebc6d199';

export const isLang = (l) => LANGS.includes(l);

// Address of a page in a language: href('hi', '/news') = '/news', href('en', '/news') = '/en/news'.
export function href(lang, path = '/') {
  if (lang === DEFAULT_LANG) return path;
  return path === '/' ? `/${lang}` : `/${lang}${path}`;
}

// Same page in the other language, from a browser path (used by the language switch).
export function switchPath(pathname, to) {
  const bare = pathname.replace(/^\/en(?=\/|$)/, '') || '/';
  return href(to, bare);
}

// Dates in Indian time. Hindi month names with ordinary digits: "8 दिसंबर 2026".
export function formatDate(iso, lang = DEFAULT_LANG) {
  return new Date(iso).toLocaleDateString(LOCALE[lang], { dateStyle: 'medium', timeZone: 'Asia/Kolkata' });
}

// Cuts text to a length at a word boundary, for meta descriptions.
export function clip(text, max = 155) {
  if (!text || text.length <= max) return text || '';
  return text.slice(0, text.lastIndexOf(' ', max - 1)).replace(/[,;:.।\s]+$/, '') + '…';
}

// Page metadata: title, description, canonical, hreflang links to the other language, Open Graph, X.
// `both: false` for pages that exist in one language only.
export function pageMeta({ lang, title, description, path, both = true, image, ...extra }) {
  const url = href(lang, path);
  const languages = both
    ? { 'hi-IN': href('hi', path), 'en-IN': href('en', path), 'x-default': href('hi', path) }
    : undefined;
  const ogImage = image || `/og-${lang}.png`;
  return {
    title, description,
    alternates: { canonical: url, ...(languages && { languages }), ...(extra.alternates || {}) },
    openGraph: {
      title: `${title} | ${NAME}`, description, url, locale: lang === 'hi' ? 'hi_IN' : 'en_IN',
      images: [{ url: ogImage, width: 1200, height: 630 }], ...(extra.openGraph || {}),
    },
    twitter: { card: 'summary_large_image', title: `${title} | ${NAME}`, description, images: [ogImage] },
  };
}
