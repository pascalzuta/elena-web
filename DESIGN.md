# Elena — Design System

_"The Members' Club."_ A deep-green **drenched** heritage surface — classical,
quiet, expensive. The whole site and the ebook sit *on* tennis-lawn green; warm
ivory carries the type and near-white "linen" panels are the contrast moments,
with a brass-gold thread running through everything and rich purple as the guest
accent. Chosen by the founder for the FIR-77 round-2 redesign (Option B, over the
FIR-76 ivory-ground direction). The site (`elena-web`) and the ebook PDF
(`scripts/build-ebook.mjs`) share these tokens so the two read as one brand.

Inspiration only — no Wimbledon logos, trademarks, colours-by-name, or imagery.

## Palette

| Token         | Hex       | RGB (0–1, for the PDF)      | Use |
|---------------|-----------|-----------------------------|-----|
| Lawn green    | `#0B4429` | `0.043 0.267 0.161`         | The drenched ground — page & section backgrounds |
| Green deep    | `#072617` | `0.027 0.149 0.090`         | Deeper inset fills, footer baseline, CTA hover |
| Green lift    | `#0F5334` | `0.059 0.325 0.204`         | Lifted panels / cards on green |
| Ivory         | `#FAF6EC` | `0.980 0.965 0.925`         | Primary text on green; warm off-white |
| Muted ivory   | `#CBD6C7` | `0.796 0.839 0.780`         | Secondary text, captions, labels on green |
| Cream panel   | `#F2EAD8` / `#FFFDF7` | `0.949 0.918 0.847` / `1.000 0.992 0.969` | The "linen" contrast panels — cards on green |
| Ink           | `#20261C` | `0.125 0.149 0.110`         | Body text *on* cream/linen panels |
| Muted ink     | `#5C554A` | `0.361 0.333 0.290`         | Secondary text on cream panels |
| Gold (brass)  | `#C4A25E` | `0.769 0.635 0.369`         | The brass thread — rules, small marks, hairlines |
| Gold bright   | `#D8BC7E` | `0.847 0.737 0.494`         | Bright brass on green — kickers, accents, emphasis |
| Purple        | `#3E1E5B` | `0.243 0.118 0.357`         | The guest accent — badges, one-off emphasis |
| Purple soft   | `#7A5C9E` | `0.478 0.361 0.620`         | Secondary purple accents |

Rules: no neon, no decorative gradients louder than a single soft top-glow, no
drop shadows louder than a hairline. **Green is the ground; ivory is the voice;
cream is the contrast moment; brass-gold is a thread, never a fill; purple is the
guest.** Text set: ivory/muted-ivory on green, ink/muted-ink on cream.

## Typography

- **Display / headlines:** `"Playfair Display"` — high-contrast classical serif.
  Fallback `Georgia, "Times New Roman", serif`.
- **Body:** `"EB Garamond"` — humanist old-style serif, generous line-height.
  Fallback `Georgia, "Times New Roman", serif`.
- **Small-caps labels ("kickers"):** body/display, `text-transform: uppercase`,
  `letter-spacing: 0.18em`, small size, bright-gold or muted-ivory — the club's
  label voice above headings.
- Line-height: 1.6–1.7 body, 1.15 display. Measured column widths (~42rem).
- Web fonts load via Google Fonts `<link>` in each page `<head>` (no npm
  dependency added); system serif fallbacks keep local build/preview graceful.

**PDF note:** the zero-dependency typesetter uses the 14 standard Type1 fonts, so
the ebook renders in Times (a classical high-contrast serif) rather than Playfair.
This is intentional — it keeps the pipeline dependency-free while staying in the
same classical-serif family. The green ground, ivory text, hairline brass rules,
small-caps labels, cream Reset Card, and layout rhythm are what carry the shared
brand across both surfaces.

## Layout & motifs

- The surface is **drenched green** — content sits on it directly, breathing in
  generous whitespace; centered, measured columns.
- **Cream "linen" panels** are the deliberate contrast moments (advice card, the
  Reset Card, the "Admit One" free box) — near-white on green, framed in brass.
- **Thin brass hairline rules** separate sections and frame panels.
- **Small-caps kickers** in bright gold above headings for the club feel.
- **Court-line motif:** a single hairline "baseline" rule (brass or a deeper
  green) as a quiet divider — understated, never a full court diagram.
- **Monogram:** the "Elena" wordmark in Playfair ivory, with a short brass
  hairline underline — the closest thing to a crest. No mascot, no ball gimmick.
- **Ebook emblem:** a brass circle bisected by its equator — a quiet tennis-ball
  glyph on the cover, never literal.
- Buttons: ivory/brass fill with green text (primary), or green fill with ivory
  text; hover shifts brass-bright / green-deep with a gold hairline. Purple is
  reserved for guest-accent badges.

## Where the tokens live

- Site: CSS custom properties in `src/style.css` (`:root`), reused by `src/reset.css`.
- Ebook: the brand-palette constants at the top of `scripts/build-ebook.mjs`,
  kept numerically in sync with the table above.
