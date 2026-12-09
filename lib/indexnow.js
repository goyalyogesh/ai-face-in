// Tells IndexNow search engines (Bing, Yandex, Naver, Seznam...) about new or changed pages. Never throws.
import { SITE, INDEXNOW_KEY } from './site.js';

export async function pingIndexNow(paths) {
  if (!INDEXNOW_KEY || !paths.length || process.env.NODE_ENV !== 'production') return;
  try {
    await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: new URL(SITE).host, key: INDEXNOW_KEY, keyLocation: `${SITE}/${INDEXNOW_KEY}.txt`, urlList: paths.map((p) => SITE + p) }),
      signal: AbortSignal.timeout(10000),
    });
  } catch (e) {
    console.error('[indexnow]', e.message);
  }
}
