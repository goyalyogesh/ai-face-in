// Sitemap with both languages. Each page lists its Hindi and English addresses (hreflang).
import { SITE, href } from '@/lib/site';
import { listNews } from '@/lib/news';
import { listContent } from '@/lib/content';

export const dynamic = 'force-dynamic'; // built on request (the database is unreliable during builds); WordPress reads are still cached 5 min

const entry = (path, extra = {}) => ({
  url: SITE + href('hi', path),
  alternates: { languages: { 'hi-IN': SITE + href('hi', path), 'en-IN': SITE + href('en', path) } },
  ...extra,
});

export default async function sitemap() {
  const [news, learn, scams, tools] = await Promise.all([listNews({ lang: 'hi', limit: 100 }), listContent('learn', 'hi'), listContent('scams', 'hi'), listContent('tools', 'hi')]);
  const pages = [
    ['/', 'hourly', 1], ['/news', 'hourly', 0.9], ['/india', 'hourly', 0.9], ['/scams', 'weekly', 0.9], ['/learn', 'weekly', 0.8], ['/fact-check', 'monthly', 0.7], ['/tools', 'weekly', 0.8],
    ['/about', 'monthly', 0.4], ['/standards', 'yearly', 0.3], ['/privacy', 'yearly', 0.2],
  ];
  const both = (list) => list.flatMap((e) => [e, { ...e, url: e.alternates.languages['en-IN'] }]);
  return both([
    ...pages.map(([p, changeFrequency, priority]) => entry(p, { changeFrequency, priority })),
    ...news.map((n) => entry(`/news/${n.slug}`, { lastModified: n.date, priority: 0.7 })),
    ...scams.map((g) => entry(`/scams/${g.slug}`, { lastModified: g.modified, priority: 0.8 })),
    ...learn.map((g) => entry(`/learn/${g.slug}`, { lastModified: g.modified, priority: 0.8 })),
    ...tools.map((g) => entry(`/tools/${g.slug}`, { lastModified: g.modified, priority: 0.7 })),
  ]);
}
