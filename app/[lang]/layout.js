import '@fontsource-variable/inter';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/noto-sans-devanagari';
import '@fontsource-variable/noto-serif-devanagari';
import '../globals.css';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SITE, NAME, LANGS, LOCALE, GOOGLE_VERIFICATION, href, isLang } from '@/lib/site';
import { t } from '@/lib/i18n';
import LangSwitch from '@/components/LangSwitch';
import Analytics, { CookieSettings } from '@/components/Analytics';

// Pages are not pre-built: each is rendered on its first visit and then cached. The hosting database refuses
// connections while a build runs, so pre-building would cache pages without stories. Unknown languages get a 404.
export const generateStaticParams = () => [];

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const s = t(lang);
  return {
    metadataBase: new URL(SITE),
    title: { default: `${s.seo.home} | ${NAME}`, template: `%s | ${NAME}` },
    description: s.description,
    applicationName: NAME,
    alternates: {
      canonical: href(lang, '/'),
      languages: { 'hi-IN': '/', 'en-IN': '/en', 'x-default': '/' },
      types: { 'application/rss+xml': [{ url: href(lang, '/feed.xml'), title: `${NAME}: ${s.tagline}` }] },
    },
    openGraph: { siteName: NAME, type: 'website', locale: lang === 'hi' ? 'hi_IN' : 'en_IN', url: href(lang, '/'), title: `${s.seo.home} | ${NAME}`, description: s.description, images: [{ url: `/og-${lang}.png`, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title: `${s.seo.home} | ${NAME}`, description: s.description, images: [`/og-${lang}.png`] },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
    ...(GOOGLE_VERIFICATION && { verification: { google: GOOGLE_VERIFICATION } }),
  };
}

export const viewport = { themeColor: '#14161f' };

export default async function RootLayout({ children, params }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const s = t(lang);
  const nav = [
    ['/news', s.nav.news], ['/india', s.nav.india], ['/scams', s.nav.scams], ['/learn', s.nav.learn], ['/fact-check', s.nav.check], ['/about', s.nav.about],
  ];
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'Organization', '@id': `${SITE}/#org`, name: NAME, url: SITE,
      logo: `${SITE}/apple-icon`, description: t('en').description, areaServed: { '@type': 'Country', name: 'India' },
    },
    {
      '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${SITE}${href(lang, '/')}#website`, name: NAME, url: SITE + href(lang, '/'),
      description: s.description, inLanguage: LOCALE[lang], publisher: { '@id': `${SITE}/#org` },
    },
  ];
  return (
    <html lang={LOCALE[lang]}>
      <body className={`lang-${lang}`}>
        <a className="skip" href="#main">{s.skip}</a>
        <header className="site-header">
          <div className="wrap bar">
            <Link href={href(lang, '/')} className="logo" aria-label={`${NAME} ${s.home}`}>
              <span className="logo-mark" aria-hidden="true">AI</span>
              <span className="logo-text">Face<span className="logo-dot">.in</span></span>
            </Link>
            <nav aria-label="Main">
              {nav.map(([p, label]) => <Link key={p} href={href(lang, p)}>{label}</Link>)}
            </nav>
            <LangSwitch lang={lang} label={s.langSwitch} title={s.langSwitchLabel} />
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="site-footer">
          <div className="wrap foot">
            <div>
              <p className="foot-name">{NAME}</p>
              <p>{s.footerAbout}</p>
            </div>
            <div>
              <p className="foot-links">
                <Link href={href(lang, '/about')}>{s.nav.about}</Link>
                <Link href={href(lang, '/standards')}>{s.standards}</Link>
                <Link href={href(lang, '/privacy')}>{s.privacy}</Link>
                <a href={href(lang, '/feed.xml')}>{s.rss}</a>
                <CookieSettings label={s.cookieChoices} />
              </p>
            </div>
          </div>
        </footer>
        <Analytics lang={lang} text={s.cookieText} accept={s.accept} decline={s.decline} privacyLabel={s.privacy} privacyHref={href(lang, '/privacy')} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      </body>
    </html>
  );
}
