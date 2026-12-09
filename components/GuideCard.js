import Link from 'next/link';
import { href } from '@/lib/site';
import { t } from '@/lib/i18n';

// Clickable card for a Learn or Scam shield guide.
export default function GuideCard({ g, lang, section }) {
  const s = t(lang);
  return (
    <article className="tile tile-link">
      <p className="meta">
        <span className="tag">{s.level[g.meta.level] || s.level.Beginner}</span>
        {g.meta.audience && <span>{g.meta.audience}</span>}
        {g.meta.minutes && <><span aria-hidden="true">·</span><span>{s.minRead(g.meta.minutes)}</span></>}
      </p>
      <h2><Link href={href(lang, `/${section}/${g.slug}`)}>{g.title}</Link></h2>
      <p>{g.excerpt}</p>
      <p className="tile-more" aria-hidden="true">{s.readGuide} <span>→</span></p>
    </article>
  );
}
