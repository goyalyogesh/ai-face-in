// Share image for an English news story: /og/<slug>. Hindi pages use the static /og-hi.png,
// because the image renderer cannot join Devanagari letters correctly.
import { ImageResponse } from 'next/og';
import { getNews } from '@/lib/news';
import { formatDate } from '@/lib/site';
import { topicLabel } from '@/lib/topics';

export const revalidate = 86400;

export async function GET(request, { params }) {
  const { slug } = await params;
  const item = await getNews(slug, 'en');
  const title = item?.title || 'AI news, explained for India';
  const kicker = item ? (item.indian ? 'India' : topicLabel(item.topics?.[0] || 'AI news', 'en')) : '';
  const footer = item ? `Source: ${item.source.name} · ${formatDate(item.sourcePublishedAt, 'en')}` : 'aiface.in';
  const size = title.length > 90 ? 52 : title.length > 60 ? 60 : 70;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#14161f', color: '#fff', padding: '64px 72px', fontFamily: 'Georgia, serif' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{ display: 'flex', background: '#c8102e', color: '#fff', fontSize: 30, fontWeight: 700, padding: '10px 12px', borderRadius: 12, fontFamily: 'Arial, sans-serif' }}>AI</div>
          <div style={{ display: 'flex', fontSize: 40, fontWeight: 700 }}>Face<span style={{ color: '#ff5a6e' }}>.in</span></div>
          {kicker && <div style={{ display: 'flex', marginLeft: 'auto', fontSize: 24, color: '#ff8a98', fontFamily: 'Arial, sans-serif', textTransform: 'uppercase', letterSpacing: 3 }}>{kicker}</div>}
        </div>
        <div style={{ display: 'flex', fontSize: size, fontWeight: 700, lineHeight: 1.15, maxWidth: 1050 }}>{title}</div>
        <div style={{ display: 'flex', fontSize: 26, color: '#c9ccd8', fontFamily: 'Arial, sans-serif', borderTop: '3px solid #c8102e', paddingTop: 22 }}>{footer}</div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
