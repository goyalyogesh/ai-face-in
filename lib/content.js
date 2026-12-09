// Storage for guides: the Learn section and the Scam shield section ("scams").
// Each guide exists in Hindi and English as two WordPress posts (Hindi slug "x", English slug "x-en")
// in the categories "Learn (Hindi)" / "Learn (English)" or "Scams (Hindi)" / "Scams (English)".
// Takeaways, FAQ and reading time travel in the hidden aiface-meta JSON block at the end of each post.
// Drafts are invisible on the site until both are published in WordPress.
//
// Guide shape: { slug, lang, title, excerpt, html, meta: { audience, level, minutes, takeaways, faq }, date, modified, status }
// Without WP_URL (local development) guides live in data/<type>.json, with both languages per item.
import fs from 'node:fs/promises';
import path from 'node:path';
import sanitizeHtml from 'sanitize-html';
import { WP, wp, termId, cat, postSlug, baseSlug, unesc, readMeta, withMeta, META_RE, readFailed } from './store.js';

export const TYPES = { learn: 'Learn', scams: 'Scams', tools: 'Tools' };

// Safe subset of HTML for rendering post bodies (they can be edited in WordPress).
export function cleanHtml(html) {
  return sanitizeHtml(html, {
    allowedTags: ['h2', 'h3', 'h4', 'p', 'ul', 'ol', 'li', 'strong', 'em', 'b', 'i', 'a', 'blockquote', 'br', 'hr', 'table', 'thead', 'tbody', 'tr', 'th', 'td'],
    allowedAttributes: { a: ['href', 'rel', 'target'], '*': ['class', 'id'] },
    allowedSchemes: ['https', 'http', 'mailto', 'tel'],
    transformTags: { a: (tag, attribs) => ({ tagName: 'a', attribs: /^https?:/.test(attribs.href || '') && !attribs.href.startsWith('https://aiface.in') ? { ...attribs, rel: 'nofollow noopener', target: '_blank' } : attribs }) },
  });
}

function fromPost(p, lang) {
  const raw = p.content?.raw ?? p.content?.rendered ?? '';
  return {
    slug: baseSlug(p.slug),
    lang,
    title: unesc(p.title?.raw ?? p.title?.rendered ?? ''),
    excerpt: unesc(p.excerpt?.raw ?? p.excerpt?.rendered ?? ''),
    html: cleanHtml(raw.replace(META_RE, '')),
    meta: readMeta(raw),
    date: p.date_gmt + 'Z',
    modified: (p.modified_gmt || p.date_gmt) + 'Z',
    status: p.status,
  };
}

/* ---------------- local JSON (development only) ---------------- */
const file = (type) => path.join(process.cwd(), 'data', `${type}.json`);
async function readLocal(type) { try { return JSON.parse(await fs.readFile(file(type), 'utf8')); } catch { return []; } }
const localOne = (i, lang) => ({ slug: i.slug, lang, ...i[lang], meta: { ...i.meta, ...i[lang].meta }, date: i.date, modified: i.modified, status: i.status });

/* ---------------- public API ---------------- */

export async function listContent(type, lang, { limit = 100 } = {}) {
  try {
    if (!WP()) return (await readLocal(type)).filter((i) => i.status === 'publish').slice(0, limit).map((i) => localOne(i, lang));
    const id = await termId('categories', cat(TYPES[type], lang));
    if (!id) return [];
    const posts = await wp(`posts?categories=${id}&per_page=${Math.min(limit, 100)}`);
    return posts.map((p) => fromPost(p, lang));
  } catch (e) {
    return readFailed(`[content] list ${type}/${lang}`, e, []);
  }
}

export async function getContent(type, slug, lang) {
  try {
    if (!WP()) { const i = (await readLocal(type)).find((x) => x.slug === slug && x.status === 'publish'); return i ? localOne(i, lang) : null; }
    const id = await termId('categories', cat(TYPES[type], lang));
    if (!id) return null;
    const posts = await wp(`posts?slug=${encodeURIComponent(postSlug(slug, lang))}&categories=${id}`);
    return posts[0] ? fromPost(posts[0], lang) : null;
  } catch (e) {
    return readFailed(`[content] get ${type}/${slug}/${lang}`, e, null);
  }
}

// Base slugs that already exist in the section, in any status (to avoid duplicates).
export async function existingSlugs(type) {
  if (!WP()) return new Set((await readLocal(type)).map((i) => i.slug));
  const out = new Set();
  for (const lang of ['hi', 'en']) {
    const id = await termId('categories', cat(TYPES[type], lang), true);
    for (let page = 1; page < 10; page++) {
      const posts = await wp(`posts?categories=${id}&per_page=100&page=${page}&status=publish,draft,pending,private&context=edit&_fields=slug`, { authed: true }).catch(() => []);
      posts.forEach((p) => out.add(baseSlug(p.slug)));
      if (posts.length < 100) break;
    }
  }
  return out;
}

// Creates both language versions of a guide. guide: { slug, meta (shared), hi: {title, excerpt, html, meta}, en: {...} }
export async function createGuide(type, guide, status = 'draft') {
  if (!WP()) {
    const all = await readLocal(type);
    const now = new Date().toISOString();
    all.unshift({ ...guide, status, date: now, modified: now });
    await fs.mkdir(path.dirname(file(type)), { recursive: true });
    await fs.writeFile(file(type), JSON.stringify(all, null, 2));
    return;
  }
  for (const lang of ['en', 'hi']) {
    const v = guide[lang];
    const categories = [await termId('categories', cat(TYPES[type], lang), true)];
    await wp('posts', {
      method: 'POST',
      body: { title: v.title, slug: postSlug(guide.slug, lang), status, excerpt: v.excerpt, content: withMeta(v.html, { ...guide.meta, ...v.meta }), categories },
    });
  }
}
