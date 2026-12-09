// Cloudflare Turnstile: proves a person (not a bot) sent the request. Each token is checked once with
// Cloudflare's siteverify endpoint. Keys come from the Cloudflare dashboard (Turnstile > Add widget):
//   TURNSTILE_SITE_KEY   public, shown in the page
//   TURNSTILE_SECRET_KEY private, server only
export const turnstileSiteKey = () => process.env.TURNSTILE_SITE_KEY || '';
export const turnstileEnabled = () => Boolean(process.env.TURNSTILE_SECRET_KEY && process.env.TURNSTILE_SITE_KEY);

export async function verifyTurnstile(token, ip) {
  if (!token || typeof token !== 'string' || token.length > 2048) return false;
  try {
    const body = new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY, response: token });
    if (ip && ip !== 'unknown') body.set('remoteip', ip);
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body, signal: AbortSignal.timeout(10000) });
    const data = await res.json();
    if (!data.success) console.warn('[turnstile] rejected', (data['error-codes'] || []).join(','));
    return data.success === true;
  } catch (e) {
    console.error('[turnstile] verify failed', e.message);
    return false; // fail closed: no check runs without a verified person
  }
}
