import { ADVICE, formatAdvice, pickAdvice } from "./advice.js";
import { STOREFRONT, rememberUtm } from "./storefront.js";

// Capture inbound UTM params so attribution survives the hop to /reset.
rememberUtm(location.search, sessionStorage);

// Launch gate (FIR-9 brief §0): the storefront is only linked from the
// homepage once the founder flips STOREFRONT.launchLive.
if (STOREFRONT.launchLive) {
  const promo = document.createElement("p");
  const link = document.createElement("a");
  link.href = "/reset/";
  link.dataset.cta = "home-hero";
  link.textContent = "New: The Mental Game Reset — a 30-day workbook →";
  promo.appendChild(link);
  document.querySelector(".hero").appendChild(promo);
}

const adviceEl = document.getElementById("advice-text");
const buttonEl = document.getElementById("new-advice");

let currentIndex = -1;

function showNext() {
  currentIndex = pickAdvice(ADVICE, currentIndex);
  adviceEl.textContent = formatAdvice(ADVICE[currentIndex]);
}

buttonEl.addEventListener("click", showNext);
showNext();
