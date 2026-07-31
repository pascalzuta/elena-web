// Source content for the "The Mental Game Reset" ebook PDF.
//
// SWAP POINT for the manuscript. The full, finished 30-day manuscript lives
// beside this file as `scripts/manuscript.md` (the canonical source, kept in
// sync with the Head of Content's `manuscript` doc on the FIR-68 ebook issue).
// This module parses that markdown into the `BOOK` structure the typesetter in
// build-ebook.mjs consumes, and layers on the hand-tuned, design-critical bits
// (cover promise, the verbatim compliance scope page, the printable Reset Card,
// and the in-book loop-back plate) that are not part of the reading text.
//
// To ship a content revision: replace `scripts/manuscript.md` and re-run
// `npm run build:ebook`. The parser and the typesetter do not change.
//
// Zero dependencies: the parser is plain string handling, matching the zero-dep
// ethos of build-ebook.mjs. Kept framework-free so it ports as cleanly as
// src/advice.js. Compliance: the scope page mirrors the storefront disclosure
// byte-for-byte; nothing here promises a health outcome.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const MANUSCRIPT = readFileSync(join(here, "manuscript.md"), "utf8");

// ── Inline markup → runs ─────────────────────────────────────────────────────
// Turns a paragraph of markdown-ish text into what the typesetter wants: a plain
// string when there is no emphasis, or an array of runs [{ t, b?, i? }] carrying
// **bold** and *italic* spans (e.g. the "Breath. / Reset. / Refocus." lead-ins).
function inline(str) {
  const runs = [];
  let plain = "";
  let i = 0;
  const flush = () => {
    if (plain) {
      runs.push({ t: plain });
      plain = "";
    }
  };
  while (i < str.length) {
    if (str.startsWith("**", i)) {
      const end = str.indexOf("**", i + 2);
      if (end !== -1) {
        flush();
        runs.push({ t: str.slice(i + 2, end), b: true });
        i = end + 2;
        continue;
      }
    }
    if (str[i] === "*") {
      const end = str.indexOf("*", i + 1);
      if (end !== -1) {
        flush();
        runs.push({ t: str.slice(i + 1, end), i: true });
        i = end + 1;
        continue;
      }
    }
    plain += str[i++];
  }
  flush();
  if (runs.length === 0) return "";
  if (runs.length === 1 && !runs[0].b && !runs[0].i) return runs[0].t;
  return runs;
}

// ── Manuscript parser ────────────────────────────────────────────────────────
// A small line-oriented state machine. It pulls out exactly the reading text the
// PDF renders as flowing pages: the "How to Use This Book" front-matter page, the
// thirty day chapters (each with its The Point / The Court / What It Means
// sub-sections, its "Today's Reset" box, and Elena's closing line), and the
// epilogue. The title page, the standalone Reset Card, and the "Keep Playing"
// page are supplied as hand-tuned data below, so they are skipped here.
function parseManuscript(md) {
  const chapters = [];
  const frontMatter = [];
  let epilogue = null;

  let currentMovement = null;
  let pendingBlurb = null; // movement descriptor, assigned to that movement's first day
  let chapter = null;
  let target = null; // array we push paragraphs into, or "blurb", or null (skip)

  let buffer = "";
  const flushPara = () => {
    const text = buffer.trim().replace(/\s+/g, " ");
    buffer = "";
    if (!text) return;
    if (target === "blurb") {
      pendingBlurb = text.replace(/^\*|\*$/g, "").trim();
      return;
    }
    if (Array.isArray(target)) target.push(inline(text));
  };

  for (const raw of md.split("\n")) {
    const line = raw.replace(/\s+$/, ""); // drop trailing spaces (md hard breaks)

    const h1 = /^# (.+)$/.exec(line);
    if (h1) {
      flushPara();
      const title = h1[1].trim();
      if (title.startsWith("Movement")) {
        currentMovement = title;
        pendingBlurb = null;
        chapter = null;
        target = "blurb";
      } else if (title.startsWith("Epilogue")) {
        epilogue = { heading: title.replace(/^Epilogue\s*[—-]\s*/, ""), blocks: [] };
        chapter = null;
        target = epilogue.blocks;
      } else {
        // Title page, Reset Card, Keep Playing — provided as data below.
        chapter = null;
        target = null;
      }
      continue;
    }

    const h2 = /^## (.+)$/.exec(line);
    if (h2) {
      flushPara();
      const heading = h2[1].trim();
      if (/^Day\s/.test(heading)) {
        const dash = heading.indexOf(" — ");
        const day = dash === -1 ? heading : heading.slice(0, dash);
        const title = dash === -1 ? "" : heading.slice(dash + 3);
        chapter = { movement: currentMovement, day, title, blocks: [], resetBox: null, closing: null };
        if (pendingBlurb) {
          chapter.movementBlurb = pendingBlurb;
          pendingBlurb = null;
        }
        chapters.push(chapter);
        target = chapter.blocks;
      } else if (heading === "How to Use This Book") {
        const page = { heading, blocks: [] };
        frontMatter.push(page);
        chapter = null;
        target = page.blocks;
      } else {
        // Subtitle line, "Before You Step on Court" (its disclaimer is already
        // carried verbatim by the scope page below) — skip.
        chapter = null;
        target = null;
      }
      continue;
    }

    const h3 = /^### (.+)$/.exec(line);
    if (h3) {
      flushPara();
      const heading = h3[1].trim();
      if (chapter) {
        if (/^Today.?s Reset$/.test(heading)) {
          chapter.resetBox = { label: "Today's Reset", body: [] };
          target = chapter.resetBox.body;
        } else {
          chapter.blocks.push({ h: heading });
          target = chapter.blocks;
        }
      }
      continue;
    }

    const quote = /^>\s?(.*)$/.exec(line);
    if (quote) {
      flushPara();
      if (chapter) {
        let c = quote[1].replace(/\*\*[^*]*\*\*\s*/, ""); // drop the "Elena's Closing Words:" label
        c = c.trim().replace(/^[“"]/, "").replace(/[”"]$/, "").trim();
        if (c) chapter.closing = c;
      }
      continue;
    }

    if (line.trim() === "---" || line.trim() === "") {
      flushPara();
      continue;
    }

    // List items are each their own paragraph (keeps the "How to Use" rhythm).
    if (/^\s*(\d+\.|[-*])\s/.test(line)) {
      flushPara();
      buffer = line.trim();
      flushPara();
      continue;
    }

    buffer += (buffer ? " " : "") + line.trim();
  }
  flushPara();

  return { chapters, frontMatter, epilogue };
}

const parsed = parseManuscript(MANUSCRIPT);

export const BOOK = {
  title: "The Mental Game Reset",
  subtitle: "30 Days of Between-Points Thinking",
  author: "Elena",
  // The download is now the complete book, not a preview.
  edition: "The complete 30-day practice",

  // The one line on the box (ebook-concept §3). A skill you practice, never a
  // guaranteed outcome — this line does compliance work and voice work at once.
  promise:
    "Learn the twenty-five-second routine a pro uses to drop a bad point — and practice it, once a day, on the rest of your life.",

  // Front-matter scope page. Mirrors the storefront footer disclosure verbatim
  // (§5 of the monetization brief) plus the warm crisis routing from the
  // voice bible. Not medical or psychological treatment.
  scope: {
    heading: "A note on scope",
    body: [
      "The Mental Game Reset is a coaching and self-reflection resource, not medical or psychological treatment. It does not diagnose, treat, or cure any condition. If you're struggling, please reach out to a qualified professional.",
      "Some things are bigger than a coach in a chair. This is a practice for the normal bad day — the carried mistake, the harsh inner voice, the afternoon you can't get back. It is not a substitute for care, and it never pretends to be.",
    ],
  },

  // The 30 days, the "How to Use" page, and the epilogue come straight from the
  // manuscript so the reading text has a single source of truth.
  frontMatter: parsed.frontMatter,
  chapters: parsed.chapters,
  epilogue: parsed.epilogue,

  // Printable one-page artifact readers keep (ebook-concept §5/§6).
  resetCard: {
    title: "The Reset Card",
    subtitle: "Keep this in your wallet or on your fridge.",
    steps: [
      { name: "Breath", line: "One long exhale — longer out than in. Calmer follows the breath." },
      { name: "Reset", line: "Turn away. One small thing with your hands. File the last point." },
      { name: "Refocus", line: "Name the one next ball. Only that. Then go hit it." },
    ],
    questions: [
      "What just happened? (Name it once, then file it.)",
      "What's the one next ball?",
      "What small thing can my hands do right now?",
    ],
  },

  // In-book loop back to the funnel (funnel-spec §3.4). This is the full book's
  // closing invitation — no preview language. The handle is finalized by the
  // founder / IG account owner at launch; kept as a clearly marked placeholder
  // so we never ship an invented link. It is a one-line swap once it lands.
  loopBack: {
    heading: "Keep playing with Elena",
    body: [
      "If this book gave you a routine worth keeping, come back to the practice court.",
      "On Instagram I share short mental-game lessons from fifteen years on tour: the balls you don't have to return, the changeover you're allowed to take, the losing game you need to change, and what to do in the twenty-five seconds after a point goes wrong.",
      "Follow Elena on Instagram and send me the phrase NEXT POINT in a DM — tell me where you used the reset. Meeting, kitchen, car park, baseline. I read them.",
    ],
    ctaLabel: "Find Elena on Instagram",
    ctaHandle: "@handle — set at launch",
    signoff: "The book ends here. The practice does not.",
  },
};
