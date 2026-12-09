import NewsList from '@/components/NewsList';
import { listNews } from '@/lib/news';
import { pageMeta } from '@/lib/site';
import { t } from '@/lib/i18n';

export const revalidate = 300;

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const s = t(lang);
  return pageMeta({ lang, title: s.seo.news, description: s.seo.newsDesc, path: '/news' });
}

export default async function News({ params }) {
  const { lang } = await params;
  const s = t(lang);
  return <NewsList lang={lang} current="all" title={s.newsTitle} intro={s.newsIntro} items={await listNews({ lang, limit: 100 })} />;
}
