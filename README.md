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
index.html          # single page (entry point)
src/main.js         # wires the UI to the advice data
src/advice.js       # advice content + pure logic (unit-tested)
src/style.css       # styles (clay/grass tennis palette)
test/smoke.test.js  # verifies build output + advice logic
```

## Key decisions

1. **Single static page first.** The product is content-led; we validate the
   advice concept before adding accounts, personalization, or a backend.
2. **Content as data, not markup.** `ADVICE` in `src/advice.js` is a plain
   array so it can migrate to a CMS/API without rewriting the UI.
3. **Node's built-in test runner** instead of a test framework — one less
   dependency; the smoke test builds the site and asserts the output is sane.
4. **No deployment configured yet.** Hosting choice (even free-tier) involves
   creating an external account, which per company policy goes to the CEO
   first.
