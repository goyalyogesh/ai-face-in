// Reads RSS and Atom feeds into a common shape: { title, url, excerpt, publishedAt, source, indian, general, lang }.
import { XMLParser } from 'fast-xml-parser';
import { lookup } from 'node:dns/promises';
import { isIP, BlockList } from 'node:net';

// Article links come from outside feeds, so only fetch public http(s) addresses on normal ports.
// Addresses are compared as addresses (not text), so other spellings of a private address are caught too.
// Separate lists: Node counts every IPv4 address as inside ::ffff:0:0/96, so one shared list would block everything.
const V4 = new BlockList();
const V6 = new BlockList();
for (const [net, bits] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12],
  ['192.0.0.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['224.0.0.0', 4], ['240.0.0.0', 4]]) V4.addSubnet(net, bits, 'ipv4');
for (const [net, bits] of [['::', 128], ['::1', 128], ['::ffff:0:0', 96], ['64:ff9b::', 96], ['fc00::', 7], ['fe80::', 10], ['ff00::', 8]]) V6.addSubnet(net, bits, 'ipv6');
const blocked = (a) => { const v = isIP(a); return !v || (v === 4 ? V4.check(a, 'ipv4') : V6.check(a, 'ipv6')); };
async function publicUrl(raw) {
  let u;
  try { u = new URL(raw); } catch { return false; }
  if (!['http:', 'https:'].includes(u.protocol) || (u.port && !['80', '443'].includes(u.port))) return false;
  const host = u.hostname.replace(/^\[|\]$/g, '');
  const addrs = isIP(host) ? [host] : (await lookup(host, { all: true }).catch(() => [])).map((a) => a.address);
  return addrs.length > 0 && !addrs.some(blocked);
}
// Follows up to 3 redirects, checking each address before fetching it.
async function safeFetch(url, opts) {
  for (let hop = 0; hop < 4; hop++) {
    if (!(await publicUrl(url))) return null;
    const res = await fetch(url, { ...opts, redirect: 'manual' });
    const loc = res.status >= 300 && res.status < 400 && res.headers.get('location');
    if (!loc) return res;
    url = new URL(loc, url).toString();
  }
  return null;
}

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
    const res = await safeFetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(15000) });
    if (!res?.ok || !/html/.test(res.headers.get('content-type') || '')) return '';
    const html = (await res.text()).replace(/<(script|style|nav|header|footer|aside|form)[\s\S]*?<\/\1>/gi, ' ');
    const paras = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
      .map((m) => stripHtml(m[1]))
      .filter((p) => p.length > 60);
    return paras.join('\n').slice(0, 6000);
  } catch {
    return '';
  }
}
