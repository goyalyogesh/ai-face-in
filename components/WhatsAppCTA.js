// "Follow on WhatsApp" box. Hidden until NEXT_PUBLIC_WHATSAPP_CHANNEL is set.
import { WHATSAPP_CHANNEL } from '@/lib/site';
import { t } from '@/lib/i18n';

export default function WhatsAppCTA({ lang, band = false }) {
  if (!WHATSAPP_CHANNEL) return null;
  const s = t(lang);
  const inner = (
    <>
      <div>
        <h2>{s.waTitle}</h2>
        <p>{s.waText}</p>
      </div>
      <a className="btn btn-wa" href={WHATSAPP_CHANNEL} target="_blank" rel="noopener">{s.waButton}</a>
    </>
  );
  return band
    ? <section className="wa-band"><div className="wrap wa-band-inner">{inner}</div></section>
    : <aside className="wa-inline">{inner}</aside>;
}
