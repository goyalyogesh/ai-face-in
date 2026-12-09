'use client';
// "Check a claim" form: posts to /api/check and shows the verdict with its sources.
import { useEffect, useRef, useState } from 'react';

const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

// Loads Cloudflare's script once and resolves with window.turnstile.
function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  return new Promise((resolve, reject) => {
    let tag = document.querySelector(`script[src="${SCRIPT}"]`);
    if (!tag) { tag = document.createElement('script'); tag.src = SCRIPT; tag.async = true; document.head.appendChild(tag); }
    tag.addEventListener('load', () => resolve(window.turnstile));
    tag.addEventListener('error', reject);
  });
}

// `m` is the plain-text dictionary t(lang).check (strings only, so it can be passed from the server).
export default function CheckForm({ siteKey = '', lang = 'hi', m }) {
  const [claim, setClaim] = useState('');
  const [state, setState] = useState({ status: 'idle' });
  const [token, setToken] = useState('');
  const [humanError, setHumanError] = useState(false);
  const box = useRef(null);
  const widget = useRef(null);

  // Human check (Cloudflare Turnstile). Usually passes on its own; sometimes asks for one click.
  useEffect(() => {
    if (!siteKey) return;
    let cancelled = false;
    loadTurnstile().then((ts) => {
      if (cancelled || !box.current || widget.current !== null) return;
      widget.current = ts.render(box.current, {
        sitekey: siteKey, action: 'factcheck', theme: 'light', size: 'flexible',
        callback: (t) => { setToken(t); setHumanError(false); },
        'expired-callback': () => setToken(''),
        'error-callback': () => { setToken(''); setHumanError(true); },
      });
    }).catch(() => setHumanError(true));
    return () => {
      cancelled = true;
      if (widget.current !== null && window.turnstile) { window.turnstile.remove(widget.current); widget.current = null; }
    };
  }, [siteKey]);

  // A token works only once, so get a fresh one after each check.
  function resetHuman() {
    setToken('');
    if (widget.current !== null && window.turnstile) window.turnstile.reset(widget.current);
  }

  async function submit(e) {
    e.preventDefault();
    const website = e.currentTarget.elements.website?.value || '';
    setState({ status: 'loading' });
    try {
      let res = await fetch('/api/check', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ claim, website, token, lang }) });
      resetHuman();
      let data = await res.json();
      // Checks run in the background: poll until the result is ready (up to about 2.5 minutes).
      const id = data.id;
      for (let i = 0; res.ok && data.status === 'running'; i++) {
        if (i >= 50) { setState({ status: 'error', message: m.tooLong }); return; }
        await new Promise((r) => setTimeout(r, 3000));
        res = await fetch(`/api/check?id=${encodeURIComponent(id)}&lang=${lang}`);
        data = await res.json();
      }
      setState(res.ok ? { status: 'done', data } : { status: 'error', message: data.error || m.errFailed });
    } catch {
      resetHuman();
      setState({ status: 'error', message: m.unreachable });
    }
  }

  const d = state.data;
  return (
    <div className="checker">
      <form onSubmit={submit}>
        <label htmlFor="claim">{m.label}</label>
        <textarea id="claim" value={claim} onChange={(e) => setClaim(e.target.value)} maxLength={300} rows={3} required minLength={10}
          placeholder={m.placeholder} />
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
        {siteKey && <div className="human" ref={box} />}
        {humanError && <p className="notice">{m.humanError}</p>}
        <div className="checker-row">
          <span className="count">{claim.length}/300</span>
          <button className="btn" type="submit" disabled={state.status === 'loading' || claim.trim().length < 10 || (siteKey && !token)}>
            {state.status === 'loading' ? m.loading : siteKey && !token ? m.verifying : m.button}
          </button>
        </div>
        {state.status === 'idle' && (
          <p className="examples">{m.tryLabel} {m.examples.map((x) => <button key={x} type="button" className="chip" onClick={() => setClaim(x)}>{x}</button>)}</p>
        )}
      </form>

      <div aria-live="polite">
        {state.status === 'loading' && <p className="checking">{m.checking}</p>}
        {state.status === 'error' && <p className="notice">{state.message}</p>}
        {state.status === 'done' && d.notAi && <p className="notice">{m.notAi}</p>}
        {state.status === 'done' && !d.notAi && (
          <div className={`verdict verdict-${d.verdict}`}>
            <p className="verdict-label">{d.label}</p>
            <p className="verdict-head">{d.headline}</p>
            <p>{d.explanation}</p>
            {d.sources?.length > 0 && (
              <>
                <h3>{m.sources}</h3>
                <ul>{d.sources.map((s) => <li key={s.url}><a href={s.url} rel="nofollow noopener" target="_blank">{s.title}</a></li>)}</ul>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
