// Read helpers for pages. See readFailed: errors keep the last good page instead of caching an empty one.
import { store, readFailed } from './store.js';

export async function listNews(opts) {
  try { return await store().list(opts); } catch (e) { return readFailed('[news] list', e, []); }
}
export async function getNews(slug, lang) {
  try { return await store().get(slug, lang); } catch (e) { return readFailed(`[news] get ${slug}`, e, null); }
}
