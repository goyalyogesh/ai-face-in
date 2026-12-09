// Public "Check a claim" endpoint. Each check costs a Claude call with web search, so it is limited:
// per visitor (FACTCHECK_PER_HOUR, default 5) and per day for the whole site (FACTCHECK_DAILY_LIMIT, default 100).
// Repeated claims are answered from a 24-hour cache. When Turnstile keys are set, every request must
// carry a valid Cloudflare Turnstile token (human check) before anything else runs.
import { randomUUID } from 'node:crypto';
import { checkClaim } from '@/lib/factcheck';
import { t } from '@/lib/i18n';
import { turnstileEnabled, verifyTurnstile } from '@/lib/turnstile';
import { saveUsage } from '@/lib/usage';

export const dynamic = 'force-dynamic';
export const maxDuration = 120;

const PER_HOUR = Number(process.env.FACTCHECK_PER_HOUR || 5);
const PER_DAY = Number(process.env.FACTCHECK_DAILY_LIMIT || 100);
const hits = new Map(); // ip -> [timestamps]
const cache = new Map(); // normalized claim -> { at, result }
const jobs = new Map(); // id -> { at, status: 'running' | 'done' | 'error', result?, error? }
let day = { date: '', count: 0 };

const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

function ipOf(request) {
  return (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || request.headers.get('x-real-ip') || 'unknown';
}

export async function POST(request) {
  let body;
  try { body = await request.json(); } catch { return Response.json({ error: 'Invalid request.' }, { status: 400 }); }
  const lang = body.lang === 'en' ? 'en' : 'hi';
  const m = t(lang).check;
  if (body.website) return Response.json({ error: m.errInvalid }, { status: 400 }); // honeypot field
  const claim = String(body.claim || '').replace(/\s+/g, ' ').trim();
  if (claim.length < 10 || claim.length > 300) return Response.json({ error: m.errLength }, { status: 400 });

  const ip = ipOf(request);
  if (turnstileEnabled() && !(await verifyTurnstile(body.token, ip))) {
    return Response.json({ error: m.errHuman }, { status: 403 });
  }

  const key = `${lang}:${norm(claim)}`;
  const cached = cache.get(key);
  if (cached && Date.now() - cached.at < 86400e3) return Response.json({ ...cached.result, cached: true });

  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 3600e3);
  if (recent.length >= PER_HOUR) return Response.json({ error: m.errHour }, { status: 429 });
  const today = new Date().toISOString().slice(0, 10);
  if (day.date !== today) day = { date: today, count: 0 };
  if (day.count >= PER_DAY) return Response.json({ error: m.errDay }, { status: 429 });
  recent.push(now); hits.set(ip, recent); day.count++;
  if (hits.size > 5000) hits.clear();

  // The check can take longer than the hosting proxy allows (60 s), so it runs in the background
  // and the page polls GET /api/check?id=... for the result.
  const id = randomUUID();
  jobs.set(id, { at: now, status: 'running', lang });
  if (jobs.size > 2000) jobs.delete(jobs.keys().next().value);
  runCheck(id, claim, key, lang, m);
  return Response.json({ id, status: 'running' }, { status: 202 });
}

async function runCheck(id, claim, key, lang, m) {
  try {
    const r = await checkClaim(claim, lang);
    if (!r) { jobs.set(id, { at: Date.now(), status: 'error', error: m.errRephrase }); return; }
    const result = r.about_ai
      ? { claim, verdict: r.verdict, label: r.label, headline: r.headline, explanation: r.explanation, sources: r.sources, checkable: r.checkable, checkedAt: r.checkedAt }
      : { claim, notAi: true };
    cache.set(key, { at: Date.now(), result });
    if (cache.size > 1000) cache.delete(cache.keys().next().value);
    jobs.set(id, { at: Date.now(), status: 'done', result });
  } catch (e) {
    console.error('[check] failed', e.message);
    jobs.set(id, { at: Date.now(), status: 'error', error: m.errFailed });
  } finally {
    await saveUsage();
  }
}

export async function GET(request) {
  const id = new URL(request.url).searchParams.get('id') || '';
  const job = jobs.get(id);
  if (!job) return Response.json({ error: t(new URL(request.url).searchParams.get('lang')).check.errExpired }, { status: 404 });
  if (job.status === 'running') return Response.json({ status: 'running' });
  if (job.status === 'error') return Response.json({ error: job.error }, { status: 500 });
  return Response.json(job.result);
}
