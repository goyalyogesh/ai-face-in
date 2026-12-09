// Uses Claude to decide whether a story is worth publishing and to write it in English and Hindi.
// Two steps to save cost: a cheap Haiku screen for every story, then the main model only for stories that pass.
import { z } from 'zod';
import { askJSON, MODEL, FAST_MODEL } from './claude.js';
import { NEWS_TOPICS } from './topics.js';

const Version = (lang) => z.object({
  headline: z.string().describe(`Clear, factual headline in ${lang}, at most 90 characters, no clickbait.`),
  summary: z.string().describe(`2 to 3 short plain-language sentences in ${lang} on what happened, at most 60 words.`),
  why_it_matters: z.string().describe(`1 to 2 short sentences in ${lang} (at most 45 words) on why this matters to an ordinary person in India.`),
});

const Review = z.object({
  is_ai_news: z.boolean().describe('True only if the story is mainly about artificial intelligence.'),
  same_story_as_recent: z.boolean().describe('True if one of the recently published headlines already covers the same event.'),
  enough_info: z.boolean().describe('False if the text is too thin to summarize accurately.'),
  importance: z.number().int().min(1).max(5).describe('How interesting or useful this is to a general reader in India: 1 = trivial, promotional or niche industry/insider news (funding rounds, B2B product launches, partnerships, executive moves), 2 = minor, 3 = a general reader would find it worth knowing, 4 = important, 5 = major news.'),
  india_relevance: z.number().int().min(0).max(3).describe('0 = none, 1 = indirect, 2 = clearly affects people in India, 3 = Indian story.'),
  topics: z.array(z.enum(NEWS_TOPICS)).describe('1 to 3 topics from the list that best fit the story, most relevant first.'),
  en: Version('English'),
  hi: Version('Hindi'),
});

const SYSTEM = `You write for AI Face (aiface.in), a non-profit site that explains AI news to people in India in plain language, in Hindi and English.
Readers are not technical: students, parents, older people, workers, farmers, shopkeepers and small business owners.

Rules for the facts:
- Use only facts in the story text you are given. Never add numbers, names, dates or claims that are not in it. Do not convert currencies.
- If the text is too thin to summarize accurately, set enough_info to false. Judge importance on the topic itself, not on how much text you were given.
- Stories about scams and fraud, safety, privacy, jobs, children, health, farming, education, government rules or everyday apps are usually worth knowing (3 or more) for this audience.
- Company funding rounds, enterprise or B2B product launches, partnerships, conferences and executive moves are niche: importance 1 or 2 unless they change something for ordinary people.
- Neutral tone. No hype, no opinions, no marketing language, no politics. Write in your own words; do not copy sentences from the source.

Rules for the English version:
- Plain words, short sentences, Indian English with British spelling (colour, organisation). Explain any technical term in a few words.

Rules for the Hindi version (हिंदी):
- Write the way a good Hindi newspaper writes for everyone (like BBC Hindi or Amar Ujala): simple, everyday spoken Hindi in Devanagari, short sentences.
- It is not a word-for-word translation of the English. Write naturally in Hindi.
- Avoid heavy Sanskrit words that people do not use in daily speech. Write "AI", not "कृत्रिम बुद्धिमत्ता".
- Keep in English letters: AI, company, product and app names (ChatGPT, Google, OpenAI, WhatsApp, UPI), and abbreviations (CBI, RBI, IIT).
- Common English words that Indians use every day stay as they are, written in Devanagari: ऐप, फ़ोन, डेटा, इंटरनेट, ऑनलाइन, वीडियो, मॉडल, चैटबॉट, कंपनी.
- Use ordinary digits (2026, 10 लाख) and the ₹ sign only where the source gives an amount in rupees.`;

const storyText = (item, recent) => `Recently published headlines:\n${recent.map((t) => `- ${t}`).join('\n') || '(none)'}\n\nNew story to review:\nSource: ${item.source}${item.indian ? ' (Indian outlet)' : ''}${item.lang === 'hi' ? ' (written in Hindi)' : ''}\nPublished: ${item.publishedAt}\nTitle: ${item.title}\nFeed summary: ${item.excerpt || '(none)'}\nArticle text: ${item.text || '(not available)'}`;

// Step 1, cheap screen (Haiku): is this story worth a full review? Only the judgement fields, no writing.
const Screen = Review.pick({ is_ai_news: true, same_story_as_recent: true, enough_info: true, importance: true, india_relevance: true });

export async function screenStory(item, recent = []) {
  return askJSON({
    model: FAST_MODEL, effort: 'low', maxTokens: 1500, schema: Screen, feature: 'news-screen',
    system: `${SYSTEM}\n\nYou are doing a first quick screen. Only judge the story; do not write anything. If you are unsure, rate importance one point higher rather than lower: a second, careful review follows.`,
    prompt: storyText(item, recent),
  });
}

// Passed the screen: deserves the full review. Slightly looser than shouldPublish, since the full review decides.
export const passesScreen = (r) => r && r.is_ai_news && r.enough_info && !r.same_story_as_recent && (r.importance >= 3 || (r.importance >= 2 && r.india_relevance >= 1));

// Step 2, full review (main model): judges again and writes the story in English and Hindi.
// Returns the review object, or null when Claude declines or the answer cannot be read.
export async function reviewStory(item, recent = []) {
  return askJSON({ model: MODEL, effort: 'low', maxTokens: 6000, schema: Review, feature: 'news-write', system: SYSTEM, prompt: storyText(item, recent) });
}

// Publishing rule: AI stories that are useful to a general reader, or that matter to India.
export function shouldPublish(r) {
  return r.is_ai_news && r.enough_info && !r.same_story_as_recent && (r.importance >= 3 || (r.importance >= 2 && r.india_relevance >= 2));
}
