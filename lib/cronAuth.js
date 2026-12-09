// Shared check for cron endpoints: "Authorization: Bearer <CRON_SECRET>", compared in constant time.
import { timingSafeEqual } from 'node:crypto';

export function cronAuthorized(request) {
  const got = Buffer.from((request.headers.get('authorization') || '').replace(/^Bearer /, ''));
  const want = Buffer.from(process.env.CRON_SECRET || '');
  return want.length > 0 && got.length === want.length && timingSafeEqual(got, want);
}
