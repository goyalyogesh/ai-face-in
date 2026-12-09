import GuideCard from '@/components/GuideCard';
import HelplineBox from '@/components/HelplineBox';
import NewsCard from '@/components/NewsCard';
import { listContent } from '@/lib/content';
import { listNews } from '@/lib/news';
import { pageMeta } from '@/lib/site';
import { t } from '@/lib/i18n';

export const revalidate = 300;

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const s = t(lang);
  return pageMeta({ lang, title: s.seo.scams, description: s.seo.scamsDesc, path: '/scams' });
}

export default async function Scams({ params }) {
  const { lang } = await params;
  const s = t(lang);
  const [guides, news] = await Promise.all([listContent('scams', lang), listNews({ lang, limit: 100 })]);
  const scamNews = news.filter((i) => i.topics?.includes('Scams & safety')).slice(0, 6);
  return (
    <section className="wrap section">
      <h1 className="page-title">{s.scamsTitle}</h1>
      <p className="page-intro">{s.scamsIntro}</p>
      <HelplineBox lang={lang} />
      <h2 className="section-title">{s.scamGuides}</h2>
      {guides.length
        ? <div className="grid-cards">{guides.map((g) => <GuideCard key={g.slug} g={g} lang={lang} section="scams" />)}</div>
        : <p>{s.noGuides}</p>}
      {scamNews.length > 0 && (
        <>
          <h2 className="section-title">{s.scamNews}</h2>
          <div className="list">{scamNews.map((i) => <NewsCard key={i.slug} item={i} lang={lang} />)}</div>
        </>
      )}
    </section>
  );
}
