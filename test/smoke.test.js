// Smoke test: `npm test` runs `vite build` first, then verifies the build
// output and the core advice logic. Uses only Node's built-in test runner.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

import { ADVICE, formatAdvice, pickAdvice } from "../src/advice.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const distDir = join(root, "dist");

test("build produced dist/index.html with bundled assets", () => {
  const indexPath = join(distDir, "index.html");
  assert.ok(existsSync(indexPath), "dist/index.html should exist after build");

  const html = readFileSync(indexPath, "utf8");
  assert.match(html, /Elena/, "page should contain the product name");
  assert.match(html, /assets\/.+\.js/, "page should reference a bundled JS file");
  assert.match(html, /assets\/.+\.css/, "page should reference a bundled CSS file");
});

test("advice catalog is non-empty and well-formed", () => {
  assert.ok(ADVICE.length >= 5, "should ship with a starter set of advice");
  for (const item of ADVICE) {
    assert.equal(typeof item.tennis, "string");
    assert.equal(typeof item.life, "string");
    assert.ok(item.tennis.length > 0 && item.life.length > 0);
  }
});

test("formatAdvice combines tennis and life halves", () => {
  const text = formatAdvice({ tennis: "Watch the ball.", life: "Stay present." });
  assert.equal(text, "Watch the ball. — Stay present.");
});

test("pickAdvice never repeats the current index back-to-back", () => {
  for (let i = 0; i < 200; i++) {
    const next = pickAdvice(ADVICE, 3);
    assert.notEqual(next, 3);
    assert.ok(next >= 0 && next < ADVICE.length);
  }
});
