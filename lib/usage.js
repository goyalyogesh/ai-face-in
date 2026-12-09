// Daily API usage log, kept in a private WordPress page as JSON:
//   { "2026-12-08": { "news-screen": { calls, input, output, searches, cost }, ... }, ... }
// Days are India (IST) dates. Costs are estimates from list prices (see lib/claude.js).
// Read it with `npm run content -- usage`.
import { WP, wp } from './store.js';
import { takeUsage } from './claude.js';

const SLUG = 'aifacein-usage-log';
const KEEP_DAYS = 120;
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

async function page() {
  const pages = await wp(`pages?slug=${SLUG}&status=private&context=edit`, { authed: true });
  return pages[0] || null;
}

export async function readUsage() {
  if (!WP()) return {};
  try { return JSON.parse((await page())?.content?.raw || '{}'); } catch { return {}; }
}

// Adds the usage since the last save to today's totals. Never throws (logging must not break features).
export async function saveUsage() {
  const add = takeUsage();
  if (!Object.keys(add).length || !WP()) return;
  try {
    const p = await page();
    let log = {};
    try { log = JSON.parse(p?.content?.raw || '{}'); } catch {}
    const day = (log[today()] ||= {});
    for (const [feature, u] of Object.entries(add)) {
      const t = (day[feature] ||= { calls: 0, input: 0, output: 0, searches: 0, cost: 0 });
      for (const k of Object.keys(t)) t[k] += u[k] || 0;
      t.cost = Math.round(t.cost * 10000) / 10000;
    }
    const days = Object.keys(log).sort().slice(-KEEP_DAYS);
    const content = JSON.stringify(Object.fromEntries(days.map((d) => [d, log[d]])));
    if (p) await wp(`pages/${p.id}`, { method: 'POST', body: { content } });
    else await wp('pages', { method: 'POST', body: { title: 'AI Face India: API usage log (do not edit)', slug: SLUG, status: 'private', content } });
  } catch (e) {
    console.error('[usage] save failed', e.message);
  }
}
