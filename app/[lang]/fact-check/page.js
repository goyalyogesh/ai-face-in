import CheckForm from '@/components/CheckForm';
import HelplineBox from '@/components/HelplineBox';
import { pageMeta, SITE, NAME, LOCALE, href } from '@/lib/site';
import { t } from '@/lib/i18n';
import { JsonLd } from '@/components/Article';
import { turnstileSiteKey } from '@/lib/turnstile';

export const dynamic = 'force-dynamic'; // the human-check key is read at request time

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const m = t(lang).check;
  return pageMeta({ lang, title: m.seo, description: m.seoDesc, path: '/fact-check' });
}

export default async function FactCheck({ params }) {
  const { lang } = await params;
  const m = t(lang).check;
  const ld = { '@context': 'https://schema.org', '@type': 'WebApplication', name: `${NAME}: ${m.title}`, url: SITE + href(lang, '/fact-check'), applicationCategory: 'ReferenceApplication', operatingSystem: 'Any', inLanguage: LOCALE[lang], isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' } };
  return (
    <section className="wrap narrow section">
      <h1 className="page-title">{m.title}</h1>
      <p className="page-intro">{m.intro}</p>
      <CheckForm siteKey={turnstileSiteKey()} lang={lang} m={m} />
      <p className="fc-note">{m.note}</p>
      <HelplineBox lang={lang} compact />
      <JsonLd data={ld} />
    </section>
  );
}
