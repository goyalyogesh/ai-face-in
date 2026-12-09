// Detail page for a Learn or Scam shield guide.
import { notFound } from 'next/navigation';
import Listen from '@/components/Listen';
import { getContent } from '@/lib/content';
import { SITE, NAME, LOCALE, clip, pageMeta, formatDate, href } from '@/lib/site';
import { t } from '@/lib/i18n';
import { Crumbs, JsonLd, Body, breadcrumbLd } from '@/components/Article';
import ShareBar from '@/components/ShareBar';
import HelplineBox from '@/components/HelplineBox';
import WhatsAppCTA from '@/components/WhatsAppCTA';

const SECTION = { learn: (s) => s.learnTitle, scams: (s) => s.scamsTitle };

export async function guideMetadata(type, { params }) {
  const { lang, slug } = await params;
  const g = await getContent(type, slug, lang);
  if (!g) return {};
  const meta = pageMeta({ lang, title: g.title, description: clip(g.excerpt), path: `/${type}/${slug}` });
  meta.openGraph = { ...meta.openGraph, type: 'article', publishedTime: g.date, modifiedTime: g.modified };
  return meta;
}

export default async function GuidePage({ type, params }) {
  const { lang, slug } = await params;
  const g = await getContent(type, slug, lang);
  if (!g) notFound();
  const s = t(lang);
  const section = SECTION[type](s);
  const url = SITE + href(lang, `/${type}/${g.slug}`);
  const org = { '@type': 'Organization', name: NAME, url: SITE };
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: g.title.slice(0, 110), description: g.excerpt, url, mainEntityOfPage: url, datePublished: g.date, dateModified: g.modified, author: org, publisher: org, inLanguage: LOCALE[lang], image: [`${SITE}/og-${lang}.png`] },
    breadcrumbLd(SITE, lang, section, `/${type}`, g.title, url),
  ];
  if (g.meta.faq?.length) ld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: LOCALE[lang], mainEntity: g.meta.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
  return (
    <article className="wrap narrow section story">
      <Crumbs lang={lang} section={section} path={`/${type}`} />
      <p className="meta">
        <span className="tag">{s.level[g.meta.level] || s.level.Beginner}</span>
        {g.meta.audience && <span>{s.forWho} {g.meta.audience}</span>}
        {g.meta.minutes && <><span aria-hidden="true">·</span><span>{s.minRead(g.meta.minutes)}</span></>}
        <span aria-hidden="true">·</span><span>{s.updated} {formatDate(g.modified, lang)}</span>
      </p>
      <h1>{g.title}</h1>
      <Listen src={g.meta.audio} lang={lang} />
      <p className="lede">{g.excerpt}</p>
      {g.meta.takeaways?.length > 0 && (
        <div className="why-box"><h2>{s.takeaways}</h2><ul>{g.meta.takeaways.map((x) => <li key={x}>{x}</li>)}</ul></div>
      )}
      <Body html={g.html} />
      {type === 'scams' && <HelplineBox lang={lang} />}
      {g.meta.faq?.length > 0 && (
        <section className="faq">
          <h2>{s.faq}</h2>
          {g.meta.faq.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
        </section>
      )}
      <ShareBar url={url} title={g.title} labels={{ share: s.share, shareWhatsApp: s.shareWhatsApp, copyLink: s.copyLink, copied: s.copied }} />
      <WhatsAppCTA lang={lang} />
      <JsonLd data={ld} />
    </article>
  );
}
