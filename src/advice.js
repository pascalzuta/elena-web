// Elena's core content: tennis wisdom mapped to life advice.
// Kept as plain data so it can later move to a CMS or API without a rewrite.
export const ADVICE = [
  {
    tennis: "Between points, great players reset completely.",
    life: "Build small rituals to let go of the last mistake before starting the next thing.",
  },
  {
    tennis: "You can't control the wind, only your toss.",
    life: "Spend your energy on what you can adjust, not on the conditions.",
  },
  {
    tennis: "The best returners watch the toss, not the racket.",
    life: "Pay attention to what people set up, not what they announce.",
  },
  {
    tennis: "A break of serve only counts if you hold the next game.",
    life: "A breakthrough matters only if you consolidate it afterwards.",
  },
  {
    tennis: "Footwork wins more points than winners do.",
    life: "Unglamorous preparation beats occasional brilliance.",
  },
  {
    tennis: "Play the big points brave, not perfect.",
    life: "When it matters most, commit to your decision instead of hedging.",
  },
  {
    tennis: "Change a losing game; never change a winning one.",
    life: "Iterate when things fail. Resist fiddling when they work.",
  },
];

export function formatAdvice(item) {
  return `${item.tennis} — ${item.life}`;
}

export function pickAdvice(list, currentIndex) {
  if (list.length <= 1) return 0;
  let next = Math.floor(Math.random() * list.length);
  // Avoid showing the same advice twice in a row.
  if (next === currentIndex) next = (next + 1) % list.length;
  return next;
}
