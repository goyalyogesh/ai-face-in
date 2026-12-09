// Shared Claude helpers: one client, the default model, and a web-research call that returns
// schema-checked JSON plus the list of URLs the web search actually returned (for grounding checks).
import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';

export const MODEL = process.env.CLAUDE_MODEL || 'claude-opus-5-5';

let client;
export const claude = () => (client ||= new Anthropic());

// Cheaper model for high-volume public features (the "Check a claim" tool).
export const FAST_MODEL = process.env.CLAUDE_FAST_MODEL || 'claude-haiku-5-5';

// ---- Usage meter: every call adds its tokens and estimated cost (US$) to a per-feature tally.
// lib/usage.js saves the tally to WordPress so daily spending can be reviewed (`npm run content -- usage`).
// Prices per million tokens (input, output); web search is US$10 per 1000 searches.
const PRICES = { haiku: [0.10, 0.50], sonnet: [2, 10], opus: [4, 20] };
const priceOf = (model) => PRICES[Object.keys(PRICES).find((k) => model.includes(k))] || PRICES.opus;
const tally = {};
function meter(feature, model, u = {}, searches = 0) {
  const input = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
  const output = u.output_tokens || 0;
  const [pi, po] = priceOf(model);
  const t = (tally[feature] ||= { calls: 0, input: 0, output: 0, searches: 0, cost: 0 });
  t.calls++; t.input += input; t.output += output; t.searches += searches;
  t.cost += (input * pi + output * po) / 1e6 + searches * 0.01;
}
// Returns the tally since the last call and resets it.
export function takeUsage() {
  const out = { ...tally };
  for (const k of Object.keys(tally)) delete tally[k];
  return out;
}

const FALLBACK = { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' };
// Haiku has no server-side fallback, so only send it for the other models.
const base = (model) => (model.startsWith('claude-haiku') ? {} : FALLBACK);

// Plain structured call (no tools). Returns parsed object or null (refusal / unreadable).
export async function askJSON({ system, prompt, schema, model = MODEL, effort = 'low', maxTokens = 8000, feature = 'other' }) {
  const res = await claude().beta.messages.parse({
    ...base(model), model, max_tokens: maxTokens, system,
    output_config: { effort, format: betaZodOutputFormat(schema) },
    messages: [{ role: 'user', content: prompt }],
  });
  meter(feature, model, res.usage);
  if (res.stop_reason === 'refusal') return null;
  return res.parsed_output ?? null;
}

// Web-research call: Claude may search the web, then answers in the given JSON schema.
// Returns { data, urls, results, usage }: urls is the set of result URLs the searches returned,
// results the same pages with their titles.
export async function researchJSON({ system, prompt, schema, model = MODEL, maxSearches = 5, effort = 'medium', maxTokens = 16000, allowedDomains, blockedDomains, feature = 'other' }) {
  const tool = { type: 'web_search_20260318', name: 'web_search', max_uses: maxSearches };
  if (allowedDomains) tool.allowed_domains = allowedDomains;
  else if (blockedDomains) tool.blocked_domains = blockedDomains;

  const messages = [{ role: 'user', content: prompt }];
  const urls = new Set();
  const results = []; // { url, title } in the order the searches returned them
  const usage = { input: 0, output: 0, searches: 0 };
  let container;
  for (let turn = 0; turn < 6; turn++) {
    const res = await claude().beta.messages.parse({
      ...base(model), model, max_tokens: maxTokens, system, tools: [tool], messages,
      ...(container ? { container } : {}),
      output_config: { effort, format: betaZodOutputFormat(schema) },
    });
    if (res.container?.id) container = res.container.id;
    const u = res.usage || {};
    usage.input += (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
    usage.output += u.output_tokens || 0;
    usage.searches += u.server_tool_use?.web_search_requests || 0;
    meter(feature, model, u, u.server_tool_use?.web_search_requests || 0);
    for (const block of res.content) {
      if (block.type === 'web_search_tool_result' && Array.isArray(block.content)) {
        block.content.forEach((r) => { if (r.url && !urls.has(r.url)) { urls.add(r.url); results.push({ url: r.url, title: r.title || r.url }); } });
      }
    }
    if (res.stop_reason === 'pause_turn') { messages.push({ role: 'assistant', content: res.content }); continue; }
    if (res.stop_reason === 'refusal') return { data: null, urls, results, usage };
    return { data: res.parsed_output ?? null, urls, results, usage };
  }
  throw new Error('research turn still paused after 6 resumes');
}

// True when `url` is one of the search results (ignoring trailing slash, query and hash).
export function fromResults(url, urls) {
  const norm = (u) => { try { const x = new URL(u); return (x.host.replace(/^www\./, '') + x.pathname).replace(/\/$/, ''); } catch { return u; } };
  const target = norm(url);
  for (const u of urls) if (norm(u) === target) return true;
  return false;
}
