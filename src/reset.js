import {
  STOREFRONT,
  buildCheckoutUrl,
  ctaEvent,
  isPlaceholder,
  rememberUtm,
} from "./storefront.js";

const utm = rememberUtm(location.search, sessionStorage);

// Every CTA click is attributable (scorecard rule: no untracked links).
// Swap console.log for the real analytics transport when tooling lands.
document.querySelectorAll("[data-cta]").forEach((el) => {
  el.addEventListener("click", () => {
    console.log("cta_click", ctaEvent(el.dataset.cta, utm));
  });
});

// Buy buttons point at the hosted Lemon Squeezy checkout with ref + UTM
// passed through. While {{CHECKOUT_URL}} is a placeholder they stay inert
// and explain themselves instead of navigating to a broken link.
const checkoutNote = document.getElementById("checkout-note");
document.querySelectorAll("a[data-checkout]").forEach((el) => {
  const href = buildCheckoutUrl(
    STOREFRONT.checkoutUrl,
    `storefront_${el.dataset.cta}`,
    utm,
  );
  if (href) {
    el.href = href;
  } else {
    el.setAttribute("aria-disabled", "true");
    el.addEventListener("click", (event) => {
      event.preventDefault();
      checkoutNote.hidden = false;
    });
  }
});

// "Day 1 free" opt-in for non-buyers. Buyer emails come from the checkout
// platform; this form only feeds the pre-launch interest list.
const toggle = document.getElementById("lead-magnet-toggle");
const form = document.getElementById("day1-form");
const note = document.getElementById("day1-note");

toggle.addEventListener("click", (event) => {
  event.preventDefault();
  form.hidden = false;
  document.getElementById("day1-email").focus();
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = document.getElementById("day1-email").value.trim();
  if (isPlaceholder(STOREFRONT.emailOptInUrl)) {
    // Be honest pre-launch: nothing is sent while the endpoint is unwired.
    note.textContent =
      "The Day 1 email opens with the launch — your address wasn't sent anywhere yet. Check back soon.";
    note.hidden = false;
    return;
  }
  try {
    await fetch(STOREFRONT.emailOptInUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, ...utm }),
    });
    note.textContent = "Done — Day 1 is on its way. Check your inbox.";
  } catch {
    note.textContent = "That didn't go through — please try again.";
  }
  note.hidden = false;
});
