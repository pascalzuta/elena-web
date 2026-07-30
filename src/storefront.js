// Config + pure helpers for the /reset ebook funnel.
//
// v1 is a FREE download funnel (FIR-68): no payment, no card data, no checkout.
// Success = somebody downloads the ebook, so the download click is the single
// conversion event. The UTM plumbing that used to build the paid checkout link
// (buildCheckoutUrl) now builds the tracked download link instead.
//
// Kept free of DOM access at module scope so the tests can import it in Node.
//
// Remaining placeholder (never behaves like a real value until filled):
//   {{EMAIL_OPTIN_URL}} — optional email-capture endpoint. The email field is
//                         a nice-to-have and MUST NEVER block the download.
export const STOREFRONT = {
  // Launch gate: FIR-68 is the founder's go-live authorization for the free
  // funnel, so this is live. Flipping it links the storefront from the homepage
  // (see src/main.js). The remaining launch step is deploying to a host.
  launchLive: true,

  // The free ebook, emitted to the site root by the PDF pipeline
  // (scripts/build-ebook.mjs → public/). Resolved against import.meta.env.BASE_URL
  // in reset.js so the link works whether the site deploys at / or a subpath.
  downloadPath: "the-mental-game-reset.pdf",

  // Optional email capture for "notify me" / non-downloaders — never required.
  emailOptInUrl: "{{EMAIL_OPTIN_URL}}",

  // First-party download counter. When set, reset.js beacons the conversion
  // event here (same-origin, no third-party trackers). Until then we only log
  // locally — the download itself is always tracked in the console.
  beaconUrl: "",
};

export const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
];

const UTM_STORAGE_KEY = "elena_utm";

// An unfilled {{...}} slot must never behave like a real URL/value.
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

// Persist inbound UTM params for the session so attribution survives navigating
// between the homepage and /reset. Falls back to the stored values when the
// current URL carries none.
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

// Build the tracked download link: the ebook path plus a storefront-side ref
// (which CTA converted) and the inbound UTM set, so the free-funnel scorecard
// can attribute every download. Works with a relative path (the ebook is a
// same-origin static file). Returns null while the path is still a placeholder.
export function buildDownloadUrl(base, ref, utm = {}) {
  if (isPlaceholder(base)) return null;
  const params = new URLSearchParams();
  params.set("ref", ref);
  for (const key of UTM_KEYS) {
    if (utm[key]) params.set(key, utm[key]);
  }
  const sep = base.includes("?") ? "&" : "?";
  return `${base}${sep}${params.toString()}`;
}

// Single shape for CTA-click analytics. Console-logged for now; swap the
// transport in one place when analytics tooling lands.
export function ctaEvent(cta, utm = {}) {
  return {
    event: "cta_click",
    cta,
    utm_source: utm.utm_source || "direct",
    ...utm,
  };
}

// The conversion event: a download. Same shape as ctaEvent but tagged so the
// scorecard can count downloads distinctly from other CTA clicks.
export function downloadEvent(cta, utm = {}) {
  return {
    event: "download",
    cta,
    utm_source: utm.utm_source || "direct",
    ...utm,
  };
}
