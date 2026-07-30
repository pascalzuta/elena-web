# Elena Web

Elena provides people with life advice derived from tennis. This is the
product's web app.

## Stack

**Vite + vanilla HTML/CSS/JavaScript.** No framework, no backend.

Why this stack:

- **Boring and maintainable by one person.** One dev dependency (`vite`), no
  framework churn, no server to operate. Anyone who knows basic web dev can
  work on it.
- **Static hosting.** `npm run build` emits plain static files in `dist/`,
  deployable to any static host (Netlify, Cloudflare Pages, GitHub Pages, an
  S3 bucket) — most have free tiers, so no spend without CEO sign-off.
- **Cheap to change later.** Content lives in `src/advice.js` as plain data.
  If Elena later needs a framework, CMS, or API, the content and styles port
  over; nothing here locks us in.
- **Vite over zero-tooling** because it gives a hot-reloading dev server,
  asset hashing, and minified production builds for near-zero configuration
  cost.

## Requirements

- Node.js 20+ (developed on Node 24)

## Run it

```bash
npm install        # once
npm run dev        # dev server with hot reload, http://localhost:5173
npm run build      # production build → dist/
npm run preview    # serve the production build locally
npm test           # build + smoke tests (Node's built-in test runner)
```

## Project layout

```
index.html              # homepage (entry point)
reset/index.html        # ebook storefront: "The Mental Game Reset" (/reset/)
src/main.js             # wires the UI to the advice data
src/advice.js           # advice content + pure logic (unit-tested)
src/style.css           # styles (clay/grass tennis palette)
src/reset.css           # storefront-only styles (same palette)
src/reset.js            # storefront wiring: CTA tracking, checkout, opt-in
src/storefront.js       # storefront config + pure funnel helpers (unit-tested)
vite.config.js          # multi-page build (adds /reset/)
test/smoke.test.js      # verifies build output + advice logic
test/storefront.test.js # funnel helpers + compliance/launch-gate guards
```

## Storefront (/reset) — free download funnel

v1 is a **free** download funnel (FIR-68): no payment, no checkout, no card
data. Success = somebody downloads the ebook, so the download click is the one
conversion event.

- **Primary action:** "Get the free book" → serves the ebook PDF. Every
  download link is built by `buildDownloadUrl` (`src/storefront.js`) with a
  `ref` + inbound UTM query, so downloads are attributable. `src/reset.js`
  fires a first-party event on click (`console.log`, and a same-origin
  `navigator.sendBeacon` when `STOREFRONT.beaconUrl` is set — no third-party
  trackers). Tracking never blocks the download.
- **Optional email:** the "notify me" field is collapsed by default and is
  **never** a wall — the book downloads with or without it. It posts to
  `STOREFRONT.emailOptInUrl` once the `{{EMAIL_OPTIN_URL}}` placeholder is
  wired; until then it says so honestly.
- **Copy** is filled from the `sales-page-copy` doc (FIR-24). The
  not-medical-advice disclosure in the footer is **verbatim per the
  monetization brief §5 — do not edit it**; `test/storefront.test.js` enforces
  it, the tracked CTAs, the download hook, and the served PDF.
- **Launch gate:** `STOREFRONT.launchLive` is `true` (FIR-68 is the founder's
  go-live authorization) — it links the storefront from the homepage — and the
  page is indexable (the `noindex` meta was removed).

### The ebook PDF

`npm run build:ebook` typesets `scripts/ebook-content.mjs` into
`public/the-mental-game-reset.pdf` (Vite copies it to the site root as the
download). It's a **zero-dependency** PDF writer (`scripts/build-ebook.mjs`)
using the standard Type1 fonts — deterministic output, no font files. `npm run
build` runs it automatically.

`ebook-content.mjs` is the **swap point** for the manuscript: it currently
carries the front matter, the publish-ready Day 1 chapter (the free preview),
the printable Reset Card, and the loop-back page. When the full manuscript
lands, replace/extend the `chapters` array and re-run — the typesetter and
download path don't change.

## Key decisions

1. **Single static page first.** The product is content-led; we validate the
   advice concept before adding accounts, personalization, or a backend.
2. **Content as data, not markup.** `ADVICE` in `src/advice.js` is a plain
   array so it can migrate to a CMS/API without rewriting the UI.
3. **Node's built-in test runner** instead of a test framework — one less
   dependency; the smoke test builds the site and asserts the output is sane.
4. **Deploy is a static-host drop.** `npm run build` emits `dist/` — plain
   static files deployable to any host. Two paths:
   - **Root host** (Netlify/Cloudflare Pages, a user GitHub Pages site): the
     default `npm run build` (base `/`) is ready as-is.
   - **Subpath host** (project GitHub Pages at `/<repo>/`): build with
     `VITE_BASE=/<repo>/ npm run build`. Asset paths, internal links (relative)
     and the download (`import.meta.env.BASE_URL`-aware) all follow the base.

   Going public still requires a founder-owned hosting account (per company
   policy), so the final publish step is founder-authorized (FIR-68).
