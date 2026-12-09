'use client';
// Filters for the news list: search, topic, date range, India-only and sort order.
// Filtering happens in the browser on the stories the page already has, so results update instantly.
// The choices are kept in the address (?topic=Jobs&sort=oldest ...) so a filtered view can be shared.
import { useEffect, useMemo, useState } from 'react';
import NewsCard from '@/components/NewsCard';
import { topicLabel } from '@/lib/topics';
import { t } from '@/lib/i18n';

const RANGES = ['', '1', '7', '30'];
const DEFAULTS = { q: '', topic: '', range: '', sort: 'newest', india: false };

function readUrl() {
  const p = new URLSearchParams(window.location.search);
  return {
    q: p.get('q') || '',
    topic: p.get('topic') || '',
    range: RANGES.includes(p.get('range')) ? p.get('range') : '',
    sort: p.get('sort') === 'oldest' ? 'oldest' : 'newest',
    india: p.get('india') === '1',
  };
}

function writeUrl(f) {
  const p = new URLSearchParams();
  if (f.q) p.set('q', f.q);
  if (f.topic) p.set('topic', f.topic);
  if (f.range) p.set('range', f.range);
  if (f.sort !== 'newest') p.set('sort', f.sort);
  if (f.india) p.set('india', '1');
  const qs = p.toString();
  window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname);
}

export default function NewsFilters({ items, lang, showIndia = true }) {
  const s = t(lang).filters;
  const rangeLabel = { '': s.anyTime, 1: s.day, 7: s.week, 30: s.month };
  const [f, setF] = useState(DEFAULTS);
  const set = (patch) => setF((prev) => { const next = { ...prev, ...patch }; writeUrl(next); return next; });

  useEffect(() => { setF(readUrl()); }, []);

  // Topics that appear in these stories, most common first.
  const topics = useMemo(() => {
    const count = {};
    items.forEach((i) => i.topics?.forEach((x) => { count[x] = (count[x] || 0) + 1; }));
    return Object.entries(count).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([x, n]) => ({ x, n }));
  }, [items]);

  const shown = useMemo(() => {
    const words = f.q.toLowerCase().split(/\s+/).filter(Boolean);
    const since = f.range ? Date.now() - Number(f.range) * 86400e3 : 0;
    const list = items.filter((i) => {
      if (f.topic && !i.topics?.includes(f.topic)) return false;
      if (f.india && !i.indian) return false;
      if (since && new Date(i.sourcePublishedAt).getTime() < since) return false;
      if (words.length) {
        const text = `${i.title} ${i.summary} ${i.source?.name || ''} ${(i.topics || []).map((x) => topicLabel(x, lang)).join(' ')}`.toLowerCase();
        if (!words.every((w) => text.includes(w))) return false;
      }
      return true;
    });
    const dir = f.sort === 'oldest' ? 1 : -1;
    return list.sort((a, b) => dir * (new Date(a.sourcePublishedAt) - new Date(b.sourcePublishedAt)));
  }, [items, f, lang]);

  const active = f.q || f.topic || f.range || f.india || f.sort !== 'newest';
  const clear = () => { setF(DEFAULTS); writeUrl(DEFAULTS); };

  return (
    <>
      <div className="filters" role="search" aria-label={s.label}>
        <div className="filters-row">
          <label className="filter-search">
            <span className="sr-only">{s.searchLabel}</span>
            <input type="search" placeholder={s.search} value={f.q} onChange={(e) => set({ q: e.target.value })} />
          </label>
          <label className="filter-select">
            <span>{s.date}</span>
            <select value={f.range} onChange={(e) => set({ range: e.target.value })}>
              {RANGES.map((r) => <option key={r} value={r}>{rangeLabel[r]}</option>)}
            </select>
          </label>
          <label className="filter-select">
            <span>{s.sort}</span>
            <select value={f.sort} onChange={(e) => set({ sort: e.target.value })}>
              <option value="newest">{s.newest}</option>
              <option value="oldest">{s.oldest}</option>
            </select>
          </label>
          {showIndia && (
            <label className="filter-check">
              <input type="checkbox" checked={f.india} onChange={(e) => set({ india: e.target.checked })} />
              <span>{s.indiaOnly}</span>
            </label>
          )}
        </div>
        {topics.length > 1 && (
          <div className="filter-topics" role="group" aria-label={s.topic}>
            <button type="button" className="chip" aria-pressed={!f.topic} onClick={() => set({ topic: '' })}>{s.allTopics}</button>
            {topics.map(({ x, n }) => (
              <button key={x} type="button" className="chip" aria-pressed={f.topic === x} onClick={() => set({ topic: f.topic === x ? '' : x })}>
                {topicLabel(x, lang)} <span className="chip-n">{n}</span>
              </button>
            ))}
          </div>
        )}
        <p className="filter-status" aria-live="polite">
          {active ? s.showing(shown.length, items.length) : s.count(items.length)}
          {active && <button type="button" className="filter-clear" onClick={clear}>{s.clear}</button>}
        </p>
      </div>
      {shown.length
        ? <div className="list">{shown.map((i) => <NewsCard key={i.slug} item={i} lang={lang} />)}</div>
        : <p className="notice">{s.none} <button type="button" className="filter-clear" onClick={clear}>{s.clear}</button></p>}
    </>
  );
}
