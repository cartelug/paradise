# Pardus launch film: style guide

No outside reference film. The look comes from the live site: the navy Window Seat band
(“Leave ordinary.”, “Choose your view.”), the ivory hero and the gold flight path in the logo.

## Palette (the site's own tokens)

| Role | Token | Hex |
| --- | --- | --- |
| Ground (cabin wall, end card) | `--deep` | `#0b1d35` |
| Darkest edge / vignette | `--midnight` | `#050c1a` |
| Light ground (type cards) | `--ivory` | `#f6f1e7` |
| The one accent: gold | `--gold` | `#d9bc82` |
| Gold on ivory (readable) | `--gold-ink` | `#6b4d16` |
| Body ink on ivory | `--ink` | `#0b1626` |

Gold is the only accent. Teal and aqua appear only because the photographs hold water.

## Type (two faces, both already licensed and self-hosted by the site)

- **Display:** MTN Brighter Sans Bold (`fonts/display.woff2`). Headlines, destination names,
  every price and figure. Tabular digits.
- **UI:** Sky Text Regular / Bold (`fonts/ui.woff2`, `fonts/ui-bold.woff2`). Small print,
  credits, the founder's title, the URL.
- No italics exist. Accents are upright and gold (“Leave **ordinary.**”).
- The `→` arrow is missing from both faces. Draw the site's round arrow as a vector.
- Curly quotes and apostrophes only (both faces have `’ “ ” · — –`).
- Phone test: every word must read on the half-size phone sheet. Small print is at least
  26 px on the 1080 px side.

## Motion

- The camera dollies, pans and tilts across the stills. Zooms run in log space at no more
  than 1.0 → 1.15 inside a shot, so nothing reads as a slideshow.
- Type arrives by glyph on springs (`SPRING` presets), rising 0.35 em with a slight overshoot,
  and leaves the same way it came. Nothing simply fades in.
- One recurring device, **the gold flight path**: the thin gold arc from the logo. It wipes
  between some shots and finally draws the logo on the end card.
- A second recurring device, **the window**: the oval aircraft window from the Window Seat
  band. It opens the film, opens Maldives, and returns as the three priced windows.
- Full-frame flashes: none. Structural moments are the drop (beat 8) and the end card (beat 48).

## Brand guardrails (from the project rules; these override taste)

1. **Leopards are never animated.** A leopard picture may only be carried by a slow camera
   move (at most 1.00 → 1.06), never cut out, warped, parallaxed or turned. Head, ears,
   whiskers, tail and paws stay in frame in every format.
2. **The founder portrait is still.** Saidah's cut-out (`saidah-namusoke-cutout.png`) is
   shown at native size or smaller (never above 716 × 1074 px on screen), never cropped
   through the face, retouched, re-lit or moved. The arch, gold lines and type move around her.
3. **Prices never animate.** Price plates cut in on a beat and hold perfectly still. No count-up,
   no slide, no scale. A nightly figure is always shown with its package total, nights and basis,
   and is never rounded down (`nightlyPrice` in `website/src/data/offers.ts`).
4. **The approved logo is used as supplied** (`brand/pardus-light.svg` on navy). The reveal
   is a mask that follows the flight path. The artwork itself is never redrawn or recoloured.
5. **No invented claims.** No testimonials, awards, partner logos, phone numbers or resort names.
   Illustrative pictures are never labelled as a named property.
6. **Picture labels stay honest.** `africa-v24` is Amboseli, so it is labelled “East Africa”,
   never “Maasai Mara”.
7. **No emoji, no text glyphs as icons.**
