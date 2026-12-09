'use client';
// Shown only if a page cannot load and there is no saved copy to fall back on (for example,
// WordPress is briefly down on a page that has never been cached).
import { useParams } from 'next/navigation';
import { t } from '@/lib/i18n';

export default function Error({ reset }) {
  const s = t(useParams()?.lang);
  return (
    <div className="wrap narrow section">
      <h1 className="page-title">{s.errorTitle}</h1>
      <p>{s.errorText}</p>
      <p><button type="button" className="btn" onClick={() => reset()}>{s.tryAgain}</button></p>
    </div>
  );
}
