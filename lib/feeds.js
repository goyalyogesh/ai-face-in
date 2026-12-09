// Reads RSS and Atom feeds into a common shape: { title, url, excerpt, publishedAt, source, indian, general, lang }.
import { XMLParser } from 'fast-xml-parser';

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '' });
// Kept simple: some outlets reject user agents that contain a URL.
const UA = 'Mozilla/5.0 (compatible; AIFaceIndiaNewsReader/1.0)';

const text = (v) => (v == null ? '' : typeof v === 'object' ? v['#text'] ?? '' : String(v));
const list = (v) => (Array.isArray(v) ? v : v ? [v] : []);

export function stripHtml(html) {
  return text(html)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#8217;|&rsquo;/g, '’')
    .replace(/&#8220;|&#8221;|&quot;/g, '"').replace(/&#\d+;/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

function atomLink(entry) {
  const links = list(entry.link);
  const alt = links.find((l) => !l.rel || l.rel === 'alternate') || links[0];
  return typeof alt === 'string' ? alt : alt?.href || '';
}

export function parseFeed(xml, source) {
  const doc = parser.parse(xml);
  const rss = doc.rss?.channel;
  const raw = rss
    ? list(rss.item).map((i) => ({
        title: text(i.title), url: text(i.link) || text(i.guid),
        excerpt: text(i.description) || text(i['content:encoded']),
        publishedAt: text(i.pubDate) || text(i['dc:date']),
      }))
    : list(doc.feed?.entry).map((e) => ({
        title: text(e.title), url: atomLink(e),
        excerpt: text(e.summary) || text(e.content),
        publishedAt: text(e.published) || text(e.updated),
      }));
  return raw
    .filter((i) => i.title && /^https?:\/\//.test(i.url))
    .map((i) => {
      const d = new Date(i.publishedAt);
      return {
        title: stripHtml(i.title),
        url: i.url.trim(),
        excerpt: stripHtml(i.excerpt).slice(0, 1200),
        publishedAt: isNaN(d) ? new Date().toISOString() : d.toISOString(),
        source: source.name,
        indian: !!source.indian,
        general: !!source.general,
        lang: source.lang || 'en',
      };
    });
}

export async function fetchSource(source) {
  const res = await fetch(source.url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`${source.name}: HTTP ${res.status}`);
  return parseFeed(await res.text(), source);
}

// Fetches every source; one broken feed never stops the others.
export async function fetchAll(sources) {
  const results = await Promise.allSettled(sources.map(fetchSource));
  const items = [];
  const errors = [];
  results.forEach((r, i) => (r.status === 'fulfilled' ? items.push(...r.value) : errors.push(`${sources[i].name}: ${r.reason?.message}`)));
  return { items, errors };
}

// Fetches the story page and returns its paragraph text (up to ~6000 characters), or '' on failure.
// Used only as input for Claude's summary; the text itself is never published.
export async function fetchArticleText(url) {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(15000) });
    if (!res.ok || !/html/.test(res.headers.get('content-type') || '')) return '';
    const html = (await res.text()).replace(/<(script|style|nav|header|footer|aside|form)[\s\S]*?<\/\1>/gi, ' ');
    const paras = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
      .map((m) => stripHtml(m[1]))
      .filter((p) => p.length > 60);
    return paras.join('\n').slice(0, 6000);
  } catch {
    return '';
  }
}
