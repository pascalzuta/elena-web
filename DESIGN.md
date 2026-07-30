# Elena — Design System

_"Wimbledon, not a sports bar."_ A championship-programme aesthetic: classical,
quiet, elegant. Deep tennis-lawn green and rich purple on warm ivory, with
restrained gold hairline accents. Established for the FIR-76 redesign; the site
(`elena-web`) and the ebook PDF (`scripts/build-ebook.mjs`) share these tokens so
the two read as one brand.

Inspiration only — no Wimbledon logos, trademarks, colours-by-name, or imagery.

## Palette

| Token        | Hex       | RGB (0–1, for the PDF)      | Use |
|--------------|-----------|-----------------------------|-----|
| Lawn green   | `#0B4429` | `0.043 0.267 0.161`         | Primary anchor — headers, primary CTA, wordmark, rules |
| Green deep   | `#082F1D` | `0.031 0.184 0.114`         | CTA hover / darker fills |
| Purple       | `#3E1E5B` | `0.243 0.118 0.357`         | Secondary anchor — accents, second-tier marks, hover |
| Purple soft  | `#5A3A78` | `0.353 0.227 0.471`         | Subheads / secondary text accents |
| Ivory        | `#FAF6EC` | `0.980 0.965 0.925`         | Page background (warm cream) |
| Cream panel  | `#FFFDF7` | `1.000 0.992 0.969`         | Cards / panels (near-white on ivory) |
| Gold         | `#B08D4C` | `0.690 0.553 0.298`         | Hairline accents, rules, small marks |
| Gold soft    | `#D8C9A6` | `0.847 0.788 0.651`         | Hairline borders / dividers |
| Ink          | `#1E241C` | `0.118 0.141 0.110`         | Body text |
| Muted        | `#6B6357` | `0.420 0.388 0.341`         | Secondary text, captions, small-caps labels |

Rules: no neon, no decorative gradients, no drop shadows louder than a hairline.
Green is the workhorse; purple is the guest; gold is a thread, never a fill.

## Typography

- **Display / headlines:** `"Playfair Display"` — high-contrast classical serif.
  Fallback `Georgia, "Times New Roman", serif`.
- **Body:** `"EB Garamond"` — humanist old-style serif, generous line-height.
  Fallback `Georgia, "Times New Roman", serif`.
- **Small-caps labels ("kickers"):** body/display, `text-transform: uppercase`,
  `letter-spacing: 0.18em`, small size, muted or gold — the championship-programme
  label voice.
- Line-height: 1.6–1.7 body, 1.15 display. Measured column widths (~40rem).
- Web fonts load via Google Fonts `<link>` in each page `<head>` (no npm
  dependency added); system serif fallbacks keep local build/preview graceful.

**PDF note:** the zero-dependency typesetter uses the 14 standard Type1 fonts, so
the ebook renders in Times (a classical high-contrast serif) rather than Playfair.
This is intentional — it keeps the pipeline dependency-free while staying in the
same classical-serif family. The palette, hairline gold rules, small-caps labels,
whitespace, and layout rhythm are what carry the shared brand across both surfaces.

## Layout & motifs

- Generous whitespace; centered, measured columns; content breathes.
- **Thin gold hairline rules** separate sections and frame panels (1px, gold-soft).
- **Small-caps kickers** above headings for the programme feel.
- **Court-line motif:** a single hairline "baseline" rule (gold or green) as a
  quiet divider — understated, never a full court diagram.
- **Monogram:** the "Elena" wordmark in Playfair, green, optionally with a small
  gold hairline underline — the closest thing to a crest. No mascot, no ball gimmick.
- Buttons: green fill, ivory text, subtle; hover deepens to green-deep with a gold
  hairline. Purple reserved for secondary emphasis.

## Where the tokens live

- Site: CSS custom properties in `src/style.css` (`:root`), reused by `src/reset.css`.
- Ebook: the `Brand palette` constants at the top of `scripts/build-ebook.mjs`,
  kept numerically in sync with the table above.
