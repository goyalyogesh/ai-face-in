// Google News sitemap: stories from the last 2 days in both languages, as Google News requires. /news-sitemap.xml
import { listNews } from '@/lib/news';
import { SITE, NAME, href } from '@/lib/site';

export const dynamic = 'force-dynamic'; // built on request; WordPress reads are still cached 5 min
const x = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function GET() {
  const cutoff = Date.now() - 2 * 86400e3;
  const urls = [];
  for (const lang of ['hi', 'en']) {
    const items = (await listNews({ lang, limit: 100 })).filter((i) => new Date(i.date).getTime() > cutoff);
    items.forEach((i) => urls.push(`<url><loc>${SITE}${href(lang, `/news/${i.slug}`)}</loc><news:news><news:publication><news:name>${x(NAME)}</news:name><news:language>${lang}</news:language></news:publication><news:publication_date>${new Date(i.date).toISOString()}</news:publication_date><news:title>${x(i.title)}</news:title></news:news></url>`));
  }
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urls.join('\n')}
</urlset>`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
