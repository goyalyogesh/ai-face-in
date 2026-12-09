import NewsList from '@/components/NewsList';
import { listNews } from '@/lib/news';
import { pageMeta } from '@/lib/site';
import { t } from '@/lib/i18n';

export const revalidate = 300;

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const s = t(lang);
  return pageMeta({ lang, title: s.seo.india, description: s.seo.indiaDesc, path: '/india' });
}

export default async function India({ params }) {
  const { lang } = await params;
  const s = t(lang);
  return <NewsList lang={lang} current="india" title={s.indiaTitle} intro={s.indiaIntro} items={await listNews({ lang, limit: 100, indian: true })} />;
}
