# Critique — “Leave ordinary.” (15 s)

The 15 s cut plays the 29 s film's scenes (`../pardus-leave-ordinary/scenes.js`) on its own grid: drop b8, join b16,
final hit b24. Scored 1–10 on hook, readability at phone size, motion quality, variety, brand accuracy and sound sync.
Each round: contact sheets in all three formats (one frame a beat) and their phone-size pages, strips across the
speed ramp, the globe, the drop and both wipes, then sfx, mix and `sync.py`.

## Round 1

| Hook | Readability | Motion | Variety | Brand | Sound |
|---|---|---|---|---|---|
| 8 | 6 | 8 | 9 | 9 | 8 |

What works: “Leave” lands at 0.4 s and “ordinary.” at 0.8 s; the speed ramp keeps the 29 s film's horizon-to-Earth
match cut and the pull-back stays a continuous log zoom (12-frame strip, no jump); routes land on sixteenths with
their tok run; every two beats the montage changes picture on the music; sync 20/28 hits within 20 ms (median 9 ms;
the outliers are whooshes, which peak by design). The build sits about 8 dB under the drop (29 s film: 10 dB).

Worst three:
1. **The 9:16 globe was empty in its top 40%** once “From Africa to the world.” was dropped (the globe sits low to
   leave room for them). Restored on their own clock (b4.25 / b4.5, gone by b7.3), not the ramp's, so they rise at
   normal speed while the picture runs at 4x.
2. **The gorilla registered for 0.3 s** (elephants b12, scale cut to the gorilla b13, whip b13.65) and its
   UGANDA GORILLAS label was readable for about 0.15 s. Safaris is now the gorilla alone for two beats with the label
   from b12.35 to b13.3, and its CC BY-SA credit on screen for a full second.
3. **The prices held only about 2.2 s.** They now cut in on b16.75, once the windows have all but settled, and the
   gold wipe to the end card runs 21.4–22 (0.6 beat instead of 0.75): about 2.4 s of still prices.

## Round 2

| Hook | Readability | Motion | Variety | Brand | Sound |
|---|---|---|---|---|---|
| 7 | 8 | 8 | 9 | 9 | 8 |

The round 1 fixes hold: the gorilla now reads with its label for a full second, and the prices hold about 2.4 s. Sync is
19/26 hits within 20 ms (median 8.5 ms). Looking harder at the first second lowered the hook score.

Worst three:
1. **The first 0.35 s was a near-black cabin with a 34 px eyebrow**, a weak first frame for a feed. The picture now
   starts at the 29 s film's beat 0.6 (the cabin already lit, the window bright), and the words run on a 2x clock
   at first: “Leave” on b0.5 (0.28 s), “ordinary.” on b1 (0.53 s), held to b3.3. The cabin whoosh is gone (it was
   voicing a light-up that no longer happens).
2. **The arch aperture into the offer had no reason** without the founder's arch behind it. It is now an aircraft
   window (`archWipe(..., 'window')`) centred on the offer's middle window, whose outline it passes exactly as it
   opens: “Honeymoons.” is seen through a window that becomes “Choose your view.”.
3. **UGANDA GORILLAS was 30 px on 1x1 and 34 px on 16x9**, too small for its single beat. In this cut, labels are a
   size up (`lab: 1.25`: 50 / 42 / 38 px).

Kept: the music's own decay after the final hit (silence from about 14 s), as in the 29 s film; it loops cleanly.

## Round 3

| Hook | Readability | Motion | Variety | Brand | Sound |
|---|---|---|---|---|---|
| 8 | 8 | 8 | 9 | 9 | 8 |

The round 2 fixes hold. The window is lit from the first frame, “Leave ordinary.” is complete by 0.8 s and held to
1.7 s, “Honeymoons.” is seen through the window that becomes the offer, and the 1x1 label reads at 38 px. Sync is
19/26 hits within 20 ms (median 8.5 ms), and the mix is −14.0 LUFS with a −1.3 dBTP true peak.

Worst three:
1. **On 16x9 the aperture never reached the frame's left edge.** At its full 3.2x the window (or arch) centred at
   x 1410 left a 386 px strip of the outgoing shot, which vanished in one frame when the cut completed. The same
   code drives the founder wipe in the 29 s film, whose delivered 16x9 had the same pop on the champagne glasses.
   The aperture now opens until it holds all four corners of the frame (`openScale`: 4.45x on 16x9; 3.2x already
   covers 9x16 and 1x1, whose frames are unchanged). The 29 s 16x9 is re-rendered with the fix.
2. Checked and kept: the drop's flash on b8 is the cut's one full flash (a structural moment, as in the 29 s film).
3. Checked and kept: the music's decay after the final hit. The CTA, URL and small print hold for 2.9 s, and the cut
   loops cleanly.

Every score is 8 or higher after three rounds. Next improvements, not done here: the build is still about 8 dB under the drop;
the Islands shot is the HD clip upscaled about 1.9x; and the route labels (36 px on 9x16) are on screen for about a
second.
