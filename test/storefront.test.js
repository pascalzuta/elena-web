// Storefront (/reset) tests: pure funnel helpers plus guards on the built
// page — the compliance disclosure stays verbatim, CTAs stay tracked, and
// no real checkout URL or live launch sneaks in before the founder's go.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

import {
  STOREFRONT,
  buildCheckoutUrl,
  ctaEvent,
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
  assert.equal(isPlaceholder("{{CHECKOUT_URL}}"), true);
  assert.equal(isPlaceholder(""), true);
  assert.equal(isPlaceholder(undefined), true);
  assert.equal(isPlaceholder("https://elena.lemonsqueezy.com/buy/abc"), false);
});

test("extractUtm keeps only utm_* params", () => {
  const utm = extractUtm("?utm_source=ig&utm_campaign=reset&foo=bar");
  assert.deepEqual(utm, { utm_source: "ig", utm_campaign: "reset" });
});

test("buildCheckoutUrl passes ref and UTM through, never a placeholder", () => {
  assert.equal(buildCheckoutUrl("{{CHECKOUT_URL}}", "storefront_buybox"), null);

  const href = buildCheckoutUrl(
    "https://elena.lemonsqueezy.com/buy/abc",
    "storefront_buybox",
    { utm_source: "ig", utm_medium: "bio" },
  );
  const url = new URL(href);
  assert.equal(url.searchParams.get("ref"), "storefront_buybox");
  assert.equal(url.searchParams.get("utm_source"), "ig");
  assert.equal(url.searchParams.get("utm_medium"), "bio");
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

test("launch gate is respected until founder approval", () => {
  // Flipping this requires the audience threshold + founder sign-off
  // (FIR-9 brief §0). Update this test alongside that decision.
  assert.equal(STOREFRONT.launchLive, false);
  assert.equal(isPlaceholder(STOREFRONT.checkoutUrl), true);
});

test("build produced dist/reset/index.html with the funnel intact", () => {
  const resetPath = join(distDir, "reset", "index.html");
  assert.ok(existsSync(resetPath), "dist/reset/index.html should exist after build");

  const html = readFileSync(resetPath, "utf8");
  assert.match(html, /The Mental Game Reset/);
  assert.ok(html.includes(DISCLOSURE), "disclosure footer must stay verbatim");
  for (const cta of ["hero", "buybox", "lead-magnet"]) {
    assert.ok(html.includes(`data-cta="${cta}"`), `tracked CTA ${cta} present`);
  }
  assert.match(html, /\{\{COPY:/, "copy slots stay marked until FIR-22 lands");
  assert.match(
    html,
    /<meta name="robots" content="noindex"/,
    "pre-launch page stays noindex (remove at launch with the flag)",
  );
});

test("built assets still carry the checkout placeholder, not a real URL", () => {
  const assetsDir = join(distDir, "assets");
  const js = readdirSync(assetsDir)
    .filter((f) => f.endsWith(".js"))
    .map((f) => readFileSync(join(assetsDir, f), "utf8"))
    .join("\n");
  assert.match(js, /\{\{CHECKOUT_URL\}\}/, "checkout URL must not be invented");
  assert.doesNotMatch(js, /lemonsqueezy\.com/, "no hardcoded checkout domain before approval");
});
