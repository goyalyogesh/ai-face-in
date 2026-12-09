import { notFound } from 'next/navigation';
import Listen from '@/components/Listen';
import { getContent } from '@/lib/content';
import { CATEGORY_LABEL } from '@/lib/tools';
import { SITE, clip, pageMeta, formatDate, href } from '@/lib/site';
import { t } from '@/lib/i18n';
import { Crumbs, JsonLd, Body, breadcrumbLd } from '@/components/Article';

export const revalidate = 3600;

export async function generateMetadata({ params }) {
  const { lang, slug } = await params;
  const x = await getContent('tools', slug, lang);
  if (!x) return {};
  return pageMeta({ lang, title: t(lang).tools.detailSeo(x.title), description: clip(x.excerpt), path: `/tools/${slug}` });
}

export default async function Tool({ params }) {
  const { lang, slug } = await params;
  const x = await getContent('tools', slug, lang);
  if (!x) notFound();
  const m = t(lang).tools;
  const url = SITE + href(lang, `/tools/${x.slug}`);
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: x.title, description: x.excerpt,
      applicationCategory: 'UtilitiesApplication', operatingSystem: 'Web, Android, iOS', url: x.meta.website || url,
      ...(x.meta.maker && { publisher: { '@type': 'Organization', name: x.meta.maker.split(',')[0] } }),
    },
    breadcrumbLd(SITE, lang, m.title, '/tools', x.title, url),
  ];
  return (
    <article className="wrap narrow section story">
      <Crumbs lang={lang} section={m.title} path="/tools" />
      <p className="meta">{x.meta.indian && <span className="tag tag-in">{m.indianCompany}</span>}<span className="tag">{CATEGORY_LABEL[lang][x.meta.category] || x.meta.category}</span><span>{x.meta.maker}</span></p>
      <h1>{x.title}</h1>
      <Listen src={x.meta.audio} lang={lang} />
      <div className="facts">
        <div><span>{m.price}</span><strong>{x.meta.pricing}</strong></div>
        <div><span>{m.freeOption}</span><strong>{x.meta.free ? m.yes : m.no}</strong></div>
        <div><span>{m.checked}</span><strong>{x.meta.checked ? formatDate(x.meta.checked, lang) : '—'}</strong></div>
      </div>
      {x.meta.website && <p className="source-line"><a href={x.meta.website} rel="nofollow noopener" target="_blank">{m.website}</a></p>}
      <Body html={x.html} />
      <JsonLd data={ld} />
    </article>
  );
}
