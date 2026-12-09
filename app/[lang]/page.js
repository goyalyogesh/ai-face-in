import Link from 'next/link';
import NewsCard from '@/components/NewsCard';
import GuideCard from '@/components/GuideCard';
import HelplineBox from '@/components/HelplineBox';
import WhatsAppCTA from '@/components/WhatsAppCTA';
import { listNews } from '@/lib/news';
import { listContent } from '@/lib/content';
import { href } from '@/lib/site';
import { t } from '@/lib/i18n';

export const revalidate = 300;

export default async function Home({ params }) {
  const { lang } = await params;
  const s = t(lang);
  const [latest, india, scams, guides] = await Promise.all([
    listNews({ lang, limit: 13 }), listNews({ lang, limit: 5, indian: true }), listContent('scams', lang, { limit: 3 }), listContent('learn', lang, { limit: 3 }),
  ]);
  const [lead, ...rest] = latest;

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <p className="eyebrow">{s.heroEyebrow}</p>
          <h1>{s.heroTitle[0]}<em>{s.heroTitle[1]}</em></h1>
          <p className="hero-intro">{s.heroIntro}</p>
        </div>
      </section>

      <section className="wrap section">
        {lead ? (
          <div className="grid-home">
            <div>
              <h2 className="section-title">{s.latest}</h2>
              <NewsCard item={lead} lang={lang} lead />
              <div className="list">{rest.slice(0, 6).map((i) => <NewsCard key={i.slug} item={i} lang={lang} />)}</div>
              <p><Link className="more" href={href(lang, '/news')}>{s.allNews}</Link></p>
            </div>
            <aside className="side">
              <h2 className="section-title">{s.inIndia}</h2>
              {india.length ? india.map((i) => (
                <article key={i.slug} className="side-item">
                  <h3><Link href={href(lang, `/news/${i.slug}`)}>{i.title}</Link></h3>
                  <p>{i.source.name}</p>
                </article>
              )) : <p>{s.noIndia}</p>}
              <p><Link className="more" href={href(lang, '/india')}>{s.moreIndia}</Link></p>
              <HelplineBox lang={lang} compact />
            </aside>
          </div>
        ) : <p>{s.firstStories}</p>}
      </section>

      <section className="band band-scam">
        <div className="wrap">
          <h2 className="band-title">{s.scamsHome}</h2>
          <p className="band-intro">{s.scamsHomeText}</p>
          {scams.length > 0 && <div className="grid-cards">{scams.map((g) => <GuideCard key={g.slug} g={g} lang={lang} section="scams" />)}</div>}
          <p><Link className="more" href={href(lang, '/scams')}>{s.scamsAll}</Link></p>
        </div>
      </section>

      <WhatsAppCTA lang={lang} band />

      {guides.length > 0 && (
        <section className="wrap section">
          <h2 className="section-title">{s.learnHome}</h2>
          <div className="grid-cards">{guides.map((g) => <GuideCard key={g.slug} g={g} lang={lang} section="learn" />)}</div>
          <p><Link className="more" href={href(lang, '/learn')}>{s.learnAll}</Link></p>
        </section>
      )}
    </>
  );
}
