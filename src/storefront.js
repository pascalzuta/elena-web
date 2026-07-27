// Storefront config + pure helpers for the /reset ebook funnel (FIR-23).
// Kept free of DOM access at module scope so tests can import it in Node.
//
// Placeholders are swapped in place, never rewritten by hand elsewhere:
//   {{CHECKOUT_URL}}    — Lemon Squeezy hosted checkout (Merchant of Record;
//                         no card data touches us). Lands after the founder
//                         approves the account on FIR-9.
//   {{EMAIL_OPTIN_URL}} — "Day 1 free" opt-in endpoint for non-buyers.
//                         Buyer emails come from the checkout platform itself.
export const STOREFRONT = {
  // Launch gate (brief §0 on FIR-9): stays false until the audience threshold
  // is met AND the founder approves. Flipping it links the storefront from the
  // homepage; also remove the noindex meta in reset/index.html at launch.
  launchLive: false,
  checkoutUrl: "{{CHECKOUT_URL}}",
  emailOptInUrl: "{{EMAIL_OPTIN_URL}}",
};

export const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
];

const UTM_STORAGE_KEY = "elena_utm";

// An unfilled {{...}} slot must never behave like a real URL.
export function isPlaceholder(value) {
  return typeof value !== "string" || value === "" || /\{\{.+\}\}/.test(value);
}

export function extractUtm(search) {
  const params = new URLSearchParams(search);
  const utm = {};
  for (const key of UTM_KEYS) {
    const value = params.get(key);
    if (value) utm[key] = value;
  }
  return utm;
}

// Persist inbound UTM params for the session so attribution survives
// navigating between the homepage and /reset. Falls back to the stored
// values when the current URL carries none.
export function rememberUtm(search, storage) {
  const utm = extractUtm(search);
  try {
    if (Object.keys(utm).length > 0) {
      storage.setItem(UTM_STORAGE_KEY, JSON.stringify(utm));
      return utm;
    }
    return JSON.parse(storage.getItem(UTM_STORAGE_KEY) || "{}");
  } catch {
    return utm;
  }
}

// Checkout links carry a storefront-side ref (which CTA converted) plus the
// inbound UTM set, so the scorecard can attribute every sale. Returns null
// while the checkout URL is still a placeholder — callers must not link out.
export function buildCheckoutUrl(base, ref, utm = {}) {
  if (isPlaceholder(base)) return null;
  const url = new URL(base);
  url.searchParams.set("ref", ref);
  for (const key of UTM_KEYS) {
    if (utm[key]) url.searchParams.set(key, utm[key]);
  }
  return url.toString();
}

// Single shape for CTA analytics events. Console-logged for now; swap the
// transport in one place when analytics tooling lands.
export function ctaEvent(cta, utm = {}) {
  return {
    event: "cta_click",
    cta,
    utm_source: utm.utm_source || "direct",
    ...utm,
  };
}
