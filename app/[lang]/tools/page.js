import Link from 'next/link';
import { listContent } from '@/lib/content';
import { CATEGORIES, CATEGORY_LABEL } from '@/lib/tools';
import { pageMeta, href } from '@/lib/site';
import { t } from '@/lib/i18n';

export const revalidate = 300;

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const m = t(lang).tools;
  return pageMeta({ lang, title: m.seo, description: m.seoDesc, path: '/tools' });
}

const anchor = (c) => c.replace(/\W+/g, '-').toLowerCase();

export default async function Tools({ params }) {
  const { lang } = await params;
  const m = t(lang).tools;
  const tools = (await listContent('tools', lang)).sort((a, b) => a.title.localeCompare(b.title));
  const groups = CATEGORIES.map((c) => [c, tools.filter((x) => x.meta.category === c)]).filter(([, l]) => l.length);
  return (
    <section className="wrap section">
      <h1 className="page-title">{m.title}</h1>
      <p className="page-intro">{m.intro}</p>
      {groups.length > 1 && <p className="tabs tabs-wrap">{groups.map(([c]) => <a key={c} href={`#${anchor(c)}`}>{CATEGORY_LABEL[lang][c]}</a>)}</p>}
      {groups.length ? groups.map(([c, list]) => (
        <div key={c} id={anchor(c)} className="tool-group">
          <h2 className="section-title">{CATEGORY_LABEL[lang][c]}</h2>
          <div className="grid-cards">
            {list.map((x) => (
              <article key={x.slug} className="tile tile-link">
                <p className="meta">{x.meta.indian && <span className="tag tag-in">{m.indian}</span>}<span className="tag">{x.meta.free ? m.free : m.paid}</span></p>
                <h3><Link href={href(lang, `/tools/${x.slug}`)}>{x.title}</Link></h3>
                <p>{x.excerpt}</p>
                <p className="tile-more" aria-hidden="true">{m.more} <span>→</span></p>
              </article>
            ))}
          </div>
        </div>
      )) : <p>{m.empty}</p>}
      <p className="disclosure">{m.disclosure}</p>
    </section>
  );
}
