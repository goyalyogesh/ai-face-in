// "Been scammed? Act now": official reporting routes (checked 8 December 2026:
// 1930 helpline and cybercrime.gov.in run by I4C, Ministry of Home Affairs; Chakshu on Sanchar Saathi, DoT).
import { t } from '@/lib/i18n';

export default function HelplineBox({ lang, compact = false }) {
  const s = t(lang);
  return (
    <aside className={compact ? 'helpline helpline-compact' : 'helpline'} aria-labelledby={`help-${compact ? 'c' : 'f'}`}>
      <h2 id={`help-${compact ? 'c' : 'f'}`}>{s.helpTitle}</h2>
      <ol>
        {s.help.map(([title, text, link]) => (
          <li key={link}>
            <a href={link} {...(link.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}><strong>{title}</strong></a>
            {!compact && <span>{text}</span>}
          </li>
        ))}
      </ol>
      <p className="helpline-note">{s.helpNote}</p>
    </aside>
  );
}
