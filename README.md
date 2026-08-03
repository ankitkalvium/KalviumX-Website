# KalviumX Website

The marketing and operations website for **KalviumX** -- enterprise engineering intern hiring from Kalvium's work-integrated B.Tech ecosystem.

Companies share a JD, get a pre-assessed, mentor-managed intern shortlist in days. The site handles discovery, pilot intake, and CRM push to Zoho. All captured data lands in a Google Sheet, which the team works from directly.

**Live:** [kalvium-x-website.vercel.app](https://kalvium-x-website.vercel.app)

---

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Data storage | Google Sheets (one tab per table, via `src/lib/repo/*`) |
| Blog | Sheets-backed posts (`src/lib/repo/posts.ts`). Currently disabled, see `src/lib/blog-enabled.ts` |
| CRM | Zoho CRM (India DC) via REST API |
| Analytics | PostHog |
| Scheduling | Cal.com embed |
| Hosting | Vercel (auto-deploy on push to `main`) |

---

## Project structure

```
src/
  app/                   Next.js App Router pages and API routes
    api/                 Server-side API routes (lead, cal webhook, cron, blog)
    blog/                Public blog (HTML-import + simple structured posts)
  components/
    layout/              Navbar, Footer, SiteShell
    sections/            Page section components (Hero, CTA, FAQ, etc.)
    ui/                  Shared UI primitives (Button, SectionHeading, etc.)
    blog/                Blog-specific components (FullPageHtmlRenderer, SimpleBodyRenderer)
  lib/
    data.ts              Nav links and role data
    css-scope.ts         PostCSS selector scoping for imported HTML blog posts
    html-to-post.ts      HTML parsing and SEO extraction for blog imports
    zoho.ts              Zoho CRM API client (lead upsert with dedup)
    lead-validation.ts   Email validation, bot detection, rate limiting
    repo/                Google Sheets-backed data layer -- one file per table
      _sheets.ts         Shared Sheets API client (JWT auth, read/write/ensureTab)
      posts.ts           Blog posts (title/excerpt/body or fullPageHtml)
      leads.ts, students.ts, meetings.ts, opportunities.ts
public/
  images/brand/          Logo and mark assets -- always use these, never recreate in code
scripts/                 Google Apps Script for student sheet sync, smoke tests
```

---

## Getting started

### Prerequisites

- Node.js 20+
- A Google Cloud service account with Sheets API access, and a Google Sheet shared with it (Editor role)
- Zoho CRM account with API access

### Install

```bash
npm install
```

### Environment variables

Copy `.env.example` to `.env.local` and fill in the values:

```bash
cp .env.example .env.local
```

Key variables:

| Variable | Required | Purpose |
|---|---|---|
| `GOOGLE_SHEETS_SPREADSHEET_ID` | Yes | The spreadsheet every `src/lib/repo/*` module reads/writes |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | Yes | Service account credentials (JSON), Editor access on that spreadsheet |
| `ZOHO_CLIENT_ID` / `ZOHO_CLIENT_SECRET` / `ZOHO_REFRESH_TOKEN` | Yes | CRM lead push |
| `GEMINI_API_KEY` | Yes | Ticker pipeline |
| `CAL_WEBHOOK_SECRET` | Recommended | Cal.com booking webhook verification |
| `CRON_SECRET` | Recommended | Protects cron endpoint from public calls |
| `STUDENT_SHEET_SYNC_SECRET` | Yes (for sheet sync) | Apps Script shared secret |

### Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).


---

## Key features

### Lead intake

- `/start-a-pilot` -- public JD intake form
- Validated with free-email-domain block, honeypot, and IP rate limiting
- Pushed to Zoho CRM as a Lead with dedup (search-then-upsert)
- Transactional confirmation email via Brevo

### Blog

- Posts live in a "Posts" tab in the same Google Sheet as everything else (`src/lib/repo/posts.ts`) -- no CMS vendor, deliberately left open for whatever integration is picked next
- Two content shapes: a complete standalone `fullPageHtml` document (HTML importer), or a plain array of typed blocks (`SimpleBlock`: h2/h3/p/blockquote/bullet-list/number-list) rendered by `SimpleBodyRenderer`
- Imported post CSS is scoped server-side via PostCSS (`src/lib/css-scope.ts`) to prevent style leaks into the global page chrome
- Draft/publish workflow: the `published` column controls public visibility
- Cover image: plain URL only (paste a link, or commit an image under `public/images/blog/`)

### Working with captured data

There is no admin UI. Everything the site captures is written straight to the
Google Sheet and the team works from there directly:

| Tab | Written by |
|---|---|
| `Leads` | `/api/lead` (the JD intake form) |
| `Opportunities` | `/api/opportunity-intake` (the KAL AI widget) |
| `Meetings` | `/api/cal-webhook` (Cal.com booking lifecycle) |
| `Students` | `/api/integrations/student-sheet-sync` (Apps Script trigger on the student tracker) |
| `Posts` | Blog content, currently disabled while the blog is rebuilt |

Statuses (for example an inbound's `pending` / `reviewed` / `rejected`) are plain
text columns, so triage is done by editing the cell. Missing tabs are recreated
automatically on first write, so the sheet is self-healing.

### Cal.com integration

- "Let's Talk" button in Navbar and Footer opens a Cal.com booking overlay
- Booking confirmation triggers a PostHog event (`booking_confirmed`)
- Webhook at `/api/cal-webhook` receives booking payloads (HMAC verified)

---

## Deploy

Vercel auto-deploys `main`. To deploy manually:

```bash
vercel --prod
```

Environment variables are managed in the Vercel dashboard. Add new vars with:

```bash
vercel env add VARIABLE_NAME
```

---

## Design system

See [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) for the full visual language reference: colour tokens, typography scale, spacing system, component variants, layout patterns, and brand asset usage.

**Every contributor must read this before touching any UI.**

---

## Contributing

1. Branch from `main`
2. Follow the design system -- colour tokens, component variants, section rhythm
3. No em dashes in any copy, ever
4. Run `npm run build` before opening a PR -- type errors block deploy
5. Never add an unauthenticated write endpoint -- public API routes must stay validated and rate limited

---

## Team

Built and maintained by the KalviumX team.
For access to the Vercel project, Google Sheet, or Zoho API credentials, contact Ankit Singh (`ankit.singh@kalvium.com`).

**GitHub org:** [github.com/Kalvi-Education/kalviumx](https://github.com/Kalvi-Education/kalviumx)
