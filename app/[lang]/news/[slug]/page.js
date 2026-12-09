import Link from 'next/link';
import Listen from '@/components/Listen';
import { notFound } from 'next/navigation';
import { Meta } from '@/components/NewsCard';
import ShareBar from '@/components/ShareBar';
import WhatsAppCTA from '@/components/WhatsAppCTA';
import HelplineBox from '@/components/HelplineBox';
import { JsonLd } from '@/components/Article';
import { getNews, listNews } from '@/lib/news';
import { SITE, NAME, LOCALE, clip, pageMeta, href } from '@/lib/site';
import { t } from '@/lib/i18n';

export const revalidate = 3600;

export async function generateMetadata({ params }) {
  const { lang, slug } = await params;
  const item = await getNews(slug, lang);
  if (!item) return {};
  const meta = pageMeta({ lang, title: item.title, description: clip(item.summary), path: `/news/${slug}`, image: lang === 'en' ? `/og/${slug}` : undefined });
  meta.openGraph = { ...meta.openGraph, type: 'article', publishedTime: item.date, section: item.indian ? 'India' : 'AI news', tags: item.topics };
  return meta;
}

export default async function Story({ params }) {
  const { lang, slug } = await params;
  const item = await getNews(slug, lang);
  if (!item) notFound();
  const s = t(lang);
  const more = (await listNews({ lang, limit: 5 })).filter((i) => i.slug !== item.slug).slice(0, 4);
  const url = SITE + href(lang, `/news/${item.slug}`);
  const org = { '@type': 'Organization', name: NAME, url: SITE, logo: { '@type': 'ImageObject', url: `${SITE}/apple-icon` } };
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'NewsArticle', headline: item.title.slice(0, 110), description: item.summary,
      image: [lang === 'en' ? `${SITE}/og/${item.slug}` : `${SITE}/og-hi.png`], datePublished: item.date, dateModified: item.date,
      mainEntityOfPage: url, url, author: org, publisher: org, inLanguage: LOCALE[lang],
      articleSection: item.indian ? 'India' : 'AI news', keywords: item.topics?.join(', '),
      isBasedOn: { '@type': 'NewsArticle', url: item.source.url, publisher: { '@type': 'Organization', name: item.source.name } },
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: s.home, item: SITE + href(lang, '/') },
        { '@type': 'ListItem', position: 2, name: s.newsTitle, item: SITE + href(lang, '/news') },
        { '@type': 'ListItem', position: 3, name: item.title, item: url },
      ],
    },
  ];
  const scam = item.topics?.includes('Scams & safety');
  return (
    <article className="wrap narrow section story">
      <nav className="crumbs" aria-label="Breadcrumb"><Link href={href(lang, '/')}>{s.home}</Link> › <Link href={href(lang, '/news')}>{s.newsTitle}</Link></nav>
      <Meta item={item} lang={lang} />
      <h1>{item.title}</h1>
      <Listen src={item.audio} lang={lang} />
      <p className="lede">{item.summary}</p>
      <div className="why-box">
        <h2>{s.whyItMatters}</h2>
        <p>{item.why}</p>
      </div>
      <p className="source-line">
        {s.readFull} <a href={item.source.url} rel="nofollow noopener" target="_blank">{item.source.name} ↗</a>
      </p>
      {item.correction && <p className="correction">{item.correction}</p>}
      <ShareBar url={url} title={item.title} labels={{ share: s.share, shareWhatsApp: s.shareWhatsApp, copyLink: s.copyLink, copied: s.copied }} />
      {scam && <HelplineBox lang={lang} />}
      <WhatsAppCTA lang={lang} />
      {more.length > 0 && (
        <aside className="more-box">
          <h2 className="section-title">{s.moreNews}</h2>
          <ul>{more.map((m) => <li key={m.slug}><Link href={href(lang, `/news/${m.slug}`)}>{m.title}</Link></li>)}</ul>
        </aside>
      )}
      <JsonLd data={ld} />
    </article>
  );
}
