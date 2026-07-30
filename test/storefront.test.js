// Storefront (/reset) tests — v1 FREE download funnel. Pure funnel helpers plus
// guards on the built page: the compliance disclosure stays verbatim, CTAs stay
// tracked, the download is present and countable, no paid-checkout code sneaks
// back in, and the served ebook PDF is real.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

import {
  STOREFRONT,
  buildDownloadUrl,
  ctaEvent,
  downloadEvent,
  extractUtm,
  isPlaceholder,
  rememberUtm,
} from "../src/storefront.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const distDir = join(root, "dist");

// Required verbatim by the monetization brief (§5) — do not edit.
const DISCLOSURE =
  "The Mental Game Reset is a coaching and self-reflection resource, not medical or";

test("isPlaceholder flags {{...}} slots and empty values", () => {
  assert.equal(isPlaceholder("{{EMAIL_OPTIN_URL}}"), true);
  assert.equal(isPlaceholder(""), true);
  assert.equal(isPlaceholder(undefined), true);
  assert.equal(isPlaceholder("the-mental-game-reset.pdf"), false);
});

test("extractUtm keeps only utm_* params", () => {
  const utm = extractUtm("?utm_source=ig&utm_campaign=reset&foo=bar");
  assert.deepEqual(utm, { utm_source: "ig", utm_campaign: "reset" });
});

test("buildDownloadUrl passes ref and UTM through a relative path, never a placeholder", () => {
  assert.equal(buildDownloadUrl("{{DOWNLOAD}}", "storefront_download"), null);

  const href = buildDownloadUrl("/the-mental-game-reset.pdf", "storefront_download", {
    utm_source: "ig",
    utm_medium: "bio",
  });
  // Relative path preserved (no origin invented), ref + UTM appended.
  assert.ok(href.startsWith("/the-mental-game-reset.pdf?"));
  const params = new URLSearchParams(href.split("?")[1]);
  assert.equal(params.get("ref"), "storefront_download");
  assert.equal(params.get("utm_source"), "ig");
  assert.equal(params.get("utm_medium"), "bio");
});

test("rememberUtm stores inbound UTM and falls back to stored values", () => {
  const store = new Map();
  const storage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, v),
  };
  const first = rememberUtm("?utm_source=ig", storage);
  assert.deepEqual(first, { utm_source: "ig" });
  const later = rememberUtm("", storage);
  assert.deepEqual(later, { utm_source: "ig" });
});

test("ctaEvent defaults utm_source to direct", () => {
  assert.deepEqual(ctaEvent("hero"), {
    event: "cta_click",
    cta: "hero",
    utm_source: "direct",
  });
});

test("downloadEvent tags the conversion event as a download", () => {
  assert.deepEqual(downloadEvent("download", { utm_source: "ig" }), {
    event: "download",
    cta: "download",
    utm_source: "ig",
  });
});

test("free funnel is live and the download path is real (FIR-68 go-live)", () => {
  assert.equal(STOREFRONT.launchLive, true);
  assert.equal(isPlaceholder(STOREFRONT.downloadPath), false);
});

test("built dist/reset/index.html is a live, filled free funnel", () => {
  const resetPath = join(distDir, "reset", "index.html");
  assert.ok(existsSync(resetPath), "dist/reset/index.html should exist after build");

  const html = readFileSync(resetPath, "utf8");
  assert.match(html, /The Mental Game Reset/);
  assert.ok(html.includes(DISCLOSURE), "disclosure footer must stay verbatim");

  // Tracked CTAs (no untracked links) — including the download conversion hook.
  for (const cta of ["hero", "download", "optin"]) {
    assert.ok(html.includes(`data-cta="${cta}"`), `tracked CTA ${cta} present`);
  }
  assert.match(html, /data-download/, "the download is wired as the conversion event");

  // Copy is filled — no {{...}} slots remain on the page.
  assert.doesNotMatch(html, /\{\{/, "all copy slots filled, no placeholders left");

  // Free framing, not a price.
  assert.match(html, /Free/, "download is framed as free");
  assert.match(html, /no signup required/, "download never gated behind signup");

  // Launched: indexable (noindex removed) and no paid-checkout remnants.
  assert.doesNotMatch(html, /content="noindex"/, "live page must be indexable");
  assert.doesNotMatch(html, /\{\{CHECKOUT_URL\}\}/, "no checkout placeholder remains");
  assert.doesNotMatch(html, /lemonsqueezy/i, "no paid checkout in the free funnel");
});

test("built JS carries no invented checkout URL", () => {
  const assetsDir = join(distDir, "assets");
  const js = readdirSync(assetsDir)
    .filter((f) => f.endsWith(".js"))
    .map((f) => readFileSync(join(assetsDir, f), "utf8"))
    .join("\n");
  assert.doesNotMatch(js, /lemonsqueezy\.com/, "no checkout domain in the free funnel");
  assert.doesNotMatch(js, /\{\{CHECKOUT_URL\}\}/, "no checkout placeholder in the bundle");
});

test("the free ebook PDF is built and served at the site root", () => {
  const pdfPath = join(distDir, "the-mental-game-reset.pdf");
  assert.ok(existsSync(pdfPath), "dist/the-mental-game-reset.pdf should exist after build");

  const buf = readFileSync(pdfPath);
  assert.equal(buf.subarray(0, 5).toString("latin1"), "%PDF-", "valid PDF header");
  assert.ok(buf.includes(Buffer.from("%%EOF")), "valid PDF trailer");
  assert.ok(buf.length > 10_000, "PDF has real typeset content, not a stub");
  // No unfilled template markers leaked into the artifact.
  assert.ok(!buf.includes(Buffer.from("{{")), "no placeholder markers in the ebook");
});
