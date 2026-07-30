// Source content for the "The Mental Game Reset" ebook PDF.
//
// This is the SWAP POINT for the manuscript. Right now it carries the front
// matter, the fully-written Day 1 chapter (from FIR-24 `ebook-concept` §7 —
// publish-ready and doubling as the free lead magnet), the printable Reset
// Card, and the loop-back page. When the Head of Content's full manuscript
// lands (sibling FIR-68 child issue, doc `manuscript`), replace/extend the
// `chapters` array here and re-run `npm run build:ebook` — the typesetter in
// build-ebook.mjs and the served download path do not change.
//
// Kept as plain data (no markup, no framework) so it ports cleanly, same as
// src/advice.js. Compliance: nothing here promises a health outcome; the
// scope note mirrors the storefront disclosure byte-for-byte.

export const BOOK = {
  title: "The Mental Game Reset",
  subtitle: "30 Days of Between-Points Thinking",
  author: "Elena",
  // Marked clearly as the free preview until the full manuscript lands.
  edition: "Day 1 — free preview",

  // The one line on the box (ebook-concept §3). A skill you practice, never a
  // guaranteed outcome — this line does compliance work and voice work at once.
  promise:
    "Learn the twenty-five-second routine a pro uses to drop a bad point — and practice it, once a day, on the rest of your life.",

  // Front-matter scope page. Mirrors the storefront footer disclosure verbatim
  // (§5 of the monetization brief) plus the warm crisis routing from the
  // voice bible. Not medical or psychological treatment.
  scope: {
    heading: "A note on scope",
    body: [
      "The Mental Game Reset is a coaching and self-reflection resource, not medical or psychological treatment. It does not diagnose, treat, or cure any condition. If you're struggling, please reach out to a qualified professional.",
      "Some things are bigger than a coach in a chair. This is a practice for the normal bad day — the carried mistake, the harsh inner voice, the afternoon you can't get back. It is not a substitute for care, and it never pretends to be.",
    ],
  },

  chapters: [
    {
      movement: "Movement I — The Reset",
      day: "Day 1",
      title: "The Twenty-Five Seconds You Already Have",
      // Each block is a paragraph. A block can be a plain string, or an array
      // of runs [{ t, b?, i? }] for inline bold/italic (the lead-ins).
      blocks: [
        "You said the wrong thing in the meeting at 10:40. It's 3 p.m. You've replayed it maybe sixty times. You've written three apology texts you didn't send. You got none of the afternoon back.",
        "Here's what I want you to know before anything else: a professional tennis player hits a shot that bad every ninety seconds. All match. For hours. If they carried each one the way you've carried yours since 10:40, they'd lose in an hour and never play again.",
        "They don't. Not because they don't care — they care more than you can imagine, there's rent riding on it — but because somewhere along the way somebody taught them what to do with the twenty-five seconds after a point ends. And nobody taught you. That's the only difference. Not talent. Not toughness. A routine.",
        "So let me teach you the routine. It's the whole book, really. Everything else is just practice.",
        [
          { t: "Here's what it actually looks like. ", b: true },
          {
            t: "A pro loses a point — nets an easy volley, double-faults, gets passed. Watch what they do. They turn their back to the net and walk to the back fence. They look down at their strings and pick at them, straightening one, then another. They breathe out, long. Then they turn around, bounce the ball a few times, and they are ",
          },
          { t: "somewhere else now.", i: true },
          {
            t: " The last point is gone. Not forgiven — they'll review it tonight. Gone. Filed. It's not in their body anymore.",
          },
        ],
        "Twenty to twenty-five seconds. That's all it takes, because that's all they're given. My old coach Marta used to say the score doesn't care how you feel about the last point — the next ball is coming either way. She was right, and she was talking about your afternoon too.",
        "You have those twenty-five seconds. You've had them all along. You've just been spending them replaying the point instead of resetting from it. So here's the routine, in three moves, and we'll spend the next twenty-nine days getting good at it.",
        [
          { t: "Breath. ", b: true },
          {
            t: "One long exhale — longer going out than coming in. That's the move that actually brings your heart rate down; a pro's whole between-points ritual is built around it. You don't have to feel calm. You have to breathe like you're between points, and calmer follows the breath, not the other way around.",
          },
        ],
        [
          { t: "Reset. ", b: true },
          {
            t: "Turn away from it, the way they turn to the fence. Do something small with your hands — straighten the desk, refill the water, wash the mug. That's you fixing your strings. It gives the thought somewhere to go besides another loop.",
          },
        ],
        [
          { t: "Refocus. ", b: true },
          {
            t: "Pick the one next thing. Not the whole afternoon. The one next ball. “Reply to Dana.” “Walk to the car.” One. You can't hit the ball while you're staring at the scoreboard, and you can't start the next thing while you're still playing the 10:40 point.",
          },
        ],
        "That's it. Breath, reset, refocus. It won't erase the mistake — nothing does, and anyone selling you erasure is selling you something. What it does is end the point so you can play the next one. That's not a small thing. That's the whole game.",
        "We start there.",
      ],
      resetBox: {
        label: "Today's Reset",
        body: [
          "The next time something goes sideways today — a snapped reply, a dropped ball, a small one is fine — don't fix your life. Run the routine once.",
          "Breathe out, long. Reset — turn away, do one small thing with your hands. Refocus — name the one next ball, and go hit it.",
          "Once. On purpose. That's the whole assignment. Tomorrow we work on the turn.",
        ],
      },
    },
  ],

  // Printable one-page artifact readers keep (ebook-concept §5/§6).
  resetCard: {
    title: "The Reset Card",
    subtitle: "Keep this in your wallet or on your fridge.",
    steps: [
      { name: "Breath", line: "One long exhale — longer out than in. Calmer follows the breath." },
      { name: "Reset", line: "Turn away. One small thing with your hands. File the last point." },
      { name: "Refocus", line: "Name the one next ball. Only that. Then go hit it." },
    ],
    questions: [
      "What just happened? (Name it once, then file it.)",
      "What's the one next ball?",
      "What small thing can my hands do right now?",
    ],
  },

  // In-book loop back to the funnel (funnel-spec §3.4). Handle is finalized by
  // the founder/content at launch — kept as a clearly marked placeholder so we
  // never ship an invented link.
  loopBack: {
    heading: "The next twenty-nine days",
    body: [
      "This is Day 1 — the free preview. The full thirty-day practice takes the same twenty-five-second routine and points it at a different everyday pressure each day: the carried mistake, the harsh inner voice, boundaries, burnout, the bad stretch that won't end.",
      "It ends where it started: one small thing to do, standing up. A practice, not a pep talk.",
    ],
    ctaLabel: "Find Elena on Instagram",
    ctaHandle: "@handle — set at launch",
    signoff: "Play the ball, not the opponent.",
  },
};
