// Run the news pipeline from the command line.
//   npm run ingest              real run (needs ANTHROPIC_API_KEY)
//   npm run ingest -- --preview no Claude calls; writes raw feed text to data/ for a local preview
import { runIngest } from '../lib/ingest.js';

const previewMode = process.argv.includes('--preview');
const report = await runIngest({ previewMode, log: (m) => console.log(m) });
console.log(JSON.stringify({ ...report, published: report.published.length }, null, 2));

// Record what this run cost in the daily usage log.
await (await import('../lib/usage.js')).saveUsage();
