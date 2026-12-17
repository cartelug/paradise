# Critique log: Pardus launch film (30 s)

Each round reviews every format's contact sheet (one frame per beat) and phone sheet (half size), the
strips across transitions, and the sync printout, following the motion-reel critique pass. Scores are
1 to 10; the loop stops at round 3 or later with every score at 8 or more.

## Round 1

| hook | read | motion | variety | brand | sync | min |
|  7   |  6   |   6    |    8    |   8   |  7   |  6  |

- Hook: b0 opens on the shade mid-snap inside the window, which is interesting. In 16x9 the left half is empty navy until “Leave” lands on b1.
- Read: the offer totals (“USD 650 for 4 nights”) are about 12 px on the 16x9 and 1x1 phone pages, and the founder title, end-card small print and gorilla credit are below that.
- Motion: springs and whips are good, but two downbeats open almost blank: b44 (one tiny window) and b48 (empty navy before the logo reveal).
- Variety: a new picture every 2 beats through the middle, then the list card, founder, offer and end card. No trick repeats.
- Brand: palette, the two faces, the brand's own words and real pictures only. Prices come from offers.ts, rounded up, with totals. Weak spot: the 9x16 East Africa crop cuts the elephants at the head.
- Sync: 29 of 34 hits within 20 ms (median 2.4 ms). The three gold-wipe whooshes sit 33 to 78 ms off because the wipe peaks on the downbeat, not before it.

Worst three:
1. [b44 and b48, all formats] The downbeat frame is near-blank, so the cut reads as a dropped frame. Fix:
   - sOffer: the middle window is already in place on b44, and the other two slide out from behind it on b44.25 and b44.5.
   - sEnd: the logo mask rides in with the gold wipe (47.55 to 48.2).
2. [b44 to 56, all formats] Prices, founder name and end-card type are too small at phone size, and the frames leave a lot of empty space. Fix:
   - Bigger offer windows and figures. Totals go to 36 px (16x9) and 40 px (9x16).
   - Bigger founder arch: the portrait scale goes up to 0.84 and is still at most native size.
   - End-card sizes go up. Everything stays inside the 9x16 social safe area (y 250 to 1490, x 72 to 930).
3. [b24 to 28, 9x16, and the whooshes] The elephant crop cuts their heads, and the wipe whooshes are early. Fix:
   - fx 0.6 on 9x16 frames the front elephant and the calf.
   - The whooshes move onto beats 8, 24 and 48.
   - Hook window is larger (620x870 on 9x16).

Checks failed: cut opens on near-blank (b44, b48).
Verdict: ANOTHER ROUND

## Round 2

| hook | read | motion | variety | brand | sync | min |
|  7   |  8   |   8    |    8    |   8   |  8   |  7  |

- Hook: the 9x16 window is bigger and frame 0 shows the shade mid-snap over the view. In 16x9 the left half of frame 0 is still empty navy, and 1x1 has an empty band above the window.
- Read: the figures and totals now read on every phone page. The URL is set in the display face at 58–66 px. The founder name plate and credit now read. Only the legal small print stays small, as intended.
- Motion: no blank downbeats.
  - b44 is now a match cut: the founder's arch becomes the Seychelles window, which settles as Dubai and the Maldives slide out from behind it.
  - b50 opens on the logo.
  - Whips keep both shots on screen.
  - The gold wipe now carries a trail and a 14–16 px line, so it survives motion blur.
  - A strip showed `E.inOutQuad` did not exist: the whips would have crashed the full render. Fixed by using `E.inOutCubic`.
- Variety: unchanged; the light crossing the windows on the chord change (b48) gives the offer a new event.
- Brand: unchanged; the prices now hold for about 2.5 s before the end card.
- Sync: 33 of 36 within 20 ms, median 1.4 ms. b0 (+20.2 ms) is the detector's first hop at the very start of the file. The Maldives window whoosh is 24 ms late against the wipe's peak.

Changes this round:
- The score's end accent moved from b48 to b50, on the hook's resolution, and the end card moved with it. The offer now runs from b44 to b50.
- The gold wipes are 0.75 beat long and still land on the downbeat.

Worst three:
1. [b0–1, 16x9 and 1x1] Frame 0 has an empty side, so the hook relies on the shade alone. Fix: a gold flight path draws across the cabin wall toward the window from frame 0. It is on the wall, so it rides the push through the glass.
2. [b11.6–12] The window-wipe whoosh peaks after the wipe's fastest point. Fix: move it to b11.8.
3. [b44.1–44.4, phone] While the arch shrinks, the two hidden windows peek out beside it. Fix: they start at the shrinking window's centre and only draw once they move.

Checks failed: none.
Verdict: ANOTHER ROUND (round 3 is the minimum)

## Round 3

| hook | read | motion | variety | brand | sync | min |
|  8   |  8   |   8    |    8    |   9   |  8   |  8  |

- Hook: frame 0 has the shade snapping up while the gold flight path starts drawing across the cabin wall. “Leave” lands on b1 and “ordinary.” on b2.
  - On 16x9 the window (800x920) frames the whole leopard against the Dubai skyline.
  - On 9x16 and 1x1 the window holds the luggage and the coast, and the push through the glass reveals the leopard complete at b5.
- Read: every price, total, label, name and the address read on all phone pages, inside the 9x16 safe area.
- Motion: no blank downbeats. The b44 arch-to-window match cut and the b50 wipe onto the logo both land, and the hidden windows now stay hidden until they slide.
- Variety: a new event at least every 2 s. The longest calm stretch is the end-card hold, b52.6 to 56 (1.8 s), which is meant for reading.
- Brand: the leopard is no longer cut by the cabin wall on any held frame. Only the fast push and the wipes pass over it for a few frames, never longer. Palette, two faces, real pictures, prices from offers.ts with totals and nights, gorilla credit on screen, Amboseli labelled East Africa.
- Sync: 34 of 36 within 20 ms. The two misses are b0 at +20.2 ms, the onset detector's first hop at the start of the file. The Maldives whoosh is shorter (0.22 s), so its attack sits on the wipe. Master: −14.1 LUFS, −1.2 dBTP.

Worst three (left for a later pass):
1. [b4, 1x1 and 9x16] The leopard is partly behind the window edge for about 0.4 s of the push. It is a moving transition, not a held frame. A faster push would shorten it, at the cost of the hook's breath.
2. [b44–45, 9x16] The offer windows are 216x272 because three rows must fit the social safe area. A two-column layout would give bigger pictures but smaller prices.
3. [all] The legal small print on the end card is about 13 px on phone pages. It is there to be paused and read, not glanced at.

Checks failed: none.
Verdict: READY
