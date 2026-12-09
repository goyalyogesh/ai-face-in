'use client';
// Link to the same page in the other language (Hindi <-> English).
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { switchPath } from '@/lib/site';

export default function LangSwitch({ lang, label, title }) {
  const to = lang === 'hi' ? 'en' : 'hi';
  const pathname = usePathname() || '/';
  return <Link href={switchPath(pathname, to)} className="lang-switch" hrefLang={to === 'hi' ? 'hi-IN' : 'en-IN'} lang={to === 'hi' ? 'hi' : 'en'} title={title}>{label}</Link>;
}
