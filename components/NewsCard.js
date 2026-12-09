import Link from 'next/link';
import { formatDate, href } from '@/lib/site';
import { topicLabel } from '@/lib/topics';
import { t } from '@/lib/i18n';

export function Meta({ item, lang }) {
  return (
    <p className="meta">
      {item.indian && <span className="tag tag-in">{t(lang).indiaTag}</span>}
      {item.topics?.slice(0, 2).map((x) => <span key={x} className="tag">{topicLabel(x, lang)}</span>)}
      <span>{item.source.name}</span>
      <span aria-hidden="true">·</span>
      <time dateTime={item.sourcePublishedAt}>{formatDate(item.sourcePublishedAt, lang)}</time>
    </p>
  );
}

export default function NewsCard({ item, lang, lead = false }) {
  return (
    <article className={lead ? 'card card-lead' : 'card'}>
      <Meta item={item} lang={lang} />
      <h3><Link href={href(lang, `/news/${item.slug}`)}>{item.title}</Link></h3>
      <p className="card-summary">{item.summary}</p>
      {lead && <p className="card-why"><strong>{t(lang).whyItMatters}:</strong> {item.why}</p>}
    </article>
  );
}
