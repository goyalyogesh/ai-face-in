// Content helpers, run locally with the live WordPress credentials in .env.local:
//   npm run content -- learn "topic" ["topic" ...] [--facts file.txt]   draft Learn guides (Hindi + English)
//   npm run content -- scams "topic" ["topic" ...] [--facts file.txt]   draft Scam shield guides (Hindi + English)
//   npm run content -- tools ["Tool name" ...] [--publish]                research tool entries (default: starter list)
//   npm run content -- audio                                            Hindi audio (Sarvam) for every published Hindi post without it
//   npm run content -- usage [days]                                     API cost per day
// Drafts appear in WordPress under Posts > Drafts: check the Hindi, then publish BOTH language versions.
import { readFileSync } from 'node:fs';
import { draftGuides } from '../lib/guides.js';

const [cmd, ...args] = process.argv.slice(2);
const log = (m) => console.log(m);
let facts = '';
const fi = args.indexOf('--facts');
if (fi !== -1) { facts = readFileSync(args[fi + 1], 'utf8').trim(); args.splice(fi, 2); }

if ((cmd === 'learn' || cmd === 'scams') && args.length) console.log(await draftGuides(cmd, args, log, facts));
else if (cmd === 'tools') {
  const { draftTools, STARTER_TOOLS } = await import('../lib/tools.js');
  const pub = args.indexOf('--publish');
  if (pub !== -1) args.splice(pub, 1);
  console.log(await draftTools(args.length ? args : STARTER_TOOLS, log, pub !== -1 ? 'publish' : 'draft'));
}
else if (cmd === 'audio') {
  const { wp, termId, cat, baseSlug, store } = await import('../lib/store.js');
  const { addAudio, newsSpeech, ttsEnabled } = await import('../lib/tts.js');
  if (!ttsEnabled()) { console.log('Set SARVAM_API_KEY and WP_URL first.'); process.exit(1); }
  let total = 0;
  for (const section of ['News', 'Scams', 'Learn', 'Tools']) {
    const id = await termId('categories', cat(section, 'hi'));
    if (!id) continue;
    const posts = await wp(`posts?categories=${id}&per_page=100&_fields=slug`, { authed: true });
    for (const p of posts) {
      const slug = baseSlug(p.slug);
      try {
        const text = section === 'News' ? newsSpeech(await store().get(slug, 'hi')) : undefined;
        const r = await addAudio(slug, { text });
        if (r) { total += r.chars; log(`audio: ${section} ${slug} (${r.chars} chars, ${Math.round(r.bytes / 1024)} KB)`); }
      } catch (e) { log(`failed: ${slug}: ${e.message}`); }
    }
  }
  log(`done, ${total} characters read`);
}
else if (cmd === 'usage') {
  const { readUsage } = await import('../lib/usage.js');
  const usage = await readUsage();
  const days = Object.keys(usage).sort().slice(-(Number(args[0]) || 14));
  if (!days.length) console.log('No usage recorded yet.');
  let total = 0;
  for (const d of days) {
    const f = usage[d];
    const sum = Object.values(f).reduce((a, u) => a + u.cost, 0);
    total += sum;
    console.log(`${d}  US$${sum.toFixed(2)}  ` + Object.entries(f).map(([k, u]) => `${k}: ${u.calls} calls $${u.cost.toFixed(2)}`).join(' | '));
  }
  if (days.length) console.log(`Total for ${days.length} days: US$${total.toFixed(2)} (estimate from list prices)`);
}
else console.log('usage: npm run content -- learn|scams "topic" [--facts file.txt] | tools [names] [--publish] | usage [days]');

// Record what this run cost in the daily usage log.
await (await import('../lib/usage.js')).saveUsage();
