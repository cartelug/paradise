# Pardus Luxury Escapes, “Choose your view.”: shot list

30.0 s · 112 bpm (beat = 0.536 s) · 56 beats / 14 bars · formats: **9x16 (primary)**, 16x9, 1x1
Music: an original, amapiano-inflected score composed in code (`audio/score.py`, to be written)
· VO: none · grid: `beats.json` (placeholder bed now; the score keeps the same grid)

Sections: intro b0–8 · **drop** b8 · lift b32 · breakdown b40 · groove returns b44 · end card b48–56

Idea: the viewer takes the window seat. An aircraft window opens on the Pardus world, and every
destination is a view you choose. The film closes on the three priced windows from the
homepage, then the logo draws itself along its own flight path.

## As built (changes from the approved table, made during the critique rounds; see `critique.md`)

- **Score.** An original amapiano-inflected score composed in code (`audio/score.py`). The end accent moved from b48 to
  **b50**, on the hook's resolution, so the offer runs **b44–50** (prices on screen about 2.5 s) and the end card **b50–56**.
  The chord change at b48 now has light crossing the three windows' glass (the figures beside them never move).
- **Shot 1, the window seat.** The leopard is never cut by the cabin wall. On 16x9 the window (800x920) frames the whole
  animal from `coast-desktop`. On 9x16 and 1x1 the leopard stands at the picture's right edge, so the window shows the
  luggage and the coast, and the push through the glass reveals the leopard whole. A gold flight path draws across the
  wall from frame 0.
- **Shot 9, quick-fire.** One picture per beat, as planned. The list card builds one line per two beats; the last line is gold.
- **Shot 10 to 11.** A match cut: on b44 the founder's arch becomes the Seychelles window, and Dubai and the Maldives
  slide out from behind it. Price plates cut in on b45 and hold still.
- **Shot 12.** The logo is revealed by the gold wipe itself (b49.25–50), the tagline lands on b51, the pill on the
  final chord (b52), and everything holds still from about b52.6.
- **Gold wipes.** 0.75 beat long, landing on the downbeat, with a warm trail so the flight path survives motion blur.
- **15 s cut.** Built from the same scenes with time shifts (`../pardus-launch-15/film.js`, `scenes.js`):
  - hook (b0–4, played 1.31x faster so the push lands on the drop);
  - the leopard, whole, on the drop (b4);
  - Zanzibar with “From Africa to the world.”, then Maldives, Seychelles, Dubai and East Africa, about 2 beats each;
  - the offer (b16–22);
  - the end card on the hook's resolution (b22–28), held still from about b24.8.

Asset paths are relative to `website/`. `sa/` = `website/source-assets/`.

| # | beats | time (s) | shot | on screen (asset) | motion | out (transition) | sound (hits) |
|---|-------|----------|------|-------------------|--------|------------------|--------------|
| 1 | 0–4 | 0.00–2.14 | **Hook: the window seat** | Navy cabin wall (`#0b1d35`, drawn) with one oval window, gold rim. Through it: `sa/v42-mobile-hero-rotation/hero-1.webp` (sunset ledge, leopard from behind, airliner). Words: “Leave” (ivory) b1, “ordinary.” (gold) b2 | Frame 0: the shade is already mid-snap. On b0 it springs fully up (bouncy) and the view behind tilts down 4%. Words rise by glyph | The window rim scales past the frame edges (log zoom): we push through the window | shade latch + air rush @0, soft thud @1, gold tick @2, rising whoosh @3.5 |
| 2 | 4–8 | 2.14–4.29 | **Through the glass** | `hero-1.webp` full frame. “Leave ordinary.” stays on, carried up with the rim | Slow dolly 1.00 → 1.05, nothing else moves (leopard rule) | b8: a thin **gold flight path** arcs across the frame and wipes to shot 3 | pad swell; sub hit @8 (the drop) |
| 3 | 8–12 | 4.29–6.43 | **Drop: Zanzibar** | `sa/v24-photography/zanzibar-v24.jpg` (real aerial). Words: “From Africa to the world.” b8, label “Zanzibar” b10 | Drone drift: pan right 6% + log zoom 1.00 → 1.08 | An oval window opens from the centre into shot 4 (the window motif) | log-drum downbeat @8, shaker in, glass swell @11.5 |
| 4 | 12–16 | 6.43–8.57 | **Maldives** | `sa/v24-photography/maldives-v24.jpg` (real aerial, portrait). Label “Maldives” | Tilt down the jetty, 1.00 → 1.10 | Whip pan left: Maldives slides out as Seychelles slides in, both on screen | whip @15.75 |
| 5 | 16–20 | 8.57–10.71 | **Seychelles** | 9x16: `sa/v39-window-seat/seychelles-window.png`. 16x9/1x1: `sa/v24-photography/seychelles-v24.jpg`. Label “Seychelles” | Lateral drift right, granite boulders pass foreground-to-background | Vertical whip down into Dubai's reflection | whip @19.75 |
| 6 | 20–24 | 10.71–12.86 | **Dubai** | 9x16: `sa/v39-window-seat/dubai-window.png` (marina at dusk). 16x9/1x1: `sa/v24-photography/dubai-v24.jpg`. Label “Dubai” | Tilt up from the reflection to the towers | Gold flight path wipe; night lights hand over to golden savannah | tick @22, wipe swish @23.75 |
| 7 | 24–28 | 12.86–15.00 | **East Africa** | `sa/v24-photography/africa-v24.jpg` (real, Amboseli herd). Label “East Africa” (never “Maasai Mara”) | Slow push towards the herd, 1.00 → 1.07 | Scale cut: the wide herd cuts to a close face | low drum roll @27 |
| 8 | 28–32 | 15.00–17.14 | **Uganda gorillas** | `sa/v44-destinations/uganda-gorillas.jpg` (real, 5472 px). Label “Uganda gorillas”. Credit line, small: “Photo: Charles J. Sharp, CC BY-SA 4.0” | Very slow push to the eyes, 1.00 → 1.06 | Hard cut on b32 (energy lift) | breath-in riser @30–32 |
| 9 | 32–40 | 17.14–21.43 | **Quick-fire: what Pardus arranges** | One picture per beat: b32 `hero-maldives-v24.jpg` · b33 `hero-5.webp` · b34 `hero-4.webp` · b35 `hero-3.webp` · b36 `dubai-v24.jpg` · b37 `europe-v24.jpg` · b38 `cruise-2026-10-27/ocean-cruise-alonso-reyes.jpg` · b39 `yacht-dubai-v24.jpg`. A list builds line by line (the site's own words): “Island escapes.” b32 · “Safaris.” b34 · “City stays.” b36 · “Ocean cruises.” b38 · “Private yachts.” b39 | Each picture punches in 3% over its beat; the list stays put on an ivory card at the left/top | Last cut lands on navy: the arch of shot 10 | hat doubles; one tick per cut; a clap on b34 and b38 |
| 10 | 40–44 | 21.43–23.57 | **Personally curated** | Navy ground, gold-lined arch (the About page frame) with `sa/founder-portrait-2026-12-10/saidah-namusoke-cutout.png` at native size, **still**. Words: “Personally curated.” (gold) b40 · “Saidah Namusoke” b41 · “Founder and Managing Director” (UI face) b41.5 | Only the gold flight path draws behind her and the meridian lines turn slowly; the portrait never moves | The arch's outline splits into three window ovals | breakdown: drums out, pad + kalimba motif; soft bell @40 |
| 11 | 44–48 | 23.57–25.71 | **Choose your view: the offer** | The homepage Window Seat band: three windows `dubai-window.png`, `seychelles-window.png`, `maldives-window.png`. Headline “Choose your view.” b44. Price plates cut in on b45 and **hold still**: **Dubai** USD 163 a night · USD 650 for 4 nights · **Seychelles** USD 193 a night · USD 1,350 for 7 nights · **Maldives** USD 208 a night · USD 1,450 for 7 nights. Small print: “Per person, two adults sharing. Land only; flights quoted separately.” | Windows slide in staggered (b44, b44.25, b44.5). From b45 nothing in the shot moves | The windows slide out; the gold flight path sweeps in from the left | groove returns @44; three soft taps @44–44.5; silence under the plates (no hit on a price) |
| 12 | 48–56 | 25.71–30.00 | **End card** | Navy. `brand/pardus-light.svg` revealed by a mask that follows the gold flight path (b48–50). “Travel Curated, Around You” b50. Navy-on-gold pill “Plan your escape” with the drawn round arrow, and `pardusescapes.com` b52. Small print: “Prices per person, two adults sharing. Land only: flights, visas and travel insurance quoted separately. Subject to availability and your written proposal.” | Logo reveal, then **everything holds still from b52 to b56** (2.1 s) | Ends on the held card (no fade to black) | low boom + shimmer @48, kalimba motif resolves @50, final chord rings out @52–56 |

Formats:
- **9x16 (1080×1920, Reels, TikTok, Shorts, WhatsApp Status).** All text sits in the upper 60% and away from the
  right-hand 15%, so the platform's buttons and captions never cover it. Shots 1–2 use the portrait
  hero natively. Shot 9 stacks the list card above the picture. Shot 11 stacks the three windows
  as three rows (window left, price plate right), so the prices stay large.
- **16x9 (1920×1080, YouTube, website, presentations).** Shot 1: the window sits right of centre and
  the words sit left. Shot 2 becomes the site's PC hero layout: `hero-1` in a tall panel on the right,
  “Leave ordinary.” on ivory at left (the portrait picture is never stretched to 16:9). Shots 5–6 use the
  2400 px `-v24` landscapes. Shot 11 shows the three windows side by side, exactly like the homepage band.
- **1x1 (1080×1080, feed posts and ads).** Landscape crops centred on each picture's focal point. Shot 2 uses the
  lower square of `hero-1` (the whole leopard and the luggage; checked against the measured leopard boxes in
  `src/components/Hero.astro` before render). Shot 11 uses three windows in a row with the price plates beneath.
  Shot 10 shrinks the arch so the portrait stays below native size.
- **Leopard pictures in landscape formats.** `hero-3/4/5` are portraits, and a wide crop would cut a leopard. In 16x9 and
  1x1 the quick-fire uses `sa/travel-photographs-2026-10-25/reset.png` (b33), `east-africa.png` (b34) and
  `sa/v31-photography/dubai-desert.jpg` (b35) instead.

Longest gap without a new event: beats 4–8 (2.1 s, the push through the glass; the dolly itself carries it).

---

# 15 s cutdown (`pardus-launch-15`, built from the same scenes after the 30 s film is approved)

15.0 s · 112 bpm · 28 beats / 7 bars · same formats · same score, edited (drop on b4)

| # | beats | time (s) | shot | on screen | out | sound |
|---|-------|----------|------|-----------|-----|-------|
| 1 | 0–4 | 0.00–2.14 | Hook: the window seat | Window opens on `hero-1`; “Leave ordinary.” | Push through the glass | latch + air @0, drop @4 |
| 2 | 4–8 | 2.14–4.29 | Maldives | `maldives-v24.jpg`, “From Africa to the world.” | Whip | log drum @4 |
| 3 | 8–16 | 4.29–8.57 | Four views, two beats each | Zanzibar b8 · Seychelles b10 · Dubai b12 · East Africa b14, with labels | Window wipe into the offer | tick per cut |
| 4 | 16–20 | 8.57–10.71 | Choose your view: the offer | Three windows with the same price plates (still) and the small print | Gold flight path | three taps, then quiet |
| 5 | 20–28 | 10.71–15.00 | End card | Logo draws on, tagline, “Plan your escape” + `pardusescapes.com`, small print; holds still from b23 | — | boom @20, resolve @22 |
