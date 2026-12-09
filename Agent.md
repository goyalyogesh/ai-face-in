# aiface.in — project notes

India-focused sister site of aiface.ca. Separate codebase. Hindi (default, at `/`) + English (`/en`).
Owner reviews all Hindi guides before publishing. Owner time budget: a few hours a week.

## Stack
- Next.js 16 App Router (JS), `next build --webpack`, Node 22. Pages live under `app/[lang]`.
- `next.config.mjs`: root URLs rewrite to `/hi/...`; `/hi/...` redirects to the root path.
- Content: headless WordPress at aiface.in/cms (not set up yet). Without `WP_URL`, data comes from local JSON in `data/`.
- One WP post per language: Hindi slug `x`, English slug `x-en`. Categories `News (Hindi)`/`news-hi`, `News (English)`/`news-en`, `Learn (...)`, `Scams (...)`.
- Claude: Haiku screens stories, Opus writes both languages in one call (`lib/summarize.js`, `lib/guides.js`).

## Commands
- `npm run ingest -- --preview` — fetch feeds and show what would be published (no writes).
- `node --env-file=.env.local scripts/ingest.mjs` — real run.
- `node --env-file=.env.local scripts/content.mjs scams "topic" --facts docs/explainer-facts/scams-common.txt` — draft a guide (saved as draft).
- `node --env-file=.env.local scripts/content.mjs usage 7` — Claude cost for last 7 days.
- Cron (daily): `curl -s -H "Authorization: Bearer $CRON_SECRET" https://aiface.in/api/cron/ingest`

## Env vars
ANTHROPIC_API_KEY, WP_URL, WP_USER, WP_APP_PASSWORD, CRON_SECRET, NEXT_PUBLIC_WHATSAPP_CHANNEL (optional), INGEST_MAX_PER_RUN (default 12).

## Hindi style
Everyday spoken Hindi (BBC Hindi / Amar Ujala register). "AI" in Latin letters. Brands and abbreviations in Latin. Common English loanwords in Devanagari (ऐप, फ़ोन, डेटा).

## Verified facts (checked 8 Dec 2026)
- 1930 national cyber crime helpline; cybercrime.gov.in portal (I4C, MHA).
- Chakshu at sancharsaathi.gov.in for suspected fraud calls/messages (DoT).
- I4C: police/CBI/ED never arrest on video calls; "digital arrest" does not exist in law.
- IT Rules amendment on AI-content labelling in force 20 Feb 2026. DPDP Rules notified 13 Nov 2025.

## Share images
Satori cannot shape Devanagari, so Hindi pages use static `public/og-hi.png`; English stories use `/og/[slug]`.
Sources for the static images: `public/og-src/*.html` (screenshot at 1200x630).

## Live setup (Hostinger account u178721135, order 1010489094)
- Launched 8 Dec 2026. Website type headless WordPress; WordPress install id 31970258 at https://aiface.in/cms (admin `thegoyalyogesh`).
- Application password `aiface-in-ingest` is used by the pipeline (WordPress → Users → Profile → Application Passwords).
- Deploy: a push to `main` on GitHub (`goyalyogesh/ai-face-in`) publishes. Hostinger builds aiface.in on every push (linked 9 December 2026; nodejs, appType next, Node 22, npm, build, .next). Build locally first; after a push, poll `hosting_get-deployment` (domain aiface.in) and check the live pages.
- Env vars and the daily cron job are set by the owner in hPanel (values are in local `.env.local`).

## Not done yet (needs owner)
- WhatsApp Channel.
- Domain `aiface.in` expires 10 Feb 2027: turn on auto-renew or renew for several years in hPanel (check first whether the plan's free domain covers it).
- Feeds that block us: Business Standard, Moneycontrol, NBT, Aaj Tak, Jagran, Live Hindustan, Zee, News18.

## Features added 9 Dec 2026
- **Fact-check** `/fact-check`: `lib/factcheck.js` + `app/api/check/route.js`. Haiku with web search; claims about AI or online scams; answers in the page language; refuses accusations against named people. Limits 5/hour per IP, 100/day. Turnstile human check when TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY are set (add aiface.in to the aiface.ca widget's hostnames in Cloudflare).
- **Tools** `/tools`: `lib/tools.js`, `npm run content -- tools ["Name" ...] [--publish]`. Categories "Tools (Hindi/English)".
- **Hindi audio** (Sarvam Bulbul, `lib/tts.js`): MP3 made once per article, uploaded to WordPress media, address saved as `audio` in the meta block. New stories get audio in the daily run when SARVAM_API_KEY is set; `npm run content -- audio` fills in any published Hindi post without it. Voice: SARVAM_SPEAKER (default priya).
- Pages are rendered on first visit, not at build (the hosting database refuses connections during builds).
- Google Analytics G-JBPPW5NYY9 (consent mode). Search Console verified by DNS TXT.

## Checkpoint: June 2027

The site is a 6-month experiment (agreed 9 December 2026), reviewed together with aiface.ca. Running cost: Claude API credits for the daily news run plus Sarvam audio (about 1 rupee per 50 characters; check the Sarvam dashboard), hosting shared with aiface.ca, and part of the owner's 2–3 hours a week. Keep the domain whatever the decision: it is cheap and the name is hard to get back.

In June 2027, check GA4 (visitors from India), Search Console (clicks and impressions, last 3 months), fact-check use, and cost (`npm run content -- usage 30` for Claude; Sarvam dashboard for audio), then decide:

| Result by June 2027 | Decision |
|---|---|
| 2,000+ visitors a month, or Search Console clicks growing three months in a row, or 300+ WhatsApp Channel followers | Keep going and invest more (more guides, more Indian languages) |
| Some growth, but below that | Autopilot: daily news only, no new guides or tools; consider turning off audio for new stories |
| Almost no visitors | Stop the daily cron job and leave the existing pages online (near-zero cost, pages keep collecting search traffic) |
