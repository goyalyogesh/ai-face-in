import GuideCard from '@/components/GuideCard';
import { listContent } from '@/lib/content';
import { pageMeta } from '@/lib/site';
import { t } from '@/lib/i18n';

export const revalidate = 300;

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const s = t(lang);
  return pageMeta({ lang, title: s.seo.learn, description: s.seo.learnDesc, path: '/learn' });
}

export default async function Learn({ params }) {
  const { lang } = await params;
  const s = t(lang);
  const guides = await listContent('learn', lang);
  return (
    <section className="wrap section">
      <h1 className="page-title">{s.learnTitle}</h1>
      <p className="page-intro">{s.learnIntro}</p>
      {guides.length
        ? <div className="grid-cards">{guides.map((g) => <GuideCard key={g.slug} g={g} lang={lang} section="learn" />)}</div>
        : <p>{s.noGuides}</p>}
    </section>
  );
}
