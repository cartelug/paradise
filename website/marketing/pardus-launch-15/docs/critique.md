# Critique log: Pardus launch film, 15 s cut

The cut reuses the 30 s film's scenes (`../pardus-launch/scenes.js`), which passed three rounds in
`../pardus-launch/docs/critique.md`. The cut adds its own edit: the timing, the time shifts, a faster hook and a re-cut score.
These rounds review that edit on every format's contact and phone sheets, a strip across the push, and the sync printout.

## Round 1

| hook | read | motion | variety | brand | sync | min |
|  8   |  7   |   8    |    8    |   9   |  7   |  7  |

- Hook: the window seat at 1.31x speed. The shade snaps on frame 0, “Leave” lands on b0.75 and “ordinary.” on b1.5, and the push lands on the drop (b4).
- Read: the Zanzibar label only appears at b7, 0.6 beat before the window wipe, which is too short to read.
- Motion: no blank downbeats. b16 opens on the big window and b22 on the logo.
- Sync: the five whooshes report 32–155 ms. Their peaks are placed on the frame by construction, but swept noise has no attack for the detector.

Worst three:
1. [b6–7.6] The Zanzibar label is too brief. Fix: play the scene at a shift of 3.6 beats, so the label lands on b6.4 and holds 1.2 beats.
2. [whooshes] They are not measurable. They stay: sfx.mjs anchors the peaks, and every transient hit is within 20 ms.
3. [b3, 9x16 and 1x1] The leopard passes behind the window edge for a few frames of the push. This is a moving transition only.

Verdict: ANOTHER ROUND

## Round 2

| hook | read | motion | variety | brand | sync | min |
|  8   |  8   |   8    |    8    |   9   |  8   |  8  |

- Read: every label holds at least 1.1 beats. The prices hold from b17 to b21.25 (2.3 s). The URL and the pill read on the phone sheets in every format.
- Motion: a strip across b2.2–4.5 shows the window outgrowing the frame by about b3.2, so the drop lands on the complete leopard.
- Sync: 20 of 25 hits within 20 ms. The 5 misses are the whooshes, as above.
- Mix: −14.0 LUFS, −1.3 dBTP.

Verdict: ANOTHER ROUND (three rounds minimum)

## Round 3

| hook | read | motion | variety | brand | sync | min |
|  8   |  8   |   8    |    8    |   9   |  8   |  8  |

- Re-rendered the 9x16 contact and phone sheets after the fix, and checked them against the 16x9 and 1x1 sheets. No new issues. The end card holds still from about b24.8 to b28 (1.7 s).

Left for a later pass:
- The hook's push could start a beat later, so the full leopard shows for less time before the drop and the reveal hits harder.
- The cut has no gorilla, founder or quick-fire. That is deliberate at 15 s, but a second 15 s variant could lead with the founder.

Verdict: READY
