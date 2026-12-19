# “Leave ordinary.”: critique log

Each round: contact sheets (one frame per beat) for 9x16, 16x9 and 1x1, half-size phone sheets, strips across every
transition, the SFX and mix rebuilt, and `sync.py` against the visual hit list. Scores are 1 to 10.

## Round 1

| | Score | Notes |
|---|---|---|
| Hook | 7 | “Leave / ordinary.” lands on beats 1 and 2 (0.5 s and 1.0 s), strong copy. The very first frames sit under a 55% dark veil, so the opening image reads underexposed. |
| Readability at phone size | 7 | Category words and prices read well. 1:1 price plates were squeezed side by side (“USD 208 a night” touching its neighbour). Category labels (EAST AFRICA) and the 1:1/16:9 eyebrow were too small. |
| Motion quality | 7 | Horizon-to-Earth match, whips, arc wipe and arch aperture all hold. Category words were still leaving as the next shot cut in, so two words overlapped at the whips. The b40 morph was already a third of the way in on its first frame, so the arch-to-window match cut was lost. |
| Variety | 9 | Window, sunrise, Earth, routes, six footage/photo shots, founder, three windows, end card: something new every one to two seconds after the drop. |
| Brand accuracy | 8 | Brand faces, navy and gold only, real prices with totals, founder still and unretouched. The founder's gold flight path crossed “Personally” and her name on 16:9 and 1:1. |
| Sound sync | 7 | Hits within 5 ms median, but route landings fell between the grid (15.35, 16.65 ...), transition whooshes sat 20 to 25 dB under the post-drop music (inaudible), and the build sat 12 dB under the drop. |

Worst three, fixed:
1. **Overlaps at the cuts.** Category words now leave 0.6 beat before each whip or wipe; the founder's flight path is clipped to the arch's side; 1:1 prices became rows (window left, price right); 16:9 plates got more room; every fitted line respects the 9:16 safe area's right edge.
2. **Sound.** Routes land on half beats (15, 15.5, 16, 16.5, 17). The build is lifted 5 dB and steps back to unity 25 ms before the drop, so the drop still lands about 7 dB louder. Whooshes raised about 15 dB; inaudible clicks removed; intro SFX lowered so the words don't outshout the music.
3. **Opening and the b40 match cut.** The dark veil is 32% and gone by beat 1.2. The morph starts at 39.97, so beat 40 shows the window at the arch's exact size and place. The dive now resolves the Maldives' atolls (approximate outlines at their real positions) before the drop's light, so the fall has a destination.

## Round 2

| | Score | Notes |
|---|---|---|
| Hook | 8 | The window is lit from the first frame; eyebrow at frame 0, “Leave” on beat 1, “ordinary.” on beat 2, the window light swelling under them. |
| Readability at phone size | 8 | Prices read as rows on 1:1 and with clear gutters on 16:9. Route names on the globe were still the smallest words in the film (16 px on the phone sheet). |
| Motion quality | 8 | Words now clear each cut. The b40 match cut holds: the arch becomes the Seychelles window at the same size and place, then settles. The dive lands on the atolls before the light takes over. |
| Variety | 9 | Unchanged. |
| Brand accuracy | 9 | Flight path stays behind the arch; type, palette and figures are the site's. |
| Sound sync | 8 | Routes land on half beats; whooshes now sit about 10 dB under the music, audible but never louder than it; build lifted. 23 of 29 hits within 20 ms of an onset; the rest are whooshes and the riser, which peak on the hit by design. |

Worst three, fixed:
1. **Route names too small.** 36 px on 9:16, 30 on 16:9, 27 on 1:1.
2. **The end card was a flat gradient for five seconds.** The Earth's horizon now rises, dim, under the card (it fades in over two beats and turns slowly): the film ends at the window-seat horizon it began with, and the card keeps a little life while every word stays still.
3. **The logo reveal finished inside the gold wipe**, so it was never seen. It now runs 47.65 to 48.5, just after the wipe lands.

## Round 3

Full-size frames of every footage shot, checked for names, logos and legible text.

| | Score | Notes |
|---|---|---|
| Hook | 8 | Unchanged from round 2. |
| Readability at phone size | 8 | Route names now read on the phone sheet; every price, place and category word survives half size. |
| Motion quality | 8 | Unchanged; the re-cropped shots keep their own drone and camera motion. |
| Variety | 9 | Unchanged. |
| Brand accuracy | 9 | After the two crops below, no shot shows a vessel name, an airline livery or a readable sign. |
| Sound sync | 8 | Unchanged: 23 of 29 hits within 20 ms of an onset, median 4.7 ms; the others are whooshes and the riser, which swell into their hit. |

Worst three, fixed:
1. **A yacht's name was readable** on the bow and on a pier sign in the 16:9 yacht shot. The 16:9 crop now ends before x 0.72 of the source (zoom 1.45, centre 0.36); 9:16 and 1:1 never reached the bow.
2. **The seaplane's airline livery** (name on the fuselage, emblem on the tail) showed in the 16:9 and 1:1 Islands shot. Every crop now starts right of the aircraft (x 0.42 of the source), so only the jetty, villas and island remain.
3. **The re-cropped HD Islands shot would have been scaled up 1.9 times in the browser.** prepare.mjs now resamples any HD clip with lanczos and a light unsharp before the film sees it, as it already did for 9:16.

All six scores are 8 or higher after three rounds: the film goes to final render.

## After delivery: the founder wipe on 16x9 (19 December 2026)

Found while building the 15 s cut: on 16x9 the arch aperture into the founder (35.35–36) stopped at 3.2x, which,
centred on the arch at x 1410, never covered the left 386 px. That strip of the champagne shot disappeared in one
frame on b36. `archWipe` now opens until the aperture holds all four frame corners (4.45x on 16x9). 9x16 and 1x1 already
covered at 3.2x and are byte-identical (48 reference stills compared). `final_16x9.mp4` was re-rendered.
