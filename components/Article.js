// Shared pieces for detail pages.
import Link from 'next/link';
import { href } from '@/lib/site';
import { t } from '@/lib/i18n';

export function Crumbs({ lang, section, path }) {
  return <nav className="crumbs" aria-label="Breadcrumb"><Link href={href(lang, '/')}>{t(lang).home}</Link> › <Link href={href(lang, path)}>{section}</Link></nav>;
}

export function JsonLd({ data }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

export function breadcrumbLd(site, lang, section, path, title, url) {
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: t(lang).home, item: site + href(lang, '/') },
      { '@type': 'ListItem', position: 2, name: section, item: site + href(lang, path) },
      { '@type': 'ListItem', position: 3, name: title, item: url },
    ],
  };
}

// Post body from WordPress, already sanitized by lib/content.js (cleanHtml).
export function Body({ html }) {
  return <div className="prose body" dangerouslySetInnerHTML={{ __html: html }} />;
}
