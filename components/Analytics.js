'use client';
// Google Analytics 4 with Consent Mode v2. Analytics storage stays "denied" (no analytics cookies)
// until the visitor clicks Accept. The choice is kept in localStorage. Renders nothing when GA_ID is empty.
import Script from 'next/script';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { GA_ID } from '@/lib/site';

const KEY = 'aifacein-consent';

function setConsent(granted) {
  localStorage.setItem(KEY, granted ? 'granted' : 'denied');
  window.gtag?.('consent', 'update', { analytics_storage: granted ? 'granted' : 'denied' });
}

export default function Analytics({ text, accept, decline, privacyLabel, privacyHref }) {
  const [ask, setAsk] = useState(false);

  useEffect(() => {
    if (!GA_ID) return;
    if (!localStorage.getItem(KEY)) setAsk(true);
    const reopen = () => setAsk(true);
    window.addEventListener('aiface-cookie-settings', reopen);
    return () => window.removeEventListener('aiface-cookie-settings', reopen);
  }, []);

  if (!GA_ID) return null;
  const choose = (granted) => { setConsent(granted); setAsk(false); };

  return (
    <>
      <Script id="ga-consent" strategy="afterInteractive">{`
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        window.gtag = gtag;
        var c = localStorage.getItem('${KEY}') === 'granted' ? 'granted' : 'denied';
        gtag('consent', 'default', { analytics_storage: c, ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
        gtag('js', new Date());
        gtag('config', '${GA_ID}', { anonymize_ip: true });
      `}</Script>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      {ask && (
        <div className="consent" role="dialog" aria-live="polite" aria-label="Cookies">
          <p>{text} <Link href={privacyHref}>{privacyLabel}</Link></p>
          <div className="consent-actions">
            <button type="button" className="btn-ghost" onClick={() => choose(false)}>{decline}</button>
            <button type="button" className="btn" onClick={() => choose(true)}>{accept}</button>
          </div>
        </div>
      )}
    </>
  );
}

// Footer link that reopens the cookie choice.
export function CookieSettings({ label }) {
  if (!GA_ID) return null;
  return <button type="button" className="link-btn" onClick={() => window.dispatchEvent(new Event('aiface-cookie-settings'))}>{label}</button>;
}
