// Claude drafts a guide (Learn or Scam shield) in English and Hindi in one call; both are saved as
// WordPress DRAFTS for the owner to read and publish.
//   npm run content -- learn "topic" [--facts file.txt]
//   npm run content -- scams "topic" [--facts file.txt]
// facts: optional text of facts the owner has checked; the guide may state these exactly, nothing else specific.
import { z } from 'zod';
import { askJSON } from './claude.js';
import { esc, makeSlug } from './store.js';
import { createGuide, existingSlugs } from './content.js';

const Lang = (lang) => z.object({
  title: z.string().describe(`Clear title in ${lang}, at most 70 characters.${lang === 'English' ? ' Sentence case.' : ''}`),
  summary: z.string().describe(`Two sentences in ${lang}: who the guide is for and what they will learn. At most 300 characters.`),
  audience: z.string().describe(`Who it is for, in ${lang}, e.g. "Everyone", "Parents", "Students".`),
  sections: z.array(z.object({
    heading: z.string(),
    paragraphs: z.array(z.string()).describe('1 to 3 short paragraphs.'),
    bullets: z.array(z.string()).describe('Optional list of short practical points; empty if none.'),
  })).describe('4 to 7 sections.'),
  takeaways: z.array(z.string()).describe('3 to 5 one-line key takeaways.'),
  faq: z.array(z.object({ q: z.string(), a: z.string() })).describe('3 to 4 common questions with short answers.'),
});

const Guide = z.object({
  level: z.enum(['Beginner', 'Intermediate']),
  en: Lang('English'),
  hi: Lang('Hindi'),
});

const SYSTEM = `You write guides for AI Face (aiface.in), a free, non-profit site that explains AI to people in India in plain language, in Hindi and English.
Readers are not technical: students, parents, older people, workers, farmers, shopkeepers and small business owners. Many use the internet mainly on their phone.

Write the same guide twice: once in English and once in Hindi. Both must say the same things, but the Hindi must read as if it was written in Hindi first, not translated word for word.

Rules for both:
- Plain words, short sentences. Explain any technical term the first time. Use examples from everyday Indian life (UPI payments, WhatsApp, family groups, exams, kirana shops, farming).
- Practical and calm: no hype, no fear-mongering, no product promotion, no politics.
- Evergreen: do not state statistics, prices, dates, version numbers or claims about specific current laws, because they go out of date and cannot be checked here. Speak in general terms instead, unless verified facts are given below.
- Do not include URLs or name specific apps unless the topic needs an example, and then only well-known ones.
- Do not invent government schemes, helpline numbers or websites. Only mention ones given in the verified facts.
- Do not give legal, financial or medical advice; suggest asking a qualified professional where relevant.

English: Indian English with British spelling (colour, organisation).

Hindi (हिंदी): simple, everyday spoken Hindi in Devanagari, like a good Hindi newspaper writes for everyone. Avoid heavy Sanskrit words people do not use in daily speech; write "AI", not "कृत्रिम बुद्धिमत्ता". Keep in English letters: AI, company, product and app names (ChatGPT, Google, WhatsApp, UPI), and abbreviations (OTP, KYC, CBI). Common English words Indians use every day stay as they are, in Devanagari: ऐप, फ़ोन, डेटा, इंटरनेट, ऑनलाइन, वीडियो, लिंक, पासवर्ड.`;

const FOCUS = {
  learn: 'This is a Learn guide: practical help with using AI well in everyday life, study or work.',
  scams: 'This is a Scam shield guide about one kind of fraud. Use these sections: how the scam works (with a short, realistic example), warning signs, what to do (step by step), what to do if you already lost money or shared details, and how to protect your family, especially older relatives. Calm and practical; never blame victims.',
};

export function guideHtml(v) {
  const parts = [];
  for (const s of v.sections) {
    parts.push(`<h2>${esc(s.heading)}</h2>`);
    s.paragraphs.forEach((p) => parts.push(`<p>${esc(p)}</p>`));
    if (s.bullets?.length) parts.push(`<ul>${s.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`);
  }
  return parts.join('\n');
}

export async function draftGuide(type, topic, facts = '') {
  const prompt = `${FOCUS[type]}\n\nWrite a guide on this topic: ${topic}` + (facts
    ? `\n\nVerified facts (checked by the editor). You may state these, exactly as given, as an exception to the evergreen rule. Do not add other specific dates, figures, helplines or legal details beyond them, and do not stretch them:\n${facts}`
    : '');
  const g = await askJSON({ system: SYSTEM, prompt, schema: Guide, effort: 'medium', maxTokens: 16000, feature: type === 'scams' ? 'scam-guide' : 'learn' });
  if (!g) throw new Error(`no guide returned for "${topic}"`);
  const minutes = Math.max(2, Math.round(JSON.stringify(g.en.sections).split(/\s+/).length / 200));
  const version = (v) => ({ title: v.title, excerpt: v.summary, html: guideHtml(v), meta: { audience: v.audience, takeaways: v.takeaways, faq: v.faq } });
  return { slug: makeSlug(g.en.title, `guide:${g.en.title}`).replace(/-[0-9a-f]{6}$/, ''), meta: { level: g.level, minutes }, en: version(g.en), hi: version(g.hi) };
}

// Drafts guides for the given topics, skipping ones that already exist. Returns created English titles.
export async function draftGuides(type, topics, log = console.log, facts = '') {
  const existing = await existingSlugs(type);
  const created = [];
  for (const topic of topics) {
    try {
      const guide = await draftGuide(type, topic, facts);
      if (existing.has(guide.slug)) { log(`exists: ${guide.en.title}`); continue; }
      await createGuide(type, guide, 'draft');
      existing.add(guide.slug);
      created.push(guide.en.title);
      log(`drafted: ${guide.en.title} | ${guide.hi.title}`);
    } catch (e) {
      log(`failed: ${topic}: ${e.message}`);
    }
  }
  return created;
}
