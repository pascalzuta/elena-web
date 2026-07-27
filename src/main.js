import { ADVICE, formatAdvice, pickAdvice } from "./advice.js";

const adviceEl = document.getElementById("advice-text");
const buttonEl = document.getElementById("new-advice");

let currentIndex = -1;

function showNext() {
  currentIndex = pickAdvice(ADVICE, currentIndex);
  adviceEl.textContent = formatAdvice(ADVICE[currentIndex]);
}

buttonEl.addEventListener("click", showNext);
showNext();
