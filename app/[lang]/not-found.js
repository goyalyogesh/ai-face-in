'use client';
// Shown for unknown addresses. The language comes from the address (/en/... = English).
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { t } from '@/lib/i18n';
import { href } from '@/lib/site';

export default function NotFound() {
  const lang = (usePathname() || '').startsWith('/en') ? 'en' : 'hi';
  const s = t(lang);
  return (
    <section className="wrap narrow section">
      <h1 className="page-title">{s.notFoundTitle}</h1>
      <p>{s.notFoundText}</p>
      <p><Link className="btn" href={href(lang, '/')}>{s.goHome}</Link></p>
    </section>
  );
}
