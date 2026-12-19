# Pardus Luxury Escapes, “Leave ordinary.”: shot list (approved with music A; as built below)

## As built (19 December 2026)

The table further down is the approved plan, timed on the first tempo estimate. The film was built on the measured grid,
and these are the differences:

- **Grid.** “Let's Move” is exactly 120 bpm (beat 0.5 s), with the kick 30 ms into each beat. The edit is track beats
  12–48, then 176 to the end (`audio/tools/cut_edit.py` writes `audio/music.wav` and `beats.json`): 29.0 s, 58 beats.
  The drop is on b20 (10.03 s), the join on b36 (18.03 s, seamless), the final hit on b52 (26.03 s). The build is lifted
  5 dB and returns to unity 25 ms before the drop.
- **Hook.** The window lights up from the first frame; “Leave” lands on b1, “ordinary.” on b2.
- **Routes.** Entebbe appears on b14; the five routes land on half beats, b15 to b17. The dive starts on b18 and resolves the
  Maldives' atolls (approximate outlines at their real positions) before the light becomes the drop's flash.
- **Montage transitions.** Hard cuts on b20 (flash), b22, b26, b30, b34; whips b23.6–24 and b31.6–32 (both shots on screen);
  gold arc wipe b27.3–28; the founder's arch opens as an aperture b35.35–36. Each category word leaves before the next cut.
- **Crops for brand safety.** Shot 5 is cropped right of the seaplane in every format (its airline livery never shows), so
  the planned pan from the seaplane is gone. The 16:9 crop of shot 7 ends before the yacht's bow, where its name is painted.
- **Founder and offer.** On b40 the arch becomes the Seychelles window at the same size and place, then settles; the side
  windows follow on b40.25 and b40.5; the price plates **cut in on b41** and never move. 1:1 sets the windows as rows,
  each price beside its window.
- **End card.** Gold arc wipe b47.25–48; the logo is revealed b47.65–48.5; “Travel Curated, Around You” on b49.85; the
  “Plan your escape” pill lands on the final hit (b52), then the URL and small print. The Earth's horizon rises, dim,
  under the card. Everything holds still to 29.0 s.

Critique rounds and scores: `docs/critique.md`.

---

28.74 s · 117.37 bpm (beat = 0.5112 s) · 56 beats · formats: **9x16 (primary)**, 16x9, 1x1 (plan timing; see As built)
Music (option A, recommended): **“Let's Move”**, Michael Ramir C., Mixkit Stock Music Free License, cut on its own beat
grid with one join on a matching phrase (as built: track beats 12–48, then 176 to its natural ending).
VO: none. Every picture of a place is real licensed footage or the website's own photographs and artwork.

Sections: build b0–20 · **drop b20** · groove b20–36 · join b36 (same groove, hi-hats return) · last bar b48 ·
music stops b50, then 2 s of tail · held end card to 28.74 s.

Idea: **from the window seat to the whole world.** The film opens on a real aircraft window lighting up in a dark cabin,
pushes through the glass into a sunrise above the clouds, rises to a gold-dotted Earth drawn from real map data, flies
the Pardus routes out of Entebbe, and dives into real 4K footage on the drop. It closes on the founder, the priced
windows from the homepage and the logo.

What makes it better than the launch film:
- **Moving footage.** 4K drone, FPV and cinema clips replace still photographs with slow pushes.
- **A real globe with true routes.** It is drawn in code from Natural Earth map data.
- **A produced music track with an actual drop and ending.** The structure is cut to the music's own phrases.
- **One unified grade.** Navy shadows, gold highlights, a fine grain, and a 2.39:1 letterbox on 16:9.
- **Kinetic typography in the brand faces.** Mask reveals, on the beat.

Asset paths: footage ids are Mixkit clips (`assets/footage.json`: title, page, licence, resolution). `pics/` = the launch film's
prepared website photographs (`../pardus-launch/assets/pics/`). `sa/` = `website/source-assets/`.

| # | beats | time (s) | shot | on screen (asset) | motion | out (transition) | sound (hits) |
|---|-------|----------|------|-------------------|--------|------------------|--------------|
| 1 | 0–6 | 0.00–3.07 | **Hook: the window lights up** | Mixkit **40101** (4K) from 1.6 s: dark cabin, the window's lit arch rising from the bottom of frame. Eyebrow “PARDUS LUXURY ESCAPES” (gold, b0) · “Leave” (ivory, b1) · “ordinary.” (gold, b2), MTN Brighter Sans, in the dark upper half | The clip's own push towards the window, plus a log zoom 1.00 → 1.10. Words rise by glyph behind a mask | The window frame scales past the frame edges: we push through the glass | cabin hum, soft latch @0; low thud @1; gold tick @2; air rush @5 |
| 2 | 6–10 | 3.07–5.11 | **Above the clouds** | 40101 at 5–8 s: sunrise horizon over cloud. The crop keeps the winglet out (no airline logo legible) | Slow drift up; light bloom grows on the horizon | Tilt up: the sky deepens to navy, and the curve of the Earth rises from the bottom (shot 3) | riser begins @6; shimmer @9 |
| 3 | 10–14 | 5.11–7.16 | **Earthrise** | Code-drawn globe (Natural Earth 50 m land, public domain): gold halftone dots, coastlines, graticule, atmosphere rim. Africa rises into view. “From Africa / to the **world.**” (b10, b11) | The globe rises and rotates east 12°. Words mask up | Camera eases back until the whole globe is in frame | sub swell @10; tick @11 |
| 4 | 14–20 | 7.16–10.22 | **The routes** | Origin pulse at **Entebbe** (b14). Gold great-circle arcs fly one per beat: Zanzibar b15 · Maasai Mara b16 · Seychelles b17 · Maldives b18 · Dubai b19, each with a label in Sky Text Bold caps | Arcs draw with a bright head and a fading trail. From b18 a log-space dive towards the Maldives point (×1 → ×6) | **The drop (b20):** the one full flash, then shot 5 | one soft “pluck” per arc @15–19; whoosh into the dive @18.5; impact @20 |
| 5 | 20–22 | 10.22–11.25 | **Islands** | Mixkit **2883** (HD aerial: seaplane at overwater villas). “Islands.” (b20) | Drone drift; on 9x16 a slow pan from the seaplane to the villas (HD is shown at ≤1.2× or in a wide band, never stretched) | Hard cut on b22 | drop @20 |
| 6 | 22–24 | 11.25–12.27 | | Mixkit **44385** (4K FPV over a palm beach and thatched hut) | The clip's own FPV motion, a 4% punch-in | Speed-ramped whip into shot 7 | whoosh @23.75 |
| 7 | 24–26 | 12.27–13.29 | **Boat & yacht cruises** | Mixkit **4446** (4K, yacht at dusk in port). “Boat & yacht cruises.” (b24) | Slow lateral drift | Hard cut | tick @24 |
| 8 | 26–28 | 13.29–14.31 | | Mixkit **51478** (4K, sailboat from above on deep blue) | Drone push-down | Match on blue: the sea fades into the savannah sky | — |
| 9 | 28–30 | 14.31–15.34 | **Safaris** | `pics/africa.jpg` (real, Amboseli herd). “Safaris.” (b28), label **“East Africa”** (never “Maasai Mara”) | 2.5-D parallax: the herd and the mountain on separate depths, plus a log push and warm dust in the light | Scale cut to a close face | low drum @28 |
| 10 | 30–32 | 15.34–16.36 | | `pics/gorilla.jpg` (real). Label **“Uganda gorillas”**, credit “Photo: Charles J. Sharp, CC BY-SA 4.0” | Very slow push to the eyes | Hard cut | breath @31.5 |
| 11 | 32–34 | 16.36–17.38 | **Honeymoons** | Mixkit **44495** (4K, couple walking a beach at sunset). “Honeymoons.” (b32) | The clip's own tracking move | Hard cut | tick @32 |
| 12 | 34–36 | 17.38–18.40 | | Mixkit **51553** (4K, champagne glasses in golden light) | Rack-focus feel: a soft blur in, then sharp | The gold light becomes the founder's arch lines | shimmer @35.5 |
| 13 | 36–40 | 18.40–20.45 | **Personally curated** | Navy, the gold-lined arch from the About page, `sa/founder-portrait-2026-12-10/saidah-namusoke-cutout.png` at native size, **still**. “Personally / **curated.**” (b36) · “Saidah Namusoke” + “Founder and Managing Director” (b37) | Only the arch lines draw and the gold flight path passes behind her. The portrait never moves, is never cropped at the face and is never retouched | The arch outline becomes the first window of shot 14 | soft bell @36 |
| 14 | 40–48 | 20.45–24.54 | **Choose your view** | The homepage Window Seat pictures `pics/win-maldives.png`, `win-seychelles.png`, `win-dubai.png`. “Choose your **view.**” (b40). Price plates **cut in on b42 and hold still**: **Maldives** USD 208 a night · USD 1,450 for 7 nights · **Seychelles** USD 193 a night · USD 1,350 for 7 nights · **Dubai** USD 163 a night · USD 650 for 4 nights. Small print: “Per person, two adults sharing. Land only; flights quoted separately.” | Windows slide in on b40, b40.5 and b41 and are still from b42. Light crosses the glass on b46; the plates never move | The windows close down to the gold flight path | three taps @40–41; no hit on a price |
| 15 | 48–56 | 24.54–28.74 | **End card** | Navy. The Pardus logo (`pics/logo-light.png`) revealed along its own gold flight path (b48–49.5). “Travel Curated, Around You” (b49.5). The “Plan your escape” pill with its round arrow and `pardusescapes.com` (b50). Small print: “Prices per person, two adults sharing. Land only: flights, visas and travel insurance quoted separately. Subject to availability and your written proposal.” | Logo reveal, then **everything holds still from b50**, when the music stops | Ends on the held card | the music's last note @49.5–50; tail rings out |

Formats:
- **9x16 (1080×1920, primary).** The 4K clips are cropped to 1215×2160 and scaled down (sharp). The HD clip (shot 5) is
  shown as a slow pan across the frame at no more than 1.2× (or inside the airplane-window shape), never stretched. All
  words sit in the upper 60% and away from the right-hand 15%, so platform buttons never cover them.
- **16x9 (1920×1080).** Full-frame 4K, a 2.39:1 letterbox (navy bars) on the footage shots, and the words set left. Shot 14
  shows the three windows side by side, like the homepage band.
- **1x1 (1080×1080).** Centre-weighted crops on each clip's subject, and the windows in a row with the plates beneath.

Rules kept: prices never animate; the nightly price is always shown with its total and never rounded down. The founder
portrait is untouched and still. No airline logo is legible, and no named resort, hotel or yacht. Amboseli is labelled
East Africa. The gorilla is credited. No emoji. The Mixkit music licence covers social media, online ads, YouTube and the
website, **not TV or radio broadcast**: for a broadcast spot, the original code-composed score from the launch film is
the fallback.

Music options (same pictures, re-timed to each track's grid; animatics in `out/pardus-leave-ordinary/animatic/`):
- **A, “Let's Move”** (measured 120 bpm, glamorous house, tagged “travel”). The drop is at 10.2 s, and it has the only clean ending
  of the three (the music stops on b50). Recommended.
- **B, “Golden Storm”** (129 bpm, elegant EDM). More energy, with an early drop at 6.5 s, then a long calm outro under
  the founder, offer and end card. It ends with a fade.
- **C, “Rising Forest”** (123 bpm, glamorous house). The drop is at 9.75 s, then a soft outro from 21.4 s. It ends with
  a fade.
