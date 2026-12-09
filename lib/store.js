// Where news stories are kept.
// - WordPress (production): set WP_URL, e.g. https://aiface.in/cms. Writing also needs WP_USER and WP_APP_PASSWORD.
// - Local JSON files in data/ (development and preview): used when WP_URL is not set.
//
// Every story exists in two languages. In WordPress each language is its own post, so either can be
// edited in the normal editor: the Hindi post has the base slug ("abc-1a2b3c"), the English post
// the same slug plus "-en". Categories: "News (Hindi)" / "News (English)", plus "India (Hindi)" /
// "India (English)" for Indian stories.
//
// Story shape returned to pages (one language):
//   { slug, lang, title, summary, why, correction, topics[], indian, importance,
//     source: { name, url }, sourcePublishedAt, date }
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { normalizeTopics } from './topics.js';

export function normalizeUrl(u) {
  try {
    const url = new URL(u);
    [...url.searchParams.keys()].filter((k) => k.startsWith('utm_')).forEach((k) => url.searchParams.delete(k));
    url.hash = '';
    return url.toString().replace(/\/$/, '');
  } catch { return u; }
}
export const urlHash = (u) => crypto.createHash('sha1').update(normalizeUrl(u)).digest('hex').slice(0, 12);

// Latin-letter slug from the English headline, so addresses stay readable in every language.
export function makeSlug(title, url) {
  const base = title.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_-]+/g, '-').slice(0, 70).replace(/-$/, '');
  return `${base || 'story'}-${urlHash(url).slice(0, 6)}`;
}

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const unesc = (s) => String(s).replace(/<[^>]*>/g, '')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim();

// Structured fields travel with each post as JSON in a hidden <div class="aiface-meta" data-json="...">.
export const META_RE = /<div class="aiface-meta" data-json="([^"]*)"[^>]*>\s*<\/div>/;
const decodeAttr = (s) => s.replace(/&quot;/g, '"').replace(/&#039;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
export function readMeta(html) {
  const m = html.match(META_RE);
  try { return m ? JSON.parse(decodeAttr(m[1])) : {}; } catch { return {}; }
}
export const withMeta = (html, meta) => `${html}\n<div class="aiface-meta" data-json="${esc(JSON.stringify(meta))}"></div>`;

// WordPress post slug for a language version.
export const postSlug = (slug, lang) => (lang === 'en' ? `${slug}-en` : slug);
export const baseSlug = (slug) => slug.replace(/-en$/, '');
const LANG_NAME = { hi: 'Hindi', en: 'English' };
// Category for a section in a language, e.g. cat('News', 'hi') -> name "News (Hindi)", slug "news-hi".
export const cat = (section, lang) => ({ name: `${section} (${LANG_NAME[lang]})`, slug: `${section.toLowerCase()}-${lang}` });

/* ---------------- WordPress helpers ---------------- */

export const WP = () => process.env.WP_URL?.replace(/\/$/, '');
export const auth = () => 'Basic ' + Buffer.from(`${process.env.WP_USER}:${process.env.WP_APP_PASSWORD}`).toString('base64');

// Read errors on public pages. While the site is running, re-throw: Next.js then keeps serving the
// last good cached page and retries later, instead of caching an empty list or a 404 because
// WordPress had a brief outage. During `next build` fall back, so a WordPress blip cannot fail a deploy.
export function readFailed(label, e, fallback) {
  console.error(`${label} failed:`, e.message);
  if (process.env.NEXT_PHASE === 'phase-production-build') return fallback;
  throw e;
}

// The shared hosting database briefly refuses connections ("Error establishing a database connection")
// when many requests arrive together. Reads are retried on any 5xx; writes only on that error, which
// happens before WordPress saves anything, so a retried write cannot create a duplicate.
const DB_DOWN = 'establishing a database connection';
export async function wp(pathname, { method = 'GET', body, authed = false, revalidate = 300 } = {}) {
  let res, text = '';
  for (let i = 0; i < 4; i++) {
    if (i) await new Promise((r) => setTimeout(r, 600 * 2 ** i + Math.random() * 400));
    res = await fetch(`${WP()}/wp-json/wp/v2/${pathname}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...(authed || method !== 'GET' ? { Authorization: auth() } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      ...(method === 'GET' && !authed ? { next: { revalidate } } : { cache: 'no-store' }),
    });
    if (res.status < 500) break;
    text = await res.text();
    if (method !== 'GET' && !text.includes(DB_DOWN)) break;
  }
  if (!res.ok) {
    if (!text && !res.bodyUsed) text = await res.text();
    const err = new Error(`WordPress ${method} ${pathname}: HTTP ${res.status} ${text.slice(0, 200)}`);
    try { err.data = JSON.parse(text); } catch {}
    throw err;
  }
  return res.json();
}

// Category or tag id by { name, slug }; creates it when `create` is true. Returns null if missing.
const termCache = {};
export async function termId(taxonomy, { name, slug }, create = false) {
  const key = `${taxonomy}:${slug}`;
  if (termCache[key]) return termCache[key];
  let found = await wp(`${taxonomy}?slug=${encodeURIComponent(slug)}`, { revalidate: 3600 });
  // A cached "not found" may predate the term's creation, so check again uncached before giving up.
  if (!found[0]) found = await wp(`${taxonomy}?slug=${encodeURIComponent(slug)}`, { authed: true });
  if (found[0]) return (termCache[key] = found[0].id);
  if (!create) return null;
  try {
    return (termCache[key] = (await wp(taxonomy, { method: 'POST', body: { name, slug } })).id);
  } catch (e) {
    // Another run created it at the same moment: use that one.
    if (e.data?.code === 'term_exists' && e.data.data?.term_id) return (termCache[key] = e.data.data.term_id);
    throw e;
  }
}

// A private WordPress page holding JSON (processed-URL list, usage log).
export async function jsonPage(slug) {
  const pages = await wp(`pages?slug=${slug}&status=private&context=edit`, { authed: true });
  const page = pages[0] || null;
  let value = null;
  try { value = JSON.parse(page?.content?.raw || 'null'); } catch {}
  return { page, value };
}
export async function saveJsonPage(slug, title, page, value) {
  const content = JSON.stringify(value);
  if (page) await wp(`pages/${page.id}`, { method: 'POST', body: { content } });
  else await wp('pages', { method: 'POST', body: { title, slug, status: 'private', content } });
}

/* ---------------- News: HTML of one language version ---------------- */

const WHY = { hi: 'आपके लिए क्यों ज़रूरी', en: 'Why it matters' };

function newsHtml(lang, v, item) {
  const body = `<p class="summary">${esc(v.summary)}</p>
<h2>${WHY[lang]}</h2>
<p class="why">${esc(v.why)}</p>
<p class="source">${lang === 'hi' ? 'स्रोत' : 'Source'}: <a href="${esc(item.source.url)}" rel="nofollow noopener" target="_blank">${esc(item.source.name)}</a></p>`;
  return withMeta(body, { topics: item.topics, indian: item.indian, importance: item.importance, source: item.source, sourcePublishedAt: item.sourcePublishedAt });
}

function fromPost(p, lang) {
  const html = p.content?.rendered || '';
  const pick = (cls) => unesc(html.match(new RegExp(`<p class="${cls}"[^>]*>([\\s\\S]*?)</p>`))?.[1] || '');
  const m = readMeta(html);
  return {
    slug: baseSlug(p.slug),
    lang,
    title: unesc(p.title.rendered),
    summary: pick('summary'),
    why: pick('why'),
    // Optional: add <p class="correction">सुधार, 8 दिसंबर 2026: …</p> to the post in WordPress.
    correction: pick('correction'),
    topics: normalizeTopics(m.topics),
    indian: !!m.indian,
    importance: m.importance || 3,
    source: m.source || { name: '', url: '' },
    audio: m.audio || '',
    sourcePublishedAt: m.sourcePublishedAt || p.date_gmt + 'Z',
    date: p.date_gmt + 'Z',
  };
}

/* ---------------- Local JSON store (development) ---------------- */

const DATA = path.join(process.cwd(), 'data');
async function readJson(file, fallback) {
  try { return JSON.parse(await fs.readFile(path.join(DATA, file), 'utf8')); } catch { return fallback; }
}
async function writeJson(file, value) {
  await fs.mkdir(DATA, { recursive: true });
  await fs.writeFile(path.join(DATA, file), JSON.stringify(value, null, 2));
}
// Local items hold both languages: { slug, hi: {title, summary, why}, en: {...}, topics, ... }.
const oneLang = (i, lang) => ({ ...i, ...i[lang], lang, hi: undefined, en: undefined });

const local = {
  async list({ lang = 'hi', limit = 30, indian = false } = {}) {
    const all = await readJson('news.json', []);
    return all.filter((i) => !indian || i.indian).sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit).map((i) => oneLang(i, lang));
  },
  async get(slug, lang = 'hi') {
    const i = (await readJson('news.json', [])).find((x) => x.slug === slug);
    return i ? oneLang(i, lang) : null;
  },
  async seen() { return new Set(await readJson('seen.json', [])); },
  async markSeen(hashes) {
    const prev = await readJson('seen.json', []);
    await writeJson('seen.json', [...new Set([...hashes, ...prev])].slice(0, 5000));
  },
  async add(item) {
    const all = await readJson('news.json', []);
    all.unshift(item);
    await writeJson('news.json', all.slice(0, 1000));
  },
};

/* ---------------- WordPress store ---------------- */

const SEEN_SLUG = 'aifacein-seen-urls';

const wordpress = {
  async list({ lang = 'hi', limit = 30, indian = false } = {}) {
    const id = await termId('categories', cat(indian ? 'India' : 'News', lang));
    if (!id) return [];
    const posts = await wp(`posts?per_page=${Math.min(limit, 100)}&categories=${id}`);
    return posts.map((p) => fromPost(p, lang));
  },
  async get(slug, lang = 'hi') {
    const posts = await wp(`posts?slug=${encodeURIComponent(postSlug(slug, lang))}`);
    return posts[0] ? fromPost(posts[0], lang) : null;
  },
  async seen() { return new Set((await jsonPage(SEEN_SLUG)).value || []); },
  async markSeen(hashes) {
    const { page, value } = await jsonPage(SEEN_SLUG);
    await saveJsonPage(SEEN_SLUG, 'AI Face India: processed story URLs (do not edit)', page, [...new Set([...hashes, ...(value || [])])].slice(0, 5000));
  },
  // Publishes both language versions. English first, so a failure never leaves a Hindi page without its pair.
  async add(item) {
    for (const lang of ['en', 'hi']) {
      const v = item[lang];
      const categories = [await termId('categories', cat('News', lang), true)];
      if (item.indian) categories.push(await termId('categories', cat('India', lang), true));
      await wp('posts', {
        method: 'POST',
        body: { title: v.title, slug: postSlug(item.slug, lang), status: 'publish', excerpt: v.summary, content: newsHtml(lang, v, item), categories },
      });
    }
  },
};

export const store = () => (WP() ? wordpress : local);
