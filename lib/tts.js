// "सुनें" (listen): Hindi audio for each article, read by Sarvam AI's Bulbul voice.
// The MP3 is made once per article, uploaded to the WordPress media library, and its address is saved
// as `audio` in the post's hidden aiface-meta block. Pages show a player when it is there.
// Needs SARVAM_API_KEY. Optional: SARVAM_SPEAKER (default "priya"), SARVAM_MODEL (default "bulbul:v3").
import { WP, wp, auth, readMeta, withMeta, META_RE, unesc, postSlug } from './store.js';

const SPEAKER = () => process.env.SARVAM_SPEAKER || 'priya';
const MODEL = () => process.env.SARVAM_MODEL || 'bulbul:v3';
const MAX = 2000; // the API takes up to 2,500 characters per request
export const ttsEnabled = () => Boolean(process.env.SARVAM_API_KEY && WP());

// Plain text from post HTML: headings and list items become sentences; links, sources and the meta block go.
export function speakable(html) {
  return unesc(
    html.replace(META_RE, '')
      .replace(/<h2[^>]*>\s*(स्रोत|Sources)\s*<\/h2>[\s\S]*?(?=<h2|$)/gi, '')
      .replace(/<\/(h2|h3|li|p)>/gi, '।\n')
      .replace(/<br\s*\/?>/gi, '\n'),
  ).replace(/https?:\/\/\S+/g, '').replace(/[ \t]+/g, ' ').replace(/(।\s*)+/g, '। ').replace(/:\s*।/g, ':').replace(/([?!])\s*।/g, '$1').trim();
}

// Splits on sentence ends so no request is longer than MAX characters.
export function chunks(text) {
  const parts = text.split(/(?<=[।.!?])\s+/);
  const out = [];
  let cur = '';
  for (const p of parts) {
    if ((cur + ' ' + p).length > MAX && cur) { out.push(cur); cur = ''; }
    cur = cur ? `${cur} ${p}` : p.slice(0, MAX);
  }
  if (cur) out.push(cur);
  return out;
}

async function sarvam(text) {
  for (let i = 0; i < 3; i++) {
    const res = await fetch('https://api.sarvam.ai/text-to-speech', {
      method: 'POST',
      headers: { 'api-subscription-key': process.env.SARVAM_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, language_code: 'hi-IN', model: MODEL(), speaker: SPEAKER(), output_audio_codec: 'mp3', speech_sample_rate: 24000, enable_preprocessing: true }),
      signal: AbortSignal.timeout(90000),
    });
    if (res.ok) return Buffer.from((await res.json()).audios.join(''), 'base64');
    const body = (await res.text()).slice(0, 200);
    if (res.status !== 429 && res.status < 500) throw new Error(`Sarvam TTS HTTP ${res.status} ${body}`);
    await new Promise((r) => setTimeout(r, 3000 * (i + 1)));
  }
  throw new Error('Sarvam TTS: no answer after 3 tries');
}

export async function speak(text) {
  const bufs = [];
  for (const c of chunks(text)) bufs.push(await sarvam(c)); // MP3 frames can simply be joined
  return { mp3: Buffer.concat(bufs), chars: text.length };
}

async function upload(name, mp3) {
  const res = await fetch(`${WP()}/wp-json/wp/v2/media`, {
    method: 'POST',
    headers: { Authorization: auth(), 'Content-Type': 'audio/mpeg', 'Content-Disposition': `attachment; filename="${name}"` },
    body: mp3,
  });
  if (!res.ok) throw new Error(`WordPress media upload: HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
  return (await res.json()).source_url;
}

// Adds audio to the Hindi post with this base slug, unless it has some. Returns the MP3 address, or null.
// `text` overrides what is read (news stories pass headline + summary + why it matters).
export async function addAudio(slug, { text, force = false } = {}) {
  const [post] = await wp(`posts?slug=${encodeURIComponent(postSlug(slug, 'hi'))}&status=publish,draft&context=edit`, { authed: true });
  if (!post) throw new Error(`no Hindi post ${slug}`);
  const raw = post.content.raw;
  const meta = readMeta(raw);
  if (meta.audio && !force) return null;
  const said = text || `${unesc(post.title.raw)}। ${speakable(raw)}`;
  const { mp3, chars } = await speak(said);
  const url = await upload(`${slug}-hi.mp3`, mp3);
  await wp(`posts/${post.id}`, { method: 'POST', body: { content: withMeta(raw.replace(META_RE, '').trimEnd(), { ...meta, audio: url }) } });
  return { url, chars, bytes: mp3.length };
}

export const newsSpeech = (hi) => `${hi.title}। ${hi.summary} आपके लिए क्यों ज़रूरी है: ${hi.why}`;
