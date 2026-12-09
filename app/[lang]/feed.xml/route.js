// RSS feed of the latest stories: /feed.xml (Hindi) and /en/feed.xml (English).
import { listNews } from '@/lib/news';
import { SITE, NAME, LANGS, href } from '@/lib/site';
import { t } from '@/lib/i18n';

export const revalidate = 600;
// Pages are not pre-built: each is rendered on its first visit and then cached. The hosting database refuses
// connections while a build runs, so pre-building would cache pages without stories. Unknown languages get a 404.
export const generateStaticParams = () => [];
const x = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function GET(request, { params }) {
  const { lang } = await params;
  if (!LANGS.includes(lang)) return new Response('Not found', { status: 404 });
  const s = t(lang);
  const items = await listNews({ lang, limit: 30 });
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${x(`${NAME}: ${s.tagline}`)}</title>
<link>${SITE}${href(lang, '/')}</link>
<description>${x(s.description)}</description>
<language>${lang === 'hi' ? 'hi-in' : 'en-in'}</language>
<atom:link href="${SITE}${href(lang, '/feed.xml')}" rel="self" type="application/rss+xml"/>
${items.map((i) => `<item>
<title>${x(i.title)}</title>
<link>${SITE}${href(lang, `/news/${i.slug}`)}</link>
<guid isPermaLink="true">${SITE}${href(lang, `/news/${i.slug}`)}</guid>
<pubDate>${new Date(i.date).toUTCString()}</pubDate>
<description>${x(`${i.summary} ${s.whyItMatters}: ${i.why}`)}</description>
</item>`).join('\n')}
</channel>
</rss>`;
  return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
