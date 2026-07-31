// Typesets BOOK (scripts/ebook-content.mjs) into a clean, branded PDF and
// writes it to public/the-mental-game-reset.pdf, which Vite copies to the site
// root so /reset serves it as the free download.
//
// Zero runtime dependencies: a small PDF writer built on the 14 standard Type1
// fonts (no font files to embed) and WinAnsi encoding. Deterministic output —
// no dates or randomness — so `npm run build` is reproducible and the tests
// can assert on the artifact.
//
// Run: `npm run build:ebook` (also runs automatically before `npm run build`).

import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BOOK } from "./ebook-content.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// ── Brand palette — "The Members' Club" (mirrors DESIGN.md / src/style.css) ────
// The page ground is deep lawn-green; text is ivory + brass-gold. Cream "linen"
// panels — the "Today's Reset" boxes, the Reset Card, and the loop-back plate —
// are the contrast moments, carrying dark ink on near-white. GRASS stays green
// (page ground and on-cream accents); CLAY stays the brass thread; the ivory/
// gold-bright/muted-ivory tokens are the on-green text set.
const INK = [0.125, 0.149, 0.11]; // #20261C — text on cream panels
const IVORY = [0.98, 0.965, 0.925]; // #FAF6EC — primary text on green
const MUTED_IVORY = [0.796, 0.839, 0.78]; // #CBD6C7 — labels/captions on green
const MUTED_INK = [0.361, 0.333, 0.29]; // #5C554A — secondary text on cream
const GRASS = [0.043, 0.267, 0.161]; // #0B4429 lawn green — the page ground
const GREEN_DEEP = [0.027, 0.149, 0.09]; // #072617 deeper inset fills
const GREEN_LIFT = [0.059, 0.325, 0.204]; // #0F5334 lifted panel
const PURPLE = [0.243, 0.118, 0.357]; // #3E1E5B the deep guest accent
const GOLD = [0.769, 0.635, 0.369]; // #C4A25E — the brass thread
const GOLD_BRIGHT = [0.847, 0.737, 0.494]; // #D8BC7E — bright brass, on green
const CLAY = GOLD; // legacy alias for the accent thread
const BOX = [0.949, 0.918, 0.847]; // #F2EAD8 warm cream linen panel
const CREAM = [1, 0.992, 0.969]; // #FFFDF7 near-white panel
const LINE = [0.847, 0.788, 0.651]; // #D8C9A6 gold hairline on cream
const HAIR = [0.435, 0.365, 0.204]; // dim brass hairline on green
const PAPER = [0.043, 0.267, 0.161]; // page ground — the drenched green
const WHITE = [1, 1, 1];

// ── Page geometry — narrow, phone-readable workbook ──────────────────────────
const PW = 432;
const PH = 648;
const MARGIN = 54;
const CW = PW - MARGIN * 2;

// Fonts: F1 Times-Roman, F2 Times-Bold, F3 Times-Italic, F4 Helvetica-Bold.
const FONT = { roman: "F1", bold: "F2", italic: "F3", sans: "F4" };

// ── Times-Roman AFM advance widths (per 1000 em) for the printable ASCII range,
// plus the handful of WinAnsi punctuation we emit. Used for line-breaking so
// text never overflows the column. Bold/sans get a safety multiplier below.
const W = {
  " ": 250, "!": 333, '"': 408, "#": 500, $: 500, "%": 833, "&": 778, "'": 180,
  "(": 333, ")": 333, "*": 500, "+": 564, ",": 250, "-": 333, ".": 250, "/": 278,
  "0": 500, "1": 500, "2": 500, "3": 500, "4": 500, "5": 500, "6": 500, "7": 500,
  "8": 500, "9": 500, ":": 278, ";": 278, "<": 564, "=": 564, ">": 564, "?": 444,
  "@": 921, A: 722, B: 667, C: 667, D: 722, E: 611, F: 556, G: 722, H: 722, I: 333,
  J: 389, K: 722, L: 611, M: 889, N: 722, O: 722, P: 556, Q: 722, R: 667, S: 556,
  T: 611, U: 722, V: 722, W: 944, X: 722, Y: 722, Z: 611, "[": 333, "\\": 278,
  "]": 333, "^": 469, _: 500, "`": 333, a: 444, b: 500, c: 444, d: 500, e: 444,
  f: 333, g: 500, h: 500, i: 278, j: 278, k: 500, l: 278, m: 778, n: 500, o: 500,
  p: 500, q: 500, r: 333, s: 389, t: 278, u: 500, v: 500, w: 722, x: 500, y: 500,
  z: 444, "{": 480, "|": 200, "}": 480, "~": 541,
  // curly quotes, dashes, ellipsis, guillemet (arrow stand-in)
  "‘": 333, "’": 333, "“": 444, "”": 444,
  "–": 500, "—": 1000, "…": 1000, "»": 500,
};

function runWidth(str, size, font) {
  let units = 0;
  for (const ch of str) units += W[ch] ?? 500;
  let w = (units / 1000) * size;
  // Times-Bold and Helvetica-Bold run wider than Times-Roman; pad so wrapping
  // stays conservative (short lines are fine, overflow is not).
  if (font === FONT.bold) w *= 1.06;
  else if (font === FONT.sans) w *= 1.18;
  return w;
}

// Map a JS string to WinAnsi bytes (as a latin1 string), so the standard fonts
// render curly quotes, em/en dashes, ellipsis and our arrow stand-in.
const WINANSI = {
  "‘": 0x91, "’": 0x92, "“": 0x93, "”": 0x94,
  "–": 0x96, "—": 0x97, "…": 0x85, "→": 0xbb, "»": 0xbb,
};
function toWinAnsi(str) {
  let out = "";
  for (const ch of str) {
    const code = ch.codePointAt(0);
    if (code <= 0x7f) out += ch;
    else if (WINANSI[ch] != null) out += String.fromCharCode(WINANSI[ch]);
    else if (code <= 0xff) out += ch;
    else out += "?";
  }
  return out;
}
function pdfEscape(str) {
  return toWinAnsi(str).replace(/[\\()]/g, "\\$&");
}

// ── PDF object plumbing ──────────────────────────────────────────────────────
const objects = []; // 1-based; objects[i] is the raw body of object i+1
function addObject(body) {
  objects.push(body);
  return objects.length;
}

// ── A page = one content stream we append drawing operators to ───────────────
const pages = [];
let ops = null;
function newPage(bg = PAPER) {
  ops = [];
  pages.push(ops);
  // Paper background.
  rect(0, 0, PW, PH, { fill: bg });
}
function op(s) {
  ops.push(s);
}
function fmt(n) {
  return Number(n.toFixed(2)).toString();
}
function setFill([r, g, b]) {
  op(`${fmt(r)} ${fmt(g)} ${fmt(b)} rg`);
}
function setStroke([r, g, b]) {
  op(`${fmt(r)} ${fmt(g)} ${fmt(b)} RG`);
}
// yTop is measured from the top of the page; convert to PDF's bottom-left origin.
function Y(yTop) {
  return PH - yTop;
}
function rect(x, yTop, w, h, { fill, stroke, lineWidth = 1 } = {}) {
  if (fill) {
    setFill(fill);
    op(`${fmt(x)} ${fmt(Y(yTop + h))} ${fmt(w)} ${fmt(h)} re f`);
  }
  if (stroke) {
    setStroke(stroke);
    op(`${fmt(lineWidth)} w ${fmt(x)} ${fmt(Y(yTop + h))} ${fmt(w)} ${fmt(h)} re S`);
  }
}
function line(x1, y1, x2, y2, color = LINE, lineWidth = 1) {
  setStroke(color);
  op(`${fmt(lineWidth)} w ${fmt(x1)} ${fmt(Y(y1))} m ${fmt(x2)} ${fmt(Y(y2))} l S`);
}
function circle(cx, cyTop, r, { fill, stroke, lineWidth = 1 } = {}) {
  const cy = Y(cyTop);
  const k = 0.5523 * r;
  if (fill) setFill(fill);
  if (stroke) setStroke(stroke);
  op(`${fmt(cx + r)} ${fmt(cy)} m`);
  op(`${fmt(cx + r)} ${fmt(cy + k)} ${fmt(cx + k)} ${fmt(cy + r)} ${fmt(cx)} ${fmt(cy + r)} c`);
  op(`${fmt(cx - k)} ${fmt(cy + r)} ${fmt(cx - r)} ${fmt(cy + k)} ${fmt(cx - r)} ${fmt(cy)} c`);
  op(`${fmt(cx - r)} ${fmt(cy - k)} ${fmt(cx - k)} ${fmt(cy - r)} ${fmt(cx)} ${fmt(cy - r)} c`);
  op(`${fmt(cx + k)} ${fmt(cy - r)} ${fmt(cx + r)} ${fmt(cy - k)} ${fmt(cx + r)} ${fmt(cy)} c`);
  if (fill && stroke) op(`${fmt(lineWidth)} w B`);
  else if (fill) op("f");
  else op(`${fmt(lineWidth)} w S`);
}
// Draw a single line of text with the baseline at yTop.
function text(x, yTop, str, { font = FONT.roman, size = 11, color = INK } = {}) {
  setFill(color);
  op(`BT /${font} ${fmt(size)} Tf ${fmt(x)} ${fmt(Y(yTop))} Td (${pdfEscape(str)}) Tj ET`);
}
function textCentered(cx, yTop, str, opts = {}) {
  const w = runWidth(str, opts.size ?? 11, opts.font ?? FONT.roman);
  text(cx - w / 2, yTop, str, opts);
}

// ── Rich word-wrap over runs [{ t, b?, i? }] ─────────────────────────────────
function runsToTokens(runs, size) {
  const tokens = [];
  for (const run of runs) {
    const font = run.b ? FONT.bold : run.i ? FONT.italic : FONT.roman;
    const pieces = run.t.split(/(\s+)/);
    for (const p of pieces) {
      if (p === "") continue;
      const space = /^\s+$/.test(p);
      tokens.push({ text: space ? " " : p, space, font, w: runWidth(space ? " " : p, size, font) });
    }
  }
  return tokens;
}
function wrapTokens(tokens, maxWidth) {
  const lines = [];
  let cur = [];
  let curW = 0;
  for (const tk of tokens) {
    if (tk.space) {
      if (cur.length === 0) continue; // no leading spaces
      cur.push(tk);
      curW += tk.w;
      continue;
    }
    if (curW + tk.w > maxWidth && cur.length) {
      // drop a trailing space before wrapping
      while (cur.length && cur[cur.length - 1].space) {
        curW -= cur.pop().w;
      }
      lines.push(cur);
      cur = [];
      curW = 0;
    }
    cur.push(tk);
    curW += tk.w;
  }
  if (cur.length) {
    while (cur.length && cur[cur.length - 1].space) cur.pop();
    lines.push(cur);
  }
  return lines;
}
function drawLine(x, yTop, lineTokens, size, color) {
  let cx = x;
  for (const tk of lineTokens) {
    text(cx, yTop, tk.text, { font: tk.font, size, color });
    cx += tk.w;
  }
}

// ── Flowing layout with automatic page breaks ────────────────────────────────
let cursor = 0; // current yTop
const CONTENT_TOP = MARGIN + 24;
const CONTENT_BOTTOM = PH - MARGIN;

function ensureSpace(h) {
  if (cursor + h > CONTENT_BOTTOM) {
    newPage();
    cursor = CONTENT_TOP;
    return true;
  }
  return false;
}
function paragraph(blockOrRuns, { size = 11, leading = 16, color = INK, gap = 8, indent = 0 } = {}) {
  const runs = typeof blockOrRuns === "string" ? [{ t: blockOrRuns }] : blockOrRuns;
  const tokens = runsToTokens(runs, size);
  const lines = wrapTokens(tokens, CW - indent);
  for (let i = 0; i < lines.length; i++) {
    ensureSpace(leading);
    cursor += leading;
    drawLine(MARGIN + indent, cursor, lines[i], size, color);
  }
  cursor += gap;
}

// ── Measure a wrapped block's height (for pre-sized boxes) ────────────────────
function measureBlock(blockOrRuns, size, leading, maxWidth) {
  const runs = typeof blockOrRuns === "string" ? [{ t: blockOrRuns }] : blockOrRuns;
  return wrapTokens(runsToTokens(runs, size), maxWidth).length * leading;
}

// ── A plain flowing text page (scope / front matter / epilogue) ───────────────
// One heading + a gold rule + flowing paragraphs (strings or runs). Used for the
// non-chapter reading pages so they share one look.
function flowPage(heading, blocks, kicker) {
  newPage();
  cursor = CONTENT_TOP + 20;
  if (kicker) {
    text(MARGIN, cursor, kicker.toUpperCase(), { font: FONT.sans, size: 9, color: GOLD_BRIGHT });
    cursor += 20;
  }
  text(MARGIN, cursor, heading, { font: FONT.bold, size: 20, color: IVORY });
  cursor += 6;
  line(MARGIN, cursor + 4, MARGIN + 40, cursor + 4, GOLD, 2);
  cursor += 24;
  for (const p of blocks) paragraph(p, { size: 11.5, leading: 17, color: IVORY, gap: 12 });
}

// ═════════════════════════════════════════════════════════════════════════════
// Build the document
// ═════════════════════════════════════════════════════════════════════════════

// ── Cover — the members'-club masthead, drenched in green ────────────────────
newPage();
// Masthead: ivory wordmark, brass hairline, italic mission line.
text(MARGIN, 62, "ELENA", { font: FONT.bold, size: 17, color: IVORY });
line(MARGIN, 76, MARGIN + 38, 76, GOLD, 1);
text(MARGIN, 100, "Life advice, derived from tennis.", { font: FONT.italic, size: 11, color: MUTED_IVORY });
// Understated gold hairline ring (a ball abstracted to a crest), not a gimmick.
circle(PW - MARGIN - 22, 62, 21, { stroke: GOLD_BRIGHT, lineWidth: 1 });
line(PW - MARGIN - 43, 62, PW - MARGIN - 1, 62, GOLD_BRIGHT, 0.6);
// Brass rule closing the masthead.
line(MARGIN, 124, PW - MARGIN, 124, HAIR, 0.75);

// Small-caps kicker + centered gold "baseline" rule.
textCentered(PW / 2, 236, "A 30-DAY BETWEEN-POINTS PRACTICE", { font: FONT.sans, size: 9, color: GOLD_BRIGHT });
line(PW / 2 - 20, 252, PW / 2 + 20, 252, GOLD, 1);

// Title block — ivory display over green.
let ty = 306;
for (const part of ["The Mental", "Game Reset"]) {
  textCentered(PW / 2, ty, part, { font: FONT.bold, size: 42, color: IVORY });
  ty += 48;
}
ty += 14;
textCentered(PW / 2, ty, BOOK.subtitle, { font: FONT.italic, size: 15, color: GOLD_BRIGHT });

// Edition pill — purple anchor, ivory text.
const pillW = 176;
const pillX = PW / 2 - pillW / 2;
rect(pillX, 430, pillW, 30, { fill: PURPLE });
textCentered(PW / 2, 449, BOOK.edition.toUpperCase(), { font: FONT.sans, size: 10, color: IVORY });

// Promise on the cover.
cursor = 500;
paragraph(BOOK.promise, { size: 12.5, leading: 19, color: IVORY, gap: 0 });

// Footer hairline + wordline.
line(MARGIN, PH - 60, PW - MARGIN, PH - 60, HAIR, 0.75);
textCentered(PW / 2, PH - 44, "elena · the between-points routine", { font: FONT.roman, size: 9.5, color: MUTED_IVORY });

// ── Front matter: scope / disclosure ─────────────────────────────────────────
newPage();
cursor = CONTENT_TOP + 20;
text(MARGIN, cursor, BOOK.scope.heading, { font: FONT.bold, size: 20, color: IVORY });
cursor += 6;
line(MARGIN, cursor + 4, MARGIN + 40, cursor + 4, GOLD, 2);
cursor += 24;
for (const p of BOOK.scope.body) paragraph(p, { size: 11.5, leading: 17, color: IVORY, gap: 12 });

// ── Front matter from the manuscript (e.g. "How to Use This Book") ────────────
for (const page of BOOK.frontMatter ?? []) flowPage(page.heading, page.blocks);

// ── Chapters ─────────────────────────────────────────────────────────────────
for (const ch of BOOK.chapters) {
  newPage();
  // Programme-style top hairline framing the movement/day header.
  line(MARGIN, CONTENT_TOP, PW - MARGIN, CONTENT_TOP, HAIR, 0.75);
  cursor = CONTENT_TOP + 22;
  // Movement (bright brass small-caps) and day sit on one baseline, left and right.
  text(MARGIN, cursor, ch.movement.toUpperCase(), { font: FONT.sans, size: 9, color: GOLD_BRIGHT });
  const dayLabel = ch.day.toUpperCase();
  const dayW = runWidth(dayLabel, 9, FONT.sans);
  text(PW - MARGIN - dayW, cursor, dayLabel, { font: FONT.sans, size: 9, color: MUTED_IVORY });
  // On the first day of a movement, name the arc under the header.
  if (ch.movementBlurb) {
    cursor += 16;
    text(MARGIN, cursor, ch.movementBlurb, { font: FONT.italic, size: 10.5, color: MUTED_IVORY });
    cursor += 24;
  } else {
    cursor += 34;
  }
  // Title (may wrap) — ivory display.
  paragraph([{ t: ch.title, b: true }], { size: 25, leading: 29, color: IVORY, gap: 10 });
  line(MARGIN, cursor, MARGIN + 40, cursor, GOLD, 1);
  cursor += 18;

  for (const block of ch.blocks) {
    // A { h } block is an in-chapter sub-heading (The Point / The Court / …).
    if (block && block.h) {
      ensureSpace(30);
      cursor += 12;
      text(MARGIN, cursor, block.h.toUpperCase(), { font: FONT.sans, size: 9, color: GOLD_BRIGHT });
      cursor += 9;
      continue;
    }
    paragraph(block, { size: 11.5, leading: 17.5, color: IVORY, gap: 9 });
  }

  // "Today's Reset" box — pre-measured so it never splits awkwardly.
  if (ch.resetBox) {
    const pad = 16;
    const labelH = 22;
    const bodySize = 11;
    const bodyLead = 16;
    let boxBodyH = 0;
    for (const p of ch.resetBox.body) boxBodyH += measureBlock(p, bodySize, bodyLead, CW - pad * 2) + 6;
    const boxH = labelH + boxBodyH + pad * 2 - 6;
    cursor += 8;
    if (cursor + boxH > CONTENT_BOTTOM) {
      newPage();
      cursor = CONTENT_TOP;
    }
    const boxTop = cursor;
    rect(MARGIN, boxTop, CW, boxH, { fill: BOX, stroke: GOLD, lineWidth: 0.75 });
    rect(MARGIN, boxTop, 4, boxH, { fill: GOLD }); // brass accent bar
    cursor = boxTop + pad + 12;
    text(MARGIN + pad, cursor, ch.resetBox.label.toUpperCase(), { font: FONT.sans, size: 11, color: GRASS });
    cursor += 12;
    for (const p of ch.resetBox.body) {
      // paragraph() indents from MARGIN; use pad on both sides.
      const runs = typeof p === "string" ? [{ t: p }] : p;
      const lines = wrapTokens(runsToTokens(runs, bodySize), CW - pad * 2);
      for (const ln of lines) {
        cursor += bodyLead;
        drawLine(MARGIN + pad, cursor, ln, bodySize, INK);
      }
      cursor += 6;
    }
    cursor = boxTop + boxH + 10;
  }

  // Elena's closing line — a brass pull-quote to end the day.
  if (ch.closing) {
    ensureSpace(48);
    cursor += 16;
    text(MARGIN, cursor, "ELENA’S CLOSING WORDS", { font: FONT.sans, size: 8.5, color: GOLD_BRIGHT });
    cursor += 8;
    paragraph([{ t: `“${ch.closing}”`, i: true }], { size: 12.5, leading: 18, color: GOLD_BRIGHT, gap: 0 });
  }
}

// ── Epilogue ─────────────────────────────────────────────────────────────────
if (BOOK.epilogue) flowPage(BOOK.epilogue.heading, BOOK.epilogue.blocks, "Epilogue");

// ── The Reset Card ───────────────────────────────────────────────────────────
newPage();
const rc = BOOK.resetCard;
// Orienting brass kicker on the green, above the linen card.
textCentered(PW / 2, CONTENT_TOP + 4, "THE RESET CARD", { font: FONT.sans, size: 9, color: GOLD_BRIGHT });
const cardX = MARGIN;
const cardY = CONTENT_TOP + 20;
const cardW = CW;
const cardH = 360;
// The card is a cream linen panel framed in brass — the keep-forever artifact.
rect(cardX, cardY, cardW, cardH, { fill: CREAM, stroke: GOLD, lineWidth: 1.25 });
rect(cardX, cardY, cardW, 6, { fill: GRASS });
let cy = cardY + 44;
textCentered(PW / 2, cy, rc.title, { font: FONT.bold, size: 22, color: INK });
cy += 22;
textCentered(PW / 2, cy, rc.subtitle, { font: FONT.italic, size: 11, color: MUTED_INK });
cy += 34;
let stepNo = 1;
for (const step of rc.steps) {
  circle(cardX + 40, cy - 4, 12, { fill: GRASS });
  textCentered(cardX + 40, cy, String(stepNo), { font: FONT.sans, size: 11, color: WHITE });
  text(cardX + 64, cy, step.name, { font: FONT.bold, size: 13, color: GRASS });
  cursor = cy + 15;
  const lines = wrapTokens(runsToTokens([{ t: step.line }], 10.5), cardW - 64 - 24);
  for (const ln of lines) {
    drawLine(cardX + 64, cursor, ln, 10.5, INK);
    cursor += 15;
  }
  cy = cursor + 12;
  stepNo++;
}
cy += 4;
line(cardX + 24, cy, cardX + cardW - 24, cy, LINE, 1);
cy += 22;
text(cardX + 24, cy, "Three questions, on repeat:", { font: FONT.sans, size: 10, color: CLAY });
cy += 20;
for (const q of rc.questions) {
  text(cardX + 24, cy, "»", { font: FONT.bold, size: 11, color: CLAY });
  const lines = wrapTokens(runsToTokens([{ t: q }], 11), cardW - 48 - 16);
  let qy = cy;
  for (const ln of lines) {
    drawLine(cardX + 42, qy, ln, 11, INK);
    qy += 15;
  }
  cy = qy + 6;
}

// ── Loop-back page ───────────────────────────────────────────────────────────
newPage();
const lb = BOOK.loopBack;
cursor = CONTENT_TOP + 20;
text(MARGIN, cursor, lb.heading, { font: FONT.bold, size: 20, color: IVORY });
cursor += 6;
line(MARGIN, cursor + 4, MARGIN + 40, cursor + 4, GOLD, 2);
cursor += 26;
for (const p of lb.body) paragraph(p, { size: 11.5, leading: 17.5, color: IVORY, gap: 11 });

cursor += 20;
const ctaH = 92;
if (cursor + ctaH < CONTENT_BOTTOM) {
  const bt = cursor;
  // A deeper-green members' plate, framed in brass.
  rect(MARGIN, bt, CW, ctaH, { fill: GREEN_DEEP, stroke: GOLD, lineWidth: 1 });
  textCentered(PW / 2, bt + 34, lb.ctaLabel, { font: FONT.sans, size: 13, color: IVORY });
  textCentered(PW / 2, bt + 58, lb.ctaHandle, { font: FONT.italic, size: 12, color: GOLD_BRIGHT });
  cursor = bt + ctaH + 30;
}
textCentered(PW / 2, cursor + 6, lb.signoff, { font: FONT.italic, size: 12, color: MUTED_IVORY });
textCentered(PW / 2, PH - 46, "© Elena · The Mental Game Reset", { font: FONT.roman, size: 9.5, color: MUTED_IVORY });

// ═════════════════════════════════════════════════════════════════════════════
// Serialize
// ═════════════════════════════════════════════════════════════════════════════
if (process.env.EBOOK_ONLY != null) {
  const i = Number(process.env.EBOOK_ONLY);
  const keep = pages[i];
  pages.length = 0;
  pages.push(keep);
}
const fontDefs = [
  ["F1", "Times-Roman"],
  ["F2", "Times-Bold"],
  ["F3", "Times-Italic"],
  ["F4", "Helvetica-Bold"],
];
const fontObjNums = fontDefs.map(([, base]) =>
  addObject(
    `<< /Type /Font /Subtype /Type1 /BaseFont /${base} /Encoding /WinAnsiEncoding >>`,
  ),
);
const fontResource =
  "<< " +
  fontDefs.map(([name], i) => `/${name} ${fontObjNums[i]} 0 R`).join(" ") +
  " >>";

// Reserve the Pages object number so page objects can reference it: current
// object count + 2 objects per page (content stream + page) + the Pages object.
const pagesObjNum = objects.length + pages.length * 2 + 1;

const pageObjNums = [];
for (const pageOps of pages) {
  const stream = pageOps.join("\n");
  const contentNum = addObject(
    `<< /Length ${Buffer.byteLength(stream, "latin1")} >>\nstream\n${stream}\nendstream`,
  );
  const pageNum = addObject(
    `<< /Type /Page /Parent ${pagesObjNum} 0 R /MediaBox [0 0 ${PW} ${PH}] ` +
      `/Resources << /Font ${fontResource} >> /Contents ${contentNum} 0 R >>`,
  );
  pageObjNums.push(pageNum);
}

const actualPagesNum = addObject(
  `<< /Type /Pages /Count ${pageObjNums.length} /Kids [${pageObjNums
    .map((n) => `${n} 0 R`)
    .join(" ")}] >>`,
);
if (actualPagesNum !== pagesObjNum) {
  throw new Error(`Pages object number mismatch: reserved ${pagesObjNum}, got ${actualPagesNum}`);
}
const infoNum = addObject(
  `<< /Title (The Mental Game Reset) /Author (Elena) /Creator (elena-web ebook typesetter) >>`,
);
const catalogNum = addObject(`<< /Type /Catalog /Pages ${actualPagesNum} 0 R >>`);

// Assemble bytes, tracking offsets for the xref table.
const chunks = [];
let offset = 0;
const push = (s) => {
  const b = Buffer.from(s, "latin1");
  chunks.push(b);
  offset += b.length;
};
push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
const xrefOffsets = [];
for (let i = 0; i < objects.length; i++) {
  xrefOffsets[i] = offset;
  push(`${i + 1} 0 obj\n${objects[i]}\nendobj\n`);
}
const xrefStart = offset;
push(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`);
for (const o of xrefOffsets) push(`${String(o).padStart(10, "0")} 00000 n \n`);
push(
  `trailer\n<< /Size ${objects.length + 1} /Root ${catalogNum} 0 R /Info ${infoNum} 0 R >>\n` +
    `startxref\n${xrefStart}\n%%EOF`,
);

const outDir = join(root, "public");
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "the-mental-game-reset.pdf");
writeFileSync(outPath, Buffer.concat(chunks));
console.log(
  `Wrote ${outPath} — ${pages.length} pages, ${(Buffer.concat(chunks).length / 1024).toFixed(1)} KB`,
);
