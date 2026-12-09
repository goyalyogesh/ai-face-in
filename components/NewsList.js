import Link from 'next/link';
import NewsFilters from '@/components/NewsFilters';
import { href } from '@/lib/site';
import { t } from '@/lib/i18n';

export default function NewsList({ lang, title, intro, items, current }) {
  const s = t(lang);
  return (
    <section className="wrap section">
      <h1 className="page-title">{title}</h1>
      {intro && <p className="page-intro">{intro}</p>}
      <p className="tabs">
        <Link href={href(lang, '/news')} aria-current={current === 'all' ? 'page' : undefined}>{s.tabAll}</Link>
        <Link href={href(lang, '/india')} aria-current={current === 'india' ? 'page' : undefined}>{s.tabIndia}</Link>
      </p>
      {items.length ? <NewsFilters items={items} lang={lang} showIndia={current !== 'india'} /> : <p>{s.noStories}</p>}
    </section>
  );
}
