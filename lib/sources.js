// News sources read by the ingest pipeline. All were checked on 8 December 2026.
// `indian: true` = Indian outlet. General outlets (not AI-only) also have `general: true`: only their
// AI-looking stories go to Claude. `lang: 'hi'` = the feed is in Hindi.
// To add a source, add a line with a working RSS or Atom feed URL.
export const SOURCES = [
  // Indian, English
  { name: 'The Hindu', url: 'https://www.thehindu.com/sci-tech/technology/feeder/default.rss', indian: true, general: true },
  { name: 'The Indian Express', url: 'https://indianexpress.com/section/technology/feed/', indian: true, general: true },
  { name: 'ET Tech', url: 'https://economictimes.indiatimes.com/tech/artificial-intelligence/rssfeeds/119215726.cms', indian: true },
  { name: 'Mint', url: 'https://www.livemint.com/rss/AI', indian: true },
  { name: 'MediaNama', url: 'https://www.medianama.com/feed/', indian: true, general: true },
  { name: 'Inc42', url: 'https://inc42.com/feed/', indian: true, general: true },
  { name: 'YourStory', url: 'https://yourstory.com/feed', indian: true, general: true },
  { name: 'Analytics India Magazine', url: 'https://analyticsindiamag.com/feed', indian: true },
  { name: 'Gadgets 360', url: 'https://feeds.feedburner.com/gadgets360-latest', indian: true, general: true },
  { name: 'India Today', url: 'https://www.indiatoday.in/rss/1206688', indian: true, general: true },
  // Indian, Hindi
  { name: 'अमर उजाला', url: 'https://www.amarujala.com/rss/technology.xml', indian: true, general: true, lang: 'hi' },
  { name: 'दैनिक भास्कर', url: 'https://www.bhaskar.com/rss-v1--category-5707.xml', indian: true, general: true, lang: 'hi' },
  { name: 'BBC हिंदी', url: 'https://feeds.bbci.co.uk/hindi/rss.xml', indian: true, general: true, lang: 'hi' },
  // Global
  { name: 'TechCrunch', url: 'https://techcrunch.com/category/artificial-intelligence/feed/' },
  { name: 'The Verge', url: 'https://www.theverge.com/rss/ai-artificial-intelligence/index.xml' },
  { name: 'OpenAI', url: 'https://openai.com/news/rss.xml' },
  { name: 'Google AI', url: 'https://blog.google/technology/ai/rss/' },
];
