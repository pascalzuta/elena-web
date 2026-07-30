import {
  STOREFRONT,
  buildDownloadUrl,
  ctaEvent,
  downloadEvent,
  isPlaceholder,
  rememberUtm,
} from "./storefront.js";

const utm = rememberUtm(location.search, sessionStorage);

// Resolve the free-download link against the deploy base so it works whether
// the site is served from / or a subpath (e.g. project GitHub Pages).
const base = import.meta.env.BASE_URL || "/";
const downloadHref = buildDownloadUrl(
  base + STOREFRONT.downloadPath,
  "storefront_download",
  utm,
);

// Every download button gets the tracked, attributable link (no untracked
// links — scorecard rule). The PDF is a static file; the ref/UTM query is
// harmless to the file and lets us attribute the conversion.
document.querySelectorAll("a[data-download]").forEach((el) => {
  if (downloadHref) el.href = downloadHref;
});

// Every CTA click is attributable. Swap console.log for the real analytics
// transport when tooling lands.
document.querySelectorAll("[data-cta]").forEach((el) => {
  el.addEventListener("click", () => {
    console.log("cta_click", ctaEvent(el.dataset.cta, utm));
  });
});

// The download is the conversion event — count it first-party. This runs on
// click and NEVER blocks or delays the download (sendBeacon is fire-and-forget;
// the browser proceeds to the file regardless).
document.querySelectorAll("a[data-download]").forEach((el) => {
  el.addEventListener("click", () => {
    const payload = downloadEvent(el.dataset.cta, utm);
    try {
      if (!isPlaceholder(STOREFRONT.beaconUrl) && navigator.sendBeacon) {
        navigator.sendBeacon(STOREFRONT.beaconUrl, JSON.stringify(payload));
      }
    } catch {
      /* never let tracking break a download */
    }
    console.log("download", payload);
  });
});

// Optional email capture ("notify me / send the printable card"). This is a
// nice-to-have that lives entirely apart from the download — it is never a wall.
const toggle = document.getElementById("optin-toggle");
const form = document.getElementById("optin-form");
const note = document.getElementById("optin-note");

if (toggle && form) {
  toggle.addEventListener("click", (event) => {
    event.preventDefault();
    form.hidden = false;
    document.getElementById("optin-email").focus();
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = document.getElementById("optin-email").value.trim();
    if (isPlaceholder(STOREFRONT.emailOptInUrl)) {
      // Be honest pre-wiring: nothing is sent while the endpoint is unset.
      note.textContent =
        "Thanks — the email list opens with launch. Your address wasn't sent anywhere yet. The book above is already yours to download.";
      note.hidden = false;
      return;
    }
    try {
      await fetch(STOREFRONT.emailOptInUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, ...utm }),
      });
      note.textContent = "Done — you're on the list. (The book is already yours above.)";
    } catch {
      note.textContent = "That didn't go through — but the download above still works.";
    }
    note.hidden = false;
  });
}
