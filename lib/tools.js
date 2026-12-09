// Tools directory: Claude researches an AI tool on the web (price, privacy, data use) and writes the entry
// in Hindi and English with its sources. Saved through createGuide() as two posts in "Tools (Hindi/English)".
import { z } from 'zod';
import { researchJSON, fromResults } from './claude.js';
import { esc } from './store.js';
import { createGuide, existingSlugs } from './content.js';

export const CATEGORIES = ['Chatbots', 'Indian languages', 'Writing', 'Images & design', 'Audio & video', 'Search & research', 'Productivity'];
export const CATEGORY_LABEL = {
  hi: { Chatbots: 'चैटबॉट', 'Indian languages': 'भारतीय भाषाएं', Writing: 'लिखना', 'Images & design': 'फ़ोटो और डिज़ाइन', 'Audio & video': 'ऑडियो और वीडियो', 'Search & research': 'खोज और रिसर्च', Productivity: 'काम-काज' },
  en: Object.fromEntries(CATEGORIES.map((c) => [c, c])),
};

export const STARTER_TOOLS = [
  'ChatGPT', 'Google Gemini', 'Meta AI (in WhatsApp)', 'Microsoft Copilot', 'Perplexity', 'Claude',
  'Sarvam AI (Indus app)', 'Krutrim', 'Bhashini', 'Canva Magic Studio', 'Grammarly', 'Google Lens',
];

const Text = z.object({
  summary: z.string().describe('One or two plain sentences: what it is and who it suits. At most 250 characters.'),
  what_it_does: z.array(z.string()).describe('3 to 5 main things it can do.'),
  good_for: z.array(z.string()).describe('2 to 4 kinds of people or tasks it suits.'),
  watch_out_for: z.array(z.string()).describe('2 to 4 limits or cautions.'),
  languages: z.string().describe('Which Indian languages it works in, as the provider states; otherwise say it is not clearly stated.'),
  pricing: z.string().describe('Short pricing summary as found, in rupees if the provider publishes Indian prices. Say it is not clearly published if unknown.'),
  training: z.string().describe('Whether user content may be used to train AI models, as the provider states it.'),
  opt_out: z.string().describe('How to limit data use or opt out, if offered; otherwise say it is not clearly offered.'),
  data_location: z.string().describe('Where data is stored or processed, if stated; otherwise say it is not clearly stated.'),
  india_notes: z.string().describe('One or two sentences of plain advice for people in India, e.g. never share Aadhaar, PAN, bank details or OTPs; check workplace or school rules.'),
});

const Tool = z.object({
  found: z.boolean().describe('False if you could not find reliable, current information about this tool.'),
  name: z.string().describe('Product name in Latin letters.'),
  website: z.string().describe('Official website URL.'),
  maker: z.string().describe('Company that makes it, and its home country.'),
  indian_company: z.boolean().describe('True only if the maker is headquartered in India (or it is an Indian government service).'),
  category: z.enum(CATEGORIES),
  free_option: z.boolean(),
  en: Text.describe('All text in plain Indian English.'),
  hi: Text.describe('The same content in everyday spoken Hindi (Devanagari), like BBC Hindi. Write "AI", brand names and abbreviations in Latin letters; common English words such as ऐप, फ़ोन, डेटा, प्लान in Devanagari.'),
  sources: z.array(z.object({ title: z.string(), url: z.string() })).describe('Pages you used: official pricing, privacy policy, help pages.'),
});

const SYSTEM = `You research AI tools for AI Face (aiface.in), a free site that explains AI to people in India in plain Hindi and English.
Search the web for the tool's official pages (product page, pricing, privacy policy, data-use or help pages) and describe it accurately for Indian users.

Rules:
- Use only what your search results support. If something is not clearly stated, say so. Never guess prices or policies.
- Prefer the provider's own pages; use reputable news only to fill gaps.
- Plain words, short sentences, neutral tone: no promotion, no ranking.
- The Hindi and English versions must say the same things.
- List in "sources" only pages that appeared in your search results.`;

const L = {
  hi: { does: 'यह क्या करता है', good: 'किसके काम का', watch: 'ध्यान रखें', lang: 'भाषाएं', price: 'कीमत', privacy: 'प्राइवेसी और आपका डेटा', training: 'आपकी बातों से AI को ट्रेनिंग', optOut: 'इसे कैसे रोकें', where: 'डेटा कहां रखा जाता है', india: 'भारत के लोगों के लिए सलाह', sources: 'स्रोत' },
  en: { does: 'What it does', good: 'Good for', watch: 'Watch out for', lang: 'Languages', price: 'Price', privacy: 'Privacy and your data', training: 'Training on your content', optOut: 'How to limit it', where: 'Where data is kept', india: 'Advice for people in India', sources: 'Sources' },
};
const list = (items) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;

function toolHtml(x, lang, sources) {
  const l = L[lang];
  return [
    `<p>${esc(x.summary)}</p>`,
    `<h2>${l.does}</h2>${list(x.what_it_does)}`,
    `<h2>${l.good}</h2>${list(x.good_for)}`,
    `<h2>${l.watch}</h2>${list(x.watch_out_for)}`,
    `<h2>${l.lang}</h2><p>${esc(x.languages)}</p>`,
    `<h2>${l.price}</h2><p>${esc(x.pricing)}</p>`,
    `<h2>${l.privacy}</h2><ul><li><strong>${l.training}:</strong> ${esc(x.training)}</li><li><strong>${l.optOut}:</strong> ${esc(x.opt_out)}</li><li><strong>${l.where}:</strong> ${esc(x.data_location)}</li></ul>`,
    `<h2>${l.india}</h2><p>${esc(x.india_notes)}</p>`,
    `<h2>${l.sources}</h2><ul>${sources.map((s) => `<li><a href="${esc(s.url)}" rel="nofollow noopener">${esc(s.title)}</a></li>`).join('')}</ul>`,
  ].join('\n');
}

// "Meta AI (in WhatsApp)" -> "meta-ai"
const toolSlug = (name) => name.replace(/\(.*?\)/g, '').toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_-]+/g, '-').slice(0, 60);

export async function researchTool(name) {
  const { data: t, urls } = await researchJSON({ system: SYSTEM, prompt: `Research this AI tool: ${name}`, schema: Tool, maxSearches: 5, maxTokens: 16000, feature: 'tools' });
  if (!t || !t.found) return null;
  const sources = t.sources.filter((s) => /^https:\/\//.test(s.url) && fromResults(s.url, urls)).slice(0, 6);
  if (!sources.length) return null;
  const checked = new Date().toISOString().slice(0, 10);
  const meta = { website: /^https?:\/\//.test(t.website) ? t.website : '', maker: t.maker, indian: t.indian_company, category: t.category, free: t.free_option, checked, sources };
  const side = (lang) => ({ title: t.name, excerpt: t[lang].summary, html: toolHtml(t[lang], lang, sources), meta: { pricing: t[lang].pricing } });
  return { slug: toolSlug(t.name), meta, hi: side('hi'), en: side('en') };
}

export async function draftTools(names, log = console.log, status = 'draft') {
  const existing = await existingSlugs('tools');
  const created = [];
  for (const name of names) {
    if (existing.has(toolSlug(name))) { log(`exists: ${name}`); continue; }
    try {
      const tool = await researchTool(name);
      if (!tool) { log(`skipped (no reliable sources): ${name}`); continue; }
      if (existing.has(tool.slug)) { log(`exists: ${tool.en.title}`); continue; }
      await createGuide('tools', tool, status);
      existing.add(tool.slug);
      created.push(tool.en.title);
      log(`saved (${status}): ${tool.en.title} | ${tool.hi.excerpt.slice(0, 60)}`);
    } catch (e) {
      log(`failed: ${name}: ${e.message}`);
    }
  }
  return created;
}
